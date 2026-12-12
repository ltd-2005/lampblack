// Shared helpers: environment, placeholders, reveals, wipes, pointer effects.
const { gsap, ScrollTrigger, SplitText } = window;
import { META } from './photo-meta.js';
import { PHOTOS, P } from './photos.js';

export const env = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  fine: matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches,
  lowPower: (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || !!(navigator.connection && navigator.connection.saveData),
  get wide() { return innerWidth >= 1024; },
};

export const ARROW = '<svg viewBox="0 0 20 14" aria-hidden="true"><path d="M0 7h17M11 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
export const PLAY = '<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M2 1.5v23L22.5 13z" fill="currentColor"/></svg>';
export const CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10.5l5 5L18 4"/></svg>';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Emphasis in copy: **key words** turn bold, {{key line}} turns bold in the section's accent.
// Only text between tags is converted; inside attributes the markers are simply removed.
export const plain = (s) => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\{\{(.+?)\}\}/g, '$1');
export function rich(html) {
  return String(html).split(/(<[^>]*>)/).map((part) => part[0] === '<' ? plain(part)
    : part.replace(/\*\*(.+?)\*\*/g, '<strong class="kw">$1</strong>').replace(/\{\{(.+?)\}\}/g, '<strong class="ka">$1</strong>')).join('');
}

// Accent emphasis fades from plain text into the accent (and, on light sections, a highlighter stroke) as it is read.
export function emphasis(root) {
  const els = root.querySelectorAll('.ka');
  if (env.reduced) { els.forEach((m) => m.classList.add('on')); return; }
  els.forEach((m) => ScrollTrigger.create({ trigger: m, start: 'top 84%', once: true, onEnter: () => m.classList.add('on') }));
}

// Placeholder image: [label, top, bottom]
export function ph(p, ratio = '3/2', cls = '', attrs = '') {
  const [label, a, b, n] = p;
  const m = n && META[n];
  if (!m) return `<div class="ph ${cls}" style="--a:${a};--b:${b};--r:${ratio}" role="img" aria-label="${esc(label)}" ${attrs}><div class="ph-in"></div><div class="ph-cap">${esc(label)}</div></div>`;
  // Photo n of 40: AVIF with a WebP fallback in four widths. Nothing downloads until photoload.js starts it,
  // and a 32 px preview fills the frame until then.
  const base = `img/${n}-${PHOTOS[n - 1].slug}-`;
  const set = (ext) => m.w.map((w) => `${base}${w}.${ext} ${w}w`).join(', ');
  return `<div class="ph has-img ${cls}" style="--a:${a};--b:${b};--r:${ratio};--lq:url(${m.lq})" role="img" aria-label="${esc(label)}" ${attrs}><div class="ph-in"><picture><source type="image/avif" data-srcset="${set('avif')}"><img data-srcset="${set('webp')}" alt="" draggable="false" decoding="async" width="${m.w[m.w.length - 1]}" height="${Math.round(m.w[m.w.length - 1] / m.r)}"></picture></div></div>`;
}

export function btn(href, label, cls = '', extra = '') {
  return `<a class="btn ${cls}" href="${href}" ${extra}><span class="bf"></span><span class="bl"><span>${label}</span><span aria-hidden="true">${label}</span></span>${ARROW}</a>`;
}
export function button(label, cls = '', extra = '') {
  return `<button class="btn ${cls}" ${extra}><span class="bf"></span><span class="bl"><span>${label}</span><span aria-hidden="true">${label}</span></span>${ARROW}</button>`;
}

export const fmtDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Zig-zag chevron lines in an SVG (menu, loader panel, page heroes)
export function zig(svg, { gap = 26, amp = 14, seg = 60, color = 'currentColor', w = 1400, h = 900 } = {}) {
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  let d = '';
  for (let x = -amp; x < w + amp; x += gap) {
    d += `M${x} 0`;
    for (let y = seg, i = 1; y <= h + seg; y += seg, i++) d += `L${x + (i % 2 ? amp : 0)} ${y}`;
  }
  svg.innerHTML = `<path d="${d}" fill="none" stroke="${color}" stroke-width="1"/>`;
}

