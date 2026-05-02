/* ======================================
   スティッキーヘッダー
====================================== */
(function () {
  const header = document.getElementById('header');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ======================================
   ハンバーガーメニュー
====================================== */
(function () {
  const btn = document.getElementById('hamburgerBtn');
  const nav = document.getElementById('globalNav');

  btn.addEventListener('click', () => {
    const isOpen = btn.classList.toggle('is-open');
    nav.classList.toggle('is-open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
  });

  /* ナビリンクをタップしたらメニューを閉じる */
  nav.querySelectorAll('.header__nav-link').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('is-open');
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ======================================
   ヒーロースライダー
====================================== */
(function () {
  const slides = document.querySelectorAll('.hero__slide');
  const dots   = document.querySelectorAll('.hero__dot');
  let current  = 0;
  let timer;

  const goTo = (index) => {
    slides[current].classList.remove('is-active');
    dots[current].classList.remove('is-active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    dots[current].classList.add('is-active');
  };

  const next = () => goTo(current + 1);

  const startTimer = () => {
    clearInterval(timer);
    timer = setInterval(next, 5000);
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goTo(i);
      startTimer();
    });
  });

  startTimer();
})();

/* ======================================
   スクロールフェードイン
====================================== */
(function () {
  const targets = document.querySelectorAll(
    '.product-card, .event-card, .access__block, .section__header'
  );

  targets.forEach(el => el.classList.add('fade-in'));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach(el => io.observe(el));
})();

/* ======================================
   スムーズスクロール（ヘッダー高さ考慮）
====================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;
    e.preventDefault();
    const headerH = document.getElementById('header').offsetHeight;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 12;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ======================================
   チャットボット
====================================== */
(function () {
  const chatbot       = document.getElementById('chatbot');
  const toggleBtn     = document.getElementById('chatbotToggle');
  const window_       = document.getElementById('chatbotWindow');
  const messagesEl    = document.getElementById('chatbotMessages');
  const input         = document.getElementById('chatbotInput');
  const sendBtn       = document.getElementById('chatbotSend');
  const quickReplies  = document.getElementById('quickReplies');

  /* FAQデータベース */
  const FAQ = [
    {
      keywords: ['営業時間', '何時', '開店', '閉店', '開いて', '閉まって', '時間'],
      answer: '営業時間は以下の通りです。\n\n【平日・土日・祝日】9:00〜18:00\n定休日：毎週月曜日・年末年始\n\nお気軽にご来店ください😊'
    },
    {
      keywords: ['定休日', '休み', 'お休み', '休業'],
      answer: '定休日は毎週月曜日と年末年始（12月31日〜1月3日）です。月曜日が祝日の場合は翌火曜日がお休みとなります。'
    },
    {
      keywords: ['アクセス', '行き方', '場所', '住所', '所在地', 'どこ'],
      answer: '所在地は〒801-0841 福岡県北九州市門司区黄金町14-26 です。\n\n詳しいアクセスはページ下部の「営業情報・アクセス」セクションをご覧ください。'
    },
    {
      keywords: ['駐車場', '駐車', '車', 'パーキング', '停め'],
      answer: '無料駐車場を完備しています（50台分）。大型車もご利用可能です。満車の場合は近隣の臨時駐車場をご案内しますのでスタッフにお声がけください🚗'
    },
    {
      keywords: ['予約', '体験', '申し込み', '参加'],
      answer: '収穫体験などのイベントはお電話にてご予約を承っております。詳しくは「旬の情報・イベント」セクションをご確認ください。'
    }
  ];

  const FALLBACK = 'ご質問ありがとうございます。\nこちらのチャットでは対応できない内容です。\n\nお電話またはご来店の際にスタッフへお気軽にお声がけください😊';

  /* --- メッセージ追加 --- */
  const addMessage = (text, role = 'bot') => {
    /* クイックリプライを非表示 */
    if (quickReplies) quickReplies.style.display = 'none';

    const div = document.createElement('div');
    div.className = `chatbot__message chatbot__message--${role}`;
    div.innerHTML = text.replace(/\n/g, '<br>');
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  /* --- FAQマッチング --- */
  const getAnswer = (query) => {
    const q = query.trim().toLowerCase();
    for (const item of FAQ) {
      if (item.keywords.some(kw => q.includes(kw))) {
        return item.answer;
      }
    }
    return FALLBACK;
  };

  /* --- 送信処理 --- */
  const handleSend = (query) => {
    const text = (query || input.value).trim();
    if (!text) return;
    addMessage(text, 'user');
    input.value = '';

    /* 少し遅延してボット返答（自然な感じに） */
    setTimeout(() => {
      addMessage(getAnswer(text), 'bot');
    }, 400);
  };

  /* --- クイックリプライ --- */
  document.querySelectorAll('.chatbot__quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      handleSend(btn.dataset.query);
    });
  });

  /* --- 送信ボタン --- */
  sendBtn.addEventListener('click', () => handleSend());

  /* --- Enterキー送信 --- */
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });

  /* --- チャット開閉 --- */
  toggleBtn.addEventListener('click', () => {
    const isOpen = chatbot.classList.toggle('is-open');
    window_.setAttribute('aria-hidden', !isOpen);
    if (isOpen) {
      setTimeout(() => input.focus(), 250);
    }
  });
})();
