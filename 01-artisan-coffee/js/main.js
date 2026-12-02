document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ambientPhoto = document.querySelector('.ambient-photo');
  const upEls = document.querySelectorAll('.parallax-up');
  const downEls = document.querySelectorAll('.parallax-down');

  window.addEventListener(
    'scroll',
    () => {
      if (prefersReduced) return;
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (ambientPhoto) {
        ambientPhoto.style.setProperty('--bg-y', `${-Math.min(85, y * 0.08)}px`);
        ambientPhoto.style.setProperty('--bg-scale', (1.05 + Math.min(0.08, (y / (h || 1)) * 0.08)).toFixed(3));
      }
      const shift = Math.min(28, y * 0.03);
      upEls.forEach((el) => { el.style.transform = `translate3d(0, ${-shift.toFixed(1)}px, 0)`; });
      downEls.forEach((el) => { el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`; });
    },
    { passive: true }
  );

  const revealTargets = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.1 });
  revealTargets.forEach((el) => observer.observe(el));

  const lotBands = document.querySelectorAll('.lot-band');
  lotBands.forEach((band) => {
    band.addEventListener('click', () => {
      lotBands.forEach((b) => b.classList.remove('is-active'));
      band.classList.add('is-active');
    });
  });

  const filterBtns = document.querySelectorAll('.filter-pills .pill');
  const rows = document.querySelectorAll('.ledger-row');
  const previewImg = document.getElementById('menu-preview-img');
  const previewCaption = document.getElementById('menu-preview-caption');

  rows.forEach((row) => {
    const show = () => {
      if (previewImg && row.dataset.img) previewImg.src = row.dataset.img;
      if (previewCaption && row.dataset.title) previewCaption.textContent = row.dataset.title;
    };
    row.addEventListener('mouseenter', show);
    row.addEventListener('click', show);
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      let first = null;
      rows.forEach((row) => {
        const match = filter === 'all' || row.dataset.cat === filter;
        row.classList.toggle('is-hidden', !match);
        if (match && !first) first = row;
      });
      if (first) {
        previewImg.src = first.dataset.img;
        previewCaption.textContent = first.dataset.title;
      }
    });
  });

  const doseRange = document.getElementById('dose-range');
  const doseVal = document.getElementById('dose-val');
  const methodBtns = document.querySelectorAll('.method-btn');
  const outWater = document.getElementById('out-water');
  const outTemp = document.getElementById('out-temp');
  const outGrind = document.getElementById('out-grind');
  const outTime = document.getElementById('out-time');

  const RECIPES = {
    v60: { ratio: 16, temp: '92 °C', grind: 'Trung bình mịn', time: '02:45' },
    phin: { ratio: 6, temp: '95 °C', grind: 'Thô vừa', time: '05:30' },
    cold: { ratio: 10, temp: '4 °C (Ủ lạnh)', grind: 'Thô hạt tiêu', time: '18 giờ' },
  };
  let currentMethod = 'v60';

  function updateBrew() {
    const grams = Number(doseRange.value);
    const r = RECIPES[currentMethod];
    doseVal.textContent = `${grams}g`;
    outWater.textContent = `${grams * r.ratio} ml`;
    outTemp.textContent = r.temp;
    outGrind.textContent = r.grind;
    outTime.textContent = r.time;
  }

  doseRange.addEventListener('input', updateBrew);
  methodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      methodBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentMethod = btn.dataset.method;
      updateBrew();
    });
  });
  updateBrew();
});
