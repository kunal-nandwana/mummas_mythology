/* =====================================================================
   engine3/fx.js: scenery and effects. Every function returns a layer {d, draw(g,t)}.
   d = depth (0 far sky ... 0.6 the actors' plane ... 1 near foreground).
   Coordinates are the 1920x1080 frame; draw a bit wider than the frame so camera moves never show an edge.
   ===================================================================== */
const FX = {};
const FW = 1920, FH = 1080;
const TONES = {
  night: { sky: ['#0a1013', '#1c282b', '#445458'], fog: '#8d9b98', light: '#ece6cc', warm: '#d9b65c' },
  storm: { sky: ['#08090a', '#202324', '#46433d'], fog: '#6c716f', light: '#e0d4b0', warm: '#d98a40' },
  heaven: { sky: ['#6f7e80', '#b4bbae', '#eee3bd'], fog: '#f3ecd2', light: '#fff4cc', warm: '#e8c15a' },
  dusk: { sky: ['#120a0a', '#321a16', '#80553a'], fog: '#8a6a52', light: '#ffd9a0', warm: '#ff9a4a' },
  divine: { sky: ['#1c1d22', '#4d4a42', '#cfbf86'], fog: '#e8dcae', light: '#fff2c0', warm: '#ffd77a' },
  hall: { sky: ['#0b0c0d', '#191b1c', '#2b2e2d'], fog: '#6e7674', light: '#e6dcc0', warm: '#d9b65c' },
  dawn: { sky: ['#24323a', '#76817c', '#e7d6a6'], fog: '#e8e0c4', light: '#fff0c0', warm: '#f0c36a' },
  ember: { sky: ['#0d0707', '#2c110d', '#7a3a22'], fog: '#7e4a38', light: '#ffc890', warm: '#ff7a38' },
  cosmos: { sky: ['#0b0d12', '#20232b', '#4a4a4c'], fog: '#9a9a96', light: '#fff0c8', warm: '#e0bf6a' },
  indigo: { sky: ['#060a1a', '#101a38', '#2a3a66'], fog: '#6a7aa0', light: '#dfe6ff', warm: '#d9b65c' },
  amber: { sky: ['#4a3a3c', '#b8906c', '#f4dca8'], fog: '#f0d8b0', light: '#fff0c8', warm: '#ffb060' },
  rose: { sky: ['#3e3454', '#8a6a86', '#f2b8a4'], fog: '#d8a8a4', light: '#ffe4c8', warm: '#ffb070' },
  sunrise: { sky: ['#6a5a8a', '#e49a8c', '#ffe6a8'], fog: '#ffd8b0', light: '#fff6d0', warm: '#ffc060' },
};
FX.tone = n => TONES[n] || TONES.night;
const BIG = [-900, -700, FW + 1800, FH + 1500];

