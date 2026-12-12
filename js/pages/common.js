import { SITE, NAV } from '../data.js';
import { env, btn, ARROW, zig, lineField, esc } from '../fx.js';
const { gsap, ScrollTrigger } = window;

// Footer: it waits underneath the page. As the last section lifts away, a set of blinds opens over it
// and LAMPBLACK rises in letters cut out of a moving photo of the warehouse at dusk, lit by a lamp that
// follows the pointer. The contact details sit on a pinned index card. Phones and short screens get it in
// normal flow.
const BLINDS = 11;
// absolute URL: a url() inside a custom property resolves against the stylesheet that uses it, not the page
const BG = 1.5; // photo is 1.5x the wordmark width, so the drift never runs out of image at either edge
const FOOT_IMG = new URL('img/23-brick-warehouse-on-the-quay-at-dusk-1440', location.href.split('#')[0]).href;
export function footer() {
  return `
<div class="foot-host">
<div class="foot-space" aria-hidden="true"></div>
<footer class="foot t-ink" data-name="Contact">
  <canvas class="foot-lines" aria-hidden="true"></canvas>
  <div class="foot-inner wrap">
    <div class="foot-top">
      <h2 class="h-l foot-q"><span class="fq"><span>Know something</span></span><span class="fq fq2"><span>we <em>should</em>?</span></span></h2>
      <div class="foot-act">
        <p class="foot-note">Tips go to two editors, never to an inbox nobody reads. {{You do not have to give your name.}}</p>
        ${btn('#/contact', 'Send us a tip')}
      </div>
      <div class="foot-card t-paper" data-depth="7">
        <span class="tape" aria-hidden="true"></span>
        <div class="fc-row"><span class="label">Desk</span><div><a class="link" href="#/contact">${SITE.email}</a><span>${SITE.phone}</span><span class="fc-small">Open 6 am - 2 am, every day</span></div></div>
        <div class="fc-row"><span class="label">Visit</span><div>${SITE.address.slice(0, 2).map((l) => `<span>${l}</span>`).join('')}</div></div>
        <div class="fc-row"><span class="label">Explore</span><div class="fc-links">${NAV.slice(0, 6).map((n) => `<a class="link" href="${n.href}">${n.label}</a>`).join('')}</div></div>
        <div class="fc-row"><span class="label">Follow</span><div class="fc-links">${SITE.socials.map((x) => `<a class="link" href="#/contact">${x}</a>`).join('')}</div></div>
      </div>
    </div>
    <div class="foot-word" role="img" aria-label="Lampblack" style="--fimg:url(${FOOT_IMG}.webp);--fimg2:image-set(url(${FOOT_IMG}.avif) type('image/avif'),url(${FOOT_IMG}.webp) type('image/webp'))">${[...'LAMPBLACK'].map((c) => `<span aria-hidden="true">${c}</span>`).join('')}</div>
    <div class="foot-legal"><span>© 2009-2026 Lampblack News Ltd. Registered in England, no. 06981204.</span><span>Members own this newsroom. No advertising, no owner.</span><a class="link" href="#/about">Corrections policy</a></div>
  </div>
  <div class="foot-blinds" aria-hidden="true">${'<i></i>'.repeat(BLINDS)}</div>
</footer>
</div>`;
}

