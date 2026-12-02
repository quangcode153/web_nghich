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

  const EDITIONS = {
    saigon: {
      photo: '../images/city-1.jpg',
      title: 'NỒI NƯỚC LÈO SÔI TỪ BA GIỜ SÁNG TRONG HẺM CƠM TẤM QUẬN 4',
      byline: 'Bài: Hoàng Nam · Ảnh tư liệu khu Xóm Chiếu',
      p1: 'Khi thành phố còn ngủ say dưới ánh đèn vàng, cô Ba đã nhóm bếp than tổ ong đầu tiên bên góc hẻm 200. Nồi nước mắm kẹo nấu từ đường thốt nốt, nước dừa xiêm và xương heo hầm suốt bốn tiếng đồng hồ tỏa mùi thơm len qua từng khe cửa sắt.',
      p2: 'Không bảng hiệu đèn LED, không thực đơn ép nhựa bóng loáng. Mười hai chiếc ghế nhựa đỏ xếp gọn dọc bức tường gạch cũ đủ để nuôi sống ba thế hệ và giữ lại một nhịp ăn sáng chậm rãi giữa lòng đô thị hối hả.',
      quote: '“Hạt tấm ngon phải tơi nhưng không khô, chan nước mắm kẹo vào là đứng hạt chứ không nhão.”',
      stalls: [
        { name: 'BÁNH MÌ CHẢO CÔ LỆ', place: 'HẺM 54 NGUYỄN TRÃI', time: '06:00 – 10:30', desc: 'Pate gan tự đánh mỗi sáng, ăn kèm xíu mại sốt cà chua nấu bằng cà chín cây.' },
        { name: 'HỦ TIẾU SA ĐÉC ÔNG TƯ', place: 'GÓC VĨNH KHÁNH', time: '17:00 – 23:00', desc: 'Sợi hủ tiếu bột lọc dai mềm, tóp mỡ thắng giòn với tỏi Lý Sơn phi vàng.' },
        { name: 'CHÈ MÂM HẺM CŨ', place: 'CHỢ HỒ THỊ KỶ', time: '15:00 – 22:00', desc: 'Mười sáu chén chè nhỏ nấu bằng nước cốt dừa vắt tay, không dùng bột béo.' },
      ],
    },
    hanoi: {
      photo: '../images/city-2.jpg',
      title: 'CHẬU THAN HOA VÀ MÙI CHẢ NƯỚNG LAN KHẮP NGÕ CHỢ ĐỒNG XUÂN',
      byline: 'Bài: Minh Khuê · Ghi chép buổi trưa phố Hàng Chiếu',
      p1: 'Gió mùa đông bắc vừa tràn về, những gánh bún chả đầu ngõ lại đỏ lửa sớm hơn thường lệ. Thịt ba chỉ ướp nước mắm cốt, hành khô giã tay được kẹp trong vỉ tre tươi quạt bằng nan cọ.',
      p2: 'Khách ngồi ghế gỗ thấp sát mép đường, chấm miếng chả xém cạnh vào bát nước mắm ấm có đu đủ xanh ngâm giấm gạo. Mùa lạnh Hà Nội bắt đầu từ hơi ấm bốc lên từ những chậu than hoa như thế.',
      quote: '“Nước chấm bún chả không cần cầu kỳ, chỉ cần nước mắm ngon, giấm thanh và đủ ấm tay.”',
      stalls: [
        { name: 'PHỞ BÒ GÁNH HÀNG TRỐNG', place: 'VỈA HÈ HÀNG TRỐNG', time: '16:30 – 20:00', desc: 'Nước dùng trong, dậy mùi gừng nướng và quế chi, thái thịt gầu giòn tại chỗ.' },
        { name: 'XÔI XÉO GÓI LÁ SEN', place: 'NGÃ TƯ HÀNG BÀI', time: '06:00 – 09:30', desc: 'Nếp cái hoa vàng đồ hai lửa, đỗ xanh nắm chặt tay thái lát mỏng tơi.' },
        { name: 'BÁNH ĐÚC NÓNG LÊ NGỌC HÂN', place: 'SÂN TẬP THỂ CŨ', time: '14:00 – 18:30', desc: 'Bột gạo tẻ quấy sánh mịn, chan nước hầm xương và thịt băm mộc nhĩ.' },
      ],
    },
    hue: {
      photo: '../images/city-3.jpg',
      title: 'GÁNH BÚN HẾN CỒN HẾN VÀ NHỊP CHÈO SỚM TRÊN SÔNG HƯƠNG',
      byline: 'Bài: Bảo Trân · Ký sự Cồn Hến, Huế',
      p1: 'Từ năm giờ sáng, những rổ hến mới cào lên từ đáy sông đã được luộc sôi để lấy nước ngọt thanh và tách ruột. Bún nguội trộn cùng tóp mỡ, đậu phộng rang giã dập, dọc mùng thái mỏng và muỗng mắm ruốc Huế đặc trưng.',
      p2: 'Vị cay nồng của ớt bột chưng dầu hòa vào vị thanh của nước hến nóng đựng riêng trong chiếc tô nhỏ, khiến người ăn tỉnh táo ngay giữa buổi sáng sương mù phủ kín mặt sông.',
      quote: '“Tô cơm hến đúng điệu phải đủ bảy vị: bùi, béo, mặn, ngọt, chua, giòn và cay xé lưỡi.”',
      stalls: [
        { name: 'CƠM HẾN BÀ HOA', place: 'ĐƯỜNG HÀN MẶC TỬ', time: '06:30 – 11:00', desc: 'Giữ nguyên công thức mắm ruốc ủ sành và khế chua thái sợi mảnh.' },
        { name: 'BÁNH ÉP CHỊ HUỆ', place: 'PHẠM HỒNG THÁI', time: '15:00 – 21:00', desc: 'Ép nóng từng chiếc trên khuôn gang, ăn cùng rau răm và dưa món chua.' },
        { name: 'CHÈ BỘT LỌC HEO QUAY', place: 'CỔNG CHỢ ĐÔNG BA', time: '16:00 – 20:30', desc: 'Viên bột lọc dẻo bọc nhân thịt quay rim mặn ngọt hòa trong nước đường gừng.' },
      ],
    },
  };

  const cityBtns = document.querySelectorAll('.city-btn');
  const leadPhoto = document.getElementById('lead-photo');
  const titleEl = document.getElementById('lead-title');
  const bylineEl = document.getElementById('lead-byline');
  const p1El = document.getElementById('lead-p1');
  const p2El = document.getElementById('lead-p2');
  const quoteEl = document.getElementById('lead-quote');
  const stallList = document.getElementById('stall-list');

  cityBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      cityBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const data = EDITIONS[btn.dataset.city];
      if (!data) return;
      if (leadPhoto && data.photo) leadPhoto.src = data.photo;
      if (titleEl) titleEl.textContent = data.title;
      if (bylineEl) bylineEl.textContent = data.byline;
      if (p1El) p1El.textContent = data.p1;
      if (p2El) p2El.textContent = data.p2;
      if (quoteEl) quoteEl.textContent = data.quote;

      if (stallList) {
        stallList.innerHTML = data.stalls
          .map(
            (s, i) => `
            <li class="brutal-row">
              <span class="row-idx">0${i + 1}</span>
              <div class="row-main">
                <h3>${s.name}</h3>
                <p>${s.desc}</p>
                <div class="row-tags">
                  <span>${s.place}</span>
                  <span>${s.time}</span>
                </div>
              </div>
              <span class="row-arrow" aria-hidden="true">↗</span>
            </li>`
          )
          .join('');
      }
    });
  });
});