FX.sky = (tone, o = {}) => ({ d: 0, draw(g, t) {
  const T = TONES[tone] || TONES.night, gr = g.createLinearGradient(0, -300, 0, FH + 200);
  gr.addColorStop(0, T.sky[0]); gr.addColorStop(.55, T.sky[1]); gr.addColorStop(1, T.sky[2]); g.fillStyle = gr; g.fillRect(...BIG);
  if (o.glow) { const q = o.glow, rg = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r); rg.addColorStop(0, rgba(q.color || T.light, q.a ?? .6)); rg.addColorStop(1, rgba(q.color || T.light, 0)); g.fillStyle = rg; g.fillRect(...BIG); }
  if (o.stars) { const r = rng(7); for (let i = 0; i < o.stars; i++) { const x = r() * 2800 - 400, y = r() * 700 - 150, s = .6 + r() * 1.6, tw = .55 + .45 * Math.sin(t * (1 + r() * 2) + i); g.fillStyle = `rgba(255,248,225,${(.25 + r() * .5) * tw})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } }
  if (o.moon) FX.moon(o.moon.x, o.moon.y, o.moon.r, 0).draw(g, t);
} });
FX.glow = (x, y, r, color, a = .6, d = 0.1, squash = 1) => ({ d, draw(g, t) { g.save(); g.translate(x, y); g.scale(1, squash); const k = 1 + Math.sin(t * 1.3) * .03; const rg = g.createRadialGradient(0, 0, 0, 0, 0, r * k); rg.addColorStop(0, rgba(color, a)); rg.addColorStop(.5, rgba(color, a * .35)); rg.addColorStop(1, rgba(color, 0)); g.fillStyle = rg; g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); g.restore(); } });
FX.moon = (x, y, r, d = .05, o = {}) => ({ d, draw(g, t) {
  const rg = g.createRadialGradient(x, y, r * .6, x, y, r * 3.2); rg.addColorStop(0, 'rgba(255,248,215,.42)'); rg.addColorStop(1, 'rgba(255,248,215,0)'); g.fillStyle = rg; g.fillRect(x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6);
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = o.color || '#f2eed6'; g.fill();
  g.fillStyle = 'rgba(150,145,120,.28)'; [[-.34, -.1, .2], [.22, .3, .14], [.05, -.38, .1], [-.1, .4, .08]].forEach(([a, b, c]) => { g.beginPath(); g.arc(x + a * r, y + b * r, c * r, 0, TAU); g.fill(); });
} });
/* Soft stratus cloud banks (v2, Dec 2026): wide flat veils with a darker belly and a lit top edge. No round puffs, so no "bubble" look. */
FX.clouds = (o = {}) => ({ d: o.d ?? .12, draw(g, t) {
  const r = rng(o.seed || 3), n = o.n || 9, sp = o.speed ?? 10, span = 4200, c = o.col || ['#cfcfc6', '#5d605e'], a = o.a ?? .8, sc = o.scale || 1;
  for (let i = 0; i < n; i++) {
    const bx = r() * span, by = (o.y ?? 300) + (r() - .5) * (o.spread ?? 140), w = (300 + r() * 420) * sc, x = ((bx + t * sp * (.6 + r() * .8)) % span) - 900, m = 4 + Math.floor(r() * 3), al = a * (.5 + .5 * r());
    g.save(); g.translate(x, by);
    for (let j = 0; j < m; j++) {
      const px = (r() - .5) * w * 1.25, py = (r() - .5) * w * .05, rx = w * (.34 + r() * .34), ry = rx * (.1 + r() * .07), belly = mixc(c[0], c[1], .7), top = mixc(c[0], c[1], .15 + r() * .25);
      for (const [dy, col, k] of [[ry * .55, belly, .8], [-ry * .25, top, 1]]) {
        g.save(); g.translate(px, py + dy); g.scale(1, ry / rx); const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx);
        rg.addColorStop(0, rgba(col, .6 * al * k)); rg.addColorStop(.5, rgba(col, .28 * al * k)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
      }
    }
    g.restore();
  }
} });
FX.ridge = (o) => ({ d: o.d ?? .2, draw(g, t) {
  const s = o.seed || 1, pts = []; g.beginPath(); g.moveTo(-800, 1500);
  for (let x = -800; x <= 2800; x += 16) { const y = o.y - (fbm(x * (o.f || .0035) + s * 11, 4) - .35) * (o.amp || 220) - (o.peak ? Math.pow(Math.max(0, fbm(x * .0011 + s * 3, 2) - .4), 2) * o.peak : 0); pts.push([x, y]); g.lineTo(x, y); }
  g.lineTo(2800, 1500); g.closePath();
  const gr = g.createLinearGradient(0, o.y - (o.amp || 220), 0, o.y + 260); gr.addColorStop(0, o.c1); gr.addColorStop(1, o.c2); g.globalAlpha = o.a ?? 1; g.fillStyle = gr; g.fill();
  /* aerial perspective: the lower slope melts into the haze colour, a thin light edge on the crest */
  if (o.haze !== false) { const hz = o.haze || mixc(o.c1, '#d8d0b8', .45), hg = g.createLinearGradient(0, o.y - (o.amp || 220), 0, o.y + 200); hg.addColorStop(0, rgba(hz, 0)); hg.addColorStop(1, rgba(hz, o.hazeA ?? .38)); g.fillStyle = hg; g.fill(); }
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = rgba(o.edge || '#fff0d0', o.edgeA ?? .1); g.lineWidth = 2.2; g.stroke();
  /* a few darker folds so the hills are not one flat shape */
  g.save(); g.clip(); const rr = rng(s * 7 + 1); for (let i = 0; i < 9; i++) { const x = -600 + rr() * 3200, y = o.y - (o.amp || 220) * .15 + rr() * 140, w = 120 + rr() * 260; const fg = g.createLinearGradient(x - w, 0, x + w, 0); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(.5, 'rgba(0,0,0,.14)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.fillRect(x - w, y - 160, w * 2, 360); } g.restore();
  g.globalAlpha = 1;
} });
FX.fog = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const r = rng(o.seed || 5), n = o.n || 7, col = o.color || '#8d9b98', a = o.a ?? .3, span = 3800;
  for (let i = 0; i < n; i++) { const x = ((r() * span + t * (o.speed ?? 14) * (.5 + r())) % span) - 900, y = (o.y ?? 800) + (r() - .5) * (o.h ?? 160), rx = 380 + r() * 360, ry = (o.h ?? 160) * (.5 + r() * .5);
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, rgba(col, a)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }
} });
FX.ground = (o) => ({ d: o.d ?? .45, draw(g, t) {
  const gr = g.createLinearGradient(0, o.y, 0, o.y + 400); gr.addColorStop(0, o.c1); gr.addColorStop(1, o.c2); g.fillStyle = gr; g.fillRect(-900, o.y, FW + 1800, 900);
  if (o.tex !== false) { /* soil strata, pebbles and tufts so the floor reads as ground, not a gradient */
    const r = rng((o.seed || 5) + 31);
    for (let i = 0; i < 46; i++) { const u = r(), y = o.y + 8 + u * u * 330, w = (70 + r() * 360) * (.5 + u), x = -700 + r() * 3300, dark = r() < .6; g.fillStyle = dark ? 'rgba(0,0,0,.13)' : rgba(o.rim || '#fff0c8', .045); g.beginPath(); g.ellipse(x, y, w, 2 + u * 7, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 70; i++) { const u = r(), y = o.y + 14 + u * 300, x = -700 + r() * 3300, s = 2 + u * 7 * r(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y + s * .3, s * 1.5, s * .55, 0, 0, TAU); g.fill(); g.fillStyle = rgba(o.rim || '#fff0c8', .08); g.beginPath(); g.ellipse(x - s * .2, y, s * 1.1, s * .4, 0, 0, TAU); g.fill(); }
    if (o.grass) { g.strokeStyle = o.grass; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 130; i++) { const u = r(), y = o.y + 6 + u * 120, x = -700 + r() * 3300, h = 10 + r() * 22 * (.4 + u), sw = Math.sin(t * 1.3 + i) * 3; g.globalAlpha = .35 + r() * .4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * .4, y - h * .5, x + sw + (r() - .5) * 8, y - h); g.stroke(); } g.globalAlpha = 1; }
  }
  if (o.rim !== false) { const rg = g.createLinearGradient(0, o.y - 6, 0, o.y + 24); rg.addColorStop(0, rgba(o.rim || '#fff0c8', 0)); rg.addColorStop(.3, rgba(o.rim || '#fff0c8', .22)); rg.addColorStop(1, rgba(o.rim || '#fff0c8', 0)); g.fillStyle = rg; g.fillRect(-900, o.y - 6, FW + 1800, 30); }
} });
FX.rays = (o) => ({ d: o.d ?? .3, draw(g, t) {
  const n = o.n || 7, L = o.len || 1600;
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(o.x, o.y);
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0 : i / (n - 1) - .5, ang = (o.angle ?? Math.PI / 2) + u * (o.spread ?? 1) + Math.sin(t * .35 + i * 1.7) * .02, wd = (o.width ?? .05) * (.6 + .6 * ((i * 37) % 10) / 10), fl = .55 + .45 * Math.sin(t * .6 + i * 2.1);
    g.save(); g.rotate(ang - Math.PI / 2); const gr = g.createLinearGradient(0, 0, 0, L); gr.addColorStop(0, rgba(o.color || '#fff2c4', (o.a ?? .22) * fl)); gr.addColorStop(1, rgba(o.color || '#fff2c4', 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(L * wd, L); g.lineTo(-L * wd, L); g.closePath(); g.fill(); g.restore(); }
  g.restore();
} });
FX.motes = (o = {}) => ({ d: o.d ?? .55, draw(g, t) {
  const r = rng(o.seed || 9), n = o.n || 70, x0 = o.x0 ?? -200, x1 = o.x1 ?? FW + 200, y0 = o.y0 ?? 0, y1 = o.y1 ?? FH, col = o.color || '#fff4d0';
  for (let i = 0; i < n; i++) { const bx = lerp(x0, x1, r()), by = lerp(y0, y1, r()), ph = r() * 9, sz = (o.size || 2) * (.5 + r()), rise = o.rise || 0;
    let x = bx + Math.sin(t * .4 + ph) * 30 + (o.wind || 0) * t, y = by + Math.cos(t * .33 + ph) * 22 - rise * t; if (rise) y = y1 - ((y1 - by + rise * t) % (y1 - y0)); if (o.wind) x = x0 + ((x - x0) % (x1 - x0) + (x1 - x0)) % (x1 - x0);
    const tw = .35 + .65 * (.5 + .5 * Math.sin(t * (.8 + r() * 1.6) + ph)); g.fillStyle = rgba(col, (o.a ?? .8) * tw * (.4 + r() * .6)); g.beginPath(); g.arc(x, y, sz, 0, TAU); g.fill();
    if (sz > 2.6) { const rg = g.createRadialGradient(x, y, 0, x, y, sz * 3); rg.addColorStop(0, rgba(col, .25 * tw)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(x - sz * 3, y - sz * 3, sz * 6, sz * 6); } }
} });
FX.embers = (o) => ({ d: o.d ?? .65, draw(g, t) {
  const r = rng(o.seed || 4), n = o.n || 60, tt = t - (o.t0 || 0); if (tt < 0) return;
  for (let i = 0; i < n; i++) { const dly = r() * (o.spawn ?? 1.5), life = 1.6 + r() * 1.6, u = (tt - dly) / life; if (u < 0 || u > 1) continue; const a0 = r() * TAU, rad = r() * (o.r || 60);
    const x = o.x + Math.cos(a0) * rad + Math.sin(tt * 2 + i) * 14 + (o.driftX || 0) * u, y = o.y + Math.sin(a0) * rad * .5 - u * (o.rise || 260) * (.5 + r()), s = (1 + r() * 2.4) * (1 - u * .5);
    g.fillStyle = rgba(o.color || '#ffb050', (1 - u) * .9); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); const rg = g.createRadialGradient(x, y, 0, x, y, s * 4); rg.addColorStop(0, rgba(o.color || '#ffb050', (1 - u) * .35)); rg.addColorStop(1, rgba(o.color || '#ffb050', 0)); g.fillStyle = rg; g.fillRect(x - s * 4, y - s * 4, s * 8, s * 8); }
} });
FX.mandala = (o) => ({ d: o.d ?? .3, draw(g, t) {
  const R = o.r || 360, col = o.color || '#f5efd6', a = (o.a ?? .5) * (o.fade ? clamp((t - o.fade[0]) / (o.fade[1] - o.fade[0])) : 1), sp = o.speed ?? .08; if (a <= 0) return;
  g.save(); g.translate(o.x, o.y); g.lineCap = 'round';
  const radii = [.16, .3, .5, .72, 1];
  radii.forEach((k, i) => { g.save(); g.rotate(t * sp * (i % 2 ? -1 : 1) * (1 + i * .15)); g.strokeStyle = rgba(col, a * (i === 4 ? .9 : .65)); g.lineWidth = i === 4 ? 2.4 : 1.6; if (i % 2) g.setLineDash([R * .06, R * .035]); g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.stroke(); g.setLineDash([]); g.restore(); });
  g.save(); g.rotate(t * sp * .6); g.strokeStyle = rgba(col, a * .45); g.lineWidth = 1.4; for (let i = 0; i < 24; i++) { const an = i / 24 * TAU; g.beginPath(); g.moveTo(Math.cos(an) * R * .3, Math.sin(an) * R * .3); g.lineTo(Math.cos(an) * R, Math.sin(an) * R); g.stroke(); }
  for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; g.beginPath(); g.arc(Math.cos(an) * R * .86, Math.sin(an) * R * .86, R * .028, 0, TAU); g.fillStyle = rgba(col, a * .8); g.fill(); }
  g.restore();
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, R); rg.addColorStop(0, rgba(col, a * .18)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore();
} });
FX.tree = (o) => ({ d: o.d ?? .35, draw(g, t) {
  const r = rng(o.seed || 2), s = o.s || 1, col = o.color || '#080b0c', tw = o.trunk ?? 70, lite = shade(col, .22), lite2 = shade(col, .38);
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s);
  /* trunk with bark shading, flared roots and three limbs into the canopy */
  const tg = g.createLinearGradient(-tw, 0, tw, 0); tg.addColorStop(0, shade(col, -.3)); tg.addColorStop(.55, col); tg.addColorStop(1, lite);
  g.fillStyle = tg; g.beginPath(); g.moveTo(-tw * .9, 6); g.bezierCurveTo(-tw * .45, -30, -tw * .42, -200, -tw * .5, -360); g.lineTo(-tw * .22, -470); g.lineTo(tw * .22, -470); g.bezierCurveTo(tw * .5, -360, tw * .42, -200, tw * .45, -30); g.lineTo(tw * .95, 6); g.closePath(); g.fill();
  g.strokeStyle = col; g.lineCap = 'round'; for (const [x1, y1, x2, y2, w] of [[-10, -420, -190, -600, 34], [0, -440, 10, -680, 36], [8, -420, 200, -590, 32]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2 + 20, (y1 + y2) / 2 + 20, x2, y2); g.stroke(); }
  g.strokeStyle = rgba('#000', .18); g.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = -tw * .3 + i * tw * .1; g.beginPath(); g.moveTo(x, -20); g.quadraticCurveTo(x + (r() - .5) * 14, -200, x + (r() - .5) * 10, -400); g.stroke(); }
  /* canopy: many small leaf clumps, shaded dark underneath and lit from the upper right, swaying a little */
  const cl = []; for (let i = 0; i < 44; i++) { const a = r() * TAU, rr = Math.sqrt(r()) * 230; cl.push([Math.cos(a) * rr * 1.35, -610 + Math.sin(a) * rr * .62, 34 + r() * 42, r() * 6]); }
  cl.sort((p, q) => q[1] - p[1]);
  for (const [x, y, q, ph] of cl) { const sw = Math.sin(t * .7 + ph) * 3; for (let k = 0; k < 4; k++) { const ox = (k - 1.5) * q * .5, oy = Math.sin(k * 2.1 + ph) * q * .25; g.fillStyle = shade(col, -.18); g.beginPath(); g.arc(x + ox + sw, y + oy + q * .1, q * .62, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x + ox + sw, y + oy, q * .6, 0, TAU); g.fill(); g.fillStyle = rgba(lite, .55); g.beginPath(); g.arc(x + ox + sw + q * .14, y + oy - q * .18, q * .38, 0, TAU); g.fill(); if (k === 2) { g.fillStyle = rgba(lite2, .3); g.beginPath(); g.arc(x + ox + sw + q * .22, y + oy - q * .3, q * .2, 0, TAU); g.fill(); } } }
  /* hanging aerial roots */
  g.strokeStyle = col; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = -230 + i * 56 + r() * 20, y = -540 + r() * 60, l = 140 + r() * 260, sw = Math.sin(t * .8 + i) * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * .5, y + l * .5, x + sw, y + l); g.stroke(); }
  g.restore();
} });
FX.columns = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const col = o.color || '#050607', w = o.w || 120, top = o.top ?? -200, y = o.y ?? 1000;
  for (const x of o.xs) { g.fillStyle = col; g.fillRect(x - w / 2, top, w, y - top); g.fillRect(x - w * .62, top + 80, w * 1.24, 34); g.fillRect(x - w * .62, y - 100, w * 1.24, 40); g.strokeStyle = 'rgba(150,160,150,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w * .5, top + 120); g.lineTo(x + w * .5, y - 100); g.moveTo(x + w * .5, top + 120); g.lineTo(x - w * .5, y - 100); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.16)'; g.beginPath(); g.moveTo(x - w / 2 + 2, top); g.lineTo(x - w / 2 + 2, y); g.stroke(); }
} });
function shikhara(g, x, y, w, h, col, lit, t) {
  const tiers = 6; let cy = y;
  for (let i = 0; i < tiers; i++) { const tw = w * (1 - i * .13), th = h / tiers; g.fillStyle = hgrad(g, x - tw / 2, x + tw / 2, shade(col, -.25), col, shade(col, .18)); g.beginPath(); g.moveTo(x - tw / 2, cy); g.lineTo(x - tw * .4, cy - th); g.lineTo(x + tw * .4, cy - th); g.lineTo(x + tw / 2, cy); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 1.6; g.stroke(); cy -= th; }
  g.fillStyle = shade(col, .2); g.beginPath(); g.ellipse(x, cy - 12, w * .12, 16, 0, 0, TAU); g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.moveTo(x, cy - 26); g.lineTo(x, cy - 66); g.stroke(); g.fillStyle = lit || '#ffe9a0'; g.beginPath(); g.arc(x, cy - 70, 5, 0, TAU); g.fill();
  if (lit) { g.fillStyle = rgba(lit, .85); for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) g.fillRect(x + c * w * .22 - 5, y - h * .12 - r * h * .12, 10, 18); }
}
FX.palace = (o) => ({ d: o.d ?? .22, draw(g, t) { const sc = o.s || 1; g.save(); g.translate(o.x, o.y); g.scale(sc, sc); g.globalAlpha = o.a ?? 1;
  const spec = o.towers || [[-300, 90, 200], [-150, 120, 330], [0, 150, 440], [170, 120, 320], [320, 90, 210]];
  const col = o.color || '#8a8a7c'; spec.forEach(([x, w, h]) => shikhara(g, x, 0, w, h, col, o.lit, t)); g.restore(); } });
FX.gate = (o) => ({ d: o.d ?? .4, draw(g, t) {
  const x = o.x, y = o.y, w = o.w || 520, h = o.h || 620, col = o.color || '#1a1713', gl = o.glow || '#ffe29a', op = o.open ?? 1;
  g.save(); g.translate(x, y);
  g.beginPath(); g.moveTo(-w / 2 + 70, 0); g.lineTo(-w / 2 + 70, -h * .6); g.quadraticCurveTo(-w / 2 + 70, -h, 0, -h); g.quadraticCurveTo(w / 2 - 70, -h, w / 2 - 70, -h * .6); g.lineTo(w / 2 - 70, 0); g.closePath();
  const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, rgba(gl, .95 * op)); gr.addColorStop(1, rgba(gl, .45 * op)); g.fillStyle = gr; g.fill();
  for (const k of [-1, 1]) { g.fillStyle = col; g.fillRect(k * (w / 2 - 35) - 35, -h * .98, 70, h * 1.0); g.fillRect(k * (w / 2 - 35) - 48, -h * .98, 96, 40); g.fillRect(k * (w / 2 - 35) - 48, -48, 96, 48); g.strokeStyle = rgba(gl, .5); g.lineWidth = 2; g.strokeRect(k * (w / 2 - 35) - 35, -h * .98, 70, h); }
  g.beginPath(); g.moveTo(-w / 2, -h * .96); g.quadraticCurveTo(0, -h * 1.25, w / 2, -h * .96); g.lineTo(w / 2, -h * .86); g.quadraticCurveTo(0, -h * 1.12, -w / 2, -h * .86); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = rgba(gl, .7); g.stroke();
  g.fillStyle = rgba(gl, .9); g.beginPath(); g.arc(0, -h * 1.11, 12, 0, TAU); g.fill();
  g.restore();
} });
FX.army = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const r = rng(o.seed || 6), n = o.n || 14, col = o.color || '#0b0909', s0 = o.s || 1;
  for (let i = 0; i < n; i++) {
    const row = i % 3, x = o.x + (i / n) * (o.span || 1500) + (o.march ? Math.sin(t * o.march + i) * 0 : 0) + (o.vx || 0) * t, y = o.y + row * (o.rowGap ?? 22) - (r() * 10), sc = s0 * (1 - row * .06) * (.88 + r() * .24), ph = t * (o.step ?? 4) + i * 1.3, kind = Math.floor(r() * 3);
    g.save(); g.translate(x, y - Math.abs(Math.sin(ph)) * 4 * sc); g.scale(sc * (o.flip ? -1 : 1), sc); g.fillStyle = col; g.strokeStyle = col;
    g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, -60); g.lineTo(-9 + Math.sin(ph) * 12, -4); g.moveTo(9, -60); g.lineTo(9 - Math.sin(ph) * 12, -4); g.stroke();
    g.beginPath(); g.moveTo(-26, -150); g.quadraticCurveTo(-30, -100, -16, -62); g.lineTo(16, -62); g.quadraticCurveTo(30, -100, 26, -150); g.quadraticCurveTo(0, -164, -26, -150); g.fill();
    g.beginPath(); g.arc(0, -172, 15, 0, TAU); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-10, -182); g.quadraticCurveTo(-30, -190, -30, -218); g.moveTo(10, -182); g.quadraticCurveTo(30, -190, 30, -218); g.stroke();
    if (kind === 0) { g.lineWidth = 5; g.beginPath(); g.moveTo(30, -20); g.lineTo(34, -250); g.stroke(); g.beginPath(); g.moveTo(28, -246); g.lineTo(34, -282); g.lineTo(40, -246); g.fill(); }
    else if (kind === 1) { g.lineWidth = 7; g.beginPath(); g.moveTo(34, -90); g.lineTo(30, -230); g.stroke(); g.beginPath(); g.arc(30, -236, 20, 0, TAU); g.fill(); }
    else { g.lineWidth = 6; g.beginPath(); g.moveTo(32, -150); g.lineTo(54, -250); g.stroke(); g.fillRect(28, -250, 54, 36); }
    if (o.eyes) { g.fillStyle = rgba(o.eyes, .95); g.beginPath(); g.arc(-5, -173, 2.4, 0, TAU); g.arc(5, -173, 2.4, 0, TAU); g.fill(); }
    if (o.rim) { g.strokeStyle = rgba(o.rim, .35); g.lineWidth = 2; g.beginPath(); g.arc(0, -172, 15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.restore();
  }
} });
FX.swarm = (o) => {
  const r = rng(o.seed || 11), n = o.n || 500, B = []; for (let i = 0; i < n; i++) B.push({ dl: r() * (o.spawn ?? 1.2), tr: (o.travel ?? 2.2) * (.7 + r() * .6), amp: (o.spread ?? 160) * (.3 + r() * .9), ph: r() * TAU, f: 2 + r() * 4, sz: (o.size ?? 5) * (.6 + r() * .8), off: r(), lat: (r() - .5) * 2 });
  return { d: o.d ?? .58, draw(g, t) {
    const tt = t - (o.t0 || 0); if (tt < 0) return; const [fx, fy] = o.from, [tx, ty] = o.to, dx = tx - fx, dy = ty - fy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    g.save(); g.fillStyle = 'rgba(240,194,74,.95)'; g.beginPath(); const wings = []; const dark = [];
    for (const b of B) {
      let u = (tt - b.dl) / b.tr; if (u < 0) continue; if (o.loop) u = u % 1; else if (u > 1) u = 1 + (u - 1) * 0; const k = EASE.io(clamp(u)), arc = Math.sin(clamp(u) * Math.PI);
      const sw = Math.sin(clamp(u) * 9 + b.ph) * b.amp * (.35 + .65 * arc) * .5, lift = (o.arc ?? 0) * arc;
      const x = fx + dx * k + nx * (sw + b.lat * b.amp * arc * .6) + Math.cos(tt * b.f + b.ph) * 8, y = fy + dy * k + ny * (sw + b.lat * b.amp * arc * .6) - lift + Math.sin(tt * b.f * 1.3 + b.ph) * 8;
      const sz = b.sz * (o.grow ? lerp(.5, 1.3, clamp(u)) : 1) * (u >= 1 && !o.loop ? 1 : 1); const ang = Math.atan2(dy, dx) + Math.sin(tt * b.f + b.ph) * .6;
      g.moveTo(x + sz * 1.2, y); g.ellipse(x, y, sz * 1.25, sz * .78, ang, 0, TAU); dark.push(x, y, sz, ang); wings.push(x, y, sz, ang + Math.PI / 2, Math.sin(tt * 60 + b.ph));
    }
    g.fill(); g.fillStyle = 'rgba(24,16,8,.95)'; g.beginPath(); for (let i = 0; i < dark.length; i += 4) { const [x, y, s, a] = [dark[i], dark[i + 1], dark[i + 2], dark[i + 3]]; g.moveTo(x, y); g.ellipse(x - Math.cos(a) * s * .2, y - Math.sin(a) * s * .2, s * .38, s * .78, a, 0, TAU); } g.fill();
    g.fillStyle = 'rgba(235,245,255,.5)'; g.beginPath(); for (let i = 0; i < wings.length; i += 5) { const [x, y, s, a, f] = [wings[i], wings[i + 1], wings[i + 2], wings[i + 3], wings[i + 4]]; const wl = s * (1.2 + .5 * Math.abs(f)); g.moveTo(x, y); g.ellipse(x + Math.cos(a) * s * .5, y + Math.sin(a) * s * .5, wl, s * .5, a, 0, TAU); g.moveTo(x, y); g.ellipse(x - Math.cos(a) * s * .5, y - Math.sin(a) * s * .5, wl, s * .5, a, 0, TAU); } g.fill();
    if (o.glow) { g.globalCompositeOperation = 'lighter'; const rg = g.createLinearGradient(fx, fy, tx, ty); rg.addColorStop(0, 'rgba(255,200,90,.0)'); rg.addColorStop(.5, 'rgba(255,200,90,.10)'); rg.addColorStop(1, 'rgba(255,200,90,0)'); g.strokeStyle = rg; g.lineWidth = o.spread * 1.4; g.beginPath(); g.moveTo(fx, fy); g.lineTo(tx, ty); g.stroke(); }
    g.restore();
  } };
};
FX.orbit = (o) => { const r = rng(o.seed || 3), n = o.n || 60, B = []; for (let i = 0; i < n; i++) B.push({ a: r() * TAU, rad: (o.r || 200) * (.55 + r() * .6), sp: (.4 + r() * .9) * (r() < .5 ? -1 : 1) * (o.speed || 1), sz: (o.size || 4) * (.7 + r() * .7), sq: .5 + r() * .5, ph: r() * 9 });
  return { d: o.d ?? .6, draw(g, t) { const k = o.fade ? clamp((t - o.fade[0]) / (o.fade[1] - o.fade[0])) : 1; if (k <= 0) return; g.save(); g.globalAlpha = k;
    for (const b of B) { const a = b.a + t * b.sp, x = o.x + Math.cos(a) * b.rad, y = o.y + Math.sin(a) * b.rad * b.sq; const ang = a + (b.sp > 0 ? Math.PI / 2 : -Math.PI / 2), s = b.sz; g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = 'rgba(235,245,255,.5)'; g.beginPath(); g.ellipse(0, -s * .6, s * .5, s * 1.3 * (.6 + .4 * Math.abs(Math.sin(t * 50 + b.ph))), 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, s * .6, s * .5, s * 1.3 * (.6 + .4 * Math.abs(Math.cos(t * 50 + b.ph))), 0, 0, TAU); g.fill(); g.fillStyle = '#f0c24a'; g.beginPath(); g.ellipse(0, 0, s * 1.3, s * .8, 0, 0, TAU); g.fill(); g.fillStyle = '#1a120a'; g.fillRect(-s * .3, -s * .78, s * .5, s * 1.56); g.restore(); }
    g.restore(); } }; };
FX.shield = (o) => ({ d: o.d ?? .62, draw(g, t) {
  const R = o.r, a = (o.a ?? 1) * (o.fade ? clamp((t - o.fade[0]) / (o.fade[1] - o.fade[0])) : 1); if (a <= 0) return; const hits = o.hits || [];
  g.save(); g.translate(o.x, o.y); g.globalAlpha = a; g.beginPath(); g.arc(0, 0, R, 0, TAU); const rg = g.createRadialGradient(0, 0, R * .55, 0, 0, R); rg.addColorStop(0, rgba(o.color || '#ffcf7a', 0)); rg.addColorStop(1, rgba(o.color || '#ffcf7a', .26)); g.fillStyle = rg; g.fill(); g.save(); g.clip();
  const hx = 34, hh = hx * .866; g.strokeStyle = rgba(o.color || '#ffcf7a', .2); g.lineWidth = 1.2;
  for (let row = -Math.ceil(R / hh); row <= R / hh; row++) for (let col = -Math.ceil(R / (hx * 1.5)); col <= R / (hx * 1.5); col++) {
    const cx = col * hx * 1.5, cy = row * hh * 2 + (col % 2 ? hh : 0); let br = 0; for (const h of hits) { const dt = t - h.t; if (dt < 0 || dt > 1.4) continue; const hxp = Math.cos(h.ang) * R, hyp = Math.sin(h.ang) * R, dist = Math.hypot(cx - hxp, cy - hyp); br = Math.max(br, Math.exp(-Math.pow((dist - dt * 340) / 46, 2)) * (1 - dt / 1.4)); }
    g.beginPath(); for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; g.lineTo(cx + Math.cos(an) * hx * .96, cy + Math.sin(an) * hx * .96); } g.closePath(); if (br > .02) { g.fillStyle = rgba('#fff0b0', br * .5); g.fill(); } g.strokeStyle = rgba(br > .05 ? '#fff6cc' : (o.color || '#ffcf7a'), br > .05 ? .25 + br * .7 : .2); g.stroke();
  }
  g.restore(); g.strokeStyle = rgba(o.color || '#ffcf7a', .8); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.restore();
} });
FX.bolt = (o) => ({ d: o.d ?? .66, draw(g, t) {
  const tt = (t - o.t0) / (o.dur || .4); if (tt < 0 || tt > 1.25) return; const p = clamp(tt), [x1, y1] = o.from, [x2, y2] = o.to, fr = Math.floor(t * 24), r = rng(fr * 13 + 7), n = 14;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n * p, j = i === 0 || i === n ? 0 : 1, nx = -(y2 - y1), ny = (x2 - x1), nl = Math.hypot(nx, ny) || 1; pts.push([lerp(x1, x2, u) + nx / nl * (r() - .5) * 70 * j, lerp(y1, y2, u) + ny / nl * (r() - .5) * 70 * j]); }
  const fade = tt > 1 ? 1 - (tt - 1) * 4 : 1;
  for (const [w, c, a] of [[22, o.color || '#9fd0ff', .18], [8, o.color || '#9fd0ff', .5], [3, '#ffffff', 1]]) { g.strokeStyle = rgba(c, a * fade); g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
  g.restore();
} });
FX.lotus = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const s = o.s || 1; g.save(); g.translate(o.x, o.y); g.scale(s, s);
  const layers = [[11, 340, 120, '#6c5148', '#9b7b6a', -.0], [9, 280, 100, '#a28476', '#d6bfae', .0], [7, 210, 84, '#d8c3b6', '#fff3e6', 0]];
  layers.forEach(([n, len, w, c0, c1], li) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5), ang = u * (2.5 - li * .25) + Math.sin(t * .6 + i + li) * .015; g.save(); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -len * .35, -w * .7, -len * .85, 0, -len); g.bezierCurveTo(w * .7, -len * .85, w, -len * .35, 0, 0); const gr = g.createLinearGradient(0, 0, 0, -len); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,245,220,.5)'; g.lineWidth = 2; g.stroke(); g.restore(); } });
  const rg = g.createRadialGradient(0, -20, 0, 0, -20, 190); rg.addColorStop(0, 'rgba(255,240,190,.55)'); rg.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = rg; g.fillRect(-200, -220, 400, 400); g.restore();
} });
function drawBiped(g, x, y, s, col, lit, t) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineWidth = 16;
  g.beginPath(); g.arc(0, -184, 24, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, -156); g.lineTo(0, -80); g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(-40, -138); g.quadraticCurveTo(-48, -100, -36, -70); g.moveTo(40, -138); g.quadraticCurveTo(48, -100, 36, -70); g.moveTo(-40, -138); g.lineTo(40, -138); g.stroke();
  g.lineWidth = 14; for (const k of [-1, 1]) { if (lit) { g.shadowColor = '#ffd36a'; g.shadowBlur = 20; g.strokeStyle = '#ffe9a0'; } g.beginPath(); g.moveTo(k * 14, -84); g.lineTo(k * 22, 0); g.stroke(); g.shadowBlur = 0; g.strokeStyle = col; }
  g.restore();
}
function drawQuad(g, x, y, s, col, lit, t) {
  /* a shaded cow / goat-like animal in profile facing right: two-tone body, jointed legs with hooves, horns, ears, swishing tail */
  const dk = shade(col, -.38), lt = shade(col, .2), sw = Math.sin(t * 1.4) * 8, br = Math.sin(t * 1.9) * 2;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(10, 4, 150, 12, 0, 0, TAU); g.fill();
  const leg = (lx, far, ph) => { const sh = Math.sin(t * 1.1 + ph) * 3; g.strokeStyle = far ? dk : col; g.lineWidth = far ? 15 : 17; g.beginPath(); g.moveTo(lx, -100); g.lineTo(lx + sh, -50); g.lineTo(lx + sh * 1.5, -8); g.stroke(); g.strokeStyle = '#1a1410'; g.lineWidth = 17; g.beginPath(); g.moveTo(lx + sh * 1.5, -14); g.lineTo(lx + sh * 1.5, -2); g.stroke(); };
  leg(-78, true, 1); leg(62, true, 2.2);
  /* tail */
  g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.moveTo(-104, -140 + br); g.quadraticCurveTo(-146 + sw * .5, -128, -138 + sw, -72); g.stroke(); g.fillStyle = dk; g.beginPath(); g.ellipse(-138 + sw, -64, 9, 18, .1, 0, TAU); g.fill();
  /* body */
  const bg = g.createLinearGradient(0, -190, 0, -70); bg.addColorStop(0, lt); bg.addColorStop(.5, col); bg.addColorStop(1, dk); g.fillStyle = bg;
  g.beginPath(); g.moveTo(-108, -128 + br); g.bezierCurveTo(-112, -184, -40, -196, 20, -190); g.bezierCurveTo(70, -190, 100, -176, 108, -150); g.bezierCurveTo(112, -100, 84, -78, 40, -80 + br); g.bezierCurveTo(-10, -70, -70, -72, -96, -92); g.bezierCurveTo(-110, -102, -112, -116, -108, -128 + br); g.closePath(); g.fill();
  g.save(); g.clip(); g.fillStyle = rgba(dk, .45); for (const [px, py, pr] of [[-50, -150, 26], [10, -120, 20], [48, -168, 16]]) { g.beginPath(); g.ellipse(px, py, pr * 1.3, pr, .3, 0, TAU); g.fill(); } g.restore();
  /* neck + head */
  g.fillStyle = col; g.beginPath(); g.moveTo(80, -184); g.bezierCurveTo(108, -196, 130, -190, 146, -170); g.lineTo(150, -132); g.bezierCurveTo(130, -104, 104, -108, 92, -126); g.closePath(); g.fill();
  const hg = g.createLinearGradient(110, -190, 170, -110); hg.addColorStop(0, lt); hg.addColorStop(1, dk); g.fillStyle = hg;
  g.beginPath(); g.moveTo(112, -186); g.bezierCurveTo(140, -198, 166, -184, 176, -150); g.bezierCurveTo(182, -128, 172, -112, 156, -112); g.bezierCurveTo(134, -112, 112, -128, 108, -150); g.closePath(); g.fill();
  g.fillStyle = shade(col, -.15); g.beginPath(); g.ellipse(168, -126, 17, 14, .2, 0, TAU); g.fill(); g.fillStyle = '#120d0a'; g.beginPath(); g.arc(172, -130, 2.6, 0, TAU); g.arc(172, -122, 2.6, 0, TAU); g.fill();
  g.fillStyle = '#120d0a'; g.beginPath(); g.arc(144, -158, 3.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(145, -159, 1.1, 0, TAU); g.fill();
  g.strokeStyle = '#e6dcc0'; g.lineWidth = 7; g.beginPath(); g.moveTo(120, -186); g.quadraticCurveTo(116, -214, 134, -226); g.moveTo(138, -190); g.quadraticCurveTo(144, -216, 160, -222); g.stroke();
  g.fillStyle = dk; g.beginPath(); g.ellipse(106, -176, 20, 9, -.5, 0, TAU); g.fill();
  leg(-48, false, 0); leg(88, false, 3.1);
  if (lit) { g.shadowColor = '#ffd36a'; g.shadowBlur = 24; g.strokeStyle = 'rgba(255,233,160,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-108, -128); g.bezierCurveTo(-112, -184, -40, -196, 20, -190); g.stroke(); g.shadowBlur = 0; }
  g.restore();
}
function drawNumeral(g, ch, x, y, size, col, a) { g.save(); g.globalAlpha = a; g.fillStyle = col; g.textAlign = 'center'; g.font = `${size}px Tiro, serif`; g.shadowColor = col; g.shadowBlur = 18; g.fillText(ch, x, y); g.restore(); }

/* =====================================================================
   Kalki video additions (Dec 2026)
   ===================================================================== */
/* text chip. world:true = sits in the scene (moves with camera) else fixed on screen. at/until = seconds */
FX.label = (o) => ({ d: o.d ?? .9, screen: !o.world, draw(g, t) {
  const a = smooth(o.at ?? 0, (o.at ?? 0) + .6, t) * (o.until ? 1 - smooth(o.until, o.until + .6, t) : 1); if (a <= 0) return;
  const sz = o.size || 40; g.save(); g.globalAlpha = a; g.font = `${sz}px Tiro, serif`; g.textAlign = 'center'; const w = g.measureText(o.text).width;
  if (o.box !== false) { g.fillStyle = 'rgba(8,10,10,.55)'; g.beginPath(); g.roundRect(o.x - w / 2 - 28, o.y - sz * .95, w + 56, sz * 1.6, 16); g.fill(); g.strokeStyle = rgba(o.color || '#f0cf7a', .55); g.lineWidth = 2; g.stroke(); }
  g.shadowColor = o.color || '#f0cf7a'; g.shadowBlur = o.glow ?? 10; g.fillStyle = o.color || '#f6e3a4'; g.fillText(o.text, o.x, o.y); g.restore();
} });
/* a row of simple huts. ruin:true = broken roofs, no light */
FX.village = (o) => ({ d: o.d ?? .42, draw(g, t) {
  const r = rng(o.seed || 12), n = o.n || 6, col = o.color || '#0d0b0a', lit = o.lit || '#ffcf80', S = o.s || 1, wall = o.wall || mixc(col, '#7a6a52', .22), roof = o.roof || mixc(col, '#5a4a30', .12);
  for (let i = 0; i < n; i++) {
    const x = o.x + (i / Math.max(1, n - 1)) * (o.span || 1200) + (r() - .5) * 60, w = (86 + r() * 60) * S, h = (52 + r() * 30) * S, y = o.y + (r() - .5) * 14, fl = .75 + .25 * Math.sin(t * (3 + r() * 3) + i * 2), broken = o.ruin && i % 2, rh = (50 + r() * 16) * S;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + w * .1, y + 2, w * .75, 6 * S, 0, 0, TAU); g.fill();
    const wg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); wg.addColorStop(0, shade(wall, -.25)); wg.addColorStop(.6, wall); wg.addColorStop(1, shade(wall, .1)); g.fillStyle = wg; g.fillRect(x - w / 2, y - h, w, h);
    g.beginPath();
    if (broken) { g.moveTo(x - w * .7, y - h); g.lineTo(x - w * .25, y - h - rh * .8); g.lineTo(x - w * .05, y - h - rh * .35); g.lineTo(x + w * .2, y - h - rh * .55); g.lineTo(x + w * .1, y - h); }
    else { g.moveTo(x - w * .72, y - h + 2); g.quadraticCurveTo(x - w * .25, y - h - rh * .45, x, y - h - rh); g.quadraticCurveTo(x + w * .25, y - h - rh * .45, x + w * .72, y - h + 2); }
    g.closePath(); const rg2 = g.createLinearGradient(0, y - h - rh, 0, y - h); rg2.addColorStop(0, shade(roof, .12)); rg2.addColorStop(1, shade(roof, -.3)); g.fillStyle = rg2; g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.6; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x - w * .8, y - h - rh * (k / 5) * .55 + 6); g.lineTo(x + w * .8, y - h - rh * (k / 5) * .55 + 6); g.stroke(); } g.restore();
    if (!o.ruin) { g.fillStyle = rgba(lit, .85 * fl); g.fillRect(x - 9 * S, y - h * .72, 18 * S, 22 * S); const gl = g.createRadialGradient(x, y - h * .5, 2, x, y - h * .5, 60); gl.addColorStop(0, rgba(lit, .25 * fl)); gl.addColorStop(1, rgba(lit, 0)); g.fillStyle = gl; g.fillRect(x - 60, y - h - 20, 120, 120); }
    else { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x - 8 * S, y - h * .7, 16 * S, 24 * S); }
  }
} });

FX.coins = (o) => ({ d: o.d ?? .66, draw(g, t) {
  const r = rng(o.seed || 8), n = o.n || 60, x0 = o.x0 ?? 0, x1 = o.x1 ?? FW, y0 = o.y0 ?? -60, y1 = o.y1 ?? FH + 40;
  for (let i = 0; i < n; i++) { const bx = lerp(x0, x1, r()), sp = 120 + r() * 160, off = r() * 2000, y = y0 + ((t * sp + off) % (y1 - y0)), x = bx + Math.sin(t * 1.3 + i) * 20, rr = (9 + r() * 10) * (o.s || 1), sq = Math.abs(Math.cos(t * (2 + r() * 3) + i));
    g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, 0, rr * (.25 + .75 * sq), rr, 0, 0, TAU); g.fillStyle = '#e8c04a'; g.fill(); g.strokeStyle = '#fff3b0'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
} });
FX.coinPile = (o) => ({ d: o.d ?? .55, draw(g, t) {
  const r = rng(o.seed || 5), s = o.s || 1; g.save(); g.translate(o.x, o.y); g.scale(s, s);
  const rg = g.createRadialGradient(0, -80, 10, 0, -80, 320); rg.addColorStop(0, 'rgba(255,214,110,.5)'); rg.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = rg; g.fillRect(-340, -400, 680, 520);
  for (let row = 0; row < 7; row++) for (let i = 0; i < 16 - row * 2; i++) { const x = (i - (15 - row * 2) / 2) * 24 + (r() - .5) * 8, y = -row * 15 + (r() - .5) * 6; g.beginPath(); g.ellipse(x, y, 17, 9, 0, 0, TAU); g.fillStyle = r() > .5 ? '#e8c04a' : '#c9982a'; g.fill(); g.strokeStyle = '#fff0a8'; g.lineWidth = 1.2; g.stroke(); }
  g.restore();
} });
FX.petals = (o = {}) => ({ d: o.d ?? .66, draw(g, t) {
  const r = rng(o.seed || 21), n = o.n || 60, span = 2600, cols = o.colors || ['#f6c8d4', '#fff0e0', '#f0cf7a', '#e8a0b8'];
  for (let i = 0; i < n; i++) { const vx = (o.vx ?? 120) * (.6 + r() * .8), x = ((r() * span + t * vx) % span) - 350, y = r() * FH * 1.1 - 50 + Math.sin(t * 1.2 + i) * 40 + t * (o.vy ?? 20) * (.5 + r()), yy = ((y % (FH + 100)) + FH + 100) % (FH + 100) - 50, sz = (7 + r() * 9) * (o.s || 1), rot = t * (1 + r() * 2) + i;
    g.save(); g.translate(x, yy); g.rotate(rot); g.scale(1, .55 + .45 * Math.abs(Math.sin(rot * 1.3))); g.beginPath(); g.ellipse(0, 0, sz, sz * .5, 0, 0, TAU); g.fillStyle = rgba(cols[i % cols.length], .85); g.fill(); g.restore(); }
} });
/* the four yugas as arcs in the ratio 4:3:2:1. ptr = keyframes [[t,deg]] of the pointer (0 = start of Satya, 360 = end of Kali) */
FX.yuga = (o) => ({ d: o.d ?? .4, draw(g, t) {
  const R = o.r || 380, a = (o.a ?? 1) * (o.fade ? clamp((t - o.fade[0]) / (o.fade[1] - o.fade[0])) : 1); if (a <= 0) return;
  const parts = [['सतयुग', 144, '#f0cf7a'], ['त्रेता', 108, '#cfd6e0'], ['द्वापर', 72, '#c0773e'], ['कलियुग', 36, '#7c7a76']], p = o.ptr ? keyAt(o.ptr, t, 342) : 342;
  g.save(); g.translate(o.x, o.y); g.globalAlpha = a; g.rotate(t * .02); let s = 0;
  parts.forEach(([nm, sp, c]) => { const a0 = (s - 90) * Math.PI / 180, a1 = (s + sp - 90) * Math.PI / 180, on = p >= s && p <= s + sp; g.lineCap = 'butt';
    g.strokeStyle = rgba(c, on ? .95 : .5); g.lineWidth = on ? 38 : 26; if (on) { g.shadowColor = c; g.shadowBlur = 30; } g.beginPath(); g.arc(0, 0, R, a0 + .012, a1 - .012); g.stroke(); g.shadowBlur = 0;
    if (o.labels !== false) { const am = (a0 + a1) / 2; g.save(); g.translate(Math.cos(am) * (R + 62), Math.sin(am) * (R + 62)); g.rotate(-t * .02); g.font = '34px Tiro, serif'; g.textAlign = 'center'; g.fillStyle = rgba(c, on ? 1 : .7); g.fillText(nm, 0, 10); g.restore(); }
    s += sp; });
  g.strokeStyle = rgba('#f5efd6', .25); g.lineWidth = 1.6; for (const k of [.82, .7]) { g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.stroke(); }
  const pa = (p - 90) * Math.PI / 180; g.strokeStyle = '#fff3c4'; g.lineWidth = 5; g.shadowColor = '#fff3c4'; g.shadowBlur = 18; g.beginPath(); g.moveTo(Math.cos(pa) * R * .28, Math.sin(pa) * R * .28); g.lineTo(Math.cos(pa) * (R - 24), Math.sin(pa) * (R - 24)); g.stroke();
  g.beginPath(); g.arc(Math.cos(pa) * (R - 24), Math.sin(pa) * (R - 24), 11, 0, TAU); g.fillStyle = '#fff3c4'; g.fill(); g.restore();
} });
/* sun, moon, Jupiter and the star Pushya move into one tight meeting */
FX.conj = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const u = EASE.io(clamp((t - o.t0) / (o.t1 - o.t0))), cx = o.x, cy = o.y;
  const B = [['सूर्य', '#ffd36a', -520, -150, -60, 0], ['चंद्र', '#eef0e0', 520, -200, -20, 0], ['बृहस्पति', '#e0b070', -420, 200, 20, 0], ['पुष्य', '#ffffff', 450, 170, 62, 0]];
  const lg = g.createRadialGradient(cx, cy, 10, cx, cy, 420 * u + 40); lg.addColorStop(0, rgba('#fff2c0', .55 * u)); lg.addColorStop(1, rgba('#fff2c0', 0)); g.fillStyle = lg; g.fillRect(cx - 500, cy - 500, 1000, 1000);
  B.forEach(([nm, c, sx, sy, ex], i) => { const x = lerp(cx + sx, cx + ex * 1.7, u), y = lerp(cy + sy, cy - 4, u), r = [46, 40, 32, 18][i];
    const rg = g.createRadialGradient(x, y, r * .3, x, y, r * 3.4); rg.addColorStop(0, rgba(c, .7)); rg.addColorStop(1, rgba(c, 0)); g.fillStyle = rg; g.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
    if (i === 3) { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 16; k++) { const rr = k % 2 ? r * .45 : r * 1.5, an = k / 16 * TAU + t * .2; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); }
    else { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); if (i === 2) { g.strokeStyle = 'rgba(150,90,40,.5)'; g.lineWidth = 4; for (const k of [-.4, 0, .4]) { g.beginPath(); g.moveTo(x - r * .9, y + k * r); g.lineTo(x + r * .9, y + k * r); g.stroke(); } } if (i === 1) { g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.arc(x + 9, y - 4, r * .8, 0, TAU); g.fill(); } }
    g.font = '34px Tiro, serif'; g.textAlign = 'center'; g.fillStyle = rgba('#fff2c0', .9); g.fillText(nm, x, y + r + 46 + (i % 2) * 34); });
} });
/* a long bar of years: marks = [{u:0..1, text, at}] ; fill = [t0,t1,uEnd] */
FX.timebar = (o) => ({ d: o.d ?? .9, screen: true, draw(g, t) {
  const x0 = o.x0 ?? 220, x1 = o.x1 ?? 1700, y = o.y ?? 540, a = smooth(o.at ?? 0, (o.at ?? 0) + .6, t); if (a <= 0) return; g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(8,10,10,.5)'; g.beginPath(); g.roundRect(x0 - 60, y - 190, x1 - x0 + 120, 330, 24); g.fill();
  const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#7c7a76'); gr.addColorStop(.06, '#7c7a76'); gr.addColorStop(.1, '#c0773e'); gr.addColorStop(1, '#f0cf7a'); g.strokeStyle = 'rgba(255,240,200,.2)'; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  const f = o.fill ? clamp((t - o.fill[0]) / (o.fill[1] - o.fill[0])) * (o.fill[2] ?? 1) : 1; g.strokeStyle = gr; g.lineWidth = 16; g.beginPath(); g.moveTo(x0, y); g.lineTo(lerp(x0, x1, f), y); g.stroke();
  (o.marks || []).forEach(m => { const k = smooth(m.at ?? 0, (m.at ?? 0) + .5, t); if (k <= 0) return; const x = lerp(x0, x1, m.u); g.globalAlpha = a * k; g.strokeStyle = m.color || '#fff3c4'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x, y + 30); g.stroke(); g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fillStyle = m.color || '#fff3c4'; g.fill();
    g.font = `${m.size || 40}px Tiro, serif`; g.textAlign = m.align || 'center'; g.fillStyle = m.color || '#f6e3a4'; g.shadowColor = g.fillStyle; g.shadowBlur = 10; g.fillText(m.text, x, m.below ? y + 90 : y - 62); g.shadowBlur = 0; });
  g.restore();
} });
/* a palm-leaf manuscript; hl = index of the glowing line */
FX.manuscript = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const w = o.w || 760, h = o.h || 300, a = o.fade ? smooth(o.fade[0], o.fade[1], t) : 1; if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(o.x, o.y);
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16); const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#d9c58a'); gr.addColorStop(1, '#a98f54'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#6a5428'; g.lineWidth = 4; g.stroke();
  for (const k of [-1, 1]) { g.beginPath(); g.arc(k * (w / 2 - 70), 0, 12, 0, TAU); g.fillStyle = '#3a2c14'; g.fill(); }
  g.strokeStyle = '#3a2c14'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w / 2 - 20, 0); g.lineTo(w / 2 + 20, 0); g.stroke();
  const rr = rng(4), rows = 5; for (let i = 0; i < rows; i++) { const y = -h / 2 + 46 + i * ((h - 90) / (rows - 1)), hl = i === o.hl; let x = -w / 2 + 120; g.strokeStyle = hl ? '#fff3b8' : 'rgba(58,44,20,.7)'; g.lineWidth = hl ? 5 : 4; if (hl) { g.shadowColor = '#ffe07a'; g.shadowBlur = 20 + 8 * Math.sin(t * 3); } g.lineCap = 'round'; while (x < w / 2 - 120) { const l = 14 + rr() * 34; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); x += l + 10 + rr() * 8; } g.shadowBlur = 0; }
  g.restore();
} });
/* sea with moon-glint */
FX.sea = (o) => ({ d: o.d ?? .35, draw(g, t) {
  const y = o.y ?? 760, gr = g.createLinearGradient(0, y, 0, y + 420); gr.addColorStop(0, o.c1 || '#1d3438'); gr.addColorStop(1, o.c2 || '#050a0c'); g.fillStyle = gr; g.fillRect(-900, y, FW + 1800, 900);
  const r = rng(6); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const yy = y + 12 + r() * 360, k = (yy - y) / 360, x = ((r() * 3200 + t * (14 + 40 * k)) % 3200) - 700, l = 40 + r() * 150 * (.4 + k); g.strokeStyle = rgba(o.glint || '#e8f0d8', (.06 + .2 * r()) * (1 - k * .3)); g.lineWidth = 2 + k * 3; g.beginPath(); g.moveTo(x, yy + Math.sin(t * 1.4 + i) * 3); g.lineTo(x + l, yy + Math.sin(t * 1.4 + i + 1) * 3); g.stroke(); }
  if (o.glow) { const q = o.glow, rg = g.createLinearGradient(q.x - 140, 0, q.x + 140, 0); rg.addColorStop(0, rgba(q.color || '#fff0c8', 0)); rg.addColorStop(.5, rgba(q.color || '#fff0c8', q.a ?? .25)); rg.addColorStop(1, rgba(q.color || '#fff0c8', 0)); g.fillStyle = rg; g.fillRect(q.x - 140, y, 280, 420); }
} });
/* expanding rings (a place on a map, a pulse) */
FX.pulse = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const a = o.fade ? smooth(o.fade[0], o.fade[1], t) : 1; if (a <= 0) return; g.save(); g.globalAlpha = a;
  for (let i = 0; i < 4; i++) { const u = ((t * .5 + i / 4) % 1); g.strokeStyle = rgba(o.color || '#f0cf7a', (1 - u) * .7); g.lineWidth = 3; g.beginPath(); g.arc(o.x, o.y, 20 + u * (o.r || 220), 0, TAU); g.stroke(); }
  g.beginPath(); g.arc(o.x, o.y, 14, 0, TAU); g.fillStyle = o.color || '#f0cf7a'; g.shadowColor = o.color || '#f0cf7a'; g.shadowBlur = 24; g.fill(); g.restore();
} });
/* parched cracked earth */
FX.cracks = (o) => ({ d: o.d ?? .45, draw(g, t) {
  const r = rng(o.seed || 3); g.fillStyle = hgrad(g, 0, FW, o.c1 || '#2a1d12', o.c2 || '#16100a'); const gr = g.createLinearGradient(0, o.y, 0, o.y + 400); gr.addColorStop(0, o.c1 || '#3a2a1a'); gr.addColorStop(1, o.c2 || '#120c08'); g.fillStyle = gr; g.fillRect(-900, o.y, FW + 1800, 900);
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { let x = r() * 2800 - 400, y = o.y + 10 + r() * 360; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - .5) * 120; y += 14 + r() * 40; g.lineTo(x, y); } g.stroke(); }
} });
/* a single lamp whose flame can shrink: lvl = keyframes [[t,0..1]] */
FX.lamp = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const lv = o.lvl ? keyAt(o.lvl, t, 1) : 1, s = o.s || 1, fl = Math.sin(t * 9) * 2 + Math.sin(t * 13) * 1.4;
  g.save(); g.translate(o.x, o.y); g.scale(s, s); const rg = g.createRadialGradient(0, -40, 4, 0, -40, 480 * lv + 30); rg.addColorStop(0, rgba('#ffe29a', .55 * lv)); rg.addColorStop(1, rgba('#ffe29a', 0)); g.fillStyle = rg; g.fillRect(-520, -560, 1040, 1040);
  g.fillStyle = '#b87a30'; g.beginPath(); g.moveTo(-70, -12); g.quadraticCurveTo(0, 56, 70, -12); g.closePath(); g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.stroke();
  const h = 20 + 90 * lv; g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(-16 * (.5 + lv * .5), -12); g.quadraticCurveTo(-24 * lv + fl, -12 - h * .5, fl * 1.5, -12 - h); g.quadraticCurveTo(24 * lv + fl, -12 - h * .5, 16 * (.5 + lv * .5), -12); g.closePath(); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(fl * .5, -12 - h * .3, 6 * lv + 2, h * .25, 0, 0, TAU); g.fill(); g.restore();
} });

/* ---------------- atmosphere + life (Dec 2026 upgrade) ---------------- */
/* drifting smoke columns / haze plumes rising from the ground (burning towns, ash skies) */
FX.smoke = (o = {}) => ({ d: o.d ?? .3, draw(g, t) {
  const r = rng(o.seed || 21), n = o.n || 5, col = o.color || '#3a3530', H = o.h || 520, a = o.a ?? .32;
  for (let i = 0; i < n; i++) { const bx = (o.x ?? 200) + (i + r() * .6) * ((o.span ?? 1500) / n), per = 16 + r() * 8, ph = r(), puffs = 14;
    for (let k = 0; k < puffs; k++) { const u = (((t / per) + ph + k / puffs) % 1), y = (o.y ?? 860) - u * H, x = bx + Math.sin(u * 5 + i * 2 + t * .2) * 34 * u + (o.wind ?? 30) * u * u * 4, rad = 26 + u * 120, al = a * Math.sin(Math.min(1, u * 1.1) * Math.PI) * (1 - u * .4);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, rgba(col, al)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }
} });
/* near-camera floating dust + soft bokeh discs. Gives depth and a filmic feel. Put it at d .9 */
FX.dust = (o = {}) => ({ d: o.d ?? .92, draw(g, t) {
  const r = rng(o.seed || 77), n = o.n || 34, col = o.color || '#fff0d0';
  for (let i = 0; i < n; i++) { const bx = -300 + r() * 2500, by = -100 + r() * 1300, sz = 2 + r() * (o.size || 7), ph = r() * 9, sp = .3 + r() * .7;
    const x = bx + Math.sin(t * .25 * sp + ph) * 60 + t * (o.wind ?? 8) * sp, y = by + Math.cos(t * .21 * sp + ph) * 40 - t * (o.rise ?? 5) * sp, xx = ((x + 400) % 2700 + 2700) % 2700 - 400, yy = ((y + 200) % 1500 + 1500) % 1500 - 200;
    const al = (o.a ?? .16) * (.4 + .6 * (.5 + .5 * Math.sin(t * .9 * sp + ph))); const rg = g.createRadialGradient(xx, yy, 0, xx, yy, sz * 2.2); rg.addColorStop(0, rgba(col, al)); rg.addColorStop(.6, rgba(col, al * .55)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.beginPath(); g.arc(xx, yy, sz * 2.2, 0, TAU); g.fill(); }
} });
/* rain: slanted streaks that fall in screen space, with splashes on the ground line */
FX.rain = (o = {}) => ({ d: o.d ?? .8, screen: true, draw(g, t) {
  const r = rng(o.seed || 31), n = o.n || 220, ang = o.angle ?? .16, len = o.len || 46, sp = o.speed || 1400, col = o.color || '#cfe0ff';
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x0 = r() * 2300 - 200, ph = r(), z = .5 + r() * .8, per = FH * 1.25 / (sp * z), u = (t / per + ph) % 1, y = -80 + u * (FH * 1.25), x = x0 + y * Math.tan(ang) * -1;
    g.strokeStyle = rgba(col, (o.a ?? .38) * z * .8); g.lineWidth = 1.2 * z + .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.sin(ang) * len * z, y + Math.cos(ang) * len * z); g.stroke(); }
  g.restore();
} });
/* bare dead tree with forking branches (drought, ruined land) */
FX.deadTree = (o) => ({ d: o.d ?? .4, draw(g, t) {
  const r = rng(o.seed || 8), s = o.s || 1, col = o.color || '#1a1410';
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s); g.strokeStyle = col; g.lineCap = 'round';
  const br = (x, y, ang, len, w, depth) => { const sw = Math.sin(t * .6 + depth * 1.3 + x * .01) * .012 * (6 - depth), a2 = ang + sw, x2 = x + Math.sin(a2) * len, y2 = y - Math.cos(a2) * len; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (r() - .5) * len * .2, (y + y2) / 2, x2, y2); g.stroke();
    if (depth > 0) { const k = 2 + (r() < .35 ? 1 : 0); for (let i = 0; i < k; i++) br(x2, y2, a2 + (i - (k - 1) / 2) * (.55 + r() * .3) + (r() - .5) * .25, len * (.68 + r() * .12), Math.max(1.6, w * .66), depth - 1); } };
  br(0, 0, 0, (o.h || 300) * .42, 26, 5); g.restore();
} });
/* long soft light shaft from a window / sky gap onto the actors' plane */
FX.shaft = (o) => ({ d: o.d ?? .4, draw(g, t) {
  const col = o.color || '#fff0c8', fl = .8 + .2 * Math.sin(t * .7), x0 = o.x, w0 = o.w0 || 60, w1 = o.w1 || 360, y0 = o.y0 ?? -100, y1 = o.y1 ?? 1000, sk = o.skew ?? 160;
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, rgba(col, (o.a ?? .2) * fl)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr;
  g.beginPath(); g.moveTo(x0 - w0, y0); g.lineTo(x0 + w0, y0); g.lineTo(x0 + sk + w1, y1); g.lineTo(x0 + sk - w1, y1); g.closePath(); g.fill(); g.restore();
} });

/* =====================================================================
   Night-village / vedic-hall layers (Dec 2026, Indra Short): thatched hut, spiked fence, lit hall with arch and pillars,
   hanging diya lamps, faceted peak, palm-leaf manuscript stack, warm bokeh, falling hair, rope, and a writhing curse.
   ===================================================================== */
/* thatched round hut: conical straw roof with a gold lip, warm arched door (o.fig: a small figure stands in it), door light spilling on the ground */
FX.hut = (o) => ({ d: o.d ?? .42, draw(g, t) {
  const s = o.s || 1, wall = o.wall || '#4a3426', roof = o.roof || '#b08a34', lit = o.lit || '#ffb85a', a = o.a ?? 1, fl = .88 + .12 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1), dx = o.doorX ?? 70, on = o.lit === false ? 0 : 1;
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s); g.globalAlpha = a;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 4, 330, 16, 0, 0, TAU); g.fill();
  const wg = g.createLinearGradient(-215, 0, 215, 0); wg.addColorStop(0, shade(wall, -.35)); wg.addColorStop(.6, wall); wg.addColorStop(1, shade(wall, .12)); g.fillStyle = wg; g.fillRect(-215, -200, 430, 200);
  g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = -3; i <= 3; i++) g.fillRect(i * 58 - 2, -200, 4, 200);
  if (on) { /* door */
    g.beginPath(); g.moveTo(dx - 40, 0); g.lineTo(dx - 40, -96); g.arc(dx, -96, 40, Math.PI, 0); g.lineTo(dx + 40, 0); g.closePath();
    const dg = g.createLinearGradient(0, -140, 0, 0); dg.addColorStop(0, rgba(lit, .95 * fl)); dg.addColorStop(1, rgba(shade(lit, -.25), .9 * fl)); g.fillStyle = dg; g.fill(); g.strokeStyle = rgba('#ffe8b0', .5); g.lineWidth = 3; g.stroke();
    if (o.fig) { g.save(); g.translate(dx, 0); g.fillStyle = 'rgba(40,18,8,.92)'; g.beginPath(); g.arc(0, -98, 11, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-14, -84); g.lineTo(14, -84); g.lineTo(24, 0); g.lineTo(-24, 0); g.closePath(); g.fill(); g.restore(); }
  }
  /* roof */
  g.beginPath(); g.moveTo(-318, -186); g.quadraticCurveTo(-160, -296, -12, -440); g.lineTo(12, -440); g.quadraticCurveTo(160, -296, 318, -186); g.quadraticCurveTo(0, -158, -318, -186); g.closePath();
  const rg = g.createLinearGradient(-318, 0, 318, 0); rg.addColorStop(0, shade(roof, -.5)); rg.addColorStop(.55, shade(roof, -.15)); rg.addColorStop(1, shade(roof, .18)); g.fillStyle = rg; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(50,30,6,.38)'; g.lineWidth = 2; for (let i = -16; i <= 16; i++) { g.beginPath(); g.moveTo(i * .9, -440); g.quadraticCurveTo(i * 9, -300, i * 20, -170); g.stroke(); }
  g.strokeStyle = 'rgba(255,225,150,.14)'; for (let i = -15; i <= 15; i += 2) { g.beginPath(); g.moveTo(i * .9 + 4, -436); g.quadraticCurveTo(i * 9 + 4, -300, i * 20 + 5, -170); g.stroke(); } g.restore();
  g.strokeStyle = rgba('#f0cf7a', .8); g.lineWidth = 4; g.beginPath(); g.moveTo(-318, -186); g.quadraticCurveTo(0, -158, 318, -186); g.stroke();
  g.strokeStyle = '#6a4a1a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -438); g.lineTo(-18, -490); g.moveTo(10, -438); g.lineTo(22, -488); g.stroke();
  g.restore();
  if (on) { /* light spill */
    g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s); g.globalCompositeOperation = 'lighter';
    const sg = g.createRadialGradient(dx, -60, 10, dx, -60, 280); sg.addColorStop(0, rgba(lit, .30 * fl * a)); sg.addColorStop(1, rgba(lit, 0)); g.fillStyle = sg; g.fillRect(dx - 300, -360, 600, 420); g.restore();
  }
} });
/* row of sharp stakes along the ground (the compound fence) */
FX.fence = (o) => ({ d: o.d ?? .56, draw(g, t) {
  const r = rng(o.seed || 3), x0 = o.x0 ?? -700, x1 = o.x1 ?? 2700, step = o.step || 34, h = o.h || 74; g.fillStyle = o.color || '#05080c'; g.strokeStyle = rgba(o.rim || '#8aa0c0', .28); g.lineWidth = 1.6;
  for (let x = x0; x < x1; x += step) { const hh = h * (.62 + r() * .6), lean = (r() - .5) * 8; g.beginPath(); g.moveTo(x, o.y + 8); g.lineTo(x + step * .28 + lean, o.y - hh); g.lineTo(x + step * .56, o.y + 8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + step * .28 + lean, o.y - hh); g.lineTo(x + step * .56, o.y + 8); g.stroke(); }
  g.fillRect(x0, o.y + 4, x1 - x0, 90);
} });
/* interior wall: blue arch opening, two dark pillars with gold bands, dim floor. Add FX.hangLamp for the warm light. */
FX.hall = (o) => ({ d: o.d ?? .2, draw(g, t) {
  const cx = o.x ?? 960, aw = o.archW ?? 330, top = o.archTop ?? 170, floor = o.floor ?? 900, sky = o.sky || ['#3a5c92', '#1c2f55'];
  const wg = g.createLinearGradient(0, -200, 0, floor + 200); wg.addColorStop(0, '#0f0d0e'); wg.addColorStop(.7, '#1d1613'); wg.addColorStop(1, '#0c0908'); g.fillStyle = wg; g.fillRect(-900, -400, FW + 1800, floor + 1200);
  g.beginPath(); g.moveTo(cx - aw / 2, floor); g.lineTo(cx - aw / 2, top + aw / 2); g.arc(cx, top + aw / 2, aw / 2, Math.PI, 0); g.lineTo(cx + aw / 2, floor); g.closePath();
  const ag = g.createLinearGradient(0, top, 0, floor); ag.addColorStop(0, sky[0]); ag.addColorStop(1, sky[1]); g.fillStyle = ag; g.fill(); g.strokeStyle = rgba('#d9b65c', .35); g.lineWidth = 3; g.stroke();
  g.save(); g.clip(); const r = rng(9); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 16; i++) { g.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .8 + i)); g.beginPath(); g.arc(cx - aw / 2 + r() * aw, top + r() * 420, 1.6 + r() * 1.2, 0, TAU); g.fill(); } g.restore();
  for (const k of [-1, 1]) {
    const px = cx + k * (aw / 2 + 60), pw = 190, x = k < 0 ? px - pw : px;
    const pg = g.createLinearGradient(x, 0, x + pw, 0); pg.addColorStop(0, '#0f1622'); pg.addColorStop(.5, '#17223a'); pg.addColorStop(1, '#0d131f'); g.fillStyle = pg; g.fillRect(x, -300, pw, floor + 300);
    for (const by of (o.bands || [top + 20, top + 330, top + 640])) { const bg = g.createLinearGradient(x, 0, x + pw, 0); bg.addColorStop(0, '#8a6a2a'); bg.addColorStop(.5, '#d9b65c'); bg.addColorStop(1, '#8a6a2a'); g.fillStyle = bg; g.fillRect(x - 14, by, pw + 28, 14); g.fillStyle = 'rgba(255,240,190,.5)'; g.fillRect(x - 14, by, pw + 28, 3); }
  }
  const fg = g.createLinearGradient(0, floor, 0, floor + 300); fg.addColorStop(0, '#1a1210'); fg.addColorStop(1, '#070505'); g.fillStyle = fg; g.fillRect(-900, floor, FW + 1800, 500);
  const rf = g.createLinearGradient(0, floor - 10, 0, floor + 40); rf.addColorStop(0, 'rgba(255,214,140,0)'); rf.addColorStop(.4, 'rgba(255,214,140,.14)'); rf.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = rf; g.fillRect(-900, floor - 10, FW + 1800, 50);
} });
/* hanging brass diya on a chain with a flickering flame and a big soft glow */
FX.hangLamp = (o) => ({ d: o.d ?? .24, draw(g, t) {
  const fl = .86 + .14 * Math.sin(t * 8 + o.x) * Math.sin(t * 3.1), len = o.len || 300, sway = Math.sin(t * .9 + o.x * .01) * 3;
  g.save(); g.translate(o.x + sway, o.y);
  g.strokeStyle = '#6a5426'; g.lineWidth = 3; g.beginPath(); g.moveTo(-sway, -len); g.lineTo(0, 0); g.stroke();
  g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -34, 6, 0, -34, o.r || 340); gl.addColorStop(0, rgba('#ffb85a', .5 * fl)); gl.addColorStop(.4, rgba('#ff9a3a', .17 * fl)); gl.addColorStop(1, rgba('#ff9a3a', 0)); g.fillStyle = gl; g.fillRect(-(o.r || 340), -(o.r || 340) - 34, (o.r || 340) * 2, (o.r || 340) * 2); g.globalCompositeOperation = 'source-over';
  g.beginPath(); g.moveTo(-42, -2); g.quadraticCurveTo(0, 46, 42, -2); g.quadraticCurveTo(0, -12, -42, -2); g.closePath(); const bg = g.createLinearGradient(-42, 0, 42, 0); bg.addColorStop(0, '#6a4a1a'); bg.addColorStop(.5, '#c99a44'); bg.addColorStop(1, '#6a4a1a'); g.fillStyle = bg; g.fill(); g.strokeStyle = rgba('#ffe7a8', .6); g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(-9, -8); g.quadraticCurveTo(-13 + Math.sin(t * 6) * 2, -34 * fl, 0 + Math.sin(t * 5) * 3, -62 * fl); g.quadraticCurveTo(13, -32, 9, -8); g.closePath(); const fg = g.createLinearGradient(0, -62, 0, -6); fg.addColorStop(0, '#fff6c8'); fg.addColorStop(.5, '#ffc75a'); fg.addColorStop(1, '#ff7a28'); g.fillStyle = fg; g.fill();
  g.restore();
} });
/* faceted mountain peak (a lone figure can stand on top): lit right side, dark left side */
FX.peak = (o) => ({ d: o.d ?? .3, draw(g, t) {
  const { x, y } = o, w = o.w || 560, h = o.h || 760, c = o.color || '#101a2c';
  const P = [[x - w, y + h], [x - w * .8, y + h * .42], [x - w * .46, y + h * .26], [x - w * .2, y + h * .06], [x - w * .06, y], [x + w * .1, y + h * .005], [x + w * .22, y + h * .09], [x + w * .5, y + h * .3], [x + w * .84, y + h * .52], [x + w, y + h]];
  g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = c; g.fill();
  g.beginPath(); g.moveTo(x + w * .1, y + h * .005); P.slice(6).forEach(([a, b]) => g.lineTo(a, b)); g.lineTo(x + w * .2, y + h); g.lineTo(x + w * .02, y + h * .5); g.closePath(); g.fillStyle = shade(c, .09); g.fill();
  g.beginPath(); g.moveTo(x - w * .06, y); g.lineTo(x + w * .1, y + h * .005); g.lineTo(x + w * .02, y + h * .5); g.lineTo(x - w * .3, y + h); g.lineTo(x - w * .4, y + h * .5); g.lineTo(x - w * .2, y + h * .06); g.closePath(); g.fillStyle = shade(c, -.1); g.fill();
  g.strokeStyle = rgba(o.rim || '#9ab0d0', .22); g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - w * .06, y); g.lineTo(x + w * .1, y + h * .005); g.lineTo(x + w * .22, y + h * .09); g.lineTo(x + w * .5, y + h * .3); g.stroke();
} });
/* stack of palm-leaf manuscript pages with Devanagari lines, string holes and strings. hl = highlighted page (from hlAt). speed = scroll px/s */
const RV_LINES = ['अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम्', 'होतारं रत्नधातमम्', 'इन्द्रं मित्रं वरुणमग्निमाहुः', 'एकं सद्विप्रा बहुधा वदन्ति', 'इन्द्राय गाव आशिरं दुदुह्रे', 'वज्रिणं शतक्रतुं पुरन्दरम्'];
FX.leafScroll = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const w = o.w || 1100, rh = o.rh || 170, gap = 12, step = rh + gap, lines = o.lines || RV_LINES, off = ((o.speed || 0) * t) % (step * 2), n = Math.ceil(1500 / step) + 2, a = o.fade ? smooth(o.fade[0], o.fade[1], t) : 1; if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(o.x, o.y); g.rotate(o.rot || 0);
  const hlOn = o.hl !== undefined && t >= (o.hlAt ?? 0);
  for (let i = -2; i < n; i++) {
    const y = i * step - off - 700, ix = i + Math.round((o.speed || 0) * t / step) * 0, x = (i % 2 ? 50 : -30) - w / 2, ww = w - (i % 2 ? 100 : 40), idx = (((i + Math.floor(((o.speed || 0) * t) / step)) % 6) + 6) % 6;
    const hl = hlOn && (o.speed ? idx === o.hl : i === o.hl);
    g.beginPath(); g.roundRect(x, y, ww, rh, rh * .46); const lg = g.createLinearGradient(0, y, 0, y + rh); lg.addColorStop(0, hl ? '#f4e2a2' : '#d8c590'); lg.addColorStop(1, hl ? '#d8b866' : '#a88f56'); g.fillStyle = lg; g.fill(); g.strokeStyle = 'rgba(60,40,12,.55)'; g.lineWidth = 3; g.stroke();
    g.save(); g.shadowColor = hl ? '#ffe07a' : 'transparent'; g.shadowBlur = hl ? 24 + 8 * Math.sin(t * 3) : 0; g.fillStyle = hl ? '#2a1a06' : 'rgba(58,40,16,.82)'; g.font = `${Math.round(rh * .21)}px Tiro, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(lines[idx % lines.length], x + ww / 2, y + rh * .36); g.fillText(lines[(idx + 3) % lines.length], x + ww / 2, y + rh * .68); g.restore();
  }
  g.strokeStyle = 'rgba(40,26,10,.7)'; g.lineWidth = 3; for (const sx of [-w * .27, w * .27]) { g.beginPath(); g.moveTo(sx, -900); g.lineTo(sx, 1400); g.stroke(); for (let i = -2; i < n; i++) { g.fillStyle = '#1c1208'; g.beginPath(); g.arc(sx, i * step - off - 700 + rh / 2, 9, 0, TAU); g.fill(); } }
  g.restore();
} });
/* big soft warm light discs drifting (out-of-focus lamps) */
FX.bokeh = (o = {}) => ({ d: o.d ?? .7, draw(g, t) {
  const r = rng(o.seed || 5), n = o.n || 14, x0 = o.x0 ?? 600, x1 = o.x1 ?? 1320, y0 = o.y0 ?? 100, y1 = o.y1 ?? 900; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0) + Math.sin(t * .25 + i) * 22, y = y0 + r() * (y1 - y0) + Math.cos(t * .21 + i * 1.7) * 16, rad = 22 + r() * 54, al = (o.a ?? .1) * (.5 + r() * .8) * (.75 + .25 * Math.sin(t * .9 + i * 2));
    const gr = g.createRadialGradient(x, y, rad * .2, x, y, rad); gr.addColorStop(0, rgba(o.color || '#ffc878', al)); gr.addColorStop(.8, rgba(o.color || '#ffc878', al * .8)); gr.addColorStop(1, rgba(o.color || '#ffc878', 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); }
  g.restore();
} });
/* cut hair strands tumbling down from a head (shaving) */
FX.hairFall = (o) => ({ d: o.d ?? .8, draw(g, t) {
  const r = rng(o.seed || 7), n = o.n || 46; g.save(); g.strokeStyle = o.color || '#0d0907'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const tt = t - o.t0 - r() * (o.span || .7), x0 = o.x + (r() - .5) * (o.spread || 120), y0 = o.y + r() * 30, vx = (r() - .5) * 150, sp = r() * 6.28; if (tt < 0) continue;
    const x = x0 + vx * tt + Math.sin(tt * 4 + sp) * 16, y = y0 + 30 * tt + 360 * tt * tt, al = 1 - smooth(1.0, 1.6, tt); if (al <= 0) continue; g.globalAlpha = al; g.save(); g.translate(x, y); g.rotate(Math.sin(tt * 3 + sp) * 1.1 + sp * .2); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -14 - r() * 8, 26, 0); g.stroke(); g.restore(); }
  g.restore();
} });
/* rope coils that wrap a standing body from y (top) to y+h, one after another; ends in a tail */
FX.rope = (o) => ({ d: o.d ?? .62, draw(g, t) {
  const u = clamp((t - o.t0) / (o.dur || 1.6)); if (u <= 0) return; const n = o.n || 7, col = o.color || '#c49a52', hw = o.w || 110; g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const p = clamp(u * n - i); if (p <= 0) continue; const y = o.y + i * ((o.h || 380) / (n - 1)), sw = Math.sin(i * 1.7) * 6;
    g.strokeStyle = shade(col, -.45); g.lineWidth = 15; g.beginPath(); g.ellipse(o.x, y, hw * p, 15, sw * .01, Math.PI * .02, Math.PI * (.02 + .96 * p)); g.stroke();
    g.strokeStyle = col; g.lineWidth = 11; g.beginPath(); g.ellipse(o.x, y - 2, hw * p, 15, sw * .01, Math.PI * .02, Math.PI * (.02 + .96 * p)); g.stroke();
    g.strokeStyle = rgba('#fff0c8', .3); g.lineWidth = 2; g.beginPath(); g.ellipse(o.x, y - 5, hw * p, 15, sw * .01, Math.PI * .1, Math.PI * (.02 + .9 * p)); g.stroke(); }
  if (u > .9) { const k = smooth(.9, 1, u); g.strokeStyle = col; g.lineWidth = 11; g.beginPath(); g.moveTo(o.x + hw * .7, o.y + (o.h || 380) + 4); g.quadraticCurveTo(o.x + hw * .9, o.y + (o.h || 380) + 50 * k, o.x + hw * .6 + Math.sin(t * 2) * 6, o.y + (o.h || 380) + 100 * k); g.stroke(); }
  g.restore();
} });
/* a writhing red-violet curse from a hand to a victim: jagged ribbons, sparks and a closing sigil ring */
FX.curse = (o) => ({ d: o.d ?? .74, draw(g, t) {
  const u = t - o.t0, D = o.dur || 2; if (u < 0 || u > D + .6) return; const a = smooth(0, .25, u) * (1 - smooth(D, D + .6, u)), [x0, y0] = o.from, [x1, y1] = o.to, col = o.color || '#ff3a4a', len = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / len, ny = (x1 - x0) / len, reach = smooth(0, .5, u);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 28; i++) { const s = i / 28 * reach, amp = Math.sin(s / Math.max(.01, reach) * Math.PI) * (46 + k * 20), w = (noise1(i * .55 + t * 6 + k * 9) - .5) * 2 * amp, x = lerp(x0, x1, s) + nx * w, y = lerp(y0, y1, s) + ny * w; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.shadowColor = col; g.shadowBlur = 24; g.strokeStyle = rgba(k === 0 ? '#ffffff' : col, a * (k === 0 ? .9 : .55)); g.lineWidth = k === 0 ? 3 : 9 - k * 2.5; g.stroke(); }
  g.shadowBlur = 0; const rr = rng(4); for (let i = 0; i < 26; i++) { const ph = (u * 1.3 + rr()) % 1, s = reach * ph, x = lerp(x0, x1, s) + nx * (rr() - .5) * 120 * Math.sin(ph * Math.PI), y = lerp(y0, y1, s) + ny * (rr() - .5) * 120 * Math.sin(ph * Math.PI) - ph * 30; g.fillStyle = rgba('#ffd0c8', a * (1 - ph)); g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); }
  if (reach > .85) { const q = smooth(.5, 1.4, u), R = 70 + 50 * q; g.strokeStyle = rgba(col, a * .8); g.lineWidth = 4; g.beginPath(); g.ellipse(x1, y1, R, R * .9, 0, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 1.4; g.beginPath(); g.moveTo(x1 + Math.cos(an) * R * .7, y1 + Math.sin(an) * R * .63); g.lineTo(x1 + Math.cos(an) * R * 1.08, y1 + Math.sin(an) * R * .97); g.stroke(); }
    const rg = g.createRadialGradient(x1, y1, 4, x1, y1, 240); rg.addColorStop(0, rgba(col, .42 * a)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(x1 - 240, y1 - 240, 480, 480); }
  g.restore();
} });

