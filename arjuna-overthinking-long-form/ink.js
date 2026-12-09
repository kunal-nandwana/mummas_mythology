'use strict';
/* Ink and Gold engine. Every frame is a pure function of t (seconds).
   Shared helpers: paper, brush ribbons, shapes, text, scribbles, gold line, scene runner. */
const W = 1920, H = 1080;
const cv = document.getElementById('c');
let g = cv.getContext('2d');
const gMain = g;

const PAL = {
  ink: '#17130f', paperTxt: '#f0e4c8', gold: '#e0a93a', goldHi: '#ffd16a', bronze: '#8d6a2a',
  skinA: '#33231a', skinK: '#1f2c58', skinM: '#4a3426', skinF: '#3d2b20',
  cloth: '#efe4cc', clothShade: '#d9c9a4', ochre: '#c99a35', verm: '#a02e1d', teal: '#1f6f6a', indigo: '#2a3566',
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  io: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2,
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x,
  smooth: x => x * x * (3 - 2 * x),
};
const hn = (s, i) => { const v = Math.sin(s * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
const vn = (s, i) => { const k = Math.floor(i / 6), f = E.smooth(i / 6 - k); return lerp(hn(s, k), hn(s, k + 1), f) * 2 - 1; };
const wob = (t, s, f = 1) => Math.sin(t * f * 1.7 + s * 3.1) * .6 + Math.sin(t * f * 2.9 + s * 1.3) * .4;
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function K(t, k) { // keyed values with ease; k = [[t, v...], ...]
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const u = E.io(seg(t, k[i - 1][0], k[i][0])); return k[i].slice(1).map((v, j) => lerp(k[i - 1][j + 1], v, u)); }
  return k[k.length - 1].slice(1);
}

/* ---------- paper ---------- */
const paper = document.createElement('canvas'); paper.width = W; paper.height = H;
(function () {
  const p = paper.getContext('2d'), R = rng(7);
  p.fillStyle = '#eadfc3'; p.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    const x = R() * W, y = R() * H, r = 150 + R() * 350, a = .05 + R() * .06;
    const gr = p.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(150,115,60,${a})`); gr.addColorStop(1, 'rgba(150,115,60,0)');
    p.fillStyle = gr; p.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 14000; i++) { p.fillStyle = `rgba(${R() < .5 ? '90,70,40' : '255,250,235'},${R() * .08})`; p.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
  for (let i = 0; i < 900; i++) {
    const x = R() * W, y = R() * H, l = 8 + R() * 30, a = R() * 6.28;
    p.strokeStyle = `rgba(120,95,55,${.04 + R() * .06})`; p.lineWidth = .6; p.beginPath(); p.moveTo(x, y); p.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); p.stroke();
  }
  const v = p.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.0);
  v.addColorStop(0, 'rgba(120,80,30,0)'); v.addColorStop(1, 'rgba(120,80,30,.35)'); p.fillStyle = v; p.fillRect(0, 0, W, H);
})();

/* ---------- brush ribbon ---------- */
function cr(pts, n = 8) {
  if (pts.length < 3) { if (pts.length === 2) { const o = []; for (let k = 0; k <= n; k++) o.push([lerp(pts[0][0], pts[1][0], k / n), lerp(pts[0][1], pts[1][1], k / n)]); return o; } return pts.slice(); }
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]); return out;
}
// d = dense polyline. o: w, p (draw progress), color, alpha, seed, taper, dry, glow, glowColor, wfn(u)->full width, bris (bristles)
function brush(d, o) {
  const { w = 10, p = 1, color = PAL.ink, alpha = 1, seed = 1, taper = .2, dry = .5, glow = 0, glowColor, wfn } = o;
  const N = d.length; if (p <= 0 || N < 2) return;
  const last = Math.max(1, Math.floor((N - 1) * p)), Lf = [], Rt = [], nrm = [], wds = [];
  for (let i = 0; i <= last; i++) {
    const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const u = i / (N - 1);
    let wd;
    if (wfn) wd = .5 * wfn(u);
    else { const pr = Math.min(1, u / taper, (1 - u) / taper); wd = .5 * w * (.3 + .7 * E.smooth(clamp(pr))) * (1 + .1 * vn(seed, i)); }
    Lf.push([d[i][0] + nx * wd, d[i][1] + ny * wd]); Rt.push([d[i][0] - nx * wd, d[i][1] - ny * wd]); nrm.push([nx, ny]); wds.push(wd);
  }
  g.save(); g.fillStyle = color; g.globalAlpha = alpha;
  if (glow) { g.shadowColor = glowColor || color; g.shadowBlur = glow; }
  g.beginPath(); g.moveTo(Lf[0][0], Lf[0][1]);
  for (let i = 1; i <= last; i++) g.lineTo(Lf[i][0], Lf[i][1]);
  for (let i = last; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
  g.closePath(); g.fill();
  g.beginPath(); g.arc(d[last][0], d[last][1], wds[last], 0, 7); g.arc(d[0][0], d[0][1], wds[0], 0, 7); g.fill();
  g.shadowBlur = 0;
  const nb = (o.bris === false || w < 8) ? 0 : Math.round(3 * dry + 1);
  g.strokeStyle = color; g.lineCap = 'round';
  for (let k = 0; k < nb; k++) {
    const off = (hn(seed + k, 99) - .5) * w * .8;
    g.globalAlpha = alpha * (.25 + .3 * hn(seed + k, 98)); g.lineWidth = Math.max(.8, w * .06 * (.5 + hn(seed + k, 97)));
    g.beginPath(); let pen = false;
    for (let i = 0; i <= last; i++) {
      const u = i / (N - 1), pr = Math.min(1, u / taper, (1 - u) / taper), o2 = off * E.smooth(clamp(pr));
      if (hn(seed + k * 3.1, i) < .03 * dry + .01) pen = false;
      const x = d[i][0] + nrm[i][0] * o2, y = d[i][1] + nrm[i][1] * o2;
      if (!pen) { g.moveTo(x, y); pen = true; } else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.restore();
}
const S = (pts, o, n = 8) => brush(cr(pts, n), o);
// limb: smooth ribbon through joints with a width at each joint
function limb(pts, widths, color, o = {}) {
  const n = 7, d = cr(pts, n), m = pts.length - 1;
  brush(d, { color, bris: false, ...o, wfn: u => { const f = u * m, i = Math.min(m - 1, Math.floor(f)); return lerp(widths[i], widths[i + 1], E.smooth(f - i)); } });
}
function poly(pts, fill, o = {}) { // smoothed closed shape
  const d = o.sharp ? pts.slice() : cr(pts.concat([pts[0], pts[1]]), o.n || 6).slice(0, -(o.n || 6));
  g.save(); g.beginPath(); d.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  if (fill) { g.globalAlpha = o.alpha ?? 1; g.fillStyle = fill; if (o.glow) { g.shadowColor = o.glowColor || fill; g.shadowBlur = o.glow; } g.fill(); g.shadowBlur = 0; }
  if (o.stroke) { g.globalAlpha = o.strokeAlpha ?? 1; g.strokeStyle = o.stroke; g.lineWidth = o.lw || 3; g.lineJoin = 'round'; g.stroke(); }
  g.restore();
}
function blob(x, y, rx, ry, seed, color = PAL.ink, alpha = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = color; g.globalAlpha = alpha; g.beginPath();
  for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, k = 1 + vn(seed, (i % 64) * 1.2) * .035, px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.fill(); g.restore();
}
function circ(x, y, r, color, alpha = 1, glow = 0) { g.save(); g.globalAlpha = alpha; g.fillStyle = color; if (glow) { g.shadowColor = color; g.shadowBlur = glow; } g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
function ring(x, y, r, w, color, alpha = 1, glow = 0) { g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w; if (glow) { g.shadowColor = color; g.shadowBlur = glow; } g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); }
function glowAt(x, y, r, color = '255,209,106', a = .5) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${color},${a})`); gr.addColorStop(1, `rgba(${color},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
function line(x1, y1, x2, y2, w, color, alpha = 1) { g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); }

const SERIF = "Georgia, 'Times New Roman', serif";
function txt(s, x, y, size, color, o = {}) {
  g.save();
  const fam = o.deva ? "'Tiro', 'Tiro Devanagari Hindi', serif" : SERIF;
  g.font = `${o.weight || 400} ${(o.italic === false || o.deva) ? '' : 'italic '}${size}px ${fam}`;
  g.textAlign = o.align || 'center'; g.globalAlpha = o.alpha ?? 1;
  if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; }
  if (o.halo) { g.lineWidth = o.haloW || 9; g.lineJoin = 'round'; g.strokeStyle = o.halo; g.strokeText(s, x, y); }
  if (o.glow) { g.shadowColor = o.glowColor || color; g.shadowBlur = o.glow; }
  g.fillStyle = color; g.fillText(s, x, y); g.restore();
}
// text that reveals left to right (calligraphy feel)
function txtReveal(s, x, y, size, color, p, o = {}) {
  if (p <= 0) return;
  g.save(); g.font = `${o.weight || 400} ${o.deva ? '' : 'italic '}${size}px ${o.deva ? "'Tiro', serif" : SERIF}`;
  const w = g.measureText(s).width; g.restore();
  g.save(); g.beginPath(); g.rect(x - w / 2 - 20, y - size * 1.2, (w + 40) * E.io(p), size * 1.8); g.clip(); txt(s, x, y, size, color, o); g.restore();
}

/* ---------- reusable effects ---------- */
const PHRASES = ['what if I fail?', 'what will they say?', 'what if it was all for nothing?', 'I cannot do this', 'what if I lose them?', 'am I even enough?'];
// orbiting ink scribbles. cx,cy centre, d = density 0..1 (build), fade = 0..1 visible, sc = size scale
function scribbles(t, cx, cy, d, fade, sc = 1, seed = 0, N = 46, alpha = .7) {
  if (d <= 0 || fade <= 0) return;
  for (let i = 0; i < N; i++) {
    const a = clamp(d * N - i) * fade; if (a <= 0) continue;
    const sA = i * 13.7 + seed, om = (.8 + hn(sA, 1) * 1.6) * (hn(sA, 2) < .5 ? -1 : 1), ph = hn(sA, 3) * 6.28, r0 = 130 + hn(sA, 4) * 250, ell = .6 + .4 * hn(sA, 5), sq = (1 - .5 * d) * sc, pts = [];
    for (let k = 0; k <= 36; k++) { const tt = t - 1.3 + k * (1.3 / 36); pts.push([cx + Math.cos(om * tt + ph) * r0 * sq + 30 * sc * Math.sin(tt * 3.1 + i), cy + Math.sin(om * tt + ph) * r0 * sq * ell + 24 * sc * Math.cos(tt * 2.3 + i * 2)]); }
    brush(pts, { w: (3 + 4 * hn(sA, 6)) * Math.max(.7, sc), seed: 200 + i + seed, alpha: alpha * a, taper: .5, dry: 0, color: window.SCRCOL || PAL.ink });
  }
}
function goldMotes(t, t0, cx, cy, rx, ry, n = 70, rise = 110, life = 3.6, seed = 80, spread = 1.4) {
  g.save();
  for (let i = 0; i < n; i++) {
    const st = t0 + hn(seed, i) * spread, age = t - st; if (age < 0 || age > life) continue;
    const a0 = hn(seed + 1, i) * 6.28, r = hn(seed + 2, i);
    const x = cx + Math.cos(a0) * rx * r + Math.sin(age * 1.8 + i) * 18, y = cy + Math.sin(a0) * ry * r - rise * age;
    const al = Math.sin(Math.PI * age / life) * .9, rad = 2.5 + 4 * hn(seed + 3, i);
    g.globalAlpha = al * .25; g.fillStyle = PAL.goldHi; g.beginPath(); g.arc(x, y, rad * 3, 0, 7); g.fill();
    g.globalAlpha = al; g.fillStyle = PAL.gold; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
  }
  g.restore();
}
function goldLine(pts, p, w = 10, alpha = 1, seed = 301) { S(pts, { w, seed, p, color: PAL.gold, glow: 24, glowColor: PAL.goldHi, alpha, taper: .08, dry: .1 }, 12); }
function halo(x, y, r, p, alpha = 1) { const ringp = []; for (let i = 0; i <= 48; i++) { const a = -1.2 + i / 48 * 6.28; ringp.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } brush(ringp, { w: 6, seed: 302, p, color: PAL.gold, glow: 20, glowColor: PAL.goldHi, taper: .05, dry: 0, alpha }); }
function vignetteDark(cx, cy, d, rin = 900, rout = 1900) { // ink floods in from the edges (screen space)
  if (d <= 0) return; const gr = g.createRadialGradient(cx, cy, lerp(rin, 250, d), cx, cy, lerp(rout, 1000, d));
  gr.addColorStop(0, 'rgba(14,11,9,0)'); gr.addColorStop(1, `rgba(14,11,9,${.96 * d})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function ground(t, y = 830, p = 1, alpha = .88) {
  S([[-60, y + 6], [500, y], [1200, y + 4], [1980, y - 1]], { w: 15, seed: 3, p, alpha, dry: .9, taper: .08 }, 10);
  S([[100, y + 30], [900, y + 27], [1700, y + 32]], { w: 9, seed: 4, p, alpha: .5, dry: .8, taper: .2 }, 10);
  for (let i = 0; i < 38; i++) { const x = 20 + i * 52 + hn(9, i) * 30, h = 14 + hn(2, i) * 22; S([[x, y + 3], [x + (hn(3, i) - .5) * 12, y + 3 - h]], { w: 3, seed: 40 + i, alpha: .55, p: seg(p, i * .02, .6 + i * .02), dry: 0, taper: .3 }, 3); }
}
function hills(y0 = 650, a = 1, seed = 0) {
  g.save(); g.globalAlpha = a;
  for (let i = 0; i < 3; i++) {
    const gr = g.createLinearGradient(0, y0 - 90 + i * 40, 0, y0 + 200); gr.addColorStop(0, 'rgba(23,19,15,0)'); gr.addColorStop(1, `rgba(23,19,15,${.07 + i * .03})`);
    g.fillStyle = gr; g.beginPath(); g.moveTo(-100, y0 + 200);
    const ph = seed * 1.7;
    for (let x = -100; x <= 2020; x += 60) g.lineTo(x, y0 + i * 40 - 60 * Math.sin(x / 330 + i * 2 + ph) - 30 * Math.sin(x / 120 + i + ph));
    g.lineTo(2020, y0 + 200); g.fill();
  }
  g.restore();
}
// drifting cloud bank: soft ink washes crossing the sky, parallax by depth layer (0 = far/slow, 1 = near/fast)
function clouds(t, y0 = 220, a = .18, n = 6, seed = 20, speed = 2.2) {
  g.save(); g.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    const depth = .4 + .6 * hn(seed + 4, i), spd = speed * depth;
    const x = (((hn(seed, i) * (W + 900) - 450) + t * spd) % (W + 900)) - 450;
    const y = y0 + hn(seed + 1, i) * 180 * (1 - depth * .4), rx = 140 + hn(seed + 2, i) * 180, ry = rx * .32;
    blob(x, y, rx, ry, seed + 10 + i, PAL.ink, .5 + .5 * depth);
    blob(x + rx * .55, y - ry * .3, rx * .55, ry * .7, seed + 40 + i, PAL.ink, .4 + .4 * depth);
  }
  g.restore();
}
function sun(x, y, r, a = .07, color = PAL.ink) { blob(x, y, r, r, 5, color, a); }
function stars(t, n = 90, seed = 5, a = 1) { for (let i = 0; i < n; i++) { const x = hn(seed, i) * W, y = hn(seed + 1, i) * H * .62, tw = .5 + .5 * Math.sin(t * (1 + hn(seed + 2, i) * 2) + i); circ(x, y, 1 + 2 * hn(seed + 3, i), '#f6e7b8', (.35 + .5 * tw) * a); } }
// birds: a few far-off v-strokes drifting across, for scenes that want a touch of life in the sky
function birds(t, y0 = 260, n = 3, seed = 31, speed = 60) {
  for (let i = 0; i < n; i++) {
    const x = ((hn(seed, i) * (W + 400) - 200 + t * speed * (.7 + .3 * hn(seed + 1, i))) % (W + 400)) - 200;
    const y = y0 + hn(seed + 2, i) * 60, flap = Math.sin(t * 6 + i * 2) * 7;
    S([[x - 16, y + flap], [x, y - 4], [x + 16, y + flap]], { w: 2.4, seed: seed + 50 + i, alpha: .4, dry: 0, taper: .15 }, 3);
  }
}
function night(a) { if (a <= 0) return; g.save(); g.globalAlpha = a; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e1328'); gr.addColorStop(1, '#1b2038'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
function rays(cx, cy, t, a = .25, n = 22, len = 1400, color = '255,209,106') {
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < n; i++) { const an = i / n * 6.283 + t * .04, wd = .05 + .03 * hn(1, i); const gr = g.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len); gr.addColorStop(0, `rgba(${color},${a * (.5 + .5 * hn(2, i))})`); gr.addColorStop(1, `rgba(${color},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an - wd) * len, Math.sin(an - wd) * len); g.lineTo(Math.cos(an + wd) * len, Math.sin(an + wd) * len); g.fill(); }
  g.restore();
}

/* ---------- scene runner ---------- */
const layerA = document.createElement('canvas'), layerB = document.createElement('canvas');
[layerA, layerB].forEach(c => { c.width = W; c.height = H; });
const SCENES = [];            // filled by story.js: {id, dur, start, caps, draw(lt,sc), cam(lt)->[s,x,y], hud(lt), dark(lt), night}
const TRANS = 1.1;
function renderScene(ctx, sc, lt) {
  g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(paper, 0, 0);
  const [s, x, y] = sc.cam ? sc.cam(lt) : [1, 960, 540];
  g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-x, -y);
  sc.draw(lt, sc, { s, x, y }); g.restore();
  if (sc.hud) sc.hud(lt, sc, { s, x, y });
}
function inkReveal(ctx, src, k, seed) { // new scene blooms in through spreading ink blots
  ctx.save(); ctx.beginPath();
  for (let i = 0; i < 18; i++) {
    const cx = hn(seed, i) * W, cy = hn(seed + 1, i) * H, st = hn(seed + 2, i) * .45, r = 120 + 780 * E.out(clamp((k - st) / .55));
    if (r > 121) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 7); }
  }
  ctx.clip(); ctx.drawImage(src, 0, 0); ctx.restore();
}
function sceneAt(T) { let lo = 0; for (let i = 0; i < SCENES.length; i++) if (T >= SCENES[i].start) lo = i; return lo; }
window.renderAt = function (T) {
  const i = sceneAt(T), sc = SCENES[i], lt = T - sc.start;
  const tr = i > 0 && lt < TRANS ? lt / TRANS : 1;
  if (tr < 1) {
    const pv = SCENES[i - 1]; renderScene(layerA.getContext('2d'), pv, pv.dur + lt); renderScene(layerB.getContext('2d'), sc, lt);
    g = gMain; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(layerA, 0, 0);
    if (sc.fadeIn) { g.globalAlpha = E.smooth(tr); g.drawImage(layerB, 0, 0); g.globalAlpha = 1; } else inkReveal(g, layerB, tr, 11 + i * 3);
  } else renderScene(gMain, sc, lt);
  g = gMain; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  drawCaptions(T, sc, lt);
  const f = Math.max(1 - seg(T, 0, .8), seg(T, TOTAL - .9, TOTAL));
  if (f > 0) { g.fillStyle = `rgba(11,10,9,${f})`; g.fillRect(0, 0, W, H); }
};
let CAPS = [], TOTAL = 60;
function drawCaptions(T, sc, lt) {
  const dk = sc.dark ? sc.dark(lt, sc) : 0, light = dk > .45 || sc.night;
  for (const c of CAPS) {
    if (T < c.a || T > c.b) continue; const al = Math.min(seg(T, c.a, c.a + .3), 1 - seg(T, c.b - .3, c.b));
    c.lines.forEach((ln, j) => txt(ln, W / 2, (c.lines.length > 1 ? 960 : 1000) + j * 52, 46, light ? PAL.paperTxt : PAL.ink, { alpha: al, halo: light ? 'rgba(14,11,9,.85)' : 'rgba(238,226,196,.85)' }));
  }
}
function setTimeline(total, caps) { TOTAL = total; CAPS = caps; window.VIDEO = { width: W, height: H, duration: total, fps: 24 }; }
