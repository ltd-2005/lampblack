// Motion that answers the reader: cursor parallax, scroll parallax words, and type that stretches and thins.
//  - [data-depth="n"]   layers drift up to n px against the pointer (separate `translate`, so other tweens keep working)
//  - [data-ghost="w"]   a huge outlined word (.pword) behind the section slides sideways at its own speed while you scroll
//  - .kin               headings lean and stretch with scroll speed, then settle
//  - .page-hero h1      letters near the pointer thin out and stretch, like type pulled under a lens
import { env } from './fx.js';
const { gsap, ScrollTrigger } = window;

const ptr = { x: .5, y: .5, sx: .5, sy: .5 };
if (env.fine && !env.reduced) addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth; ptr.y = e.clientY / innerHeight; }, { passive: true });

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

function stretch(root) {
  root.querySelectorAll('.sec-head > h2, .page-hero h1.h-xl, .latest-head h2, .impact-top h2, .foot-cta h2, .svc-head h2').forEach((h) => h.classList.add('kin'));
  const list = [...root.querySelectorAll('.kin')].map((el) => ({ el, vis: false, last: '' }));
  if (!list.length) return null;
  const io = seen(list, '0px');
  let v = 0, cur = 0;
  const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { v = s.getVelocity(); } });
  return { io, st, step(k) {
    v *= .9;
    const target = Math.max(-1, Math.min(1, v / 3200));
    cur += (target - cur) * k;
    const sk = (cur * -4).toFixed(2), sy = (1 + Math.abs(cur) * .14).toFixed(3);
    const val = `${sk}|${sy}`;
    for (const l of list) {
      if (!l.vis || l.last === val) continue;
      l.last = val;
      l.el.style.setProperty('--sk', sk + 'deg'); l.el.style.setProperty('--sy', sy);
    }
  } };
}

function lens(root) {
  const h = root.querySelector('.page-hero h1');
  if (!h || !env.fine || env.reduced) return null;
  const hero = h.closest('.page-hero');
  let chars = [], on = false, dirty = false, px = -1e4, py = -1e4;
  const measure = () => { chars = [...h.querySelectorAll('div div, .char')].filter((c) => !c.children.length).map((el) => { const r = el.getBoundingClientRect(); return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, w: 900 }; }); };
  const enter = (e) => { on = true; measure(); px = e.clientX; py = e.clientY; dirty = true; };
  const move = (e) => { px = e.clientX; py = e.clientY; dirty = true; };
  const leave = () => { on = false; dirty = true; px = py = -1e4; };
  hero.addEventListener('pointerenter', enter); hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave);
  return { off() { hero.removeEventListener('pointerenter', enter); hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', leave); }, step() {
    if (!dirty) return; dirty = false;
    for (const c of chars) {
      const d = Math.hypot(c.x - px, (c.y - py) * 1.4), f = on ? Math.max(0, 1 - d / 300) : 0;
      const w = Math.round((900 - 640 * f * f) / 20) * 20;
      if (w !== c.w) { c.w = w; c.el.style.fontWeight = w; c.el.style.scale = f > .01 ? `1 ${(1 + f * .12).toFixed(3)}` : ''; }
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