/* =====================================================================
   Valmiki / Ratnakar pack (Dec 2026, `valmiki-ratnakar-short-form/`): domed tree silhouettes, perspective road, hut interior + hearth,
   ant-hill (grows, ants crawl on it), rising name-of-Ram text, sun + river, time-lapse sky, study room with palm-leaf stacks and a clay lamp,
   a dropped axe and a traveller's left-behind things, birds.
   ===================================================================== */
/* a row of tall rounded tree domes (the "jungle wall" behind a road). o: y (base), h, n, color, hi, seed, d */
FX.canopy = (o) => ({ d: o.d ?? .3, draw(g, t) {
  const r = rng(o.seed || 4), col = o.color || '#241a2c', hi = o.hi || shade(col, .14), y = o.y, hs = o.h || 300, n = o.n || 12, x0 = -760, span = 3500 / n, B = [];
  for (let i = 0; i < n; i++) B.push({ x: x0 + i * span + r() * span * .6, w: span * (.8 + r() * .7), h: hs * (.55 + r() * .6) });
  g.save(); g.fillStyle = shade(col, -.25); B.forEach(b => g.fillRect(b.x - 9, y - 40, 18, 160));
  B.forEach((b, i) => { const sw = Math.sin(t * .5 + i) * 3;
    g.beginPath(); g.moveTo(b.x - b.w * .5, y + 12); g.bezierCurveTo(b.x - b.w * .66 + sw, y - b.h * .45, b.x - b.w * .34, y - b.h - 8, b.x + sw, y - b.h); g.bezierCurveTo(b.x + b.w * .34, y - b.h - 8, b.x + b.w * .66 + sw, y - b.h * .45, b.x + b.w * .5, y + 12); g.closePath();
    const gr = g.createLinearGradient(b.x - b.w * .5, 0, b.x + b.w * .5, 0); gr.addColorStop(0, hi); gr.addColorStop(.45, col); gr.addColorStop(1, shade(col, -.2)); g.fillStyle = gr; g.fill(); });
  g.fillStyle = col; g.fillRect(x0 - 200, y, 4400, 900); g.restore();
} });
/* road in perspective: narrow at the horizon y0, wide at the bottom. o: cx, y0, y1, wTop, wBot, c0 (far), c1 (near), edge */
FX.path = (o) => ({ d: o.d ?? .45, draw(g, t) {
  const cx = o.cx ?? 960, y0 = o.y0 ?? 780, y1 = o.y1 ?? 1250, wt = o.wTop ?? 220, wb = o.wBot ?? 1700;
  g.beginPath(); g.moveTo(cx - wt / 2, y0); g.lineTo(cx + wt / 2, y0); g.lineTo(cx + wb / 2, y1); g.lineTo(cx - wb / 2, y1); g.closePath();
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, o.c0 || '#5a6074'); gr.addColorStop(1, o.c1 || '#2a3042'); g.fillStyle = gr; g.fill();
  g.save(); g.clip(); const r = rng(11); for (let i = 0; i < 40; i++) { const u = r(), y = lerp(y0, y1, u * u), w = lerp(wt, wb, u * u); g.fillStyle = r() < .5 ? 'rgba(0,0,0,.14)' : rgba(o.edge || '#fff0d0', .05); g.beginPath(); g.ellipse(cx + (r() - .5) * w * .8, y, (30 + r() * 90) * (.3 + u), 2 + u * 6, 0, 0, TAU); g.fill(); }
  const eg = g.createLinearGradient(cx - wb / 2, 0, cx + wb / 2, 0); eg.addColorStop(0, 'rgba(0,0,0,.25)'); eg.addColorStop(.2, 'rgba(0,0,0,0)'); eg.addColorStop(.8, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = eg; g.fillRect(cx - wb / 2, y0, wb, y1 - y0); g.restore();
  g.strokeStyle = rgba(o.edge || '#c8d0e8', .22); g.lineWidth = 3; g.beginPath(); g.moveTo(cx - wt / 2, y0); g.lineTo(cx - wb / 2, y1); g.moveTo(cx + wt / 2, y0); g.lineTo(cx + wb / 2, y1); g.stroke();
} });
/* black birds gliding across the sky */
FX.birds = (o = {}) => ({ d: o.d ?? .12, draw(g, t) {
  const r = rng(o.seed || 5), n = o.n || 3; g.strokeStyle = o.color || '#0a0e18'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = ((r() * 3000 + t * (o.speed || 30) * (.7 + r() * .6)) % 3200) - 700, y = (o.y ?? 400) + r() * 200 + Math.sin(t * .6 + i) * 14, fl = Math.sin(t * 3.2 + i * 2) * 7, s = 18 + r() * 12;
    g.beginPath(); g.moveTo(x - s, y + fl * .4); g.quadraticCurveTo(x - s * .4, y - 10 - fl, x, y); g.quadraticCurveTo(x + s * .4, y - 10 - fl, x + s, y + fl * .4); g.stroke(); }
} });
/* inside of a mud hut: planked wall, dark beams, floor, clay pots. The fire's light comes from FX.hearth. o: floor, potL, potR */
FX.hutInside = (o = {}) => ({ d: o.d ?? .1, draw(g, t) {
  const fl = .92 + .08 * Math.sin(t * 7) * Math.sin(t * 2.3), fy = o.floor ?? 930, wc = o.wall || ['#2a170e', '#5a3620', '#6f4426'];
  const wg = g.createLinearGradient(0, -300, 0, fy); wg.addColorStop(0, wc[0]); wg.addColorStop(.5, wc[1]); wg.addColorStop(1, wc[2]); g.fillStyle = wg; g.fillRect(-900, -400, FW + 1800, fy + 400);
  for (let y = -120; y < fy; y += 74) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-900, y, FW + 1800, 5); g.fillStyle = 'rgba(255,200,130,.05)'; g.fillRect(-900, y + 5, FW + 1800, 4); }
  for (const bx of [-150, 130]) { g.fillStyle = 'rgba(10,4,2,.45)'; g.fillRect(-900, bx, FW + 1800, 56); }
  const fg = g.createLinearGradient(0, fy, 0, fy + 260); fg.addColorStop(0, '#5a361c'); fg.addColorStop(1, '#1e1008'); g.fillStyle = fg; g.fillRect(-900, fy, FW + 1800, 600);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-900, fy, FW + 1800, 6);
  for (const [px, ps] of [[o.potL ?? 640, 1], [o.potR ?? 1290, .8]]) { g.save(); g.translate(px, fy + 6); g.scale(ps, ps); g.beginPath(); g.moveTo(-34, -20); g.bezierCurveTo(-90, -70, -70, -150, -26, -160); g.lineTo(26, -160); g.bezierCurveTo(70, -150, 90, -70, 34, -20); g.quadraticCurveTo(0, 6, -34, -20); g.closePath(); const pg = g.createRadialGradient(-20, -100, 8, 0, -90, 90); pg.addColorStop(0, '#e8803a'); pg.addColorStop(1, '#8a3a16'); g.fillStyle = pg; g.fill(); g.strokeStyle = 'rgba(40,12,4,.5)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#5a2210'; g.beginPath(); g.ellipse(0, -160, 28, 7, 0, 0, TAU); g.fill(); g.restore(); }
  const vg = g.createRadialGradient(o.lx ?? 960, fy - 120, 120, o.lx ?? 960, fy - 120, 1100); vg.addColorStop(0, 'rgba(255,150,60,' + (.20 * fl) + ')'); vg.addColorStop(.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(-900, -400, FW + 1800, 1800);
} });
/* floor fire: flat stone ring, white-hot core, three flickering tongues, warm additive glow */
FX.hearth = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const s = o.s || 1, fl = .85 + .15 * Math.sin(t * 9 + 1) * Math.sin(t * 3.7); g.save(); g.translate(o.x, o.y); g.scale(s, s);
  g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -60, 10, 0, -60, o.r || 520); gl.addColorStop(0, rgba('#ff9a3a', .55 * fl)); gl.addColorStop(.4, rgba('#ff7a28', .18 * fl)); gl.addColorStop(1, rgba('#ff7a28', 0)); g.fillStyle = gl; g.fillRect(-(o.r || 520), -(o.r || 520) - 60, (o.r || 520) * 2, (o.r || 520) * 2); g.globalCompositeOperation = 'source-over';
  g.beginPath(); g.ellipse(0, 0, 130, 26, 0, 0, TAU); g.fillStyle = '#5a3a24'; g.fill(); g.strokeStyle = 'rgba(255,210,150,.4)'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.ellipse(0, -4, 104, 18, 0, 0, TAU); g.fillStyle = '#2a140a'; g.fill();
  [[-34, 70, 0], [30, 88, 1.7], [0, 118, 3.1]].forEach(([x, h, ph], i) => { const hh = h * fl * (.85 + .15 * Math.sin(t * 8 + ph)), sw = Math.sin(t * 5 + ph) * 8; g.beginPath(); g.moveTo(x - 30, -4); g.quadraticCurveTo(x - 26 + sw * .5, -hh * .5, x + sw, -hh); g.quadraticCurveTo(x + 26 + sw * .5, -hh * .45, x + 30, -4); g.closePath(); const fg = g.createLinearGradient(0, 0, 0, -hh); fg.addColorStop(0, '#fff2b0'); fg.addColorStop(.35, '#ffb030'); fg.addColorStop(1, '#e8501a'); g.fillStyle = fg; g.globalAlpha = i === 2 ? .95 : .8; g.fill(); g.globalAlpha = 1; });
  g.beginPath(); g.ellipse(0, -8, 38, 13, 0, 0, TAU); g.fillStyle = '#fff6d0'; g.fill(); g.restore();
} });
/* the ant-hill: bell-shaped mound with dark pits that grows from `from` to `to` over t0..t0+dur; ants crawl up its face. o.glow: gold light on top */
FX.anthill = (o) => ({ d: o.d ?? .64, draw(g, t) {
  const k = EASE.io(clamp((t - (o.t0 || 0)) / (o.dur || 3))), u = lerp(o.from ?? 0, o.to ?? 1, k); if (u <= .02) return;
  const W0 = o.w || 560, w = W0 * (.55 + .45 * u), h = (o.h || 560) * u, col = o.color || '#c8772e', col2 = shade(col, -.35);
  g.save(); g.translate(o.x, o.y);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 6, w * .62, 20, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-w / 2, 4); g.bezierCurveTo(-w * .46, -h * .38, -w * .27, -h * .94, -w * .09, -h); g.quadraticCurveTo(0, -h * 1.04, w * .09, -h); g.bezierCurveTo(w * .27, -h * .94, w * .46, -h * .38, w / 2, 4); g.quadraticCurveTo(0, 22, -w / 2, 4); g.closePath();
  const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, shade(col, .16)); gr.addColorStop(.5, col); gr.addColorStop(1, col2); g.fillStyle = gr; g.fill();
  g.save(); g.clip(); const r = rng(o.seed || 6), N = Math.round(46 * u);
  for (let i = 0; i < N; i++) { const yy = -r() * h * .96, half = w * .46 * Math.min(1, .35 + (yy / -h) * 0 + (1 - Math.abs(yy) / h) * .75), xx = (r() - .5) * 2 * half * .9, rw = 6 + r() * 12; g.fillStyle = 'rgba(70,32,12,.55)'; g.beginPath(); g.ellipse(xx, yy, rw, rw * .5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,130,.18)'; g.beginPath(); g.ellipse(xx - 1, yy - rw * .35, rw * .8, rw * .22, 0, 0, TAU); g.fill(); }
  const sh = g.createLinearGradient(0, -h, 0, 0); sh.addColorStop(0, 'rgba(255,230,170,.22)'); sh.addColorStop(.5, 'rgba(255,230,170,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = sh; g.fillRect(-w, -h - 20, w * 2, h + 40);
  if (o.ants !== false) { for (let i = 0; i < 22; i++) { const sp = .1 + r() * .12, s = (t * sp + r()) % 1, side = (r() - .5) * 1.7, yy = -h * (.04 + s * .92), half = w * .5 * (1 - s * .93), xx = side * half * .86 + Math.sin(t * 3 + i) * 3, a = Math.min(1, s * 10) * (1 - smooth(.9, 1, s)), sz = 5 + r() * 3;
      g.save(); g.translate(xx, yy); g.globalAlpha = a; g.fillStyle = '#1a0e08'; g.strokeStyle = '#1a0e08'; g.lineWidth = 1.4; for (let l = -1; l <= 1; l++) { const lg = Math.sin(t * 14 + i + l) * 2; g.beginPath(); g.moveTo(-2, l * 3); g.lineTo(-sz - 3, l * 5 + lg); g.moveTo(2, l * 3); g.lineTo(sz + 3, l * 5 - lg); g.stroke(); } g.beginPath(); g.ellipse(0, 0, 2.4, sz, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -sz - 2, 2.6, 2.6, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, sz + 3, 3.2, 4.4, 0, 0, TAU); g.fill(); g.restore(); } }
  g.restore();
  g.strokeStyle = rgba('#3a1a08', .85); g.lineWidth = 3; g.stroke();
  if (o.glow) { g.globalCompositeOperation = 'lighter'; const q = (o.glow === true ? 1 : o.glow) * (.8 + .2 * Math.sin(t * 2)), rg = g.createRadialGradient(0, -h * .86, 6, 0, -h * .86, 320); rg.addColorStop(0, rgba('#ffd98a', .45 * q * smooth(.5, 1, u))); rg.addColorStop(1, rgba('#ffd98a', 0)); g.fillStyle = rg; g.fillRect(-340, -h * .86 - 340, 680, 680); }
  g.restore();
} });
/* the name of Ram rising like smoke, soft and golden. o: x, y, text, t0, n, rise, spread, size, life */
FX.nameRise = (o) => ({ d: o.d ?? .9, draw(g, t) {
  const tt = t - (o.t0 || 0); if (tt < 0) return; const n = o.n || 7, life = o.life || 3.4; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = o.glowColor || '#ffcf6a'; g.shadowBlur = 22;
  for (let i = 0; i < n; i++) { const ph = tt - i * life / n; if (ph < 0) continue; const u = (ph % life) / life, a = Math.sin(u * Math.PI) * (o.a ?? .85) * (o.fade ? smooth(o.fade[0], o.fade[1], t) : 1), sc = .75 + .5 * ((i * 37) % 10) / 10, sp = o.spread || 90;
    g.globalAlpha = a; g.font = `${Math.round((o.size || 70) * sc)}px Tiro, serif`; g.fillStyle = o.color || '#ffe8a8'; g.fillText(o.text, o.x + Math.sin(u * 5 + i * 2.1) * sp * .5 + ((i % 3) - 1) * sp * .7, o.y - u * (o.rise || 460)); }
  g.restore();
} });
/* large soft sun disc with halo (low on the horizon) */
FX.sun = (x, y, r, d = .04, o = {}) => ({ d, draw(g, t) {
  const col = o.color || '#fff4cf', k = 1 + Math.sin(t * .7) * .015; let rg = g.createRadialGradient(x, y, r * .5, x, y, r * (o.halo || 4.2)); rg.addColorStop(0, rgba(col, .55)); rg.addColorStop(.35, rgba(o.halo2 || '#ffd09a', .22)); rg.addColorStop(1, rgba('#ffd09a', 0)); g.fillStyle = rg; g.fillRect(x - r * 4.4, y - r * 4.4, r * 8.8, r * 8.8);
  rg = g.createRadialGradient(x - r * .2, y - r * .2, r * .1, x, y, r * k); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.7, col); rg.addColorStop(1, shade(col, -.06)); g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.fillStyle = rg; g.fill();
} });
/* water with a sun glare column and white shimmer dashes. o: y, c0, c1, sunX, glare */
FX.water = (o) => ({ d: o.d ?? .35, draw(g, t) {
  const gr = g.createLinearGradient(0, o.y, 0, o.y + 420); gr.addColorStop(0, o.c0 || '#e8a79a'); gr.addColorStop(1, o.c1 || '#7a5a7e'); g.fillStyle = gr; g.fillRect(-900, o.y, FW + 1800, 900);
  const sx = o.sunX ?? 960; g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createLinearGradient(0, o.y, 0, o.y + 420); gl.addColorStop(0, rgba('#fff0c0', (o.glare ?? .55))); gl.addColorStop(1, rgba('#fff0c0', 0)); g.fillStyle = gl; g.beginPath(); g.moveTo(sx - 70, o.y); g.lineTo(sx + 70, o.y); g.lineTo(sx + 340, o.y + 420); g.lineTo(sx - 340, o.y + 420); g.closePath(); g.fill(); g.restore();
  const r = rng(13); g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const u = r(), y = o.y + 8 + u * u * 400, w = 30 + r() * 120 * (.4 + u), x = -700 + r() * 3300 + Math.sin(t * .6 + i) * 24, a = (.25 + r() * .5) * (.6 + .4 * Math.sin(t * 1.4 + i * 1.9)); g.strokeStyle = rgba('#ffffff', a); g.lineWidth = 2 + u * 3; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); }
} });
/* time-lapse sky: sun and moon cross three times and the light cycles dark/bright over the shot. o: t0, cycles, per (seconds per cycle) */
FX.skyCycle = (o = {}) => ({ d: o.d ?? .02, draw(g, t) {
  const per = o.per || 1.5, tt = t - (o.t0 || 0), cyc = tt / per, ph = (cyc % 1), night = .5 + .5 * Math.cos(cyc * TAU);
  g.save(); g.globalAlpha = 1; g.fillStyle = `rgba(6,10,34,${.15 + .6 * night})`; g.fillRect(...BIG);
  const day = 1 - night; g.globalCompositeOperation = 'lighter'; const sxA = lerp(560, 1360, ph), syA = 780 - Math.sin(ph * Math.PI) * 520;
  let rg = g.createRadialGradient(sxA, syA, 8, sxA, syA, 420); rg.addColorStop(0, rgba('#ffe0a0', .55 * day)); rg.addColorStop(1, rgba('#ffe0a0', 0)); g.fillStyle = rg; g.fillRect(sxA - 440, syA - 440, 880, 880);
  g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(sxA, syA, 54, 0, TAU); g.fillStyle = rgba('#fff2c0', .95 * day); g.fill();
  const mx = lerp(1360, 560, ph), my = 760 - Math.sin(ph * Math.PI) * 480; g.beginPath(); g.arc(mx, my, 44, 0, TAU); g.fillStyle = rgba('#f4f0dc', .95 * night); g.fill();
  g.restore();
} });
/* study room: warm wall, wooden floor with plank lines, light pooled around a lamp at (lx, ly) */
FX.studyRoom = (o = {}) => ({ d: o.d ?? .1, draw(g, t) {
  const fy = o.floor ?? 640, lx = o.lx ?? 1180, ly = o.ly ?? 520, fl = .9 + .1 * Math.sin(t * 8) * Math.sin(t * 2.7);
  const wg = g.createLinearGradient(0, -300, 0, fy); wg.addColorStop(0, '#2a180e'); wg.addColorStop(1, '#6a4126'); g.fillStyle = wg; g.fillRect(-900, -400, FW + 1800, fy + 400);
  const fg = g.createLinearGradient(0, fy, 0, 1500); fg.addColorStop(0, '#8a5a30'); fg.addColorStop(1, '#2e1a0e'); g.fillStyle = fg; g.fillRect(-900, fy, FW + 1800, 1100);
  g.strokeStyle = 'rgba(30,14,6,.45)'; g.lineWidth = 3; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(960 + i * 40, fy); g.lineTo(960 + i * 300, 1500); g.stroke(); }
  g.strokeStyle = 'rgba(255,210,150,.12)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const y = fy + Math.pow(i / 5, 1.7) * 700 + 20; g.beginPath(); g.moveTo(-900, y); g.lineTo(2800, y); g.stroke(); }
  g.fillStyle = 'rgba(20,8,2,.55)'; g.fillRect(-900, fy - 12, FW + 1800, 14);
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(lx, ly, 10, lx, ly, 760); lg.addColorStop(0, rgba('#ffb060', .5 * fl)); lg.addColorStop(.45, rgba('#ff8a3a', .14 * fl)); lg.addColorStop(1, rgba('#ff8a3a', 0)); g.fillStyle = lg; g.fillRect(lx - 800, ly - 800, 1600, 1600); g.restore();
  const vg = g.createRadialGradient(960, 600, 300, 960, 600, 1200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(-900, -400, FW + 1800, 1800);
} });
/* stack of palm-leaf pages lying on the floor; the top leaves fan open from `fan:[t0,t1]`. o: x, y, s, rot, fan */
FX.leafStack = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const s = o.s || 1, f = o.fan ? EASE.out(clamp((t - o.fan[0]) / (o.fan[1] - o.fan[0]))) : 0; g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(40, 12, 400, 24, 0, 0, TAU); g.fill();
  const slab = (i, ang) => { g.save(); g.translate(-330, -i * 36 - 22); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.lineTo(700, -22); g.lineTo(720, 4); g.lineTo(26, 40); g.closePath(); const lg = g.createLinearGradient(0, -20, 0, 40); lg.addColorStop(0, '#f4c97a'); lg.addColorStop(1, '#c58c3e'); g.fillStyle = lg; g.fill(); g.strokeStyle = 'rgba(70,36,8,.7)'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = 'rgba(110,60,16,.55)'; g.lineWidth = 2; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(30, k * 7 + 2); g.lineTo(690, k * 7 - 18); g.stroke(); } g.fillStyle = '#2a1408'; g.beginPath(); g.arc(70, 18, 6, 0, TAU); g.fill(); g.restore(); };
  for (let i = 0; i < 3; i++) slab(i, 0); for (let i = 3; i < 7; i++) slab(i, -(i - 2) * .075 * f * 1 - 0);
  g.restore();
} });
/* small clay lamp with a leaf-shaped flame */
FX.clayLamp = (o) => ({ d: o.d ?? .45, draw(g, t) {
  const s = o.s || 1, fl = .88 + .12 * Math.sin(t * 8.3) * Math.sin(t * 3); g.save(); g.translate(o.x, o.y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 4, 54, 10, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-44, -76); g.lineTo(44, -76); g.lineTo(30, 0); g.lineTo(-30, 0); g.closePath(); const pg = g.createLinearGradient(-44, 0, 44, 0); pg.addColorStop(0, '#8a3a16'); pg.addColorStop(.5, '#c8602a'); pg.addColorStop(1, '#7a3012'); g.fillStyle = pg; g.fill(); g.strokeStyle = 'rgba(40,14,4,.6)'; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.ellipse(0, -76, 44, 9, 0, 0, TAU); g.fillStyle = '#5a2410'; g.fill();
  g.beginPath(); g.moveTo(-14, -78); g.quadraticCurveTo(-24 + Math.sin(t * 6) * 3, -120 * fl, Math.sin(t * 5) * 4, -168 * fl); g.quadraticCurveTo(24, -118 * fl, 14, -78); g.closePath(); const fg = g.createLinearGradient(0, -170, 0, -76); fg.addColorStop(0, '#fff2b0'); fg.addColorStop(.5, '#ffb64a'); fg.addColorStop(1, '#ee6a22'); g.fillStyle = fg; g.fill(); g.restore();
} });
/* a dropped axe on the ground (appears at t0 with a small bounce) */
FX.axeDown = (o) => ({ d: o.d ?? .58, draw(g, t) {
  const u = t - (o.t0 || 0); if (u < 0) return; const k = Math.min(1, u / .35), drop = (1 - EASE.out(k)) * -150 + (k >= 1 ? Math.abs(Math.sin((u - .35) * 14)) * -10 * Math.exp(-(u - .35) * 6) : 0);
  g.save(); g.translate(o.x, o.y + drop); g.rotate((o.rot ?? -.1) + (1 - k) * 1.2); g.scale(o.s || 1, o.s || 1); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 10 - drop, 150, 12, 0, 0, TAU); g.fill();
  g.strokeStyle = '#4a321e'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-170, 0); g.lineTo(110, 0); g.stroke();
  g.beginPath(); g.moveTo(110, -34); g.lineTo(158, -48); g.lineTo(158, 48); g.lineTo(110, 34); g.closePath(); const gr = g.createLinearGradient(110, 0, 160, 0); gr.addColorStop(0, '#eef1f2'); gr.addColorStop(1, '#7a8286'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.stroke(); g.restore();
} });
/* what a traveller left on the road: sandals, a cloth bundle, a walking stick and a green turban cloth (no people, nothing violent) */
FX.relics = (o) => ({ d: o.d ?? .55, draw(g, t) {
  const s = o.s || 1, a = o.fade ? smooth(o.fade[0], o.fade[1], t) : 1; if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(o.x, o.y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 6, 360, 16, 0, 0, TAU); g.fill();
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-300, -6); g.lineTo(-60, 14); g.stroke(); g.strokeStyle = 'rgba(255,230,180,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-300, -10); g.lineTo(-60, 10); g.stroke();
  for (const [x, y, r] of [[40, 4, -.3], [96, -4, .25]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 40, 15, 0, 0, TAU); g.fillStyle = '#8a5a2a'; g.fill(); g.strokeStyle = '#2a1a0c'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(-16, -3); g.quadraticCurveTo(0, -20, 16, -3); g.stroke(); g.restore(); }
  g.beginPath(); g.moveTo(-250, 0); g.bezierCurveTo(-270, -70, -150, -96, -112, -42); g.bezierCurveTo(-96, -10, -110, 8, -150, 8); g.closePath(); g.fillStyle = '#d8c090'; g.fill(); g.strokeStyle = '#6a5030'; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#a4864e'; g.beginPath(); g.moveTo(-200, -78); g.lineTo(-190, -96); g.stroke();
  g.beginPath(); g.moveTo(180, 4); g.bezierCurveTo(190, -34, 270, -40, 300, -8); g.bezierCurveTo(268, 12, 220, 14, 180, 4); g.closePath(); g.fillStyle = '#2f7a6a'; g.fill(); g.strokeStyle = '#143a30'; g.lineWidth = 3; g.stroke(); g.restore();
} });

