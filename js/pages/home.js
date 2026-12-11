import { STORIES, TALES, SERVICES, ROOMS, TEAM, STATS, CHARTS, BUREAUS, PROCESS, MONEY, AWARDS, OUTLETS, DISPATCH, SITE } from '../data.js';
import { env, ph, btn, button, ARROW, PLAY, esc, fmtDate, wipes, standard, mq, odometer, setOdo, playIntro } from '../fx.js';
import { barChart, lineChart, donut, waffle, dotMap, moneyFlow } from '../viz.js';
import { footer, mountFooter, floatPreview, formHandler } from './common.js';
import { P } from '../photos.js';
const { gsap, ScrollTrigger, Draggable } = window;

const MEMO = [
  'INTERNAL. NOT FOR CIRCULATION. Re: maintenance dredging, tender 19/044. Further to our call on Thursday, the panel will score the [[Kestrel]] bid at [[87]] on technical merit and the [[Tamsin]] bid at [[84]]. The third bid will be marked down on method statement.',
  'Payment to be routed through [[Calder Channel Works]] as discussed, invoiced as survey consultancy. Please do not copy [[the harbour master]] on this thread. Any questions from audit go to [[R. Whitcombe]] only.',
  'Minutes of meeting, 14 March. Present: [[four names withheld]]. Item 3: the panel agreed the cheapest bid was [[not credible]]. Item 4: hospitality at [[the Clifton flat]] to continue through the next round.',
  'Night shift log, Rowan House. Staff on duty: [[two]]. Amended to five on [[the following morning]] by [[the duty manager]]. Resident fall recorded at [[02:40]].',
  'Licence MLA/2015/[[00417]] expired 31 December 2020. Vessel transponders inactive between [[23:00 and 04:00]] on [[140]] nights. Cargo declared as [[ballast]].',
  'Payroll export, 2025. Employee [[44817]], status active, last login [[2018]]. Employee [[51902]], no record outside payroll. Total annual cost [[£1.2m]].',
  'From: [[transport manager]]. Swap cards at Exeter services, collect at Leeds. Do not put this in writing again. Delete after reading. [[Signed]].',
  'Inspection ref. [[BS10-2231]]. Category one hazard, damp and mould, child bedroom. Action: [[letter sent]]. Follow-up visit: [[none recorded]].',
];
const memoHTML = (lit) => MEMO.map((p) => `<p>${esc(p).replace(/\[\[(.+?)\]\]/g, '<span class="rd">$1</span>')}</p>`).join('').repeat(2);

