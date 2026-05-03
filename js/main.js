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
   チャットボット（Claude AI）
====================================== */
(function () {
  const chatbot      = document.getElementById('chatbot');
  const toggleBtn    = document.getElementById('chatbotToggle');
  const window_      = document.getElementById('chatbotWindow');
  const messagesEl   = document.getElementById('chatbotMessages');
  const input        = document.getElementById('chatbotInput');
  const sendBtn      = document.getElementById('chatbotSend');
  const quickReplies = document.getElementById('quickReplies');

  /* 会話履歴（コンテキスト保持用） */
  const history = [];

  /* --- メッセージ追加 --- */
  const addMessage = (text, role = 'bot') => {
    if (quickReplies) quickReplies.style.display = 'none';

    const div = document.createElement('div');
    div.className = `chatbot__message chatbot__message--${role}`;
    div.innerHTML = text.replace(/\n/g, '<br>');
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  /* --- 入力欄・送信ボタンの有効／無効 --- */
  const setLoading = (loading) => {
    input.disabled  = loading;
    sendBtn.disabled = loading;
    sendBtn.textContent = loading ? '…' : '送信';
  };

  /* --- Claude API に問い合わせ --- */
  const askAI = async (userText) => {
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, history })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      /* 会話履歴に追加（次回リクエストのコンテキストに使用） */
      history.push({ role: 'user',      content: userText });
      history.push({ role: 'assistant', content: data.answer });

      addMessage(data.answer, 'bot');
    } catch (err) {
      console.error('チャットAPIエラー:', err);
      addMessage('申し訳ありません、一時的に応答できません。\nお電話またはご来店の際にスタッフへお声がけください😊', 'bot');
    } finally {
      setLoading(false);
    }
  };

  /* --- 送信処理 --- */
  const handleSend = (query) => {
    const text = (query !== undefined ? query : input.value).trim();
    if (!text || input.disabled) return;
    addMessage(text, 'user');
    input.value = '';
    askAI(text);
  };

  /* --- クイックリプライ --- */
  document.querySelectorAll('.chatbot__quick-btn').forEach(btn => {
    btn.addEventListener('click', () => handleSend(btn.dataset.query));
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
    if (isOpen) setTimeout(() => input.focus(), 250);
  });
})();
