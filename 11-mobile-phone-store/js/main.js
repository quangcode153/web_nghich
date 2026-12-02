document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener(
    'scroll',
    () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && progressBar) {
        progressBar.style.width = `${(window.scrollY / h) * 100}%`;
      }
    },
    { passive: true }
  );

  const revealTargets = document.querySelectorAll('.reveal-slide');
  if (reducedMotion) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.1 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  const devicePhoto = document.getElementById('device-photo');
  const finishLabel = document.getElementById('finish-label');
  const finishBtns = document.querySelectorAll('.finish-btn');
  const storageBtns = document.querySelectorAll('.storage-btn');
  const tradeinCheck = document.getElementById('tradein-check');

  const summaryEl = document.getElementById('config-summary');
  const totalEl = document.getElementById('total-price');
  const monthlyEl = document.getElementById('monthly-note');
  const orderBtn = document.getElementById('order-btn');
  const feedbackEl = document.getElementById('order-feedback');

  const state = {
    finish: 'titanium',
    finishName: 'Titan Tự Nhiên',
    storage: '256GB',
    basePrice: 32990000,
    tradein: false,
  };

  function renderPrice() {
    const finalPrice = state.basePrice - (state.tradein ? 8500000 : 0);
    const monthly = Math.round(finalPrice / 12);

    if (summaryEl) summaryEl.textContent = `Apex 17 Pro Max · ${state.finishName} · ${state.storage}`;
    if (totalEl) totalEl.textContent = finalPrice.toLocaleString('vi-VN') + '₫';
    if (monthlyEl) monthlyEl.textContent = `Hoặc trả góp 0%: ${monthly.toLocaleString('vi-VN')}₫ / tháng trong 12 tháng`;
    if (feedbackEl) feedbackEl.textContent = '';
  }

  const PHOTO_MAP = {
    titanium: '../images/phone-1.jpg',
    obsidian: '../images/phone-2.jpg',
    cobalt: '../images/phone-3.jpg',
    desert: '../images/phone-1.jpg',
  };

  finishBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      finishBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.finish = btn.dataset.finish;
      state.finishName = btn.dataset.label;
      if (devicePhoto) devicePhoto.src = PHOTO_MAP[state.finish] || '../images/phone-1.jpg';
      if (finishLabel) finishLabel.textContent = `Màu đang chọn: ${state.finishName}`;
      renderPrice();
    });
  });

  storageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      storageBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.storage = btn.dataset.storage;
      state.basePrice = Number(btn.dataset.price);
      renderPrice();
    });
  });

  if (tradeinCheck) {
    tradeinCheck.addEventListener('change', () => {
      state.tradein = tradeinCheck.checked;
      renderPrice();
    });
  }

  if (orderBtn && feedbackEl) {
    orderBtn.addEventListener('click', () => {
      feedbackEl.textContent = `Đã giữ cấu hình ${state.finishName} (${state.storage}) tại chi nhánh Quận 3. Mã giữ máy: KT-${Math.floor(1000 + Math.random() * 9000)}.`;
    });
  }

  renderPrice();
});
