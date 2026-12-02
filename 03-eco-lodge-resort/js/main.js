document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-progress');
  const floatA = document.getElementById('float-a');
  const floatB = document.getElementById('float-b');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && progressBar) {
        progressBar.style.width = `${(y / h) * 100}%`;
      }
      if (!reducedMotion && y < window.innerHeight * 1.2) {
        if (floatA) floatA.style.transform = `translate3d(0, ${(y * 0.06).toFixed(1)}px, 0) rotate(-3deg)`;
        if (floatB) floatB.style.transform = `translate3d(0, ${(y * -0.05).toFixed(1)}px, 0) rotate(4deg)`;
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

  const atmoBtn = document.getElementById('atmosphere-toggle');
  if (atmoBtn) {
    atmoBtn.addEventListener('click', () => {
      const isDusk = document.body.classList.toggle('is-dusk');
      atmoBtn.textContent = isDusk ? 'CHỢ SÁNG' : 'CHỢ CHIỀU';
    });
  }

  const cabinSelect = document.getElementById('dock-cabin');
  const weeksInput = document.getElementById('dock-nights');
  const guestsInput = document.getElementById('dock-guests');
  const priceOut = document.getElementById('dock-price');
  const dockForm = document.getElementById('quick-dock');
  const feedback = document.getElementById('reserve-feedback');
  const cartCount = document.getElementById('cart-count');
  const quickAddBtns = document.querySelectorAll('.quick-add-btn');
  const extraItems = [];

  function updateEstimate() {
    if (!cabinSelect || !weeksInput || !priceOut) return;
    const rate = Number(cabinSelect.value);
    const weeks = Math.max(1, Number(weeksInput.value) || 1);
    priceOut.textContent = (rate * weeks).toLocaleString('vi-VN') + '₫';
  }

  if (cabinSelect) cabinSelect.addEventListener('change', updateEstimate);
  if (weeksInput) weeksInput.addEventListener('input', updateEstimate);

  quickAddBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.item;
      if (name && !extraItems.includes(name)) extraItems.push(name);
      if (cartCount) cartCount.textContent = String(extraItems.length);
      btn.textContent = 'ĐÃ THÊM VÀO GIỎ';
      if (feedback) {
        feedback.innerHTML = `<strong>Đã thêm ưu tiên trong tuần:</strong> ${extraItems.join(', ')}. Nhấn "Đặt giỏ tuần" để chốt lịch giao sáng Thứ Ba hoặc Thứ Sáu.`;
      }
    });
  });

  if (dockForm) {
    dockForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const basketName = cabinSelect.options[cabinSelect.selectedIndex].text.split(' (')[0];
      const weeks = Math.max(1, Number(weeksInput.value) || 1);
      const people = Math.max(1, Number(guestsInput.value) || 1);
      const extraNote = extraItems.length ? ` · Ưu tiên thêm: ${extraItems.join(', ')}` : '';
      if (feedback) {
        feedback.innerHTML = `<strong>Đã ghi nhận giỏ đi chợ:</strong> ${basketName} · giao trong ${weeks} tuần cho bếp ${people} người · Tổng ${priceOut.textContent}${extraNote}. Chợ Sớm sẽ nhắn tin xác nhận trước 20:00.`;
        feedback.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }

  const SEASONS = {
    spring: {
      title: 'Tháng 1 – Tháng 3: Thời tiết mát mẻ cho rau ăn lá',
      text: 'Cải thìa, xà lách mỡ, súp lơ xanh và dâu tây đất ngọt đậm. Thích hợp cho các món luộc chấm trứng, canh thanh mát và salad buổi trưa.',
    },
    summer: {
      title: 'Tháng 4 – Tháng 6: Mùa nắng ấm nhiều trái ngọt và rau dại',
      text: 'Mướp hương, bầu sao, rau đay, mồng tơi và măng tre tươi đầu mùa mưa. Nấu canh cua hoặc xào tỏi đều ngọt nước tự nhiên.',
    },
    autumn: {
      title: 'Tháng 7 – Tháng 9: Củ quả dẻo bùi cho bữa cơm chiều mưa',
      text: 'Bí đỏ hồ lô, khoai lang mật Tà Nung, su su non và nấm bào ngư xám trồng trên mùn cưa sạch.',
    },
    winter: {
      title: 'Tháng 10 – Tháng 12: Bơ sáp, cà chua bi và rau gia vị thơm nồng',
      text: 'Cà chua beef chín cây, hành lá, ngò rí và ớt xiêm xanh thu hái hằng tuần phục vụ các món kho, súp nóng cuối năm.',
    },
  };

  const tabs = document.querySelectorAll('.season-tab');
  const storyBox = document.getElementById('season-story');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      const data = SEASONS[tab.dataset.season];
      if (!data || !storyBox) return;
      storyBox.innerHTML = `<h3>${data.title}</h3><p>${data.text}</p>`;
    });
  });

  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterMsg = document.getElementById('newsletter-msg');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = (newsletterEmail.value || '').trim();
      if (!val || !val.includes('@')) {
        newsletterMsg.textContent = 'Vui lòng nhập email hợp lệ để nhận danh sách rau đầu tuần.';
        return;
      }
      newsletterMsg.textContent = `Đã lưu ${val} vào danh sách nhận lịch thu hoạch mỗi tối Chủ nhật.`;
      newsletterEmail.value = '';
    });
  }

  updateEstimate();
});
