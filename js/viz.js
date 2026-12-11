// Charts, dot map and money flow. Hand-built SVG/canvas, animated with GSAP.
import { env, esc } from './fx.js';
import { MAP, PROJ } from './map-data.js';
const { gsap, ScrollTrigger } = window;
const NS = 'http://www.w3.org/2000/svg';
export const SERIES = ['#e2c84b', '#e3e1d9', '#86a9c4', '#7fa79d', '#c98b6b'];
const once = (el, start = 'top 80%') => ({ trigger: el, start, once: true });

function tipFor(host) {
  let t = host.querySelector('.tip-pop');
  if (!t) { t = document.createElement('div'); t.className = 'tip-pop'; host.appendChild(t); }
  return {
    show(x, y, html) { t.innerHTML = html; t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.opacity = 1; },
    hide() { t.style.opacity = 0; },
  };
}

// Vertical bars with value labels
export function barChart(host, data, { w = 640, h = 300, fmt = (v) => v, highlightLast = true } = {}) {
  const pad = { l: 4, r: 4, t: 30, b: 30 };
  const max = Math.max(...data.map((d) => d[1])) * 1.1;
  const bw = (w - pad.l - pad.r) / data.length;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(host.dataset.title || 'Bar chart')}">`;
  s += `<line class="base" x1="0" x2="${w}" y1="${h - pad.b}" y2="${h - pad.b}" stroke="currentColor" stroke-opacity=".35"/>`;
  data.forEach(([k, v], i) => {
    const bh = (v / max) * (h - pad.t - pad.b);
    const x = pad.l + i * bw + bw * .14, y = h - pad.b - bh;
    const last = highlightLast && i === data.length - 1;
    s += `<g class="bar${last ? ' on' : ''}" data-i="${i}"><rect x="${x}" y="${y}" width="${bw * .72}" height="${bh}" fill="${last ? SERIES[0] : 'currentColor'}" fill-opacity="${last ? 1 : .78}"/>`;
    s += `<text x="${x + bw * .36}" y="${y - 8}" text-anchor="middle" class="vl">${fmt(v)}</text><text x="${x + bw * .36}" y="${h - 10}" text-anchor="middle">${k}</text>`;
    s += `<rect x="${pad.l + i * bw}" y="0" width="${bw}" height="${h}" fill="transparent"/></g>`;
  });
  host.insertAdjacentHTML('beforeend', s + '</svg>');
  const svg = host.querySelector('svg');
  const bars = svg.querySelectorAll('.bar rect:first-child');
  const labels = svg.querySelectorAll('.vl');
  if (!env.reduced) {
    const tl = gsap.timeline({ scrollTrigger: once(host) });
    tl.from(svg.querySelector('.base'), { scaleX: 0, transformOrigin: 'left', duration: .9, ease: 'power4.inOut' })
      .from(bars, { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'expo.out', stagger: .06 }, .3)
      .from(labels, { autoAlpha: 0, y: 10, duration: .5, stagger: .06 }, .7);
  }
  const tip = tipFor(host);
  svg.querySelectorAll('.bar').forEach((g) => {
    g.addEventListener('pointerenter', () => {
      const r = g.querySelector('rect').getBoundingClientRect(), hr = host.getBoundingClientRect();
      const [k, v] = data[+g.dataset.i];
      tip.show(r.left - hr.left + r.width / 2, r.top - hr.top, `${k}: ${fmt(v)}`);
    });
    g.addEventListener('pointerleave', tip.hide);
  });
}