/* =====================================================================
   Everyday India pack (Dec 2026, people-pleasing-long-form): modern rooms, street, chat bubbles, the water-glass parable,
   a battery, falling burdens, anger orb, crack, Zen courtyard, comment box, hearts, bars, word cards, rule cards.
   ===================================================================== */
const NUMD = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
function TXT(g, s, x, y, size, col, o = {}) {
  g.save(); g.font = `${size}px Tiro, serif`; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'alphabetic';
  if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.stroke; g.strokeStyle = o.strokeCol || 'rgba(0,0,0,.65)'; g.strokeText(s, x, y); }
  g.shadowColor = o.glowCol || col; g.shadowBlur = o.glow ?? 12; g.fillStyle = col; g.fillText(s, x, y); g.restore();
}
function heartPath(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * .35); g.bezierCurveTo(x - s * .9, y - s * .3, x - s * .5, y - s * .95, x, y - s * .5); g.bezierCurveTo(x + s * .5, y - s * .95, x + s * .9, y - s * .3, x, y + s * .35); g.closePath(); }
function wallClock(g, cx, cy, r, h, m, t, alpha = 1) {
  g.save(); g.globalAlpha = alpha; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = '#e9e2cf'; g.fill(); g.lineWidth = r * .1; g.strokeStyle = '#2a2420'; g.stroke();
  g.strokeStyle = '#2a2420'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * .8, cy - Math.cos(a) * r * .8); g.lineTo(cx + Math.sin(a) * r * .9, cy - Math.cos(a) * r * .9); g.stroke(); }
  const ma = m / 60 * TAU, ha = (h % 12 + m / 60) / 12 * TAU; g.lineCap = 'round'; g.lineWidth = r * .08; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * r * .5, cy - Math.cos(ha) * r * .5); g.stroke(); g.lineWidth = r * .05; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * r * .75, cy - Math.cos(ma) * r * .75); g.stroke();
  const sa = (t % 60) * TAU / 60; g.strokeStyle = '#b0302a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - Math.sin(sa) * r * .15, cy + Math.cos(sa) * r * .15); g.lineTo(cx + Math.sin(sa) * r * .82, cy - Math.cos(sa) * r * .82); g.stroke(); g.restore();
}
function skylineWindow(g, x, y, w, h, t, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); (o.sky || ['#0b1230', '#1d2c58', '#3a4a7a']).forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); g.fillStyle = gr; g.fillRect(x, y, w, h);
  if (o.moon !== false) { g.fillStyle = 'rgba(255,248,225,.9)'; g.beginPath(); g.arc(x + w * .72, y + h * .2, 22, 0, TAU); g.fill(); const mg = g.createRadialGradient(x + w * .72, y + h * .2, 20, x + w * .72, y + h * .2, 120); mg.addColorStop(0, 'rgba(255,248,225,.25)'); mg.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = mg; g.fillRect(x, y, w, h); }
  const r = rng(o.seed || 4); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,250,230,${.2 + .5 * r() * (.6 + .4 * Math.sin(t * 2 + i))})`; g.fillRect(x + r() * w, y + r() * h * .5, 2, 2); }
  for (let L = 0; L < 2; L++) { let bx = x - 20 - L * 30; while (bx < x + w) { const bw = 50 + r() * 70, bh = 90 + r() * 170 - L * 40; g.fillStyle = L ? '#121a30' : '#0a1020'; g.fillRect(bx, y + h - bh, bw, bh);
    if (!L) for (let wy = y + h - bh + 10; wy < y + h - 12; wy += 20) for (let wx = bx + 8; wx < bx + bw - 8; wx += 16) if (r() < .42) { g.fillStyle = `rgba(255,${200 + r() * 40 | 0},120,${.5 + .4 * Math.abs(Math.sin(t * .4 + wx + wy))})`; g.fillRect(wx, wy, 7, 9); }
    bx += bw + 4 + r() * 10; } }
  g.restore(); g.strokeStyle = o.frame || '#3a3430'; g.lineWidth = 12; g.strokeRect(x, y, w, h); g.lineWidth = 6; g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * .45); g.lineTo(x + w, y + h * .45); g.stroke();
}

/* a night living room: window with city lights, wall clock, shelf, rug, sofa and a warm floor lamp. o: floor, lx, ly, lamp keyframes, clock [h,m] */
FX.homeRoom = (o = {}) => ({ d: o.d ?? .1, draw(g, t) {
  const fy = o.floor ?? 800, lx = o.lx ?? 1590, ly = o.ly ?? 400, lamp = o.lamp ? keyAt(o.lamp, t, 1) : 1, fl = .96 + .04 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  let gr = g.createLinearGradient(0, -300, 0, fy); gr.addColorStop(0, o.wall0 || '#111826'); gr.addColorStop(1, o.wall1 || '#2a3445'); g.fillStyle = gr; g.fillRect(-900, -400, FW + 1800, fy + 400);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-900, fy - 170, FW + 1800, 170); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(-900, fy - 172, FW + 1800, 4);
  const wx = o.wx ?? 380, wy = o.wy ?? 90, ww = o.ww ?? 400, wh = o.wh ?? 480; skylineWindow(g, wx, wy, ww, wh, t, o.win || {});
  for (const k of [0, 1]) { const cx = k ? wx + ww + 6 : wx - 6, dir = k ? 1 : -1; g.fillStyle = '#3a2a3a'; g.beginPath(); g.moveTo(cx, wy - 20); g.lineTo(cx + dir * 74, wy - 20); g.quadraticCurveTo(cx + dir * (52 + Math.sin(t * .8 + dir) * 7), wy + wh * .5, cx + dir * (84 + Math.sin(t * .8 + dir + 1) * 6), wy + wh + 40); g.lineTo(cx, wy + wh + 40); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(cx + dir * i * 18, wy - 10); g.quadraticCurveTo(cx + dir * (i * 14 + 6), wy + wh * .5, cx + dir * (i * 20 + 4), wy + wh + 30); g.stroke(); } }
  g.fillStyle = '#2a2018'; g.fillRect(wx - 40, wy - 34, ww + 80, 14);
  const [ch, cm] = o.clock || [11, 40]; wallClock(g, o.cx ?? 1020, o.cy ?? 250, 62, ch, cm + t / 25, t);
  for (const [px, py, pw, ph, c] of [[1180, 190, 110, 140, '#4a6a5a'], [1320, 230, 90, 110, '#6a4a5a']]) { g.fillStyle = '#1a1612'; g.fillRect(px - 8, py - 8, pw + 16, ph + 16); g.fillStyle = c; g.fillRect(px, py, pw, ph); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(px + pw * .5, py + ph * .45, pw * .22, 0, TAU); g.fill(); g.fillRect(px + 8, py + ph * .7, pw - 16, 8); }
  g.fillStyle = '#2a2018'; g.fillRect(780, 400, 300, 12); g.fillStyle = '#5a7a4a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(930 + (i - 2) * 16, 372 - Math.abs(i - 2) * 6, 10, 32, (i - 2) * .3, 0, TAU); g.fill(); } g.fillStyle = '#6a4a38'; g.fillRect(912, 380, 36, 22);
  const fg = g.createLinearGradient(0, fy, 0, 1300); fg.addColorStop(0, '#3a2a20'); fg.addColorStop(1, '#120c08'); g.fillStyle = fg; g.fillRect(-900, fy, FW + 1800, 700);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = fy + Math.pow(i / 8, 1.5) * 420 + 14; g.beginPath(); g.moveTo(-900, y); g.lineTo(2800, y); g.stroke(); }
  g.save(); g.translate(960, fy + 190); g.scale(1, .2); g.beginPath(); g.arc(0, 0, 560, 0, TAU); g.fillStyle = 'rgba(120,52,52,.5)'; g.fill(); g.strokeStyle = 'rgba(230,190,120,.25)'; g.lineWidth = 8; g.stroke(); g.restore();
  const sx = o.sx ?? 1250; g.fillStyle = '#3a2d3c'; g.beginPath(); g.roundRect(sx, fy - 130, 520, 160, 28); g.fill(); g.fillStyle = '#4a3a4c'; g.beginPath(); g.roundRect(sx - 20, fy - 60, 560, 96, 22); g.fill(); g.fillStyle = '#5a465a'; for (const k of [0, 1]) { g.beginPath(); g.roundRect(sx + 30 + k * 240, fy - 90, 210, 60, 18); g.fill(); }
  g.strokeStyle = '#2a2018'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, fy + 90); g.lineTo(lx, ly + 40); g.stroke(); g.fillStyle = '#3a2f26'; g.beginPath(); g.ellipse(lx, fy + 92, 60, 12, 0, 0, TAU); g.fill();
  g.fillStyle = rgba('#ffd9a0', .55 + .35 * lamp); g.beginPath(); g.moveTo(lx - 62, ly + 44); g.lineTo(lx + 62, ly + 44); g.lineTo(lx + 38, ly - 20); g.lineTo(lx - 38, ly - 20); g.closePath(); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(lx, ly + 40, 10, lx, ly + 40, 900 * (.4 + .6 * lamp)); lg.addColorStop(0, rgba('#ffc070', .5 * lamp * fl)); lg.addColorStop(.4, rgba('#ff9a40', .13 * lamp)); lg.addColorStop(1, rgba('#ff9a40', 0)); g.fillStyle = lg; g.fillRect(lx - 1000, ly - 900, 2000, 1800); g.restore();
  const wl = g.createLinearGradient(wx, 0, wx + 500, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba('#6a8ad8', .06); g.beginPath(); g.moveTo(wx, fy); g.lineTo(wx + ww, fy); g.lineTo(wx + ww + 360, fy + 380); g.lineTo(wx - 140, fy + 380); g.closePath(); g.fill(); g.restore();
  const vg = g.createRadialGradient(960, 560, 320, 960, 560, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = vg; g.fillRect(-900, -400, FW + 1800, 1800);
} });

/* a daytime (or late-evening) office: window, ceiling lights, desks with glowing monitors, plant, whiteboard, clock. o: floor, late */
FX.office = (o = {}) => ({ d: o.d ?? .1, draw(g, t) {
  const fy = o.floor ?? 790, late = !!o.late, rA = rng(9);
  let gr = g.createLinearGradient(0, -300, 0, fy); gr.addColorStop(0, late ? '#2a2a34' : '#cdd5da'); gr.addColorStop(1, late ? '#3c3a44' : '#aab4bc'); g.fillStyle = gr; g.fillRect(-900, -400, FW + 1800, fy + 400);
  skylineWindow(g, o.wx ?? 200, 110, o.ww ?? 760, 440, t, { sky: late ? ['#2a2450', '#8a4a50', '#e89a58'] : ['#9ad0f0', '#cfe8f6', '#f2f8fa'], moon: false, frame: late ? '#1a1620' : '#5a6068', seed: 11 });
  if (!late) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,250,225,.08)'; g.beginPath(); g.moveTo(200, 550); g.lineTo(960, 550); g.lineTo(1300, fy + 300); g.lineTo(-60, fy + 300); g.closePath(); g.fill(); g.restore(); }
  for (let i = 0; i < 4; i++) { const x = 160 + i * 460; g.fillStyle = late ? '#5a5560' : '#eef2f4'; g.fillRect(x, -10, 260, 26); g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(x + 130, 20, 4, x + 130, 20, 360); lg.addColorStop(0, `rgba(255,248,225,${late ? .28 : .22})`); lg.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = lg; g.fillRect(x - 230, -340, 720, 720); g.restore(); }
  const [ch, cm] = o.clock || (late ? [8, 50] : [3, 20]); wallClock(g, 1130, 200, 58, ch, cm + t / 25, t);
  g.fillStyle = '#f2f4f2'; g.fillRect(1250, 120, 360, 220); g.strokeStyle = '#6a7078'; g.lineWidth = 8; g.strokeRect(1250, 120, 360, 220); g.lineWidth = 3; g.strokeStyle = '#3a6ab0'; g.beginPath(); g.moveTo(1280, 170); g.lineTo(1380, 150); g.lineTo(1460, 200); g.lineTo(1560, 160); g.stroke(); g.strokeStyle = '#c04a3a'; g.beginPath(); g.moveTo(1280, 280); g.lineTo(1400, 250); g.lineTo(1500, 300); g.stroke(); for (const [sx, sy, c] of [[1290, 200, '#f0d860'], [1500, 150, '#f09ab0'], [1550, 270, '#8ad0a0']]) { g.fillStyle = c; g.fillRect(sx, sy, 40, 40); }
  const fg = g.createLinearGradient(0, fy, 0, 1300); fg.addColorStop(0, late ? '#2a2a34' : '#6a737c'); fg.addColorStop(1, late ? '#101018' : '#2a3036'); g.fillStyle = fg; g.fillRect(-900, fy, FW + 1800, 700); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-900, fy - 12, FW + 1800, 12);
  for (let k = 0; k < 4; k++) { const x = 90 + k * 520, y = fy - 4; g.fillStyle = late ? '#2a2018' : '#8a6a48'; g.fillRect(x, y - 130, 360, 14); g.fillRect(x + 10, y - 116, 14, 116); g.fillRect(x + 336, y - 116, 14, 116);
    g.fillStyle = '#16181c'; g.fillRect(x + 110, y - 250, 150, 100); g.fillRect(x + 176, y - 150, 18, 20); g.fillStyle = rgba('#8ad0ff', .8 + .15 * Math.sin(t * 1.3 + k)); g.fillRect(x + 118, y - 242, 134, 84); g.fillStyle = 'rgba(255,255,255,.55)'; for (let l = 0; l < 4; l++) g.fillRect(x + 128, y - 232 + l * 18, 60 + rA() * 50, 6);
    g.save(); g.globalCompositeOperation = 'lighter'; const mg = g.createRadialGradient(x + 185, y - 200, 10, x + 185, y - 200, 260); mg.addColorStop(0, 'rgba(110,190,255,.22)'); mg.addColorStop(1, 'rgba(110,190,255,0)'); g.fillStyle = mg; g.fillRect(x - 100, y - 460, 570, 520); g.restore();
    g.fillStyle = late ? '#26242c' : '#4a5058'; g.beginPath(); g.roundRect(x + 140, y - 120, 90, 120, 18); g.fill(); }
  g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(1740, fy + 40); g.lineTo(1810, fy + 40); g.lineTo(1800, fy - 40); g.lineTo(1750, fy - 40); g.closePath(); g.fill(); g.fillStyle = '#3f8a4a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(1775 + (i - 3) * 20, fy - 80 - Math.abs(i - 3) * 8, 14, 52, (i - 3) * .3 + Math.sin(t * .8 + i) * .02, 0, TAU); g.fill(); }
  const vg = g.createRadialGradient(960, 560, 320, 960, 560, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${late ? .5 : .28})`); g.fillStyle = vg; g.fillRect(-900, -400, FW + 1800, 1800);
} });

/* a lane of shops at dusk, with signs, awnings, lit windows, lamp posts and bunting. o: y (ground), n, seed, signs */
FX.street = (o = {}) => ({ d: o.d ?? .3, draw(g, t) {
  const y0 = o.y ?? 900, r = rng(o.seed || 21), signs = o.signs || ['चाय', 'किराना', 'मिठाई', 'दवाई', 'सब्ज़ी', 'दर्ज़ी'], aw = ['#c0402a', '#2f7a6a', '#d8a030', '#4a5a9a', '#a04a8a'];
  let x = -260, i = 0;
  while (x < 2300) { const w = 250 + r() * 90, h = 420 + r() * 170, base = mixc(o.wall || '#2a2230', '#5a4a4a', r() * .5); g.fillStyle = base; g.fillRect(x, y0 - h, w, h);
    g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x, y0 - h, 10, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + w - 10, y0 - h, 10, h); g.fillStyle = shade(base, -.25); g.fillRect(x - 4, y0 - h - 12, w + 8, 14);
    for (let wy = y0 - h + 50; wy < y0 - 250; wy += 100) for (let wx = x + 30; wx < x + w - 60; wx += 76) { const on = r() < .55, fl = .7 + .3 * Math.sin(t * (.6 + r()) + wx); g.fillStyle = on ? rgba('#ffc878', .75 * fl) : 'rgba(10,12,20,.8)'; g.fillRect(wx, wy, 44, 58); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.strokeRect(wx, wy, 44, 58); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; const gg = g.createRadialGradient(wx + 22, wy + 30, 4, wx + 22, wy + 30, 90); gg.addColorStop(0, 'rgba(255,190,100,.18)'); gg.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = gg; g.fillRect(wx - 70, wy - 60, 184, 180); g.restore(); } }
    const sh = 200; g.fillStyle = '#1a1418'; g.fillRect(x + 14, y0 - sh, w - 28, sh); const lit = r() < .8; if (lit) { g.fillStyle = rgba('#ffd890', .6); g.fillRect(x + 24, y0 - sh + 40, w - 48, sh - 40); }
    const ac = aw[i % aw.length]; for (let s = 0; s < 8; s++) { g.fillStyle = s % 2 ? ac : shade(ac, .5); g.beginPath(); g.moveTo(x + 4 + s * (w - 8) / 8, y0 - sh - 6); g.lineTo(x + 4 + (s + 1) * (w - 8) / 8, y0 - sh - 6); g.lineTo(x + 14 + (s + 1) * (w - 28) / 8, y0 - sh + 44); g.lineTo(x + 14 + s * (w - 28) / 8, y0 - sh + 44); g.closePath(); g.fill(); }
    g.fillStyle = '#3a2418'; g.fillRect(x + 20, y0 - sh - 54, w - 40, 44); TXT(g, signs[i % signs.length], x + w / 2, y0 - sh - 20, 34, '#f6dc9a', { glow: 8 });
    x += w + 6; i++; }
  g.strokeStyle = 'rgba(20,12,10,.8)'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 40; k++) { const px = -200 + k * 60, py = y0 - 470 + Math.sin(k * .5) * 6 + Math.pow((k % 10) / 10 - .5, 2) * 70; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  for (let k = 0; k < 40; k++) { const px = -200 + k * 60 + 30, py = y0 - 470 + Math.pow(((k % 10) + .5) / 10 - .5, 2) * 70 + 6; g.fillStyle = ['#f0a030', '#e0405a', '#40a0d0', '#80c050'][k % 4]; g.beginPath(); g.moveTo(px - 11, py); g.lineTo(px + 11, py); g.lineTo(px, py + 26); g.closePath(); g.fill(); }
  for (const lx of o.lamps || [300, 1000, 1700]) { g.strokeStyle = '#14100e'; g.lineWidth = 9; g.beginPath(); g.moveTo(lx, y0 + 30); g.lineTo(lx, y0 - 360); g.quadraticCurveTo(lx, y0 - 400, lx + 40, y0 - 400); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(lx + 40, y0 - 380, 6, lx + 40, y0 - 380, 330); lg.addColorStop(0, 'rgba(255,200,120,.6)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(lx - 300, y0 - 700, 680, 700); g.restore(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(lx + 40, y0 - 386, 12, 0, TAU); g.fill(); }
  const gg = g.createLinearGradient(0, y0, 0, y0 + 300); gg.addColorStop(0, o.road || '#2a2224'); gg.addColorStop(1, '#0e0a0c'); g.fillStyle = gg; g.fillRect(-900, y0, FW + 1800, 700);
  g.save(); g.globalCompositeOperation = 'lighter'; for (const lx of o.lamps || [300, 1000, 1700]) { g.save(); g.translate(lx + 40, y0 + 40); g.scale(1, .2); const pg = g.createRadialGradient(0, 0, 4, 0, 0, 380); pg.addColorStop(0, 'rgba(255,200,120,.35)'); pg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = pg; g.beginPath(); g.arc(0, 0, 380, 0, TAU); g.fill(); g.restore(); } g.restore();
} });

