import { HISTORY, TEAM, BUREAUS, SITE, CHARTS } from '../data.js';
import { env, ph, btn, button, esc, standard, setOdo, mq } from '../fx.js';
import { dotMap, donut } from '../viz.js';
import { footer, mountFooter, pageHero, mountZigs, formHandler } from './common.js';
import { playIntroAll } from './stories.js';
import { P } from '../photos.js';
const { gsap, ScrollTrigger } = window;

const odoHTML = (n) => Array.from({ length: n }, () => `<span class="odo"><span class="odo-d">${'0123456789'.split('').map((d) => `<span>${d}</span>`).join('')}</span></span>`).join('');

export function about() {
  const html = `
${pageHero({ title: 'Owned by<br>its <em>readers</em>', lead: 'Lampblack started in 2009 with two reporters and a laptop. It now has 61 staff, ten desks and no owner except its members.', meta: [['Members', '18,400'], ['Staff', '61']], name: 'About' })}
<section class="sec t-paper" data-name="Why">
  <div class="wrap carried-grid">
    <div class="scrub">Lampblack is the soot that old printers mixed into ink <span class="pill">${ph(P(36), 'auto')}</span> We named the newsroom after it because the job is the same: make the marks that stay on the page, and make them hard to rub out.</div>
  </div>
</section>
<section class="years t-ink" data-name="History">
  <div class="yr-stage wrap">
    <div class="yr-big" aria-hidden="true">${odoHTML(4)}</div>
    <div class="yr-text">${HISTORY.map(([y, t]) => `<p><span class="label" style="display:block;margin-bottom:12px;color:var(--mark)">${y}</span>${esc(t)}</p>`).join('')}</div>
  </div>
</section>
<section class="sec t-paper" data-name="Values" data-ghost="The rules">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-l" data-split data-redact>Four <em>rules</em></h2><p class="body" data-r="up">Written on the wall of the Long Room in 2015. {{We have broken none of them.}}</p></div>
    <div class="values">
      ${[['Show the documents', '{{If a reader cannot check it, we do not publish it.}} Every story links to its sources.'], ['Ask everyone', 'Every person we name gets **every allegation in writing** and time to answer.'], ['Stay on it', 'We report back at 3, 6 and 12 months. {{A story is not finished when it is published.}}'], ['Owe nobody', '**No advertising, no owner**, {{no funder who sees a story before it runs}}.']].map(([h, p]) => `<div class="value" data-r="up"><h3 class="h-m">${h}</h3><p class="body">${p}</p></div>`).join('')}
    </div>
  </div>
  <div class="mq-gap">${mq(['Show the documents', 13, 'Ask everyone', 3, 'Stay on it', 5, 'Owe nobody', 23], { rev: true })}</div>
</section>
<section class="sec t-steel" data-name="Money">
  <div class="wrap tip-grid">
    <div class="tip-left"><h2 class="h-m" data-split data-redact>Where the <em>money</em> comes from</h2><p class="lead" style="margin-top:24px" data-r="up">Our accounts are published every June. Last year's income was {{£4.9m}}.</p></div>
    <div class="tip-form chart" id="ab-donut" data-title="Income by source"><h3>Income by source, 2025</h3></div>
  </div>
</section>
<section class="mapsec sec t-ink" data-name="Desks">
  <div class="wrap">
    <div class="map-top"><h2 class="h-l" data-split data-redact>Our <em>desks</em></h2></div>
    <div class="map-grid"><div class="map-wrap" data-r="fade"><canvas aria-hidden="true"></canvas><svg role="group" aria-label="Map of Lampblack bureaus"></svg><div class="map-card" aria-hidden="true"></div></div>
    <ul class="bureau-list">${Object.entries(BUREAUS).map(([id, b]) => `<li><button data-id="${id}"><span>${b.city}</span><span>since ${b.since}</span></button></li>`).join('')}</ul></div>
  </div>
</section>
${footer()}`;
  return {
    title: 'About', label: 'About', html, description: 'How Lampblack is owned, funded and run.',
    mount(root) {
      mountZigs(root);
      const yr = root.querySelector('.yr-big'), ps = [...root.querySelectorAll('.yr-text p')];
      let cur = -1;
      const show = (i, dir) => {
        if (i === cur) return; const prev = ps[cur]; cur = i;
        prev && gsap.to(prev, { yPercent: -40 * dir, autoAlpha: 0, duration: .4, overwrite: true });
        gsap.fromTo(ps[i], { yPercent: 40 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .8, ease: 'expo.out', delay: prev ? .15 : 0, overwrite: true });
        setOdo(yr, HISTORY[i][0], 4);
      };
      show(0, 1);
      ScrollTrigger.create({ trigger: root.querySelector('.yr-stage'), start: 'top top', end: () => '+=' + innerHeight * HISTORY.length * .5, pin: true, onUpdate: (s) => show(Math.min(HISTORY.length - 1, Math.floor(s.progress * HISTORY.length)), s.direction) });
      donut(root.querySelector('#ab-donut'), CHARTS.funding);
      const m = dotMap(root.querySelector('.map-wrap'), BUREAUS, { list: root.querySelector('.bureau-list') });
      standard(root);
      const f = mountFooter(root);
      return () => { m && m(); f && f(); };
    },
    intro: playIntroAll,
  };
}