// Canvas field of chevron lines that bend away from the pointer (loader + footer)
export function lineField(canvas, { color = 'rgba(227,225,217,.22)', gap = 22, amp = 10, seg = 54, push = 60, gate = () => true } = {}) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, raf = 0, visible = true, t = 0, last = 0;
  const p = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
  const size = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, env.lowPower ? 1.25 : 1.75);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr;
  };
  const draw = (now) => {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; t += dt;
    p.x += (p.tx - p.x) * .12; p.y += (p.ty - p.y) * .12;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.beginPath();
    const drift = Math.sin(t * .6) * 4;
    for (let x = -amp; x < W + gap; x += gap) {
      for (let y = 0, i = 0; y <= H + seg; y += seg, i++) {
        let px = x + (i % 2 ? amp : 0) + drift * (i % 2 ? 1 : -1);
        const dx = px - p.x, dy = y - p.y, d2 = dx * dx + dy * dy;
        if (d2 < 40000) { const f = 1 - Math.sqrt(d2) / 200; px += (dx >= 0 ? 1 : -1) * f * f * push; }
        i === 0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y);
      }
    }
    ctx.stroke();
    if (visible && gate() && !env.reduced) raf = requestAnimationFrame(draw);
  };
  const move = (e) => { const r = canvas.getBoundingClientRect(); p.tx = e.clientX - r.left; p.ty = e.clientY - r.top; if (p.x < -9000) { p.x = p.tx; p.y = p.ty; } };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(draw); });
  size(); io.observe(canvas);
  const ro = new ResizeObserver(() => { size(); if (!raf) raf = requestAnimationFrame(draw); }); ro.observe(canvas);
  addEventListener('pointermove', move, { passive: true });
  raf = requestAnimationFrame(draw);
  const off = () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); };
  // a gated field (one that sits under the page) is woken again when it can be seen
  off.wake = () => { if (!raf && visible) raf = requestAnimationFrame(draw); };
  return off;
}

// ---------- Text reveals ----------
// Titles are sized for their heaviest weight (the resting one), so hover can only make letters narrower: the widest word always fits and nothing re-wraps.
function fitTitle(el) {
  el.style.fontSize = '';
  const box = el.clientWidth ? el : el.parentElement;
  const avail = box.clientWidth;
  if (!avail) return;
  let widest = 0;
  el.querySelectorAll('.word').forEach((w) => { widest = Math.max(widest, w.getBoundingClientRect().width); });
  if (widest > avail * .97) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * avail * .97 / widest).toFixed(2) + 'px';
}
// once the reveal has played, nothing needs clipping any more: let glyphs overflow their line box freely
function unmask(el) { el.querySelectorAll('.line-mask,.split-line').forEach((m) => { m.style.overflow = 'visible'; m.style.paddingTop = ''; }); }

export function splitReveal(root) {
  root.querySelectorAll('[data-split]').forEach((el) => {
    const kind = el.dataset.split || 'lines';
    const redact = el.hasAttribute('data-redact');
    const delay = parseFloat(el.dataset.delay || 0);
    const intro = el.hasAttribute('data-intro'); // played by page intro, not on scroll
    if (env.reduced) { el.style.visibility = 'visible'; return; }
    SplitText.create(el, {
      type: kind === 'chars' || el.matches('.h-xl,.h-l,.h-m') ? 'lines,words,chars' : 'lines',
      charsClass: 'char',
      wordsClass: 'word',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        el.style.visibility = 'visible';
        if (self.chars && self.chars.length) fitTitle(el);
        const tl = gsap.timeline({ paused: intro, onComplete: () => unmask(el), delay, scrollTrigger: intro ? null : { trigger: el, start: 'top 88%', once: true } });
        if (kind === 'chars') {
          tl.from(self.chars, { yPercent: 115, rotate: 7, duration: 1.1, ease: 'expo.out', stagger: .028 });
        } else {
          tl.from(self.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .09 });
        }
        if (redact) {
          self.lines.forEach((ln, i) => {
            const bar = document.createElement('span'); bar.className = 'redact-bar'; bar.setAttribute('aria-hidden', 'true');
            ln.appendChild(bar);
            tl.fromTo(bar, { scaleX: 1 }, { scaleX: 0, duration: .75, ease: 'power4.inOut' }, .45 + i * .1);
          });
        }
        if (intro) el._intro = tl;
        return tl;
      },
    });
  });
}

export function playIntro(root) {
  root.querySelectorAll('[data-intro]').forEach((el) => el._intro && el._intro.play());
}

