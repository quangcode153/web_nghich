document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && progressBar) {
        progressBar.style.width = `${(y / h) * 100}%`;
      }
    },
    { passive: true }
  );

  const revealTargets = document.querySelectorAll('.reveal-up');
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

  const ZONES = [
    {
      title: 'Hệ kệ cao sát trần thay tủ thấp',
      text: 'Tận dụng 60cm phía trên đầu tủ mà phần lớn gia đình bỏ trống. Sách vở, vali và đồ trái mùa được xếp vào hộp vải đồng màu ở tầng cao nhất.',
    },
    {
      title: 'Ban công vừa phơi đồ vừa trồng cây',
      text: 'Lắp giàn phơi kéo trần ngay phía trên máy giặt, giữ phần lan can ngập nắng cho chậu húng quế, hành lá và một chiếc ghế gỗ gấp.',
    },
    {
      title: 'Bàn ăn chân mảnh cạnh cửa sáng',
      text: 'Chọn bàn gỗ mặt mỏng, ghế xếp gọn lọt gầm bàn khi không dùng để giữ lối đi thông thoáng suốt ban ngày.',
    },
  ];

  const zoneBtns = document.querySelectorAll('.zone-btn');
  const zoneTitle = document.getElementById('zone-title');
  const zoneText = document.getElementById('zone-text');
  const plates = document.querySelectorAll('.detail-plate');

  zoneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.zone);
      zoneBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (zoneTitle) zoneTitle.textContent = ZONES[idx].title;
      if (zoneText) zoneText.textContent = ZONES[idx].text;
      if (plates[idx]) {
        plates[idx].scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  // Floor-area calculator
  const sqmInput = document.getElementById('room-sqm');
  const peopleSelect = document.getElementById('room-people');
  const outFree = document.getElementById('out-free');
  const outAisle = document.getElementById('out-aisle');
  const outShelf = document.getElementById('out-shelf');

  function updatePlanner() {
    if (!sqmInput || !peopleSelect) return;
    const sqm = Math.min(120, Math.max(15, Number(sqmInput.value) || 36));
    const people = Number(peopleSelect.value) || 2;
    const freeRatio = people === 1 ? 0.64 : people === 2 ? 0.6 : 0.55;
    const freeSqm = (sqm * freeRatio).toFixed(1).replace('.', ',');
    const pct = Math.round(freeRatio * 100);
    if (outFree) outFree.textContent = `${freeSqm} m² (${pct}%)`;
    if (outAisle) outAisle.textContent = sqm < 28 ? '75 cm linh hoạt' : people >= 3 ? '95 cm cho gia đình' : '85 cm thông thoáng';
    if (outShelf) outShelf.textContent = sqm < 35 ? '240 cm sát trần' : '220 cm thoáng sáng';
  }

  if (sqmInput && peopleSelect) {
    sqmInput.addEventListener('input', updatePlanner);
    peopleSelect.addEventListener('change', updatePlanner);
    updatePlanner();
  }
});