/* chat / speech / thought bubbles that pop in. items: [{text,x,y,at,until,kind:'chat'|'speech'|'thought',side:-1|1,size,col,buzz}] */
FX.bubbles = (o) => ({ d: o.d ?? .88, screen: !!o.screen, draw(g, t) {
  for (const b of o.items) {
    const u = t - b.at; if (u < 0) continue; const out = b.until ? smooth(b.until, b.until + .35, t) : 0, k = EASE.back(clamp(u / .45)) * (1 - out); if (k <= .02) continue;
    const sz = b.size || 38, kind = b.kind || 'chat'; g.save(); g.font = `${sz}px Tiro, serif`; const w = Math.max(b.w || 0, g.measureText(b.text).width + 60), h = sz * 1.95, bob = Math.sin(t * 1.5 + b.x * .01) * 5, bz = b.buzz && u > .45 ? Math.sin(t * 60) * 3 * Math.exp(-((u - .45) % 1.6) * 2.4) : 0;
    g.translate(b.x + bz, b.y + bob); g.scale(k, k); g.globalAlpha = Math.min(1, k * 1.5);
    const fill = b.col || (kind === 'chat' ? '#2c3b52' : kind === 'speech' ? '#f4f0e4' : '#e8ecf4'), tc = b.tc || (kind === 'chat' ? '#eaf2ff' : '#1c1a22'), sd = b.side || 1;
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = fill;
    if (kind === 'thought') { g.beginPath(); const n = 11; for (let i = 0; i < n; i++) { const a = i / n * TAU; g.moveTo(Math.cos(a) * w * .5 + 28, Math.sin(a) * h * .55); g.arc(Math.cos(a) * w * .46, Math.sin(a) * h * .5, h * .34, 0, TAU); } g.fill(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * .45); g.fill(); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(sd * (w * .28 - i * 22), h * .62 + i * 24, 14 - i * 3.6, 0, TAU); g.fill(); } }
    else { g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, kind === 'chat' ? h * .32 : h * .45); g.fill(); g.beginPath(); g.moveTo(sd * (w / 2 - 70), h / 2 - 2); g.lineTo(sd * (w / 2 - 40), h / 2 + 34); g.lineTo(sd * (w / 2 - 110), h / 2 - 2); g.closePath(); g.fill(); }
    g.shadowColor = 'transparent'; if (kind === 'chat') { g.strokeStyle = 'rgba(160,200,255,.35)'; g.lineWidth = 2; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * .32); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tc; g.fillText(b.text, 0, 3);
    if (b.strike !== undefined && t > b.strike) { const sk = EASE.out(clamp((t - b.strike) / .25)); g.strokeStyle = '#e8483a'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2 + 16, 3); g.lineTo(-w / 2 + 16 + (w - 32) * sk, 3); g.stroke(); }
    g.restore();
  }
} });

/* big word that slams in. o: text,x,y,size,at,until,color,spin,world */
FX.bigWord = (o) => ({ d: o.d ?? .9, screen: !o.world, draw(g, t) {
  const u = t - (o.at ?? 0); if (u < 0) return; const out = o.until ? smooth(o.until, o.until + .5, t) : 0, k = EASE.back(clamp(u / .5)), a = (1 - out) * clamp(u / .15); if (a <= .01) return;
  const sc = (o.s0 ?? 1.6) + ((1) - (o.s0 ?? 1.6)) * k;
  g.save(); g.translate(o.x, o.y); g.rotate((o.rot || 0) + (1 - k) * (o.spin || 0)); g.scale(sc, sc); g.globalAlpha = a;
  const col = o.color || '#ffe9a8'; TXT(g, o.text, 0, 0, o.size || 220, col, { stroke: o.stroke ?? 14, glow: 34, glowCol: o.glowCol || col }); g.restore();
} });

/* water glasses: list [{x,y,s,level:[[t,0..1]],tilt:[[t,deg]],tint,alpha,shadow}] (x,y = centre of the base) */
FX.glasses = (o) => ({ d: o.d ?? .6, draw(g, t) {
  for (const G of o.list) {
    const s = G.s || 1, lv = clamp(G.level ? keyAt(G.level, t, 1) : 1), tl = G.tilt ? keyAt(G.tilt, t, 0) : 0, al = G.alpha === undefined ? 1 : keyAt(Array.isArray(G.alpha) ? G.alpha : [[0, G.alpha]], t, 1); if (al <= .01) continue;
    const H0 = 300, wt = 98, wb = 70, wy = -(14 + lv * (H0 - 40));
    g.save(); g.globalAlpha = al; g.translate(G.x, G.y); g.scale(s, s);
    if (G.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 6, 90, 14, 0, 0, TAU); g.fill(); }
    g.rotate(tl * Math.PI / 180);
    const body = () => { g.beginPath(); g.moveTo(-wt, -H0); g.lineTo(-wb, 0); g.quadraticCurveTo(0, 22, wb, 0); g.lineTo(wt, -H0); g.closePath(); };
    body(); g.fillStyle = 'rgba(210,235,250,.1)'; g.fill();
    if (lv > .01) { g.save(); body(); g.clip(); const wg = g.createLinearGradient(0, wy, 0, 0); wg.addColorStop(0, rgba(G.tint || '#8fd4f4', .75)); wg.addColorStop(1, rgba(shade(G.tint || '#8fd4f4', -.35), .9)); g.fillStyle = wg; g.save(); g.rotate(-tl * Math.PI / 180); g.fillRect(-140, wy + Math.sin(t * 3 + G.x) * 2, 280, 400); g.restore();
      const hw = wb + (wt - wb) * (1 - (wy + 0) / -H0) * 1; g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(0, wy, Math.min(wt, hw), 7, 0, 0, TAU); g.fill();
      const rb = rng(Math.round(G.x)); g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 6; i++) { const f = (t * .35 + rb()) % 1, bx = (rb() - .5) * 90, by = -f * (-wy) - 6; g.beginPath(); g.arc(bx, by, 2 + rb() * 3, 0, TAU); g.fill(); } g.restore(); }
    body(); g.strokeStyle = 'rgba(236,248,255,.9)'; g.lineWidth = 5; g.stroke(); g.beginPath(); g.ellipse(0, -H0, wt, 11, 0, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-wt + 20, -H0 + 36); g.lineTo(-wb + 14, -34); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(wt - 18, -H0 + 50); g.lineTo(wb - 12, -50); g.stroke();
    g.restore();
  }
} });
/* a stream of water drops flowing from a point to another between t0 and t1 */
FX.stream = (o) => ({ d: o.d ?? .62, draw(g, t) {
  const a = smooth(o.t0, o.t0 + .25, t) * (1 - smooth(o.t1 - .25, o.t1, t)); if (a <= 0) return; const [x0, y0] = o.from, [x1, y1] = o.to, sag = o.sag ?? 60;
  g.save(); g.globalAlpha = a; g.strokeStyle = rgba(o.color || '#a8e0fa', .8); g.lineWidth = o.w || 9; g.lineCap = 'round'; g.setLineDash([22, 16]); g.lineDashOffset = -t * 160; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - sag * .2 + sag, x1, y1); g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - sag * .2 + sag, x1, y1); g.stroke(); g.restore();
} });

/* phone-style battery: level keyframes 0..1, label under it */
FX.battery = (o) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const lv = clamp(keyAt(o.level, t, 1)), s = o.s || 1, low = lv < .26, blink = low ? (.55 + .45 * Math.sin(t * 8)) : 1, col = lv > .55 ? '#6ad06a' : lv > .26 ? '#f0b030' : '#e04030';
  g.save(); g.translate(o.x, o.y); g.scale(s, s); g.shadowColor = rgba(col, .6 * blink); g.shadowBlur = 30; g.strokeStyle = '#e8eef2'; g.lineWidth = 10; g.beginPath(); g.roundRect(-180, -80, 360, 160, 30); g.stroke(); g.fillStyle = '#e8eef2'; g.beginPath(); g.roundRect(184, -30, 26, 60, 8); g.fill(); g.shadowBlur = 0;
  const n = 5; for (let i = 0; i < n; i++) { const on = (i + 1) / n <= lv + .001 || (i / n < lv); const part = clamp((lv - i / n) * n); if (part <= 0) continue; g.fillStyle = rgba(col, (.9) * blink); g.beginPath(); g.roundRect(-164 + i * 66, -64, 56 * part, 128, 12); g.fill(); }
  if (o.label) TXT(g, o.label, 0, 150, 46, '#f0e6cc', { glow: 8 }); TXT(g, NUMD(Math.round(lv * 100)) + '%', 0, -110, 44, col, { glow: 10 }); g.restore();
} });

/* heavy boxes dropping onto a growing stack. o: x, y (top of the stack base), items [{text,at,w,h,color}], sway */
FX.burden = (o) => ({ d: o.d ?? .66, draw(g, t) {
  let top = o.y, k = 0;
  for (const it of o.items) {
    const u = t - it.at; if (u < 0) { continue; } const w = it.w || 190, h = it.h || 64, fall = clamp(u / .38), yy = top - h - (1 - EASE.in(fall)) * 900;
    const land = u > .38 ? Math.exp(-(u - .38) * 5) * Math.sin((u - .38) * 26) * 9 : 0, sw = Math.sin(t * 2.2 + k) * (o.sway ?? 3) * (k + 1) * .5;
    g.save(); g.translate(o.x + sw + (k % 2 ? 8 : -8), yy + (u > .38 ? land : 0)); g.rotate((k % 2 ? .02 : -.02) + sw * .003);
    g.fillStyle = it.color || '#6a4a38'; g.beginPath(); g.roundRect(-w / 2, 0, w, h, 8); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-w / 2 + 6, 6, w - 12, 8); TXT(g, it.text, 0, h * .68, 30, '#fff4dc', { glow: 4, stroke: 5 }); g.restore(); top -= h - 4; k++;
  }
} });

/* anger orb: a glass sphere with a red swirl that grows (level keyframes) and cracks at high pressure */
FX.anger = (o) => ({ d: o.d ?? .7, draw(g, t) {
  const lv = clamp(keyAt(o.level, t, 0)), R = o.r || 120; if (lv <= .01 && !o.always) return; const pul = 1 + Math.sin(t * (3 + lv * 8)) * .02 * lv; g.save(); g.translate(o.x, o.y); g.scale(pul, pul);
  const og = g.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R); og.addColorStop(0, 'rgba(255,255,255,.25)'); og.addColorStop(.7, 'rgba(120,150,190,.12)'); og.addColorStop(1, 'rgba(180,220,255,.28)'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = og; g.fill();
  g.save(); g.beginPath(); g.arc(0, 0, R - 3, 0, TAU); g.clip(); g.fillStyle = rgba('#1a0608', .35 + .5 * lv); g.fillRect(-R, -R, R * 2, R * 2);
  for (let i = 0; i < 16; i++) { const a = t * (.7 + (i % 5) * .15) * (i % 2 ? 1 : -1) + i * 1.9, rho = R * .62 * (.25 + .75 * lv) * (.4 + .6 * noise1(i * 7 + t * .6)), x = Math.cos(a) * rho, y = Math.sin(a) * rho, rad = R * (.2 + .34 * lv), cg = g.createRadialGradient(x, y, 2, x, y, rad); cg.addColorStop(0, rgba(i % 3 ? (o.color || '#ff4a2a') : (o.color2 || '#8a1a22'), .55 * lv + .08)); cg.addColorStop(1, rgba(o.color || '#ff4a2a', 0)); g.fillStyle = cg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  if (lv > .7) { g.strokeStyle = rgba('#ffd0a0', (lv - .7) * 2.2 * (.5 + .5 * Math.sin(t * 30))); g.lineWidth = 3; const rr2 = rng(Math.floor(t * 10)); for (let k = 0; k < 4; k++) { let x = 0, y = 0, a = rr2() * TAU; g.beginPath(); g.moveTo(0, 0); for (let s = 0; s < 6; s++) { a += (rr2() - .5) * 1.1; x += Math.cos(a) * R * .2; y += Math.sin(a) * R * .2; g.lineTo(x, y); } g.stroke(); } }
  g.restore(); g.strokeStyle = 'rgba(220,235,255,.7)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-R * .42, -R * .5, R * .2, R * .1, -.6, 0, TAU); g.fill(); g.restore();
} });

/* a crack that runs along the ground from p0 to p1 (a bond breaking), glowing at the edges */
FX.fissure = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const k = EASE.out(clamp((t - (o.t0 || 0)) / (o.dur || 1.2))); if (k <= 0) return; const r = rng(o.seed || 5), [x0, y0] = o.from, [x1, y1] = o.to, n = 22, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + (i && i < n ? (r() - .5) * (o.jag || 60) : 0), lerp(y0, y1, u) + (i && i < n ? (r() - .5) * (o.jag || 60) * .5 : 0)]); }
  const m = Math.max(1, Math.floor(n * k)); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(o.glow || '#ff8a40', .6); g.lineWidth = 16 * (o.w || 1); g.beginPath(); pts.slice(0, m + 1).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#050304'; g.lineWidth = 7 * (o.w || 1); g.beginPath(); pts.slice(0, m + 1).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
  for (let i = 2; i < m; i += 3) { g.lineWidth = 3 * (o.w || 1); g.beginPath(); g.moveTo(pts[i][0], pts[i][1]); g.lineTo(pts[i][0] + (r() - .5) * 120, pts[i][1] + 20 + r() * 50); g.stroke(); } g.restore();
} });

/* word cards (sleep, health, dreams, peace) that get stamped with a red "ना". items [{text,icon:'moon'|'heart'|'star'|'ripple',x,y,at,stampAt}] */
FX.wordCards = (o) => ({ d: o.d ?? .8, draw(g, t) {
  for (const c of o.items) {
    const u = t - c.at; if (u < 0) continue; const k = EASE.back(clamp(u / .5)), st = c.stampAt === undefined ? 0 : EASE.back(clamp((t - c.stampAt) / .35)), fade = c.stampAt === undefined ? 1 : 1 - .45 * smooth(c.stampAt, c.stampAt + .5, t);
    g.save(); g.translate(c.x, c.y); g.scale(k, k); g.globalAlpha = fade; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.shadowOffsetY = 10; const grd = g.createLinearGradient(0, -130, 0, 130); grd.addColorStop(0, '#2c3650'); grd.addColorStop(1, '#171d30'); g.fillStyle = grd; g.beginPath(); g.roundRect(-150, -150, 300, 300, 28); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = rgba(c.color || '#f0cf7a', .6); g.lineWidth = 3; g.stroke();
    g.save(); g.translate(0, -34); const ic = c.color || '#f0cf7a'; g.lineWidth = 8; g.strokeStyle = ic; g.fillStyle = ic; g.shadowColor = ic; g.shadowBlur = 18;
    if (c.icon === 'moon') { g.beginPath(); g.arc(0, 0, 54, .5 * Math.PI, 1.5 * Math.PI + .0, false); g.arc(-20, 0, 54, 1.5 * Math.PI, .5 * Math.PI, true); g.closePath(); g.fill(); for (const [sx, sy] of [[48, -40], [64, 14]]) { g.fillRect(sx - 3, sy - 3, 7, 7); } }
    else if (c.icon === 'heart') { heartPath(g, 0, 6, 70); g.fill(); g.strokeStyle = '#1a1620'; g.lineWidth = 6; g.beginPath(); g.moveTo(-50, 4); g.lineTo(-20, 4); g.lineTo(-8, -26); g.lineTo(10, 34); g.lineTo(22, 4); g.lineTo(50, 4); g.stroke(); }
    else if (c.icon === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr3 = i % 2 ? 26 : 62; g.lineTo(Math.cos(a) * rr3, Math.sin(a) * rr3 + 4); } g.closePath(); g.fill(); }
    else { for (let i = 1; i <= 3; i++) { g.globalAlpha = fade * (1 - i * .2); g.beginPath(); g.ellipse(0, 20, i * 24, i * 10, 0, 0, TAU); g.stroke(); } g.globalAlpha = fade; g.beginPath(); g.moveTo(0, -50); g.bezierCurveTo(30, -10, 26, 10, 0, 14); g.bezierCurveTo(-26, 10, -30, -10, 0, -50); g.fill(); }
    g.restore(); TXT(g, c.text, 0, 104, c.fs || 44, '#fff0c8', { glow: 8 });
    if (st > .01) { g.save(); g.translate(40, 20); g.rotate(-.35); g.scale(st * 1.0, st * 1.0); g.globalAlpha = Math.min(1, st); g.strokeStyle = '#ff5a48'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 92, 0, TAU); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 76, 0, TAU); g.stroke(); TXT(g, 'ना', 0, 36, 108, '#ff5a48', { glow: 16, stroke: 0 }); g.restore(); }
    g.restore();
  }
} });

/* a big countdown ring with Devanagari digits ticking down. o: x,y,r,t0,from,per */
FX.countdown = (o) => ({ d: o.d ?? .8, draw(g, t) {
  const u = t - (o.t0 || 0); if (u < 0) return; const per = o.per ?? .4, from = o.from ?? 10, n = Math.max(0, from - Math.floor(u / per)), ph = (u % per) / per, a = smooth(0, .25, u), r = o.r || 150;
  g.save(); g.translate(o.x, o.y); g.globalAlpha = a; g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); const prog = clamp(u / (per * from)); g.strokeStyle = o.color || '#f0cf7a'; g.shadowColor = o.color || '#f0cf7a'; g.shadowBlur = 20; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - prog), false); g.stroke(); g.shadowBlur = 0;
  for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.sin(an) * (r + 18), -Math.cos(an) * (r + 18)); g.lineTo(Math.sin(an) * (r + 28), -Math.cos(an) * (r + 28)); g.stroke(); }
  const sc = 1 + (1 - EASE.out(clamp(ph * 3))) * .28; g.scale(sc, sc); TXT(g, NUMD(n), 0, r * .42, r * 1.25, '#fff4d0', { glow: 22, glowCol: o.color || '#f0cf7a' }); g.restore();
} });

/* a comment box with a typing caret, then a like heart pops and the count rises. o: x,y,text,t0,cps,name */
FX.comment = (o) => ({ d: o.d ?? .85, screen: !o.world, draw(g, t) {
  const u = t - (o.t0 || 0); if (u < 0) return; const k = EASE.back(clamp(u / .5)), cps = o.cps ?? 9, nCh = Math.floor(clamp((u - .6) * cps, 0, o.text.length)), shown = [...o.text].slice(0, nCh).join('');
  g.save(); g.translate(o.x, o.y); g.scale(k, k); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#1e222c'; g.beginPath(); g.roundRect(-460, -130, 920, 260, 26); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#e8a63a'; g.beginPath(); g.arc(-390, -62, 40, 0, TAU); g.fill(); TXT(g, 'आ', -390, -46, 46, '#2a1a0a', { glow: 0 }); TXT(g, o.name || '@आप', -320, -66, 30, '#c8d2e0', { align: 'left', glow: 0 }); TXT(g, 'अभी', -320 + 160, -66, 24, '#7a8698', { align: 'left', glow: 0 });
  g.font = '56px Tiro, serif'; g.textAlign = 'left'; g.fillStyle = '#fff4dc'; g.fillText(shown, -420, 38); const tw = g.measureText(shown).width; if (u < 8 && Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#f0cf7a'; g.fillRect(-420 + tw + 6, -8, 4, 60); }
  const la = (o.likeAt ?? (o.t0 + 0.6 + o.text.length / cps + .3)), lk = EASE.back(clamp((t - la) / .4)); heartPath(g, -400, 100, 22 + lk * 6); g.fillStyle = lk > .05 ? '#ff4a6a' : '#5a6070'; g.shadowColor = '#ff4a6a'; g.shadowBlur = lk > .05 ? 16 : 0; g.fill(); g.shadowBlur = 0; if (lk > .01) TXT(g, NUMD(Math.floor(clamp((t - la) * 120, 0, 1248))), -360, 110, 28, '#ffd0d8', { align: 'left', glow: 0 });
  g.restore();
} });

/* floating hearts / likes rising. o: x,y,n,t0,spread,rise,color */
FX.hearts = (o) => ({ d: o.d ?? .86, draw(g, t) {
  const r = rng(o.seed || 3), n = o.n || 14; for (let i = 0; i < n; i++) { const st = (o.t0 || 0) + i * (o.gap ?? .22) + r() * .2, u = t - st; if (u < 0 || u > 3.4) continue; const x = o.x + (r() - .5) * (o.spread || 240) + Math.sin(u * 2 + i) * 22, y = o.y - u * (o.rise || 130), a = Math.min(1, u * 3) * (1 - clamp((u - 2.4) / 1)), s = 18 + r() * 24; g.save(); g.globalAlpha = a; g.fillStyle = o.color || ['#ff5a7a', '#ff8aa0', '#ffb070'][i % 3]; g.shadowColor = g.fillStyle; g.shadowBlur = 12; heartPath(g, x, y, s); g.fill(); g.restore(); }
} });

/* two bars: a short one (5 minutes) fades, a long one (5 days) keeps growing. o: x,y,w,t0, a:{text,len}, b:{text,len} */
FX.durationBars = (o) => ({ d: o.d ?? .8, draw(g, t) {
  const u = t - (o.t0 || 0); if (u < 0) return; const w = o.w || 900; g.save(); g.translate(o.x, o.y);
  const bar = (yy, B, col, grow, dim) => { g.globalAlpha = smooth(0, .4, u) * dim; g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(0, yy, w, 70, 20); g.fill(); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 20; g.beginPath(); g.roundRect(0, yy, Math.max(30, w * B.len * grow), 70, 20); g.fill(); g.shadowBlur = 0; TXT(g, B.text, 24, yy + 49, 40, '#1a1410', { align: 'left', glow: 0 }); };
  bar(0, o.a, '#6ad09a', EASE.out(clamp((u - .2) / .8)), 1 - .55 * smooth(2.2, 3.2, u)); bar(130, o.b, '#ff6a5a', EASE.io(clamp((u - 1.2) / 2.4)), 1); g.restore();
} });

/* a rule card on screen: numeral + title. o: n ('१'), title, sub, at, until */
FX.ruleCard = (o) => ({ d: o.d ?? .95, screen: true, draw(g, t) {
  const u = t - (o.at ?? 0); if (u < 0) return; const a = smooth(0, .5, u) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1); if (a <= 0) return; const k = EASE.out(clamp(u / .6));
  g.save(); g.globalAlpha = a; g.translate(o.x ?? 150, (o.y ?? 140) - (1 - k) * 30); g.fillStyle = 'rgba(10,12,18,.62)'; g.beginPath(); g.roundRect(0, -78, o.w || 760, 170, 28); g.fill(); g.strokeStyle = rgba(o.color || '#f0cf7a', .6); g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.arc(80, 8, 56, 0, TAU); g.fillStyle = rgba(o.color || '#f0cf7a', .2); g.fill(); g.stroke(); TXT(g, o.n, 80, 40, 84, o.color || '#f0cf7a', { glow: 16 }); TXT(g, o.title, 168, 10, 50, '#fff4dc', { align: 'left', glow: 6 }); if (o.sub) TXT(g, o.sub, 168, 62, 30, '#c9bfa6', { align: 'left', glow: 0 }); g.restore();
} });

/* ---- Zen courtyard pieces ---- */
FX.sandGarden = (o = {}) => ({ d: o.d ?? .4, draw(g, t) {
  const y0 = o.y ?? 800, gr = g.createLinearGradient(0, y0, 0, y0 + 420); gr.addColorStop(0, o.c1 || '#d8ccb0'); gr.addColorStop(1, o.c2 || '#8a7e66'); g.fillStyle = gr; g.fillRect(-900, y0, FW + 1800, 900);
  g.strokeStyle = 'rgba(80,66,46,.28)'; g.lineWidth = 2.5; for (let i = 0; i < 16; i++) { const u = i / 15, y = y0 + 14 + Math.pow(u, 1.5) * 380; g.beginPath(); for (let x = -900; x <= 2800; x += 40) { const yy = y + Math.sin(x * .006 + i * .5) * (3 + u * 9); x === -900 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  g.strokeStyle = 'rgba(255,248,226,.2)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const u = i / 15, y = y0 + 17 + Math.pow(u, 1.5) * 380; g.beginPath(); for (let x = -900; x <= 2800; x += 40) { const yy = y + Math.sin(x * .006 + i * .5) * (3 + u * 9) + 3; x === -900 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  for (const s of o.stones || []) { g.save(); g.translate(s.x, s.y ?? y0 + 100); g.scale(1, .28); g.strokeStyle = 'rgba(80,66,46,.35)'; g.lineWidth = 3; for (let k = 1; k <= 4; k++) { g.beginPath(); g.arc(0, 0, (s.r || 70) * (1 + k * .45), 0, TAU); g.stroke(); } g.restore();
    g.save(); g.translate(s.x, s.y ?? y0 + 100); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(6, 8, (s.r || 70) * 1.2, 14, 0, 0, TAU); g.fill(); const R = s.r || 70, sg = g.createRadialGradient(-R * .3, -R * 1.0, 6, 0, -R * .6, R * 1.4); sg.addColorStop(0, '#b4b4ac'); sg.addColorStop(1, '#4a4a46'); g.fillStyle = sg; g.beginPath(); g.moveTo(-R, 0); g.bezierCurveTo(-R * 1.1, -R * .9, -R * .4, -R * 1.5, R * .2, -R * 1.3); g.bezierCurveTo(R * 1, -R * 1.2, R * 1.2, -R * .3, R, 0); g.quadraticCurveTo(0, R * .2, -R, 0); g.fill(); g.restore(); }
} });
FX.bamboo = (o = {}) => ({ d: o.d ?? .3, draw(g, t) {
  const r = rng(o.seed || 8), n = o.n || 22, x0 = o.x0 ?? -100, x1 = o.x1 ?? 2000, y = o.y ?? 820, col = o.col || '#4a6a3a';
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + r() * .6) / n, h = (o.h || 700) * (.7 + r() * .6), sw = Math.sin(t * .6 + i) * 10 * (.5 + r()), w = 12 + r() * 10; g.strokeStyle = mixc(col, '#0a1a0a', r() * .5); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * .4, y - h * .5, x + sw, y - h); g.stroke(); g.strokeStyle = 'rgba(20,40,20,.5)'; g.lineWidth = 3; for (let k = 1; k < 7; k++) { const u = k / 7, px = lerp(x, x + sw, u * u) , py = y - h * u; g.beginPath(); g.moveTo(px - w / 2, py); g.lineTo(px + w / 2, py); g.stroke(); }
    g.fillStyle = mixc(col, '#8ab870', .3); for (let k = 0; k < 9; k++) { const u = .35 + k / 9 * .6, px = lerp(x, x + sw, u * u), py = y - h * u, s2 = k % 2 ? 1 : -1; g.save(); g.translate(px, py); g.rotate(s2 * (.9 + Math.sin(t * 1.2 + k + i) * .08)); g.beginPath(); g.ellipse(34, 0, 38, 5.5, 0, 0, TAU); g.fill(); g.restore(); } }
} });
FX.hall2 = (o = {}) => ({ d: o.d ?? .25, draw(g, t) {
  const s = o.s || 1; g.save(); g.translate(o.x ?? 960, o.y ?? 800); g.scale(s, s);
  g.fillStyle = '#6a665e'; g.fillRect(-470, -36, 940, 36); g.fillStyle = '#7a766c'; g.fillRect(-470, -44, 940, 10);
  g.fillStyle = rgba('#f4e2b0', o.lit === false ? .12 : .7); g.fillRect(-380, -250, 760, 214); g.strokeStyle = '#3a2418'; g.lineWidth = 4; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 58, -250); g.lineTo(i * 58, -36); g.stroke(); } for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(-380, -36 - j * 54); g.lineTo(380, -36 - j * 54); g.stroke(); }
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(0, -150, 20, 0, -150, 520); lg.addColorStop(0, 'rgba(255,210,130,.35)'); lg.addColorStop(1, 'rgba(255,210,130,0)'); g.fillStyle = lg; g.fillRect(-640, -500, 1280, 760); g.restore();
  for (let i = -3; i <= 3; i++) { g.fillStyle = '#5a2a1a'; g.fillRect(i * 126 - 12, -262, 24, 230); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(i * 126 - 12, -262, 6, 230); }
  g.fillStyle = '#4a2418'; g.fillRect(-470, -278, 940, 24);
  const roof = (yb, w, h, col) => { g.beginPath(); g.moveTo(-w, yb); g.bezierCurveTo(-w * .62, yb - 10, -w * .46, yb - h * .5, -w * .3, yb - h); g.lineTo(w * .3, yb - h); g.bezierCurveTo(w * .46, yb - h * .5, w * .62, yb - 10, w, yb); g.quadraticCurveTo(w * .98, yb + 20, w * .84, yb + 22); g.quadraticCurveTo(0, yb + 6, -w * .84, yb + 22); g.quadraticCurveTo(-w * .98, yb + 20, -w, yb); g.closePath(); const rg = g.createLinearGradient(0, yb - h, 0, yb + 20); rg.addColorStop(0, shade(col, .15)); rg.addColorStop(1, shade(col, -.35)); g.fillStyle = rg; g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(i * w * .05, yb - h); g.lineTo(i * w * .095, yb + 10); g.stroke(); } };
  roof(-270, 540, 150, '#3a4048'); roof(-420, 300, 110, '#343a42'); g.fillStyle = '#c9a24a'; g.beginPath(); g.moveTo(-8, -530); g.lineTo(0, -600); g.lineTo(8, -530); g.fill(); g.restore();
} });
FX.lantern = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const s = o.s || 1, fl = .85 + .15 * Math.sin(t * 8 + (o.x || 0)); g.save(); g.translate(o.x, o.y); g.scale(s, s); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 4, 70, 10, 0, 0, TAU); g.fill();
  g.fillStyle = '#7a7a72'; g.fillRect(-46, -26, 92, 26); g.fillRect(-18, -130, 36, 104); g.fillRect(-52, -158, 104, 30); g.fillStyle = rgba('#ffd890', .9 * fl); g.fillRect(-30, -150, 60, 14); g.fillStyle = '#6a6a62'; g.beginPath(); g.moveTo(-76, -158); g.lineTo(76, -158); g.lineTo(40, -204); g.lineTo(-40, -204); g.closePath(); g.fill(); g.beginPath(); g.arc(0, -214, 12, 0, TAU); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(0, -144, 4, 0, -144, 220); lg.addColorStop(0, rgba('#ffc070', .5 * fl)); lg.addColorStop(1, rgba('#ffc070', 0)); g.fillStyle = lg; g.fillRect(-240, -360, 480, 480); g.restore(); g.restore();
} });

