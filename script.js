/* =============================================
   BEST SPEED CARGO — script.js
   ============================================= */

'use strict';

// === PAGE LOADER ===
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    loader.classList.add('hidden');
    initHeroAnimations();
  }, 1900);
});

// === CUSTOM CURSOR ===
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  follower.style.left = followerX + 'px';
  follower.style.top = followerY + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

// Hover effect on interactive elements
document.querySelectorAll('a, button, .service-card, .counter-card, .why-feat').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

// === HERO CANVAS ANIMATION ===
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');

let W, H;
let particles = [];
let containers = [];
let animFrame;

function resize() {
  W = canvas.width = canvas.offsetWidth;
  H = canvas.height = canvas.offsetHeight;
}
window.addEventListener('resize', () => { resize(); initCanvas(); });
resize();

// Color palette
const COLORS = ['#87A646', '#33732C', '#535925', '#8C613B', '#402718'];

// Particle system - flowing nodes
class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.size = Math.random() * 2 + 0.5;
    this.speed = Math.random() * 0.4 + 0.1;
    this.angle = Math.random() * Math.PI * 2;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.alpha = Math.random() * 0.4 + 0.1;
    this.life = 0;
    this.maxLife = Math.random() * 300 + 200;
  }
  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed + 0.2;
    this.angle += (Math.random() - 0.5) * 0.02;
    this.life++;
    if (this.y > H + 20 || this.x < -20 || this.x > W + 20 || this.life > this.maxLife) {
      this.reset();
      this.y = H + 20;
    }
  }
  draw() {
    const lifeRatio = this.life / this.maxLife;
    const a = this.alpha * (1 - lifeRatio);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color + Math.floor(a * 255).toString(16).padStart(2, '0');
    ctx.fill();
  }
}

// Cargo container blocks
class CargoBlock {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.w = Math.random() * 80 + 50;
    this.h = Math.random() * 40 + 25;
    this.x = Math.random() * W;
    this.y = init ? Math.random() * H * 1.5 - H * 0.5 : H + this.h + 10;
    this.speed = Math.random() * 0.3 + 0.1;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.alpha = Math.random() * 0.07 + 0.02;
    this.stripeAlpha = this.alpha * 1.5;
    this.rx = 3;
  }
  update() {
    this.y -= this.speed;
    if (this.y < -this.h - 10) this.reset();
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    // Main rect
    roundRect(ctx, this.x, this.y, this.w, this.h, this.rx);
    ctx.fill();
    // Top stripe
    ctx.globalAlpha = this.stripeAlpha;
    ctx.fillStyle = '#fff';
    roundRect(ctx, this.x, this.y, this.w, 4, { tl: this.rx, tr: this.rx, bl: 0, br: 0 });
    ctx.fill();
    // Vertical divider lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(this.x + (this.w / 3) * i, this.y + 4);
      ctx.lineTo(this.x + (this.w / 3) * i, this.y + this.h);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  if (typeof r === 'number') r = { tl: r, tr: r, br: r, bl: r };
  ctx.beginPath();
  ctx.moveTo(x + r.tl, y);
  ctx.lineTo(x + w - r.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r.tr);
  ctx.lineTo(x + w, y + h - r.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
  ctx.lineTo(x + r.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r.bl);
  ctx.lineTo(x, y + r.tl);
  ctx.quadraticCurveTo(x, y, x + r.tl, y);
}

// Grid lines overlay
function drawGrid() {
  ctx.save();
  ctx.strokeStyle = 'rgba(135,166,70,0.04)';
  ctx.lineWidth = 1;
  const step = 80;
  for (let x = 0; x < W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}

function initCanvas() {
  particles = Array.from({ length: 60 }, () => new Particle());
  containers = Array.from({ length: 16 }, () => new CargoBlock());
}
initCanvas();

// Connection lines between nearby particles
function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(135,166,70,${0.06 * (1 - dist / 120)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function renderCanvas() {
  ctx.clearRect(0, 0, W, H);
  drawGrid();
  containers.forEach(c => { c.update(); c.draw(); });
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  animFrame = requestAnimationFrame(renderCanvas);
}
renderCanvas();

// === HERO TEXT ANIMATIONS ===
function initHeroAnimations() {
  // Wrap each .reveal-clip line in inner span
  document.querySelectorAll('.hero-title .reveal-clip').forEach(el => {
    el.innerHTML = `<span class="reveal-clip-inner">${el.innerHTML}</span>`;
    requestAnimationFrame(() => el.classList.add('visible'));
  });

  // Fade-up elements
  document.querySelectorAll('.reveal-up').forEach(el => {
    requestAnimationFrame(() => el.classList.add('visible'));
  });
}

// === NAVBAR SCROLL ===
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// === HAMBURGER MENU ===
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
});

document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
  });
});

