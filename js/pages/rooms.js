import { ROOMS } from '../data.js';
import { env, ph, btn, button, esc, standard, mq } from '../fx.js';
import { footer, mountFooter, pageHero, mountZigs, formHandler, holdLink, holdRing } from './common.js';
import { playIntroAll } from './stories.js';
import { startPhoto } from '../photoload.js';
const { gsap, ScrollTrigger } = window;

export function roomsIndex() {
  const html = `
${pageHero({ title: 'Rooms', lead: 'Inside the bonded warehouse on Harrowgate Quay. Four rooms, most of them available to hire when we are not using them.', meta: [['Floor area', '806 m²'], ['Built', '1891']], name: 'Rooms', theme: 't-soot' })}
<section class="rstack" data-name="The rooms">
  ${ROOMS.map((r) => `<a class="rcard" href="#/rooms/${r.slug}" data-cursor="Enter">${ph(r.ph, 'auto', '', 'data-par="8"')}<div class="scr"></div>
    <div class="wrap"><div><span class="label">${esc(r.kind)} · ${r.size}</span><h2 class="h-l">${esc(r.title)}</h2></div><p class="lead" style="max-width:32ch">${esc(r.dek)}</p></div><span class="veil"></span></a>`).join('')}
</section>
<section class="sec t-soot mq-sec" data-name="Hire">
  ${mq(ROOMS.flatMap((r) => [r.title, r.gallery[0][3]]), { rev: true, label: 'Rooms for hire: ' + ROOMS.map((r) => r.title).join(', ') })}
</section>
${footer()}`;
  return {
    title: 'Rooms', label: 'Rooms', html, description: 'The newsroom, studio, archive and sound suite at Lampblack, Bristol.',
    mount(root) {
      mountZigs(root);
      const cards = [...root.querySelectorAll('.rcard')];
      if (!env.reduced) cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (next) {
          gsap.to(c, { scale: .9, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
          gsap.to(c.querySelector('.veil'), { opacity: .6, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
        }
        if (i) gsap.fromTo(c, { clipPath: 'polygon(0% 18%, 100% 0%, 100% 100%, 0% 100%)' }, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } });
        gsap.from(c.querySelectorAll('.wrap > *'), { y: 60, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: c, start: 'top 40%', once: true } });
      });
      standard(root);
      return mountFooter(root);
    },
    intro: playIntroAll,
  };
}

const PLANS = {
  long: { w: 800, h: 360, walls: 'M20 20H780V340H20Z', parts: ['M260 20V120', 'M260 170V340', 'M520 220H780', 'M600 20V220'], zones: [[30, 30, 220, 300, 'Desks A'], [270, 30, 320, 300, 'Long table'], [610, 30, 160, 180, 'Legal'], [530, 230, 240, 100, 'Meeting']] },
  studio: { w: 800, h: 360, walls: 'M20 20H780V340H20Z', parts: ['M560 20V340', 'M560 180H780'], zones: [[30, 30, 520, 300, 'Studio floor'], [570, 30, 200, 140, 'Control'], [570, 190, 200, 140, 'Green room']] },
  vault: { w: 800, h: 360, walls: 'M20 20H780V340H20Z', parts: ['M80 60V300', 'M160 60V300', 'M240 60V300', 'M320 60V300', 'M400 60V300', 'M480 60V300', 'M600 20V340'], zones: [[30, 30, 560, 300, 'Stacks'], [610, 30, 160, 300, 'Reading desks']] },
  listen: { w: 800, h: 360, walls: 'M20 20H780V340H20Z', parts: ['M300 20V340', 'M300 180H520', 'M520 20V340'], zones: [[30, 30, 260, 300, 'Mix room'], [310, 30, 200, 140, 'Booth 1'], [310, 190, 200, 140, 'Booth 2'], [530, 30, 240, 300, 'Machine room']] },
};

