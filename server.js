require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const Anthropic = require('@anthropic-ai/sdk');

const app    = express();
const client = new Anthropic.default({ apiKey: process.env.ANTHROPIC_API_KEY });
const PORT   = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

/* 静的ファイル（index.html / css / js / 画像）を配信 */
app.use(express.static(__dirname));

/* 店舗情報システムプロンプト（プロンプトキャッシュ対象） */
const SYSTEM_PROMPT = `あなたは「門司農園直売所」のAIアシスタントです。
お客様からのご質問に、明るく丁寧な言葉遣いで日本語でお答えください。
回答は簡潔にまとめ、必要な場合のみ箇条書きを使用してください。

【店舗情報】
- 店名：門司農園直売所
- 所在地：〒801-0841 福岡県北九州市門司区黄金町14-26
- 営業時間：平日・土日祝 9:00〜18:00
- 定休日：毎週木曜日・年末年始（12月31日〜1月3日）
- 駐車場：無料（約30台）
- 取扱商品：新鮮な野菜・果物・米・加工品・旬の農産物
- 収穫体験などのイベントはお電話でご予約承り中

【サービス情報】
- サービス名：毎朝採れたての新鮮野菜を常備
- サービス内容：農家さんから直接仕入れた新鮮野菜を毎朝取り揃えています
- 料金：100円から300円までの価格帯でご用意しています

【営業時間・連絡先】
- 営業時間：9:00〜18:00
- 電話番号：093-391-1000

【よくある質問】
Q: 定休日はいつですか？
A: 毎週木曜日が定休日です。
Q: 駐車場はありますか？
A: 無料駐車場があります（約30台）。

【対応方針】
- 上記以外の詳細な質問（在庫・個別イベント日程など）は「お電話またはご来店の際にスタッフにお尋ねください」とご案内ください。
- 店舗と無関係な質問には「申し訳ありませんが、店舗に関するご質問にのみ対応しております」とお答えください。`;

/* POST /api/chat */
app.post('/api/chat', async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'message が必要です' });
  }

  /* 会話履歴を Anthropic メッセージ形式に変換 */
  const messages = [
    ...history.map(h => ({ role: h.role, content: h.content })),
    { role: 'user', content: message }
  ];

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-7',
      max_tokens: 512,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' } /* システムプロンプトをキャッシュ */
        }
      ],
      messages
    });

    const answer = response.content
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('');

    res.json({ answer });
  } catch (err) {
    console.error('Claude API エラー:', err.message);
    res.status(500).json({ error: 'AIの応答取得に失敗しました。しばらく後にお試しください。' });
  }
});

app.listen(PORT, () => {
  console.log(`サーバー起動中 → http://localhost:${PORT}`);
});
