document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-progress');
  const heroStage = document.getElementById('hero-stage-card');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress + subtle scroll-linked stage float
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && progressBar) {
        progressBar.style.width = `${(y / h) * 100}%`;
      }
      if (heroStage && !reducedMotion && y < window.innerHeight * 1.1) {
        const p = Math.min(1, y / window.innerHeight);
        heroStage.style.transform = `translate3d(0, ${(p * -18).toFixed(1)}px, 0) scale(${(1 + p * 0.03).toFixed(3)})`;
      }
    },
    { passive: true }
  );

  // 2. Reveal-on-scroll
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

  // 3. Interactive Optical Node Mesh Canvas behind Hero
  const canvas = document.getElementById('tech-mesh');
  const heroSection = document.getElementById('hero-section');
  if (canvas && heroSection && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = heroSection.offsetWidth);
    let h = (canvas.height = heroSection.offsetHeight);
    const mouse = { x: -999, y: -999 };
    const NODE_COUNT = 38;
    const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      color: i % 2 === 0 ? 'rgba(6, 182, 212, 0.55)' : 'rgba(139, 92, 246, 0.55)',
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = heroSection.offsetWidth;
      h = canvas.height = heroSection.offsetHeight;
    });

    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    heroSection.addEventListener('mouseleave', () => {
      mouse.x = -999;
      mouse.y = -999;
    });

    function drawMesh() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < NODE_COUNT; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < NODE_COUNT; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 130) {
            ctx.strokeStyle = `rgba(41, 151, 255, ${(1 - dist / 130) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        const mDist = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (mDist < 160) {
          ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - mDist / 160) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
      requestAnimationFrame(drawMesh);
    }
    requestAnimationFrame(drawMesh);
  }

  // 4. 3D Perspective Tilt + Specular Spotlight on Product Cards (Desktop pointer)
  if (!reducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.interactive-tilt').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        const rx = (0.5 - py) * 5.5;
        const ry = (px - 0.5) * 6.5;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // 5. Phone category filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const phoneTiles = document.querySelectorAll('.device-tile');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      phoneTiles.forEach((tile) => {
        const show = cat === 'all' || tile.dataset.cat === cat;
        tile.classList.toggle('is-hidden', !show);
      });
    });
  });

  // 6. Ecosystem Combo Cart
  const selectBtns = document.querySelectorAll('.select-item-btn');
  const presetBtns = document.querySelectorAll('.preset-chip');
  const clearBtn = document.getElementById('clear-combo');
  const comboList = document.getElementById('combo-list');
  const bagCountEl = document.getElementById('bag-count');
  const subTotalEl = document.getElementById('sub-total');
  const discountEl = document.getElementById('discount-val');
  const finalTotalEl = document.getElementById('final-total');
  const reserveBtn = document.getElementById('reserve-combo-btn');
  const reserveStatus = document.getElementById('reserve-status');

  let comboItems = [];

  function formatVND(val) {
    return val.toLocaleString('vi-VN') + '₫';
  }

  function renderCombo() {
    if (bagCountEl) bagCountEl.textContent = String(comboItems.length);
    if (!comboList) return;

    if (!comboItems.length) {
      comboList.innerHTML =
        '<li class="empty-msg">Chưa chọn sản phẩm nào. Hãy bấm nút “Chọn” ở các mục bên trên hoặc dùng gợi ý nhanh bên cạnh.</li>';
      if (subTotalEl) subTotalEl.textContent = '0₫';
      if (discountEl) discountEl.textContent = '0₫';
      if (finalTotalEl) finalTotalEl.textContent = '0₫';
      return;
    }

    comboList.innerHTML = comboItems
      .map(
        (item, idx) =>
          `<li><span>${item.name}</span><span>${formatVND(item.price)} <button type="button" class="clear-btn" data-remove="${idx}" aria-label="Xóa ${item.name}">[×]</button></span></li>`
      )
      .join('');

    const sub = comboItems.reduce((acc, i) => acc + i.price, 0);
    const categories = new Set(comboItems.map((i) => i.type));
    const discount = categories.size >= 2 ? Math.round(sub * 0.05) : 0;
    const finalPrice = sub - discount;

    if (subTotalEl) subTotalEl.textContent = formatVND(sub);
    if (discountEl) discountEl.textContent = discount ? `-${formatVND(discount)}` : '0₫ (cần từ 2 nhóm)';
    if (finalTotalEl) finalTotalEl.textContent = formatVND(finalPrice);

    comboList.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.remove);
        comboItems.splice(idx, 1);
        renderCombo();
      });
    });
  }

  selectBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      const type = btn.dataset.type;
      if (!comboItems.some((i) => i.name === name)) {
        comboItems.push({ type, name, price });
      }
      btn.classList.add('is-added');
      if (reserveStatus) reserveStatus.textContent = '';
      renderCombo();
    });
  });

  const PRESETS = {
    'mobile-pro': [
      { type: 'phone', name: 'iPhone 16 Pro Max (256GB)', price: 32990000 },
      { type: 'acc', name: 'Tai nghe Studio Buds Pro', price: 4490000 },
      { type: 'acc', name: 'Đế sạc 3-in-1 Qi2', price: 2290000 },
    ],
    creator: [
      { type: 'phone', name: 'Galaxy S25 Ultra (256GB)', price: 30490000 },
      { type: 'laptop', name: 'MacBook Air M3 15" (16GB/512GB)', price: 34490000 },
      { type: 'acc', name: 'Hub USB-C 7-in-1 CNC', price: 1050000 },
    ],
    business: [
      { type: 'phone', name: 'Xiaomi 15 Ultra (512GB)', price: 29990000 },
      { type: 'laptop', name: 'ThinkPad X1 Carbon Gen 12 (32GB)', price: 41490000 },
      { type: 'acc', name: 'Củ sạc GaN 65W + Cáp dù', price: 890000 },
    ],
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const list = PRESETS[btn.dataset.preset];
      if (!list) return;
      comboItems = list.map((x) => ({ ...x }));
      if (reserveStatus) reserveStatus.textContent = '';
      renderCombo();
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      comboItems = [];
      selectBtns.forEach((b) => b.classList.remove('is-added'));
      if (reserveStatus) reserveStatus.textContent = '';
      renderCombo();
    });
  }

  if (reserveBtn && reserveStatus) {
    reserveBtn.addEventListener('click', () => {
      if (!comboItems.length) {
        reserveStatus.textContent = 'Vui lòng chọn ít nhất 1 sản phẩm trước khi giữ máy.';
        return;
      }
      const code = `MK-${Math.floor(1000 + Math.random() * 9000)}`;
      reserveStatus.textContent = `Đã ghi nhận ${comboItems.length} thiết bị (${finalTotalEl.textContent}). Mã giữ máy tại showroom 88 Nguyễn Huệ: ${code}.`;
    });
  }

  renderCombo();
});
