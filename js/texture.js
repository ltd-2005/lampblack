// Section textures, drawn once at start-up and reused as background tiles (no repaint while scrolling).
// Each theme gets a surface from the newsroom's world:
//   paper  newsprint fibre and mottling      ink/soot  lampblack soot and speckle
//   steel  ledger ruling                     moss      woven tablecloth check
//   mark   halftone dot screen
// Tiles are seamless: anything that crosses an edge is drawn again on the opposite side.

// drawn at the screen's density, so the browser copies tiles 1:1 instead of scaling them on every repaint
const S = (window.devicePixelRatio || 1) >= 1.5 ? 2 : 1;
const T = 360;        // tile size in CSS px

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function tile(draw, seed) {
  const c = document.createElement('canvas'); c.width = c.height = T * S;
  const x = c.getContext('2d'); x.scale(S, S);
  draw(x, rng(seed));
  return c;
}
// draw fn at (px,py) and at its wrapped copies so the tile repeats without seams
const wrap = (fn, px, py, pad) => {
  for (const dx of [0, -T, T]) for (const dy of [0, -T, T]) {
    const X = px + dx, Y = py + dy;
    if (X > -pad && X < T + pad && Y > -pad && Y < T + pad) fn(X, Y);
  }
};

// Random values are drawn once per mark, outside wrap(), so every wrapped copy is identical (no seams).
const blob = (x, X, Y, rad, col) => { const g = x.createRadialGradient(X, Y, 0, X, Y, rad); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); x.fillStyle = g; x.fillRect(X - rad, Y - rad, rad * 2, rad * 2); };

const paper = (x, r) => {
  // faint mottling, like pulp that dried unevenly
  for (let i = 0; i < 46; i++) {
    const rad = 40 + r() * 80, col = r() < .5 ? `rgba(16,19,23,${(.006 + r() * .01).toFixed(4)})` : `rgba(255,253,246,${(.025 + r() * .035).toFixed(4)})`;
    wrap((X, Y) => blob(x, X, Y, rad, col), r() * T, r() * T, rad);
  }
  // fibres
  x.lineCap = 'round';
  for (let i = 0; i < 1100; i++) {
    const len = 3 + r() * 16, a = r() * Math.PI, dark = r() < .62, bend = (r() - .5) * 6;
    x.strokeStyle = dark ? `rgba(16,19,23,${.03 + r() * .05})` : `rgba(255,253,246,${.22 + r() * .28})`;
    x.lineWidth = .35 + r() * .55;
    wrap((X, Y) => { x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * len / 2 + bend, Y + Math.sin(a) * len / 2 - bend, X + Math.cos(a) * len, Y + Math.sin(a) * len); x.stroke(); }, r() * T, r() * T, 20);
  }
  // a few ink flecks
  for (let i = 0; i < 60; i++) {
    const al = .12 + r() * .18, rad = .3 + r() * .8;
    wrap((X, Y) => { x.fillStyle = `rgba(16,19,23,${al})`; x.beginPath(); x.arc(X, Y, rad, 0, 7); x.fill(); }, r() * T, r() * T, 3);
  }
};

const soot = (x, r) => {
  for (let i = 0; i < 46; i++) { const rad = 40 + r() * 110, col = `rgba(0,0,0,${(.08 + r() * .1).toFixed(3)})`; wrap((X, Y) => blob(x, X, Y, rad, col), r() * T, r() * T, rad); }
  for (let i = 0; i < 26; i++) { const rad = 30 + r() * 80, col = `rgba(227,225,217,${(.01 + r() * .018).toFixed(4)})`; wrap((X, Y) => blob(x, X, Y, rad, col), r() * T, r() * T, rad); }
  for (let i = 0; i < 1500; i++) { const al = .025 + r() * .07, w = .5 + r() * 1.1, h = .5 + r() * 1.1; wrap((X, Y) => { x.fillStyle = `rgba(227,225,217,${al})`; x.fillRect(X, Y, w, h); }, r() * T, r() * T, 2); }
  // a few long soot streaks, like a smudged thumb
  x.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = -.4 + r() * .3, len = 40 + r() * 90; x.strokeStyle = `rgba(0,0,0,${.1 + r() * .1})`; x.lineWidth = 3 + r() * 7; wrap((X, Y) => { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * len, Y + Math.sin(a) * len); x.stroke(); }, r() * T, r() * T, 140); }
};

