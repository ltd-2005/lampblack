// Motion that answers the reader: cursor parallax, scroll parallax words, and type that stretches and thins.
//  - [data-depth="n"]   layers drift up to n px against the pointer (separate `translate`, so other tweens keep working)
//  - [data-ghost="w"]   a huge outlined word (.pword) behind the section slides sideways at its own speed while you scroll
//  - .kin               headings drift at a slower rate than the page as you scroll (scroll parallax, translate only)
//  - .h-xl/.h-l/.h-m    titles: letters near the pointer thin out, like type pulled under a lens (widths locked, no shift)
import { env } from './fx.js';
const { gsap, ScrollTrigger } = window;

const ptr = { x: .5, y: .5, sx: .5, sy: .5, cx: -1e4, cy: -1e4 };
if (env.fine && !env.reduced) {
  addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; ptr.cx = e.clientX; ptr.cy = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr.cx = ptr.cy = -1e4; });
}

function seen(list, margin = '10% 0px') {
  const io = new IntersectionObserver((es) => es.forEach((e) => { const it = list.find((l) => l.el === e.target); if (it) it.vis = e.isIntersecting; }), { rootMargin: margin });
  list.forEach((l) => io.observe(l.el));
  return io;
}

function depth(root) {
  // on a photo frame the picture inside moves (the frame is 24% oversized), so the frame edges never show
  const list = [...root.querySelectorAll('[data-depth]')].map((el) => ({ el: el.classList.contains('ph') ? (el.querySelector('picture') || el.querySelector('.ph-in')) : el, d: parseFloat(el.dataset.depth) || 12, x: 0, y: 0, vis: false })).filter((l) => l.el);
  if (!list.length) return null;
  const io = seen(list);
  return { io, step(k) {
    for (const l of list) {
      if (!l.vis) continue;
      const tx = (.5 - ptr.sx) * l.d * 2, ty = (.5 - ptr.sy) * l.d * 1.2;
      const nx = l.x + (tx - l.x) * k, ny = l.y + (ty - l.y) * k;
      if (Math.abs(nx - l.x) > .02 || Math.abs(ny - l.y) > .02) { l.x = nx; l.y = ny; l.el.style.translate = `${nx.toFixed(2)}px ${ny.toFixed(2)}px`; }
    }
  } };
}

function ghosts(root) {
  const secs = [...root.querySelectorAll('[data-ghost]')];
  const tws = secs.map((s, i) => {
    let g = s.querySelector(':scope > .pword');
    if (!g) { g = document.createElement('span'); g.className = 'pword'; g.setAttribute('aria-hidden', 'true'); g.textContent = s.dataset.ghost; s.prepend(g); }
    if (env.reduced) return null;
    const dir = i % 2 ? 1 : -1;
    return gsap.fromTo(g, { xPercent: dir < 0 ? 4 : -38 }, { xPercent: dir < 0 ? -38 : 4, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: .9 } });
  });
  return () => tws.forEach((t) => t && t.scrollTrigger && (t.scrollTrigger.kill(), t.kill()));
}

// Scroll parallax: titles sit "behind" the content, so they travel more slowly than it does (a small, scroll-linked translateY).
// Only the separate `translate` property is written (never rotate/skew), positions are cached, and work runs in the shared rAF tick.
function stretch(root) {
  root.querySelectorAll('.sec-head > h2, .page-hero h1.h-xl, .latest-head h2, .impact-top h2, .foot-cta h2, .svc-head h2').forEach((h) => h.classList.add('kin'));
  const list = [...root.querySelectorAll('.kin')].map((el) => ({ el, vis: false, c: 0, h: 0, y: 0, set: NaN }));
  if (!list.length) return null;
  const io = seen(list, '20% 0px');
  const F = .22;
  const measure = () => {
    const sy = scrollY;
    for (const l of list) {
      const r = l.el.getBoundingClientRect();
      l.h = r.height; l.c = r.top + sy + r.height / 2 - l.y; // document centre, minus the shift we applied
    }
  };
  measure();
  let mt = 0;
  const remeasure = () => { clearTimeout(mt); mt = setTimeout(measure, 150); };
  addEventListener('resize', remeasure, { passive: true });
  ScrollTrigger.addEventListener('refresh', measure);
  const off = () => { removeEventListener('resize', remeasure); ScrollTrigger.removeEventListener('refresh', measure); clearTimeout(mt); list.forEach((l) => { l.el.style.translate = ''; }); };
  return { io, off, step() {
    if (env.reduced) return;
    const sy = scrollY, vh = innerHeight, cap = vh * .5 * F;
    for (const l of list) {
      if (!l.vis) continue;
      if (l.h === 0) { measure(); }
      const anchor = Math.min(vh / 2, l.c);              // where the title rests with no offset
      let y = F * (anchor - (l.c - sy));
      y = Math.max(-cap, Math.min(cap, y));
      y = Math.round(y * 10) / 10;
      if (y !== l.set) { l.set = y; l.y = y; l.el.style.translate = `0 ${y}px`; }
    }
  } };
}