/* ---- richer rooms, foreground depth and nature (Dec 2026, second pass) ---- */
/* bookshelf, sleeping cat, corner plant, soft wallpaper stripes: sits in front of FX.homeRoom. o: floor, sx (sofa x), cat:false */
FX.homeExtras = (o = {}) => ({ d: o.d ?? .12, draw(g, t) {
  const fy = o.floor ?? 800, sx = o.sx ?? 1250, rr = rng(5);
  g.save(); g.globalAlpha = .045; g.fillStyle = '#fff'; for (let x = -200; x < 2300; x += 70) g.fillRect(x, -100, 26, fy + 100); g.restore();
  const bx = o.bx ?? 30, bw = 270, by = 150, bh = fy - by + 30;
  g.fillStyle = '#3a2a20'; g.fillRect(bx - 12, by - 12, bw + 24, bh + 12); g.fillStyle = '#150e0a'; g.fillRect(bx, by, bw, bh);
  for (let r = 0; r < 5; r++) { const y0 = by + r * (bh / 5); g.fillStyle = '#4a3628'; g.fillRect(bx, y0 + bh / 5 - 8, bw, 8); let x = bx + 8; while (x < bx + bw - 26) { const w = 14 + rr() * 18, h = (bh / 5 - 14) * (.5 + rr() * .45); g.fillStyle = ['#c0504a', '#4a78b0', '#d8a838', '#5a9a6a', '#8a5aa8', '#e8dcc0', '#c07838'][Math.floor(rr() * 7)]; g.fillRect(x, y0 + bh / 5 - 8 - h, w, h); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 2, y0 + bh / 5 - 8 - h + 4, 3, h - 8); x += w + 2; if (rr() < .12) x += 28; } }
  if (o.cat !== false) { const cx = sx + 120, cy = fy - 94, br = Math.sin(t * 1.6) * 1.6; g.save(); g.translate(cx, cy); g.fillStyle = '#d9904e'; g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -18 + br * .3, 60, 28 + br, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(-52, -28, 22, 0, TAU); g.fill(); g.stroke(); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-52 + k * 8, -46); g.lineTo(-52 + k * 20, -66); g.lineTo(-52 + k * 22, -40); g.closePath(); g.fill(); g.stroke(); } g.strokeStyle = '#8a4a1a'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-20 + i * 24, -42); g.quadraticCurveTo(-14 + i * 24, -30, -22 + i * 24, -14); g.stroke(); } g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.beginPath(); g.moveTo(-60, -28); g.lineTo(-48, -28); g.stroke(); g.strokeStyle = '#d9904e'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(50, -8); g.quadraticCurveTo(84, 6 + Math.sin(t * 1.3) * 3, 70, -30); g.stroke(); g.restore(); }
  const px = o.px ?? 1860; g.fillStyle = '#6a3a28'; g.beginPath(); g.moveTo(px - 52, fy + 130); g.lineTo(px + 52, fy + 130); g.lineTo(px + 40, fy + 20); g.lineTo(px - 40, fy + 20); g.closePath(); g.fill(); g.strokeStyle = '#2a1408'; g.lineWidth = 3; g.stroke();
  for (let i = -3; i <= 3; i++) { g.save(); g.translate(px + i * 8, fy + 20); g.rotate(i * .26 + Math.sin(t * .8 + i) * .03); g.fillStyle = i % 2 ? '#3f8a4a' : '#2f7a3c'; g.beginPath(); g.ellipse(0, -80, 22, 86, 0, 0, TAU); g.fill(); g.strokeStyle = '#143a1c'; g.lineWidth = 2.4; g.stroke(); g.restore(); }
} });
/* colleagues typing at the desks behind the glass monitors */
FX.officeExtras = (o = {}) => ({ d: o.d ?? .115, draw(g, t) {
  const fy = o.floor ?? 790, y = fy - 4; for (const k of o.desks || [0, 2]) { const x = 90 + k * 520, bob = Math.sin(t * 3 + k) * 1.4; g.save(); g.translate(x + 185, y - 124); g.fillStyle = ['#2a2018', '#3a2a22'][k % 2]; g.strokeStyle = '#120a06'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -176 + bob, 34, 38, 0, 0, TAU); g.fillStyle = ['#a87450', '#d49a6c'][k % 2]; g.fill(); g.stroke(); g.fillStyle = ['#1a1a22', '#3a1a2a'][k % 2]; g.beginPath(); g.ellipse(0, -176 + bob - 12, 36, 24, 0, Math.PI, TAU); g.fill(); g.restore(); g.fillStyle = ['#4a5a7a', '#8a4a5a'][k % 2]; g.beginPath(); g.roundRect(x + 120, y - 200 + bob, 130, 90, 30); g.fill(); g.strokeStyle = '#120a06'; g.lineWidth = 3; g.stroke(); }
} });
/* big out-of-focus leaves at the bottom corners: foreground depth. o: col, side:'both'|'l'|'r' */
FX.fgPlants = (o = {}) => ({ d: o.d ?? .96, blur: o.blur ?? 7, draw(g, t) {
  const col = o.col || '#0a1610', sides = o.side === 'l' ? [-1] : o.side === 'r' ? [1] : [-1, 1];
  for (const sd of sides) { const bx = sd < 0 ? -80 : 2000; for (let i = 0; i < 7; i++) { const ang = -sd * (.12 + i * .2) + Math.sin(t * .7 + i * 1.3) * .04, len = 360 + (i % 3) * 90; g.save(); g.translate(bx, 1170); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-60, -len * .35, -50, -len * .8, 0, -len); g.bezierCurveTo(50, -len * .8, 60, -len * .35, 0, 0); g.fillStyle = shade(col, (i % 2) * .08); g.fill(); g.restore(); } }
} });
/* swaying grass blades along a ground line. o: y, n, col, h, d, blur */
FX.grass = (o = {}) => ({ d: o.d ?? .94, blur: o.blur ?? 2, draw(g, t) {
  const r = rng(o.seed || 6), n = o.n || 90, h = o.h || 110; for (let i = 0; i < n; i++) { const x = -300 + r() * 2600, hh = h * (.5 + r() * .8), sw = Math.sin(t * 1.1 + i) * 10, w = 5 + r() * 6; g.fillStyle = mixc(o.col || '#2a4a2a', o.col2 || '#7aa05a', r() * .6); g.beginPath(); g.moveTo(x - w, o.y ?? 1090); g.quadraticCurveTo(x - w * .2 + sw * .4, (o.y ?? 1090) - hh * .6, x + sw, (o.y ?? 1090) - hh); g.quadraticCurveTo(x + w * .3 + sw * .4, (o.y ?? 1090) - hh * .6, x + w, o.y ?? 1090); g.closePath(); g.fill(); }
} });
/* butterflies drifting in lazy loops */
FX.butterflies = (o = {}) => ({ d: o.d ?? .68, draw(g, t) {
  const r = rng(o.seed || 12), n = o.n || 4; for (let i = 0; i < n; i++) { const cx = o.x0 + r() * (o.x1 - o.x0), cy = o.y0 + r() * (o.y1 - o.y0), ph = r() * 9, x = cx + Math.sin(t * .5 + ph) * 160, y = cy + Math.sin(t * .9 + ph * 1.7) * 60, fl = Math.abs(Math.sin(t * 9 + i)), col = ['#f6a8c8', '#ffd860', '#a8d8f6', '#f6f0e8'][i % 4]; g.save(); g.translate(x, y); g.rotate(Math.sin(t * .5 + ph) * .3); g.fillStyle = col; g.strokeStyle = 'rgba(30,15,20,.7)'; g.lineWidth = 1.6; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 11 * fl, -6, 14 * fl + 3, 20, k * .5, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(k * 8 * fl, 10, 9 * fl + 2, 12, k * -.4, 0, TAU); g.fill(); g.stroke(); } g.strokeStyle = '#2a1a20'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 18); g.stroke(); g.restore(); }
} });

/* =====================================================================
   Monsoon / Region-Beta pack (Dec 2026, `region-beta-paradox-long-form/`). All opt-in; older videos are unchanged.
   Tones: monsoon drizzle thunder clear. Weather: monsoon (rain with a level that changes, splashes, lightning), wetRoad, puddles,
   leafDrop, rainbow, shelter (chai tapri). Charts: betaChart, lifeLines, painMeter, routeRace. Time: pageFlip, clockFace, hourglass,
   calendar60, openBook. Mind: brain, sugarPill, flame, gears, excuses, balance, chainRing, elastic, wobbleTable. Other: mirror,
   stepStones, lectureHall, chalkCurve, tower, capsToss, wordRain, skillBars, lifeWheel, bike.
   ===================================================================== */
TONES.monsoon = { sky: ['#1c2a31', '#4a666c', '#a6bdb6'], fog: '#b4c8c4', light: '#e8f2ee', warm: '#ffb878' };
TONES.drizzle = { sky: ['#2c3a42', '#6a868a', '#c4d4cc'], fog: '#cadad4', light: '#f2f6ee', warm: '#ffc080' };
TONES.thunder = { sky: ['#05070d', '#141c2a', '#3a4658'], fog: '#56667c', light: '#dfe8ff', warm: '#ffb060' };
TONES.clear = { sky: ['#4f86b8', '#a2cce2', '#fff0c8'], fog: '#fff4dc', light: '#fff8e0', warm: '#ffc870' };

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const A_ = (o, t, d = .5) => smooth(o.at ?? o.t0 ?? 0, (o.at ?? o.t0 ?? 0) + d, t) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1);

/* rain whose strength follows `level` keyframes (0 none .. 1 downpour). o: level, flash:[times], bolt:[x..], angle, ground,ground2, color, seed */
FX.monsoon = (o = {}) => ({ d: o.d ?? .8, screen: true, draw(g, t) {
  const lv = clamp(keyAt(o.level, t, o.base ?? .3)), ang = (o.angle ?? .12) + lv * .1 + Math.sin(t * .7) * .02 * lv, col = o.color || '#d6e6ff', r = rng(o.seed || 41);
  if (lv > .01) {
    if (o.gloom !== false) { g.fillStyle = rgba('#7f98a2', lv * .12); g.fillRect(0, 0, FW, FH); }
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 760; i++) {
      const keep = r(), x0 = r() * 2500 - 300, ph = r(), z = .45 + r() * .9; if (keep > lv) continue;
      const sp = 1500 * z, per = (FH + 240) / sp, ln = (20 + lv * 44) * z, u = (t / per + ph) % 1, y = -120 + u * (FH + 240), x = x0 - y * Math.tan(ang);
      g.strokeStyle = rgba(col, (.14 + lv * .3) * z); g.lineWidth = (.9 + lv * 1.4) * z; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.sin(ang) * ln, y + Math.cos(ang) * ln); g.stroke();
    }
    const gy0 = o.ground ?? 930, gy1 = o.ground2 ?? 1070, rs = rng((o.seed || 41) + 5);
    for (let i = 0; i < 110; i++) {
      const keep = rs(), x = rs() * 1920, y = gy0 + rs() * (gy1 - gy0), ph = rs(), per = .45 + rs() * .5; if (keep > lv) continue;
      const k = (t / per + ph) % 1, R = 4 + k * 28; g.strokeStyle = rgba(col, Math.max(0, (1 - k)) * .4); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, R, R * .28, 0, 0, TAU); g.stroke();
    }
    g.restore();
  }
  for (const ft of (o.flash || [])) {
    const u = t - ft; if (u < 0 || u > .9) continue; const a = Math.exp(-u * 7) * (.72 + .28 * Math.sin(u * 55));
    g.save(); g.fillStyle = rgba('#e6f0ff', a * .6); g.fillRect(0, 0, FW, FH);
    const bx = (o.bolt || [])[Math.round(ft * 3) % Math.max(1, (o.bolt || []).length)];
    if (bx !== undefined && u < .35) { const rb = rng(Math.round(ft * 100)); let x = bx, y = -20; g.globalCompositeOperation = 'lighter'; for (const [lw, c] of [[22, rgba('#9ab8ff', a * .6)], [7, rgba('#ffffff', a)]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx, y); let xx = bx, yy = y; const rb2 = rng(Math.round(ft * 100)); for (let s = 0; s < 9; s++) { xx += (rb2() - .5) * 110; yy += 62 + rb2() * 40; g.lineTo(xx, yy); } g.stroke(); } }
    g.restore();
  }
} });

/* glossy wet road: sheen, smeared light reflections, puddles with rain rings. o: y, level (keyframes), lights:[x..], seed, puddles */
FX.wetRoad = (o = {}) => ({ d: o.d ?? .44, draw(g, t) {
  const y0 = o.y ?? 900, lv = clamp(keyAt(o.level, t, o.base ?? .4)), r = rng(o.seed || 12), sh = o.sheen || '#a8c0cc';
  const gg = g.createLinearGradient(0, y0, 0, y0 + 360); gg.addColorStop(0, rgba(sh, .2)); gg.addColorStop(1, rgba(sh, .03)); g.fillStyle = gg; g.fillRect(-900, y0, 3800, 460);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const lx of (o.lights || [300, 1000, 1700])) { const w = 36 + Math.sin(t * 1.4 + lx) * 5, lg = g.createLinearGradient(0, y0, 0, y0 + 300); lg.addColorStop(0, rgba(o.lc || '#ffc880', .34)); lg.addColorStop(1, rgba(o.lc || '#ffc880', 0)); g.fillStyle = lg; g.fillRect(lx + 20 - w / 2, y0, w, 300); }
  g.restore();
  for (let k = 0; k < (o.puddles ?? 7); k++) {
    const px = r() * 2300 - 200, py = y0 + 50 + r() * 240, pw = 90 + r() * 170, ph = pw * .17;
    g.fillStyle = rgba(sh, .22); g.beginPath(); g.ellipse(px, py, pw, ph, 0, 0, TAU); g.fill(); g.fillStyle = rgba('#ffffff', .1); g.beginPath(); g.ellipse(px - pw * .2, py - ph * .2, pw * .5, ph * .3, 0, 0, TAU); g.fill();
    for (let j = 0; j < 3; j++) { const u = (t * (.35 + lv * 1.5) + r() + j / 3) % 1; g.strokeStyle = rgba('#ffffff', (1 - u) * .5 * clamp(lv * 1.4 + .15)); g.lineWidth = 1.6; g.beginPath(); g.ellipse(px + (r() - .5) * pw * .6, py, u * pw * .46, u * ph * .8, 0, 0, TAU); g.stroke(); }
  }
} });

/* macro leaf with a dew drop that grows on the tip, falls and ripples. o: x,y,s,per,t0,col */
FX.leafDrop = (o = {}) => ({ d: o.d ?? .55, draw(g, t) {
  const s = o.s || 1, per = o.per || 2.6, t0 = o.t0 || 0; g.save(); g.translate(o.x ?? 900, o.y ?? 360); g.scale(s, s); g.rotate(o.rot ?? .14);
  const c1 = o.col || '#3f7a5a', lg = g.createLinearGradient(-600, -200, 600, 220); lg.addColorStop(0, shade(c1, -.45)); lg.addColorStop(.5, c1); lg.addColorStop(1, shade(c1, .25));
  g.beginPath(); g.moveTo(-760, 20); g.bezierCurveTo(-520, -330, 160, -300, 640, 120); g.bezierCurveTo(160, 330, -520, 320, -760, 20); g.closePath(); g.fillStyle = lg; g.fill(); g.strokeStyle = rgba('#0c2018', .6); g.lineWidth = 4; g.stroke();
  g.strokeStyle = rgba('#d8f0d0', .5); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-740, 20); g.bezierCurveTo(-300, 10, 200, 40, 630, 118); g.stroke();
  g.lineWidth = 3; g.strokeStyle = rgba('#d8f0d0', .28); for (let i = 0; i < 9; i++) { const u = i / 9, bx = -560 + u * 940, by = lerp(10, 62, u); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 110, by + k * 90, bx + 230 - u * 60, by + k * (190 - u * 80)); g.stroke(); } }
  const rb = rng(5); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 26; i++) { const bx = -600 + rb() * 1100, by = (rb() - .5) * 360 * (1 - Math.abs(bx) / 900), br = 3 + rb() * 6; g.beginPath(); g.arc(bx, by + 40, br, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(bx + 1, by + 42, br * .5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; }
  const tx = 628, ty = 118, u = t - t0; if (u >= 0) {
    const p = (u / per) % 1, grow = clamp(p / .62), fall = clamp((p - .62) / .2), R = 8 + 26 * EASE.out(grow), sag = grow * 26 + EASE.in(fall) * 760;
    if (fall < 1) { g.save(); g.translate(tx, ty + sag); const stretch = 1 + EASE.in(fall) * .7; g.scale(1 / Math.sqrt(stretch), stretch); const dg = g.createRadialGradient(-R * .3, -R * .3, 2, 0, 0, R * 1.2); dg.addColorStop(0, 'rgba(255,255,255,.95)'); dg.addColorStop(.5, 'rgba(190,230,240,.55)'); dg.addColorStop(1, 'rgba(110,170,190,.55)'); g.fillStyle = dg; g.beginPath(); g.moveTo(0, -R * 1.9); g.bezierCurveTo(R * .9, -R * .6, R * 1.1, R * .3, 0, R); g.bezierCurveTo(-R * 1.1, R * .3, -R * .9, -R * .6, 0, -R * 1.9); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.stroke(); g.restore(); }
    const rp = clamp((p - .82) / .18); if (rp > 0 && rp < 1) { g.save(); g.translate(tx - 30, ty + 790); for (let k = 0; k < 3; k++) { const q = clamp(rp * 1.3 - k * .22); if (q <= 0 || q >= 1) continue; g.strokeStyle = rgba('#e8f6ff', (1 - q) * .8); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, q * 160, q * 40, 0, 0, TAU); g.stroke(); } g.restore(); }
  }
  g.restore();
} });

/* rainbow. o: x,y,r,at,a */
FX.rainbow = (o = {}) => ({ d: o.d ?? .06, draw(g, t) {
  const k = smooth(o.at ?? 0, (o.at ?? 0) + (o.dur || 2.4), t); if (k <= 0) return; const cols = ['#ff5a5a', '#ff9a4a', '#ffd84a', '#6ad06a', '#4ab0e8', '#5a6ae8', '#a85ae0'], R = o.r || 900, w = o.w || 34;
  g.save(); g.globalAlpha = k * (o.a ?? .5); g.globalCompositeOperation = 'screen'; g.lineWidth = w;
  cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(o.x ?? 960, o.y ?? 1000, R - i * (w - 4), Math.PI * (1 + .02), Math.PI * (1 + .02 + .96 * EASE.out(k)), false); g.stroke(); }); g.restore();
} });

/* chai tapri: tin roof on bamboo posts, bulb, counter, kettle and steam, shelves, drips from the roof edge. o: x,y(ground),s,lit (keyframes 0..1) */
FX.shelter = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const s = o.s || 1, lit = clamp(keyAt(o.lit, t, 1)); g.save(); g.translate(o.x ?? 1300, o.y ?? 900); g.scale(s, s);
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(0, -120, 20, 0, -120, 620); gl.addColorStop(0, rgba('#ffb868', .5 * lit)); gl.addColorStop(1, rgba('#ffb868', 0)); g.fillStyle = gl; g.fillRect(-700, -700, 1400, 1100); g.save(); g.translate(0, 18); g.scale(1, .2); const gg = g.createRadialGradient(0, 0, 10, 0, 0, 520); gg.addColorStop(0, rgba('#ffb868', .5 * lit)); gg.addColorStop(1, rgba('#ffb868', 0)); g.fillStyle = gg; g.beginPath(); g.arc(0, 0, 520, 0, TAU); g.fill(); g.restore(); g.restore();
  g.fillStyle = '#1c130e'; g.fillRect(-250, -300, 500, 300); g.fillStyle = rgba('#ffcf88', .55 * lit + .06); g.fillRect(-236, -286, 472, 270);
  g.fillStyle = '#5a3a22'; g.fillRect(-236, -170, 472, 14); g.fillRect(-236, -240, 472, 14);
  const jr = rng(4); for (let i = 0; i < 9; i++) { const jx = -222 + i * 52, row = i % 2; g.fillStyle = ['#c8602a', '#d8a838', '#a8452a', '#e8dcc0'][i % 4]; g.beginPath(); g.roundRect(jx, -240 - 38 + (i % 3) * 3, 36, 38, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(jx + 5, -272 + (i % 3) * 3, 6, 28); if (jr() > .5) { g.fillStyle = '#e8dcc0'; g.beginPath(); g.roundRect(jx + 4, -170 - 30, 28, 30, 5); g.fill(); } }
  g.fillStyle = '#6a4224'; g.fillRect(-270, -92, 540, 92); g.fillStyle = '#8a5a34'; g.fillRect(-278, -108, 556, 20); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-270, -70, 540, 8);
  g.fillStyle = '#9a9a96'; g.beginPath(); g.moveTo(-150, -108); g.lineTo(-170, -176); g.lineTo(-90, -176); g.lineTo(-110, -108); g.closePath(); g.fill(); g.fillRect(-176, -190, 92, 16); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-130 + i * 24, -204); g.bezierCurveTo(-130 + i * 24 + 16 * Math.sin(t * 1.7 + i), -250, -130 + i * 24 - 16 * Math.sin(t * 2.1 + i), -296, -130 + i * 24 + 8 * Math.sin(t * 1.4 + i), -340); g.globalAlpha = .45; g.stroke(); g.globalAlpha = 1; }
  g.fillStyle = '#1a1210'; for (const px of [-300, 300]) { g.fillRect(px - 9, -480, 18, 480); g.fillStyle = '#2a1c14'; g.fillRect(px - 9, -480, 5, 480); g.fillStyle = '#1a1210'; }
  g.fillStyle = '#2f4a52'; g.beginPath(); g.moveTo(-380, -468); g.lineTo(380, -468); g.lineTo(330, -540); g.lineTo(-330, -540); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 54, -468); g.lineTo(i * 46, -540); g.stroke(); } g.fillStyle = '#1e3238'; g.fillRect(-380, -472, 760, 14);
  g.fillStyle = '#6a3a1a'; g.fillRect(-120, -446, 240, 62); TXT(g, 'चाय', 0, -396, 52, '#ffe9a8', { glow: 14 });
  g.strokeStyle = '#14100e'; g.lineWidth = 3; g.beginPath(); g.moveTo(180, -468); g.lineTo(180, -400); g.stroke(); const bg = g.createRadialGradient(180, -392, 2, 180, -392, 90); bg.addColorStop(0, rgba('#fff0b0', .9 * lit)); bg.addColorStop(1, rgba('#ffb868', 0)); g.fillStyle = bg; g.fillRect(90, -482, 180, 180); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(180, -392, 9, 0, TAU); g.fill();
  const rd = rng(9); g.fillStyle = 'rgba(210,235,255,.75)'; for (let i = 0; i < 16; i++) { const dx = -370 + i * 49 + rd() * 20, per = .5 + rd() * .4, u = (t / per + rd()) % 1; g.beginPath(); g.ellipse(dx, -468 + u * 470, 2.2, 7, 0, 0, TAU); g.fill(); }
  g.restore();
} });

/* ---- pictograms ---- */
function drawWalker(g, x, y, s, ph, col) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; const sw = Math.sin(ph); g.beginPath(); g.arc(0, -110, 17, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, -88); g.lineTo(2, -38); g.stroke(); g.beginPath(); g.moveTo(2, -38); g.lineTo(sw * 28, 0); g.moveTo(2, -38); g.lineTo(-sw * 28, 0); g.stroke(); g.beginPath(); g.moveTo(0, -78); g.lineTo(-sw * 24, -48); g.moveTo(0, -78); g.lineTo(sw * 24, -48); g.stroke(); g.restore(); }
function drawCyclist(g, x, y, s, ph, col, bikeCol) { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round'; const wr = 36; for (const wx of [-52, 52]) { g.strokeStyle = bikeCol || '#e8e4d8'; g.lineWidth = 7; g.beginPath(); g.arc(wx, -wr, wr, 0, TAU); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = ph * 1.6 + i * TAU / 6; g.beginPath(); g.moveTo(wx, -wr); g.lineTo(wx + Math.cos(a) * wr, -wr + Math.sin(a) * wr); g.stroke(); } }
  g.strokeStyle = bikeCol || '#e8e4d8'; g.lineWidth = 7; g.beginPath(); g.moveTo(-52, -wr); g.lineTo(-10, -86); g.lineTo(34, -86); g.lineTo(52, -wr); g.moveTo(-10, -86); g.lineTo(6, -wr); g.lineTo(-52, -wr); g.moveTo(34, -86); g.lineTo(30, -100); g.moveTo(24, -102); g.lineTo(42, -102); g.stroke();
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 12; const px = 6 + Math.cos(ph) * 14, py = -wr + Math.sin(ph) * 14, qx = 6 - Math.cos(ph) * 14, qy = -wr - Math.sin(ph) * 14;
  g.beginPath(); g.moveTo(-8, -92); g.lineTo(px + 6, py - 18); g.lineTo(px, py); g.moveTo(-8, -92); g.lineTo(qx + 6, qy - 18); g.lineTo(qx, qy); g.stroke(); g.beginPath(); g.moveTo(-8, -96); g.lineTo(24, -138); g.stroke(); g.beginPath(); g.moveTo(24, -136); g.lineTo(38, -108); g.stroke(); g.beginPath(); g.arc(30, -158, 16, 0, TAU); g.fill(); g.restore(); }
FX.bike = (o = {}) => ({ d: o.d ?? .6, draw(g, t) { const x = typeof o.x === 'object' ? keyAt(o.x, t, 0) : (o.x ?? 960); const ph = (o.spin ?? 0) ? t * o.spin : (o.ph ?? 0); if (o.rider === false) { drawCyclist(g, x, o.y ?? 900, o.s || 1, ph, 'rgba(0,0,0,0)', o.col); } else drawCyclist(g, x, o.y ?? 900, o.s || 1, ph, o.rider || '#3f9a8a', o.col); } });

/* ---- charts ---- */
/* the Region-Beta curve: x = how big the problem is, y = how long we put up with it. A cliff right after the Beta Threshold.
   o: x,y,w,h (origin bottom-left), th (0..1), t0, draw:[t,dur], dot:[[t,x01],..], marks:[{x,text,at,color,dy,dx,side}], zone:at, thAt, xl, yl, labelAt, until */
FX.betaChart = (o = {}) => ({ d: o.d ?? .85, screen: !o.world, draw(g, t) {
  const x0 = o.x ?? 330, y0 = o.y ?? 900, w = o.w ?? 1260, h = o.h ?? 600, th = o.th ?? .56, u0 = t - (o.t0 ?? 0); if (u0 < 0) return; const a = smooth(0, .5, u0) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1); if (a <= 0) return;
  const f = x => x < th ? .08 + .84 * Math.pow(x / th, 1.7) : .08 + .84 * Math.exp(-(x - th) * 13), P = x => [x0 + x * w, y0 - f(x) * h * .86];
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,10,16,.6)'; rr(g, x0 - 120, y0 - h - 70, w + 200, h + 190, 28); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(235,240,255,.7)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0 - h); g.lineTo(x0, y0); g.lineTo(x0 + w + 20, y0); g.stroke(); g.fillStyle = 'rgba(235,240,255,.7)'; g.beginPath(); g.moveTo(x0 - 9, y0 - h + 6); g.lineTo(x0, y0 - h - 12); g.lineTo(x0 + 9, y0 - h + 6); g.fill(); g.beginPath(); g.moveTo(x0 + w + 12, y0 - 9); g.lineTo(x0 + w + 30, y0); g.lineTo(x0 + w + 12, y0 + 9); g.fill();
  TXT(g, o.xl || 'समस्या का दर्द', x0 + w / 2, y0 + 62, 36, '#cfd8e8', { glow: 0 }); g.save(); g.translate(x0 - 62, y0 - h / 2); g.rotate(-Math.PI / 2); TXT(g, o.yl || 'कितने समय तक सहते हैं', 0, 0, 34, '#cfd8e8', { glow: 0 }); g.restore();
  const zk = o.zone === undefined ? 1 : smooth(o.zone, o.zone + .8, t);
  if (zk > 0) { const zg = g.createLinearGradient(x0, 0, x0 + th * w, 0); zg.addColorStop(0, rgba('#ffb040', 0)); zg.addColorStop(.35, rgba('#ffb040', .2 * zk)); zg.addColorStop(1, rgba('#ff7a40', .3 * zk)); g.fillStyle = zg; g.fillRect(x0 + th * w * .18, y0 - h, th * w * .82, h); TXT(g, 'Region-Beta', x0 + th * w * .6, y0 - h + 36, 38, rgba('#ffd08a', zk), { glow: 10 }); }
  const tk = o.thAt === undefined ? 1 : EASE.out(clamp((t - o.thAt) / .7)); if (tk > 0) { const tx = x0 + th * w; g.save(); g.setLineDash([14, 12]); g.strokeStyle = rgba('#ffe9a8', .95); g.lineWidth = 4; g.shadowColor = '#ffd890'; g.shadowBlur = 16; g.beginPath(); g.moveTo(tx, y0); g.lineTo(tx, y0 - h * tk); g.stroke(); g.restore(); if (tk > .8) { TXT(g, 'Beta Threshold', tx + 14, y0 - h - 18, 36, '#ffe9a8', { align: 'left', glow: 12 }); } const ak = smooth((o.thAt ?? 0) + .5, (o.thAt ?? 0) + 1.2, t); if (ak > 0) { g.fillStyle = rgba('#8ae0b0', ak); TXT(g, 'एक्शन ज़ोन', x0 + (th + (1 - th) * .5) * w, y0 - h + 36, 36, rgba('#8ae0b0', ak), { glow: 10 }); } }
  const dr = o.draw || [0, 2], p = EASE.io(clamp((t - (o.t0 ?? 0) - dr[0]) / dr[1])), N = 160; if (p > 0) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; const pts = []; for (let i = 0; i <= N * p; i++) pts.push(P(i / N)); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#8ad0ff', .4); g.lineWidth = 22; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#e6f6ff'; g.lineWidth = 7; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.restore(); }
  for (const m of (o.marks || [])) { const k = EASE.back(clamp((t - m.at) / .5)); if (k <= 0) continue; const [px, py] = P(m.x), col = m.color || '#ffe9a8', dy = m.dy ?? -86, dx = m.dx ?? 0; g.save(); g.globalAlpha = Math.min(1, k * 1.4) * a; g.translate(px, py); g.strokeStyle = rgba(col, .8); g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(dx, dy + 14); g.stroke(); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 18; g.beginPath(); g.arc(0, 0, 13 * k, 0, TAU); g.fill(); g.shadowBlur = 0; g.font = '34px Tiro, serif'; const tw = g.measureText(m.text).width + 36; g.scale(k, k); g.fillStyle = 'rgba(8,12,18,.85)'; rr(g, dx - tw / 2, dy - 36, tw, 52, 14); g.fill(); g.strokeStyle = rgba(col, .7); g.lineWidth = 2; g.stroke(); TXT(g, m.text, dx, dy + 2, 32, col, { glow: 6 }); g.restore(); }
  if (o.dot) { const dx = clamp(keyAt(o.dot, t, 0)), [px, py] = P(dx); g.save(); g.globalCompositeOperation = 'lighter'; const dg = g.createRadialGradient(px, py, 2, px, py, 54); dg.addColorStop(0, 'rgba(255,255,255,.95)'); dg.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = dg; g.fillRect(px - 60, py - 60, 120, 120); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, py, 10, 0, TAU); g.fill(); }
  g.restore();
} });