export function mountFooter(root) {
  const host = root.querySelector('.foot-host');
  if (!host || host._on) return;
  host._on = true;
  const f = host.querySelector('.foot'), space = host.querySelector('.foot-space');
  const word = f.querySelector('.foot-word'), letters = [...word.children];
  const slats = [...f.querySelectorAll('.foot-blinds i')];
  const lines = [...f.querySelectorAll('.fq > span')], card = f.querySelector('.foot-card'), act = f.querySelector('.foot-act');
  let W = 1, H = 1; // wordmark size, measured in fit() so the per-frame drift never reads layout
  // fit the wordmark to the column, then tell each letter where it sits so the photo runs on across letters
  const fit = () => {
    word.style.fontSize = '100px';
    const cs = getComputedStyle(word.parentElement), target = word.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.fontSize = (100 * target * .995 / word.scrollWidth) + 'px';
    W = word.offsetWidth; H = word.offsetHeight;
    word.style.setProperty('--bw', Math.round(W * BG) + 'px'); word.style.setProperty('--bh', Math.round(W * BG / 1.5) + 'px');
    word.style.setProperty('--wh', H + 'px');
    letters.forEach((l) => l.style.setProperty('--lx', -(l.offsetLeft - word.offsetLeft) + 'px'));
  };
  // fixed-underneath reveal on wide screens with room for the whole footer; normal flow everywhere else
  const decide = () => {
    const flow = env.reduced || innerWidth < 1024 || innerHeight < 680 || f.querySelector('.foot-inner').offsetHeight > innerHeight - 30;
    host.classList.toggle('inflow', flow);
  };
  fit(); decide();
  const ro = new ResizeObserver(() => { fit(); decide(); ScrollTrigger.refresh(); }); ro.observe(f);

  let live = false, t0 = 0, px = .5, py = .5, lx = .5, ly = .5, last = '';
  // the line field only draws while the footer can be seen (a fixed footer always counts as on screen)
  const stopLines = lineField(f.querySelector('.foot-lines'), { color: 'rgba(227,225,217,.11)', gap: 26, amp: 12, seg: 64, push: 70, gate: () => live || env.reduced });

  // moving photo inside the letters: a slow drift across the warehouse plus a lamp that follows the pointer
  const onMove = (e) => { const r = word.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; };
  f.addEventListener('pointermove', onMove, { passive: true });
  const drift = (t) => {
    if (!live) return;
    const T = (t - t0);
    const bw = W * BG, bh = bw / 1.5;
    const k = .06; lx += (px - lx) * k; ly += (py - ly) * k;
    // clamp so the photo always covers the whole wordmark box, whatever the pointer does
    const sx = Math.max(W - bw, Math.min(0, -(bw - W) * (.5 + .45 * Math.sin(T / 9)) - (lx - .5) * 40));
    const sy = Math.max(H - bh, Math.min(0, -(bh - H) * (.55 + .25 * Math.sin(T / 13 + 1)) - (ly - .5) * 24));
    const v = `${sx.toFixed(1)}|${sy.toFixed(1)}|${(lx * 100).toFixed(1)}|${(ly * 100).toFixed(1)}`;
    if (v === last) return; last = v;
    word.style.setProperty('--fx', sx.toFixed(1) + 'px'); word.style.setProperty('--fy', sy.toFixed(1) + 'px');
    word.style.setProperty('--lmx', (lx * W).toFixed(0) + 'px'); word.style.setProperty('--lmy', (ly * H).toFixed(0) + 'px');
  };
  if (!env.reduced) gsap.ticker.add(drift);

  const sts = [];
  if (env.reduced) {
    gsap.set(slats, { scaleY: 0 });
  } else {
    gsap.set(lines, { yPercent: 110 }); gsap.set(letters, { yPercent: 105, rotate: 5 }); gsap.set([act, card], { autoAlpha: 0, y: 40 });
    let shown = false;
    const show = () => {
      if (shown) return; shown = true;
      gsap.to(lines, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .1 });
      gsap.to([act, card], { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .12, delay: .2 });
      gsap.to(letters, { yPercent: 0, rotate: 0, duration: 1.2, ease: 'expo.out', stagger: .045, delay: .15 });
    };
    // blinds: closed while the page lifts off, then the slats tip open from the bottom up
    const tl = gsap.timeline({ paused: true }).to(slats, { scaleY: 0, duration: 1, ease: 'power2.inOut', stagger: { each: .07, from: 'end' } });
    const flow = () => host.classList.contains('inflow');
    const setLive = (on) => { host.classList.toggle('near', on); live = on; if (on) { t0 = t0 || gsap.ticker.time; stopLines.wake(); } };
    // wide screens: the spacer scrolls in, the page lifts off the fixed footer, the blinds open
    sts.push(ScrollTrigger.create({
      trigger: space, start: 'top bottom', end: 'bottom bottom',
      onToggle: (s) => { if (!flow()) setLive(s.isActive || s.progress > .5); },
      onUpdate: (s) => { if (flow()) return; tl.progress(Math.min(1, Math.max(0, (s.progress - .2) / .75))); if (s.progress > .55) show(); },
    }));
    // phones and short screens: an ordinary footer at the end of the page
    sts.push(ScrollTrigger.create({
      trigger: f, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => { if (flow()) setLive(s.isActive); },
      onUpdate: (s) => { if (flow() && s.progress > .12) show(); },
    }));
  }
  return () => { ro.disconnect(); stopLines(); gsap.ticker.remove(drift); f.removeEventListener('pointermove', onMove); sts.forEach((s) => s.kill()); };
}

