import { SERVICES, STORIES } from '../data.js';
import { env, ph, btn, button, esc, standard, CHECK, ARROW, mq } from '../fx.js';
import { footer, mountFooter, pageHero, mountZigs, floatPreview, formHandler, arrowSq } from './common.js';
import { playIntroAll } from './stories.js';
const { gsap, ScrollTrigger } = window;

export function servicesIndex() {
  const html = `
${pageHero({ title: 'Services', lead: 'The skills behind our investigations, available to broadcasters, publishers, universities and campaigners. Everything we earn here pays for reporting.', meta: [['Clients', '140+'], ['Share of income', '14%']], name: 'Services', theme: 't-steel' })}
<section class="sec t-paper" data-name="What we offer" data-ghost="Skills">
  <div class="wrap">
    <ul class="svc-list">${SERVICES.map((s, i) => `<li data-r="up" data-stagger><a href="#/services/${s.slug}" data-pi="${i}"><span class="num" style="font-size:30px">${String(i + 1).padStart(2, '0')}</span><span class="h-m">${esc(s.title)}</span><span class="mute">${esc(s.short)}</span>${arrowSq}</a></li>`).join('')}</ul>
  </div>
</section>
<section class="sec t-ink" data-name="Start">
  <div class="wrap sec-head" style="margin:0"><h2 class="h-l" data-split data-redact>Not sure <em>which</em>?</h2><div class="body" data-r="up"><p>Tell us what you are trying to find out. We will reply within two working days with {{a plan and a price}}.</p>${btn('#/contact', 'Start an enquiry')}</div></div>
  <div class="mq-gap">${mq(SERVICES.flatMap((s) => [s.title.replace('Training: ', ''), s.ph[3]]), { label: 'Our services' })}</div>
</section>
${footer()}`;
  return { title: 'Services', label: 'Services', html, description: 'Documentary production, verification, data, archive licensing and training from Lampblack.', mount(root) { mountZigs(root); const c = floatPreview(root.querySelector('.svc-list'), SERVICES.map((s) => ph(s.ph, 'auto'))); standard(root); const f = mountFooter(root); return () => { c && c(); f && f(); }; }, intro: playIntroAll };
}

export function service({ slug }) {
  const i = SERVICES.findIndex((s) => s.slug === slug), s = SERVICES[i];
  if (!s) return null;
  const others = SERVICES.filter((x) => x !== s);
  const html = `
${pageHero({ title: esc(s.title), lead: esc(s.short), meta: [['From', esc(s.tiers[0][2].replace('from ', ''))], ['Reply in', '2 days']], crumb: ['Services', '#/services'], name: s.title, theme: 't-ink' })}
<section class="sec t-paper" data-name="Included">
  <div class="wrap">
    <div class="sec-head"><h2 class="h-m" data-split data-redact>What you <em>get</em></h2><div class="body" data-r="clipUp" data-par="8">${ph(s.ph, '16/10')}</div></div>
    <ul class="includes">${s.includes.map((x) => `<li data-r="up" data-stagger>${CHECK}<span>${esc(x)}</span></li>`).join('')}</ul>
  </div>
</section>
<section class="sec t-moss" data-name="Process">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>How it <em>runs</em></h2></div>
  <ol class="psteps" style="padding:0">${s.steps.map((x) => `<li data-r="up" data-stagger><span>${esc(x)}</span></li>`).join('')}</ol></div>
</section>
<section class="sec t-paper" data-name="Prices" data-ghost="Rates">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>Prices</h2><p class="body" data-r="up">Prices exclude VAT. {{Charities and student projects get 30% off.}}</p></div>
  <table class="tiers"><tbody>${s.tiers.map(([a, b, c]) => `<tr data-r="up" data-stagger><th scope="row">${a}</th><td class="mute">${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div>
</section>
<section class="sec t-ink" data-name="Questions">
  <div class="wrap"><div class="sec-head"><h2 class="h-m" data-split data-redact>Questions</h2></div>
  <ul class="eps">${s.faq.map(([q, a], k) => `<li class="ep" data-r="up" data-stagger><button aria-expanded="false"><span class="num">Q${k + 1}</span><span class="h-s">${esc(q)}</span><span class="pm" aria-hidden="true"></span></button><div class="ep-body"><p>${esc(a)}</p></div></li>`).join('')}</ul></div>
</section>
<section class="sec t-mark" data-name="Enquire">
  <div class="wrap tip-grid">
    <div class="tip-left"><h2 class="h-l" data-split data-redact>Start an<br>enquiry</h2><p class="lead" style="margin-top:24px" data-r="up">About ${esc(s.title.toLowerCase())}. We reply within two working days.</p></div>
    <form class="tip-form cform" novalidate data-r="up" style="display:grid;gap:20px">
      <div class="field"><label for="e-name">Your name</label><input id="e-name" placeholder="Full name" required autocomplete="name" aria-describedby="e-name-err"><span class="err" id="e-name-err"></span></div>
      <div class="field"><label for="e-mail">Email</label><input id="e-mail" type="email" placeholder="you@example.com" required autocomplete="email" aria-describedby="e-mail-err"><span class="err" id="e-mail-err"></span></div>
      <div class="field"><label for="e-msg">What do you need?</label><textarea id="e-msg" placeholder="A few lines on the story or the help you want" required minlength="20" aria-describedby="e-msg-err"></textarea><span class="err" id="e-msg-err"></span></div>
      <div class="form-actions">${button('Send enquiry', '', 'type="submit"')}</div>
      <div class="form-done" role="status"><h3 class="h-m">Enquiry sent</h3><p class="lead">Thank you. Someone from the ${esc(s.title.toLowerCase())} team will reply within two working days.</p></div>
    </form>
  </div>
</section>
<section class="sec t-paper" data-name="More services">
  <div class="wrap"><ul class="svc-list">${others.map((o, k) => `<li><a href="#/services/${o.slug}" data-pi="${k}"><span class="num" style="font-size:30px">${String(SERVICES.indexOf(o) + 1).padStart(2, '0')}</span><span class="h-m">${esc(o.title)}</span><span class="mute">${esc(o.short)}</span>${arrowSq}</a></li>`).join('')}</ul></div>
  <div class="mq-gap">${mq(s.steps.flatMap((st, k) => [st, [19, 34, 35, 13, 4, 3][k % 6]]), { rev: true, label: 'How it works: ' + s.steps.join(', ') })}</div>
</section>
${footer()}`;
  return {
    title: s.title, label: s.title, html, description: s.short,
    mount(root) {
      mountZigs(root);
      faq(root);
      formHandler(root.querySelector('.cform'));
      const c = floatPreview(root.querySelectorAll('.svc-list')[0], others.map((o) => ph(o.ph, 'auto')));
      if (!env.reduced) gsap.from(root.querySelectorAll('.psteps li'), { '--x': 0, borderTopColor: 'transparent', duration: 1, stagger: .15, scrollTrigger: { trigger: root.querySelector('.psteps'), start: 'top 80%', once: true } });
      standard(root);
      const f = mountFooter(root);
      return () => { c && c(); f && f(); };
    },
    intro: playIntroAll,
  };
}

export function faq(root) {
  root.querySelectorAll('.ep button').forEach((b) => b.addEventListener('click', () => {
    const li = b.parentElement, body = li.querySelector('.ep-body'), open = !li.classList.contains('open');
    li.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    gsap.to(body, { height: open ? 'auto' : 0, duration: env.reduced ? 0 : .6, ease: 'expo.inOut', onComplete: () => ScrollTrigger.refresh() });
  }));
}