/* two career lines over three years: Rohan stays flat, Vikram crashes at once, then climbs. o: x,y,w,h,t0,dur,hold */
FX.lifeLines = (o = {}) => ({ d: o.d ?? .85, screen: !o.world, draw(g, t) {
  const x0 = o.x ?? 300, y0 = o.y ?? 900, w = o.w ?? 1320, h = o.h ?? 600, u0 = t - (o.t0 ?? 0); if (u0 < 0) return; const a = smooth(0, .5, u0) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1), p = EASE.io(clamp(u0 / (o.dur || 6)));
  const vik = x => { const v0 = .42; if (x < .4) return v0 + .01 * Math.sin(x * 14); if (x < .46) return lerp(v0, .06, smooth(.4, .46, x)); if (x < .9) return .06 + .02 * Math.sin(x * 9); return lerp(.07, .94, Math.pow(smooth(.9, 3, x), .8)) + .015 * Math.sin(x * 7); }, roh = x => .42 + .018 * Math.sin(x * 5.5) - .012 * x;
  const X = x => x0 + x / 3 * w, Y = v => y0 - v * h;
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,10,16,.62)'; rr(g, x0 - 110, y0 - h - 70, w + 200, h + 190, 28); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = 'rgba(235,240,255,.6)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0 - h); g.lineTo(x0, y0); g.lineTo(x0 + w + 10, y0); g.stroke();
  [['आज', 0], ['१ साल', 1], ['२ साल', 2], ['३ साल', 3]].forEach(([s, v]) => { g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(v), y0); g.lineTo(X(v), y0 - h); g.stroke(); TXT(g, s, X(v), y0 + 48, 30, '#cfd8e8', { glow: 0 }); });
  g.save(); g.translate(x0 - 56, y0 - h / 2); g.rotate(-Math.PI / 2); TXT(g, 'करियर', 0, 0, 32, '#cfd8e8', { glow: 0 }); g.restore();
  const line = (fn, col, lim) => { const N = 220; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(col, .35); g.lineWidth = 20; g.beginPath(); for (let i = 0; i <= N * lim; i++) { const x = i / N * 3; i ? g.lineTo(X(x), Y(fn(x))) : g.moveTo(X(x), Y(fn(x))); } g.stroke(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = col; g.lineWidth = 7; g.stroke(); g.restore(); const ex = lim * 3; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 20; g.beginPath(); g.arc(X(ex), Y(fn(ex)), 13, 0, TAU); g.fill(); g.shadowBlur = 0; return [X(ex), Y(fn(ex))]; };
  const pr = line(roh, '#6ab4ff', p), pv = line(vik, '#ff9a4a', p);
  TXT(g, 'रोहन', pr[0] + 26, pr[1] + (p > .9 ? 54 : -24), 34, '#9ad0ff', { align: 'left', glow: 8 }); TXT(g, 'विक्रम', pv[0] + 26, pv[1] - 20, 34, '#ffb878', { align: 'left', glow: 8 });
  const mk = (x, v, text, col, dy, at, dx = 0) => { const k = EASE.back(clamp((p * 3 - at) / .3)); if (k <= 0) return; g.save(); g.translate(X(x) + dx, Y(v)); g.scale(k, k); g.fillStyle = 'rgba(8,12,18,.85)'; g.font = '30px Tiro, serif'; const tw = g.measureText(text).width + 30; rr(g, -tw / 2, dy - 34, tw, 48, 12); g.fill(); g.strokeStyle = rgba(col, .75); g.lineWidth = 2; g.stroke(); TXT(g, text, 0, dy, 28, col, { glow: 5 }); g.strokeStyle = rgba(col, .6); g.beginPath(); g.moveTo(0, dy + 14); g.lineTo(0, 0); g.stroke(); g.restore(); };
  if (o.marks !== false) { mk(.43, .06, 'कंपनी बंद', '#ff7a6a', -60, .44, -120); mk(.9, .09, '६ महीने बाद: नई शुरुआत', '#8ae0b0', -110, .62, 150); if (p > .98) { g.save(); const k = EASE.out(clamp((t - (o.t0 ?? 0) - (o.dur || 6) - .2) / .6)); g.globalAlpha = k; TXT(g, '"सही समय"?', X(2.0), Y(.5) - 30, 38, '#9ad0ff', { glow: 8 }); g.restore(); } }
  g.restore();
} });

/* thermometer-style pain meter with a dashed Beta Threshold. o: x,y,h,level (kf), th (number or kf), label, at, until, bell (time), side */
FX.painMeter = (o = {}) => ({ d: o.d ?? .86, screen: !o.world, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const lv = clamp(keyAt(o.level, t, 0)), th = Array.isArray(o.th) ? keyAt(o.th, t, .6) : (o.th ?? .6), s = o.s || 1, H = (o.h || 560), W = 78, above = lv > th + .005;
  g.save(); g.globalAlpha = a; g.translate(o.x ?? 1560, o.y ?? 860); g.scale(s, s);
  const col = above ? '#ff5a48' : lv > th * .7 ? '#f0b030' : '#6ad09a', shake = above ? Math.sin(t * 50) * 2.4 : 0; g.translate(shake, 0);
  g.fillStyle = 'rgba(8,12,18,.7)'; rr(g, -W / 2 - 14, -H - 20, W + 28, H + 80, 40); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, -W / 2, -H, W, H, 36); g.fill();
  g.save(); rr(g, -W / 2, -H, W, H, 36); g.clip(); const fg = g.createLinearGradient(0, 0, 0, -H); fg.addColorStop(0, '#6ad09a'); fg.addColorStop(.5, '#f0b030'); fg.addColorStop(1, '#ff4a38'); g.fillStyle = fg; g.fillRect(-W / 2, 0, W, -H * lv); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-W / 2 + 10, -H * lv, 12, H * lv); g.restore();
  g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 24; g.beginPath(); g.arc(0, 30, 54, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(-16, 14, 14, 0, TAU); g.fill();
  const ty = -H * th; g.save(); g.setLineDash([12, 9]); g.strokeStyle = '#ffe9a8'; g.lineWidth = 4; g.shadowColor = '#ffd890'; g.shadowBlur = 12; g.beginPath(); g.moveTo(-W / 2 - 60, ty); g.lineTo(W / 2 + 60, ty); g.stroke(); g.restore();
  const sd = o.side || 1; TXT(g, 'Beta Threshold', sd * (W / 2 + 76), ty + 10, 32, '#ffe9a8', { align: sd > 0 ? 'left' : 'right', glow: 8 });
  const bk = o.bell === undefined ? 0 : t - o.bell; if (bk > 0 && bk < 1.2) { g.strokeStyle = rgba('#ffe9a8', (1 - bk / 1.2) * .8); g.lineWidth = 5; g.beginPath(); g.arc(0, ty, 40 + bk * 280, 0, TAU); g.stroke(); }
  if (above) { const pk = .6 + .4 * Math.sin(t * 9); TXT(g, 'एक्शन!', sd * (W / 2 + 76), -H * lv, 56, rgba('#ff8a78', pk), { align: sd > 0 ? 'left' : 'right', glow: 18, stroke: 6 }); } else if (o.state) TXT(g, o.state, sd * (W / 2 + 76), -H * lv + 10, 34, '#cfe8d0', { align: sd > 0 ? 'left' : 'right', glow: 6 });
  if (o.label) TXT(g, o.label, 0, 108, 36, '#f0e6cc', { glow: 6 });
  g.restore();
} });

/* walk 1 km vs ride 3 km: two lanes with the same clock. o: x0,x1,y0,y1 (lane y), t0, dur (seconds for 15 min), show:[bool,bool] (or kf), done flags */
FX.routeRace = (o = {}) => ({ d: o.d ?? .84, screen: !o.world, draw(g, t) {
  const u = t - (o.t0 ?? 0); if (u < 0) return; const a = smooth(0, .5, u) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1); if (a <= 0) return;
  const X0 = o.x0 ?? 330, KM = (o.x1 ?? 1620) - X0, per = KM / 3, ys = o.ys || [400, 690], show = o.show || [1, 1], tau = EASE.lin(clamp(u / (o.dur || 7))) * 15, ph = u * 8;
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,10,16,.55)'; rr(g, X0 - 190, 190, KM + 380, 700, 32); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke();
  const lanes = [{ km: 1, mins: 15, c: '#ffd08a', name: 'पैदल · १ किमी', done: '१५ मिनट' }, { km: 3, mins: 7, c: '#6ad0c0', name: 'बाइक · ३ किमी', done: '७ मिनट' }];
  lanes.forEach((L, i) => {
    const k = (Array.isArray(show) ? show[i] : keyAt(show, t, 1)); if (!k) return; const y = ys[i], len = per * L.km, p = clamp(tau / L.mins), ex = X0 + len * EASE.io(p * .0 + p) * 1, sx = X0 + len * p;
    g.fillStyle = 'rgba(40,48,58,.9)'; rr(g, X0 - 20, y - 12, len + 40, 40, 20); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.setLineDash([22, 18]); g.beginPath(); g.moveTo(X0, y + 8); g.lineTo(X0 + len, y + 8); g.stroke(); g.setLineDash([]);
    for (let q = 0; q <= L.km; q++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(X0 + q * per - 2, y + 28, 4, 20); TXT(g, NUMD(q) + ' किमी', X0 + q * per, y + 82, 28, '#cfd8e8', { glow: 0 }); }
    g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(X0 - 36, y - 40); g.lineTo(X0 - 6, y - 76); g.lineTo(X0 + 24, y - 40); g.closePath(); g.fill(); g.fillRect(X0 - 26, y - 40, 40, 36);
    const ex2 = X0 + len + 34; g.fillStyle = '#c8602a'; g.fillRect(ex2 - 28, y - 72, 56, 66); g.fillStyle = '#e8dcc0'; g.fillRect(ex2 - 34, y - 82, 68, 14); TXT(g, 'दुकान', ex2, y - 96, 26, '#ffe9a8', { glow: 4 });
    const fin = p >= 1; if (i === 0) drawWalker(g, sx, y - 4, 1.05, ph * .8 * (fin ? 0 : 1), L.c); else drawCyclist(g, sx, y + 2, .85, fin ? 0 : ph * 1.5, L.c, '#f0ece0');
    if (fin) { const q = EASE.back(clamp((tau - L.mins) / .5 + .001)); g.save(); g.translate(X0 + len / 2, y - 130); g.scale(Math.min(1, q + .001), Math.min(1, q + .001)); g.fillStyle = 'rgba(8,12,18,.9)'; rr(g, -190, -46, 380, 80, 20); g.fill(); g.strokeStyle = rgba(L.c, .9); g.lineWidth = 3; g.stroke(); TXT(g, L.name + ' : ' + L.done, 0, 8, 34, L.c, { glow: 8 }); g.restore(); }
    else TXT(g, L.name, X0 - 26, y - 116, 30, L.c, { align: 'left', glow: 6 });
  });
  const mm = Math.floor(tau); g.save(); g.translate((o.x0 ?? 330) + KM / 2, 262); g.fillStyle = 'rgba(8,12,18,.9)'; rr(g, -190, -46, 380, 76, 22); g.fill(); g.strokeStyle = 'rgba(255,233,168,.6)'; g.lineWidth = 2.5; g.stroke(); TXT(g, 'समय: ' + NUMD(mm) + ' मिनट', 0, 8, 40, '#ffe9a8', { glow: 8 }); g.restore();
  g.restore();
} });

/* a wall-calendar page that flips away every `per` seconds. o: x,y,s,t0,per,items:[{big,small}] */
FX.pageFlip = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const u = t - (o.t0 ?? 0), items = o.items || [{ big: '२०२६', small: '' }], per = o.per || 1.2; if (u < 0) return; const n = Math.min(items.length - 1, Math.floor(u / per)), q = clamp((u - n * per - per * .55) / (per * .45)), last = n === items.length - 1 && u >= (items.length - 1) * per;
  const page = (it, k, fl) => { g.save(); g.translate(0, -230); g.scale(1, Math.max(.02, fl)); g.translate(0, 230); g.fillStyle = '#f6f0e0'; rr(g, -190, -230, 380, 430, 10); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#b8322a'; g.fillRect(-190, -230, 380, 90); TXT(g, it.small || 'साल', 0, -168, 44, '#ffeede', { glow: 0 }); TXT(g, it.big, 0, 80, 130, '#2a2018', { glow: 0 }); g.restore(); };
  g.save(); g.translate(o.x ?? 960, o.y ?? 540); g.scale(o.s || 1, o.s || 1); g.rotate(o.rot || 0);
  g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, -176, -216, 380, 430, 10); g.fill(); if (n + 1 < items.length) page(items[n + 1], 0, 1);
  if (!last || n === items.length - 1) { const fl = Math.cos(q * Math.PI / 2); if (q < 1 || n === items.length - 1) { g.save(); if (q > 0 && n < items.length - 1) { g.translate(0, q * q * 120); g.globalAlpha = 1 - q * .6; } page(items[n], 0, n < items.length - 1 ? fl : 1); g.restore(); } }
  g.strokeStyle = '#222'; g.lineWidth = 6; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 38, -246); g.lineTo(i * 38, -214); g.stroke(); } g.restore();
} });

/* a round clock; the minute hand sweeps `mins` minutes and a wedge fills. o: x,y,r,t0,dur,mins,color,label */
FX.clockFace = (o = {}) => ({ d: o.d ?? .8, screen: !o.world, draw(g, t) {
  const u = t - (o.t0 ?? 0); if (u < 0) return; const a = smooth(0, .4, u) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1), R = o.r || 160, mins = (o.mins ?? 15) * EASE.io(clamp(u / (o.dur || 3))), col = o.color || '#ffd890';
  g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 300); const bg = g.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R); bg.addColorStop(0, '#fff8e6'); bg.addColorStop(1, '#d6cdb4'); g.fillStyle = bg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = '#3a2a1a'; g.lineWidth = 10; g.stroke();
  g.fillStyle = rgba(col, .65); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 12, -Math.PI / 2, -Math.PI / 2 + mins / 60 * TAU); g.closePath(); g.fill();
  g.strokeStyle = '#2a1e14'; g.lineWidth = 4; for (let i = 0; i < 60; i++) { const an = i / 60 * TAU, l = i % 5 ? 8 : 18; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(Math.sin(an) * (R - 8), -Math.cos(an) * (R - 8)); g.lineTo(Math.sin(an) * (R - 8 - l), -Math.cos(an) * (R - 8 - l)); g.stroke(); }
  const an = mins / 60 * TAU; g.strokeStyle = '#a8200e'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(an) * (R - 28), -Math.cos(an) * (R - 28)); g.stroke(); g.strokeStyle = '#2a1e14'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(an / 12) * R * .5, -Math.cos(an / 12) * R * .5); g.stroke(); g.fillStyle = '#2a1e14'; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill();
  if (o.label) TXT(g, o.label.replace('#', NUMD(Math.round(mins))), 0, R + 64, 48, col, { glow: 12, stroke: 5 }); g.restore();
} });

/* hourglass; sand level top (kf 0..1). o: x,y,s,level,at */
FX.hourglass = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const lv = clamp(keyAt(o.level, t, 1)), s = o.s || 1; g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 600); g.scale(s, s);
  const glass = () => { g.beginPath(); g.moveTo(-110, -200); g.lineTo(110, -200); g.bezierCurveTo(110, -90, 14, -40, 14, 0); g.bezierCurveTo(14, 40, 110, 90, 110, 200); g.lineTo(-110, 200); g.bezierCurveTo(-110, 90, -14, 40, -14, 0); g.bezierCurveTo(-14, -40, -110, -90, -110, -200); g.closePath(); };
  g.save(); glass(); g.clip(); g.fillStyle = '#f0c868'; g.beginPath(); g.moveTo(-110 + (1 - lv) * 70, -200 + (1 - lv) * 150); g.lineTo(110 - (1 - lv) * 70, -200 + (1 - lv) * 150); g.lineTo(110, -200 + 170); g.lineTo(14, 0); g.lineTo(-14, 0); g.lineTo(-110, -30); g.closePath(); g.fill(); if (lv > .01) { g.fillRect(-3, 0, 6, 190 * (1 - lv * .1)); } const bl = 1 - lv; g.beginPath(); g.moveTo(-100, 200); g.quadraticCurveTo(0, 200 - bl * 330, 100, 200); g.closePath(); g.fillStyle = '#f0c868'; g.fill(); g.restore();
  g.fillStyle = 'rgba(220,240,255,.1)'; glass(); g.fill(); g.strokeStyle = 'rgba(235,248,255,.8)'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#6a4224'; rr(g, -134, -224, 268, 26, 8); g.fill(); rr(g, -134, 198, 268, 26, 8); g.fill(); g.restore();
} });

/* calendar of N days that get ticked off; the last day is circled in red. o: x,y,days,cols,cell,t0,per,label,until */
FX.calendar60 = (o = {}) => ({ d: o.d ?? .84, screen: !o.world, draw(g, t) {
  const u = t - (o.t0 ?? 0); if (u < 0) return; const a = smooth(0, .5, u) * (o.until ? 1 - smooth(o.until, o.until + .5, t) : 1), n = o.days || 60, cols = o.cols || 12, c = o.cell || 84, rows = Math.ceil(n / cols), per = o.per ?? .05, W = cols * c, H = rows * c; if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate((o.x ?? 960) - W / 2, (o.y ?? 540) - H / 2); g.fillStyle = 'rgba(246,240,224,.96)'; rr(g, -40, -120, W + 80, H + 180, 24); g.fill(); g.fillStyle = '#b8322a'; g.beginPath(); g.roundRect(-40, -120, W + 80, 90, [24, 24, 0, 0]); g.fill(); TXT(g, o.title || 'मेरी डेडलाइन', W / 2, -56, 50, '#fff4e4', { glow: 0 });
  const done = Math.floor(clamp((u - .6) / (per * n)) * n);
  for (let i = 0; i < n; i++) { const cx = (i % cols) * c, cy = Math.floor(i / cols) * c; g.strokeStyle = 'rgba(60,40,30,.28)'; g.lineWidth = 2; g.strokeRect(cx + 4, cy + 4, c - 8, c - 8); g.fillStyle = 'rgba(60,40,30,.55)'; g.font = `${c * .26}px Tiro, serif`; g.textAlign = 'left'; g.fillText(NUMD(i + 1), cx + 10, cy + c * .36);
    if (i < done) { const k = EASE.back(clamp((u - .6 - i * per) / .3)); g.save(); g.translate(cx + c / 2, cy + c / 2 + 8); g.scale(k, k); g.strokeStyle = '#2f9a5a'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-18, 2); g.lineTo(-4, 16); g.lineTo(20, -16); g.stroke(); g.restore(); } }
  const lk = EASE.out(clamp((u - .6 - n * per) / .6)); if (lk > 0) { const cx = ((n - 1) % cols) * c + c / 2, cy = Math.floor((n - 1) / cols) * c + c / 2; g.strokeStyle = '#d8281a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.ellipse(cx, cy, c * .58, c * .5, -.2, -Math.PI / 2, -Math.PI / 2 + TAU * lk); g.stroke(); if (lk > .9) TXT(g, o.label || 'डेडलाइन', cx, cy + c * 1.06 + 20, 40, '#d8281a', { glow: 0 }); }
  g.restore();
} });

/* an open book whose pages flip; a big counter shows how many. o: x,y,s,t0,per,flips,thick */
FX.openBook = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const u = t - (o.t0 ?? 0); if (u < 0) return; const a = smooth(0, .4, u), per = o.per || .7, nF = o.flips ?? 5, s = o.s || 1; g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 640); g.scale(s, s);
  const PW = 250, PH = 330; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, PH * .5 + 30, PW * 1.1, 26, 0, 0, TAU); g.fill();
  const th = o.thick ?? 14; g.fillStyle = '#6a3a22'; rr(g, -PW - 18, -PH / 2 - 14, PW * 2 + 36, PH + 28 + th, 14); g.fill(); for (const k of [-1, 1]) { g.fillStyle = '#e8e0cc'; g.beginPath(); g.moveTo(0, -PH / 2); g.lineTo(k * PW, -PH / 2 + 6); g.lineTo(k * PW, PH / 2 + 6 + th); g.lineTo(0, PH / 2 + th); g.closePath(); g.fill(); g.fillStyle = '#fbf6e8'; g.beginPath(); g.moveTo(0, -PH / 2); g.lineTo(k * PW, -PH / 2 + 6); g.lineTo(k * PW, PH / 2 + 6); g.lineTo(0, PH / 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,50,30,.3)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const yy = -PH / 2 + 50 + i * 30; g.beginPath(); g.moveTo(k * 36, yy + 2); g.lineTo(k * (PW - 36), yy + 6); g.stroke(); } }
  const done = Math.min(nF, Math.floor(u / per)); for (let i = 0; i < nF; i++) { const q = clamp((u - i * per) / (per * .9)); if (q <= 0 || q >= 1) continue; const ang = q * Math.PI, cx = Math.cos(ang) * PW, lift = Math.sin(ang) * 34; g.fillStyle = q < .5 ? '#fbf6e8' : '#efe6cf'; g.beginPath(); g.moveTo(0, -PH / 2); g.quadraticCurveTo(cx * .5, -PH / 2 - lift, cx, -PH / 2 + 6 - lift * .4); g.lineTo(cx, PH / 2 + 6 - lift * .4); g.quadraticCurveTo(cx * .5, PH / 2 - lift * .3, 0, PH / 2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,50,30,.35)'; g.lineWidth = 2; g.stroke(); }
  if (o.counter !== false) { const sc = 1 + (1 - EASE.out(clamp((u - done * per) / .3))) * .3 * (done > 0 ? 1 : 0); g.save(); g.translate(0, -PH / 2 - 120); g.scale(sc, sc); TXT(g, NUMD(done) + ' / ' + NUMD(nF), 0, 0, 120, '#ffe9a8', { glow: 20, stroke: 10 }); g.restore(); }
  g.restore();
} });

/* ---- mind pieces ---- */
/* side-view brain with glowing neurons, a shield on the right that bounces incoming "change" arrows, and a battery of energy.
   o: x,y,s,at,until,color,energy (kf 0..1),sleep (kf 0..1),shield (kf 0..1),arrows:[{at,text}],crackAt */
FX.brain = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const s = o.s || 1, col = o.color || '#ff9ac0', en = clamp(keyAt(o.energy, t, .7)), sl = clamp(keyAt(o.sleep, t, 0)), sh = clamp(keyAt(o.shield, t, 0)), pulse = 1 + Math.sin(t * (1.6 + en * 3)) * .014 * (1 - sl);
  g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 540); g.scale(s * pulse, s * pulse);
  g.save(); g.globalCompositeOperation = 'lighter'; const hg = g.createRadialGradient(0, -20, 40, 0, -20, 420); hg.addColorStop(0, rgba(col, .38 * (1 - sl * .7))); hg.addColorStop(1, rgba(col, 0)); g.fillStyle = hg; g.fillRect(-460, -440, 920, 880); g.restore();
  const brain = () => { g.beginPath(); g.moveTo(-200, 40); g.bezierCurveTo(-262, -30, -240, -140, -140, -172); g.bezierCurveTo(-90, -224, 40, -232, 100, -192); g.bezierCurveTo(200, -184, 262, -100, 240, -20); g.bezierCurveTo(262, 40, 222, 100, 150, 112); g.bezierCurveTo(120, 152, 60, 152, 30, 122); g.bezierCurveTo(-20, 152, -90, 152, -120, 112); g.bezierCurveTo(-190, 112, -232, 90, -200, 40); g.closePath(); };
  g.fillStyle = shade('#b890a8', -.25 - sl * .2); g.beginPath(); g.ellipse(170, 118, 62, 38, .2, 0, TAU); g.fill(); g.fillStyle = shade('#a07890', -.3); g.fillRect(52, 118, 34, 120);
  brain(); const bg = g.createLinearGradient(-200, -220, 200, 140); bg.addColorStop(0, shade('#e8b8c8', -sl * .35)); bg.addColorStop(1, shade('#a8789a', -sl * .4)); g.fillStyle = bg; g.fill(); g.strokeStyle = 'rgba(40,10,30,.7)'; g.lineWidth = 5; g.stroke();
  g.save(); brain(); g.clip(); g.strokeStyle = 'rgba(70,20,50,.45)'; g.lineWidth = 5; g.lineCap = 'round'; const rb = rng(11); for (let i = 0; i < 16; i++) { const bx = -230 + rb() * 460, by = -210 + rb() * 330; g.beginPath(); g.moveTo(bx, by); for (let k = 1; k <= 4; k++) g.quadraticCurveTo(bx + k * 26 + (rb() - .5) * 40, by + (k % 2 ? -22 : 22), bx + k * 30, by + (rb() - .5) * 26); g.stroke(); }
  const nodes = []; for (let i = 0; i < 22; i++) nodes.push([-200 + rb() * 420, -190 + rb() * 290]);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < nodes.length; i++) { const A = nodes[i], B = nodes[(i * 7 + 3) % nodes.length]; g.strokeStyle = rgba(col, .22 * (1 - sl * .8)); g.lineWidth = 2; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); const q = (t * (.3 + en * .9) * (1 - sl * .85) + i * .21) % 1; g.fillStyle = rgba('#fff4d0', (.9 * en + .1) * (1 - sl * .85)); g.beginPath(); g.arc(lerp(A[0], B[0], q), lerp(A[1], B[1], q), 4.5, 0, TAU); g.fill(); }
  for (const nd of nodes) { g.fillStyle = rgba(col, .75 * (1 - sl * .7)); g.beginPath(); g.arc(nd[0], nd[1], 6, 0, TAU); g.fill(); } g.restore();
  if (sl > .1) { for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; TXT(g, 'z', 250 + u * 90, -190 - u * 190, 50 + i * 12, rgba('#cfd8ff', (1 - u) * sl), { glow: 8 }); } }
  const sk = o.crackAt === undefined ? 0 : clamp((t - o.crackAt) / .6);
  if (sh > .01) { g.save(); g.globalAlpha = a * sh * (1 - sk * .75); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const [rad, lw, c, al] of [[330, 26, '#6ab8ff', .22], [330, 7, '#cfe8ff', .9], [352, 3, '#9ad0ff', .6]]) { g.strokeStyle = rgba(c, al); g.lineWidth = lw; g.beginPath(); g.arc(-30, -10, rad, -1.0, 1.0); g.stroke(); } if (sk < 1) for (let i = -3; i <= 3; i++) { const an = i * .28, px = -30 + Math.cos(an) * 330, py = -10 + Math.sin(an) * 330; g.fillStyle = rgba('#cfe8ff', .22); g.beginPath(); for (let k = 0; k < 6; k++) { const aa = k / 6 * TAU; g.lineTo(px + Math.cos(aa) * 30, py + Math.sin(aa) * 30); } g.closePath(); g.fill(); } g.restore();
    if (sk > 0) { g.strokeStyle = rgba('#ffffff', (1 - sk) * .9); g.lineWidth = 4; for (let i = 0; i < 5; i++) { const an = -.7 + i * .35 + sk * .4; g.beginPath(); g.moveTo(-30 + Math.cos(an) * 330, -10 + Math.sin(an) * 330); g.lineTo(-30 + Math.cos(an) * (330 + 90 * sk), -10 + Math.sin(an) * (330 + 90 * sk)); g.stroke(); } } }
  for (const ar of (o.arrows || [])) { const u = t - ar.at; if (u < 0 || u > 1.6) continue; const hit = .7, x = u < hit ? lerp(900, 330, EASE.in(u / hit)) : lerp(330, 780, EASE.out((u - hit) / .9)), y = -10 + (u < hit ? 0 : (u - hit) * 120 * (ar.dir || 1)), rot = u < hit ? Math.PI : Math.PI + (u - hit) * 3.4;
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a * (u < hit ? 1 : 1 - (u - hit) / .9); g.fillStyle = '#ffd890'; g.shadowColor = '#ffd890'; g.shadowBlur = 16; g.beginPath(); g.moveTo(0, -12); g.lineTo(120, -12); g.lineTo(120, -28); g.lineTo(170, 0); g.lineTo(120, 28); g.lineTo(120, 12); g.lineTo(0, 12); g.closePath(); g.fill(); g.restore(); if (ar.text) { g.save(); g.globalAlpha = a * (u < hit ? 1 : Math.max(0, 1 - (u - hit) / .5)); TXT(g, ar.text, x + (u < hit ? 150 : 150), y - 44, 38, '#ffe9a8', { glow: 8 }); g.restore(); }
    if (u > hit - .05 && u < hit + .35) { const q = (u - hit + .05) / .4; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#ffffff', 1 - q); g.lineWidth = 4; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; g.beginPath(); g.moveTo(330 + Math.cos(an) * 20 * q, -10 + Math.sin(an) * 70 * q); g.lineTo(330 + Math.cos(an) * 60 * q, -10 + Math.sin(an) * 150 * q); g.stroke(); } g.restore(); } }
  g.restore();
} });

/* a sugar-coated pill: the coating cracks and the dark poison shows. o: x,y,s,at,crack,text,until */
FX.sugarPill = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const s = o.s || 1, ck = o.crack === undefined ? 0 : clamp((t - o.crack) / 1.4), rot = -.5 + Math.sin(t * .8) * .12; g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 540); g.scale(s, s); g.rotate(rot);
  const cap = (x0, x1, R) => { g.beginPath(); g.moveTo(x0, -R); g.lineTo(x1, -R); g.arc(x1, 0, R, -Math.PI / 2, Math.PI / 2); g.lineTo(x0, R); g.arc(x0, 0, R, Math.PI / 2, Math.PI * 1.5); g.closePath(); };
  if (ck > 0) { g.save(); cap(-190, 190, 96); g.clip(); const pg = g.createLinearGradient(-190, -96, 190, 96); pg.addColorStop(0, '#16241a'); pg.addColorStop(.5, '#2c5a38'); pg.addColorStop(1, '#0c140e'); g.fillStyle = pg; g.fillRect(-300, -120, 600, 240); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const q = (t * .4 + i / 6) % 1; g.fillStyle = rgba('#8aff9a', .18 * (1 - q)); g.beginPath(); g.arc(-150 + i * 60, 40 - q * 120, 10 + q * 24, 0, TAU); g.fill(); } g.restore(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 5; cap(-190, 190, 96); g.stroke(); }
  for (const side of [-1, 1]) { g.save(); const sp = EASE.in(ck); g.translate(side * sp * 300, -sp * 120 + sp * sp * 360); g.rotate(side * sp * 1.2); g.globalAlpha = a * (1 - smooth(.5, 1, ck)); g.beginPath(); g.rect(side < 0 ? -420 : 0, -140, 420, 280); g.clip(); cap(-190, 190, 96); const cg = g.createLinearGradient(0, -96, 0, 96); cg.addColorStop(0, '#fff2f8'); cg.addColorStop(.6, '#ffc8e0'); cg.addColorStop(1, '#f090b8'); g.fillStyle = cg; g.fill(); g.strokeStyle = 'rgba(120,40,80,.55)'; g.lineWidth = 4; g.stroke(); const rs = rng(3); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(-190 + rs() * 380, -90 + rs() * 180, 1.6 + rs() * 2.4, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.55)'; rr(g, -160, -80, 320, 22, 11); g.fill(); g.restore(); }
  if (ck === 0 && o.text) { g.rotate(-rot); TXT(g, o.text, 0, 14, 40, '#a8285a', { glow: 0 }); }
  if (ck > .15) { g.rotate(-rot); const k = smooth(.15, .6, ck); TXT(g, o.poison || 'ज़हर', 0, 18, 76, rgba('#9aff9a', k), { glow: 26, stroke: 8 }); }
  g.restore();
} });

