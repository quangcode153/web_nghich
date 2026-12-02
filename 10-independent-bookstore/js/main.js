document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced) {
    document.documentElement.classList.add('js-anim');
    const revealEls = document.querySelectorAll('.reveal-once');
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // 1. Travelling Product + Spread Wordmark bound cleanly to scroll position
  const traveller = document.getElementById('travelling-book');
  const wordSpans = document.querySelectorAll('#spread-wordmark span');
  const heroEl = document.getElementById('hero');
  const tableEl = document.getElementById('table');

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Stops in viewport percentages: [scrollRatio, vwX, vhY, deg, scale, opacity]
  const STOPS = [
    [0.0, 62, 16, -4, 1.0, 1],
    [0.24, 65, 22, 6, 0.92, 1],
    [0.52, 12, 56, -7, 0.84, 0.92],
    [0.78, 68, 30, 8, 0.78, 0.45],
    [1.0, 74, 24, 12, 0.72, 0],
  ];

  function updateTravel() {
    if (prefersReduced) return;
    const y = window.scrollY;

    // Wordmark spread across hero departure
    if (heroEl && wordSpans.length) {
      const p = clamp01(y / Math.max(320, heroEl.offsetHeight * 0.8));
      const mid = (wordSpans.length - 1) / 2;
      wordSpans.forEach((sp, i) => {
        const dx = (i - mid) * p * 26;
        const dy = p * 34;
        sp.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
    }

    // Travelling book keyframing across Hero -> Argument -> Demo -> fade out before Table
    if (traveller && tableEl) {
      const endScroll = Math.max(600, tableEl.offsetTop - window.innerHeight * 0.65);
      const t = clamp01(y / endScroll);
      let s0 = STOPS[0];
      let s1 = STOPS[STOPS.length - 1];
      for (let i = 0; i < STOPS.length - 1; i++) {
        if (t >= STOPS[i][0] && t <= STOPS[i + 1][0]) {
          s0 = STOPS[i];
          s1 = STOPS[i + 1];
          break;
        }
      }
      const localT = clamp01((t - s0[0]) / Math.max(0.001, s1[0] - s0[0]));
      const eased = localT * localT * (3 - 2 * localT);
      const vx = lerp(s0[1], s1[1], eased);
      const vy = lerp(s0[2], s1[2], eased);
      const rot = lerp(s0[3], s1[3], eased);
      const sc = lerp(s0[4], s1[4], eased);
      const op = lerp(s0[5], s1[5], eased);

      traveller.style.transform = `translate3d(${vx.toFixed(2)}vw, ${vy.toFixed(2)}vh, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      traveller.style.opacity = op.toFixed(2);
      traveller.style.visibility = op <= 0.02 ? 'hidden' : 'visible';
    }
  }

  window.addEventListener('scroll', updateTravel, { passive: true });
  window.addEventListener('resize', updateTravel, { passive: true });
  updateTravel();

  // 2. Self-Drawing SVG Ex-Libris Crest Demonstration
  const VARIANTS = {
    morning: {
      d: 'M 80 180 C 120 70, 210 70, 240 160 C 265 215, 340 40, 390 120 C 425 175, 495 95, 560 155',
      width: 2.5,
      motif: 'Vòm nắng ban mai · Nét thanh 2.5px',
      ink: 'Mực xanh Chàm (Ink Blue)',
      tea: 'Cà phê phin chậm · Không đường',
    },
    rain: {
      d: 'M 70 120 Q 160 35, 250 130 T 420 115 Q 500 50, 570 175',
      width: 3.8,
      motif: 'Gợn mưa mái hiên · Nét đậm 3.8px',
      ink: 'Mực xanh Chàm thấm giấy ngà',
      tea: 'Trà ô long rang nhẹ · Ấm nóng',
    },
    night: {
      d: 'M 90 165 C 170 190, 210 55, 315 110 C 390 150, 445 75, 555 125',
      width: 1.8,
      motif: 'Nét bút đêm tĩnh · Nét mảnh 1.8px',
      ink: 'Mực xanh Chàm pha loãng',
      tea: 'Trà hoa cúc mật ong ấm',
    },
  };

  const exPath = document.getElementById('exlibris-path');
  const varBtns = document.querySelectorAll('.var-btn');
  const factMotif = document.getElementById('fact-motif');
  const factInk = document.getElementById('fact-ink');
  const factTea = document.getElementById('fact-tea');
  const demoPanel = document.querySelector('.demo-panel');

  function drawStroke(variantKey) {
    const v = VARIANTS[variantKey] || VARIANTS.morning;
    if (!exPath) return;
    exPath.setAttribute('d', v.d);
    exPath.style.strokeWidth = `${v.width}`;
    if (factMotif) factMotif.textContent = v.motif;
    if (factInk) factInk.textContent = v.ink;
    if (factTea) factTea.textContent = v.tea;

    if (prefersReduced) {
      exPath.style.strokeDasharray = 'none';
      exPath.style.strokeDashoffset = '0';
      return;
    }

    const total = exPath.getTotalLength();
    exPath.style.transition = 'none';
    exPath.style.strokeDasharray = `${total}`;
    exPath.style.strokeDashoffset = `${total}`;
    exPath.getBoundingClientRect();
    exPath.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(0.22, 1, 0.36, 1)';
    exPath.style.strokeDashoffset = '0';
  }

  varBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      varBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      drawStroke(btn.dataset.var);
    });
  });

  if (demoPanel) {
    const demoObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            drawStroke('morning');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    demoObs.observe(demoPanel);
  }

  // 3. Curated Book Table Interactions
  const bookItems = document.querySelectorAll('.book-item');
  const moodBtns = document.querySelectorAll('.mood-btn');
  const spreadPhoto = document.getElementById('spread-photo');
  const spreadTitle = document.getElementById('spread-title');
  const spreadAuthor = document.getElementById('spread-author');
  const spreadQuote = document.getElementById('spread-quote');
  const spreadNote = document.getElementById('spread-note');
  const spreadPairing = document.getElementById('spread-pairing');
  const spreadPrice = document.getElementById('spread-price');
  const reserveBtn = document.getElementById('reserve-book');
  const bookmarkBtn = document.getElementById('bookmark-btn');
  const navSaved = document.getElementById('nav-saved');
  const reserveMsg = document.getElementById('reserve-msg');
  const savedBooks = new Set();

  function selectBook(item) {
    bookItems.forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-selected', 'false');
    });
    item.classList.add('is-selected');
    item.setAttribute('aria-selected', 'true');

    if (spreadPhoto) spreadPhoto.src = item.dataset.photo;
    if (spreadTitle) spreadTitle.textContent = item.dataset.title;
    if (spreadAuthor) spreadAuthor.textContent = item.dataset.author;
    if (spreadQuote) spreadQuote.textContent = item.dataset.quote;
    if (spreadNote) spreadNote.textContent = item.dataset.note;
    if (spreadPairing) spreadPairing.textContent = `Gợi ý kèm: ${item.dataset.pairing}`;
    if (spreadPrice) spreadPrice.textContent = item.dataset.price;
    if (reserveMsg) reserveMsg.textContent = '';
  }

  bookItems.forEach((item) => {
    item.addEventListener('click', () => selectBook(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectBook(item);
      }
    });
  });

  moodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.dataset.mood;
      moodBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      let firstShown = null;
      bookItems.forEach((item) => {
        const show = mood === 'all' || item.dataset.mood === mood;
        item.classList.toggle('is-hidden', !show);
        if (show && !firstShown) firstShown = item;
      });
      if (firstShown) selectBook(firstShown);
    });
  });

  if (reserveBtn && reserveMsg && spreadTitle) {
    reserveBtn.addEventListener('click', () => {
      reserveMsg.textContent = `Đã giữ cuốn “${spreadTitle.textContent}” tại bàn gỗ tầng 2 đến 18:00 cuối tuần này.`;
    });
  }

  if (bookmarkBtn && spreadTitle) {
    bookmarkBtn.addEventListener('click', () => {
      const name = spreadTitle.textContent;
      if (savedBooks.has(name)) savedBooks.delete(name);
      else savedBooks.add(name);
      bookmarkBtn.textContent = `Lưu tủ đọc (${savedBooks.size})`;
      if (navSaved) navSaved.textContent = `TỦ ĐỌC (${savedBooks.size})`;
    });
  }
});
