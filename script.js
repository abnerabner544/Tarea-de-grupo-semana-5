// ── AUDIO (AC/DC MP3) ────────────────────────────────────
const bgMusic = document.getElementById('bgMusic');
if (bgMusic) bgMusic.volume = 0.75;
let musicPlaying = false;

// ── SPLASH SCREEN PARTICLES ───────────────────────────────
(function initSplash() {
  const sp = document.getElementById('splashParticles');
  if (!sp) return;
  const colors = ['#ff6600','#ffcc00','#ff3300','#fff','#ff9900'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'splash-p';
    const s = Math.random() * 8 + 4;
    p.style.cssText = `width:${s}px;height:${s}px;left:${Math.random()*100}%;background:${colors[Math.floor(Math.random()*colors.length)]};animation-duration:${Math.random()*8+5}s;animation-delay:${Math.random()*5}s;`;
    sp.appendChild(p);
  }
})();

function startPresentation() {
  if (bgMusic) bgMusic.play().catch(() => {});
  musicPlaying = true;
  const btn = document.getElementById('musicBtn');
  const label = document.getElementById('musicLabel');
  if (btn) btn.classList.add('playing');
  if (label) label.textContent = 'Pausar';

  const splash = document.getElementById('splash');
  if (splash) {
    splash.classList.add('hide');
    setTimeout(() => {
      splash.style.display = 'none';
      const s0 = document.getElementById('slide0');
      if (s0) s0.scrollIntoView({ behavior: 'auto' });
    }, 900);
  }
}
window.startPresentation = startPresentation;

// ── MUSIC TOGGLE ──────────────────────────────────────────
function toggleMusic() {
  const btn = document.getElementById('musicBtn');
  const label = document.getElementById('musicLabel');
  if (!musicPlaying) {
    if (bgMusic) bgMusic.play().catch(() => {});
    if (btn) btn.classList.add('playing');
    if (label) label.textContent = 'Pausar';
    musicPlaying = true;
  } else {
    if (bgMusic) bgMusic.pause();
    if (btn) btn.classList.remove('playing');
    if (label) label.textContent = 'Música';
    musicPlaying = false;
  }
}
window.toggleMusic = toggleMusic;

// ── BOOM EXPLOSION ────────────────────────────────────────
function triggerBoom() {
  const overlay = document.getElementById('boomOverlay');
  const sparks = document.getElementById('boomSparks');
  if (!overlay) return;
  sparks.innerHTML = '';

  overlay.style.opacity = '1';
  overlay.style.background = 'rgba(0,0,0,.88)';
  overlay.style.transition = 'opacity .3s';
  overlay.classList.add('active');

  // Sparks
  const colors = ['#ff6600','#ffcc00','#ff3300','#fff','#ff9900','#ff66ff','#00ffcc'];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('div');
    s.className = 'spark';
    const angle = (i / 70) * Math.PI * 2;
    const dist = 150 + Math.random() * 300;
    s.style.cssText = `left:50%;top:50%;background:${colors[Math.floor(Math.random()*colors.length)]};width:${Math.random()*12+4}px;height:${Math.random()*12+4}px;--tx:${Math.cos(angle)*dist}px;--ty:${Math.sin(angle)*dist}px;animation-delay:${Math.random()*.2}s;`;
    sparks.appendChild(s);
  }

  overlay.onclick = () => {
    overlay.style.opacity = '0';
    setTimeout(() => {
      overlay.classList.remove('active');
      overlay.style.opacity = '';
      overlay.style.background = '';
      sparks.innerHTML = '';
    }, 500);
  };
}
window.triggerBoom = triggerBoom;

// ── CAROUSEL SYSTEM ───────────────────────────────────────
const carousels = {};

