// Boot: loader, smooth scroll, router, menu, cursor, clock.
import { primePhotos } from './photoload.js';
import { bakeTextures } from './texture.js';
import { screens } from './screen.js';
import { kinetic } from './kinetic.js';
import { env, zig, lineField, ARROW, ph, esc, rich, plain, emphasis, mountMarquees } from './fx.js';
import { NAV, SITE } from './data.js';
import { routes } from './pages/index.js';

const { gsap, ScrollTrigger, Flip, Draggable, InertiaPlugin, CustomEase, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, Flip, Draggable, InertiaPlugin, CustomEase, SplitText);
gsap.config({ force3D: true });
ScrollTrigger.config({ ignoreMobileResize: true });
CustomEase.create('arch', '.76,0,.24,1');

const app = document.getElementById('app');
const announcer = document.getElementById('announcer');
const html = document.documentElement;

// ---------- Smooth scroll ----------
let lenis = null;
if (!env.reduced) {
  lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
export const scroller = {
  stop() { lenis ? lenis.stop() : (document.body.style.overflow = 'hidden'); },
  start() { lenis ? lenis.start() : (document.body.style.overflow = ''); },
  top() { lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0); },
  to(y) { lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: env.reduced ? 'auto' : 'smooth' }); },
};
window.__scroller = scroller;

// Links and photos never start the browser's own drag-and-drop, which would cancel the carousel and board drags
document.addEventListener('dragstart', (e) => { if (e.target.closest && e.target.closest('a, img, .ph, [data-cursor]')) e.preventDefault(); });

// ---------- Scrollbar: always there, so nothing shifts when the page locks for a menu or a transition ----------
(() => {
  const sb = document.createElement('div'); sb.className = 'sbar'; sb.setAttribute('aria-hidden', 'true'); sb.innerHTML = '<i></i>';
  document.body.appendChild(sb);
  const th = sb.firstChild, root = document.documentElement;
  let docH = 1, vh = 1, lastT = -1, lastH = -1, drag = null;
  const measure = () => { docH = root.scrollHeight; vh = innerHeight; };
  new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); measure();
  const pos = () => (lenis ? lenis.scroll : scrollY);
  const geo = () => { const h = Math.max(48, vh * vh / docH), max = Math.max(1, docH - vh); return { h, max, room: Math.max(1, vh - h) }; };
  gsap.ticker.add(() => {
    const { h, max, room } = geo();
    const t = Math.round(Math.min(1, Math.max(0, pos() / max)) * room);
    if (h !== lastH) { th.style.height = h + 'px'; lastH = h; }
    if (t !== lastT) { th.style.transform = `translate3d(0,${t}px,0)`; lastT = t; }
  });
  const go = (y) => { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); };
  th.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); th.setPointerCapture(e.pointerId); drag = { y: e.clientY, s: pos() }; sb.classList.add('drag'); });
  th.addEventListener('pointermove', (e) => { if (!drag || (lenis && lenis.isStopped)) return; const { max, room } = geo(); go(Math.min(max, Math.max(0, drag.s + (e.clientY - drag.y) * max / room))); });
  const end = () => { drag = null; sb.classList.remove('drag'); };
  th.addEventListener('pointerup', end); th.addEventListener('pointercancel', end);
  sb.addEventListener('pointerdown', (e) => { if (e.target !== sb || (lenis && lenis.isStopped)) return; const { h, max, room } = geo(); scroller.to(Math.min(max, Math.max(0, (e.clientY - h / 2) / room * max))); });
})();

bakeTextures();

// ---------- Grain (baked once) ----------
(() => {
  const c = document.createElement('canvas'); c.width = c.height = 180;
  const x = c.getContext('2d'), d = x.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  document.querySelector('.grain').style.backgroundImage = `url(${c.toDataURL()})`;
})();

// ---------- Clock ----------
const clockEl = document.querySelector('.clock-time');
const tick = () => { clockEl.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: SITE.tz }); };
tick(); setInterval(tick, 15000);

// ---------- Cursor ----------
const cursor = document.querySelector('.cursor');
if (env.fine && !env.reduced) {
  html.classList.add('has-cursor');
  const dot = cursor, disc = cursor.querySelector('.cursor-disc span');
  const xTo = gsap.quickTo(dot, 'x', { duration: .32, ease: 'power3' });
  const yTo = gsap.quickTo(dot, 'y', { duration: .32, ease: 'power3' });
  addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerover', (e) => {
    const lab = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button, [role="button"], input, label, select, textarea');
    cursor.classList.toggle('is-label', !!lab);
    if (lab) disc.textContent = lab.dataset.cursor;
    cursor.classList.toggle('is-link', !lab && !!link);
  });
  document.addEventListener('pointerleave', () => gsap.to(cursor, { autoAlpha: 0, duration: .2 }));
  document.addEventListener('pointerenter', () => gsap.to(cursor, { autoAlpha: 1, duration: .2 }));
}

