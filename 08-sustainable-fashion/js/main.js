document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-progress');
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

  const plates = document.querySelectorAll('.garment-plate');
  const gName = document.getElementById('g-name');
  const gFabric = document.getElementById('g-fabric');
  const gOrigin = document.getElementById('g-origin');
  const gWater = document.getElementById('g-water');
  const gPrice = document.getElementById('g-price');

  function activatePlate(plate) {
    plates.forEach((p) => p.classList.remove('is-active'));
    plate.classList.add('is-active');
    if (gName) gName.textContent = plate.dataset.name;
    if (gFabric) gFabric.textContent = plate.dataset.fabric;
    if (gOrigin) gOrigin.textContent = plate.dataset.origin;
    if (gWater) gWater.textContent = plate.dataset.water;
    if (gPrice) gPrice.textContent = plate.dataset.price;
  }

  plates.forEach((plate) => {
    plate.addEventListener('click', () => activatePlate(plate));
    plate.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activatePlate(plate);
      }
    });
  });

  const SIZES = {
    cm: [
      ['S', '46 cm', '106 cm', '68 cm'],
      ['M', '48 cm', '112 cm', '71 cm'],
      ['L', '50 cm', '118 cm', '74 cm'],
    ],
    inch: [
      ['S', '18.1 in', '41.7 in', '26.8 in'],
      ['M', '18.9 in', '44.1 in', '28.0 in'],
      ['L', '19.7 in', '46.5 in', '29.1 in'],
    ],
  };

  const unitBtns = document.querySelectorAll('.unit-btn');
  const tbody = document.getElementById('size-tbody');

  unitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      unitBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const rows = SIZES[btn.dataset.unit] || SIZES.cm;
      if (tbody) {
        tbody.innerHTML = rows
          .map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`)
          .join('');
      }
    });
  });
});