// Line + area with hover guide
export function lineChart(host, data, { w = 640, h = 280, unit = 'k readers' } = {}) {
  const pad = { l: 6, r: 6, t: 24, b: 30 };
  const max = Math.max(...data.map((d) => d[1])) * 1.12;
  const X = (i) => pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r);
  const Y = (v) => h - pad.b - (v / max) * (h - pad.t - pad.b);
  const pts = data.map((d, i) => [X(i), Y(d[1])]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`; }
  const area = `${d} L${pts.at(-1)[0]} ${h - pad.b} L${pts[0][0]} ${h - pad.b}Z`;
  let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(host.dataset.title || 'Line chart')}"><defs><linearGradient id="lg-${host.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SERIES[0]}" stop-opacity=".35"/><stop offset="1" stop-color="${SERIES[0]}" stop-opacity="0"/></linearGradient></defs>`;
  [.25, .5, .75].forEach((f) => (s += `<line x1="0" x2="${w}" y1="${pad.t + f * (h - pad.t - pad.b)}" y2="${pad.t + f * (h - pad.t - pad.b)}" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="3 5"/>`));
  s += `<path class="area" d="${area}" fill="url(#lg-${host.id})"/><path class="ln" d="${d}" fill="none" stroke="${SERIES[0]}" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>`;
  pts.forEach(([x, y], i) => (s += `<circle class="pt" cx="${x}" cy="${y}" r="5" fill="var(--bg)" stroke="${SERIES[0]}" stroke-width="2.5"/><text x="${x}" y="${h - 8}" text-anchor="middle">${data[i][0]}</text>`));
  s += `<line class="guide" x1="0" x2="0" y1="${pad.t}" y2="${h - pad.b}" stroke="currentColor" stroke-opacity=".5" opacity="0"/><rect class="hit" x="0" y="0" width="${w}" height="${h}" fill="transparent"/></svg>`;
  host.insertAdjacentHTML('beforeend', s);
  const svg = host.querySelector('svg');
  if (!env.reduced) {
    const tl = gsap.timeline({ scrollTrigger: once(host) });
    tl.fromTo(svg.querySelector('.ln'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: 'power3.inOut' })
      .from(svg.querySelector('.area'), { autoAlpha: 0, duration: 1 }, 1)
      .from(svg.querySelectorAll('.pt'), { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: .5, ease: 'back.out(3)', stagger: .2 }, .1);
  }
  const tip = tipFor(host), guide = svg.querySelector('.guide');
  svg.querySelector('.hit').addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * w;
    let best = 0; pts.forEach((p, i) => Math.abs(p[0] - x) < Math.abs(pts[best][0] - x) && (best = i));
    guide.setAttribute('x1', pts[best][0]); guide.setAttribute('x2', pts[best][0]); guide.setAttribute('opacity', 1);
    svg.querySelectorAll('.pt').forEach((c, i) => c.setAttribute('r', i === best ? 8 : 5));
    tip.show((pts[best][0] / w) * r.width + r.left - hr.left, (pts[best][1] / h) * r.height + r.top - hr.top, `${data[best][0]}: ${data[best][1]}${unit}`);
  });
  svg.querySelector('.hit').addEventListener('pointerleave', () => { tip.hide(); guide.setAttribute('opacity', 0); svg.querySelectorAll('.pt').forEach((c) => c.setAttribute('r', 5)); });
}

// Donut with centre readout and legend
export function donut(host, data) {
  const R = 110, C = 2 * Math.PI * R, total = data.reduce((a, d) => a + d[1], 0);
  let off = 0, s = `<svg viewBox="0 0 300 300" role="img" aria-label="${esc(host.dataset.title || 'Donut chart')}"><g transform="rotate(-90 150 150)">`;
  data.forEach(([k, v], i) => {
    const len = (v / total) * C;
    s += `<circle class="seg" data-i="${i}" cx="150" cy="150" r="${R}" fill="none" stroke="${SERIES[i]}" stroke-width="34" stroke-dasharray="${Math.max(0, len - 3)} ${C}" stroke-dashoffset="${-off}"/>`;
    off += len;
  });
  s += `</g><text class="big" x="150" y="150" text-anchor="middle">${data[0][1]}%</text><text class="cl" x="150" y="178" text-anchor="middle">${esc(data[0][0])}</text></svg>`;
  host.insertAdjacentHTML('beforeend', s + `<div class="legend">${data.map(([k, v], i) => `<span data-i="${i}"><i style="background:${SERIES[i]}"></i>${esc(k)} ${v}%</span>`).join('')}</div>`);
  const svg = host.querySelector('svg'), segs = svg.querySelectorAll('.seg');
  const big = svg.querySelector('.big'), cl = svg.querySelector('.cl');
  if (!env.reduced) {
    const tl = gsap.timeline({ scrollTrigger: once(host) });
    segs.forEach((c) => {
      const da = c.getAttribute('stroke-dasharray').split(' ')[0];
      tl.fromTo(c, { attr: { 'stroke-dasharray': `0 ${C}` } }, { attr: { 'stroke-dasharray': `${da} ${C}` }, duration: .7, ease: 'power2.inOut' }, '>-0.15');
    });
    tl.from(svg, { rotate: -40, transformOrigin: 'center', duration: 2.4, ease: 'expo.out' }, 0);
  }
  const focus = (i) => {
    segs.forEach((c, j) => gsap.to(c, { attr: { 'stroke-width': j === i ? 46 : 34 }, opacity: i == null || j === i ? 1 : .35, duration: .4 }));
    const k = i == null ? 0 : i; big.textContent = data[k][1] + '%'; cl.textContent = data[k][0];
  };
  [...segs, ...host.querySelectorAll('.legend span')].forEach((el) => {
    el.addEventListener('pointerenter', () => focus(+el.dataset.i));
    el.addEventListener('pointerleave', () => focus(null));
  });
}

