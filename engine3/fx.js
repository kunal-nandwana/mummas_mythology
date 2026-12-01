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
FX.clouds = (o = {}) => ({ d: o.d ?? .12, draw(g, t) {
  const r = rng(o.seed || 3), n = o.n || 9, sp = o.speed ?? 10, span = 3600, c = o.col || ['#cfcfc6', '#5d605e'], a = o.a ?? .8, sc = o.scale || 1;
  for (let i = 0; i < n; i++) {
    const bx = r() * span, by = (o.y ?? 300) + (r() - .5) * (o.spread ?? 140), w = (180 + r() * 220) * sc, x = ((bx + t * sp * (.6 + r() * .8)) % span) - 700;
    const m = 5 + Math.floor(r() * 4); const pf = [];
    for (let j = 0; j < m; j++) pf.push([(j / (m - 1) - .5) * w * 1.6, (r() - .5) * w * .22 - Math.sin(j / (m - 1) * Math.PI) * w * .22, w * (.28 + .22 * Math.sin(j / (m - 1) * Math.PI) + r() * .08)]);
    g.save(); g.globalAlpha = a; g.translate(x, by);
    for (const [px, py, pr] of pf) { const rg = g.createRadialGradient(px - pr * .2, py - pr * .35, pr * .05, px, py, pr * 1.15); rg.addColorStop(0, rgba(c[0], .95)); rg.addColorStop(.55, rgba(mixc(c[0], c[1], .55), .75)); rg.addColorStop(.85, rgba(c[1], .3)); rg.addColorStop(1, rgba(c[1], 0)); g.fillStyle = rg; g.beginPath(); g.arc(px, py, pr * 1.15, 0, TAU); g.fill(); }
    g.restore();
  }
} });
FX.ridge = (o) => ({ d: o.d ?? .2, draw(g, t) {
  g.beginPath(); g.moveTo(-800, 1500); const s = o.seed || 1;
  for (let x = -800; x <= 2800; x += 16) { const y = o.y - (fbm(x * (o.f || .0035) + s * 11, 4) - .35) * (o.amp || 220) - (o.peak ? Math.pow(Math.max(0, fbm(x * .0011 + s * 3, 2) - .4), 2) * o.peak : 0); g.lineTo(x, y); }
  g.lineTo(2800, 1500); g.closePath();
  const gr = g.createLinearGradient(0, o.y - (o.amp || 220), 0, o.y + 260); gr.addColorStop(0, o.c1); gr.addColorStop(1, o.c2); g.globalAlpha = o.a ?? 1; g.fillStyle = gr; g.fill(); g.globalAlpha = 1;
} });
FX.fog = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const r = rng(o.seed || 5), n = o.n || 7, col = o.color || '#8d9b98', a = o.a ?? .3, span = 3800;
  for (let i = 0; i < n; i++) { const x = ((r() * span + t * (o.speed ?? 14) * (.5 + r())) % span) - 900, y = (o.y ?? 800) + (r() - .5) * (o.h ?? 160), rx = 380 + r() * 360, ry = (o.h ?? 160) * (.5 + r() * .5);
    g.save(); g.translate(x, y); g.scale(1, ry / rx); const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, rgba(col, a)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }
} });
FX.ground = (o) => ({ d: o.d ?? .45, draw(g, t) {
  const gr = g.createLinearGradient(0, o.y, 0, o.y + 400); gr.addColorStop(0, o.c1); gr.addColorStop(1, o.c2); g.fillStyle = gr; g.fillRect(-900, o.y, FW + 1800, 900);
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
  const r = rng(o.seed || 2), s = o.s || 1, col = o.color || '#080b0c', hi = o.hi || 'rgba(190,200,190,.10)';
  g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s);
  const tw = o.trunk ?? 70;
  g.fillStyle = col; g.beginPath(); g.moveTo(-tw * .5, 0); g.bezierCurveTo(-tw * .3, -200, -tw * .55, -360, -tw * .25, -470); g.lineTo(tw * .25, -470); g.bezierCurveTo(tw * .55, -360, tw * .3, -200, tw * .5, 0); g.closePath(); g.fill();
  const cx = 0, cy = -560, pts = []; for (let i = 0; i < 16; i++) { const a = r() * TAU, rr = r() * 190; pts.push([cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr * .72, 70 + r() * 90]); }
  g.fillStyle = hi; pts.forEach(([x, y, q]) => { g.beginPath(); g.arc(x - 4, y - 5, q, 0, TAU); g.fill(); }); g.fillStyle = col; pts.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); });
  g.strokeStyle = col; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = -230 + i * 58 + r() * 20, y = cy + 50 + r() * 50, l = 160 + r() * 260, sw = Math.sin(t * .8 + i) * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sw * .5, y + l * .5, x + sw, y + l); g.stroke(); }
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
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, -120, 100, 44, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(112, -150, 34, 26, -.3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(98, -168); g.lineTo(104, -204); g.lineTo(118, -168); g.moveTo(120, -166); g.lineTo(134, -198); g.lineTo(140, -160); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(-100, -130); g.quadraticCurveTo(-136, -150, -130, -100); g.stroke();
  g.lineWidth = 14; for (const [lx, k] of [[-70, 0], [-40, 1], [50, 0], [80, 1]]) { if (lit) { g.shadowColor = '#ffd36a'; g.shadowBlur = 20; g.strokeStyle = '#ffe9a0'; } g.beginPath(); g.moveTo(lx, -96); g.lineTo(lx + (k ? 6 : -4), 0); g.stroke(); g.shadowBlur = 0; g.strokeStyle = col; }
  g.restore();
}
function drawNumeral(g, ch, x, y, size, col, a) { g.save(); g.globalAlpha = a; g.fillStyle = col; g.textAlign = 'center'; g.font = `${size}px Tiro, serif`; g.shadowColor = col; g.shadowBlur = 18; g.fillText(ch, x, y); g.restore(); }