const ledger = (x, r) => {
  soot(x, r);
  x.fillStyle = 'rgba(227,225,217,.055)';
  for (let y = 0; y < T; y += 24) x.fillRect(0, y, T, .7);
  x.fillStyle = 'rgba(226,200,75,.07)';
  x.fillRect(44, 0, .8, T); x.fillRect(48, 0, .8, T);
  x.fillStyle = 'rgba(227,225,217,.04)';
  x.fillRect(250, 0, .7, T);
};

const cloth = (x, r) => {
  const B = 30; // check width; 360 / 30 = 12, so the pattern tiles exactly
  for (let i = 0; i < T / B; i++) {
    if (i % 2) continue;
    x.fillStyle = 'rgba(227,225,217,.035)'; x.fillRect(i * B, 0, B, T); x.fillRect(0, i * B, T, B);
  }
  // woven threads
  x.lineWidth = .5;
  for (let y = 0; y < T; y += 3) { x.strokeStyle = `rgba(227,225,217,${.012 + r() * .022})`; x.beginPath(); x.moveTo(0, y + .5); x.lineTo(T, y + .5); x.stroke(); }
  for (let X = 0; X < T; X += 3) { x.strokeStyle = `rgba(0,0,0,${.03 + r() * .04})`; x.beginPath(); x.moveTo(X + .5, 0); x.lineTo(X + .5, T); x.stroke(); }
  for (let i = 0; i < 500; i++) { const al = .05 + r() * .08, w = 1 + r() * 2; wrap((X, Y) => { x.fillStyle = `rgba(0,0,0,${al})`; x.fillRect(X, Y, w, .6); }, r() * T, r() * T, 4); }
};

const dots = (x, r) => {
  // 45° halftone screen whose dot size swells and shrinks in soft patches (seamless sine field)
  const step = 10, f = (X, Y) => .5 + .25 * Math.sin(X / T * Math.PI * 2 * 2 + 1.3) * Math.cos(Y / T * Math.PI * 2) + .25 * Math.sin((X + Y) / T * Math.PI * 2 * 3);
  x.fillStyle = 'rgba(16,19,23,.085)';
  for (let j = -1; j <= T / step + 1; j++) for (let i = -1; i <= T / step + 1; i++) {
    const X = i * step + (j % 2 ? step / 2 : 0), Y = j * step;
    const rad = Math.max(0, f(X, Y)) * step * .42;
    if (rad < .3) continue;
    x.beginPath(); x.arc(X, Y, rad, 0, 7); x.fill();
  }
  for (let i = 0; i < 300; i++) { const al = .04 + r() * .06; wrap((X, Y) => { x.fillStyle = `rgba(16,19,23,${al})`; x.fillRect(X, Y, 1, 1); }, r() * T, r() * T, 2); }
};

const toURL = (c) => new Promise((res) => {
  if (c.toBlob) c.toBlob((b) => res(b ? URL.createObjectURL(b) : c.toDataURL()), 'image/webp', .92);
  else res(c.toDataURL());
});

export async function bakeTextures() {
  const root = document.documentElement.style;
  const jobs = [['paper', paper, 11], ['ink', soot, 23], ['steel', ledger, 37], ['moss', cloth, 41], ['mark', dots, 53]];
  for (const [name, fn, seed] of jobs) {
    const url = await toURL(tile(fn, seed));
    root.setProperty(`--tx-${name}`, `url(${url})`);
    await new Promise((r) => setTimeout(r, 0)); // let the loader breathe between tiles
  }
}