// Section titles: letters near the pointer thin out (towards the light end of the weight axis), smoothly eased.
// No layout shift: each letter's width is locked to its resting width while the pointer is near, and letters only ever get narrower.
function lens(root) {
  if (!env.fine || env.reduced) return null;
  const heads = [...root.querySelectorAll('.h-xl[data-split],.h-l[data-split],.h-m[data-split],h1.h-xl')].map((el) => ({ el, vis: false, on: false, chars: [], r: null }));
  if (!heads.length) return null;
  const io = seen(heads, '0px');
  const R = 280, BASE_MIN = 260;
  const lock = (h) => {
    const cs = [...h.el.querySelectorAll('.char')].filter((c) => !c.children.length);
    const hr = h.el.getBoundingClientRect();
    h.chars = cs.map((el) => { const r = el.getBoundingClientRect(); return { el, w: r.width, x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2, f: 0, set: -1, base: parseFloat(getComputedStyle(el).fontWeight) || 850 }; });
    h.chars.forEach((c) => { c.el.style.width = c.w + 'px'; c.el.style.textAlign = 'center'; });
    h.on = true;
  };
  const unlock = (h) => { h.chars.forEach((c) => { c.el.style.width = ''; c.el.style.textAlign = ''; c.el.style.fontWeight = ''; }); h.chars = []; h.on = false; };
  return { io, off() { heads.forEach((h) => h.on && unlock(h)); }, step(k) {
    const rects = heads.map((h) => (h.vis ? h.el.getBoundingClientRect() : null));
    for (let i = 0; i < heads.length; i++) {
      const h = heads[i], r = rects[i];
      const near = r && ptr.cx > r.left - R && ptr.cx < r.right + R && ptr.cy > r.top - R && ptr.cy < r.bottom + R;
      if (near && !h.on) lock(h);
      if (!h.on) continue;
      let busy = false;
      for (const c of h.chars) {
        const d = near ? Math.hypot(r.left + c.x - ptr.cx, (r.top + c.y - ptr.cy) * 1.3) : 1e9;
        const t = Math.max(0, 1 - d / R), tf = t * t * (3 - 2 * t);
        c.f += (tf - c.f) * k * .7;
        if (Math.abs(tf - c.f) < .004) c.f = tf;
        if (c.f !== tf) busy = true;
        const w = Math.round(c.base - (c.base - BASE_MIN) * c.f * .85);
        if (w !== c.set) { c.set = w; c.el.style.fontWeight = w; }
      }
      if (!near && !busy) unlock(h);
    }
  } };
}

export function kinetic(root) {
  const parts = [depth(root), stretch(root), lens(root)].filter(Boolean);
  const unGhost = ghosts(root);
  let tick = null;
  if (!env.reduced && parts.length) {
    tick = (t, dt) => {
      const k = 1 - Math.pow(.86, Math.min(dt, 50) / 16.7);
      ptr.sx += (ptr.x - ptr.sx) * k; ptr.sy += (ptr.y - ptr.sy) * k;
      parts.forEach((p) => p.step(k));
    };
    gsap.ticker.add(tick);
  }
  return () => {
    if (tick) gsap.ticker.remove(tick);
    parts.forEach((p) => { p.io && p.io.disconnect(); p.st && p.st.kill(); p.off && p.off(); });
    unGhost();
  };
}
