document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cursor = document.getElementById('diff-cursor');

  // Difference custom cursor on desktop pointer devices
  if (cursor && !reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });

    function tick() {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.setProperty('--cx', `${cx}px`);
      cursor.style.setProperty('--cy', `${cy}px`);
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    document.querySelectorAll('a, button, .dish-card').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-expanded'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-expanded'));
    });
  }

  // Recipe grid selection & category filtering
  const cards = document.querySelectorAll('.dish-card');
  const marqueeCards = document.querySelectorAll('.marquee-card');
  const roomBtns = document.querySelectorAll('.room-btn');
  const detailCode = document.getElementById('detail-code');
  const detailTitle = document.getElementById('detail-title');
  const detailDesc = document.getElementById('detail-desc');
  const detailMeta = document.getElementById('detail-meta');

  function selectCard(card) {
    if (!card) return;
    cards.forEach((c) => c.classList.remove('is-selected'));
    card.classList.add('is-selected');
    if (detailCode) detailCode.textContent = `CÔNG THỨC ${card.dataset.code}`;
    if (detailTitle) detailTitle.textContent = card.dataset.title;
    if (detailDesc) detailDesc.textContent = card.dataset.desc;
    if (detailMeta) detailMeta.textContent = card.dataset.meta;
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => selectCard(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectCard(card);
      }
    });
  });

  marqueeCards.forEach((mc) => {
    mc.addEventListener('click', () => {
      const target = Array.from(cards).find((c) => c.dataset.code === mc.dataset.code);
      if (target) selectCard(target);
    });
  });

  roomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const room = btn.dataset.room;
      roomBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      let firstVisible = null;
      cards.forEach((card) => {
        const show = room === 'all' || card.dataset.room === room;
        card.classList.toggle('is-hidden', !show);
        if (show && !firstVisible) firstVisible = card;
      });
      if (firstVisible) selectCard(firstVisible);
    });
  });
});
