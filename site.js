
'use strict';

const media = {
  stage1: {
    clip: ['stage1', 'Placeholder throw test', 'A white projectile travels from the green player marker toward the three red targets.', '288/510'],
    images: [
      ['stage1-field.webp', 'Portrait prototype with one green circle and three red circles', 'The first playable layout'],
      ['stage1-scene.webp', 'Unity scene crop showing the simple test playfield', 'Arena setup in Unity']
    ]
  },
  stage2: {
    clip: ['stage2', 'Two-sided combat test', 'Incoming and outgoing snowballs cross the early decorated arena.', '284/506'],
    images: [
      ['stage2-field.webp', 'Early icy arena with green and red characters', 'Early festive playfield'],
      ['stage2-scene.webp', 'Unity scene crop of the decorated playfield', 'Combat layout in Unity']
    ]
  },
  stage3: {
    clip: ['stage3', 'Final Unity capture', 'The timer, scoring, results and simulated rewarded revive appear in this editor recording.', '344/508'],
    images: [
      ['stage3-menu.webp', 'Frostbite main menu with the play button and high score', 'Main menu design'],
      ['stage3-result.webp', 'Unity game view crop of the victory result card', 'Victory screen in Unity'],
      ['defeat.webp', 'Frostbite defeat card with the score, retry and optional revive', 'Defeat and optional revive']
    ]
  },
  phones: [
    ['menu.webp', 'Android main menu with the game logo and a prominent Play button', 'Main menu'],
    ['hud.webp', 'Android match with score and countdown at the top and touch controls at the bottom', 'In-match HUD'],
    ['settings.webp', 'Settings card with sound and haptics controls', 'Settings'],
    ['tutorial.webp', 'Tutorial overlay pointing out the throw control', 'How to play'],
    ['defeat.webp', 'Defeat card with a score, retry and optional revive', 'Defeat and revive'],
    ['splash.webp', 'White LEVOx Studio lettering on a black screen', 'Studio splash']
  ],
  branding: [
    ['icon.png', 'Android icon showing the opposing Santas', 'Android icon'],
    ['studio.webp', 'LEVOx Studio wordmark', 'Studio mark']
  ]
};

function makeElement(tag, className, parent) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (parent) parent.append(element);
  return element;
}

const viewer = document.querySelector('#viewer');
const fullImage = viewer.querySelector('img');
const fullCaption = viewer.querySelector('figcaption');
let imageTrigger;

function addStill(container, [filename, alt, caption]) {
  const figure = makeElement('figure', 'media-card', container);
  const trigger = makeElement('button', 'zoom', figure);
  trigger.type = 'button';
  trigger.setAttribute('aria-label', 'View full size: ' + caption);
  const image = makeElement('img', null, trigger);
  image.src = 'assets/' + filename;
  image.alt = alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  makeElement('figcaption', null, figure).textContent = caption;
  trigger.addEventListener('click', () => {
    imageTrigger = trigger;
    fullImage.src = image.src;
    fullImage.alt = alt;
    fullCaption.textContent = caption;
    viewer.showModal();
  });
}

function addClip(container, [key, title, caption, ratio]) {
  const figure = makeElement('figure', 'media-card stage-clip', container);
  const video = makeElement('video', null, figure);
  video.src = 'assets/' + key + '.mp4';
  video.poster = 'assets/' + key + '-poster.webp';
  video.controls = true;
  video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-label', title);
  video.style.setProperty('--media-ratio', ratio);
  makeElement('figcaption', null, figure).textContent = caption;
}

document.querySelectorAll('[data-gallery]').forEach(container => {
  const gallery = media[container.dataset.gallery];
  if (Array.isArray(gallery)) {
    gallery.forEach(still => addStill(container, still));
    return;
  }
  addClip(container, gallery.clip);
  const stills = makeElement('div', 'stills', container);
  gallery.images.forEach(still => addStill(stills, still));
});

viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('close', () => imageTrigger?.focus());

const videos = [...document.querySelectorAll('video')];
videos.forEach(video => video.addEventListener('play', () => {
  videos.filter(other => other !== video).forEach(other => other.pause());
}));

const loopButtons = [...document.querySelectorAll('.loop button')];
const loopDetail = document.querySelector('.loop-detail');
loopButtons.forEach(button => button.addEventListener('click', () => {
  loopButtons.forEach(step => step.setAttribute('aria-pressed', String(step === button)));
  loopDetail.textContent = button.dataset.detail;
}));

const nav = document.querySelector('nav');
const menu = document.querySelector('.nav-toggle');
const navLinks = [...nav.querySelectorAll('a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.querySelector('.hero-scene');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
navLinks.forEach((link, index) => link.addEventListener('click', () => {
  if (nav.classList.contains('open')) {
    setMenu(false);
    sections[index].tabIndex = -1;
    sections[index].focus({ preventScroll: true });
  }
}));

let scrollQueued = false;
function updateScroll() {
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= 135) current = index;
  });
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scene.style.setProperty('--drift', (motion.matches ? 0 : Math.min(scrollY * .17, 90)) + 'px');
  scrollQueued = false;
}
function queueScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateScroll);
}
addEventListener('scroll', queueScroll, { passive: true });
addEventListener('resize', queueScroll, { passive: true });
updateScroll();

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (!motion.matches) entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    });
  }, { threshold: .13 });
  document.querySelectorAll('.section-head, .stage, .cards').forEach(element => reveal.observe(element));
}

const canvas = document.querySelector('#snow');
const context = canvas.getContext('2d');
let flakes = [];
let width = 0;
let height = 0;
let frameId = 0;
let previous = 0;

function sizeSnow() {
  if (!context) return;
  width = innerWidth;
  height = innerHeight;
  const scale = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const count = width < 680 ? 36 : 92;
  flakes = Array.from({ length: count }, (_, index) => {
    const layer = index % 3;
    return {
      x: Math.random() * width, y: Math.random() * height, phase: Math.random() * 7,
      speed: 14 + layer * 16 + Math.random() * 10, radius: .65 + layer * .70,
      opacity: .16 + layer * .15
    };
  });
}

function drawSnow(now) {
  const elapsed = previous ? Math.min((now - previous) / 1000, .05) : 0;
  previous = now;
  context.clearRect(0, 0, width, height);
  flakes.forEach(flake => {
    flake.x += (9 + 11 * Math.sin(now / 2200 + flake.phase)) * elapsed;
    flake.y += flake.speed * elapsed;
    if (flake.y > height + 5) {
      flake.y = -5;
      flake.x = Math.random() * width;
    }
    if (flake.x > width + 4) flake.x = -4;
    context.fillStyle = 'rgba(226,246,255,' + flake.opacity + ')';
    context.beginPath();
    context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    context.fill();
  });
  frameId = requestAnimationFrame(drawSnow);
}

function syncSnow() {
  cancelAnimationFrame(frameId);
  previous = 0;
  if (!context) return;
  context.clearRect(0, 0, width, height);
  if (!motion.matches && !document.hidden) frameId = requestAnimationFrame(drawSnow);
}
addEventListener('resize', sizeSnow, { passive: true });
document.addEventListener('visibilitychange', syncSnow);
motion.addEventListener('change', () => {
  syncSnow();
  queueScroll();
});
sizeSnow();
syncSnow();
