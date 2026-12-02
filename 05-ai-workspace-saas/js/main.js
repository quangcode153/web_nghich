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
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  // Gentle Breathing Guide Pill
  const breatheBtn = document.getElementById('breathe-btn');
  if (breatheBtn) {
    let phase = 0;
    const states = [
      'Hít vào chậm 4 giây',
      'Giữ nhẹ 2 giây',
      'Thở ra êm 6 giây',
      'Hít vào 4 giây · Thở ra 6 giây',
    ];
    breatheBtn.addEventListener('click', () => {
      phase = (phase + 1) % states.length;
      breatheBtn.textContent = states[phase];
    });
  }

  // Live Habit Notes Workbench
  const rawNote = document.getElementById('raw-note');
  const aiOutput = document.getElementById('ai-output');
  const wordCount = document.getElementById('word-count');
  const actionBtns = document.querySelectorAll('.action-btn');
  let currentMode = 'tasks';

  function renderOutput() {
    if (!rawNote || !aiOutput || !wordCount) return;
    const text = rawNote.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    wordCount.textContent = `${words} từ`;

    const lines = text
      .split('\n')
      .map((l) => l.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);

    if (currentMode === 'tasks') {
      const items = lines.slice(0, 4).map((l) => `<li><strong>[Thói quen]</strong> ${l}</li>`).join('');
      aiOutput.innerHTML = `<p><strong>Các mốc sinh hoạt đã ghi (${Math.min(lines.length, 4)} mục):</strong></p><ul>${items}</ul>`;
    } else if (currentMode === 'summary') {
      aiOutput.innerHTML = `<p><strong>Đánh giá nhịp ngày:</strong></p><p>${lines[0] || 'Chưa có ghi chép.'}</p><p>Bạn đã duy trì ${lines.length} thói quen tích cực hôm nay. Nhớ uống thêm 1 ly nước vào cuối giờ chiều.</p>`;
    } else {
      aiOutput.innerHTML = `<p><strong>Lời nhắc dịu nhẹ cho tối nay:</strong></p><p>Đặt điện thoại xa giường ngủ 1 mét, giãn cơ vai gáy 5 phút và đi ngủ đúng giờ để sáng mai thức dậy nhẹ nhõm.</p>`;
    }
  }

  if (rawNote) rawNote.addEventListener('input', renderOutput);
  actionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      actionBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentMode = btn.dataset.mode;
      renderOutput();
    });
  });
  renderOutput();

  // Water calculator
  const weightSlider = document.getElementById('seat-slider');
  const weightCount = document.getElementById('seat-count');
  const waterAmount = document.getElementById('price-amount');
  const waterUnit = document.getElementById('price-unit');
  const billBtns = document.querySelectorAll('.bill-btn');
  let activeDay = 'monthly';

  function updateWater() {
    if (!weightSlider || !weightCount || !waterAmount || !waterUnit) return;
    const kg = Number(weightSlider.value);
    const base = kg * 33;
    const total = activeDay === 'monthly' ? base : base + 400;
    const cups = Math.round(total / 250);
    weightCount.textContent = `${kg} kg`;
    waterAmount.textContent = `${total.toLocaleString('vi-VN')} ml`;
    waterUnit.textContent = `/ ngày cho người ${kg} kg (khoảng ${cups} ly nước)`;
  }

  if (weightSlider) weightSlider.addEventListener('input', updateWater);
  billBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      billBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeDay = btn.dataset.cycle;
      updateWater();
    });
  });
  updateWater();

  // FAQ accordion
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.faq-item');
      const isOpen = parent.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });
});