// 100-square waffle
export function waffle(host, data) {
  const cells = [];
  data.forEach(([k, v], i) => { for (let n = 0; n < v; n++) cells.push(i); });
  host.insertAdjacentHTML('beforeend', `<div class="waffle" role="img" aria-label="${esc(data.map((d) => d[0] + ' ' + d[1] + '%').join(', '))}">${cells.map((i) => `<i data-i="${i}" style="background:${SERIES[i]}"></i>`).join('')}</div><div class="legend">${data.map(([k, v], i) => `<span data-i="${i}"><i style="background:${SERIES[i]}"></i>${esc(k)} ${v}%</span>`).join('')}</div>`);
  const sq = host.querySelectorAll('.waffle i');
  if (!env.reduced) gsap.from(sq, { scale: 0, rotate: 45, duration: .5, ease: 'back.out(2)', stagger: { each: .012, grid: [5, 20], from: 'start', axis: null }, scrollTrigger: once(host) });
  host.querySelectorAll('.legend span').forEach((l) => {
    l.addEventListener('pointerenter', () => sq.forEach((s) => (s.style.opacity = s.dataset.i === l.dataset.i ? 1 : .15)));
    l.addEventListener('pointerleave', () => sq.forEach((s) => (s.style.opacity = 1)));
  });
}

