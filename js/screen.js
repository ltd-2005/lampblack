// Print screens over photos: an ordered 1-bit dither (team portraits of work scenes) or a halftone dot screen
// (story and tale cards), drawn once from the loaded photo. Hover (or, on touch, reaching the middle of the
// screen) dissolves the screen and shows the photo itself.
import { env } from './fx.js';
const { ScrollTrigger } = window;

const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const INK = [16, 19, 23], PAPER = [227, 225, 217];

// draw the photo into a w x h canvas the way object-fit: cover would
function sample(img, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(w / iw, h / ih);
  x.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
  return x.getImageData(0, 0, w, h).data;
}
const lum = (d, i) => (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255;

function dither(img, W, H) {
  const cell = 2, w = Math.ceil(W / cell), h = Math.ceil(H / cell);
  const d = sample(img, w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), out = x.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
    const i = (y * w + X) * 4;
    const v = Math.min(1, Math.max(0, (lum(d, i) - .5) * 1.35 + .52)); // a little contrast so the dither reads
    const on = v * 64 > BAYER[(y % 8) * 8 + (X % 8)] + .5;
    const col = on ? PAPER : INK;
    out.data[i] = col[0]; out.data[i + 1] = col[1]; out.data[i + 2] = col[2]; out.data[i + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  c.className = 'scr-c pix';
  return c;
}

function halftone(img, W, H) {
  // newspaper screen: ink dots on paper on a 45° grid, dot area following the darkness of the photo
  const dpr = Math.min(devicePixelRatio || 1, 2), step = 6.5, D = Math.hypot(W, H);
  const gw = Math.ceil(W / 3), gh = Math.ceil(H / 3);
  const d = sample(img, gw, gh);
  const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  x.fillStyle = 'rgb(227,225,217)'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgb(16,19,23)';
  const ca = Math.SQRT1_2, n = Math.ceil(D / step);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    // grid point rotated 45° around the centre
    const u = i * step, v = j * step;
    const X = W / 2 + (u - v) * ca, Y = H / 2 + (u + v) * ca;
    if (X < -step || Y < -step || X > W + step || Y > H + step) continue;
    const sx = Math.min(gw - 1, Math.max(0, Math.round(X / 3))), sy = Math.min(gh - 1, Math.max(0, Math.round(Y / 3)));
    const dark = 1 - Math.min(1, Math.max(0, (lum(d, (sy * gw + sx) * 4) - .5) * 1.2 + .5));
    const r = Math.sqrt(dark) * step * .66;
    if (r < .3) continue;
    x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill();
  }
  c.className = 'scr-c';
  return c;
}

function apply(ph) {
  const img = ph.querySelector('img'), box = ph.querySelector('.ph-in');
  if (!img || !box || ph._scr) return;
  const go = () => {
    if (ph._scr || !img.naturalWidth) return;
    const W = box.offsetWidth, H = box.offsetHeight;
    if (!W || !H) return;
    ph._scr = true;
    const c = ph.dataset.screen === 'dither' ? dither(img, W, H) : halftone(img, W, H);
    box.appendChild(c);
    ph.classList.add('screened');
  };
  // draw in idle time so a screen never lands in the middle of a scroll frame
  const later = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 800 }) : setTimeout(go, 60));
  if (img.complete && img.naturalWidth) later(); else img.addEventListener('load', later, { once: true });
}

export function screens(root) {
  const list = [...root.querySelectorAll('[data-screen]')];
  if (!list.length) return () => {};
  // draw each screen when its card comes near, so start-up stays light
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); apply(e.target); } }), { rootMargin: '200% 0px' });
  list.forEach((ph) => io.observe(ph));
  // touch screens have no hover: the screen lifts while the card sits in the middle of the screen
  const sts = env.fine ? [] : list.map((ph) => ScrollTrigger.create({ trigger: ph, start: 'top 62%', end: 'bottom 38%', toggleClass: { targets: ph, className: 'lift' } }));
  return () => { io.disconnect(); sts.forEach((s) => s.kill()); };
}
