import { STORIES } from '../data.js';
import { env, ph, btn, esc, fmtDate, standard, odometer, ARROW, mq } from '../fx.js';
import { barChart } from '../viz.js';
import { footer, mountFooter, pageHero, mountZigs, holdLink, holdRing } from './common.js';
import { P } from '../photos.js';
const { gsap, ScrollTrigger, Flip, Draggable } = window;

const BEATS = ['All', ...new Set(STORIES.map((s) => s.beat))];

export function storiesIndex() {
  const html = `
${pageHero({ title: 'Stories', lead: 'Every investigation we have published, with the documents and data behind each one. Newest first.', meta: [['Published', '63'], ['Since', '2009'], ['Average', '7 months']], name: 'Stories' })}
<section class="sec t-paper" data-name="Archive" data-ghost="63 stories">
  <div class="wrap">
    <div class="filters">
      <div class="chips" role="group" aria-label="Filter by beat">${BEATS.map((b, i) => `<button class="chip" aria-pressed="${i === 0}" data-beat="${b}">${b}</button>`).join('')}</div>
      <div class="chips" role="group" aria-label="Layout"><button class="chip" aria-pressed="true" data-view="grid">Grid</button><button class="chip" aria-pressed="false" data-view="list">List</button></div>
    </div>
    <div class="cards">
      ${STORIES.map((s) => `<a class="card" href="#/stories/${s.slug}" data-beat="${s.beat}" data-cursor="Read">
        <div class="ph-wrap" data-r="shard">${ph(s.ph, '3/2', '', 'data-screen="halftone"')}<span class="card-shard"></span></div>
        <h3 class="h-s">${esc(s.title)}</h3>
        <div class="card-meta label"><span>${esc(s.beat)}</span><span>${fmtDate(s.date)}</span><span>${s.read}</span></div><p>${esc(s.dek)}</p></a>`).join('')}
    </div>
  </div>
  <div class="mq-gap">${mq(STORIES.flatMap((s) => [s.title, s.ph[3]]), { rev: true, label: 'Investigations: ' + STORIES.map((s) => s.title).join(', ') })}</div>
</section>
${footer()}`;
  return {
    title: 'Stories', label: 'Stories', html, description: 'Every Lampblack investigation, with the documents and data behind it.',
    mount(root) {
      mountZigs(root);
      const grid = root.querySelector('.cards'), cards = [...grid.children];
      root.querySelectorAll('[data-beat]').forEach((b) => b.tagName === 'BUTTON' && b.addEventListener('click', () => {
        root.querySelectorAll('button[data-beat]').forEach((x) => x.setAttribute('aria-pressed', x === b));
        const state = Flip.getState(cards);
        cards.forEach((c) => (c.style.display = b.dataset.beat === 'All' || c.dataset.beat === b.dataset.beat ? '' : 'none'));
        Flip.from(state, { duration: env.reduced ? 0 : .9, ease: 'expo.inOut', scale: true, absolute: true, onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: .8 }, { autoAlpha: 1, scale: 1, duration: .6 }), onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: .8, duration: .4 }), onComplete: () => ScrollTrigger.refresh() });
      }));
      root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-pressed', x === b));
        const state = Flip.getState([...cards, ...grid.querySelectorAll('.ph-wrap, h3')]);
        grid.classList.toggle('as-list', b.dataset.view === 'list');
        Flip.from(state, { duration: env.reduced ? 0 : 1, ease: 'expo.inOut', nested: true, onComplete: () => ScrollTrigger.refresh() });
      }));
      standard(root);
      return mountFooter(root);
    },
    intro: (root) => playIntroAll(root),
  };
}

