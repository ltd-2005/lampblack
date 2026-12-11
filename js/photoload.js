// Photos arrive before the scroll does.
// Every photo slot is rendered with data-srcset only, so nothing downloads until this module decides:
// 1. anything within two screens (in any direction, for the sideways galleries) starts at once,
// 2. once those are in, everything else on the page is queued nearest first, four at a time,
// 3. each photo is decoded before it fades in, so it never paints in halves.
// The 4-second loader covers step 1 for the first screen of every page.

const OVERSIZE = 1.24; // .ph-in sits 12% outside its frame on each side for parallax
const slowNet = (() => { const c = navigator.connection || {}; return !!c.saveData || /2g/.test(c.effectiveType || ''); })();
let io = null, gen = 0;

function settle(img) {
  return new Promise((res) => {
    const done = () => {
      const show = () => { img.classList.add('in'); img.closest('.ph')?.classList.add('loaded'); res(); };
      img.decode ? img.decode().then(show, show) : show();
    };
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', () => res(), { once: true }); }
  });
}

// Start one photo now, at the width its frame really needs
export function startPhoto(img) {
  if (img._p) return img._p;
  const ph = img.closest('.ph');
  let w = ph ? ph.getBoundingClientRect().width : 0;
  if (!w) w = ph?.dataset.w ? +ph.dataset.w : innerWidth * .5; // hidden frames (menu, previews) carry a width hint
  const sizes = Math.ceil(w * OVERSIZE) + 'px';
  const src = img.previousElementSibling;
  if (src && src.dataset.srcset) { src.sizes = sizes; src.srcset = src.dataset.srcset; }
  img.sizes = sizes; img.srcset = img.dataset.srcset;
  img._p = settle(img);
  return img._p;
}

const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 500 }) : setTimeout(f, 60));

// Call after every page mount
export function primePhotos() {
  const my = ++gen;
  if (io) io.disconnect();
  const all = [...document.querySelectorAll('img[data-srcset]')].filter((i) => !i._p);
  const near = [];
  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { io.unobserve(e.target); near.push(startPhoto(e.target)); }
  }), { rootMargin: '200% 200% 200% 200%' });
  all.forEach((i) => io.observe(i));
  if (slowNet) return;
  // background queue once the near photos are in (or after 2.5 s at most)
  const later = () => {
    if (my !== gen) return;
    const mid = innerHeight / 2;
    const q = all.filter((i) => !i._p).map((i) => {
      const r = i.closest('.ph').getBoundingClientRect();
      const d = r.width ? Math.abs(r.top + r.height / 2 - mid) : innerHeight * 3; // hidden ones (menu, previews) go last
      return { i, d };
    }).sort((a, b) => a.d - b.d);
    const next = () => { if (my !== gen) return; const j = q.shift(); if (j) startPhoto(j.i).then(() => setTimeout(next, 30)); };
    for (let k = 0; k < 4; k++) next();
  };
  setTimeout(() => {
    Promise.race([Promise.allSettled(near), new Promise((r) => setTimeout(r, 2500))]).then(() => idle(later));
  }, 50);
}