// ---------- Menu ----------
const menu = document.getElementById('menu');
const menuBtn = document.getElementById('menuBtn');
const nav = menu.querySelector('.menu-nav');
nav.innerHTML = NAV.map((n, i) => `<a href="${n.href}" data-i="${i}"><span class="mi">${n.label}</span>${ARROW}</a>`).join('');
menu.querySelector('.menu-pics').innerHTML = NAV.map((n) => ph(n.ph, 'auto')).join('');
menu.querySelector('.menu-socials').innerHTML = SITE.socials.map((s) => `<a href="#/contact" class="link">${s}</a>`).join('');
zig(menu.querySelector('.menu-zig'), { gap: 34, amp: 18, seg: 70, w: 900, h: 1200 });
const pics = [...menu.querySelectorAll('.menu-pics .ph')];
let menuOpen = false, lastFocus = null, curPic = -1;
const showPic = (i) => {
  if (i === curPic) return;
  const el = pics[i];
  gsap.set(el, { zIndex: 2 + Math.random() });
  pics.forEach((p) => p !== el && gsap.set(p, { zIndex: 1 }));
  gsap.fromTo(el, { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: .8, ease: 'arch' });
  gsap.fromTo(el.querySelector('.ph-in'), { scale: 1.25 }, { scale: 1, duration: 1.2, ease: 'expo.out' });
  curPic = i;
};
nav.querySelectorAll('a').forEach((a) => { a.addEventListener('pointerenter', () => showPic(+a.dataset.i)); a.addEventListener('focus', () => showPic(+a.dataset.i)); });
function openMenu() {
  if (menuOpen) return; menuOpen = true; lastFocus = document.activeElement;
  menu.hidden = false; document.body.classList.add('menu-open'); menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Close menu');
  scroller.stop();
  const cur = location.hash || '#/';
  nav.querySelectorAll('a').forEach((a) => a.toggleAttribute('aria-current', cur.startsWith(a.getAttribute('href'))) || a.removeAttribute('aria-current'));
  nav.querySelectorAll('a').forEach((a) => { if (cur.startsWith(a.getAttribute('href'))) a.setAttribute('aria-current', 'page'); });
  curPic = -1; showPic(0);
  const d = env.reduced ? .01 : 1;
  gsap.timeline()
    .to('.menu-left', { clipPath: 'inset(0% 0% 0% 0%)', duration: .9 * d, ease: 'arch' })
    .to('.menu-right', { clipPath: 'inset(0% 0% 0% 0%)', duration: .9 * d, ease: 'arch' }, .12 * d)
    .from(nav.querySelectorAll('.mi'), { yPercent: 110, duration: .9 * d, ease: 'expo.out', stagger: .05 }, .35 * d)
    .from('.menu-meta', { autoAlpha: 0, y: 20, duration: .6 * d }, .6 * d);
  setTimeout(() => nav.querySelector('a').focus({ preventScroll: true }), 300);
}
function closeMenu(instant) {
  if (!menuOpen) return; menuOpen = false;
  document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu');
  const done = () => { menu.hidden = true; scroller.start(); };
  if (instant) { gsap.set('.menu-left', { clipPath: 'inset(0% 100% 0% 0%)' }); gsap.set('.menu-right', { clipPath: 'inset(100% 0% 0% 0%)' }); done(); return; }
  gsap.timeline({ onComplete: done })
    .to('.menu-right', { clipPath: 'inset(0% 0% 100% 0%)', duration: .7, ease: 'arch' })
    .to('.menu-left', { clipPath: 'inset(0% 0% 0% 100%)', duration: .7, ease: 'arch' }, .08)
    .set('.menu-left', { clipPath: 'inset(0% 100% 0% 0%)' }).set('.menu-right', { clipPath: 'inset(100% 0% 0% 0%)' });
  lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
}
menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) closeMenu();
  if (e.key === 'Tab' && menuOpen) {
    const f = [menuBtn, ...menu.querySelectorAll('a')];
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
});

