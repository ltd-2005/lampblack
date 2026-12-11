import { SITE, NAV } from '../data.js';
import { env, btn, ARROW, zig, lineField, esc } from '../fx.js';
const { gsap, ScrollTrigger } = window;

export function footer(wipe = 'tear') {
  return `
<footer class="foot t-ink" data-name="Contact" ${wipe ? `data-wipe="${wipe}"` : ''}>
  <canvas class="foot-lines" aria-hidden="true"></canvas>
  <div class="foot-inner wrap">
    <div class="foot-cta">
      <h2 class="h-l" data-split data-redact>Know something<br>we <em>should</em>?</h2>
      ${btn('#/contact', 'Send us a tip')}
    </div>
    <div class="foot-cols">
      <div><span class="label">Address</span>${SITE.address.map((l) => `<span>${l}</span>`).join('')}</div>
      <div><span class="label">Explore</span>${NAV.slice(0, 5).map((n) => `<a class="link" href="${n.href}">${n.label}</a>`).join('')}</div>
      <div><span class="label">Follow</span>${SITE.socials.map((s) => `<a class="link" href="#/contact">${s}</a>`).join('')}</div>
      <div><span class="label">Desk</span><a class="link" href="#/contact">${SITE.email}</a><span>${SITE.phone}</span><span class="mute" style="font-size:16px;font-family:var(--ft);text-transform:none;font-weight:500;margin-top:10px">Open 6 am - 2 am, every day</span></div>
    </div>
    <div class="foot-word" aria-hidden="true">${[...'LAMPBLACK'].map((c) => `<span>${c}</span>`).join('')}</div>
    <div class="foot-legal"><span>© 2009-2026 Lampblack News Ltd. Registered in England, no. 06981204.</span><span>Members own this newsroom. No advertising, no owner.</span><a class="link" href="#/about">Corrections policy</a></div>
  </div>
</footer>`;
}

export function mountFooter(root) {
  const f = root.querySelector('.foot');
  if (!f) return;
  const word = f.querySelector('.foot-word');
  const fit = () => {
    word.style.fontSize = '100px';
    const cs = getComputedStyle(word.parentElement); const w = word.scrollWidth, target = word.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.fontSize = (100 * target * .995 / w) + 'px';
  };
  fit();
  const ro = new ResizeObserver(() => { fit(); }); ro.observe(f);
  const stop = lineField(f.querySelector('.foot-lines'), { color: 'rgba(227,225,217,.13)', gap: 26, amp: 12, seg: 64, push: 70 });
  if (!env.reduced) {
    gsap.from(word.children, { yPercent: 105, rotate: 6, duration: 1.2, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: word, start: 'top 98%', once: true } });
  }
  return () => { ro.disconnect(); stop(); };
}

export function pageHero({ title, lead = '', meta = [], crumb = null, theme = 't-ink', name = 'Intro', extra = '' }) {
  return `
<section class="page-hero sec ${theme}" data-name="${esc(name)}">
  <svg class="zig page-zig" preserveAspectRatio="none" aria-hidden="true"></svg>
  ${crumb ? `<nav class="crumb label" aria-label="Breadcrumb"><a href="#/">Lampblack</a><span>/</span><a href="${crumb[1]}">${crumb[0]}</a></nav>` : ''}
  <div class="wrap">
    <h1 class="h-xl" data-split="chars" data-intro>${title}</h1>
    <div class="ph-row">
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
