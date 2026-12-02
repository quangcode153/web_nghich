document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-progress');
  const bloomSection = document.getElementById('bloom');
  const bloomPercent = document.getElementById('bloom-percent');
  const bloomPhotoReveal = document.getElementById('bloom-photo-reveal');
  const stem = document.getElementById('bloom-stem');
  const stemLen = stem ? stem.getTotalLength() : 260;

  if (stem) {
    stem.style.strokeDasharray = `${stemLen}`;
    stem.style.strokeDashoffset = `${stemLen}`;
  }

  const leaves = [
    { el: document.getElementById('leaf-1'), base: 'translate(178, 320)', start: 0.16, end: 0.36, baseRot: -12 },
    { el: document.getElementById('leaf-2'), base: 'translate(181, 290)', start: 0.22, end: 0.44, baseRot: 12 },
    { el: document.getElementById('leaf-3'), base: 'translate(182, 240)', start: 0.34, end: 0.56, baseRot: -8 },
    { el: document.getElementById('leaf-4'), base: 'translate(180, 205)', start: 0.40, end: 0.62, baseRot: 8 },
    { el: document.getElementById('leaf-5'), base: 'translate(180, 165)', start: 0.50, end: 0.72, baseRot: -6 },
    { el: document.getElementById('leaf-6'), base: 'translate(180, 165)', start: 0.54, end: 0.76, baseRot: 6 },
  ];

  const petals = document.querySelectorAll('#flower-head .petal');
  const flowerCore = document.getElementById('flower-core');
  const stageItems = document.querySelectorAll('.stage-item');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function updateBloom(p) {
    const pct = Math.round(p * 100);
    if (bloomPercent) {
      let label = 'Đang ươm mầm';
      if (pct >= 85) label = 'Nở rộ trọn vẹn';
      else if (pct >= 55) label = 'Tỏa tán & hé nụ';
      else if (pct >= 25) label = 'Vươn thân & lá non';
      bloomPercent.textContent = `${pct}% · ${label}`;
    }

    const activeIdx = pct >= 82 ? 3 : pct >= 55 ? 2 : pct >= 25 ? 1 : 0;
    stageItems.forEach((item, idx) => {
      item.classList.toggle('is-active', idx === activeIdx);
    });

    if (bloomPhotoReveal) {
      const radius = 14 + p * 72;
      bloomPhotoReveal.style.clipPath = `circle(${radius.toFixed(1)}% at 50% 56%)`;
      bloomPhotoReveal.style.opacity = (0.28 + p * 0.68).toFixed(2);
    }

    if (stem) {
      const stemProgress = clamp01(p / 0.68);
      stem.style.strokeDashoffset = `${(stemLen * (1 - stemProgress)).toFixed(1)}`;
    }

    leaves.forEach(({ el, base, start, end, baseRot }) => {
      if (!el) return;
      const lp = clamp01((p - start) / (end - start));
      const eased = 1 - Math.pow(1 - lp, 3);
      const scale = 0.05 + eased * 0.95;
      const rot = baseRot * (1 - eased);
      el.style.opacity = eased.toFixed(2);
      el.setAttribute('transform', `${base} rotate(${rot.toFixed(1)}) scale(${scale.toFixed(3)})`);
    });

    const flowerP = clamp01((p - 0.62) / 0.38);
    const flowerEase = 1 - Math.pow(1 - flowerP, 3);
    petals.forEach((petal) => {
      const targetAngle = Number(petal.dataset.angle || 0);
      const curAngle = targetAngle * flowerEase;
      const scale = 0.08 + flowerEase * 0.92;
      petal.style.opacity = flowerEase.toFixed(2);
      petal.setAttribute('transform', `rotate(${curAngle.toFixed(1)}) scale(${scale.toFixed(3)})`);
    });

    if (flowerCore) {
      const cs = (0.2 + flowerEase * 0.8).toFixed(3);
      flowerCore.style.opacity = flowerEase.toFixed(2);
      flowerCore.setAttribute('transform', `translate(0, -6) scale(${cs}) translate(0, 6)`);
    }
  }

  function handleScroll() {
    const y = window.scrollY;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (h > 0 && progressBar) {
      progressBar.style.width = `${(y / h) * 100}%`;
    }
    if (bloomSection && !prefersReduced) {
      const rect = bloomSection.getBoundingClientRect();
      const totalTravel = Math.max(240, bloomSection.offsetHeight - window.innerHeight * 0.45);
      const passed = window.innerHeight * 0.65 - rect.top;
      updateBloom(clamp01(passed / totalTravel));
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  updateBloom(prefersReduced ? 1 : 0.12);
  if (!prefersReduced) handleScroll();

  const revealTargets = document.querySelectorAll('.reveal-up');
  if (prefersReduced) {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.15 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  }

  const PLANTS = {
    monstera: {
      tag: 'CỬA SỔ ĐÔNG',
      photo: '../images/plant-1.jpg',
      title: 'Trầu Bà Lá Xẻ<br /><em>chậu đất nung</em>',
      desc: 'Ưa nắng nhẹ buổi sáng, lá xanh bóng giúp góc phòng khách mát mắt.',
      caliber: 'Nắng gián tiếp cạnh cửa sổ',
      vph: '2 lần / tuần',
      reserve: 'Đặt cao nếu có mèo',
      price: '420.000₫',
    },
    'luoi-ho': {
      tag: 'PHÒNG NGỦ · BÀN VIỆC',
      photo: '../images/plant-2.jpg',
      title: 'Lưỡi Hổ Vằn Vàng<br /><em>chậu sứ nhám</em>',
      desc: 'Chịu máy lạnh tốt, ít cần tưới, hợp với người bận rộn.',
      caliber: 'Ánh sáng đèn hoặc râm mát',
      vph: '10 ngày / lần',
      reserve: 'Dễ chăm bậc nhất',
      price: '260.000₫',
    },
    'hanh-phuc': {
      tag: 'BAN CÔNG · LỐI VÀO',
      photo: '../images/plant-3.jpg',
      title: 'Cây Si / Hạnh Phúc<br /><em>chậu xi măng</em>',
      desc: 'Tán lá dày xanh mướt cao 1,1m, tạo điểm nhấn ngay lối vào nhà.',
      caliber: 'Gần cửa kính thoáng gió',
      vph: '2–3 lần / tuần',
      reserve: 'An toàn cho trẻ nhỏ',
      price: '680.000₫',
    },
  };

  const tagEl = document.getElementById('pot-tag');
  const photoEl = document.getElementById('plant-photo');
  const titleEl = document.getElementById('watch-title');
  const descEl = document.getElementById('watch-desc');
  const calEl = document.getElementById('spec-caliber');
  const vphEl = document.getElementById('spec-vph');
  const resEl = document.getElementById('spec-reserve');
  const priceEl = document.getElementById('spec-price');
  const refBtns = document.querySelectorAll('.ref-btn');

  refBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      refBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const p = PLANTS[btn.dataset.ref];
      if (!p) return;
      if (tagEl) tagEl.textContent = p.tag;
      if (photoEl) photoEl.src = p.photo;
      if (titleEl) titleEl.innerHTML = p.title;
      if (descEl) descEl.textContent = p.desc;
      if (calEl) calEl.textContent = p.caliber;
      if (vphEl) vphEl.textContent = p.vph;
      if (resEl) resEl.textContent = p.reserve;
      if (priceEl) priceEl.textContent = p.price;
    });
  });

  const inspectBtn = document.getElementById('inspect-btn');
  const inspectNote = document.getElementById('inspect-note');
  if (inspectBtn && inspectNote) {
    inspectBtn.addEventListener('click', () => {
      inspectNote.textContent =
        'Đã ghi nhận đơn chọn cây. Tiệm sẽ chụp ảnh chậu thực tế gửi bạn duyệt trước khi giao tận nhà.';
      inspectNote.style.color = '#9e4d6f';
    });
  }
});