export default function home() {
  const latest = STORIES;
  const html = `
<section class="hero sec t-ink" data-name="Lampblack" aria-label="Introduction">
  <div class="hero-doc" aria-hidden="true">${memoHTML()}</div>
  <div class="hero-doc hero-lit" aria-hidden="true">${memoHTML(true)}</div>
  <div class="hero-glow" aria-hidden="true"></div>
  <p class="hero-hint label">${env.fine ? 'Move your light across the page' : 'The light reads the page for you'}</p>
  <div class="hero-inner wrap">
    <h1 class="hero-head" data-depth="16"><span class="h-xl" data-split="lines" data-redact data-intro>We read what<br>they <em>blacked out</em></span></h1>
    <div class="hero-foot" data-depth="6">
      <p class="lead" data-split data-intro data-delay=".5">An independent newsroom in Bristol. We spend **months on one story**, publish the documents behind it, and {{keep reporting until something changes}}.</p>
      <div class="hero-ctas" data-hero-ctas>${btn('#/contact', 'Send us a tip')}${btn('#/stories', 'Read the investigations', 'ghost')}</div>
    </div>
  </div>
</section>

<section class="reel sec t-ink" data-name="Documents first" aria-label="Our method">
  <div class="reel-stage">
    <div class="reel-frame">${ph(P(3), 'auto')}<div class="reel-scrim"></div></div>
    <div class="reel-word l" aria-hidden="true">Documents</div>
    <div class="reel-word r" aria-hidden="true">First</div>
    <p class="reel-cap lead">Every story we publish links to the records behind it. {{41,000 pages so far, free to read.}}</p>
    <a class="play reel-play" href="#/tales/the-lamplighters" data-cursor="Watch" aria-label="Watch the newsroom film"><span class="play-ring"></span><span class="play-in">${PLAY}<span>Reel</span></span></a>
  </div>
</section>

<section class="carried sec t-paper" data-name="Who we are" data-wipe="diag">
  <div class="wrap">
    <div class="carried-grid">
      <div class="scrub">61 people in an old bonded warehouse on Bristol's quay <span class="pill">${ph(P(23), 'auto')}</span> We take no advertising and answer to 18,400 members <span class="pill">${ph(P(22), 'auto')}</span> Our reporting has been carried by these outlets since 2009.</div>
      <div class="carried-side body" data-r="up"><p>Members pay **from £5 a month**. Foundations cover a quarter of the costs and {{never see a story before it runs}}.</p><a class="link" href="#/about">How we are funded</a></div>
    </div>
  </div>
  ${mq(OUTLETS, { label: 'Outlets that have carried our work', dash: true })}
</section>

<section class="latest sec t-ink" data-name="Investigations" data-ghost="On the record" data-wipe="peak">
  <div class="wrap latest-head">
    <h2 class="h-l" data-split data-redact>Latest<br><em>investigations</em></h2>
    ${btn('#/stories', 'All 63 stories', 'ghost')}
  </div>
  <div class="hx">
    <div class="hx-track">
      ${latest.map((s, i) => `<a class="hx-card" href="#/stories/${s.slug}" data-cursor="Read">
        <span class="hx-stamp">${esc(s.beat)}</span>
        ${ph(s.ph, '4/5')}
        <h3 class="h-s">${esc(s.title)}</h3><p>${esc(s.dek)}</p>
        <div class="hx-meta label"><span>${fmtDate(s.date)}</span><span>${s.read}</span></div></a>`).join('')}
    </div>
    <div class="hx-bar"><span class="hx-count"><span class="roll"><span class="roll-in">${latest.map((_, i) => `<span>${String(i + 1).padStart(2, '0')}</span>`).join('')}</span></span><span>/ ${String(latest.length).padStart(2, '0')}</span></span><span class="hr"><i></i></span><span class="label mute">${env.wide ? 'Scroll to move' : 'Swipe'}</span></div>
  </div>
</section>

<section class="impact sec t-steel" data-name="Impact" data-wipe="slit">
  <div class="wrap">
    <div class="impact-top">
      <h2 class="h-l" data-split data-redact>What changed<br><em>because</em> we asked</h2>
      <p class="lead" data-r="up">Every investigation gets a follow-up at **three, six and twelve months**. These are the running totals.</p>
    </div>
    <div class="stats">${STATS.map((s) => `<div class="stat" data-r="up" data-stagger><div class="num" data-odo="${s.value}" data-dec="${s.dec || 0}"></div><span class="label">${s.label}</span></div>`).join('')}</div>
    <div class="charts">
      <div class="chart c-bars" id="ch-bars" data-title="Investigations published per year" data-r="fade"><h3>Investigations published per year</h3></div>
      <div class="chart c-donut" id="ch-donut" data-title="Where our money comes from" data-r="fade"><h3>Where our money comes from</h3></div>
      <div class="chart c-line" id="ch-line" data-title="Monthly readers, thousands" data-r="fade"><h3>Monthly readers, thousands</h3></div>
      <div class="chart c-waffle" id="ch-waffle" data-r="fade"><h3>What happened after publication, per 100 stories</h3></div>
    </div>
  </div>
  ${mq(['Money', 27, 'Housing', 28, 'Health', 29, 'Environment', 30, 'Public money', 31, 'Work', 32], { label: 'Beats we report on: money, housing, health, environment, public money, work' })}
</section>

<section class="mapsec sec t-ink" data-name="Bureaus" data-wipe="diagR">
  <div class="wrap">
    <div class="map-top">
      <h2 class="h-l" data-split data-redact>Ten desks,<br><em>five</em> continents</h2>
      <p class="body" data-r="up">Bristol is home. The other nine desks follow the money when it leaves the country, {{which it usually does}}.</p>
    </div>
    <div class="map-grid">
      <div class="map-wrap" data-r="fade"><canvas aria-hidden="true"></canvas><svg role="group" aria-label="Map of Lampblack bureaus"></svg><div class="map-card" aria-hidden="true"></div></div>
      <ul class="bureau-list">${Object.entries(BUREAUS).map(([id, b]) => `<li data-r="left" data-stagger><button data-id="${id}"><span>${b.city}</span><span>${b.staff} staff</span></button></li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="feature sec" data-name="Now showing" data-wipe="tear">
  ${ph(TALES[0].ph, 'auto', '', 'data-par="10" data-depth="-20"')}
  <div class="feature-scrim"></div>
  <h2 class="feature-vert" data-depth="16" aria-label="${TALES[0].title}"><span>Salt</span><span>Ledger</span></h2>
  <div class="feature-body">
    <p class="lead" data-split>${esc(TALES[0].dek)}</p>
    <div class="feature-meta" data-r="up"><div><span class="label">Format</span><b>3 episodes</b></div><div><span class="label">Runtime</span><b>156 min</b></div><div><span class="label">Premiere</span><b>Jan 2027</b></div></div>
    <div data-r="up">${btn('#/tales/the-salt-ledger', 'About the series')}</div>
  </div>
  <a class="play" href="#/tales/the-salt-ledger" data-cursor="Watch" aria-label="Watch the trailer for The Salt Ledger"><span class="play-ring"></span><span class="play-in">${PLAY}<span>Trailer</span></span></a>
</section>

<section class="process sec t-paper" data-name="Method" data-wipe="bands">
  <div class="proc-stage">
    <h2 class="proc-head h-m">How a story <em>gets made</em></h2>
    <div class="proc-left wrap" style="padding-right:0"><div class="proc-num" aria-hidden="true"></div></div>
    <div class="proc-right" style="padding-right:calc(var(--m) + 28px)">
      ${PROCESS.map(([t, d], i) => `<div class="proc-step" data-i="${i}"><h3 class="h-m">${t}</h3><p>${d}</p></div>`).join('')}
    </div>
    <div class="proc-line"><i></i><div class="proc-ticks">${PROCESS.map(([t]) => `<b><span>${t}</span></b>`).join('')}</div></div>
  </div>
</section>

<section class="newsroom sec t-moss" data-name="Newsroom" data-wipe="diag">
  <div class="wrap nr-grid">
    <h2 class="h-xl nr-words" data-split data-redact>Nobody<br>here<br>works<br>alone</h2>
    <ul class="nr-list" aria-label="Some of the newsroom">${TEAM.map(([n, r], i) => `<li><a href="#/team" data-i="${i}"><span>${n}</span><span>${r}</span></a></li>`).join('')}</ul>
  </div>
  <div class="nr-shard" aria-hidden="true">${TEAM.map(([, , p]) => ph(p, 'auto')).join('')}</div>
  <div class="wrap nr-foot">${btn('#/team', 'Meet the newsroom')}</div>
</section>

<section class="money sec t-ink" data-name="Follow the money" data-wipe="peak">
  <div class="wrap">
    <div class="money-head">
      <h2 class="h-l" data-split data-redact>Follow<br><em>the money</em></h2>
      <div class="body" data-r="up"><p>{{£42m left the Port of Avonmouth}} as dredging contracts. Hover a box to see where each pound went next. Figures from The Harbour Contracts, in millions.</p><a class="link" href="#/stories/the-harbour-contracts">Read the story</a></div>
    </div>
    <div class="flow-cols label"><span>Paid by</span><span>Paid to</span><span>Moved to</span><span>Ended up in</span></div>
    <div class="flow" id="flow"></div>
  </div>
</section>

<section class="services sec t-paper" data-name="Services" data-ghost="For hire" data-wipe="diagR">
  <div class="wrap">
    <div class="svc-head"><h2 class="h-l" data-split data-redact>What we do<br>for <em>others</em></h2>${btn('#/services', 'All services', 'ghost')}</div>
    <div class="acc" role="list">
      ${SERVICES.map((s, i) => `<a class="acc-item${i === 0 ? ' on' : ''}" role="listitem" href="#/services/${s.slug}" data-cursor="Open" data-r="up" data-stagger>
        ${ph(s.ph, 'auto')}
        <span class="acc-n">${String(i + 1).padStart(2, '0')}</span>
        <span class="acc-title">${esc(s.title)}</span>
        <div class="acc-body"><h3 class="h-m">${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="label">From ${esc(s.tiers[0][2].replace('from ', ''))}</span></div>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="rooms sec t-soot" data-name="Rooms" data-wipe="slit">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-l" data-split data-redact>The <em>rooms</em></h2><p class="body" data-r="up">A warehouse built for bonded tobacco now holds **a newsroom, a studio, an archive and a sound suite**. {{Most of it can be hired.}}</p></div>
    <div class="loop" aria-roledescription="carousel" aria-label="Rooms">
      ${ROOMS.map((r, i) => `<a class="loop-card" href="#/rooms/${r.slug}" aria-roledescription="slide" aria-label="${i + 1} of ${ROOMS.length}: ${esc(r.title)}" data-cursor="Drag">${ph(r.ph, 'auto')}<span class="gloss"></span><div class="loop-info"><h3 class="h-s">${esc(r.title)}</h3><span class="label">${esc(r.kind)}</span></div><span class="veil"></span></a>`).join('')}
    </div>
    <div class="loop-nav"><span class="loop-name" aria-live="polite">${ROOMS[0].title}</span><div class="arrows"><button class="sq" data-loop="-1" aria-label="Previous room"><svg viewBox="0 0 20 14" style="transform:scaleX(-1)"><path d="M0 7h17M11 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button><button class="sq" data-loop="1" aria-label="Next room">${ARROW}</button></div></div>
  </div>
</section>

<section class="tales-sec sec t-ink" data-name="Tales">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-l" data-split data-redact>Longer <em>tales</em></h2><p class="body" data-r="up">Documentaries, series and podcasts. {{Some stories need two hours and a camera.}}</p></div>
    <ul class="tl">${TALES.map((t, i) => `<li data-r="up" data-stagger><a href="#/tales/${t.slug}" data-pi="${i}"><span class="tl-yr">${t.year}</span><span class="h-s">${esc(t.title)}</span><span class="mute">${esc(t.format)}</span>${ARROW}</a></li>`).join('')}</ul>
    <div style="margin-top:40px">${btn('#/tales', 'All tales', 'ghost')}</div>
  </div>
  ${mq(['The Salt Ledger', 20, 'Nine Winters', 38, 'Paper Coast', 26, 'The Lamplighters', 6], { rev: true })}
</section>

<section class="awards sec t-paper" data-name="Recognition" data-ghost="Since 2009" data-wipe="tear">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-l" data-split data-redact>Prizes we <em>keep</em><br>in a drawer</h2><p class="body" data-r="up">Nice to have. {{The policy changes matter more}}, but these help when we ask foundations for money.</p></div>
    <div class="stack">${AWARDS.map(([y, a, w, by]) => `<article class="stack-card"><span class="yr">${y}</span><div class="what"><h3 class="h-m">${a}</h3><p class="lead">${w}</p><p class="label" style="margin-top:16px;opacity:.7">${by}</p></div><span class="veil"></span></article>`).join('')}</div>
  </div>
</section>

<section class="tip sec t-mark" data-name="Send a tip" data-wipe="bands" id="tip">
  <div class="wrap tip-grid">
    <div class="tip-left">
      <h2 class="h-l" data-split data-redact>Send us<br>a tip</h2>
      <p class="lead" style="margin-top:28px" data-r="up">If you have seen something that should be public, tell us. {{You do not have to give your name.}}</p>
      <div class="secure" data-r="up"><div><b>Encrypted</b>End to end, from your browser to two editors.</div><div><b>Anonymous</b>No account, no tracking, no logs kept.</div><div><b>Answered</b>A reporter replies within five working days.</div></div>
    </div>
    <form class="tip-form" novalidate data-r="up">
      <div class="steps-line"><i></i></div>
      <div class="step-label label"><span class="cur">Step 1 of 3</span><span>About 3 minutes</span></div>
      <fieldset class="fstep on" style="border:0;padding:0;margin:0">
        <legend class="sr-only">What it is about</legend>
        <div class="field"><label>Topic</label><div class="choice">${['Money', 'Housing', 'Health', 'Environment', 'Work', 'Other'].map((c) => `<button type="button" class="chip" aria-pressed="false">${c}</button>`).join('')}</div><input type="hidden" name="topic"></div>
        <div class="field"><label for="tip-what">What happened?</label><textarea id="tip-what" required minlength="20" data-msg="Tell us what you saw, even in a sentence or two." aria-describedby="tip-what-err"></textarea><span class="err" id="tip-what-err"></span></div>
        <div class="form-actions">${button('Next', '', 'type="button" data-next')}</div>
      </fieldset>
      <fieldset class="fstep" style="border:0;padding:0;margin:0">
        <legend class="sr-only">Evidence</legend>
        <div class="field"><label for="tip-where">Where and when?</label><input id="tip-where" required data-msg="A place and rough date helps us check it." aria-describedby="tip-where-err"><span class="err" id="tip-where-err"></span></div>
        <div class="field"><label for="tip-docs">Do you have documents?</label><input id="tip-docs" type="file" multiple style="border-bottom-style:dashed"></div>
        <div class="form-actions">${button('Next', '', 'type="button" data-next')}<button type="button" class="link" data-back>Back</button></div>
      </fieldset>
      <fieldset class="fstep" style="border:0;padding:0;margin:0">
        <legend class="sr-only">How to reach you</legend>
        <div class="field"><label for="tip-name">Name (optional)</label><input id="tip-name" autocomplete="off"></div>
        <div class="field"><label for="tip-contact">How should we reply?</label><input id="tip-contact" required data-msg="An email, Signal number or a safe word we can use." aria-describedby="tip-contact-err"><span class="err" id="tip-contact-err"></span></div>
        <div class="form-actions">${button('Send securely', '', 'type="submit"')}<button type="button" class="link" data-back>Back</button></div>
      </fieldset>
      <div class="form-done" role="status"><h3 class="h-m">Tip received</h3><p class="lead">**Two editors will read it today.** A reporter will reply within five working days using the contact you gave us.</p></div>
    </form>
  </div>
</section>

<section class="dispatch sec t-paper" data-name="The Dispatch" data-ghost="Wednesdays" data-wipe="diag">
  <div class="wrap">
    <div class="dispatch-grid">
      <h2 class="h-l" data-split data-redact>The <em>Dispatch</em>,<br>every Wednesday</h2>
      <form class="sub-form" novalidate data-r="up"><label class="sr-only" for="sub-email">Email address</label><input id="sub-email" type="email" placeholder="Your email address" required><button type="submit" data-cursor="Join">Subscribe</button></form>
    </div>
    <div class="issues">${DISPATCH.map(([n, t, d], i) => `<a class="issue" href="#/stories" data-r="shard" data-delay="${i * .15}">${ph(P([7, 38, 35][i]), '16/10')}<h3 class="h-s">${t}</h3><span class="label mute">${n} · ${d}</span></a>`).join('')}</div>
  </div>
</section>

${footer()}`;

  return {
    title: '', label: 'Lampblack', html,
    description: 'Lampblack is an independent investigative newsroom in Bristol. Investigations, documentaries and data, with the documents published alongside every story.',
    mount(root) {
      const cleanups = [];
      const scenes = {
        hero: heroScene, reel: reelScene, 
        latest: hxScene, impact: impactScene, mapsec: (s) => cleanups.push(dotMap(s.querySelector('.map-wrap'), BUREAUS, { list: s.querySelector('.bureau-list') })),
        feature: featureScene, process: processScene, newsroom: newsroomScene, money: (s) => moneyFlow(s.querySelector('#flow'), MONEY),
        services: accScene, rooms: loopScene, 'tales-sec': (s) => cleanups.push(floatPreview(s.querySelector('.tl'), TALES.map((t) => ph(t.ph, 'auto')))),
        awards: stackScene, tip: (s) => formHandler(s.querySelector('.tip-form')), dispatch: (s) => subScene(s),
      };
      wipes(root, (S) => {
        const key = Object.keys(scenes).find((k) => S.classList.contains(k));
        if (key) { const c = scenes[key](S); if (typeof c === 'function') cleanups.push(c); }
      });
      standard(root);
      cleanups.push(mountFooter(root));
      return () => cleanups.forEach((c) => typeof c === 'function' && c());
    },
    intro(root) {
      playIntro(root.querySelector('.hero'));
      if (!env.reduced) gsap.from(root.querySelectorAll('[data-hero-ctas] .btn, .hero-hint'), { y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: .1, delay: .7 });
    },
  };
}

// ---------- Scenes ----------
function heroScene(S) {
  const lit = S.querySelector('.hero-lit'), glow = S.querySelector('.hero-glow');
  const st = { x: innerWidth * .62, y: innerHeight * .4, r: 190 };
  const set = () => { lit.style.setProperty('--lx', st.x + 'px'); lit.style.setProperty('--ly', st.y + 'px'); lit.style.setProperty('--lr', st.r + 'px'); glow.style.transform = `translate3d(${st.x}px,${st.y}px,0)`; };
  set();
  if (env.reduced) { gsap.set(lit, { opacity: .0 }); return; }
  let idle = null, wander = null;
  const startWander = () => {
    wander && wander.kill();
    const W = S.clientWidth, H = S.clientHeight;
    wander = gsap.timeline({ repeat: -1, onUpdate: set });
    for (let i = 0; i < 6; i++) wander.to(st, { x: W * (.15 + Math.random() * .75), y: H * (.12 + Math.random() * .6), duration: 2.4 + Math.random(), ease: 'sine.inOut' });
  };
  const xTo = gsap.quickTo(st, 'x', { duration: .55, ease: 'power3', onUpdate: set });
  const yTo = gsap.quickTo(st, 'y', { duration: .55, ease: 'power3', onUpdate: set });
  let lastX = 0, lastY = 0;
  const move = (e) => {
    const r = S.getBoundingClientRect();
    wander && wander.pause();
    xTo(e.clientX - r.left); yTo(e.clientY - r.top);
    const sp = Math.hypot(e.clientX - lastX, e.clientY - lastY); lastX = e.clientX; lastY = e.clientY;
    gsap.to(st, { r: 190 + Math.min(sp * 2.2, 110), duration: .3, overwrite: 'auto', onUpdate: set, onComplete: () => gsap.to(st, { r: 190, duration: 1.2, onUpdate: set }) });
    clearTimeout(idle); idle = setTimeout(startWander, 3500);
  };
  if (env.fine) S.addEventListener('pointermove', move); else startWander();
  S.addEventListener('pointerleave', () => { clearTimeout(idle); idle = setTimeout(startWander, 1200); });
  idle = setTimeout(startWander, 4200);
  // hero sinks and darkens as the next section arrives
  gsap.to(S.querySelector('.hero-inner'), { yPercent: 30, autoAlpha: .2, ease: 'none', scrollTrigger: { trigger: S, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to(S.querySelectorAll('.hero-doc'), { yPercent: -12, ease: 'none', scrollTrigger: { trigger: S, start: 'top top', end: 'bottom top', scrub: true } });
  return () => { clearTimeout(idle); wander && wander.kill(); };
}

function reelScene(S) {
  const stage = S.querySelector('.reel-stage'), frame = S.querySelector('.reel-frame'), inn = frame.querySelector('.ph-in');
  const L = S.querySelector('.reel-word.l'), R = S.querySelector('.reel-word.r');
  const cap = S.querySelectorAll('.reel-cap, .reel-play');
  if (env.reduced) return;
  const small = () => (env.wide ? { x: 36, y: 30 } : { x: 18, y: 30 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: () => '+=' + innerHeight * 1.6, pin: true, scrub: .8 } });
  tl.fromTo(frame, { clipPath: () => `inset(${small().y}% ${small().x}% ${small().y}% ${small().x}%)` }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.in', duration: 1 })
    .fromTo(inn, { scale: 1.35 }, { scale: 1, ease: 'none', duration: 1 }, 0)
    // words drift outward and fade as the frame opens, so they never slide under the rail or off the screen
    .fromTo(L, { x: 0, y: 0, autoAlpha: 1 }, env.wide ? { x: () => -innerWidth * .12, autoAlpha: 0, ease: 'power2.in', duration: .7 } : { y: () => -innerHeight * .12, autoAlpha: 0, ease: 'power2.in', duration: .7 }, 0)
    .fromTo(R, { x: 0, y: 0, autoAlpha: 1 }, env.wide ? { x: () => innerWidth * .12, autoAlpha: 0, ease: 'power2.in', duration: .7 } : { y: () => innerHeight * .12, autoAlpha: 0, ease: 'power2.in', duration: .7 }, 0)
    .fromTo(cap, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .25, stagger: .05 }, .8);
  // words sit beside the small frame at rest
  const place = () => {
    const w = innerWidth * (1 - small().x * 2 / 100) / 2; S.style.setProperty('--rw', (w + 24) + 'px');
    if (!env.wide) { L.style.fontSize = R.style.fontSize = ''; return; }
    // fit both words to the space beside the frame: the left one must clear the rail
    L.style.fontSize = R.style.fontSize = '';
    const cs = getComputedStyle(document.documentElement);
    const rail = parseFloat(cs.getPropertyValue('--rail')) || 0, m = Math.max(innerWidth * .04, 20);
    const room = Math.min(innerWidth / 2 - w - 24 - rail - m, innerWidth / 2 - w - 24 - m - 40);
    const fs = parseFloat(getComputedStyle(L).fontSize), lw = L.getBoundingClientRect().width, rw = R.getBoundingClientRect().width;
    const k = Math.min(1, room / Math.max(lw, rw));
    L.style.fontSize = R.style.fontSize = (fs * k).toFixed(1) + 'px';
  };
  place(); addEventListener('resize', place);
  return () => removeEventListener('resize', place);
}

function hxScene(S) {
  const track = S.querySelector('.hx-track'), cards = [...track.children];
  const fill = S.querySelector('.hx-bar .hr i'), roll = S.querySelector('.roll-in');
  let active = -1;
  const setActive = (i) => { if (i === active) return; active = i; gsap.to(roll, { yPercent: -100 * i / cards.length, duration: .6, ease: 'expo.out' }); };
  if (env.reduced || !env.wide) {
    track.style.overflowX = 'auto'; track.style.scrollSnapType = 'x mandatory'; track.style.paddingRight = 'var(--m)'; cards.forEach((c) => (c.style.scrollSnapAlign = 'start'));
    track.addEventListener('scroll', () => { const p = track.scrollLeft / (track.scrollWidth - track.clientWidth || 1); fill.style.transform = `scaleX(${p})`; setActive(Math.round(p * (cards.length - 1))); }, { passive: true });
    return;
  }
  let centres = [];
  const measure = () => { centres = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); };
  measure();
  const dist = () => track.scrollWidth - innerWidth;
  const apply = (x) => {
    const mid = -x + innerWidth / 2;
    cards.forEach((c, i) => {
      const d = Math.min(1, Math.abs(centres[i] - mid) / innerWidth);
      c.style.transform = `scale(${1 - d * .1})`; c.style.opacity = 1 - d * .4;
      const inn = c.querySelector('.ph-in'); inn.style.transform = `translateX(${(centres[i] - mid) * -.06}px) scale(1.12)`;
    });
  };
  const tw = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: S.querySelector('.hx'), start: 'center 54%', end: () => '+=' + dist(), pin: true, pinSpacing: true, scrub: .6, invalidateOnRefresh: true, onRefresh: measure,
      onUpdate: (self) => { fill.style.transform = `scaleX(${self.progress})`; setActive(Math.round(self.progress * (cards.length - 1))); } },
    onUpdate: () => apply(gsap.getProperty(track, 'x')),
  });
  apply(0);
}