export function room({ slug }) {
  const i = ROOMS.findIndex((r) => r.slug === slug), r = ROOMS[i];
  if (!r) return null;
  const next = ROOMS[(i + 1) % ROOMS.length];
  const P = PLANS[r.plan];
  const gallery = [r.ph, ...r.gallery];
  const html = `
${pageHero({ title: esc(r.title), lead: esc(r.dek), meta: [['Size', r.size], ['Seats', r.seats]], crumb: ['Rooms', '#/rooms'], name: r.title, theme: 't-soot' })}
<section class="sec t-paper" data-name="Specs" data-ghost="${r.size}">
  <div class="wrap">
    <div class="specs">${r.specs.map(([k, v]) => `<div data-r="up" data-stagger><b>${esc(v)}</b><span class="label mute">${esc(k)}</span></div>`).join('')}</div>
  </div>
</section>
<section class="sec t-ink" data-name="Floor plan">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-m" data-split data-redact>Floor <em>plan</em></h2><p class="body" data-r="up">Hover an area to see what it is for. **Drawn to scale**, ${r.size}.</p></div>
    <div class="plan"><svg viewBox="0 0 ${P.w} ${P.h}" role="img" aria-label="Floor plan of ${esc(r.title)}">
      ${P.zones.map(([x, y, w, h, n]) => `<rect class="zone" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}
      <path class="draw" d="${P.walls}" pathLength="1" style="stroke-width:4"/>
      ${P.parts.map((d) => `<path class="draw" d="${d}" pathLength="1"/>`).join('')}
      ${P.zones.map(([x, y, w, h, n]) => `<text x="${x + 14}" y="${y + 26}">${n}</text><rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" style="fill:transparent;stroke:none"/>`).join('')}
    </svg></div>
  </div>
</section>
<section class="sec t-paper" data-name="Before and after">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-m" data-split data-redact>Then <em>and</em> now</h2><p class="body" data-r="up">The same corner in 2014, before we moved in, and today. Drag to compare.</p></div>
    <div class="ba" data-r="clipUp" data-cursor="Drag">
      ${ph(r.before, 'auto')}
      ${ph(r.ph, 'auto', 'after')}
      <span class="tag l">2014</span><span class="tag r">Today</span>
      <span class="knob"><span>Drag</span></span>
      <input type="range" min="0" max="100" value="50" aria-label="Compare 2014 and today">
    </div>
  </div>
</section>
<section class="sec t-soot" data-name="Gallery">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>Look <em>around</em></h2></div>
  <div class="gal">${gallery.map((g, k) => `<button data-k="${k}" data-r="shard" data-delay="${k * .1}" data-cursor="View" aria-label="Open photo: ${esc(g[0])}">${ph(g, k % 2 ? '4/5' : '3/2')}</button>`).join('')}</div></div>
  <div class="lightbox" hidden role="dialog" aria-modal="true" aria-label="Photo viewer"><div class="lb-stage"></div><button class="lb-close">Close</button><div class="lb-nav"><button class="sq" data-d="-1" aria-label="Previous photo"><svg viewBox="0 0 20 14" style="transform:scaleX(-1)"><path d="M0 7h17M11 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button><button class="sq" data-d="1" aria-label="Next photo"><svg viewBox="0 0 20 14"><path d="M0 7h17M11 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button></div></div>
  <div class="mq-gap">${mq([r.kind, r.ph[3], r.size, r.gallery[0][3], `${r.seats} seats`, r.gallery[1][3], r.title, r.before[3]], { label: `${r.title}: ${r.kind}, ${r.size}, ${r.seats} seats` })}</div>
</section>
<section class="sec t-mark" data-name="Book">
  <div class="wrap tip-grid">
    <div class="tip-left"><h2 class="h-l" data-split data-redact>Book ${esc(r.title)}</h2><p class="lead" style="margin-top:24px" data-r="up">${esc(r.rate)}. We confirm availability by email within a day.</p></div>
    <form class="tip-form bform" novalidate data-r="up">
      <div class="steps-line"><i></i></div>
      <div class="step-label label"><span class="cur">Step 1 of 2</span><span>About 1 minute</span></div>
      <fieldset class="fstep on" style="border:0;padding:0;margin:0"><legend class="sr-only">When</legend>
        <div class="field"><label for="b-date">Date</label><input id="b-date" type="date" required aria-describedby="b-date-err"><span class="err" id="b-date-err"></span></div>
        <div class="field"><label>Length</label><div class="choice">${['Half day', 'Full day', 'Evening'].map((c) => `<button type="button" class="chip" aria-pressed="false">${c}</button>`).join('')}</div><input type="hidden"></div>
        <div class="form-actions">${button('Next', '', 'type="button" data-next')}</div>
      </fieldset>
      <fieldset class="fstep" style="border:0;padding:0;margin:0"><legend class="sr-only">Who</legend>
        <div class="field"><label for="b-name">Name</label><input id="b-name" required autocomplete="name" aria-describedby="b-name-err"><span class="err" id="b-name-err"></span></div>
        <div class="field"><label for="b-mail">Email</label><input id="b-mail" type="email" required autocomplete="email" aria-describedby="b-mail-err"><span class="err" id="b-mail-err"></span></div>
        <div class="form-actions">${button('Request booking', '', 'type="submit"')}<button type="button" class="link" data-back>Back</button></div>
      </fieldset>
      <div class="form-done" role="status"><h3 class="h-m">Request received</h3><p class="lead">We will confirm ${esc(r.title)} for your date by email within one working day.</p></div>
    </form>
  </div>
