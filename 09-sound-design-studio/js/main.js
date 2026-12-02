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

  const pads = document.querySelectorAll('.synth-pad');
  const waveSelect = document.getElementById('wave-type');
  const stopBtn = document.getElementById('stop-audio');
  const activeFreqEl = document.getElementById('active-freq');
  const petPhoto = document.getElementById('pet-photo');

  let audioCtx = null;
  let osc = null;
  let currentFreq = 0;

  function stopTone() {
    if (osc) {
      osc.stop();
      osc.disconnect();
      osc = null;
    }
    currentFreq = 0;
    pads.forEach((p) => p.classList.remove('is-playing'));
    if (activeFreqEl) activeFreqEl.textContent = 'ĐANG CHỜ BẬT ÂM';
  }

  const PET_PHOTOS = [
    '../images/hero.jpg',
    '../images/pet-1.jpg',
    '../images/pet-2.jpg',
    '../images/pet-4.jpg',
  ];

  function playTone(freq, label, padEl, idx) {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    stopTone();

    osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = waveSelect ? waveSelect.value : 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();

    currentFreq = freq;
    padEl.classList.add('is-playing');
    if (activeFreqEl) activeFreqEl.textContent = label;
    if (petPhoto) petPhoto.src = PET_PHOTOS[idx % PET_PHOTOS.length];
  }

  pads.forEach((pad, idx) => {
    pad.addEventListener('click', () => {
      const freq = Number(pad.dataset.freq);
      if (currentFreq === freq) stopTone();
      else playTone(freq, pad.dataset.label, pad, idx);
    });
  });

  if (waveSelect) {
    waveSelect.addEventListener('change', () => {
      if (osc) osc.type = waveSelect.value;
    });
  }

  if (stopBtn) stopBtn.addEventListener('click', stopTone);
});