function impactScene(S) {
  S.querySelectorAll('[data-odo]').forEach((el) => odometer(el, +el.dataset.odo, { dec: +el.dataset.dec }));
  barChart(S.querySelector('#ch-bars'), CHARTS.perYear);
  donut(S.querySelector('#ch-donut'), CHARTS.funding);
  lineChart(S.querySelector('#ch-line'), CHARTS.readers, { unit: 'k' });
  waffle(S.querySelector('#ch-waffle'), CHARTS.outcomes);
}

function featureScene(S) {
  if (env.reduced) return;
  const letters = S.querySelectorAll('.feature-vert span');
  gsap.from(letters, { xPercent: 100, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: .15, scrollTrigger: { trigger: S, start: 'top 40%', once: true } });
  gsap.from(S.querySelector('.play'), { scale: 0, rotate: -90, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: S, start: 'top 30%', once: true } });
}

function processScene(S) {
  const stage = S.querySelector('.proc-stage'), steps = [...S.querySelectorAll('.proc-step')], ticks = [...S.querySelectorAll('.proc-ticks b')];
  const num = S.querySelector('.proc-num'), fill = S.querySelector('.proc-line i');
  num.innerHTML = ''; odoTwo(num);
  let cur = -1;
  const show = (i, dir = 1) => {
    if (i === cur) return;
    const prev = steps[cur]; cur = i;
    if (prev) gsap.to(prev, { yPercent: -30 * dir, autoAlpha: 0, duration: .45, ease: 'power3.in', overwrite: true });
    gsap.fromTo(steps[i], { yPercent: 30 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .8, ease: 'expo.out', delay: prev ? .2 : 0, overwrite: true });
    gsap.fromTo(steps[i].querySelector('h3'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'power4.inOut', delay: prev ? .2 : 0 });
    ticks.forEach((t, k) => t.classList.toggle('on', k <= i));
    setOdo(num, i + 1, 2);
  };
  show(0);
  ScrollTrigger.create({
    trigger: stage, start: 'top top', end: () => '+=' + innerHeight * (steps.length * .6), pin: true, scrub: true,
    onUpdate: (self) => { fill.style.transform = `scaleX(${self.progress})`; const i = Math.min(steps.length - 1, Math.floor(self.progress * steps.length)); show(i, self.direction); },
  });
}
function odoTwo(el) {
  el.innerHTML = [0, 1].map(() => `<span class="odo"><span class="odo-d">${'0123456789'.split('').map((d) => `<span>${d}</span>`).join('')}</span></span>`).join('');
}