</section>
<a class="next" href="#/rooms/${next.slug}" aria-label="Next room: ${esc(next.title)}. Press and hold, or press Enter." data-cursor="Hold">
  ${ph(next.ph, 'auto', '', 'data-par="10"')}<div class="scr"></div>
  <div class="wrap"><span class="h-l">${esc(next.title)}</span><span style="display:flex;align-items:center;gap:16px">${holdRing}<span class="label">Hold for the next room</span></span></div>
</a>
${footer()}`;
  return {
    title: r.title, label: r.title, html, description: r.dek,
    mount(root) {
      mountZigs(root);
      // self-drawing plan
      const draws = root.querySelectorAll('.plan .draw'), zones = root.querySelectorAll('.plan .zone');
      gsap.set(draws, { strokeDasharray: 1, strokeDashoffset: env.reduced ? 0 : 1 });
      if (!env.reduced) gsap.to(draws, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .12, scrollTrigger: { trigger: root.querySelector('.plan'), start: 'top 75%', once: true } });
      gsap.fromTo(root.querySelectorAll('.plan text'), { autoAlpha: 0 }, { autoAlpha: 1, stagger: .1, delay: env.reduced ? 0 : 1, scrollTrigger: { trigger: root.querySelector('.plan'), start: 'top 75%', once: true } });
      root.querySelectorAll('.plan .hit').forEach((h, k) => { h.addEventListener('pointerenter', () => gsap.to(zones[k], { opacity: 1, duration: .3 })); h.addEventListener('pointerleave', () => gsap.to(zones[k], { opacity: 0, duration: .3 })); });
      // before / after
      const ba = root.querySelector('.ba'), range = ba.querySelector('input');
      const setP = (v) => ba.style.setProperty('--p', v + '%');
      range.addEventListener('input', () => setP(range.value));
      if (!env.reduced) ScrollTrigger.create({ trigger: ba, start: 'top 60%', once: true, onEnter: () => gsap.fromTo({ v: 85 }, { v: 85 }, { v: 50, duration: 1.6, ease: 'expo.inOut', onUpdate() { const v = this.targets()[0].v; setP(v); range.value = v; } }) });
      // lightbox
      const lb = root.querySelector('.lightbox'), stage = lb.querySelector('.lb-stage');
      let cur = 0, opener = null;
      const show = (k, d = 1) => { cur = (k + gallery.length) % gallery.length; stage.innerHTML = ph(gallery[cur], '16/10'); const li = stage.querySelector('img[data-srcset]'); if (li) startPhoto(li); gsap.fromTo(stage.firstChild, { clipPath: d > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: env.reduced ? .01 : .8, ease: 'arch' }); };
      const close = () => { lb.hidden = true; window.__scroller.start(); opener && opener.focus(); };
      root.querySelectorAll('.gal button').forEach((b) => b.addEventListener('click', () => { opener = b; lb.hidden = false; window.__scroller.stop(); show(+b.dataset.k); lb.querySelector('.lb-close').focus(); }));
      lb.querySelector('.lb-close').addEventListener('click', close);
      lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
      lb.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => show(cur + +b.dataset.d, +b.dataset.d)));
      const key = (e) => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(cur + 1, 1); if (e.key === 'ArrowLeft') show(cur - 1, -1); if (e.key === 'Tab') { const f = [...lb.querySelectorAll('button')]; const ix = f.indexOf(document.activeElement); if (e.shiftKey && ix <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && ix === f.length - 1) { e.preventDefault(); f[0].focus(); } } };
      addEventListener('keydown', key);
      formHandler(root.querySelector('.bform'));
      holdLink(root.querySelector('.next'));
      standard(root);
      const f = mountFooter(root);
      return () => { removeEventListener('keydown', key); f && f(); };
    },
    intro: playIntroAll,
  };
}