function initCarousel(id) {
  const track = document.getElementById('track-' + id);
  const dotsEl = document.getElementById('dots-' + id);
  if (!track) return;
  const slides = track.querySelectorAll('.c-slide');

  function getVisible() {
    const w = track.parentElement.offsetWidth;
    if (w < 600) return 1;
    if (w < 900) return 2;
    return 3;
  }

  let current = 0;
  let autoTimer;

  function getMax() { return Math.max(0, slides.length - getVisible()); }

  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i <= getMax(); i++) {
      const d = document.createElement('button');
      d.className = 'c-dot' + (i === 0 ? ' active' : '');
      d.onclick = () => goTo(i);
      dotsEl.appendChild(d);
    }
  }

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, getMax()));
    const slideW = slides[0].offsetWidth + 16;
    track.style.transform = `translateX(-${current * slideW}px)`;
    dotsEl.querySelectorAll('.c-dot').forEach((d, i) => d.classList.toggle('active', i === current));
    resetAuto();
  }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current >= getMax() ? 0 : current + 1), 3500);
  }

  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
  });

  buildDots();
  resetAuto();
  window.addEventListener('resize', () => { buildDots(); goTo(current); });
  carousels[id] = { goTo, getMax: () => getMax(), getCurrent: () => current };
}

window.carouselNext = (id) => { const c = carousels[id]; if (c) c.goTo(c.getCurrent() >= c.getMax() ? 0 : c.getCurrent() + 1); };
window.carouselPrev = (id) => { const c = carousels[id]; if (c) c.goTo(c.getCurrent() <= 0 ? c.getMax() : c.getCurrent() - 1); };

document.addEventListener('DOMContentLoaded', () => {
  initCarousel('intro');
  initCarousel('sectores');
});

// ── CURSOR GLOW ──────────────────────────────────────────
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', e => {
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top = e.clientY + 'px';
});

// ── PROGRESS BAR ─────────────────────────────────────────
const progressBar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  progressBar.style.width = Math.min(pct, 100) + '%';
});

// ── PARTICLES ────────────────────────────────────────────
const particlesEl = document.getElementById('particles');
for (let i = 0; i < 25; i++) {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 4 + 2;
  p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random()*100}%;background:rgba(157,185,214,${Math.random()*.3+.1});animation-duration:${Math.random()*15+10}s;animation-delay:${Math.random()*10}s;`;
  particlesEl.appendChild(p);
}

// ── REVEAL ON SCROLL ─────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal-up,.reveal-left,.reveal-right');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('revealed'); });
}, { threshold: 0.15 });
revealEls.forEach(el => revealObserver.observe(el));

// ── NAV DOTS ACTIVE ───────────────────────────────────────
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');

const slideObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio > 0.4) {
      const idx = Array.from(slides).indexOf(e.target);
      dots.forEach(d => d.classList.remove('active'));
      if (dots[idx]) dots[idx].classList.add('active');
    }
  });
}, { threshold: 0.4 });
slides.forEach(s => slideObserver.observe(s));
dots.forEach((dot, i) => { dot.addEventListener('click', () => scrollToSlide(i)); });

function scrollToSlide(idx) { slides[idx]?.scrollIntoView({ behavior: 'smooth' }); }
window.scrollToSlide = scrollToSlide;

// ── COUNTER ANIMATION ─────────────────────────────────────
function animateCount(el) {
  const target = parseInt(el.dataset.target);
  let current = 0;
  const step = target / 60;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = Math.floor(current);
    if (current >= target) clearInterval(timer);
  }, 25);
}
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.querySelectorAll('.stat-num').forEach(animateCount); countObserver.unobserve(e.target); }
  });
}, { threshold: 0.5 });
document.querySelectorAll('.hero-stats').forEach(el => countObserver.observe(el));

// ── SKILL BARS ANIMATION ──────────────────────────────────
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.skill-fill').forEach(bar => { bar.style.width = bar.dataset.width + '%'; });
      barObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.skill-bars').forEach(el => barObserver.observe(el));

// ── NAV SCROLL STYLE ──────────────────────────────────────
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.style.background = window.scrollY > 50 ? 'rgba(10,13,20,.9)' : 'rgba(15,18,25,.7)';
});

// ── CARD TILT EFFECT ──────────────────────────────────────
document.querySelectorAll('.info-card,.trend-card,.pillar').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(600px) rotateX(${-y*8}deg) rotateY(${x*8}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// ── KEYBOARD NAV ──────────────────────────────────────────
let currentSlide = 0;
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') {
    e.preventDefault();
    currentSlide = Math.min(currentSlide + 1, slides.length - 1);
    scrollToSlide(currentSlide);
  }
  if (e.key === 'ArrowUp' || e.key === 'PageUp') {
    e.preventDefault();
    currentSlide = Math.max(currentSlide - 1, 0);
    scrollToSlide(currentSlide);
  }
});