export function pageHero({ title, lead = '', meta = [], crumb = null, theme = 't-ink', name = 'Intro', extra = '' }) {
  return `
<section class="page-hero sec ${theme}" data-name="${esc(name)}">
  <svg class="zig page-zig" preserveAspectRatio="none" aria-hidden="true" data-depth="-12"></svg>
  ${crumb ? `<nav class="crumb label" aria-label="Breadcrumb"><a href="#/">Lampblack</a><span>/</span><a href="${crumb[1]}">${crumb[0]}</a></nav>` : ''}
  <div class="wrap">
    <h1 class="h-xl" data-split="chars" data-intro data-depth="18">${title}</h1>
    <div class="ph-row" data-depth="6">
      ${lead ? `<p class="lead" data-split data-intro data-delay=".3">${lead}</p>` : ''}
      <div class="meta">${meta.map(([k, v]) => `<div data-r="up" data-stagger><span class="label">${k}</span><b>${v}</b></div>`).join('')}</div>
    </div>
    ${extra}
  </div>
</section>`;
}

export function mountZigs(root) {
  root.querySelectorAll('.page-zig').forEach((s) => {
    zig(s, { gap: 36, amp: 20, seg: 80, w: 1600, h: 1000 });
    if (!env.reduced) gsap.to(s, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top top', end: 'bottom top', scrub: true } });
  });
}

// Hold-to-continue link (next story, next tale)
export function holdLink(el) {
  const fg = el.querySelector('.hold-ring .fg');
  let tw = null;
  const go = () => { location.hash = el.getAttribute('href'); };
  const start = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    tw && tw.kill();
    tw = gsap.to(fg, { strokeDashoffset: 0, duration: env.reduced ? .01 : 1.1, ease: 'power1.in', onComplete: go });
  };
  const stop = () => { tw && tw.kill(); gsap.to(fg, { strokeDashoffset: 1, duration: .4 }); };
  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointerleave', stop);
  el.addEventListener('click', (e) => { e.preventDefault(); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
}
export const holdRing = `<svg class="hold-ring" viewBox="0 0 64 64" aria-hidden="true"><circle class="bg" cx="32" cy="32" r="29"/><circle class="fg" cx="32" cy="32" r="29" pathLength="1"/></svg>`;

// Floating preview that trails the pointer over list rows
export function floatPreview(list, items) {
  if (!env.fine) return;
  const fp = document.createElement('div'); fp.className = 'float-prev'; fp.setAttribute('aria-hidden', 'true');
  fp.innerHTML = items.join('');
  document.body.appendChild(fp);
  const phs = fp.querySelectorAll('.ph');
  const xTo = gsap.quickTo(fp, 'x', { duration: .7, ease: 'power3' }), yTo = gsap.quickTo(fp, 'y', { duration: .7, ease: 'power3' });
  const rTo = gsap.quickTo(fp, 'rotate', { duration: .8, ease: 'power3' });
  let lx = 0;
  const move = (e) => { xTo(e.clientX + 30); yTo(e.clientY - fp.offsetHeight / 2); rTo(Math.max(-8, Math.min(8, (e.clientX - lx) * .4))); lx = e.clientX; };
  list.addEventListener('pointermove', move);
  list.querySelectorAll('[data-pi]').forEach((row) => {
    row.addEventListener('pointerenter', () => { phs.forEach((p, i) => p.classList.toggle('on', i === +row.dataset.pi)); gsap.to(fp, { autoAlpha: 1, scale: 1, duration: .4 }); });
  });
  list.addEventListener('pointerleave', () => { gsap.to(fp, { autoAlpha: 0, scale: .9, duration: .4 }); phs.forEach((p) => p.classList.remove('on')); });
  return () => fp.remove();
}

// Multi-step and single forms: validation only; nothing is sent anywhere
export function formHandler(form, { onDone } = {}) {
  const steps = [...form.querySelectorAll('.fstep')];
  let i = 0;
  const line = form.querySelector('.steps-line i');
  const lab = form.querySelector('.step-label .cur');
  const validate = (scope) => {
    let ok = true;
    scope.querySelectorAll('[required]').forEach((inp) => {
      const f = inp.closest('.field'), err = f && f.querySelector('.err');
      let msg = '';
      if (!inp.value.trim()) msg = inp.dataset.msg || 'Please fill this in.';
      else if (inp.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value)) msg = 'That email looks incomplete. Check for the @ and the domain.';
      else if (inp.minLength > 0 && inp.value.trim().length < inp.minLength) msg = `A little more detail please, at least ${inp.minLength} characters.`;
      if (f) { f.classList.toggle('bad', !!msg); inp.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (err) err.textContent = msg; }
      if (msg && ok) { ok = false; inp.focus(); f && (f.classList.remove('shake'), void f.offsetWidth, f.classList.add('shake')); }
    });
    return ok;
  };
  const show = (n) => {
    const from = steps[i], to = steps[n];
    const dir = n > i ? 1 : -1;
    i = n;
    if (line) line.style.transform = `scaleX(${(n + 1) / steps.length})`;
    if (lab) lab.textContent = `Step ${n + 1} of ${steps.length}`;
    gsap.to(from, { x: -40 * dir, autoAlpha: 0, duration: .3, onComplete: () => { from.classList.remove('on'); to.classList.add('on'); gsap.fromTo(to, { x: 40 * dir, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .5, ease: 'expo.out' }); const f = to.querySelector('input,textarea,button'); f && f.focus({ preventScroll: true }); } });
  };
  form.addEventListener('click', (e) => {
    const nx = e.target.closest('[data-next]'), bk = e.target.closest('[data-back]'), ch = e.target.closest('.choice .chip');
    if (ch) { e.preventDefault(); const multi = ch.parentElement.dataset.multi; if (!multi) ch.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false')); ch.setAttribute('aria-pressed', ch.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); const h = ch.parentElement.nextElementSibling; if (h && h.tagName === 'INPUT') h.value = [...ch.parentElement.querySelectorAll('[aria-pressed="true"]')].map((c) => c.textContent).join(', '); }
    if (nx) { e.preventDefault(); if (validate(steps[i])) show(i + 1); }
    if (bk) { e.preventDefault(); show(i - 1); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(steps.length ? steps[i] : form)) return;
    const sb = form.querySelector('[type="submit"]');
    const lbls = sb ? sb.querySelectorAll('.bl span') : [];
    const old = lbls.length ? lbls[0].textContent : '';
    lbls.forEach((l) => (l.textContent = 'Sending'));
    if (sb) sb.disabled = true;
    setTimeout(() => {
      lbls.forEach((l) => (l.textContent = old));
      if (sb) sb.disabled = false;
      const done = form.querySelector('.form-done');
      [...form.children].forEach((c) => c !== done && gsap.to(c, { autoAlpha: 0, height: 0, margin: 0, padding: 0, duration: .5, ease: 'power3.inOut', onComplete: () => (c.style.display = 'none') }));
      if (done) { done.classList.add('on'); gsap.from(done.children, { y: 30, autoAlpha: 0, duration: .8, ease: 'expo.out', stagger: .08, delay: .4 }); done.setAttribute('tabindex', '-1'); setTimeout(() => done.focus({ preventScroll: true }), 500); }
      onDone && onDone();
      ScrollTrigger.refresh();
    }, 1100);
  });
}

export const arrowSq = `<span class="ar">${ARROW}</span>`;