// ---------- Dot map ----------
export function dotMap(wrap, bureaus, { hq = 'bristol', list, onPick } = {}) {
  const canvas = wrap.querySelector('canvas');
  const svg = wrap.querySelector('svg');
  const card = wrap.querySelector('.map-card');
  const ctx = canvas.getContext('2d');
  const dots = MAP.dots, N = dots.length / 2;
  const hqB = MAP.bureaus.find((b) => b.id === hq);
  const dist = new Float32Array(N), scale = new Float32Array(N).fill(0);
  for (let i = 0; i < N; i++) dist[i] = Math.hypot(dots[i * 2] - hqB.x, dots[i * 2 + 1] - hqB.y);
  const maxD = Math.max(...dist);
  let W = 0, H = 0, dpr = 1, k = 1, prog = env.reduced ? 1 : 0, raf = 0, visible = false;
  const ptr = { x: -999, y: -999, on: false };
  const size = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, env.lowPower ? 1.25 : 2);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; k = W / MAP.w;
    kick();
  };
  const draw = () => {
    raf = 0;
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    ctx.clearRect(0, 0, MAP.w, MAP.h);
    const front = prog * maxD * 1.1;
    let moving = prog < 1;
    for (let i = 0; i < N; i++) {
      const x = dots[i * 2], y = dots[i * 2 + 1];
      const a = Math.max(0, Math.min(1, (front - dist[i]) / 60));
      if (a <= 0) continue;
      let target = 1;
      if (ptr.on) { const d = Math.hypot(x - ptr.x, y - ptr.y); if (d < 70) target = 1 + (1 - d / 70) * 1.6; }
      scale[i] += (target - scale[i]) * .18;
      if (Math.abs(target - scale[i]) > .01) moving = true;
      const r = 1.55 * scale[i] * a;
      ctx.fillStyle = scale[i] > 1.2 ? 'rgba(226,200,75,.95)' : `rgba(227,225,217,${.18 + .2 * a})`;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (moving && visible) raf = requestAnimationFrame(draw);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  // SVG overlay: arcs, pins
  svg.setAttribute('viewBox', `0 0 ${MAP.w} ${MAP.h}`);
  let s = '';
  MAP.bureaus.forEach((b) => {
    if (b.id === hq) return;
    const mx = (b.x + hqB.x) / 2, my = Math.min(b.y, hqB.y) - Math.abs(b.x - hqB.x) * .28 - 20;
    s += `<path class="arc" data-id="${b.id}" d="M${hqB.x} ${hqB.y} Q${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="#e2c84b" stroke-width="1.2" stroke-opacity=".7" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${env.reduced ? 0 : 1}"/>`;
  });
  MAP.bureaus.forEach((b) => {
    s += `<g class="pin" data-id="${b.id}" transform="translate(${b.x} ${b.y})" tabindex="0" role="button" aria-label="${esc(bureaus[b.id].city)}, ${esc(bureaus[b.id].role)}"><circle r="14" fill="transparent"/><circle class="ring" r="5" fill="none" stroke="#e2c84b" stroke-width="1.2"/><circle r="${b.id === hq ? 6 : 4}" fill="${b.id === hq ? '#e2c84b' : '#e3e1d9'}"/></g>`;
  });
  s += '<g class="travellers"></g>';
  svg.innerHTML = s;
  const arcs = [...svg.querySelectorAll('.arc')];
  const pins = svg.querySelectorAll('.pin');
  const trav = svg.querySelector('.travellers');
  const show = (id) => {
    const b = MAP.bureaus.find((x) => x.id === id), d = bureaus[id];
    if (!b || !card) return;
    card.innerHTML = `<h4>${esc(d.city)}</h4><p>${esc(d.role)}</p><dl><dt>Staff</dt><dd>${d.staff}</dd><dt>Since</dt><dd>${d.since}</dd><dt>Beat</dt><dd>${esc(d.beat)}</dd></dl>`;
    const r = wrap.getBoundingClientRect();
    card.style.left = Math.min(Math.max(130, (b.x / MAP.w) * r.width), r.width - 130) + 'px';
    card.style.top = (b.y / MAP.h) * r.height + 'px';
    gsap.to(card, { autoAlpha: 1, y: 0, duration: .35, overwrite: true });
    arcs.forEach((a) => (a.style.strokeOpacity = a.dataset.id === id ? 1 : .15));
    pins.forEach((p) => p.classList.toggle('on', p.dataset.id === id));
    list && list.querySelectorAll('button').forEach((bt) => bt.classList.toggle('on', bt.dataset.id === id));
    ptr.on = true; ptr.x = b.x; ptr.y = b.y; kick();
  };
  const hide = () => { card && gsap.to(card, { autoAlpha: 0, duration: .25 }); arcs.forEach((a) => (a.style.strokeOpacity = '')); list && list.querySelectorAll('button').forEach((bt) => bt.classList.remove('on')); ptr.on = false; kick(); };
  pins.forEach((p) => { p.addEventListener('pointerenter', () => show(p.dataset.id)); p.addEventListener('focus', () => show(p.dataset.id)); p.addEventListener('pointerleave', hide); p.addEventListener('blur', hide); });
  list && list.querySelectorAll('button').forEach((bt) => { bt.addEventListener('pointerenter', () => show(bt.dataset.id)); bt.addEventListener('focus', () => show(bt.dataset.id)); bt.addEventListener('pointerleave', hide); bt.addEventListener('blur', hide); });
  wrap.addEventListener('pointermove', (e) => {
    if (e.target.closest('.pin')) return;
    const r = canvas.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / k; ptr.y = (e.clientY - r.top) / k; ptr.on = true; kick();
  });
  wrap.addEventListener('pointerleave', () => { ptr.on = false; kick(); });
  const ro = new ResizeObserver(size); ro.observe(canvas);
  // looping dots and rings run only while the map is on screen
  const loops = [];
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); loops.forEach((t) => (visible ? t.resume() : t.pause())); }); io.observe(canvas);
  size();
  if (!env.reduced) {
    const tl = gsap.timeline({ scrollTrigger: once(wrap, 'top 75%') });
    tl.to({ p: 0 }, { p: 1, duration: 2.6, ease: 'power2.out', onUpdate() { prog = this.targets()[0].p; kick(); } })
      .fromTo(pins, { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: .6, ease: 'back.out(3)', stagger: .08 }, .6)
      .to(arcs, { strokeDashoffset: 0, duration: 1.4, ease: 'power3.inOut', stagger: .08 }, 1)
      .add(() => {
        // a dot travels each arc on a loop
        arcs.forEach((a, i) => {
          const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 2.6); c.setAttribute('fill', '#e3e1d9'); trav.appendChild(c);
          // sample the arc once; each frame only interpolates (getPointAtLength every frame was the costliest call on the page)
          const L = a.getTotalLength(), N = 96, pts = Array.from({ length: N + 1 }, (_, k) => a.getPointAtLength(L * k / N)), o = { t: 0 };
          loops.push(gsap.to(o, { t: 1, duration: 3 + (i % 4) * .7, repeat: -1, ease: 'none', delay: i * .3, paused: !visible, onUpdate: () => {
            const f = o.t * N, k = Math.min(N - 1, f | 0), u = f - k, p0 = pts[k], p1 = pts[k + 1];
            c.setAttribute('cx', (p0.x + (p1.x - p0.x) * u).toFixed(1)); c.setAttribute('cy', (p0.y + (p1.y - p0.y) * u).toFixed(1));
          } }));
        });
      });
    loops.push(gsap.to(svg.querySelectorAll('.ring'), { attr: { r: 16 }, opacity: 0, duration: 2, repeat: -1, ease: 'power1.out', paused: !visible, stagger: { each: .25, repeat: -1 } }));
  }
  return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); loops.forEach((t) => t.kill()); };
}

