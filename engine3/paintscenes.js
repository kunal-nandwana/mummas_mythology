/* =====================================================================
   engine3/paintscenes.js: PAINTED scene pieces (second half of the painted pack, Dec 2026).
   Everything returns an engine3 layer {d, draw(g,t)}; static backgrounds are cached (PT.bg), living things (flames, moths, motes, ink) are drawn live.
   Coordinates are the usual 1920x1080 stage. Actors live at d .6; furniture behind them at .5-.58, in front at .62+.
   ===================================================================== */

/* ---------- small painted things ---------- */
/* a flame: teardrop with flicker, three colours inside and an additive glow. s = size (1 = a candle flame, ~60 px tall) */
PT.flameShape = (g, x, y, s, t, seed = 0, o = {}) => {
  const f1 = Math.sin(t * 9 + seed * 3) * .5 + Math.sin(t * 15.3 + seed) * .3, f2 = Math.sin(t * 6.1 + seed * 1.7) * .5, h = 62 * s * (1 + f1 * .06), w = 17 * s, sway = f2 * 4 * s * (o.sway ?? 1);
  g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  const R = (o.glow ?? 1) * 190 * s; if (R > 1) { const rg = g.createRadialGradient(0, -h * .45, 2, 0, -h * .45, R); rg.addColorStop(0, rgba(o.col || '#ffb860', .55 * (o.a ?? 1))); rg.addColorStop(.4, rgba(o.col || '#ff9040', .16 * (o.a ?? 1))); rg.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = rg; g.fillRect(-R, -h * .45 - R, R * 2, R * 2); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha *= (o.a ?? 1);
  [[1, '#e0602a', 1], [.72, '#ffb23a', .9], [.4, '#fff1b8', .75]].forEach(([k, c, a]) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * k * 1.1, -h * .25 * k, -w * k * .6 + sway * k * .4, -h * .7 * k, sway * k, -h * k); g.bezierCurveTo(w * k * .6 + sway * k * .4, -h * .7 * k, w * k * 1.1, -h * .25 * k, 0, 0); g.fillStyle = rgba(c, a); g.fill(); });
  g.restore();
};
/* moth: body, antennae, two pairs of wings that flap (flap = Hz). rot in degrees (0 = heading right) */
PT.mothDraw = (g, x, y, s, t, rot = 0, col = '#e8d8b0', flap = 7) => {
  const k = .3 + .7 * Math.abs(Math.sin(t * flap * Math.PI));
  g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(s * 1.15, s * 1.15);
  const wing = (sd) => { g.save(); g.scale(1, sd * k);
    const fw = new Path2D('M 8 -3 C 14 -30 -6 -64 -32 -58 C -46 -40 -36 -14 -12 -2 Z'), hw = new Path2D('M -6 -1 C -4 -22 -26 -42 -46 -32 C -48 -14 -32 -2 -10 2 Z');
    [[hw, shade(col, -.18)], [fw, col]].forEach(([P, c]) => { const gr = g.createLinearGradient(0, 0, -30, -50); gr.addColorStop(0, shade(c, .15)); gr.addColorStop(1, shade(c, -.2)); g.fillStyle = gr; g.fill(P); g.strokeStyle = rgba(shade(col, -.6), .6); g.lineWidth = 1.8; g.stroke(P); });
    g.fillStyle = rgba(shade(col, -.55), .55); g.beginPath(); g.arc(-18, -34, 6, 0, TAU); g.fill(); g.strokeStyle = rgba(shade(col, -.5), .35); g.lineWidth = 1.2; g.beginPath(); g.moveTo(2, -4); g.lineTo(-24, -50); g.moveTo(-2, -2); g.lineTo(-38, -30); g.stroke(); g.restore(); };
  wing(1); wing(-1);
  g.beginPath(); g.ellipse(0, 0, 22, 6.5, 0, 0, TAU); g.fillStyle = shade(col, -.5); g.fill(); g.beginPath(); g.arc(22, 0, 6, 0, TAU); g.fill();
  g.strokeStyle = shade(col, -.45); g.lineWidth = 1.6; g.beginPath(); g.moveTo(26, -3); g.quadraticCurveTo(38, -16, 48, -12); g.moveTo(26, 3); g.quadraticCurveTo(38, 14, 48, 10); g.stroke(); g.restore();
};
/* moth that follows keyframes path:[[t,x,y,flapAmp?],...] (smooth) */
PT.moth = (o) => ({ d: o.d ?? .8, draw(g, t) {
  const p = keyAt(o.path.map(a => [a[0], [a[1], a[2]], a[3]]), t, [o.path[0][1], o.path[0][2]]), q = keyAt(o.path.map(a => [a[0], [a[1], a[2]], a[3]]), t + .08, p), rot = Math.atan2(q[1] - p[1] + Math.sin(t * 3) * .4, q[0] - p[0] || .001) * 180 / Math.PI;
  const wob = [Math.sin(t * 4.2 + (o.seed || 0)) * 8, Math.cos(t * 5.1) * 8], a = o.fade ? clamp((t - o.fade[0]) / Math.max(.01, o.fade[1] - o.fade[0])) : 1;
  g.save(); g.globalAlpha *= a; if (o.glow !== false) PT.glow(g, p[0] + wob[0], p[1] + wob[1], 60 * (o.s || 1), o.glowCol || '#ffe9b0', .22);
  PT.mothDraw(g, p[0] + wob[0], p[1] + wob[1], o.s || 1, t, (Math.abs(rot) > 90 ? 180 + rot : rot) * .35, o.col || '#d8ccb0', o.flap || 7); g.restore();
} });
/* drifting dust / pollen / ember motes lit by a warm or cold light. n particles, deterministic */
PT.dust = (o = {}) => { const n = o.n || 40, r = rng(o.seed || 5), P = Array.from({ length: n }, () => ({ x: r() * 1920, y: r() * 1080, s: .6 + r() * 1.8, sp: .3 + r(), ph: r() * 6.28 })); return { d: o.d ?? .75, draw(g, t) { g.save(); g.globalCompositeOperation = o.mode || 'lighter'; P.forEach(p => { const x = (p.x + Math.sin(t * .3 * p.sp + p.ph) * 50 + t * (o.vx ?? 6) * p.sp + 3840) % 2100 - 90, y = ((p.y + t * (o.vy ?? -8) * p.sp) % 1200 + 1200) % 1200 - 60, a = (.25 + .35 * Math.abs(Math.sin(t * .8 * p.sp + p.ph))) * (o.a ?? 1); g.fillStyle = rgba(o.col || '#ffe2a8', a); g.beginPath(); g.arc(x, y, (o.size ?? 2.4) * p.s, 0, TAU); g.fill(); }); g.restore(); } }; };
/* painted star field (cached) */
PT.stars = (key, o = {}) => PT.bg(key, (g) => { const r = rng(o.seed || 3), n = o.n || 260; for (let i = 0; i < n; i++) { const x = r() * 1920, y = r() * (o.h || 560), s = r() < .06 ? 2.8 : r() < .3 ? 1.7 : 1, a = .35 + r() * .6; g.fillStyle = rgba(o.col || '#fff4dc', a); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); if (s > 2) { PT.glow(g, x, y, 22, o.col || '#fff4dc', .35); } } }, { d: o.d ?? .02 });
/* vertical gradient sky + glow + painted cloud strokes */
PT.sky = (key, stops, o = {}) => PT.bg(key, (g) => {
  PT.vgrad(g, -PM, -PM, 1920 + PM * 2, 1080 + PM * 2, stops);
  (o.glows || []).forEach(([x, y, r, c, a, sq]) => PT.glow(g, x, y, r, c, a, sq || 1));
  if (o.clouds) PT.strokes(g, -50, o.clouds.y, 2020, o.clouds.h, o.clouds.cols, o.clouds.n || 90, 230, -.04, o.seed || 4, 30, o.clouds.a ?? .14);
}, { d: o.d ?? 0 });
/* rolling hills drawn live so they can scroll (speed px/s) */
PT.hills = (o) => ({ d: o.d ?? .2, draw(g, t) {
  const x0 = (t * (o.speed || 0)) + (o.off || 0), seed = o.seed || 1, step = 24;
  g.beginPath(); g.moveTo(-60, 1200);
  for (let x = -60; x <= 1980; x += step) { const xx = x + x0, h = fbm(xx * (o.f || .0035) + seed * 11, 3) * (o.amp || 180) + Math.sin(xx * .0011 + seed) * (o.amp || 180) * .35; g.lineTo(x, o.y - h); }
  g.lineTo(1980, 1200); g.closePath();
  const gr = g.createLinearGradient(0, o.y - (o.amp || 180), 0, o.y + 220); gr.addColorStop(0, o.c1); gr.addColorStop(1, o.c2); g.fillStyle = gr; g.fill();
  if (o.rim) { g.strokeStyle = rgba(o.rim, o.rimA ?? .5); g.lineWidth = 3; g.beginPath(); for (let x = -60; x <= 1980; x += step) { const xx = x + x0, h = fbm(xx * (o.f || .0035) + seed * 11, 3) * (o.amp || 180) + Math.sin(xx * .0011 + seed) * (o.amp || 180) * .35; x === -60 ? g.moveTo(x, o.y - h) : g.lineTo(x, o.y - h); } g.stroke(); }
} });
/* flat ground with painted strokes (cached): the floor the actors stand on */
PT.ground = (key, y, c1, c2, o = {}) => PT.bg(key, (g) => { PT.vgrad(g, -PM, y, 1920 + PM * 2, 1080 - y + PM, [[0, c1], [1, c2]]); PT.strokes(g, -PM, y, 1920 + PM * 2, 1080 - y + PM, o.cols || [shade(c1, .15), shade(c2, -.2)], 140, 160, -.05, o.seed || 2, 16, .16); if (o.rim) { g.fillStyle = rgba(o.rim, o.rimA ?? .3); g.fillRect(-PM, y - 2, 1920 + PM * 2, 5); } }, { d: o.d ?? .45 });
/* full-screen soft darkness at the edges and a light pool: a painted vignette that moves with the camera */
PT.dim = (o = {}) => ({ d: 0, screen: true, draw(g, t) { const a = typeof o.a === 'object' ? keyAt(o.a, t, 0) : (o.a ?? .5), rg = g.createRadialGradient(o.x ?? 960, o.y ?? 540, o.r0 ?? 250, o.x ?? 960, o.y ?? 540, o.r1 ?? 1250); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, rgba(o.col || '#02030a', a)); g.fillStyle = rg; g.fillRect(0, 0, 1920, 1080); } });
/* a light that is added on top (screen layer) */
PT.light = (o) => ({ d: o.d ?? .9, draw(g, t) { const a = typeof o.a === 'object' ? keyAt(o.a, t, 0) : (o.a ?? .4), fl = o.flicker ? 1 + Math.sin(t * 11) * .03 + Math.sin(t * 17.3) * .02 : 1; g.save(); g.globalCompositeOperation = o.mode || 'lighter'; PT.glow(g, o.x, o.y, o.r * fl, o.col || '#ffb868', a, o.squash || 1); g.restore(); } });
/* a shaft of light from a window (cached) */
PT.shaft = (key, o) => PT.bg(key, (g) => { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(o.x0, o.y0, o.x1, o.y1); gr.addColorStop(0, rgba(o.col || '#ffe2a8', o.a ?? .35)); gr.addColorStop(1, rgba(o.col || '#ffe2a8', 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(o.x0, o.y0); g.lineTo(o.x0 + o.w0, o.y0); g.lineTo(o.x1 + o.w1, o.y1); g.lineTo(o.x1, o.y1); g.closePath(); g.fill(); g.restore(); }, { d: o.d ?? .7 });

/* ---------- rooms ---------- */
/* PT.room(key, {wall:[top,bottom], floor:[a,b], floorY, win:{x,y,w,h,sky:[a,b],lights,moon,frame}, lamp:{x,y,r,col,a}, shelf:{x,y,w}, plant:{x,y}, curtain:true, seed}) */
PT.room = (key, o = {}) => PT.bg(key, (g) => {
  const fy = o.floorY ?? 800, r = rng(o.seed || 9), wall = o.wall || ['#1a2038', '#2a2e4a'], fl = o.floor || ['#2e2430', '#120d14'];
  PT.vgrad(g, -PM, -PM, 1920 + PM * 2, fy + PM, [[0, wall[0]], [1, wall[1]]]);
  PT.strokes(g, -PM, -PM, 1920 + PM * 2, fy + PM, [shade(wall[0], .18), shade(wall[1], -.25), wall[1]], 160, 200, -.06, o.seed || 9, 26, .12);
  PT.vgrad(g, -PM, fy, 1920 + PM * 2, 1080 - fy + PM, [[0, fl[0]], [1, fl[1]]]);
  PT.strokes(g, -PM, fy, 1920 + PM * 2, 1080 - fy + PM, [shade(fl[0], .22), shade(fl[1], -.3)], 90, 260, -.02, 5, 18, .16);
  g.fillStyle = rgba('#000', .35); g.fillRect(-PM, fy - 3, 1920 + PM * 2, 8); g.fillStyle = rgba(shade(wall[1], .2), .35); g.fillRect(-PM, fy - 26, 1920 + PM * 2, 22);
  const w = o.win; if (w) {
    g.save(); g.beginPath(); g.rect(w.x, w.y, w.w, w.h); g.clip(); PT.vgrad(g, w.x, w.y, w.w, w.h, [[0, w.sky?.[0] || '#0a1030'], [1, w.sky?.[1] || '#3a3a66']]);
    if (w.moon) { PT.glow(g, w.x + w.w * .7, w.y + w.h * .3, 120, '#cfe0ff', .5); g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(w.x + w.w * .7, w.y + w.h * .3, 30, 0, TAU); g.fill(); }
    if (w.lights !== false) { for (let i = 0; i < 40; i++) { const x = w.x + r() * w.w, y = w.y + w.h * (.55 + r() * .45); g.fillStyle = rgba(r() < .5 ? '#ffd890' : '#ffb070', .4 + r() * .5); g.beginPath(); g.arc(x, y, 2 + r() * 4, 0, TAU); g.fill(); PT.glow(g, x, y, 16, '#ffc880', .2); } g.fillStyle = 'rgba(8,10,24,.8)'; g.beginPath(); g.moveTo(w.x, w.y + w.h); for (let x = 0; x <= w.w; x += 40) g.lineTo(w.x + x, w.y + w.h * (.62 + r() * .22)); g.lineTo(w.x + w.w, w.y + w.h); g.fill(); }
    g.restore();
    g.strokeStyle = w.frame || '#3a2a22'; g.lineWidth = 16; g.strokeRect(w.x, w.y, w.w, w.h); g.lineWidth = 9; g.beginPath(); g.moveTo(w.x + w.w / 2, w.y); g.lineTo(w.x + w.w / 2, w.y + w.h); g.moveTo(w.x, w.y + w.h * .5); g.lineTo(w.x + w.w, w.y + w.h * .5); g.stroke();
    if (w.sill !== false) { g.fillStyle = w.frame || '#3a2a22'; g.fillRect(w.x - 20, w.y + w.h + 6, w.w + 40, 18); }
  }
  if (o.shelf) { const s = o.shelf; g.fillStyle = '#2a1c16'; g.fillRect(s.x, s.y, s.w, 14); const cols = ['#7a2f2a', '#2f5a6a', '#8a6a2a', '#3a4a7a', '#6a3a5a', '#4a6a3a']; let x = s.x + 10; while (x < s.x + s.w - 30) { const bw = 20 + r() * 20, bh = 60 + r() * 50; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, s.y - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 3, s.y - bh + 6, 3, bh - 12); x += bw + 3; } }
  if (o.plant) { const p = o.plant; g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(p.x - 40, p.y); g.lineTo(p.x + 40, p.y); g.lineTo(p.x + 30, p.y + 70); g.lineTo(p.x - 30, p.y + 70); g.fill(); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3 + (r() - .5) * .2, L = 110 + r() * 80; g.strokeStyle = shade('#2a5a3a', (r() - .5) * .3); g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(p.x + Math.cos(a) * L * .5, p.y + Math.sin(a) * L * .6 - 20, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L); g.stroke(); } }
  if (o.lamp) { const L = o.lamp; PT.glow(g, L.x, L.y, L.r || 700, L.col || '#ffb868', L.a ?? .5, L.sq || 1); }
  if (o.curtain) { const c = o.curtain; [c.x, c.x + c.w - 60].forEach((x, i) => { const gr = g.createLinearGradient(x, 0, x + 60, 0); gr.addColorStop(0, shade(c.col, -.3)); gr.addColorStop(.5, c.col); gr.addColorStop(1, shade(c.col, -.35)); g.fillStyle = gr; g.fillRect(x, c.y, 60, c.h); }); }
}, { d: o.d ?? 0 });
/* a desk (tabletop surface at 315 px above the feet line) with things on it. items:[{k:'lamp'|'notebook'|'mug'|'phone'|'phoneOff'|'book'|'paper'|'hourglass'|'plant'|'candle', x (from desk left), a?:... }] */
PT.desk = (o) => ({ d: o.d ?? .55, draw(g, t) {
  const x = 0, y = 0, w = o.w ?? 640, top = y - (o.h ?? 318), col = o.col || '#4a3226';
  g.save(); g.translate(o.x, o.y); g.scale(o.s ?? 1, o.s ?? 1); [[x + 36, 1], [x + w - 66, 1]].forEach(([lx]) => { pfFillRect(g, lx, top + 28, 30, y - top - 28, shade(col, -.3)); });
  pfFillRect(g, x - 20, top, w + 40, 30, col); g.fillStyle = rgba(shade(col, .35), .5); g.fillRect(x - 20, top, w + 40, 5); g.fillStyle = rgba('#000', .25); g.fillRect(x + 8, top + 30, w - 16, 26);
  (o.items || []).forEach(it => {
    const ix = x + it.x, iy = top;
    if (it.k === 'lamp') { /* desk lamp: base, arm, hood, warm bulb */
      const lit = it.on ?? 1; pfFillRect(g, ix - 34, iy - 10, 68, 12, '#1c1814'); g.strokeStyle = '#1c1814'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(ix, iy - 8); g.lineTo(ix - 18, iy - 150); g.lineTo(ix + 56, iy - 218); g.stroke(); g.beginPath(); g.moveTo(ix + 20, iy - 250); g.lineTo(ix + 108, iy - 232); g.lineTo(ix + 92, iy - 192); g.lineTo(ix + 40, iy - 188); g.closePath(); g.fillStyle = '#d4a23a'; g.fill(); g.strokeStyle = '#1c1814'; g.lineWidth = 3; g.stroke();
      g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, ix + 74, iy - 190, 150 * lit, '#ffdca0', .5 * lit); g.restore();
    } else if (it.k === 'candle') { pfFillRect(g, ix - 14, iy - 70, 28, 70, '#e8dcc0'); if (!it.noflame) PT.flameShape(g, ix, iy - 72, it.s || 1, t, it.x, { glow: it.glow ?? 1.2, a: it.a ?? 1 }); }
    else if (it.k === 'notebook') { g.save(); g.translate(ix, iy); pfFillRect(g, -70, -14, 140, 14, '#e8dcc0'); g.fillStyle = '#d6c8a8'; g.fillRect(-66, -18, 62, 6); g.fillRect(4, -18, 62, 6); g.restore(); }
    else if (it.k === 'mug') { pfFillRect(g, ix - 24, iy - 52, 48, 52, it.col || '#e8e0d0'); g.strokeStyle = it.col || '#e8e0d0'; g.lineWidth = 7; g.beginPath(); g.arc(ix + 26, iy - 28, 14, -1.3, 1.3); g.stroke(); g.save(); g.globalAlpha *= .22; for (let i = 0; i < 3; i++) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); const sx = ix - 10 + i * 10, sh = Math.sin(t * 1.4 + i * 2) * 8; g.moveTo(sx, iy - 58); g.quadraticCurveTo(sx + sh, iy - 90, sx - sh * .5, iy - 124 - i * 6); g.stroke(); } g.restore(); }
    else if (it.k === 'phone' || it.k === 'phoneOff') {
      const on = it.k === 'phone', buzz = on && it.buzz ? Math.sin(t * 60) * 3 * (Math.sin(t * 3) > .2 ? 1 : 0) : 0; g.save(); g.translate(ix + buzz, iy - 6); pfFillRect(g, -50, -5, 100, 12, on ? '#0f1218' : '#14181f');
      if (on) { g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, -4, 230, '#8fd0ff', .42 + .12 * Math.sin(t * 7)); } g.restore();
    }
    else if (it.k === 'openbook') { g.save(); g.translate(ix, iy); const fl = Math.sin(t * 1.2) * 1.5; g.fillStyle = '#6a2a24'; g.fillRect(-150, -12, 300, 12); [[-1], [1]].forEach(([sd]) => { g.fillStyle = sd < 0 ? '#e8dcc0' : '#dccfae'; g.beginPath(); g.moveTo(0, -10); g.lineTo(sd * 140, -14 + fl * sd); g.lineTo(sd * 146, -30 + fl); g.lineTo(0, -26); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,50,30,.35)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(sd * 14, -14 - i * 3); g.lineTo(sd * 120, -18 - i * 3 + fl * sd); g.stroke(); } }); g.restore(); }
    else if (it.k === 'plate') { g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(ix, iy - 8, 70, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#c8803a'; g.beginPath(); g.ellipse(ix - 12, iy - 14, 38, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#6a8a3a'; g.beginPath(); g.ellipse(ix + 24, iy - 16, 18, 6, 0, 0, TAU); g.fill(); }
    else if (it.k === 'phoneStand') { g.save(); g.translate(ix, iy); g.rotate(-.12); pfFillRect(g, -22, -84, 44, 84, '#14181f'); g.fillStyle = '#cfe8ff'; g.fillRect(-18, -80, 36, 74); g.fillStyle = 'rgba(30,70,120,.4)'; g.fillRect(-14, -70, 28, 7); g.fillRect(-14, -54, 20, 6); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, -44, 280, '#8fd0ff', .45 + .1 * Math.sin(t * 6)); g.restore(); }
    else if (it.k === 'book') { pfFillRect(g, ix - 60, iy - 18, 120, 18, '#7a2f2a'); g.fillStyle = '#e8dcc0'; g.fillRect(ix - 56, iy - 14, 112, 10); }
    else if (it.k === 'paper') { g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(ix - 60, iy); g.lineTo(ix - 44, iy - 12); g.lineTo(ix + 60, iy - 12); g.lineTo(ix + 74, iy); g.closePath(); g.fill(); }
    else if (it.k === 'hourglass') { const hx = ix, hy = iy; g.strokeStyle = '#d8c8a0'; g.lineWidth = 5; g.fillStyle = 'rgba(200,220,255,.18)'; g.beginPath(); g.moveTo(hx - 34, hy - 112); g.lineTo(hx + 34, hy - 112); g.lineTo(hx + 4, hy - 56); g.lineTo(hx + 34, hy); g.lineTo(hx - 34, hy); g.lineTo(hx - 4, hy - 56); g.closePath(); g.fill(); g.stroke(); const f = clamp((t - (it.t0 || 0)) / (it.dur || 6)) * (it.amt ?? .2); g.fillStyle = '#e8c478'; g.beginPath(); g.moveTo(hx - 24 + f * 20, hy - 104 + f * 40); g.lineTo(hx + 24 - f * 20, hy - 104 + f * 40); g.lineTo(hx + 3, hy - 58); g.lineTo(hx - 3, hy - 58); g.closePath(); g.fill(); g.beginPath(); g.moveTo(hx - 28, hy - 2); g.lineTo(hx + 28, hy - 2); g.lineTo(hx + 6, hy - 6 - f * 46); g.lineTo(hx - 6, hy - 6 - f * 46); g.fill(); g.fillRect(hx - 1, hy - 56, 2.4, 52 * f * 1.2); pfFillRect(g, hx - 40, hy - 120, 80, 8, '#6a4a2a'); pfFillRect(g, hx - 40, hy - 2, 80, 8, '#6a4a2a'); }
    else if (it.k === 'plant') { pfFillRect(g, ix - 26, iy - 40, 52, 40, '#7a4a32'); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .38; g.strokeStyle = '#3a7a4a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(ix, iy - 40); g.quadraticCurveTo(ix + Math.cos(a) * 40, iy - 40 + Math.sin(a) * 60, ix + Math.cos(a) * 80 + Math.sin(t + i) * 3, iy - 40 + Math.sin(a) * 100); g.stroke(); } }
  });
  g.restore();
} });
function pfFillRect(g, x, y, w, h, col) { const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, shade(col, .1)); gr.addColorStop(1, shade(col, -.25)); g.fillStyle = gr; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(10,6,4,.45)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
/* a simple wooden chair (side view, facing right). seat top is 165 px above the feet line, back post at the left */
PT.chair = (o) => ({ d: o.d ?? .58, draw(g) {
  const x = o.x, y = o.y, col = o.col || '#3a261c'; g.save(); g.translate(x, y); g.scale(o.s ?? 1, o.s ?? 1); if (o.flip) g.scale(-1, 1);
  pfFillRect(g, -70, -176, 150, 16, col); pfFillRect(g, -70, -176, 14, -250, col); pfFillRect(g, -64, -165, 12, 165, shade(col, -.1)); pfFillRect(g, 62, -160, 12, 160, shade(col, -.2));
  pfFillRect(g, -72, -420, 20, 150, shade(col, .05)); g.restore();
} });

/* a lamp hanging from the ceiling on a cord (warm pool under it) */
PT.hangLamp = (o) => ({ d: o.d ?? .8, draw(g, t) { const sw = Math.sin(t * .8) * (o.sway ?? 6), x = o.x + sw, y = o.y; g.save(); g.strokeStyle = '#120c08'; g.lineWidth = 4; g.beginPath(); g.moveTo(o.x, -100); g.lineTo(x, y); g.stroke(); g.globalCompositeOperation = 'lighter'; const fl = 1 + Math.sin(t * 9) * .015; PT.glow(g, x, y + 40, (o.r ?? 640) * fl, o.col || '#ffc880', o.a ?? .55, .8); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#2a1a10'; g.beginPath(); g.moveTo(x - 70, y + 26); g.quadraticCurveTo(x, y - 40, x + 70, y + 26); g.closePath(); g.fill(); g.fillStyle = '#ffe6b0'; g.beginPath(); g.ellipse(x, y + 26, 54, 9, 0, 0, TAU); g.fill(); g.restore(); } });