// ---------- Rail: progress + section spy ----------
const railBar = document.querySelector('.rail-progress i');
const railSec = document.querySelector('.rail-section span');
let spyName = '';
const setSpy = (name) => {
  if (!name || name === spyName) return; spyName = name;
  if (env.reduced) { railSec.textContent = name; return; }
  gsap.timeline().to(railSec, { yPercent: -110, duration: .3, ease: 'power2.in' }).add(() => (railSec.textContent = name)).fromTo(railSec, { yPercent: 110 }, { yPercent: 0, duration: .5, ease: 'expo.out' });
};
const isRow = () => innerWidth < 1024;
// page height is cached (ResizeObserver), so this per-frame update never forces a layout
let railMax = 1, railLast = '';
new ResizeObserver(() => { railMax = document.documentElement.scrollHeight - innerHeight; }).observe(document.body);
addEventListener('resize', () => { railMax = document.documentElement.scrollHeight - innerHeight; });
gsap.ticker.add(() => {
  const p = railMax > 0 ? Math.min(1, scrollY / railMax) : 0;
  const v = (isRow() ? 'scaleX(' : 'scaleY(') + p.toFixed(4) + ')';
  if (v !== railLast) { railBar.style.transform = v; railLast = v; }
});

// ---------- Loader: four seconds on every load ----------
function buildLoader() {
  const L = document.getElementById('loader');
  const word = L.querySelector('.loader-word');
  word.innerHTML = [...'LAMPBLACK'].map((c) => `<span class="lw"><b>${c}</b><i></i></span>`).join('');
  zig(L.querySelector('.lp-b .zig'), { gap: 30, amp: 16, seg: 64, color: '#101317' });
  return L;
}
function runLoader(onReveal) {
  const L = buildLoader();
  document.body.classList.add('is-loading');
  const stopLines = env.reduced ? null : lineField(L.querySelector('.loader-lines'), { color: 'rgba(227,225,217,.16)' });
  const num = L.querySelector('.loader-num'), bar = L.querySelector('.loader-bar i');
  const count = { v: 0 };
  return new Promise((resolve) => {
    const finish = () => { L.classList.add('done'); document.body.classList.remove('is-loading'); stopLines && stopLines(); resolve(); };
    if (env.reduced) {
      gsap.set(L.querySelectorAll('.lw b'), { opacity: 1 });
      gsap.timeline({ onComplete: finish })
        .to(count, { v: 100, duration: 3.6, ease: 'none', onUpdate: () => { num.textContent = String(Math.round(count.v)).padStart(3, '0'); bar.style.transform = `scaleX(${count.v / 100})`; } })
        .add(onReveal)
        .to(L, { autoAlpha: 0, duration: .4 });
      return;
    }
    const letters = L.querySelectorAll('.lw b'), bars = L.querySelectorAll('.lw i');
    const A = L.querySelector('.lp-a'), B = L.querySelector('.lp-b');
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(count, { v: 100, duration: 3, ease: 'power2.inOut', onUpdate: () => { num.textContent = String(Math.round(count.v)).padStart(3, '0'); bar.style.transform = `scaleX(${count.v / 100})`; } }, 0)
      .from(L.querySelector('.loader-lines'), { autoAlpha: 0, duration: .8 }, 0)
      // bars black out each letter slot, then lift off to reveal the name
      .to(bars, { scaleX: 1, duration: .38, ease: 'power3.inOut', stagger: .05 }, .15)
      .set(letters, { autoAlpha: 0 }, 0)
      .set(letters, { autoAlpha: 1 }, .78)
      .to(bars, { scaleX: 0, transformOrigin: 'right center', duration: .5, ease: 'power3.inOut', stagger: .05 }, 1.0)
      .from(letters, { color: '#e2c84b', duration: .9, stagger: .05 }, 1.0)
      .from(L.querySelector('.loader-count'), { autoAlpha: 0, y: 14, duration: .6 }, .2)
      .to(letters, { yPercent: -110, duration: .55, ease: 'power3.in', stagger: .03 }, 2.45)
      .to(L.querySelector('.loader-count'), { autoAlpha: 0, duration: .3 }, 2.6)
      // two diagonal panels sweep in, then split apart over the hero
      .set([A, B], { visibility: 'visible' }, 2.7)
      .fromTo(A, { clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 62% 0%, 40% 100%, 0% 100%)', duration: .45, ease: 'power3.inOut' }, 2.7)
      .fromTo(B, { clipPath: 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)' }, { clipPath: 'polygon(62% 0%, 100% 0%, 100% 100%, 40% 100%)', duration: .45, ease: 'power3.inOut' }, 2.78)
      .set(L, { backgroundColor: 'transparent' }, 3.2)
      .set([L.querySelector('.loader-lines'), L.querySelector('.loader-mark')], { autoAlpha: 0 }, 3.2)
      .add(onReveal, 3.2)
      .to(A, { xPercent: -75, duration: .8, ease: 'power3.inOut' }, 3.2)
      .to(B, { xPercent: 75, duration: .8, ease: 'power3.inOut' }, 3.2);
  });
}

// ---------- Router + page transitions ----------
const pt = document.getElementById('pt');
const ptA = pt.querySelector('.pt-a'), ptB = pt.querySelector('.pt-b'), ptName = pt.querySelector('.pt-name');
const tear = (() => {
  // jagged left and right edges for the torn sheets
  let s = 3, r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const n = 22, left = [], right = [];
  for (let i = 0; i <= n; i++) { left.push(`${(r() * 8).toFixed(1)}% ${(i / n * 100).toFixed(1)}%`); right.push(`${(92 + r() * 8).toFixed(1)}% ${(100 - i / n * 100).toFixed(1)}%`); }
  return `polygon(${left.join(',')},${right.join(',')})`;
})();
gsap.set([ptA, ptB], { clipPath: tear });

let current = null, ctx = null, cleanup = null, mqOff = null, busy = false, navCount = 0;

function match(hash) {
  const path = (hash || '').replace(/^#\/?/, '').replace(/\/$/, '');
  const parts = path ? path.split('/') : [];
  for (const r of routes) {
    const m = r.match(parts);
    if (m) return { route: r, params: m };
  }
  return { route: routes.find((r) => r.id === '404'), params: {} };
}

function mount(hash) {
  const { route, params } = match(hash);
  if (ctx) { ctx.revert(); ctx = null; }
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  if (mqOff) { mqOff(); mqOff = null; }
  ScrollTrigger.getAll().forEach((t) => t.kill());
  const page = route.page(params);
  document.title = page.title ? `${plain(page.title)} | Lampblack` : 'Lampblack | Investigative newsroom, Bristol';
  const md = document.querySelector('meta[name="description"]'); if (page.description) md.setAttribute('content', plain(page.description));
  app.innerHTML = rich(page.html);
  scroller.top();
  spyName = ''; setSpy(page.label || 'Lampblack');
  ctx = gsap.context(() => { const c = page.mount && page.mount(app); if (typeof c === 'function') cleanup = c; const offs = [mountMarquees(app), screens(app), kinetic(app)]; mqOff = () => offs.forEach((f) => f()); }, app);
  // section spy
  app.querySelectorAll('[data-name]').forEach((s) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => st.isActive && setSpy(s.dataset.name) }));
  ScrollTrigger.refresh();
  primePhotos();
  emphasis(app);
  current = { route, page };
  return page;
}

async function go(hash, { push = true } = {}) {
  if (busy) return; busy = true;
  if (menuOpen) closeMenu(true);
  const { route, params } = match(hash);
  const label = route.label ? route.label(params) : 'Lampblack';
  navCount++;
  const fast = navCount > 2 ? .75 : 1;
  scroller.stop();
  if (push && location.hash !== hash) { try { history.pushState(null, '', hash); } catch (e) { /* sandboxed frames */ } }
  if (env.reduced) {
    await gsap.to(app, { autoAlpha: 0, duration: .15 });
    const page = mount(hash);
    await gsap.to(app, { autoAlpha: 1, duration: .15 });
    page.intro && page.intro(app);
  } else {
    ptName.innerHTML = `<span>${esc(label)}</span>`;
    gsap.set(pt, { visibility: 'visible' });
    await gsap.timeline()
      .fromTo(ptA, { xPercent: 110 }, { xPercent: 0, duration: .75 * fast, ease: 'arch' })
      .fromTo(ptB, { xPercent: 110 }, { xPercent: 0, duration: .75 * fast, ease: 'arch' }, .1 * fast)
      .fromTo(ptName.firstChild, { yPercent: 110 }, { yPercent: 0, duration: .7 * fast, ease: 'expo.out' }, .45 * fast)
      .to({}, { duration: .3 * fast });
    const page = mount(hash);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    gsap.timeline({ onComplete: () => gsap.set(pt, { visibility: 'hidden' }) })
      .to(ptName.firstChild, { yPercent: -110, duration: .45 * fast, ease: 'power3.in' })
      .to(ptB, { xPercent: -110, duration: .8 * fast, ease: 'arch' }, .15 * fast)
      .to(ptA, { xPercent: -110, duration: .8 * fast, ease: 'arch' }, .25 * fast)
      .add(() => page.intro && page.intro(app), .45 * fast);
  }
  announcer.textContent = `${label} page`;
  app.focus({ preventScroll: true });
  scroller.start();
  busy = false;
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const h = a.getAttribute('href');
  if (h === (location.hash || '#/') && !menuOpen) { scroller.to(0); return; }
  go(h);
});
addEventListener('popstate', () => go(location.hash || '#/', { push: false }));
addEventListener('hashchange', () => { if (!busy && current) go(location.hash || '#/', { push: false }); });

// ---------- Boot ----------
(async () => {
  const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  let page;
  const loading = runLoader(() => page && page.intro && page.intro(app));
  await fonts;
  html.classList.add('fonts-ready');
  page = mount(location.hash || '#/');
  if (lenis) lenis.stop();
  await loading;
  if (lenis) lenis.start();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