// === SCROLL REVEAL OBSERVER ===
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.scroll-reveal').forEach(el => revealObserver.observe(el));

// === PARALLAX BACKGROUNDS ===
const parallaxBg = document.getElementById('parallaxBg');
const cinBg = document.getElementById('cinBg');

window.addEventListener('scroll', () => {
  const sy = window.scrollY;

  if (parallaxBg) {
    const whyUs = document.getElementById('why-us');
    if (whyUs) {
      const rect = whyUs.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2) - window.innerHeight / 2;
      parallaxBg.style.transform = `translateY(${offset * 0.25}px)`;
    }
  }

  if (cinBg) {
    const cin = document.getElementById('cinematic');
    if (cin) {
      const rect = cin.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2) - window.innerHeight / 2;
      cinBg.style.transform = `translateY(${offset * 0.2}px) scale(1.05)`;
    }
  }
}, { passive: true });

// === COUNTER ANIMATION ===
function animateCounter(el, target, duration = 1800) {
  let start = null;
  const isLarge = target >= 1000;

  function step(timestamp) {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.floor(eased * target);
    el.textContent = isLarge ? current.toLocaleString() : current;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = isLarge ? target.toLocaleString() : target;
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter-num[data-target]').forEach(el => {
  counterObserver.observe(el);
});

// === CONTACT FORM ===
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('.btn-submit');
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    const btnDone = btn.querySelector('.btn-done');

    btnText.hidden = true;
    btnLoading.hidden = false;
    btn.disabled = true;

    // Ripple
    const ripple = btn.querySelector('.btn-ripple');
    ripple.style.left = '50%';
    ripple.style.top = '50%';
    ripple.classList.add('animate');
    setTimeout(() => ripple.classList.remove('animate'), 700);

    // Simulate submit (replace with real endpoint)
    await new Promise(r => setTimeout(r, 1600));

    btnLoading.hidden = true;
    btnDone.hidden = false;

    setTimeout(() => {
      btnDone.hidden = true;
      btnText.hidden = false;
      btn.disabled = false;
      form.reset();
    }, 3000);
  });

  // Input focus animations
  form.querySelectorAll('input, textarea, select').forEach(input => {
    input.addEventListener('focus', () => input.parentElement.classList.add('focused'));
    input.addEventListener('blur', () => input.parentElement.classList.remove('focused'));
  });
}

// === SERVICE CARDS — staggered entrance ===
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const idx = parseInt(entry.target.dataset.index) || 0;
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, idx * 100);
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card').forEach(card => cardObserver.observe(card));

// === SMOOTH SCROLL for anchor links ===
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// === ABOUT container art hover === 
document.querySelectorAll('.c-box').forEach(box => {
  box.addEventListener('mouseenter', () => {
    const siblings = box.parentElement.querySelectorAll('.c-box');
    siblings.forEach(s => { if (s !== box) s.style.opacity = '0.4'; });
  });
  box.addEventListener('mouseleave', () => {
    const siblings = box.parentElement.querySelectorAll('.c-box');
    siblings.forEach(s => s.style.opacity = '');
  });
});

// === Magnetic effect on hero CTA buttons ===
document.querySelectorAll('.btn-primary, .btn-ghost').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px) translateY(-2px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

// === Tilt effect on service cards ===
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-6px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    card.style.transformStyle = 'preserve-3d';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
    setTimeout(() => { card.style.transform = ''; card.style.transformStyle = ''; }, 300);
  });
});

// === Nav active state on scroll ===
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -50% 0px' });

sections.forEach(s => navObserver.observe(s));

// Add active style via CSS variable
document.head.insertAdjacentHTML('beforeend', `
  <style>
    .nav-links a.active { color: var(--green-bright) !important; }
    .nav-links a.active::after { width: 100% !important; }
    .form-group.focused label { color: var(--green-bright); }
  </style>
`);

// === Floating WhatsApp — hide on contact section ===
const floatWa = document.querySelector('.float-wa');
const contactSection = document.getElementById('contact');

if (floatWa && contactSection) {
  const waObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      floatWa.style.opacity = entry.isIntersecting ? '0' : '1';
      floatWa.style.pointerEvents = entry.isIntersecting ? 'none' : 'auto';
    });
  }, { threshold: 0.2 });
  waObserver.observe(contactSection);
}

// === Canvas resize guard ===
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resize();
    particles = [];
    containers = [];
    initCanvas();
  }, 250);
}, { passive: true });

console.log('%c⚡ Best Speed Cargo', 'font-size:20px;font-weight:bold;color:#87A646;');
console.log('%cFast. Reliable. Global.', 'color:#535925;font-size:12px;');