/* "restlessness" flame in a small clay lamp that sugar cubes smother. o: x,y,s,level (kf), sugar:[times], at, until */
FX.flame = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const s = o.s || 1, lv = clamp(keyAt(o.level, t, 1)); g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 700); g.scale(s, s);
  g.fillStyle = '#8a4a28'; g.beginPath(); g.moveTo(-90, -30); g.quadraticCurveTo(0, 26, 90, -30); g.quadraticCurveTo(0, -10, -90, -30); g.fill(); g.fillStyle = '#6a3418'; g.beginPath(); g.ellipse(0, -30, 90, 16, 0, 0, TAU); g.fill();
  if (lv > .02) { g.save(); g.translate(0, -34); g.globalCompositeOperation = 'lighter'; const H = 40 + 230 * lv, fl = Math.sin(t * 11) * 6 + Math.sin(t * 17) * 3; const fg = g.createRadialGradient(0, -H * .4, 4, 0, -H * .4, H * 1.5); fg.addColorStop(0, rgba('#ffb040', .45 * lv)); fg.addColorStop(1, rgba('#ffb040', 0)); g.fillStyle = fg; g.fillRect(-H * 1.6, -H * 2, H * 3.2, H * 2.8);
    for (const [wd, hh, c] of [[1, 1, '#ff6a20'], [.66, .8, '#ffb030'], [.34, .55, '#fff0b0']]) { g.fillStyle = rgba(c, .92); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-44 * wd * lv - 12, -H * .3 * hh, -30 * wd * lv + fl * wd, -H * .75 * hh, fl * .6, -H * hh); g.bezierCurveTo(30 * wd * lv + fl * wd, -H * .75 * hh, 44 * wd * lv + 12, -H * .3 * hh, 0, 0); g.fill(); } g.restore(); }
  for (const st of (o.sugar || [])) { const u = t - st; if (u < 0 || u > 1.6) continue; const fall = clamp(u / .55), y = -540 + EASE.in(fall) * 470; if (u < .6) { g.save(); g.translate(-4, y); g.rotate(u * 5); g.fillStyle = '#fffdf6'; g.fillRect(-26, -26, 52, 52); g.strokeStyle = 'rgba(160,150,130,.8)'; g.lineWidth = 3; g.strokeRect(-26, -26, 52, 52); g.fillStyle = 'rgba(200,200,190,.5)'; g.fillRect(-26, 8, 52, 18); g.restore(); } else { const q = (u - .6) / 1; g.fillStyle = rgba('#ffffff', (1 - q) * .9); const rs = rng(Math.round(st * 10)); for (let i = 0; i < 18; i++) { const an = rs() * TAU, rd = (20 + rs() * 90) * EASE.out(q); g.beginPath(); g.arc(Math.cos(an) * rd, -70 + Math.sin(an) * rd * .6 + q * 40, 3 + rs() * 3, 0, TAU); g.fill(); } } }
  if (o.label) TXT(g, o.label, 0, 90, 40, '#ffe0a8', { glow: 10 }); g.restore();
} });

/* three meshing gears = autopilot routine. o: x,y,s,at,speed (kf rad/s), stopAt (jam + sparks), label */
FX.gears = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; let th = 0; const N = 40; const sp = o.speed ? o.speed : [[0, .8]]; for (let i = 1; i <= N; i++) { const tt = t * i / N, dt = t / N; th += keyAt(sp, tt, .8) * dt; }
  const jam = o.stopAt !== undefined && t > o.stopAt, jk = o.stopAt === undefined ? 0 : clamp((t - o.stopAt) / .4);
  const gear = (cx, cy, R, n, rot, col) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.beginPath(); for (let i = 0; i < n * 2; i++) { const an = i / (n * 2) * TAU, rd = i % 2 ? R : R + 24; g.lineTo(Math.cos(an - .12) * rd, Math.sin(an - .12) * rd); g.lineTo(Math.cos(an + .12) * rd, Math.sin(an + .12) * rd); } g.closePath(); const gg = g.createLinearGradient(-R, -R, R, R); gg.addColorStop(0, shade(col, .25)); gg.addColorStop(1, shade(col, -.4)); g.fillStyle = gg; g.fill(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 4; g.stroke(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(0, 0, R * .55, 0, TAU); g.fill(); g.strokeStyle = rgba('#ffffff', .25); g.lineWidth = 3; g.stroke(); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-R * .08, R * .12, R * .16, R * .36); } g.fillStyle = shade(col, .2); g.beginPath(); g.arc(0, 0, R * .16, 0, TAU); g.fill(); g.restore(); };
  g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 540); g.scale(o.s || 1, o.s || 1); const sh = jk > 0 && jk < 1 ? Math.sin(t * 90) * 6 : 0; g.translate(sh, 0);
  gear(0, 0, 130, 14, th, '#c8a050'); gear(-229, -66, 90, 10, -th * 14 / 10 + .16, '#8aa8b8'); gear(176, 150, 78, 9, -th * 14 / 9 + .1, '#b87858');
  if (jam && t - o.stopAt < .9) { g.save(); g.globalCompositeOperation = 'lighter'; const rs = rng(Math.round(t * 40)); for (let i = 0; i < 18; i++) { const an = rs() * TAU, d2 = 40 + rs() * 120 * (t - o.stopAt + .1); g.fillStyle = rgba('#ffd890', 1 - (t - o.stopAt) / .9); g.beginPath(); g.arc(-110 + Math.cos(an) * d2, -30 + Math.sin(an) * d2, 3, 0, TAU); g.fill(); } g.restore(); }
  if (o.label) TXT(g, o.label, 0, 280, 52, '#ffe9a8', { glow: 12, stroke: 6 }); g.restore();
} });

/* excuse chips that crack in two and fall. items: [{text,x,y,at,breakAt,size,col,tc}] */
FX.excuses = (o = {}) => ({ d: o.d ?? .88, screen: !!o.screen, draw(g, t) {
  for (const c of o.items) { const u = t - c.at; if (u < 0) continue; const k = EASE.back(clamp(u / .45)), sz = c.size || 40, bk = c.breakAt === undefined ? 0 : clamp((t - c.breakAt) / 1.3); g.save(); g.font = `${sz}px Tiro, serif`; const w = g.measureText(c.text).width + 56, h = sz * 1.9, bob = Math.sin(t * 1.6 + c.x * .01) * 5 * (1 - bk);
    for (const half of [-1, 1]) { if (bk === 0 && half === 1) continue; g.save(); g.translate(c.x, c.y + bob); if (bk > 0) { const f = EASE.in(bk); g.translate(half * f * 70, f * f * 520); g.rotate(half * f * 1.1); g.globalAlpha = 1 - smooth(.55, 1, bk); } g.scale(k, k); if (bk > 0) { g.beginPath(); if (half < 0) { g.moveTo(-w / 2 - 4, -h); g.lineTo(6, -h); g.lineTo(-14, -h * .2); g.lineTo(14, h * .3); g.lineTo(-4, h); g.lineTo(-w / 2 - 4, h); } else { g.moveTo(6, -h); g.lineTo(w / 2 + 4, -h); g.lineTo(w / 2 + 4, h); g.lineTo(-4, h); g.lineTo(14, h * .3); g.lineTo(-14, -h * .2); } g.closePath(); g.clip(); }
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = c.col || '#f2ecd8'; rr(g, -w / 2, -h / 2, w, h, h * .45); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.stroke(); g.fillStyle = c.tc || '#2a2218'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.text, 0, 3); g.restore(); }
    if (bk > 0 && bk < .4) { g.save(); g.translate(c.x, c.y); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#ffffff', 1 - bk / .4); g.lineWidth = 4; g.beginPath(); g.moveTo(6, -h * .6); g.lineTo(-14, -h * .2); g.lineTo(14, h * .3); g.lineTo(-4, h * .6); g.stroke(); g.restore(); } g.restore(); }
} });

/* balance scale. o: x,y,s,at,tilt (kf deg, + = left pan goes down), left, right (texts), until */
FX.balance = (o = {}) => ({ d: o.d ?? .6, screen: !!o.screen, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const tl = keyAt(o.tilt, t, 0) * Math.PI / 180, L = 330; g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 600); g.scale(o.s || 1, o.s || 1);
  g.fillStyle = '#6a4a2a'; g.beginPath(); g.moveTo(-30, 330); g.lineTo(30, 330); g.lineTo(16, -190); g.lineTo(-16, -190); g.closePath(); g.fill(); rr(g, -150, 320, 300, 30, 10); g.fill(); g.fillStyle = '#d8b048'; g.beginPath(); g.arc(0, -200, 26, 0, TAU); g.fill();
  g.save(); g.translate(0, -200); g.rotate(tl); g.strokeStyle = '#d8b048'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); g.restore();
  for (const sd of [-1, 1]) { const px = sd * L * Math.cos(tl), py = -200 + sd * L * Math.sin(tl); g.strokeStyle = 'rgba(216,176,72,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 120, py + 220); g.moveTo(px, py); g.lineTo(px + 120, py + 220); g.stroke(); g.fillStyle = '#c89a38'; g.beginPath(); g.moveTo(px - 140, py + 220); g.quadraticCurveTo(px, py + 290, px + 140, py + 220); g.closePath(); g.fill(); const txt = sd < 0 ? o.left : o.right; if (txt) { g.save(); g.font = '32px Tiro, serif'; const w = g.measureText(txt).width + 40; g.fillStyle = sd < 0 ? '#e8645a' : '#6ab0e8'; rr(g, px - w / 2, py + 130, w, 62, 14); g.fill(); TXT(g, txt, px, py + 174, 32, '#fff', { glow: 0 }); g.restore(); } }
  g.restore();
} });

/* a chain that wraps round a point. o: x,y,rx,ry,t0,n,lock */
FX.chainRing = (o = {}) => ({ d: o.d ?? .7, draw(g, t) {
  const u = t - (o.t0 ?? 0); if (u < 0) return; const n = o.n || 26, k = clamp(u / (o.dur || 1.6)), rx = o.rx || 300, ry = o.ry || 90; g.save(); g.translate(o.x ?? 960, o.y ?? 900); g.lineWidth = 8;
  for (let i = 0; i < n * k; i++) { const an = i / n * TAU + .3, px = Math.cos(an) * rx, py = Math.sin(an) * ry, back = Math.sin(an) < 0; if (back && !o.front) { } const ca = an + Math.PI / 2; g.save(); g.translate(px, py); g.rotate(Math.atan2(Math.cos(an) * ry, -Math.sin(an) * rx)); const lk = i % 2 ? 1 : .35; g.strokeStyle = back ? '#4a5258' : '#aab4bc'; g.beginPath(); g.ellipse(0, 0, 22, 12 * lk + 3, 0, 0, TAU); g.stroke(); g.strokeStyle = back ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.6)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 20, Math.PI * 1.1, Math.PI * 1.5); g.stroke(); g.lineWidth = 8; g.restore(); }
  if (o.lock !== false && k >= 1) { const lk = EASE.back(clamp((u - (o.dur || 1.6)) / .4)); g.save(); g.translate(0, ry + 6); g.scale(lk, lk); g.strokeStyle = '#b8c0c8'; g.lineWidth = 10; g.beginPath(); g.arc(0, -22, 22, Math.PI, TAU); g.stroke(); g.fillStyle = '#d8b048'; rr(g, -32, -22, 64, 52, 8); g.fill(); g.fillStyle = '#3a2a10'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.restore(); }
  g.restore();
} });

/* a stretched rubber band from an anchor post to a moving point. o: ax,ay (anchor), px (kf x), py, at, until */
FX.elastic = (o = {}) => ({ d: o.d ?? .66, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const px = keyAt(o.px, t, 900), py = o.py ?? 700, ax = o.ax ?? 200, ay = o.ay ?? 700, tens = clamp(Math.abs(px - ax) / 900); g.save(); g.globalAlpha = a;
  g.fillStyle = '#4a3a2a'; rr(g, ax - 22, ay - 90, 44, 190, 10); g.fill(); g.strokeStyle = '#d8b048'; g.lineWidth = 8; g.beginPath(); g.arc(ax, ay - 30, 24, 0, TAU); g.stroke();
  g.strokeStyle = rgba('#ff6a4a', .5 + tens * .4); g.lineWidth = 16 - tens * 9; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, wob = Math.sin(u * 30 - t * 40) * 3 * tens * Math.sin(u * Math.PI), x = lerp(ax, px, u), y = lerp(ay - 30, py, u) + (1 - tens) * Math.sin(u * Math.PI) * 60 + wob; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
} });

/* a wobbly table with folded paper under one leg ("jugaad"). o: x,y,s,at */
FX.wobbleTable = (o = {}) => ({ d: o.d ?? .55, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const wob = Math.sin(t * 5) * .028 * (Math.sin(t * .9) > -.3 ? 1 : .2), k = Math.floor(t / 1.7), push = ((t % 1.7) / 1.7); g.save(); g.globalAlpha = a; g.translate(o.x ?? 1200, o.y ?? 900); g.scale(o.s || 1, o.s || 1);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 6, 300, 22, 0, 0, TAU); g.fill();
  g.save(); g.translate(0, -300); g.rotate(wob); g.fillStyle = '#7a4a28'; rr(g, -280, -20, 560, 34, 8); g.fill(); g.fillStyle = '#9a6234'; g.fillRect(-280, -20, 560, 8);
  g.fillStyle = '#5a3418'; g.fillRect(-250, 14, 30, 276 + 8); g.fillRect(220, 14, 30, 276 - 8); g.fillStyle = '#e8dcc0'; g.beginPath(); g.roundRect(-70, -64, 40, 46, 6); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#a8662a'; g.fillRect(-66, -62, 32, 8);
  g.restore(); g.fillStyle = '#f2ecd8'; g.save(); g.translate(235, -6 - (push > .5 ? 0 : 0)); g.rotate(-.05); g.fillRect(-40, -14, 80, 14); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(-40, -14, 80, 14); g.restore(); g.restore();
} });

/* ---- other scenery ---- */
/* standing mirror; part 'back' (dark glass, draw below the reflection) or 'front' (frame + shine, draw above). o: x,y(center),s,part,at,crackAt */
FX.mirror = (o = {}) => ({ d: o.d ?? (o.part === 'back' ? .47 : .53), draw(g, t) {
  const a = A_(o, t, .6); if (a <= 0) return; const rx = 190, ry = 330, sc = o.s || 1; g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 560); g.scale(sc, sc);
  if (o.part !== 'front') { const bg = g.createLinearGradient(0, -ry, 0, ry); bg.addColorStop(0, rgba(o.glass || '#6a8ea0', .9)); bg.addColorStop(1, rgba(o.glass2 || '#c8dce0', .9)); g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); }
  if (o.part !== 'back') { g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.clip(); const sw = ((t * .35) % 2) * 800 - 400; g.fillStyle = 'rgba(255,255,255,.2)'; g.save(); g.rotate(.5); g.fillRect(sw - 40, -700, 70, 1400); g.fillRect(sw + 60, -700, 26, 1400); g.restore();
    const ck = o.crackAt === undefined ? 0 : clamp((t - o.crackAt) / .5); if (ck > 0) { g.strokeStyle = rgba('#ffffff', .9); g.lineWidth = 3; const rs = rng(7); for (let i = 0; i < 7; i++) { let x = 20, y = -30, an = i / 7 * TAU; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6 * ck; k++) { an += (rs() - .5) * .8; x += Math.cos(an) * 50; y += Math.sin(an) * 50; g.lineTo(x, y); } g.stroke(); } } g.restore();
    g.lineWidth = 34; const fg = g.createLinearGradient(-rx, -ry, rx, ry); fg.addColorStop(0, '#e8c868'); fg.addColorStop(.5, '#8a6420'); fg.addColorStop(1, '#f0d890'); g.strokeStyle = fg; g.beginPath(); g.ellipse(0, 0, rx + 14, ry + 14, 0, 0, TAU); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(60,40,10,.6)'; g.beginPath(); g.ellipse(0, 0, rx + 31, ry + 31, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, rx - 3, ry - 3, 0, 0, TAU); g.stroke();
    g.fillStyle = '#8a6420'; g.beginPath(); g.moveTo(-60, ry + 40); g.lineTo(60, ry + 40); g.lineTo(100, ry + 150); g.lineTo(-100, ry + 150); g.closePath(); g.fill(); g.fillStyle = '#e8c868'; g.beginPath(); g.arc(0, -ry - 40, 22, 0, TAU); g.fill(); }
  g.restore();
} });

/* stepping stones across a stream. o: x0,x1,y,n,labels,at,per,sizes,glow */
FX.stepStones = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const n = o.n || 3, y = o.y ?? 860, x0 = o.x0 ?? 400, x1 = o.x1 ?? 1500; g.save();
  const wg = g.createLinearGradient(0, y - 120, 0, y + 200); wg.addColorStop(0, rgba('#5a9ab0', .0)); wg.addColorStop(.3, rgba('#5a9ab0', .55)); wg.addColorStop(1, rgba('#1c4a60', .75)); g.fillStyle = wg; g.fillRect(-300, y - 120, 2600, 360); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); for (let x = -300; x < 2300; x += 40) { const yy = y + i * 24 - 60 + Math.sin(x * .01 + t * 1.2 + i) * 6; x === -300 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  for (let i = 0; i < n; i++) { const at = (o.at ?? 0) + i * (o.per ?? .7), u = t - at; if (u < 0) continue; const k = EASE.back(clamp(u / .5)), x = lerp(x0, x1, n === 1 ? 0 : i / (n - 1)), R = ((o.sizes || [])[i] ?? (70 + i * 26)) * k, gl = o.glow === false ? 0 : (.5 + .5 * Math.sin(t * 2 + i));
    g.strokeStyle = rgba('#e8f6ff', clamp(1 - u / 1.4) * .7); g.lineWidth = 3; for (let q = 0; q < 2; q++) { const rq = clamp(u / 1.4 - q * .25); g.beginPath(); g.ellipse(x, y + 30, R * (1 + rq * 1.2), R * .3 * (1 + rq * 1.2), 0, 0, TAU); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 8, y + 30, R * 1.05, R * .32, 0, 0, TAU); g.fill(); const sg = g.createLinearGradient(x, y - R * .3, x, y + R * .5); sg.addColorStop(0, '#a8aaa0'); sg.addColorStop(1, '#5a5c54'); g.fillStyle = sg; g.beginPath(); g.ellipse(x, y + 12, R, R * .34, 0, 0, TAU); g.fill(); g.fillStyle = '#c8c8bc'; g.beginPath(); g.ellipse(x, y, R, R * .32, 0, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(x, y, 4, x, y, R * 1.5); lg.addColorStop(0, rgba('#ffd890', .5 * gl * k)); lg.addColorStop(1, rgba('#ffd890', 0)); g.fillStyle = lg; g.fillRect(x - R * 2, y - R * 2, R * 4, R * 4); g.restore(); const lb = (o.labels || [])[i]; if (lb) TXT(g, lb, x, y - R * .9 - 30, 72, '#fff0c8', { glow: 12, stroke: 6 }); }
  g.restore();
} });

/* lecture hall: wood panelling, tall windows with light, a chalkboard (board rect is returned in layer.board). o: bx,by,bw,bh */
FX.lectureHall = (o = {}) => { const B = { x: o.bx ?? 620, y: o.by ?? 170, w: o.bw ?? 780, h: o.bh ?? 440 }; const L = { d: o.d ?? .12, board: B, draw(g, t) {
  const wg = g.createLinearGradient(0, 0, 0, FH); wg.addColorStop(0, '#6a5a48'); wg.addColorStop(1, '#8a7258'); g.fillStyle = wg; g.fillRect(-900, -600, 3800, 2400);
  g.fillStyle = '#4a3220'; g.fillRect(-900, 700, 3800, 400); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(-900, 740 + i * 36); g.lineTo(2800, 740 + i * 36); g.stroke(); }
  g.fillStyle = '#5a3c24'; g.fillRect(-900, 560, 3800, 150); g.strokeStyle = 'rgba(0,0,0,.3)'; for (let x = -900; x < 2800; x += 150) { g.strokeRect(x + 10, 574, 130, 122); }
  for (const wx of [210, 1710]) { g.fillStyle = '#2a1c10'; rr(g, wx - 110, 100, 220, 440, 90); g.fill(); const sg = g.createLinearGradient(0, 120, 0, 540); sg.addColorStop(0, '#bfe0f0'); sg.addColorStop(1, '#f6f0d8'); g.fillStyle = sg; rr(g, wx - 96, 114, 192, 420, 80); g.fill(); g.strokeStyle = '#2a1c10'; g.lineWidth = 8; g.beginPath(); g.moveTo(wx, 114); g.lineTo(wx, 534); g.moveTo(wx - 96, 300); g.lineTo(wx + 96, 300); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; const sh = g.createLinearGradient(wx, 300, wx + 260 * Math.sign(960 - wx), 900); sh.addColorStop(0, rgba('#fff4c0', .2)); sh.addColorStop(1, rgba('#fff4c0', 0)); g.fillStyle = sh; g.beginPath(); g.moveTo(wx - 96, 300); g.lineTo(wx + 96, 300); g.lineTo(wx + 96 + 380 * Math.sign(960 - wx), 900); g.lineTo(wx - 96 + 380 * Math.sign(960 - wx), 900); g.closePath(); g.fill(); g.restore(); }
  g.fillStyle = '#3a2410'; rr(g, B.x - 26, B.y - 26, B.w + 52, B.h + 52, 12); g.fill(); const bg = g.createLinearGradient(B.x, B.y, B.x + B.w, B.y + B.h); bg.addColorStop(0, '#24382e'); bg.addColorStop(1, '#16241c'); g.fillStyle = bg; g.fillRect(B.x, B.y, B.w, B.h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(B.x + 100 + i * 100, B.y + 120 + (i % 3) * 90, 120, 40, .3, 0, TAU); g.fill(); } g.fillStyle = '#5a3c24'; g.fillRect(B.x - 30, B.y + B.h + 24, B.w + 60, 18); g.fillStyle = '#f0ece0'; g.fillRect(B.x + 90, B.y + B.h + 14, 60, 10); }
}; return L; };

/* chalk drawing on the board: heading + the Region-Beta hump. o: board, t0, dur, title, sub */
FX.chalk = (o) => ({ d: o.d ?? .13, draw(g, t) {
  const B = o.board || { x: 620, y: 170, w: 780, h: 440 }, u = t - (o.t0 ?? 0); if (u < 0) return; const p = clamp(u / (o.dur || 4)), rs = rng(5);
  g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip(); g.strokeStyle = 'rgba(250,250,240,.9)'; g.fillStyle = 'rgba(250,250,240,.92)'; g.lineCap = 'round'; g.lineJoin = 'round';
  if (o.title) { const k = smooth(0, .25, p); g.globalAlpha = k; TXT(g, o.title, B.x + B.w / 2, B.y + 80, 60, '#f6f6ea', { glow: 4 }); if (o.sub) TXT(g, o.sub, B.x + B.w / 2, B.y + 128, 32, '#cfe0d0', { glow: 0 }); g.globalAlpha = 1; }
  const q = clamp((p - .2) / .8), ox = B.x + 90, oy = B.y + B.h - 60, w = B.w - 190, h = B.h - 250; if (q > 0) { for (const off of [0, 1.8]) { g.lineWidth = 3.5; g.globalAlpha = off ? .5 : .95; g.beginPath(); g.moveTo(ox + off, oy - h); g.lineTo(ox + off, oy + off); g.lineTo(ox + w, oy + off); g.stroke(); const N = 80, th = .62; g.beginPath(); for (let i = 0; i <= N * q; i++) { const x = i / N, y = x < th ? .1 + .85 * Math.pow(x / th, 1.7) : .1 + .85 * Math.exp(-(x - th) * 13); const px = ox + x * w + off, py = oy - y * h + off; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } g.globalAlpha = 1; if (q > .9) { g.setLineDash([10, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(ox + .62 * w, oy); g.lineTo(ox + .62 * w, oy - h); g.stroke(); g.setLineDash([]); TXT(g, 'Beta', ox + .62 * w + 14, oy - h + 8, 30, '#ffe9a8', { align: 'left', glow: 0 }); } }
  g.restore();
} });

/* office tower with lit windows and a company sign. o: x,y(base),w,h,color,sign,at,seed */
FX.tower = (o = {}) => ({ d: o.d ?? .3, draw(g, t) {
  const a = A_(o, t, .6); if (a <= 0) return; const w = o.w || 360, h = o.h || 700, c = o.color || '#3a5a8a', r = rng(o.seed || 3); g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 900);
  const bg = g.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, shade(c, -.35)); bg.addColorStop(.5, c); bg.addColorStop(1, shade(c, -.5)); g.fillStyle = bg; g.fillRect(-w / 2, -h, w, h); g.fillStyle = shade(c, -.55); g.fillRect(-w / 2 - 10, -h - 16, w + 20, 20);
  for (let wy = -h + 40; wy < -80; wy += 62) for (let wx = -w / 2 + 24; wx < w / 2 - 40; wx += 54) { const on = r() < (o.lit ?? .6); g.fillStyle = on ? rgba('#ffe4a0', .85) : 'rgba(10,16,26,.7)'; g.fillRect(wx, wy, 34, 40); }
  g.fillStyle = '#1a2230'; g.fillRect(-60, -110, 120, 110); g.fillStyle = rgba('#ffe4a0', .5); g.fillRect(-54, -104, 108, 104); if (o.sign) { g.fillStyle = 'rgba(8,12,18,.85)'; rr(g, -w * .4, -h - 90, w * .8, 66, 12); g.fill(); TXT(g, o.sign, 0, -h - 40, 38, o.signCol || '#ffe9a8', { glow: 10 }); } g.restore();
} });

/* graduation caps thrown up. o: x,y,n,t0 */
FX.capsToss = (o = {}) => ({ d: o.d ?? .8, draw(g, t) {
  const u0 = t - (o.t0 ?? 0); if (u0 < 0) return; const n = o.n || 12, r = rng(o.seed || 6); for (let i = 0; i < n; i++) { const vx = (r() - .5) * 700, vy = -700 - r() * 500, spin = (r() - .5) * 12, u = u0 - r() * .3; if (u < 0) continue; const x = (o.x ?? 960) + vx * u, y = (o.y ?? 700) + vy * u + 900 * u * u * .5; if (y > 1300) continue; g.save(); g.translate(x, y); g.rotate(u * spin); g.fillStyle = '#16181e'; g.beginPath(); g.moveTo(-40, 0); g.lineTo(0, -16); g.lineTo(40, 0); g.lineTo(0, 16); g.closePath(); g.fill(); g.fillStyle = '#2a2e3a'; g.fillRect(-20, 6, 40, 14); g.strokeStyle = '#e8b830'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(34, 8); g.lineTo(34, 28); g.stroke(); g.fillStyle = '#e8b830'; g.fillRect(30, 26, 8, 14); g.restore(); }
} });

/* falling word chips: light ones for drizzle, big ones for a storm. items: [{text,x,at,size,col,ground,v}] */
FX.wordRain = (o = {}) => ({ d: o.d ?? .78, draw(g, t) {
  for (const c of o.items) { const u = t - c.at; if (u < 0) continue; const gy = c.ground ?? 860, v = c.v ?? 300, y0 = -140, y = y0 + v * u + 1500 * u * u * .5, sz = c.size || 40, hit = y >= gy; g.save(); g.font = `${sz}px Tiro, serif`; const w = g.measureText(c.text).width + 44, h = sz * 1.8;
    if (!hit) { g.translate(c.x, y); g.rotate(Math.sin(u * 4 + c.x) * .1); g.shadowColor = rgba(c.col || '#9ad0ff', .6); g.shadowBlur = 20; g.fillStyle = c.bg || 'rgba(20,28,44,.88)'; rr(g, -w / 2, -h / 2, w, h, h * .4); g.fill(); g.shadowBlur = 0; g.strokeStyle = rgba(c.col || '#9ad0ff', .8); g.lineWidth = 2.5; g.stroke(); g.fillStyle = c.col || '#cfe8ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.text, 0, 3); }
    else { const tk = (y - gy) / 1, ut = u - Math.sqrt(Math.max(0, (-v + Math.sqrt(v * v + 2 * 1500 * (gy - y0))) / 1500) ** 2), uu = Math.max(0, u - (-v + Math.sqrt(v * v + 2 * 1500 * (gy - y0))) / 1500), q = clamp(uu / 1.1); g.translate(c.x, gy); g.globalAlpha = 1 - q; g.strokeStyle = rgba(c.col || '#9ad0ff', 1 - q); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 6, w * .3 + q * w * .5, (w * .3 + q * w * .5) * .26, 0, 0, TAU); g.stroke(); g.fillStyle = rgba(c.col || '#cfe8ff', .9); g.textAlign = 'center'; g.font = `${sz * (1 - q * .3)}px Tiro, serif`; g.fillText(c.text, 0, -h * .2 - q * 30 + 6); const rs = rng(Math.round(c.x)); for (let i = 0; i < 8; i++) { const an = -Math.PI * (.1 + rs() * .8), rd = (40 + rs() * 120) * EASE.out(q); g.fillStyle = rgba(c.col || '#9ad0ff', (1 - q) * .8); g.beginPath(); g.arc(Math.cos(an) * rd, Math.sin(an) * rd + q * q * 60, 4, 0, TAU); g.fill(); } }
    g.restore(); }
} });

/* skill bars filling. o: x,y,w,items:[{text,at,level,col}],at */
FX.skillBars = (o = {}) => ({ d: o.d ?? .84, screen: !o.world, draw(g, t) {
  const a = A_(o, t); if (a <= 0) return; const w = o.w || 640; g.save(); g.globalAlpha = a; g.translate(o.x ?? 1200, o.y ?? 300);
  (o.items || []).forEach((it, i) => { const u = t - it.at; if (u < 0) return; const k = EASE.out(clamp(u / 1.6)), y = i * 110; g.fillStyle = 'rgba(8,12,18,.7)'; rr(g, -20, y - 52, w + 40, 100, 20); g.fill(); TXT(g, it.text, 0, y - 8, 36, '#f0e6cc', { align: 'left', glow: 0 }); g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, 0, y + 6, w, 22, 11); g.fill(); g.fillStyle = it.col || '#6ad09a'; g.shadowColor = it.col || '#6ad09a'; g.shadowBlur = 14; rr(g, 0, y + 6, Math.max(22, w * (it.level ?? 1) * k), 22, 11); g.fill(); g.shadowBlur = 0; TXT(g, NUMD(Math.round((it.level ?? 1) * k * 100)) + '%', w, y - 8, 30, it.col || '#6ad09a', { align: 'right', glow: 0 }); }); g.restore();
} });

/* wheel of life: spins and stops on one slice that pulses. o: x,y,r,labels,pick,t0,spin,tag,tagAt */
FX.lifeWheel = (o = {}) => ({ d: o.d ?? .8, screen: !o.world, draw(g, t) {
  const u = t - (o.t0 ?? 0); if (u < 0) return; const a = smooth(0, .5, u), L = o.labels || ['नौकरी', 'सेहत', 'रिश्ते', 'पैसा', 'सीखना', 'शौक'], n = L.length, R = o.r || 300, pick = o.pick ?? 0, segA = TAU / n, spinD = o.spin || 4;
  const target = -(pick + .5) * segA - Math.PI / 2 * 0 + 2 * Math.PI * 3, rot = lerp(0, target + Math.PI * 0, EASE.out(clamp(u / spinD))) , done = u >= spinD; g.save(); g.globalAlpha = a; g.translate(o.x ?? 960, o.y ?? 540);
  const cols = ['#e8805a', '#6ad09a', '#e8688a', '#e8c04a', '#6ab0e8', '#a888e8']; g.save(); g.rotate(rot - Math.PI / 2 + Math.PI * 0);
  for (let i = 0; i < n; i++) { const pulse = done && i === pick ? .5 + .5 * Math.sin(t * 6) : 0; g.fillStyle = shade(cols[i % cols.length], pulse * .3 - .08); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * (done && i === pick ? 1.08 : 1), i * segA, (i + 1) * segA); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.stroke(); g.save(); g.rotate((i + .5) * segA); g.translate(R * .62, 0); g.rotate(Math.PI / 2); TXT(g, L[i], 0, 12, 40, '#fff', { glow: 0, stroke: 6, strokeCol: 'rgba(0,0,0,.35)' }); g.restore(); } g.restore();
  g.fillStyle = '#2a2018'; g.beginPath(); g.arc(0, 0, 42, 0, TAU); g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-26, -R - 14); g.lineTo(26, -R - 14); g.lineTo(0, -R + 40); g.closePath(); g.fill();
  if (done && o.tag) { const k = EASE.back(clamp((u - spinD - (o.tagAt ?? .2)) / .5)); g.save(); g.translate(0, -R - 90); g.scale(k, k); g.fillStyle = 'rgba(8,12,18,.9)'; g.font = '56px Tiro, serif'; const w = g.measureText(o.tag).width + 60; rr(g, -w / 2, -52, w, 84, 24); g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.stroke(); TXT(g, o.tag, 0, 12, 56, '#ffe9a8', { glow: 14 }); g.restore(); }
  g.restore();
} });
