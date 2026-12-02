document.addEventListener('DOMContentLoaded', () => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scope one-time entry reveals ONLY when reduced motion is not set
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

  // 1. Reversible Scroll-Driven Portal & Statement Circle
  const portalHero = document.getElementById('portal');
  const panelLeft = document.getElementById('panel-left');
  const panelRight = document.getElementById('panel-right');
  const portalImage = document.getElementById('portal-image');
  const portalDuotone = document.getElementById('portal-duotone');
  const dotAmber = document.getElementById('dot-amber');
  const dotTeal = document.getElementById('dot-teal');
  const portalTitle = document.getElementById('portal-title');
  const titleLeft = document.getElementById('title-left');
  const titleRight = document.getElementById('title-right');

  const statementFold = document.getElementById('statement');
  const statementCircle = document.getElementById('statement-circle');

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function updateScrollChoreography() {
    if (prefersReduced) return;

    // Portal progress over scrollable hero distance
    if (portalHero) {
      const rect = portalHero.getBoundingClientRect();
      const travel = Math.max(1, portalHero.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / travel);

      // Panels clear frame completely past their own width
      const panelShift = p * 108;
      panelLeft.style.transform = `translate3d(${-panelShift}%, 0, 0)`;
      panelRight.style.transform = `translate3d(${panelShift}%, 0, 0)`;

      // Background image settles from overscale 1.16 to 1.0
      const imgScale = 1.16 - p * 0.16;
      portalImage.style.transform = `scale(${imgScale.toFixed(4)})`;

      // Duotone overlay fades in smoothly
      portalDuotone.style.opacity = (p * 0.4).toFixed(3);

      // Two accent dots travel from centre toward opposite corners (>100px travel)
      const dx = p * (window.innerWidth * 0.42);
      const dy = p * (window.innerHeight * 0.36);
      dotAmber.style.transform = `translate3d(${-dx.toFixed(1)}px, ${-dy.toFixed(1)}px, 0)`;
      dotTeal.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;

      // Signature portal title: scale UP + tighten tracking + split halves outward
      const titleScale = 1 + p * 0.28;
      const tracking = 0.04 - p * 0.07; // 0.04em -> -0.03em
      portalTitle.style.transform = `scale(${titleScale.toFixed(3)})`;
      portalTitle.style.letterSpacing = `${tracking.toFixed(4)}em`;

      const splitShift = p * 52; // ~half own width
      titleLeft.style.transform = `translate3d(${-splitShift.toFixed(1)}%, 0, 0)`;
      titleRight.style.transform = `translate3d(${splitShift.toFixed(1)}%, 0, 0)`;
    }

    // Statement circle drift and rotation
    if (statementFold && statementCircle) {
      const sRect = statementFold.getBoundingClientRect();
      const progress = clamp01((window.innerHeight - sRect.top) / (window.innerHeight + statementFold.offsetHeight));
      const driftY = (progress - 0.5) * 90;
      const rot = progress * 38;
      statementCircle.style.transform = `translate3d(0, calc(-50% + ${driftY.toFixed(1)}px), 0) rotate(${rot.toFixed(1)}deg)`;
    }
  }

  window.addEventListener('scroll', updateScrollChoreography, { passive: true });
  window.addEventListener('resize', updateScrollChoreography, { passive: true });
  updateScrollChoreography();

  // 2. Physical Throwable Card Deck
  const deck = document.getElementById('card-deck');
  const dotsWrap = document.getElementById('deck-dots');
  const nextBtn = document.getElementById('deck-next-btn');

  if (deck) {
    let cards = Array.from(deck.querySelectorAll('.deck-card'));
    const total = cards.length;
    let activeDotIdx = 0;

    // Build progress dots
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.className = `deck-dot ${i === 0 ? 'is-active' : ''}`;
      dotsWrap.appendChild(dot);
    }
    const dots = Array.from(dotsWrap.querySelectorAll('.deck-dot'));

    const STACK_OFFSETS = [
      { x: 0, y: 0, s: 1, r: 0 },
      { x: 10, y: -8, s: 0.96, r: 2.2 },
      { x: -8, y: -15, s: 0.92, r: -2.4 },
      { x: 14, y: -22, s: 0.88, r: 3.1 },
      { x: -12, y: -28, s: 0.84, r: -1.8 },
    ];

    function layoutStack() {
      cards.forEach((card, i) => {
        const pos = STACK_OFFSETS[i] || STACK_OFFSETS[STACK_OFFSETS.length - 1];
        card.style.zIndex = String(total - i);
        card.style.opacity = i > 4 ? '0' : '1';
        card.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${pos.s}) rotate(${pos.r}deg)`;
        card.style.pointerEvents = i === 0 ? 'auto' : 'none';
      });
      dots.forEach((d, i) => d.classList.toggle('is-active', i === activeDotIdx));
    }

    function cycleNext(dir = 1) {
      const topCard = cards[0];
      const deckW = deck.clientWidth || 360;
      const throwX = dir * (deckW * 1.12);
      const throwRot = dir * 16;

      topCard.classList.remove('is-dragging');
      topCard.style.transform = `translate3d(${throwX}px, -24px, 0) rotate(${throwRot}deg)`;
      topCard.style.opacity = '0';

      setTimeout(() => {
        topCard.style.transition = 'none';
        cards.push(cards.shift());
        activeDotIdx = (activeDotIdx + 1) % total;
        layoutStack();
        requestAnimationFrame(() => {
          topCard.style.transition = '';
        });
      }, 240);
    }

    function cyclePrev() {
      const lastCard = cards.pop();
      cards.unshift(lastCard);
      activeDotIdx = (activeDotIdx - 1 + total) % total;
      layoutStack();
    }

    // Pointer capture & drag physics on top card
    let dragging = false;
    let startX = 0;
    let deltaX = 0;
    let activeCard = null;

    deck.addEventListener('pointerdown', (e) => {
      activeCard = cards[0];
      if (!activeCard) return;
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      activeCard.classList.add('is-dragging');
      deck.setPointerCapture(e.pointerId);
    });

    deck.addEventListener('pointermove', (e) => {
      if (!dragging || !activeCard) return;
      deltaX = e.clientX - startX;
      const rot = (deltaX / (deck.clientWidth || 360)) * 18;
      activeCard.style.transform = `translate3d(${deltaX}px, ${-Math.abs(deltaX) * 0.06}px, 0) scale(1.02) rotate(${rot.toFixed(2)}deg)`;
    });

    function endDrag(e) {
      if (!dragging || !activeCard) return;
      dragging = false;
      activeCard.classList.remove('is-dragging');
      if (deck.hasPointerCapture(e.pointerId)) {
        deck.releasePointerCapture(e.pointerId);
      }

      const threshold = (deck.clientWidth || 360) * 0.1;
      if (Math.abs(deltaX) > threshold) {
        cycleNext(deltaX > 0 ? 1 : -1);
      } else {
        layoutStack();
      }
      activeCard = null;
    }

    deck.addEventListener('pointerup', endDrag);
    deck.addEventListener('pointercancel', endDrag);

    // Keyboard & button accessibility
    deck.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        cycleNext(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cyclePrev();
      }
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', () => cycleNext(1));
    }

    layoutStack();
  }

  // 3. Mailing dispatch toggle
  const dispatchBtn = document.getElementById('dispatch-btn');
  const dispatchStatus = document.getElementById('dispatch-status');
  if (dispatchBtn && dispatchStatus) {
    dispatchBtn.addEventListener('click', () => {
      dispatchBtn.textContent = 'DISPATCH CONFIRMED';
      dispatchStatus.textContent = 'ADDED TO TEST PRESSING LIST · NP-015 PENDING';
    });
  }
});
