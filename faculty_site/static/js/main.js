/* ── CRESTHOLM FCIT — MAIN JS ── */

// THEME TOGGLE
const root = document.documentElement;
const themeToggles = document.querySelectorAll('[data-theme-toggle]');
const themePreference = window.matchMedia('(prefers-color-scheme: light)');

function readStoredTheme() {
  try {
    return localStorage.getItem('gouni-theme');
  } catch (error) {
    return null;
  }
}

function storeTheme(theme) {
  try {
    localStorage.setItem('gouni-theme', theme);
  } catch (error) {
    // Ignore storage failures and still apply the theme for this session.
  }
}

function resolveTheme() {
  return readStoredTheme() || (themePreference.matches ? 'light' : 'dark');
}

function syncThemeToggles(theme) {
  const nextTheme = theme === 'light' ? 'dark' : 'light';

  themeToggles.forEach(toggle => {
    toggle.setAttribute('aria-pressed', String(theme === 'light'));
    toggle.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
    toggle.setAttribute('title', `Switch to ${nextTheme} mode`);
  });
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
  syncThemeToggles(theme);
}

applyTheme(resolveTheme());

themeToggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    storeTheme(nextTheme);
    applyTheme(nextTheme);
  });
});

if (themePreference.addEventListener) {
  themePreference.addEventListener('change', event => {
    if (readStoredTheme()) return;
    applyTheme(event.matches ? 'light' : 'dark');
  });
}

// CUSTOM CURSOR
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

if (!isTouch) {
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function animCursor() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    if (cursor) { cursor.style.left = mx + 'px'; cursor.style.top = my + 'px'; }
    if (cursorRing) { cursorRing.style.left = rx + 'px'; cursorRing.style.top = ry + 'px'; }
    requestAnimationFrame(animCursor);
  })();

  document.querySelectorAll('a,button,.dept-card,.faculty-card,.news-item,.cta-link,.research-item,.stat-card').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
} else {
  if (cursor) cursor.style.display = 'none';
  if (cursorRing) cursorRing.style.display = 'none';
  document.body.style.cursor = 'auto';
}

// SMART NAV (Hide on Scroll Down, Show on Scroll Up)
const mainNav = document.getElementById('mainNav');
let lastScroll = 0;
const scrollThreshold = 100; // Only hide after 100px

window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY;

  // Background state (Blur/Glass)
  if (currentScroll > 60) mainNav?.classList.add('scrolled');
  else mainNav?.classList.remove('scrolled');

  // Directional Visibility
  if (currentScroll > lastScroll && currentScroll > scrollThreshold) {
    // Scrolling Down
    mainNav?.classList.add('nav-hidden');
  } else {
    // Scrolling Up
    mainNav?.classList.remove('nav-hidden');
  }

  lastScroll = currentScroll;
}, { passive: true });

// MOBILE MENU
const hamburger = document.getElementById('navHamburger');
const mobileMenu = document.getElementById('mobileMenu');
let menuOpen = false;
hamburger?.addEventListener('click', () => {
  menuOpen = !menuOpen;
  mobileMenu?.classList.toggle('open', menuOpen);
  document.body.style.overflow = menuOpen ? 'hidden' : '';
  const spans = hamburger.querySelectorAll('span');
  if (menuOpen) {
    spans[0].style.transform = 'translateY(6px) rotate(45deg)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'translateY(-6px) rotate(-45deg)';
  } else {
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});
mobileMenu?.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    menuOpen = false; mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
    hamburger?.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

// SCROLL REVEAL
const reveals = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
reveals.forEach(el => revealObs.observe(el));

// ANIMATED COUNTERS
function animCounter(el, target, suffix = '') {
  const duration = 1800, inc = target / (duration / 16);
  let val = 0;
  const run = () => {
    val += inc;
    if (val >= target) { el.textContent = target + suffix; return; }
    el.textContent = Math.floor(val) + suffix;
    requestAnimationFrame(run);
  };
  run();
}

const heroRight = document.querySelector('.hero-right');
if (heroRight) {
  const statsObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.stat-num').forEach((n, i) => {
        const raw = n.textContent.replace(/[^0-9]/g, '');
        const suffix = n.textContent.replace(/[0-9]/g, '');
        animCounter(n, parseInt(raw), suffix);
      });
      statsObs.unobserve(e.target);
    });
  }, { threshold: .3 });
  statsObs.observe(heroRight);
}