function newsroomScene(S) {
  const shard = S.querySelector('.nr-shard'), phs = [...shard.querySelectorAll('.ph')], links = S.querySelectorAll('.nr-list a');
  if (!env.fine) return;
  const xTo = gsap.quickTo(shard, 'x', { duration: .7, ease: 'power3' }), yTo = gsap.quickTo(shard, 'y', { duration: .7, ease: 'power3' });
  const rTo = gsap.quickTo(shard, 'rotate', { duration: .9, ease: 'power3' });
  let lx = 0, cur = -1;
  const shapes = ['polygon(18% 6%,82% 0,100% 58%,70% 100%,8% 88%,0 34%)', 'polygon(0 12%,74% 0,100% 40%,88% 100%,20% 92%,6% 50%)', 'polygon(26% 0,100% 10%,92% 74%,60% 100%,0 86%,10% 30%)'];
  S.addEventListener('pointermove', (e) => { const r = S.getBoundingClientRect(); xTo(e.clientX - r.left - shard.offsetWidth * .5); yTo(e.clientY - r.top - shard.offsetHeight * .55); rTo(Math.max(-10, Math.min(10, (e.clientX - lx) * .5))); lx = e.clientX; });
  links.forEach((a) => a.addEventListener('pointerenter', () => {
    const i = +a.dataset.i; if (i === cur) return; cur = i;
    links.forEach((l) => l.classList.toggle('on', l === a));
    gsap.to(shard, { autoAlpha: 1, duration: .3 });
    phs.forEach((p, k) => gsap.set(p, { zIndex: k === i ? 2 : 1 }));
    gsap.fromTo(phs[i], { clipPath: 'polygon(50% 50%,50% 50%,50% 50%,50% 50%,50% 50%,50% 50%)' }, { clipPath: shapes[i % 3], duration: .75, ease: 'expo.out' });
    gsap.fromTo(phs[i].querySelector('.ph-in'), { scale: 1.4 }, { scale: 1, duration: 1, ease: 'expo.out' });
  }));
  S.querySelector('.nr-list').addEventListener('pointerleave', () => { cur = -1; links.forEach((l) => l.classList.remove('on')); gsap.to(shard, { autoAlpha: 0, duration: .4 }); });
}