// Small map with real coastline, cropped to the places [lon,lat,label] (tale pages)
function eqEarth(lon, lat) {
  const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  const la = (lon * Math.PI) / 180, ph = (lat * Math.PI) / 180;
  const l = Math.asin(M * Math.sin(ph)), l2 = l * l, l6 = l2 * l2 * l2;
  const x = (la * Math.cos(l)) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2)));
  const y = l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2));
  return [PROJ.tx + PROJ.scale * x, PROJ.ty - PROJ.scale * y];
}
export function miniMap(host, places) {
  const pts = places.map((p) => eqEarth(p[0], p[1]));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const pad = Math.max(30, (x1 - x0) * .35, (y1 - y0) * .35);
  x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  // keep a wide frame
  const wantW = Math.max(x1 - x0, (y1 - y0) * 2.2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const vw = wantW, vh = wantW / 2.2;
  const vb = [cx - vw / 2, cy - vh / 2, vw, vh];
  const u = vw / 1000; // unit for strokes/text
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i]; d += ` Q${(a + c) / 2} ${Math.min(b, e) - vh * .25} ${c} ${e}`; }
  if (pts.length === 1) d += ` l0.01 0`;
  host.innerHTML = `<svg viewBox="${vb.join(' ')}" role="img" aria-label="Map of filming locations: ${esc(places.map((p) => p[2]).join(', '))}" style="aspect-ratio:2.2/1">
    <path class="land" d="${MAP.land}"/>
    <path class="route" d="${d}" style="stroke-width:${2.4 * u};stroke-dasharray:none"/>
    ${pts.map(([x, y], i) => `<g class="pin" transform="translate(${x} ${y})"><circle r="${8 * u}"/><circle r="${8 * u}" fill="none" stroke="#e2c84b" stroke-width="${1.5 * u}" class="pring"/><text x="${14 * u}" y="${(i % 2 ? 26 : -12) * u}" style="font-size:${22 * u}px">${esc(places[i][2])}</text></g>`).join('')}
    <circle class="walker" r="${6 * u}" fill="#e3e1d9"/></svg>`;
  const svg = host.querySelector('svg'), route = svg.querySelector('.route'), walker = svg.querySelector('.walker');
  const L = route.getTotalLength() || 1;
  if (env.reduced) { const p = route.getPointAtLength(L); walker.setAttribute('cx', p.x); walker.setAttribute('cy', p.y); return; }
  const tl = gsap.timeline({ scrollTrigger: { trigger: host, start: 'top 75%', end: 'bottom 35%', scrub: 1 } });
  tl.fromTo(route, { strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', onUpdate() { const p = route.getPointAtLength(L * this.progress()); walker.setAttribute('cx', p.x); walker.setAttribute('cy', p.y); } })
    .from(svg.querySelectorAll('.pin'), { scale: 0, transformOrigin: 'center', transformBox: 'fill-box', stagger: .3, ease: 'back.out(3)' }, 0);
  gsap.to(svg.querySelectorAll('.pring'), { attr: { r: 26 * u }, opacity: 0, duration: 2, repeat: -1, ease: 'power1.out', stagger: .4 });
}

// ---------- Money flow (sankey style) ----------
export function moneyFlow(host, M) {
  const W = 1000, H = 520, nodeW = 14, cols = 4, gap = 22;
  const colX = (c) => c * ((W - nodeW) / (cols - 1));
  const byCol = [0, 1, 2, 3].map((c) => M.nodes.filter((n) => n.col === c));
  const maxSum = Math.max(...byCol.map((ns) => ns.reduce((a, n) => a + n.v, 0) + gap * (ns.length - 1) / 6));
  const k = (H - gap * 3) / maxSum;
  const N = {};
  byCol.forEach((ns) => {
    const tot = ns.reduce((a, n) => a + n.v * k, 0) + gap * (ns.length - 1);
    let y = (H - tot) / 2;
    ns.forEach((n) => { N[n.id] = { ...n, x: colX(n.col), y, h: n.v * k, out: 0, in: 0 }; y += n.v * k + gap; });
  });
  let links = '', dashes = '';
  M.links.forEach(([a, b, v], i) => {
    const A = N[a], B = N[b], w = v * k;
    const y0 = A.y + A.out + w / 2, y1 = B.y + B.in + w / 2; A.out += w; B.in += w;
    const x0 = A.x + nodeW, x1 = B.x, cx = (x0 + x1) / 2;
    const d = `M${x0} ${y0} C${cx} ${y0} ${cx} ${y1} ${x1} ${y1}`;
    links += `<path class="lk" data-a="${a}" data-b="${b}" d="${d}" stroke-width="${Math.max(1.5, w)}" pathLength="1"/>`;
    dashes += `<path class="dash" d="${d}"/>`;
  });
  let nodes = '';
  Object.values(N).forEach((n) => {
    const right = n.col === 3;
    nodes += `<g class="nd" data-id="${n.id}" tabindex="0" role="button" aria-label="${esc(n.label)}, £${n.v}m"><rect x="${n.x}" y="${n.y}" width="${nodeW}" height="${Math.max(3, n.h)}"/><text x="${right ? n.x - 10 : n.x + nodeW + 10}" y="${n.y + n.h / 2 - 2}" text-anchor="${right ? 'end' : 'start'}">${esc(n.label)}</text><text class="v" x="${right ? n.x - 10 : n.x + nodeW + 10}" y="${n.y + n.h / 2 + 18}" text-anchor="${right ? 'end' : 'start'}">£${n.v}m</text></g>`;
  });
  host.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(M.title)}"><g>${links}</g><g>${dashes}</g><g>${nodes}</g></svg>`);
  const svg = host.querySelector('svg');
  const lks = [...svg.querySelectorAll('.lk')];
  if (!env.reduced) {
    const tl = gsap.timeline({ scrollTrigger: once(host, 'top 70%') });
    tl.from(svg.querySelectorAll('.nd rect'), { scaleY: 0, transformOrigin: 'center', transformBox: 'fill-box', duration: .8, ease: 'expo.out', stagger: .05 })
      .from(svg.querySelectorAll('.nd text'), { autoAlpha: 0, x: -8, duration: .5, stagger: .03 }, .3);
    [0, 1, 2].forEach((c) => {
      const these = lks.filter((l) => N[l.dataset.a].col === c);
      tl.fromTo(these, { strokeDasharray: '0 1' }, { strokeDasharray: '1 0', duration: 1, ease: 'power2.inOut', stagger: .05 }, .5 + c * .7);
    });
    tl.from(svg.querySelectorAll('.dash'), { autoAlpha: 0, duration: .6 }, 2.8);
  }
  const related = (id) => {
    const set = new Set([id]);
    // walk up and down
    let grew = true;
    const up = new Set([id]), down = new Set([id]);
    while (grew) { grew = false; M.links.forEach(([a, b]) => { if (down.has(a) && !down.has(b)) { down.add(b); grew = true; } if (up.has(b) && !up.has(a)) { up.add(a); grew = true; } }); }
    up.forEach((x) => set.add(x)); down.forEach((x) => set.add(x));
    return { set, up, down };
  };
  const focus = (id) => {
    if (!id) { lks.forEach((l) => l.classList.remove('on', 'off')); svg.querySelectorAll('.nd').forEach((n) => n.classList.remove('on')); return; }
    const { up, down } = related(id);
    lks.forEach((l) => { const on = (down.has(l.dataset.a) && down.has(l.dataset.b)) || (up.has(l.dataset.a) && up.has(l.dataset.b)); l.classList.toggle('on', on); l.classList.toggle('off', !on); });
    svg.querySelectorAll('.nd').forEach((n) => n.classList.toggle('on', up.has(n.dataset.id) || down.has(n.dataset.id)));
  };
  svg.querySelectorAll('.nd').forEach((n) => { n.addEventListener('pointerenter', () => focus(n.dataset.id)); n.addEventListener('focus', () => focus(n.dataset.id)); n.addEventListener('pointerleave', () => focus()); n.addEventListener('blur', () => focus()); });
}