export function team() {
  const html = `
${pageHero({ title: 'The <em>newsroom</em>', lead: 'Reporters, editors, analysts, camera operators and one very patient lawyer. Here are some of them.', meta: [['Staff', '61'], ['Desks', '10']], name: 'Team', theme: 't-moss' })}
<section class="sec t-paper" data-name="People" data-ghost="Newsroom">
  <div class="wrap team-grid">
    ${TEAM.map(([n, r, p], i) => `<article class="member" data-r="up"><div class="tilt" data-cursor="Hello">${ph(p, '4/5', '', 'data-par="6" data-screen="dither"')}</div><h3 class="h-s">${n}</h3><p>${r}</p></article>`).join('')}
  </div>
  <div class="mq-gap">${mq(['Reporters', 3, 'Editors', 5, 'Data', 35, 'Camera', 19, 'Sound', 15, 'Lawyer', 34], { label: 'Who works here' })}</div>
</section>
<section class="sec t-ink" data-name="Jobs">
  <div class="wrap sec-head" style="margin:0"><h2 class="h-l" data-split data-redact>We are <em>hiring</em></h2><div class="body" data-r="up"><p>Two openings: a data reporter for the Bristol desk and a producer for the documentary unit. {{Applications close 23 January 2027.}}</p>${btn('#/contact', 'Ask about the roles')}</div></div>
</section>
${footer()}`;
  return {
    title: 'Team', label: 'Team', html, description: 'The people who work at Lampblack.',
    mount(root) {
      mountZigs(root);
      if (env.fine && !env.reduced) root.querySelectorAll('.member .tilt').forEach((t) => {
        t.addEventListener('pointermove', (e) => { const r = t.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`; });
        t.addEventListener('pointerleave', () => (t.style.transform = ''));
      });
      standard(root);
      return mountFooter(root);
    },
    intro: playIntroAll,
  };
}

export function contact() {
  const html = `
${pageHero({ title: 'Get in <em>touch</em>', lead: 'For tips, use the secure form. For everything else, write to the desk and a person will read it.', meta: [['Desk hours', '6 am - 2 am'], ['Reply', '2 days']], name: 'Contact', theme: 't-steel' })}
<section class="sec t-paper" data-name="Write to us" data-ghost="In confidence">
  <div class="wrap contact-grid">
    <form class="cform" novalidate data-r="up">
      <div class="field"><label>This is about</label><div class="choice">${['A tip', 'Services', 'Press', 'Jobs', 'Something else'].map((c, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${c}</button>`).join('')}</div><input type="hidden"></div>
      <div class="field"><label for="c-name">Your name</label><input id="c-name" placeholder="Full name" required autocomplete="name" aria-describedby="c-name-err"><span class="err" id="c-name-err"></span></div>
      <div class="field"><label for="c-mail">Email</label><input id="c-mail" type="email" placeholder="you@example.com" required autocomplete="email" aria-describedby="c-mail-err"><span class="err" id="c-mail-err"></span></div>
      <div class="field"><label for="c-msg">Message</label><textarea id="c-msg" placeholder="Write your message here" required minlength="20" aria-describedby="c-msg-err"></textarea><span class="err" id="c-msg-err"></span></div>
      <div class="form-actions">${button('Send message', '', 'type="submit"')}</div>
      <div class="form-done" role="status"><h3 class="h-m">Message sent</h3><p class="lead">A person on the desk will reply **within two working days**.</p></div>
    </form>
    <div class="cside">
      <div data-r="up"><span class="label mute">Desk</span><a class="big link" href="#/contact">${SITE.email}</a></div>
      <div data-r="up"><span class="label mute">Tips</span><a class="big link" href="#/contact">${SITE.tips}</a></div>
      <div data-r="up"><span class="label mute">Phone</span><span class="big">${SITE.phone}</span></div>
      <div data-r="up"><span class="label mute">Visit</span><span class="lead">${SITE.address.join('<br>')}</span></div>
      <div data-r="clipUp" data-par="6">${ph(P(24), '3/2')}</div>
    </div>
  </div>
  <div class="mq-gap">${mq(['Tell us what you know', 24, 'Nobody sees your name', 7, 'A person reads every message', 1], {})}</div>
</section>
<section class="sec t-ink" data-name="Desks">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>Our other <em>desks</em></h2></div>
  <div class="offices">${Object.values(BUREAUS).slice(1).map((b) => `<div data-r="up" data-stagger><b>${b.city}</b><span class="mute">${b.role}<br>${b.staff} staff since ${b.since}</span></div>`).join('')}</div></div>
</section>
${footer()}`;
  return { title: 'Contact', label: 'Contact', html, description: 'Contact the Lampblack desk, send a tip or visit us in Bristol.', mount(root) { mountZigs(root); formHandler(root.querySelector('.cform')); standard(root); return mountFooter(root); }, intro: playIntroAll };
}

export function notFound() {
  const html = `${pageHero({ title: 'This page<br>was <em>pulled</em>', lead: 'Either it never existed or the lawyers got to it first. Try the stories instead.', name: 'Not found', extra: `<div style="margin-top:36px">${btn('#/stories', 'Read the stories')}</div>` })}${footer()}`;
  return { title: 'Not found', label: 'Not found', html, mount(root) { mountZigs(root); standard(root); return mountFooter(root); }, intro: playIntroAll };
}