// ---------- Block reveals ----------
const R = {
  up: { from: { y: 70, autoAlpha: 0 }, to: { y: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out' } },
  fade: { from: { autoAlpha: 0 }, to: { autoAlpha: 1, duration: .9, ease: 'power2.out' } },
  left: { from: { x: -80, autoAlpha: 0 }, to: { x: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out' } },
  right: { from: { x: 80, autoAlpha: 0 }, to: { x: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out' } },
  clipUp: { from: { clipPath: 'inset(100% 0% 0% 0%)', autoAlpha: 1 }, to: { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut' } },
  clipL: { from: { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 1 }, to: { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut' } },
  diag: { from: { clipPath: 'polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)', autoAlpha: 1 }, to: { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 1.3, ease: 'power4.inOut' } },
  grow: { from: { scale: .86, autoAlpha: 0 }, to: { scale: 1, autoAlpha: 1, duration: 1.2, ease: 'expo.out' } },
};
const shardFrom = () => {
  const r = () => 30 + Math.random() * 40;
  return `polygon(${r()}% ${r()}%, ${r()}% ${r()}%, ${r()}% ${r()}%, ${r()}% ${r()}%, ${r()}% ${r()}%, ${r()}% ${r()}%)`;
};
export function blockReveal(root) {
  const groups = new Map();
  root.querySelectorAll('[data-r]').forEach((el) => {
    if (env.reduced) { gsap.set(el, { autoAlpha: 1 }); return; }
    const kind = el.dataset.r;
    const parent = el.parentElement;
    const idx = (groups.get(parent) || 0); groups.set(parent, idx + 1);
    const delay = parseFloat(el.dataset.delay || 0) + (el.hasAttribute('data-stagger') ? idx * .1 : 0);
    const st = { trigger: el, start: 'top 90%', once: true };
    if (kind === 'shard') {
      gsap.fromTo(el, { clipPath: shardFrom(), autoAlpha: 1 }, { clipPath: 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 100%, 50% 100%, 0% 100%)', duration: 1.4, ease: 'expo.inOut', delay, scrollTrigger: st, onComplete: () => (el.style.clipPath = '') });
      const inn = el.querySelector('.ph-in'); if (inn) gsap.from(inn, { scale: 1.35, duration: 1.8, ease: 'expo.out', delay, scrollTrigger: st });
      return;
    }
    const def = R[kind] || R.up;
    gsap.fromTo(el, def.from, { ...def.to, delay, scrollTrigger: st, clearProps: kind.startsWith('clip') || kind === 'diag' ? 'clipPath' : '' });
    if (kind.startsWith('clip') || kind === 'diag') { const inn = el.querySelector('.ph-in'); if (inn) gsap.from(inn, { scale: 1.3, duration: 1.7, ease: 'expo.out', delay, scrollTrigger: st }); }
  });
}

export function parallax(root) {
  if (env.reduced) return;
  root.querySelectorAll('[data-par] .ph-in, .ph[data-par] .ph-in').forEach((inn) => {
    const host = inn.closest('[data-par]');
    const amt = parseFloat(host.dataset.par || 8);
    gsap.fromTo(inn, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  root.querySelectorAll('[data-speed]').forEach((el) => {
    const s = parseFloat(el.dataset.speed);
    gsap.to(el, { yPercent: s * -100, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

export function drawLines(root) {
  root.querySelectorAll('.hr[data-draw]').forEach((el) => {
    if (env.reduced) return;
    gsap.from(el, { scaleX: 0, duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}

// Scrub-lit words, with optional inline photo pills: wrap words in .w
export function scrubWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('pill')) walk(n);
    });
  };
  walk(el);
  const words = el.querySelectorAll('.w');
  const pills = el.querySelectorAll('.pill');
  if (env.reduced) { gsap.set(words, { opacity: 1 }); return; }
  gsap.to(words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 45%', scrub: .6 } });
  pills.forEach((p) => gsap.from(p, { scaleX: 0, scaleY: .4, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'top 50%', scrub: .6 } }));
}

// Odometer digits: final text kept in aria-label
export function odometer(el, value, { dec = 0, prefix = '', suffix = '', duration = 2, trigger, start = 'top 85%' } = {}) {
  const str = prefix + Number(value).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suffix;
  el.setAttribute('aria-label', str);
  el.innerHTML = [...str].map((c) => /\d/.test(c)
    ? `<span class="odo" aria-hidden="true"><span class="odo-d">${'0123456789'.split('').map((d) => `<span>${d}</span>`).join('')}</span></span>`
    : `<span aria-hidden="true">${c}</span>`).join('');
  const cols = el.querySelectorAll('.odo-d');
  const digits = [...str].filter((c) => /\d/.test(c)).map(Number);
  if (env.reduced) { cols.forEach((c, i) => gsap.set(c, { yPercent: -10 * digits[i] })); return; }
  cols.forEach((c, i) => gsap.fromTo(c, { yPercent: 0 }, { yPercent: -10 * digits[i], duration: duration + i * .15, ease: 'expo.inOut', scrollTrigger: trigger === false ? null : { trigger: trigger || el, start, once: true } }));
}
export function setOdo(el, n, pad = 2) {
  // roll an existing odometer to a new number (built with odometer() and same digit count)
  const s = String(n).padStart(pad, '0');
  el.querySelectorAll('.odo-d').forEach((c, i) => gsap.to(c, { yPercent: -10 * +s[i], duration: .8, ease: 'expo.inOut', overwrite: true }));
}

// ---------- Pointer ----------
export function magnetic() {
  // Buttons no longer follow the pointer (Đạt, Dec 11): kept as a no-op so callers stay simple.
}

// Marquee of words mixed with photo pills. items: strings are words, numbers are photos (1-40).
export function mq(items, { rev = false, label = '', dash = false } = {}) {
  const words = items.filter((it) => typeof it === 'string');
  const html = items.map((it) => typeof it === 'number'
    ? `<span class="mq-item mp"><span class="mp-in">${ph(P(it), 'auto', 'cover')}</span></span>`
    : `<span class="mq-item mw">${esc(it)}</span>`).join('');
  return `<div class="mq mqx${rev ? ' rev' : ''}${dash ? ' dash' : ''}" role="group" aria-label="${esc(label || words.join(', '))}"><div class="mq-track" aria-hidden="true">${html}</div></div>`;
}
export function mountMarquees(root) {
  const offs = [...root.querySelectorAll('.mqx')].map((el) => marquee(el, { speed: el.classList.contains('rev') ? 46 : 54, rev: el.classList.contains('rev') }));
  return () => offs.forEach((f) => f && f());
}

// Velocity marquee
export function marquee(el, { speed = 60, rev = false } = {}) {
  if (!el || el._mq) return null;
  el._mq = true;
  const track = el.querySelector('.mq-track');
  track.innerHTML += track.innerHTML;
  const items = [...track.querySelectorAll('.mq-item')], n = items.length / 2;
  items.forEach((it, i) => i >= n && it.setAttribute('aria-hidden', 'true'));
  // Hover: the word under the pointer thickens (its twin in the copied half too, so the loop never jumps)
  // and everything after it is pushed to the right by the wider word.
  let hot = -1;
  const heat = (i) => {
    if (i === hot) return;
    if (hot > -1) { items[hot].classList.remove('hot'); items[hot + n].classList.remove('hot'); }
    hot = i;
    if (hot > -1) { items[hot].classList.add('hot'); items[hot + n].classList.add('hot'); }
  };
  track.addEventListener('pointerover', (e) => { const it = e.target.closest('.mq-item'); if (it) heat(items.indexOf(it) % n); });
  el.addEventListener('pointerleave', () => heat(-1));
  if (env.reduced) return () => {};
  let x = 0, dir = rev ? 1 : -1, v = 0, slow = 1, visible = false, half = 0, lastX = null;
  const measure = () => (half = track.scrollWidth / 2);
  measure();
  const ro = new ResizeObserver(measure); ro.observe(track);
  const st = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => (visible = s.isActive), onUpdate: (s) => { v = Math.min(Math.abs(s.getVelocity()) / 150, 14); dir = (s.direction === 1 ? -1 : 1) * (rev ? -1 : 1); } });
  const ease = (to) => gsap.to({ s: slow }, { s: to, duration: .6, onUpdate() { slow = this.targets()[0].s; } });
  el.addEventListener('pointerenter', () => ease(.3));
  el.addEventListener('pointerleave', () => ease(1));
  const tick = (t, dt) => {
    if (!visible || !half) return;
    x += dir * (speed + v * 60) * (dt / 1000) * slow;
    v *= .92;
    if (x <= -half) x += half; if (x > 0) x -= half;
    const r = Math.round(x * 10) / 10;
    if (r !== lastX) { track.style.transform = `translate3d(${r}px,0,0)`; lastX = r; }
  };
  gsap.ticker.add(tick);
  return () => { gsap.ticker.remove(tick); ro.disconnect(); st.kill(); };
}

// ---------- Section wipes (Monument style): next section is clipped open over a held previous section ----------
function jag(n, seed) {
  const pts = []; let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i <= n; i++) pts.push([i / n, rnd()]);
  return pts;
}
const TEAR = jag(28, 7);
export function wipeShape(kind, p, W, H) {
  const e = p; // already eased by caller
  const P = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')}, ${W}px 100%, 0px 100%)`;
  if (p >= 1) return 'none';
  switch (kind) {
    case 'diag': { const L = (1 - e) * H * 1.7; return `polygon(0px ${L}px, ${W}px ${L - H * .7}px, ${W}px 100%, 0px 100%)`; }
    case 'diagR': { const L = (1 - e) * H * 1.7; return `polygon(0px ${L - H * .7}px, ${W}px ${L}px, ${W}px 100%, 0px 100%)`; }
    case 'peak': { const L = (1 - e) * H * 1.55; return `polygon(0px ${L}px, ${W * .3}px ${L - H * .55}px, ${W}px ${L}px, ${W}px 100%, 0px 100%)`; }
    case 'tear': { const L = (1 - e) * H * 1.15; return P(TEAR.map(([x, r]) => [x * W, L + (r - .5) * H * .14])); }
    case 'slit': {
      const c = H * .5, h = Math.pow(e, 1.8) * H * 1.6, tip = W * (0.2 + e * 2.2);
      return `polygon(0px ${c - h}px, ${tip * .55}px ${c - h * .9}px, ${tip}px ${c}px, ${tip * .55}px ${c + h * .9}px, 0px ${c + h}px)`;
    }
    case 'bands': { const L = (1 - e) * H; return `polygon(0px ${L}px, ${W}px ${L}px, ${W}px 100%, 0px 100%)`; }
    default: return 'none';
  }
}
export function wipes(root, each = () => {}) {
  const secs = [...root.querySelectorAll(':scope > .sec, :scope > section, :scope > footer')];
  secs.forEach((s, i) => (s.style.zIndex = i + 1));
  const on = !env.reduced && env.wide;
  secs.forEach((S, i) => {
    const kind = S.dataset.wipe;
    if (!on || !kind || i === 0) { each(S); return; }
    const P = secs[i - 1];
    // A section shorter than the screen would still be held by its own wipe when the next wipe
    // starts holding it, and the two would fight over its position. Both ends of a wipe get at least a full screen.
    S.style.minHeight = P.style.minHeight = '100vh';
    let bands;
    if (kind === 'bands') {
      bands = document.createElement('div'); bands.className = 'wipe-bands'; bands.innerHTML = '<i></i><i></i><i></i>'; bands.style.display = 'block';
      S.prepend(bands);
    }
    // P is held still and S is held at the top of the screen while its clip opens; no pins, no extra height
    const apply = (p) => {
      const W = innerWidth, H = innerHeight;
      const e = gsap.parseEase('power2.inOut')(p);
      if (p <= 0 || p >= 1) {
        P.style.transform = ''; S.style.transform = '';
        S.style.clipPath = p >= 1 ? '' : wipeShape(kind, 0, W, H);
        if (bands) bands.style.visibility = 'hidden';
        return;
      }
      const d = p * H;
      P.style.transform = `translate3d(0,${d}px,0)`;
      S.style.transform = `translate3d(0,${d - H}px,0)`;
      S.style.clipPath = wipeShape(kind, e, W, H);
      if (bands) {
        const L = (1 - e) * H;
        bands.style.visibility = 'visible';
        bands.style.transformOrigin = 'top';
        bands.style.transform = `translate3d(0,${L}px,0) scaleY(${Math.max(0, 1 - Math.max(0, e - .55) / .45)})`;
        bands.children[0].style.transform = `translateY(${(1 - e) * 60}%)`;
        bands.children[1].style.transform = `translateY(${(1 - e) * 30}%)`;
      }
    };
    const clear = () => { P.style.transform = ''; S.style.transform = ''; };
    ScrollTrigger.addEventListener('refreshInit', clear);
    ScrollTrigger.create({
      trigger: S, start: 'top bottom', end: 'top top',
      onKill: () => ScrollTrigger.removeEventListener('refreshInit', clear),
      onUpdate: (self) => apply(self.progress), onRefresh: (self) => apply(self.progress),
      onLeave: () => apply(1), onLeaveBack: () => apply(0),
    });
    each(S);
  });
}

// cursor label + section names via data attributes handled in app.js

export function standard(root) {
  splitReveal(root);
  blockReveal(root);
  parallax(root);
  drawLines(root);
  magnetic(root);
  root.querySelectorAll('.scrub').forEach(scrubWords);
}