function accScene(S) {
  const items = [...S.querySelectorAll('.acc-item')];
  const open = (it) => items.forEach((x) => x.classList.toggle('on', x === it));
  items.forEach((it) => { it.addEventListener('pointerenter', () => open(it)); it.addEventListener('focus', () => open(it)); });
}

function loopScene(S) {
  const cards = [...S.querySelectorAll('.loop-card')], n = cards.length, name = S.querySelector('.loop-name');
  const loop = S.querySelector('.loop');
  let pos = 0, target = 0, raf = 0, last = 0;
  const render = () => {
    cards.forEach((c, i) => {
      let a = i - pos; a = ((a % n) + n + n / 2) % n - n / 2;
      const abs = Math.abs(a);
      const sc = abs < 1 ? 1 - abs * .26 : .74 - (abs - 1) * .14;
      c.style.transform = `translateX(${a * (env.wide ? 62 : 74)}%) translateZ(${-abs * 70}px) rotateY(${-a * 14}deg) scale(${sc})`;
      c.style.zIndex = 10 - Math.round(abs * 2);
      c.querySelector('.veil').style.opacity = Math.min(.7, abs * .45);
      c.setAttribute('aria-hidden', abs > .5 ? 'true' : 'false');
      c.tabIndex = abs > .5 ? -1 : 0;
    });
  };
  const step = (t) => {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    pos += (target - pos) * (1 - Math.exp(-dt * 7.5));
    render();
    if (Math.abs(target - pos) > .001) raf = requestAnimationFrame(step); else { pos = target; render(); raf = 0; }
  };
  const go = (to) => {
    target = to; const k = ((Math.round(target) % n) + n) % n; name.textContent = ROOMS[k].title;
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  };
  render();
  S.querySelectorAll('[data-loop]').forEach((b) => b.addEventListener('click', () => go(Math.round(target) + +b.dataset.loop)));
  loop.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(Math.round(target) + 1); if (e.key === 'ArrowLeft') go(Math.round(target) - 1); });
  // drag with fling
  let sx = 0, st = 0, moved = false, vx = 0, lx = 0, lt = 0;
  loop.addEventListener('pointerdown', (e) => { sx = lx = e.clientX; st = target; moved = false; lt = performance.now(); loop.setPointerCapture(e.pointerId); });
  loop.addEventListener('pointermove', (e) => {
    if (!loop.hasPointerCapture(e.pointerId)) {
      if (env.fine) { const c = e.target.closest('.loop-card'); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--gx', ((e.clientX - r.left) / r.width) * 100 + '%'); c.style.setProperty('--gy', ((e.clientY - r.top) / r.height) * 100 + '%'); } }
      return;
    }
    const dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true;
    const now = performance.now(); vx = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    go(st - dx / (loop.clientWidth * .4));
  });
  loop.addEventListener('pointerup', () => { go(Math.round(target - vx * 1.2)); });
  loop.addEventListener('pointercancel', () => { go(Math.round(target)); });
  loop.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  let wheelT = 0;
  loop.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) { e.preventDefault(); const now = performance.now(); if (now - wheelT > 380) { wheelT = now; go(Math.round(target) + Math.sign(e.deltaX)); } } }, { passive: false });
  if (!env.reduced) gsap.from(cards, { yPercent: 30, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: loop, start: 'top 80%', once: true } });
  return () => cancelAnimationFrame(raf);
}

function stackScene(S) {
  const cards = [...S.querySelectorAll('.stack-card')];
  if (env.reduced) return;
  cards.forEach((c, i) => {
    const next = cards[i + 1]; if (!next) return;
    gsap.to(c, { scale: .9, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true } });
    gsap.to(c.querySelector('.veil'), { opacity: .45, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 12%', scrub: true } });
  });
}

function subScene(S) {
  const f = S.querySelector('.sub-form');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = f.querySelector('input');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value)) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); inp.setAttribute('aria-invalid', 'true'); inp.placeholder = 'Add a full email, like name@example.com'; inp.value = ''; inp.focus(); return; }
    f.innerHTML = '<p class="lead" role="status" style="padding:14px 0">You are on the list. The next Dispatch lands on Wednesday at 7 am.</p>';
  });
}