export function story({ slug }) {
  const i = STORIES.findIndex((s) => s.slug === slug);
  const s = STORIES[i];
  if (!s) return null;
  const next = STORIES[(i + 1) % STORIES.length];
  const html = `
<section class="page-hero art-hero sec t-ink" data-name="${esc(s.title)}">
  ${ph(s.ph, 'auto', '', 'data-par="12" data-depth="-18"')}<div class="scr"></div>
  <nav class="crumb label" aria-label="Breadcrumb" style="z-index:3"><a href="#/">Lampblack</a><span>/</span><a href="#/stories">Stories</a><span>/</span><span>${esc(s.beat)}</span></nav>
  <div class="wrap">
    <h1 class="h-xl" data-split="chars" data-intro data-depth="14">${esc(s.title)}</h1>
    <div class="ph-row"><p class="lead" data-split data-intro data-delay=".3">${esc(s.dek)}</p>
      <div class="meta"><div><span class="label">Published</span><b>${fmtDate(s.date)}</b></div><div><span class="label">Reading</span><b>${s.read}</b></div><div><span class="label">Reporting</span><b>${s.team.join(' & ')}</b></div></div></div>
  </div>
</section>

<section class="sec t-paper" data-name="The story" data-ghost="${esc(s.beat)}">
  <div class="wrap art-body">
    <aside class="art-aside">
      <div><div class="num" data-odo="${s.stat.value}" data-dec="${String(s.stat.value).includes('.') ? 1 : 0}" data-unit="${s.stat.unit}"></div><span class="label mute">${esc(s.stat.label)}</span></div>
      <div class="hr"></div>
      <div class="label mute">Documents</div>
      <a class="link" href="#/stories/${s.slug}">Download the source pack (PDF, 14 MB)</a>
      <a class="link" href="#/stories/${s.slug}">Read the data notes</a>
    </aside>
    <div class="art-text">
      ${s.body.map((p, k) => `<p data-r="up">${esc(p)}</p>`).join('')}
    </div>
  </div>
</section>

<section class="sec t-ink" data-name="Quote">
  <div class="wrap"><blockquote class="quote" data-split data-redact>“${esc(s.quote[0])}”</blockquote><p class="quote-by label" data-r="up">${esc(s.quote[1])}</p></div>
</section>

<section class="sec t-steel" data-name="The numbers">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-m" data-split data-redact>The <em>numbers</em></h2><p class="body" data-r="up">Figures from our own analysis. {{The full dataset is in the source pack.}}</p></div>
    <div class="chart" id="st-chart" data-title="${esc(s.chart.title)}" data-r="fade"><h3>${esc(s.chart.title)}</h3></div>
  </div>
</section>

<section class="sec t-paper" data-name="Evidence">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>The <em>evidence</em> board</h2><p class="body" data-r="up">Drag the board to look around. Every item here is in the source pack.</p></div></div>
  <div class="evidence" data-cursor="Drag" aria-label="Evidence board, draggable">
    <div class="ev-board">
      ${[[34, 'Interview transcript, highlighted'], [31, 'Harbour Board file room'], [27, 'Dredger off Avonmouth, March 2024'], [38, 'Case files on a kitchen table'], [13, 'Board minutes in storage'], [14, 'Negatives from the dock photographer'], [35, 'Contract values, sorted'], [5, 'Proofs before the legal read']].map(([n, cap], k) => `<figure class="ev-item" style="left:${8 + (k % 4) * 23 + (k > 3 ? 6 : 0)}%;top:${10 + Math.floor(k / 4) * 42 + (k % 2) * 8}%;rotate:${(k % 3 - 1) * 3}deg">${ph(P(n), '4/5')}<figcaption>Exhibit ${String.fromCharCode(65 + k)}: ${cap}</figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="sec t-ink" data-name="Timeline">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-m" data-split data-redact>How it <em>unfolded</em></h2></div>
    <ol class="tline"><span class="tl-fill"></span>${s.timeline.map(([d, t]) => `<li data-r="up" data-stagger><b>${d}</b><span class="mute">${esc(t)}</span></li>`).join('')}</ol>
  </div>
  <div class="mq-gap">${mq(STORIES.filter((o) => o !== s).flatMap((o) => [o.title, o.ph[3]]), { label: 'More investigations' })}</div>
</section>

<a class="next" href="#/stories/${next.slug}" aria-label="Next story: ${esc(next.title)}. Press and hold, or press Enter." data-cursor="Hold">
  ${ph(next.ph, 'auto', '', 'data-par="10"')}<div class="scr"></div>
  <div class="wrap"><span class="h-l">${esc(next.title)}</span><span style="display:flex;align-items:center;gap:16px">${holdRing}<span class="label">Hold for the next story</span></span></div>
</a>
${footer()}`;
  return {
    title: s.title, label: s.title, html, description: s.dek,
    mount(root) {
      root.querySelectorAll('[data-odo]').forEach((el) => odometer(el, +el.dataset.odo, { dec: +el.dataset.dec, suffix: el.dataset.unit && el.dataset.unit !== '£m' ? el.dataset.unit : '', prefix: el.dataset.unit === '£m' ? '£' : '' }));
      const unit = s.stat.unit === '£m' ? '£m' : '';
      barChart(root.querySelector('#st-chart'), s.chart.data, { w: 1000, h: 340, fmt: (v) => (unit === '£m' ? '£' + v + 'm' : v) });
      root.querySelectorAll('.mark-hl').forEach((m) => ScrollTrigger.create({ trigger: m, start: 'top 75%', once: true, onEnter: () => m.classList.add('on') }));
      const board = root.querySelector('.ev-board'), ev = root.querySelector('.evidence');
      Draggable.create(board, { type: 'x,y', bounds: ev, inertia: true, edgeResistance: .85, onPress() { ev.style.cursor = 'grabbing'; }, onRelease() { ev.style.cursor = ''; } });
      if (!env.reduced) {
        gsap.from(root.querySelectorAll('.ev-item'), { scale: .4, autoAlpha: 0, rotate: () => gsap.utils.random(-20, 20), duration: 1, ease: 'back.out(1.4)', stagger: { each: .07, from: 'center' }, scrollTrigger: { trigger: ev, start: 'top 75%', once: true } });
        gsap.to(root.querySelector('.tl-fill'), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: root.querySelector('.tline'), start: 'top 80%', end: 'bottom 50%', scrub: true } });
      }
      holdLink(root.querySelector('.next'));
      standard(root);
      return mountFooter(root);
    },
    intro: (root) => playIntroAll(root),
  };
}

export function playIntroAll(root) {
  root.querySelectorAll('.page-hero [data-intro]').forEach((el) => el._intro && el._intro.play());
  if (!env.reduced) {
    const z = root.querySelector('.page-zig'); if (z) gsap.from(z, { autoAlpha: 0, duration: 1.5 });
    const hp = root.querySelector('.page-hero > .ph'); if (hp) gsap.from(hp.querySelector('.ph-in'), { scale: 1.3, duration: 2, ease: 'expo.out' });
  }
}
