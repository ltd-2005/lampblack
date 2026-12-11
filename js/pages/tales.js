import { TALES } from '../data.js';
import { env, ph, btn, esc, standard, PLAY, mq } from '../fx.js';
import { miniMap } from '../viz.js';
import { footer, mountFooter, pageHero, mountZigs, holdLink, holdRing } from './common.js';
import { playIntroAll } from './stories.js';
const { gsap, ScrollTrigger } = window;

export function talesIndex() {
  const cols = [TALES.filter((_, i) => i % 2 === 0), TALES.filter((_, i) => i % 2 === 1)];
  const card = (t) => `<a class="tale-card" href="#/tales/${t.slug}" data-cursor="Watch"><div data-r="diag" data-par="8">${ph(t.ph, '4/5', '', 'data-screen="halftone"')}</div><h3 class="h-m">${esc(t.title)}</h3><span class="label mute" style="display:block;margin-bottom:12px">${t.year} · ${esc(t.format)}</span><p class="body">${esc(t.dek)}</p></a>`;
  const html = `
${pageHero({ title: 'Tales', lead: 'Documentaries, series and podcasts. The stories that needed more room than an article.', meta: [['Films', '9'], ['Series', '4'], ['Podcasts', '6']], name: 'Tales', theme: 't-moss' })}
<section class="sec t-ink" data-name="Catalogue" data-ghost="Rolling">
  <div class="wrap masonry">
    <div class="col" data-speed=".06">${cols[0].map(card).join('')}</div>
    <div class="col" data-speed="-.04">${cols[1].map(card).join('')}</div>
  </div>
  <div class="mq-gap">${mq(['Documentaries', 19, 'Series', 21, 'Podcasts', 17, 'Short films', 39, 'Live screenings', 9], {})}</div>
</section>
${footer()}`;
  return { title: 'Tales', label: 'Tales', html, description: 'Lampblack documentaries, series and podcasts.', mount(root) { mountZigs(root); standard(root); return mountFooter(root); }, intro: playIntroAll };
}

export function tale({ slug }) {
  const i = TALES.findIndex((t) => t.slug === slug), t = TALES[i];
  if (!t) return null;
  const next = TALES[(i + 1) % TALES.length];
  const html = `
<section class="feature sec t-ink" data-name="${esc(t.title)}" style="height:100svh">
  ${ph(t.ph, 'auto', '', 'data-par="10" data-depth="-20"')}<div class="feature-scrim"></div>
  <nav class="crumb label" aria-label="Breadcrumb" style="z-index:3"><a href="#/">Lampblack</a><span>/</span><a href="#/tales">Tales</a></nav>
  <h1 class="feature-vert" data-depth="16" style="font-size:min(21vh, ${(84 / (t.title.length * .5)).toFixed(1)}vh)">${t.title.split(' ').map((w) => `<span>${esc(w)}</span>`).join('')}</h1>
  <div class="feature-body">
    <p class="lead" data-split data-intro>${esc(t.dek)}</p>
    <div class="feature-meta"><div><span class="label">Format</span><b>${esc(t.format)}</b></div><div><span class="label">Runtime</span><b>${esc(t.runtime)}</b></div><div><span class="label">Year</span><b>${t.year}</b></div></div>
  </div>
  <button class="play" data-cursor="Play" aria-label="Play trailer"><span class="play-ring"></span><span class="play-in">${PLAY}<span>Trailer</span></span></button>
</section>

<section class="sec t-paper" data-name="Episodes" data-ghost="Chapters">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-l" data-split data-redact>Inside the <em>${t.episodes.length > 3 ? 'series' : 'film'}</em></h2><p class="body" data-r="up">${esc(t.format)}. Select a chapter to read what happens.</p></div>
    <ul class="eps">${t.episodes.map(([n, d], k) => `<li class="ep${k === 0 ? ' open' : ''}" data-r="up" data-stagger><button aria-expanded="${k === 0}"><span class="num">${String(k + 1).padStart(2, '0')}</span><span class="h-s">${esc(n)}</span><span class="pm" aria-hidden="true"></span></button><div class="ep-body" style="${k === 0 ? 'height:auto' : ''}"><p>${esc(d)}</p></div></li>`).join('')}</ul>
  </div>
</section>

<section class="sec t-ink strip" data-name="Stills">
  <div class="wrap"><div class="sec-head"><h2 class="h-l" data-split data-redact>Frames from <em>the edit</em></h2></div></div>
  <div class="strip-track">${t.stills.map((s) => `<figure>${ph(s, '16/9')}</figure>`).join('')}</div>
  <div class="mq-gap">${mq(t.places.flatMap((p, k) => [p[2], t.stills[k % t.stills.length][3]]).concat(t.credits.map((c) => c[1])), { rev: true, label: 'Places and people in ' + t.title })}</div>
</section>

<section class="sec t-steel" data-name="Locations">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-m" data-split data-redact>Where we <em>filmed</em></h2><p class="body" data-r="up">${t.places.map((p) => p[2]).join(', ')}.</p></div>
    <div class="mini-map" data-r="fade"></div>
  </div>
</section>

<section class="sec t-paper" data-name="Credits">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>Made by</h2></div>
  <div class="credits">${t.credits.map(([r, n]) => `<div data-r="up" data-stagger><span class="label mute">${r}</span><b>${n}</b></div>`).join('')}</div></div>
</section>

<a class="next" href="#/tales/${next.slug}" aria-label="Next tale: ${esc(next.title)}. Press and hold, or press Enter." data-cursor="Hold">
  ${ph(next.ph, 'auto', '', 'data-par="10"')}<div class="scr"></div>
  <div class="wrap"><span class="h-l">${esc(next.title)}</span><span style="display:flex;align-items:center;gap:16px">${holdRing}<span class="label">Hold for the next tale</span></span></div>
</a>
${footer()}`;
  return {
    title: t.title, label: t.title, html, description: t.dek,
    mount(root) {
      root.querySelectorAll('.ep button').forEach((b) => b.addEventListener('click', () => {
        const li = b.parentElement, body = li.querySelector('.ep-body'), open = !li.classList.contains('open');
        li.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
        gsap.to(body, { height: open ? 'auto' : 0, duration: env.reduced ? 0 : .6, ease: 'expo.inOut', onComplete: () => ScrollTrigger.refresh() });
      }));
      const track = root.querySelector('.strip-track');
      if (!env.reduced) gsap.fromTo(track, { x: 0 }, { x: () => -(track.scrollWidth - innerWidth * .8), ease: 'none', scrollTrigger: { trigger: root.querySelector('.strip'), start: 'top 70%', end: 'bottom 10%', scrub: .8, invalidateOnRefresh: true } });
      else { track.style.overflowX = 'auto'; }
      miniMap(root.querySelector('.mini-map'), t.places);
      holdLink(root.querySelector('.next'));
      if (!env.reduced) {
        gsap.from(root.querySelectorAll('.feature-vert span'), { xPercent: 100, autoAlpha: 0, duration: 1.3, ease: 'expo.out', stagger: .15, delay: .3 });
      }
      standard(root);
      return mountFooter(root);
    },
    intro(root) { root.querySelectorAll('[data-intro]').forEach((el) => el._intro && el._intro.play()); },
  };
}
