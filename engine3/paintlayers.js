/* =====================================================================
   engine3/paintlayers.js: story pieces of the painted pack (attention / focus / habits video, Dec 2026).
   Each returns an engine3 layer. Times are shot-local seconds. Painted with the PT helpers; see paint.js / paintscenes.js.
   ===================================================================== */
PT.S0 = { lit: { x: -.8, y: -.3, col: '#9fd8ff', k: .7 }, amb: '#141a30', line: '#120c0a' };
const PTrr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const keyed = (v, t, d) => Array.isArray(v) ? keyAt(v, t, d) : (v === undefined ? d : v);

/* ---------- macro: a phone and a hovering thumb ---------- */
PT.thumbPhone = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const S = PT.S0, cx = 1240, cy = 560, rt = -.12, c = Math.cos(rt), s = Math.sin(rt);
  g.save(); g.translate(cx, cy); g.rotate(rt);
  pfFill(g, S, '#10131a', [0, 0, 640], gg => PTrr(gg, -290, -640, 580, 1280, 58), { lineW: 3, rimW: 10 });
  const gr = g.createLinearGradient(0, -616, 0, 616); gr.addColorStop(0, '#f0f8ff'); gr.addColorStop(1, '#8fc2ee'); g.fillStyle = gr; PTrr(g, -266, -616, 532, 1232, 40); g.fill();
  g.save(); PTrr(g, -266, -616, 532, 1232, 40); g.clip(); const sc = (t * 34) % 230;
  for (let i = -1; i < 7; i++) { const y = -600 + i * 230 + sc * -1 + 230; g.fillStyle = ['#e8785a', '#5a9ad0', '#7ac08a', '#d8a84a'][(i + 8) % 4]; g.beginPath(); g.arc(-206, y + 40, 32, 0, TAU); g.fill(); g.fillStyle = 'rgba(30,60,100,.55)'; g.fillRect(-150, y + 14, 220, 16); g.fillStyle = 'rgba(30,60,100,.28)'; g.fillRect(-150, y + 48, 360, 12); g.fillRect(-150, y + 74, 300, 12); g.fillStyle = 'rgba(30,60,100,.16)'; g.fillRect(-150, y + 120, 120, 10); }
  g.restore();
  const pu = 1 + Math.sin(t * 5) * .06, ix = 150, iy = 300; g.save(); g.translate(ix, iy); g.scale(pu, pu); PT.glow(g, 0, 0, 120, '#ff5a3a', .5); g.fillStyle = '#ee4a30'; g.beginPath(); g.ellipse(0, 0, 58, 46, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-22, 36); g.lineTo(-40, 66); g.lineTo(0, 44); g.fill(); g.fillStyle = '#fff'; [-20, 0, 20].forEach(x => { g.beginPath(); g.arc(x, -2, 6, 0, TAU); g.fill(); }); g.restore();
  g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 900, '#9fd8ff', .22); g.restore();
  const wx = cx + ix * c - iy * s, wy = cy + ix * s + iy * c, k = keyed(o.thumb || [[0, 0], [3.4, .75], [6, .94], [9, .9]], t, 0), tr = Math.sin(t * 13) * 3 * k;
  const tip = [lerp(1900, wx + 6 + tr, EASE.io(k)), lerp(1400, wy - 70 + tr, EASE.io(k))], base = [2080, 1500], mid = [lerp(base[0], tip[0], .5) + 20, lerp(base[1], tip[1], .5) - 10];
  PT.S0.lit.k = .5; pfLimb(g, S, [base, mid, tip], [260, 190, 124], '#b4744a', { dark: -.5 });
  g.save(); g.translate(tip[0], tip[1]); g.rotate(Math.atan2(tip[1] - mid[1], tip[0] - mid[0]) + Math.PI / 2 + Math.PI); PTrr(g, -34, 10, 68, 70, 24); g.fillStyle = 'rgba(240,200,170,.55)'; g.fill(); g.restore();
} });

/* ---------- a lantern cone that reveals the painted world inside it ---------- */
PT.village = (g) => {
  PT.vgrad(g, -PM, -PM, 2100, 1260, [[0, '#2a2a5a'], [.6, '#c8785a'], [1, '#f0c080']]); PT.glow(g, 1300, 560, 600, '#ffe0a0', .6);
  const hills = [[620, 150, '#5a5a8a', 1], [740, 120, '#3a4a5a', 2]]; hills.forEach(([y, a, c, sd]) => { g.fillStyle = c; g.beginPath(); g.moveTo(-60, 1100); for (let x = -60; x <= 2000; x += 30) g.lineTo(x, y - fbm(x * .004 + sd * 7, 3) * a); g.lineTo(2000, 1100); g.fill(); });
  PT.vgrad(g, -PM, 820, 2100, 400, [[0, '#4a5a3a'], [1, '#1a2a1a']]); PT.strokes(g, -50, 820, 2000, 300, ['#6a8a4a', '#2a3a22'], 120, 150, -.05, 3, 14, .2);
  [[1180, 760, 1], [1480, 800, .8]].forEach(([x, y, s]) => { g.fillStyle = '#6a4a3a'; g.fillRect(x - 70 * s, y - 100 * s, 140 * s, 100 * s); g.fillStyle = '#3a2a24'; g.beginPath(); g.moveTo(x - 90 * s, y - 100 * s); g.lineTo(x, y - 190 * s); g.lineTo(x + 90 * s, y - 100 * s); g.fill(); g.fillStyle = '#ffd890'; g.fillRect(x - 18 * s, y - 70 * s, 36 * s, 40 * s); PT.glow(g, x, y - 50 * s, 90 * s, '#ffc870', .6); });
  [[900, 800, 1.2], [1700, 790, 1.4]].forEach(([x, y, s]) => { g.fillStyle = '#3a2a1c'; g.fillRect(x - 12 * s, y - 120 * s, 24 * s, 120 * s); for (let i = 0; i < 6; i++) { g.fillStyle = shade('#3a7a4a', (i % 3 - 1) * .12); g.beginPath(); g.arc(x + (i % 3 - 1) * 50 * s, y - 150 * s - (i > 2 ? 50 : 0) * s, 70 * s, 0, TAU); g.fill(); } });
  g.fillStyle = 'rgba(240,210,150,.35)'; g.beginPath(); g.moveTo(1000, 1000); g.lineTo(1300, 1000); g.lineTo(1190, 790); g.lineTo(1160, 790); g.fill();
};
/* o: {x,y (lantern), ang:[[t,deg]] (0 = right), spread:deg, len, content:(g)=>paint, key} */
PT.beam = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const a = keyed(o.ang, t, 0) * Math.PI / 180, sp = (o.spread ?? 16) * Math.PI / 180, L = o.len ?? 1100, grow = o.grow ? clamp((t - o.grow[0]) / (o.grow[1] - o.grow[0])) : 1;
  if (grow <= 0) return;
  if (!PT._bt) { PT._bt = mkCanvas(W, H); PT._bm = mkCanvas(W, H); }
  const tg = PT._bt.getContext('2d'), mg = PT._bm.getContext('2d'), content = PT.cache(o.key || 'village', W + PM * 2, H + PM * 2, (gg) => { gg.translate(PM, PM); (o.content || PT.village)(gg); });
  tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W, H); tg.drawImage(content, -PM, -PM);
  mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, W, H); mg.save(); mg.filter = 'blur(10px)'; mg.beginPath(); mg.moveTo(o.x, o.y); mg.arc(o.x, o.y, L * grow, a - sp, a + sp); mg.closePath();
  const rg = mg.createRadialGradient(o.x, o.y, 20, o.x, o.y, L * grow); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(.75, 'rgba(0,0,0,.95)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = rg; mg.fill(); mg.restore();
  tg.globalCompositeOperation = 'destination-in'; tg.drawImage(PT._bm, 0, 0); tg.globalCompositeOperation = 'source-over';
  g.save(); g.drawImage(PT._bt, 0, 0); g.globalCompositeOperation = 'lighter'; const cg = g.createRadialGradient(o.x, o.y, 10, o.x, o.y, L * grow); cg.addColorStop(0, 'rgba(255,226,160,.5)'); cg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = cg; g.beginPath(); g.moveTo(o.x, o.y); g.arc(o.x, o.y, L * grow, a - sp, a + sp); g.closePath(); g.fill(); g.restore();
} });
/* a lantern (cage, glass, flame) held at x,y. flame: size keyframes */
PT.lantern = (o) => ({ d: o.d ?? .7, draw(g, t) {
  const s = o.s ?? 1, f = keyed(o.flame, t, 1), x = keyed(o.x, t, 0), y = keyed(o.y, t, 0), al = o.fade ? clamp((t - o.fade[0]) / Math.max(.01, o.fade[1] - o.fade[0])) : 1; g.save(); g.globalAlpha *= al; g.translate(x, y); g.scale(s, s);
  g.strokeStyle = '#1c1612'; g.lineWidth = 6; g.beginPath(); g.moveTo(-24, -70); g.quadraticCurveTo(0, -112, 24, -70); g.stroke();
  const gr = g.createLinearGradient(0, -70, 0, 60); gr.addColorStop(0, rgba('#ffd88a', .5 * Math.min(1, f + .3))); gr.addColorStop(1, rgba('#c07a3a', .35)); g.fillStyle = gr; g.beginPath(); g.moveTo(-36, -64); g.lineTo(36, -64); g.lineTo(30, 54); g.lineTo(-30, 54); g.closePath(); g.fill(); g.strokeStyle = '#1c1612'; g.lineWidth = 5; g.stroke(); [-12, 12].forEach(x2 => { g.beginPath(); g.moveTo(x2, -64); g.lineTo(x2 * .8, 54); g.stroke(); });
  g.fillStyle = '#1c1612'; g.fillRect(-42, -72, 84, 12); g.fillRect(-36, 52, 72, 12);
  PT.flameShape(g, 0, 40, f * 1.15, t, 3, { glow: o.glow ?? 2.4, a: o.a ?? 1 }); g.restore();
} });
/* one big flame that bursts into many small flames flying out (attention broken into a hundred pieces) */
PT.flameSwarm = (o) => { const n = o.n || 70, r = rng(o.seed || 11), P = Array.from({ length: n }, () => ({ a: r() * TAU, v: 120 + r() * 520, s: .22 + r() * .38, dl: r() * .5, sw: r() * 6, vy: -40 + r() * 80 })); return { d: o.d ?? .8, draw(g, t) {
  const u = t - o.t0; if (u < 0) { PT.flameShape(g, o.x, o.y, 2.1 * (o.s || 1), t, 1, { glow: 2.2 }); return; }
  const big = Math.max(0, 1 - u * 1.6); if (big > 0) PT.flameShape(g, o.x, o.y, 2.1 * (o.s || 1) * big, t, 1, { glow: 2.2 * big });
  P.forEach((p, i) => { const k = Math.max(0, u - p.dl * .4), dist = p.v * (1 - Math.exp(-k * 1.6)), x = o.x + Math.cos(p.a) * dist + Math.sin(t * 2 + p.sw) * 14 * Math.min(1, k), y = o.y + Math.sin(p.a) * dist * .8 + p.vy * k * .3, al = clamp(k * 4) * (o.fadeEnd ? 1 - clamp((u - o.fadeEnd) / 2) : 1); if (al > .01) { g.save(); g.globalAlpha *= al; PT.flameShape(g, x, y, p.s * (o.s || 1), t, i, { glow: .9, sway: 2 }); g.restore(); } });
} }; };

/* ---------- floating light cards (screens, notifications) ---------- */
PT.cards = (o = {}) => { const n = o.n || 24, r = rng(o.seed || 8), a = o.area || [0, 0, 1920, 1080]; const C = Array.from({ length: n }, () => ({ x: a[0] + r() * (a[2] - a[0]), y: a[1] + r() * (a[3] - a[1]), s: .55 + r() * .8, rot: (r() - .5) * .8, ph: r() * 6.28, sp: .4 + r() * .8, dl: r() * (o.spread ?? 3), col: ['#cfe8ff', '#ffd9c8', '#e8f4ff'][Math.floor(r() * 3)], red: r() < .35 })); return { d: o.d ?? .75, draw(g, t) {
  C.forEach((c, i) => { const u = t - (o.t0 ?? 0) - c.dl; if (u < 0) return; const al = clamp(u * 2) * (o.fadeOut ? 1 - clamp((t - o.fadeOut[0]) / (o.fadeOut[1] - o.fadeOut[0])) : 1); if (al < .01) return;
    const wind = o.wind ? o.wind * u * c.sp : 0, x = c.x + Math.sin(t * .6 * c.sp + c.ph) * 24 + wind, y = c.y + Math.cos(t * .5 * c.sp + c.ph) * 18 + (o.rise || 0) * u * c.sp, sc = c.s * (o.scale ?? 1);
    g.save(); g.globalAlpha *= al * (o.a ?? 1); g.translate(x, y); g.rotate(c.rot + Math.sin(t * .7 + c.ph) * .06); g.scale(sc, sc); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 150, o.glowCol || '#9fd8ff', .3); g.globalCompositeOperation = 'source-over';
    PTrr(g, -78, -48, 156, 96, 14); const gr = g.createLinearGradient(0, -48, 0, 48); gr.addColorStop(0, c.col); gr.addColorStop(1, shade(c.col, -.22)); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = 'rgba(40,70,110,.55)'; g.beginPath(); g.arc(-48, -8, 17, 0, TAU); g.fill(); g.fillRect(-20, -22, 80, 10); g.fillStyle = 'rgba(40,70,110,.32)'; g.fillRect(-20, -4, 96, 8); g.fillRect(-56, 22, 120, 8);
    if (c.red && o.red !== false) { g.fillStyle = '#ee3a2a'; g.beginPath(); g.arc(70, -42, 14 + Math.sin(t * 6 + c.ph) * 2, 0, TAU); g.fill(); } g.restore(); });
} }; };
/* golden threads of attention between a head point and screens; dir 1 = pulled away, -1 = drawn back */
PT.threads = (o) => { const n = o.n || 9, r = rng(o.seed || 21), T = Array.from({ length: n }, (_, i) => ({ x: o.to[0] + (r() - .5) * o.to[2], y: o.to[1] + (r() - .5) * o.to[3], ph: r(), bend: (r() - .5) * 300 })); return { d: o.d ?? .8, draw(g, t) {
  const grow = o.t0 !== undefined ? clamp((t - o.t0) / (o.dur || 2)) : 1; if (grow <= 0) return; g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  T.forEach((q, i) => { const e = EASE.io(clamp(grow * 1.4 - i * .05)), ex = lerp(o.from[0], q.x, e), ey = lerp(o.from[1], q.y, e), mx = (o.from[0] + ex) / 2 + q.bend * Math.sin(t * .7 + i), my = (o.from[1] + ey) / 2 - 80;
    g.strokeStyle = rgba(o.col || '#ffd890', .35 * (o.a ?? 1)); g.lineWidth = 2.4; g.beginPath(); g.moveTo(o.from[0], o.from[1]); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    for (let k = 0; k < 3; k++) { let u = (t * .35 + q.ph + k / 3) % 1; if (o.dir < 0) u = 1 - u; const px = (1 - u) * (1 - u) * o.from[0] + 2 * (1 - u) * u * mx + u * u * ex, py = (1 - u) * (1 - u) * o.from[1] + 2 * (1 - u) * u * my + u * u * ey; PT.glow(g, px, py, 26, o.col || '#fff0c0', .8 * (o.a ?? 1)); } });
  g.restore(); } }; };
/* a flowing river of light dots (scroll feed) */
PT.feed = (o = {}) => ({ d: o.d ?? .75, draw(g, t) { const r = rng(7); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (o.n || 90); i++) { const x = r() * 1920, sp = 80 + r() * 260, y = ((r() * 1300 + t * sp * (o.dir || -1)) % 1300 + 1300) % 1300 - 110, w = 24 + r() * 60; g.fillStyle = rgba(['#9fd8ff', '#ffb890', '#d8e8ff'][i % 3], .1 + r() * .18); PTrr(g, x, y, w, w * (1.2 + r()), 6); g.fill(); } g.restore(); } });

/* ---------- phone home screen (apps used, apps dust-covered) ---------- */
PT.appGrid = (o = {}) => { const cols = 4, rows = 6, r = rng(o.seed || 4), I = []; const palette = ['#e8505a', '#4a8ad8', '#e8b83a', '#5ac08a', '#a868d8', '#e87a3a', '#38b8c8', '#d85a9a']; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) I.push({ i, j, c: palette[(i * 3 + j * 5) % 8], g: Math.floor(r() * 5), dead: r() < .62, ph: r() * 6 });
  return { d: o.d ?? .5, draw(g, t) {
    const S = PT.S0, cx = 960, cy = 540, rt = o.rot ?? -.05; g.save(); g.translate(cx, cy); g.rotate(rt); const sc = o.s ?? 1.25; g.scale(sc, sc);
    pfFill(g, S, '#10131a', [0, 0, 700], gg => PTrr(gg, -300, -660, 600, 1320, 60), { lineW: 3 }); const gr = g.createLinearGradient(0, -630, 0, 630); gr.addColorStop(0, '#26304e'); gr.addColorStop(1, '#0e1226'); g.fillStyle = gr; PTrr(g, -276, -636, 552, 1272, 44); g.fill();
    g.save(); PTrr(g, -276, -636, 552, 1272, 44); g.clip();
    const hide = o.hide ? clamp((t - o.hide[0]) / (o.hide[1] - o.hide[0])) : 0;
    I.forEach(ic => { const x = -228 + ic.i * 136, y = -560 + ic.j * 168, live = !ic.dead, pick = ic.hid || 0, hidK = o.hideSet && o.hideSet.includes(ic.i + ic.j * 4) ? EASE.io(clamp(hide * 1.2 - ic.i * .08)) : 0, wob = live ? Math.sin(t * 2 + ic.ph) * 2 : 0;
      g.save(); g.translate(x + 52, y + 52 + wob); g.translate(0, hidK * (620 - y)); g.scale(1 - hidK * .5, 1 - hidK * .5); g.globalAlpha *= 1 - hidK * .5;
      if (live) { PT.glow(g, 0, 0, 120, ic.c, .35); } PTrr(g, -52, -52, 104, 104, 26); const ig = g.createLinearGradient(0, -52, 0, 52); ig.addColorStop(0, shade(ic.c, live ? .2 : -.4)); ig.addColorStop(1, shade(ic.c, live ? -.2 : -.6)); g.fillStyle = ig; g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.stroke();
      g.fillStyle = live ? 'rgba(255,255,255,.92)' : 'rgba(210,210,210,.38)'; g.beginPath(); if (ic.g === 0) g.arc(0, 0, 20, 0, TAU); else if (ic.g === 1) { g.moveTo(-18, -22); g.lineTo(26, 0); g.lineTo(-18, 22); g.closePath(); } else if (ic.g === 2) { g.rect(-20, -20, 40, 40); } else if (ic.g === 3) { g.moveTo(0, -26); g.lineTo(24, 20); g.lineTo(-24, 20); g.closePath(); } else { g.arc(-10, 0, 14, 0, TAU); g.arc(12, 0, 14, 0, TAU); } g.fill();
      if (ic.dead) { const dust = clamp((t - (o.dust ?? 0)) / 3); g.globalAlpha *= .75; g.fillStyle = `rgba(150,150,140,${.5 * dust + .1})`; PTrr(g, -52, -52, 104, 104, 26); g.fill(); g.strokeStyle = `rgba(210,210,200,${.4 * dust})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-52, -52); g.lineTo(-10, -8); g.lineTo(-30, 20); g.moveTo(-52, -52); g.lineTo(6, -22); g.moveTo(-52, -52); g.lineTo(-4, -34); g.stroke(); }
      g.restore(); });
    g.restore(); g.restore();
    if (o.dustFall !== false) { const rr2 = rng(3); g.save(); g.fillStyle = 'rgba(200,196,180,.5)'; for (let i = 0; i < 50; i++) { const x = 500 + rr2() * 920, sp = 20 + rr2() * 40, y = ((rr2() * 1200 + t * sp) % 1300) - 100; g.beginPath(); g.arc(x + Math.sin(t + i) * 10, y, 1.6 + rr2() * 2, 0, TAU); g.fill(); } g.restore(); }
  } }; };

/* ---------- books with bookmarks stuck at page four ---------- */
PT.bookStack = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const r = rng(12), x0 = o.x ?? 460, y0 = o.y ?? 840, cols = ['#7a2f2a', '#2f5a6a', '#8a6a2a', '#3a4a7a', '#6a3a5a', '#4a6a3a', '#7a4a2a']; g.save();
  for (let i = 0; i < 7; i++) { const x = x0 + i * 130, bh = 380 + (i % 3) * 36, tilt = [0, .02, -.03, 0, .05, -.02, 0][i]; g.save(); g.translate(x, y0); g.rotate(tilt); pfFillRect(g, -52, -bh, 104, bh, cols[i]); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(-42, -bh + 20, 6, bh - 40); g.fillStyle = '#e8dcc0'; g.fillRect(40, -bh + 4, 10, bh - 8);
    const p = clamp((t - 1 - i * .25) / .6); g.fillStyle = ['#d8503a', '#e8b83a', '#3a8ad8'][i % 3]; g.fillRect(14, -bh - 40 * EASE.out(p), 10, 40 * EASE.out(p) + 20); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-52, -bh, 104, 8); g.restore(); }
  PT.strokes(g, x0 - 80, y0 - 440, 980, 440, ['#bdb6a0'], 90, 100, 0, 5, 10, .13); g.restore(); } });
/* an open book that shuts */
PT.bookClose = (o = {}) => ({ d: o.d ?? .6, draw(g, t) {
  const k = EASE.io(clamp((t - (o.t0 ?? 1)) / 1.0)), x = o.x ?? 960, y = o.y ?? 760, w = 300 * (1 - k * .15); g.save(); g.translate(x, y); g.scale(1, .5 + k * .1);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, 36, 340, 40, 0, 0, TAU); g.fill();
  pfFillRect(g, -w * (1 - k * .5), -20, w * 2 * (1 - k * .5), 40, '#7a2f2a');
  if (k < .98) { g.fillStyle = '#e8dcc0'; g.beginPath(); g.moveTo(-w * (1 - k), -24); g.lineTo(0, -34 - 40 * (1 - k)); g.lineTo(w * (1 - k), -24); g.lineTo(w * (1 - k), -4); g.lineTo(-w * (1 - k), -4); g.fill(); g.strokeStyle = 'rgba(60,40,30,.4)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-w * (1 - k) * .86, -20 + i * 4); g.lineTo(-w * (1 - k) * .1, -20 + i * 4); g.stroke(); } }
  g.restore(); } });

/* ---------- ink: text written onto the picture, left to right ---------- */
PT.ink = (o) => ({ d: o.d ?? .95, screen: o.screen, draw(g, t) {
  const u = clamp((t - (o.at ?? 0)) / (o.dur ?? 1.6)), fo = o.out ? 1 - clamp((t - o.out[0]) / (o.out[1] - o.out[0])) : 1; if (u <= 0 || fo <= 0) return;
  g.save(); g.globalAlpha *= fo; g.translate(o.x, o.y); g.rotate((o.rot || 0) * Math.PI / 180); g.font = `${o.size || 64}px ${o.font || 'Tiro, serif'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'alphabetic';
  const w = g.measureText(o.text).width, x0 = o.align === 'left' ? 0 : -w / 2; g.beginPath(); g.rect(x0 - 20, -(o.size || 64) * 1.3, (w + 40) * EASE.io(u), (o.size || 64) * 2); g.clip();
  if (o.glow) { g.shadowColor = o.glowCol || o.col || '#ffe0a0'; g.shadowBlur = o.glow; }
  g.fillStyle = o.col || '#f4e6c0'; g.fillText(o.text, 0, 0); g.shadowBlur = 0; g.globalAlpha *= .35; g.fillText(o.text, 1.5, 1.5); g.restore();
} });
/* a big painted numeral for the habit being introduced (top-left, gold, with an ink ring) */
PT.numeral = (o) => ({ d: 1.2, screen: true, draw(g, t) {
  const u = clamp((t - (o.at ?? .3)) / .9), fo = o.out ? 1 - clamp((t - o.out[0]) / (o.out[1] - o.out[0])) : 1; if (u <= 0 || fo <= 0) return; const e = EASE.back(u);
  g.save(); g.globalAlpha *= fo * clamp(u * 2); g.translate(o.x ?? 170, o.y ?? 170); g.scale(.7 + .3 * e, .7 + .3 * e); g.strokeStyle = rgba('#e8c878', .6); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 84, -1.2, -1.2 + TAU * EASE.io(clamp(u * 1.2))); g.stroke(); PT.glow(g, 0, 0, 150, '#ffd890', .22);
  TXT(g, o.n, 0, 36, 112, '#f4dc9a', { glow: 18, glowCol: '#ffb860', stroke: 3, strokeCol: 'rgba(30,14,4,.7)' }); g.restore();
} });

/* ---------- a notebook page: handwritten lines appear, one is chosen and circled ---------- */
PT.notebook = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const s = o.s ?? 1, W0 = 1120, H0 = 780, lines = o.lines || [], dimK = o.dimAt !== undefined ? clamp((t - o.dimAt) / 1.2) : 0;
  g.save(); g.translate(keyed(o.x, t, 960), keyed(o.y, t, 560)); g.rotate((o.rot ?? -.03)); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(14, H0 / 2 + 30, W0 / 2 + 30, 50, 0, 0, TAU); g.fill();
  const pg = g.createLinearGradient(-W0 / 2, -H0 / 2, W0 / 2, H0 / 2); pg.addColorStop(0, '#f4e8cc'); pg.addColorStop(1, '#d8c79c'); g.fillStyle = pg; g.fillRect(-W0 / 2, -H0 / 2, W0, H0); g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = 3; g.strokeRect(-W0 / 2, -H0 / 2, W0, H0);
  PT.strokes(g, -W0 / 2, -H0 / 2, W0, H0, ['#fff8e0', '#b8a67a'], 70, 160, 0, 6, 16, .1);
  g.strokeStyle = 'rgba(70,100,150,.35)'; g.lineWidth = 2.2; for (let y = -H0 / 2 + 130; y < H0 / 2 - 20; y += 66) { g.beginPath(); g.moveTo(-W0 / 2 + 10, y); g.lineTo(W0 / 2 - 10, y); g.stroke(); }
  g.strokeStyle = 'rgba(200,70,70,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-W0 / 2 + 110, -H0 / 2); g.lineTo(-W0 / 2 + 110, H0 / 2); g.stroke();
  for (let i = 0; i < 7; i++) { const y = -H0 / 2 + 70 + i * 100; g.fillStyle = '#20180f'; g.beginPath(); g.arc(-W0 / 2 + 46, y, 11, 0, TAU); g.fill(); g.fillStyle = '#9aa0ae'; g.fillRect(-W0 / 2 + 20, y - 4, 60, 8); }
  let tip = null;
  lines.forEach((ln, i) => {
    const u = clamp((t - ln.at) / (ln.dur ?? 1.4)); if (u <= 0) return; const x = ln.x ?? (-W0 / 2 + 150), y = ln.y ?? (-H0 / 2 + 130 + i * 66 - 16), keep = o.keep === i, al = keep ? 1 : 1 - dimK * .78;
    g.save(); g.translate(x, y); g.rotate(((i * 7) % 5 - 2) * .004); g.font = `${ln.size || 46}px Tiro, serif`; g.textAlign = 'left'; const w = g.measureText(ln.text).width;
    if (keep && dimK > 0) { g.shadowColor = '#ffb030'; g.shadowBlur = 30 * dimK; }
    g.save(); g.beginPath(); g.rect(-6, -60, (w + 12) * EASE.io(u), 90); g.clip(); g.fillStyle = rgba(ln.col || '#1c2547', .92 * al); g.fillText(ln.text, 0, 0); g.fillStyle = rgba('#1c2547', .3 * al); g.fillText(ln.text, 1.2, 1); g.restore();
    if (u < 1) tip = [x + w * EASE.io(u), y + 4]; g.restore();
  });
  if (o.circleAt !== undefined && o.keep !== undefined) { const ln = lines[o.keep], u = clamp((t - o.circleAt) / 1.1), x = ln.x ?? (-W0 / 2 + 150), y = ln.y ?? (-H0 / 2 + 130 + o.keep * 66 - 16); g.save(); g.font = `${ln.size || 46}px Tiro, serif`; const w = g.measureText(ln.text).width; g.strokeStyle = '#d83a2a'; g.lineWidth = 5; g.lineCap = 'round'; g.shadowColor = '#ff8a40'; g.shadowBlur = 14; g.beginPath(); for (let k = 0; k <= 60 * u; k++) { const a = -2.3 + k / 60 * (TAU + .5); const px = x + w / 2 + Math.cos(a) * (w / 2 + 40) * (1 + k * .0006), py = y - 14 + Math.sin(a) * 48; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore(); }
  if (tip && o.pen !== false) { g.save(); g.translate(tip[0], tip[1]); g.rotate(.85); g.fillStyle = '#16161c'; g.fillRect(-7, -250, 14, 240); g.fillStyle = '#d8b44a'; g.fillRect(-7, -250, 14, 30); g.beginPath(); g.moveTo(-7, -10); g.lineTo(7, -10); g.lineTo(0, 12); g.fill(); g.restore(); }
  g.globalCompositeOperation = 'lighter'; PT.glow(g, 420, -300, 800, '#ffc880', .3); g.restore();
} });

/* ---------- inside the head: a whirlpool of messages and questions pulling everything in ---------- */
PT.vortex = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const cx = o.x ?? 960, cy = o.y ?? 540, N = 170, rg = g.createRadialGradient(cx, cy, 20, cx, cy, 1100); rg.addColorStop(0, '#05060f'); rg.addColorStop(.35, '#16143a'); rg.addColorStop(1, '#1c2a5a'); g.fillStyle = rg; g.fillRect(-100, -100, 2120, 1280);
  g.save(); g.translate(cx, cy); g.scale(1, .62); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) { const rr = 90 + k * 110 + ((t * 24) % 110), a = .2 - k * .02; g.strokeStyle = rgba('#7a8aff', Math.max(0, a)); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, rr, rr, t * .12 * (k % 2 ? 1 : -1), 0, TAU * .86); g.stroke(); }
  for (let i = 0; i < N; i++) { const p = ((t * .11 + i / N * 1.0 + i * .618) % 1), rad = 70 + 980 * Math.pow(1 - p, 1.7), ang = i * 2.4 + p * 8 + t * .2, x = Math.cos(ang) * rad, y = Math.sin(ang) * rad, al = Math.sin(p * Math.PI) * .9, sz = (6 + (i % 5) * 4) * (.4 + (1 - p));
    g.save(); g.translate(x, y); g.rotate(ang + 1.6); g.globalAlpha *= al; const c = i % 6 === 0 ? '#ff6a4a' : i % 4 === 0 ? '#ffd890' : '#9fc4ff'; g.fillStyle = rgba(c, .9);
    if (i % 9 === 0) { g.scale(1, 1 / .62); g.font = `${sz * 7}px Tiro, serif`; g.textAlign = 'center'; g.fillText('?', 0, 0); } else if (i % 7 === 0) { PTrr(g, -sz * 1.6, -sz, sz * 3.2, sz * 2, 4); g.fill(); g.strokeStyle = 'rgba(10,20,60,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-sz * 1.6, -sz); g.lineTo(0, sz * .2); g.lineTo(sz * 1.6, -sz); g.stroke(); } else { g.beginPath(); g.arc(0, 0, sz, 0, TAU); g.fill(); } g.restore(); }
  g.restore(); const dg = g.createRadialGradient(cx, cy, 0, cx, cy, 150); dg.addColorStop(0, 'rgba(0,0,6,1)'); dg.addColorStop(1, 'rgba(0,0,6,0)'); g.fillStyle = dg; g.fillRect(cx - 160, cy - 160, 320, 320);
} });

/* ---------- unfinished tasks sucking the lamp's oil: small windows tapped into the flame ---------- */
PT.drain = (o = {}) => { const r = rng(o.seed || 5), L = ['जवाब देना', 'बिल', 'कोर्स', 'प्लान', 'ईमेल', 'जिम', 'फ़ाइल', 'आइडिया', 'फोन', 'रिपोर्ट', 'सीखना', 'टैब', 'लिस्ट', 'मैसेज'], P = L.map((s, i) => ({ s, a: i / L.length * TAU + r() * .4, d: 300 + (i % 3) * 140 + r() * 60, ph: r() * 6, at: .3 + i * .22 }));
  return { d: o.d ?? .6, draw(g, t) {
    const cx = o.x ?? 960, cy = o.y ?? 560; g.save(); P.forEach((p, i) => { const u = clamp((t - p.at) / .7); if (u <= 0) return; const x = cx + Math.cos(p.a + Math.sin(t * .3 + p.ph) * .06) * p.d * 1.5, y = cy + Math.sin(p.a + Math.sin(t * .3 + p.ph) * .06) * p.d * .85 - 20; g.save(); g.globalAlpha *= u;
      g.strokeStyle = 'rgba(255,200,120,.3)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo((cx + x) / 2, (cy + y) / 2 - 40, x, y); g.stroke(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 2; k++) { const v = ((t * .5 + i * .2 + k * .5) % 1), qx = (1 - v) * (1 - v) * cx + 2 * (1 - v) * v * ((cx + x) / 2) + v * v * x, qy = (1 - v) * (1 - v) * cy + 2 * (1 - v) * v * ((cy + y) / 2 - 40) + v * v * y; PT.glow(g, qx, qy, 20, '#ffcf7a', .8 * (1 - v)); } g.globalCompositeOperation = 'source-over';
      g.translate(x, y); g.rotate(Math.sin(t * .5 + i) * .05); PTrr(g, -86, -50, 172, 100, 12); g.fillStyle = 'rgba(40,52,100,.78)'; g.fill(); g.strokeStyle = 'rgba(150,180,255,.6)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(150,180,255,.35)'; g.fillRect(-86, -50, 172, 20); [-70, -58, -46].forEach((xx, k) => { g.fillStyle = ['#ee6a5a', '#eebb4a', '#5ac08a'][k]; g.beginPath(); g.arc(xx, -40, 4.5, 0, TAU); g.fill(); }); TXT(g, p.s, 0, 18, 32, '#dfe8ff', { glow: 0 }); g.restore(); }); g.restore();
  } }; };

/* ---------- wifi and bell icons going silent ---------- */
PT.muteIcons = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const dim = (t0) => clamp((t - t0) / 1.0);
  g.save(); g.lineCap = 'round'; const icon = (cx, cy, kind, t0) => {
    const k = EASE.io(dim(t0)), a = 1 - k * .75; g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 380 * a, kind === 'wifi' ? '#7fd0ff' : '#ffc870', .5 * a); g.globalCompositeOperation = 'source-over';
    g.strokeStyle = rgba(kind === 'wifi' ? '#cfeaff' : '#ffe2a8', .5 + .5 * a); g.fillStyle = g.strokeStyle; g.lineWidth = 22;
    if (kind === 'wifi') { [[250, 0], [170, 1], [90, 2]].forEach(([r, i]) => { const out = clamp(k * 3 - (2 - i) * .5); g.globalAlpha = 1 - out * .85; g.beginPath(); g.arc(0, 120, r, -Math.PI * .8, -Math.PI * .2); g.stroke(); }); g.globalAlpha = 1; g.beginPath(); g.arc(0, 120, 20, 0, TAU); g.fill(); }
    else { const sw = Math.sin(t * 18) * .12 * (1 - k); g.rotate(sw); g.beginPath(); g.moveTo(-130, 120); g.quadraticCurveTo(-130, -120, 0, -150); g.quadraticCurveTo(130, -120, 130, 120); g.closePath(); g.fillStyle = rgba('#ffe2a8', .5 + .5 * a); g.fill(); g.beginPath(); g.arc(0, 150, 26, 0, TAU); g.fill(); if (k < .5) for (let i = 0; i < 2; i++) { g.strokeStyle = rgba('#ffe2a8', (.5 - k) * (1 - i * .4)); g.lineWidth = 8; g.beginPath(); g.arc(0, -10, 200 + i * 56 + (t * 60) % 50, -.6 - Math.PI / 2, .6 - Math.PI / 2); g.stroke(); } g.rotate(-sw); }
    const sl = clamp((t - t0 - .5) / .6); if (sl > 0) { g.strokeStyle = '#ee4a3a'; g.lineWidth = 26; g.shadowColor = '#ff6a40'; g.shadowBlur = 20; g.beginPath(); g.moveTo(-230, -200); g.lineTo(-230 + 460 * EASE.out(sl), -200 + 460 * EASE.out(sl)); g.stroke(); } g.restore(); };
  icon(o.x0 ?? 600, 540, 'wifi', o.t0 ?? .8); icon(o.x1 ?? 1320, 540, 'bell', (o.t0 ?? .8) + 1.8); g.restore(); } });

/* ---------- easel with a painting that is only half done ---------- */
PT.easel = (o) => ({ d: o.d ?? .55, draw(g, t) {
  const s = o.s ?? 1, prog = keyed(o.prog, t, 1), cw = 340, ch = 440, kind = o.kind || 0; g.save(); g.translate(o.x, o.y); g.scale(s, s);
  g.strokeStyle = '#5a3a24'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(-150, 0); g.lineTo(-60, -620); g.moveTo(150, 0); g.lineTo(60, -620); g.moveTo(0, -60); g.lineTo(0, -560); g.stroke(); pfFillRect(g, -190, -260, 380, 22, '#6a4a2c');
  g.save(); g.translate(0, -420); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-cw / 2 + 12, -ch / 2 + 12, cw, ch); g.fillStyle = '#f0e6cc'; g.fillRect(-cw / 2, -ch / 2, cw, ch);
  const art = (painted) => { g.save(); g.beginPath(); g.rect(-cw / 2, -ch / 2, cw, ch); g.clip(); const P = painted;
    const c = (col, sk) => P ? col : sk; PT.vgrad(g, -cw / 2, -ch / 2, cw, ch * .62, P ? (kind === 1 ? [[0, '#1c2a5a'], [1, '#6a8ad0']] : kind === 2 ? [[0, '#e8a050'], [1, '#f8e0a0']] : [[0, '#3a4a8a'], [1, '#f09a60']]) : [[0, '#f0e6cc'], [1, '#f0e6cc']]);
    g.fillStyle = c(kind === 1 ? '#1a2a3a' : '#3a2a4a', '#cfc4a8'); g.beginPath(); g.moveTo(-cw / 2, ch * .1); g.quadraticCurveTo(-60, -ch * .05, 40, ch * .12); g.quadraticCurveTo(120, ch * .02, cw / 2, ch * .14); g.lineTo(cw / 2, ch / 2); g.lineTo(-cw / 2, ch / 2); g.fill();
    g.fillStyle = c('#2a4a3a', '#d8cdb0'); g.fillRect(-cw / 2, ch * .26, cw, ch * .3);
    if (P) { g.fillStyle = kind === 1 ? '#eef2ff' : '#ffe0a0'; g.beginPath(); g.arc(70, -ch * .12, 34, 0, TAU); g.fill(); PT.glow(g, 70, -ch * .12, 90, '#ffd890', .5); } else { g.strokeStyle = 'rgba(90,80,60,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(70, -ch * .12, 34, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-cw / 2, ch * .1); g.quadraticCurveTo(-60, -ch * .05, 40, ch * .12); g.quadraticCurveTo(120, ch * .02, cw / 2, ch * .14); g.stroke(); }
    g.restore(); };
  art(false); g.save(); g.beginPath(); g.rect(-cw / 2, -ch / 2, cw * prog, ch); g.clip(); art(true); g.restore();
  if (prog > .02 && prog < .98) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-cw / 2 + cw * prog - 4, -ch / 2, 8, ch); }
  g.strokeStyle = '#3a2a1c'; g.lineWidth = 6; g.strokeRect(-cw / 2, -ch / 2, cw, ch); g.restore(); g.restore(); } });
/* clip any layer to an x range */
PT.clipX = (layer, x0, x1) => Object.assign({}, layer, { draw(g, t, c) { g.save(); g.beginPath(); g.rect(x0, -400, x1 - x0, 2000); g.clip(); layer.draw(g, t, c); g.restore(); } });
/* a wall between two rooms (cross-section) with an open doorway at floor level */
PT.wall = (o) => ({ d: o.d ?? .52, draw(g, t) { const x = o.x, w = o.w ?? 56, top = o.top ?? 250; const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#1a1614'); gr.addColorStop(.5, '#3a302a'); gr.addColorStop(1, '#14100e'); g.fillStyle = gr; g.fillRect(x, -200, w, top + 200); g.fillStyle = 'rgba(255,220,160,.25)'; g.fillRect(x, top - 6, w, 6); } });
/* a ring that fills over `dur` seconds (the 45-minute block) */
PT.timerArc = (o) => ({ d: o.d ?? .9, draw(g, t) { const u = clamp((t - o.t0) / o.dur), al = clamp((t - o.t0) * 2); if (al <= 0) return; g.save(); g.globalAlpha *= al; g.translate(o.x, o.y); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,230,180,.18)'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, o.r, 0, TAU); g.stroke(); for (let i = 0; i < 45; i++) { const a = i / 45 * TAU - Math.PI / 2; g.strokeStyle = 'rgba(255,230,180,.35)'; g.lineWidth = i % 5 ? 2 : 4; g.beginPath(); g.moveTo(Math.cos(a) * (o.r + 16), Math.sin(a) * (o.r + 16)); g.lineTo(Math.cos(a) * (o.r + (i % 5 ? 24 : 32)), Math.sin(a) * (o.r + (i % 5 ? 24 : 32))); g.stroke(); }
  g.shadowColor = '#ffb860'; g.shadowBlur = 24; g.strokeStyle = '#ffd890'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, o.r, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); g.shadowBlur = 0; TXT(g, NUMD(45), 0, 4, o.r * .62, '#ffe8b8', { glow: 14 }); TXT(g, 'मिनट', 0, o.r * .5, o.r * .26, '#f0dcb0', { glow: 6 }); g.restore(); } });

/* ---------- puppet strings from a giant glowing phone (you are in the phone's hand) ---------- */
PT.puppet = (o) => ({ d: o.d ?? .7, draw(g, t) {
  const hx = o.hand[0], hy = o.hand[1], al = o.fade ? clamp((t - o.fade[0]) / (o.fade[1] - o.fade[0])) : 1; g.save(); g.globalAlpha *= al;
  g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, hx, hy - 160, 900, '#8fd0ff', .45); g.restore();
  g.save(); g.translate(hx, hy - 380); PTrr(g, -300, -420, 600, 840, 60); g.fillStyle = '#0c1018'; g.fill(); const sg = g.createLinearGradient(0, -400, 0, 400); sg.addColorStop(0, '#eaf6ff'); sg.addColorStop(1, '#7ab4e8'); g.fillStyle = sg; PTrr(g, -270, -390, 540, 780, 40); g.fill(); g.fillStyle = 'rgba(30,70,120,.3)'; for (let i = 0; i < 6; i++) g.fillRect(-220, -330 + i * 120 + Math.sin(t + i) * 4, 440, 36); g.restore();
  g.fillStyle = '#080b14'; [[-260, 0, -.5], [-120, -40, -.2], [30, -50, .05], [180, -30, .3], [300, 40, .7]].forEach(([dx, dy, a]) => { g.save(); g.translate(hx + dx, hy + dy - 40); g.rotate(a); PTrr(g, -50, -330, 100, 520, 50); g.fill(); g.restore(); }); g.fillStyle = '#080b14'; g.beginPath(); g.ellipse(hx, hy + 140, 380, 210, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(210,235,255,.7)'; g.lineWidth = 2.4; o.pts.forEach(([px, py], i) => { const sw = Math.sin(t * 1.3 + i) * 4; g.beginPath(); g.moveTo(hx + (i - o.pts.length / 2) * 22, hy + 80); g.quadraticCurveTo((hx + px) / 2 + sw, (hy + py) / 2, px, py); g.stroke(); g.fillStyle = 'rgba(210,235,255,.9)'; g.beginPath(); g.arc(px, py, 5, 0, TAU); g.fill(); }); g.restore(); } });

/* ---------- days of the week, one without any screen ---------- */
PT.dayGrid = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const cols = 7, rows = 2, cw = 230, ch = 190, x0 = 960 - cols * cw / 2, y0 = 540 - rows * ch / 2 - 10, pick = o.pick ?? [10]; g.save();
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const idx = j * cols + i, x = x0 + i * cw + cw / 2, y = y0 + j * ch + ch / 2, u = clamp((t - .15 * idx * .25) * 3), sun = pick.includes(idx), sk = sun ? clamp((t - (o.sunAt ?? 3)) / 1.2) : 0;
    g.save(); g.translate(x, y); g.scale(.85 + .15 * EASE.back(u), .85 + .15 * EASE.back(u)); g.globalAlpha *= clamp(u * 2); PTrr(g, -cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24, 18); g.fillStyle = '#10162e'; g.fill(); g.strokeStyle = 'rgba(160,180,255,.3)'; g.lineWidth = 2.4; g.stroke();
    g.save(); PTrr(g, -cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24, 18); g.clip(); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 140 * (1 - sk), '#8fd0ff', .5 * (1 - sk)); g.globalCompositeOperation = 'source-over';
    g.fillStyle = rgba('#cfe6ff', .85 * (1 - sk)); PTrr(g, -36, -50, 72, 100, 10); g.fill(); g.fillStyle = 'rgba(30,70,120,.4)'; g.fillRect(-26, -34, 52, 8); g.fillRect(-26, -16, 40, 6);
    if (sk > 0) { g.globalAlpha *= sk; PT.vgrad(g, -cw / 2, -ch / 2, cw, ch, [[0, '#f09a60'], [1, '#ffe0a0']]); PT.glow(g, 20, -30, 110, '#fff0c0', .8); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(20, -30, 26, 0, TAU); g.fill(); g.fillStyle = '#2a4a3a'; g.beginPath(); g.moveTo(-cw / 2, 60); g.quadraticCurveTo(-30, 0, 40, 40); g.quadraticCurveTo(80, 20, cw / 2, 50); g.lineTo(cw / 2, ch / 2); g.lineTo(-cw / 2, ch / 2); g.fill(); }
    g.restore(); g.restore(); }
  g.restore(); } });
/* a 24 hour ring painted as a sky (night, dawn, noon, dusk) with a small cosy slice for screens */
PT.dayRing = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  const cx = o.x ?? 960, cy = o.y ?? 540, R = o.r ?? 330, u = clamp(t / 1.6); g.save(); g.translate(cx, cy);
  const cg = g.createConicGradient(-Math.PI / 2, 0, 0); [[0, '#0e1230'], [.22, '#1c2250'], [.30, '#e88a5a'], [.4, '#f8d890'], [.55, '#9ad0f0'], [.7, '#f8e0a0'], [.78, '#e86a4a'], [.86, '#3a2a5a'], [1, '#0e1230']].forEach(([p, c]) => cg.addColorStop(p, c));
  g.globalAlpha *= clamp(u * 2); g.strokeStyle = cg; g.lineWidth = 90; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * EASE.io(u)); g.stroke();
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU - Math.PI / 2; g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = i % 6 ? 2 : 4; g.beginPath(); g.moveTo(Math.cos(a) * (R + 56), Math.sin(a) * (R + 56)); g.lineTo(Math.cos(a) * (R + (i % 6 ? 68 : 80)), Math.sin(a) * (R + (i % 6 ? 68 : 80))); g.stroke(); }
  const sa = clamp((t - (o.slice ?? 2.2)) / 1), a0 = .79 * TAU - Math.PI / 2, a1 = .86 * TAU - Math.PI / 2;
  if (sa > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#9fd8ff', .85 * sa); g.shadowColor = '#7fd0ff'; g.shadowBlur = 26; g.lineWidth = 98; g.beginPath(); g.arc(0, 0, R, a0, a0 + (a1 - a0) * sa); g.stroke(); g.restore(); const am = (a0 + a1) / 2; g.fillStyle = rgba('#e8f6ff', sa); g.save(); g.translate(Math.cos(am) * (R + 150), Math.sin(am) * (R + 150)); PTrr(g, -22, -36, 44, 72, 8); g.fill(); g.restore(); }
  const mk = (o.sun ?? .4) + Math.max(0, t - 3) * .01, ma = mk * TAU - Math.PI / 2; g.fillStyle = '#fff4d0'; g.shadowColor = '#ffd890'; g.shadowBlur = 24; g.beginPath(); g.arc(Math.cos(ma) * R, Math.sin(ma) * R, 22, 0, TAU); g.fill(); g.restore(); } });

/* ---------- a jar of muddy water that settles clear ---------- */
PT.jar = (o = {}) => { const r = rng(o.seed || 8), P = Array.from({ length: 420 }, () => ({ x: (r() - .5) * 2, y: r(), v: r(), ph: r() * 6, s: 1.5 + r() * 3.4, w: r() * .5 })); return { d: o.d ?? .5, draw(g, t) {
  const cx = o.x ?? 960, cy = o.y ?? 640, W0 = 360, H0 = 560, k = clamp((t - (o.t0 ?? 1)) / (o.dur ?? 6)), turb = 1 - EASE.io(k), mix = o.mix ?? 1; g.save(); g.translate(cx, cy);
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(0, H0 / 2 + 14, W0 / 2 + 70, 30, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.roundRect(-W0 / 2, -H0 / 2, W0, H0, 44); g.clip(); const wg = g.createLinearGradient(0, -H0 / 2, 0, H0 / 2); wg.addColorStop(0, rgba(mixc('#e8f2f4', '#8a7258', turb * .8), .5)); wg.addColorStop(1, rgba(mixc('#cfe4e8', '#5a4636', turb * .85), .75)); g.fillStyle = wg; g.fillRect(-W0 / 2, -H0 / 2 + 60, W0, H0);
  P.forEach((p, i) => { const settle = EASE.io(clamp(k * 1.25 - p.w * .4)), top = -H0 / 2 + 80 + p.y * (H0 - 120), y = lerp(top + Math.sin(t * 1.3 * (p.v + .5) + p.ph) * 40 * turb, H0 / 2 - 14 - p.v * 22, settle), x = p.x * (W0 / 2 - 24) * (1 - settle * .1) + Math.sin(t * 1.1 + p.ph) * 22 * turb; g.fillStyle = rgba(['#7a6246', '#5a4630', '#9a8060'][i % 3], .62); g.beginPath(); g.arc(x, y, p.s, 0, TAU); g.fill(); });
  g.restore(); g.strokeStyle = 'rgba(210,235,245,.7)'; g.lineWidth = 7; g.beginPath(); g.roundRect(-W0 / 2, -H0 / 2, W0, H0, 44); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 12; g.beginPath(); g.moveTo(-W0 / 2 + 36, -H0 / 2 + 80); g.lineTo(-W0 / 2 + 36, H0 / 2 - 90); g.stroke(); pfFillRect(g, -W0 / 2 + 30, -H0 / 2 - 34, W0 - 60, 34, '#8a6a3a');
  g.globalCompositeOperation = 'lighter'; PT.glow(g, 130, -60, 500, '#ffe0a0', .15 + .2 * k); g.restore(); } }; };

/* ---------- hundreds of restless lights, and one that stays ---------- */
PT.driftLights = (o = {}) => { const n = o.n || 150, r = rng(o.seed || 31), P = Array.from({ length: n }, () => ({ x: r() * 2200 - 140, y: 420 + r() * 520, sp: .4 + r() * 1.6, f: .2 + r() * .9, ph: r() * 20, s: .25 + r() * .3, ca: r() })); return { d: o.d ?? .55, draw(g, t) {
  const calm = o.calm ? clamp((t - o.calm[0]) / (o.calm[1] - o.calm[0])) : 0; g.save(); g.globalCompositeOperation = 'lighter';
  P.forEach((p, i) => { const wx = p.x + Math.sin(t * p.f * (1 - calm * .7) + p.ph) * 260 * (1 - calm * .5) + Math.sin(t * p.f * 2.3 + p.ph) * 50, wy = p.y + Math.cos(t * p.f * .8 * (1 - calm * .7) + p.ph * 1.3) * 130 * (1 - calm * .4), x = lerp(wx, o.cx + (p.x - 960) * .3, calm * (o.pull ?? 0)), a = .45 + .4 * Math.sin(t * p.f * 2 + p.ph), hue = p.ca < .3 ? '#ffb86a' : p.ca < .6 ? '#ffd890' : '#ffe6b0'; PT.glow(g, x, wy, 36 * p.s * 2.4, hue, a * .6 * (1 - calm * .35)); g.fillStyle = rgba('#fff0c8', a); g.beginPath(); g.arc(x, wy, 2.6 * p.s * 2, 0, TAU); g.fill(); });
  g.restore(); } }; };
/* moon with phases (a quick cycle shows months passing) */
PT.moon = (o) => ({ d: o.d ?? .05, draw(g, t) { const p = ((keyed(o.phase, t, 0) % 1) + 1) % 1, R = o.r ?? 70, x = keyed(o.x, t, 1400), y = keyed(o.y, t, 240); g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, R * 4.5, '#cfe0ff', .35 * (1 - Math.abs(p - .5) * 1.2)); g.globalCompositeOperation = 'source-over'; g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.fillStyle = '#f2f4ff'; g.fillRect(-R, -R, R * 2, R * 2); const sh = p < .5 ? -2 * R * (p * 2) : 2 * R * ((1 - p) * 2); g.fillStyle = o.sky || '#0a1030'; g.beginPath(); g.arc(sh, 0, R * 1.02, 0, TAU); g.fill(); g.restore(); g.strokeStyle = 'rgba(200,220,255,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.restore(); } });
/* city skyline silhouette (cached) with lit windows */
PT.skyline = (key, o = {}) => PT.bg(key, (g) => { const r = rng(o.seed || 2), y0 = o.y ?? 860; let x = -80; while (x < 2000) { const w = 70 + r() * 140, h = 120 + r() * (o.h ?? 340); g.fillStyle = shade(o.col || '#0c1024', (r() - .5) * .1); g.fillRect(x, y0 - h, w, h + 400); for (let wy = y0 - h + 22; wy < y0 - 10; wy += 30) for (let wx = x + 12; wx < x + w - 14; wx += 24) if (r() < (o.lit ?? .22)) { g.fillStyle = rgba(r() < .7 ? '#ffd48a' : '#9fd8ff', .55 + r() * .4); g.fillRect(wx, wy, 11, 15); } x += w + r() * 14; } if (o.glow) { PT.glow(g, 960, y0, 1100, o.glow, .22, .35); } }, { d: o.d ?? .1 });
/* storm over one half of the picture (the distracted mind) */
PT.storm = (o) => ({ d: o.d ?? .3, draw(g, t) { const x0 = o.x0, x1 = o.x1; g.save(); g.beginPath(); g.rect(x0, -100, x1 - x0, 1300); g.clip(); PT.vgrad(g, x0, -100, x1 - x0, 1300, [[0, '#0a0c1a'], [.5, '#262c52'], [1, '#141830']]);
  const r = rng(3); for (let i = 0; i < 14; i++) { const cx = x0 + r() * (x1 - x0), cy = 120 + r() * 460 + Math.sin(t * .3 + i) * 12; PT.glow(g, cx, cy, 220 + r() * 160, '#3a4478', .4, .6); }
  const fl = Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 5.3) * Math.sin(t * .7 + 1)) ; if (fl > .5) { g.fillStyle = `rgba(190,210,255,${(fl - .5) * .5})`; g.fillRect(x0, 0, x1 - x0, 1080); g.strokeStyle = 'rgba(235,240,255,.9)'; g.lineWidth = 5; g.beginPath(); let bx = x0 + (x1 - x0) * (.3 + .4 * ((Math.floor(t * 2.1) * .37) % 1)), by = 0; g.moveTo(bx, by); for (let k = 0; k < 8; k++) { bx += (r() - .5) * 90; by += 90; g.lineTo(bx, by); } g.stroke(); }
  g.strokeStyle = 'rgba(170,190,240,.3)'; g.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = x0 + ((i * 97.3 + t * 160) % (x1 - x0)), y = ((i * 173 + t * 1100) % 1200) - 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 18, y + 60); g.stroke(); } g.restore(); } });
/* the angry argument still spinning in a distracted head: dark cloud with jagged shouting shapes */
PT.thoughtStorm = (o) => ({ d: o.d ?? .8, draw(g, t) { const al = o.fade ? clamp((t - o.fade[0]) / (o.fade[1] - o.fade[0])) : 1; if (al <= 0) return; g.save(); g.globalAlpha *= al; g.translate(o.x, o.y); g.scale(o.s ?? 1, o.s ?? 1); const r = rng(5);
  for (let i = 0; i < 9; i++) PT.glow(g, (r() - .5) * 380, (r() - .5) * 140, 150 + r() * 70, '#1a1e3c', .9, .8); [[-260, 190, 22], [-210, 250, 13], [-190, 300, 8]].forEach(([x, y, rr]) => { g.fillStyle = '#1a1e3c'; g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); });
  [[-130, -20, 1], [70, 10, -1], [10, -70, 1]].forEach(([x, y, sd], i) => { const f = .6 + .4 * Math.sin(t * 9 + i * 2); g.save(); g.translate(x, y); g.rotate(sd * .12 * Math.sin(t * 3 + i)); g.fillStyle = rgba(i === 1 ? '#4a8aff' : '#ff5a3a', .85 * f); g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, rr = k % 2 ? 40 : 76; g.lineTo(Math.cos(a) * rr * 1.25, Math.sin(a) * rr * .8); } g.closePath(); g.fill(); g.restore(); });
  g.restore(); } });
/* golden specks flying from the book into a calm, focused head */
PT.absorb = (o) => { const n = o.n || 40, r = rng(o.seed || 6), P = Array.from({ length: n }, () => ({ ph: r(), off: (r() - .5) * 90, s: 1.5 + r() * 2.6 })); return { d: o.d ?? .8, draw(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; P.forEach((p, i) => { const u = (t * .3 + p.ph) % 1, e = EASE.io(u), x = lerp(o.from[0], o.to[0], e) + p.off * Math.sin(u * Math.PI), y = lerp(o.from[1], o.to[1], e) - Math.sin(u * Math.PI) * 140 + p.off * .3; PT.glow(g, x, y, 11 * p.s, '#ffd890', .45 * Math.sin(u * Math.PI)); g.fillStyle = rgba('#fff4d0', .9 * Math.sin(u * Math.PI)); g.beginPath(); g.arc(x, y, p.s * .8, 0, TAU); g.fill(); }); g.restore(); } }; };
/* horizontal speed lines (people rushing) */
PT.streaks = (o = {}) => ({ d: o.d ?? .7, draw(g, t) { const r = rng(2); g.save(); g.lineCap = 'round'; for (let i = 0; i < (o.n || 40); i++) { const y = 200 + r() * 700, sp = 900 + r() * 1400, L = 120 + r() * 360, x = ((r() * 3000 + t * sp * (o.dir || 1)) % 3000 + 3000) % 3000 - 500; g.strokeStyle = rgba(o.col || '#d8d0c0', .06 + r() * .12); g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * (o.dir || 1), y); g.stroke(); } g.restore(); } });
/* a cinema: huge screen, rows of dark heads, a projector beam with dust */
PT.cinema = (o = {}) => PT.bg('cinema' + (o.k || ''), (g) => {
  PT.vgrad(g, -PM, -PM, 2100, 1260, [[0, '#08060c'], [1, '#1a1018']]); const sx = 560, sy = 150, sw = 800, sh = 440;
  PT.glow(g, 960, 380, 900, '#ffd8a0', .35, .6); g.fillStyle = '#f4ead0'; g.fillRect(sx, sy, sw, sh);
  PT.vgrad(g, sx, sy, sw, sh * .62, [[0, '#2a3a7a'], [.7, '#f0905a'], [1, '#ffd890']]); g.fillStyle = '#ffe8a8'; g.beginPath(); g.arc(1010, 430, 58, 0, TAU); g.fill(); PT.glow(g, 1010, 430, 220, '#ffc870', .7);
  PT.vgrad(g, sx, sy + sh * .62, sw, sh * .38, [[0, '#2a4a6a'], [1, '#0e1e34']]); g.strokeStyle = 'rgba(255,230,170,.35)'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(sx + 40 + i * 70, sy + sh * .66 + (i % 3) * 20); g.lineTo(sx + 110 + i * 70, sy + sh * .66 + (i % 3) * 20); g.stroke(); }
  g.fillStyle = '#05060e'; g.beginPath(); g.moveTo(780, 560); g.lineTo(840, 510); g.lineTo(860, 560); g.fill(); g.fillStyle = '#05050a'; g.fillRect(sx - 40, sy - 30, sw + 80, 30); g.fillRect(sx - 40, sy + sh, sw + 80, 20);
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-PM, 620, 2100, 500);
}, { d: o.d ?? 0 });
PT.projBeam = (o = {}) => ({ d: o.d ?? .4, draw(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(960, 1100, 960, 380); gr.addColorStop(0, 'rgba(255,232,180,.0)'); gr.addColorStop(1, 'rgba(255,232,180,.2)'); g.fillStyle = gr; g.beginPath(); g.moveTo(940, 1100); g.lineTo(980, 1100); g.lineTo(1360, 150 + 440); g.lineTo(560, 150 + 440); g.closePath(); g.fill(); const r = rng(9); for (let i = 0; i < 60; i++) { const u = ((r() + t * .02 * (.5 + r())) % 1), y = lerp(1000, 400, u), spread = lerp(20, 380, u), x = 960 + (r() - .5) * spread * 2 + Math.sin(t * .6 + i) * 8; g.fillStyle = rgba('#fff0c8', .35 * (1 - u * .5)); g.beginPath(); g.arc(x, y, 1.6 + r() * 2, 0, TAU); g.fill(); } g.restore(); } });
/* rows of dark heads from behind (an audience), cast over the picture */
PT.heads = (o = {}) => ({ d: o.d ?? .75, draw(g, t) { const r = rng(o.seed || 4); g.save(); for (let row = 0; row < (o.rows || 2); row++) { const y = (o.y ?? 1010) + row * 120, s = 1 + row * .35; for (let x = -40 + (row % 2) * 70; x < 2000; x += 170 * s) { if (r() < .12) continue; const hx = x + (r() - .5) * 30, lean = Math.sin(t * .4 + x) * 2; g.fillStyle = shade('#0a0810', row * .02); g.beginPath(); g.ellipse(hx + lean, y - 70 * s, 44 * s, 52 * s, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(hx - 90 * s, y + 80); g.quadraticCurveTo(hx - 70 * s, y - 20 * s, hx + lean, y - 20 * s); g.quadraticCurveTo(hx + 70 * s, y - 20 * s, hx + 90 * s, y + 80); g.fill(); g.strokeStyle = 'rgba(255,220,160,.38)'; g.lineWidth = 4; g.beginPath(); g.arc(hx + lean, y - 70 * s, 46 * s, -2.6, -1.0); g.stroke(); } } g.restore(); } });

/* ---------- small extras ---------- */
/* a single flame whose size can be keyframed: s:[[t,v],..] */
PT.flame = (o) => ({ d: o.d ?? .7, draw(g, t) { const s = keyed(o.s, t, 1); if (s > .02) PT.flameShape(g, keyed(o.x, t, 0), keyed(o.y, t, 0), s, t, o.seed || 0, { glow: o.glow ?? 1, a: o.a ?? 1 }); } });
/* a row of candles lit one after another (the four habits) */
PT.candles = (o) => ({ d: o.d ?? .85, draw(g, t) { o.xs.forEach((x, i) => { const at = (o.t0 ?? 1) + i * (o.gap ?? .8), u = clamp((t - at) / .6); g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, o.y + 4, 40, 8, 0, 0, TAU); g.fill(); pfFillRect(g, x - 17, o.y - 96, 34, 96, '#e8dcc0'); g.fillStyle = '#2a1c14'; g.fillRect(x - 1.5, o.y - 106, 3, 12); g.restore(); if (u > 0) { PT.flameShape(g, x, o.y - 104, .9 * EASE.back(u), t, i * 2, { glow: 1.4, a: u }); } }); } });
/* a glowing shiny thing: orb with rotating star glints */
PT.shiny = (o) => ({ d: o.d ?? .8, draw(g, t) { const x = keyed(o.x, t, 0) + Math.sin(t * 1.3) * 8, y = keyed(o.y, t, 0) + Math.cos(t * 1.1) * 10, s = o.s ?? 1, u = o.at !== undefined ? EASE.back(clamp((t - o.at) / .8)) : 1; if (u <= 0) return; g.save(); g.translate(x, y); g.scale(s * u, s * u); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 330, o.col || '#ffd070', .65); g.globalCompositeOperation = 'source-over';
  const rg = g.createRadialGradient(-12, -14, 4, 0, 0, 60); rg.addColorStop(0, '#fffbe8'); rg.addColorStop(.5, o.col || '#ffd070'); rg.addColorStop(1, shade(o.col || '#ffd070', -.4)); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { g.save(); g.rotate(t * .5 * (k ? -1 : 1) + k * .8); g.fillStyle = rgba('#fff4cc', .85); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 14 : 150 - k * 40; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); } g.restore(); } });
/* a bright floating card with a symbol (play, list, bolt): the "new reel / new plan / new shortcut" */
PT.brightIcon = (o) => ({ d: o.d ?? .8, draw(g, t) { const u = EASE.back(clamp((t - (o.at ?? 0)) / .7)); if (u <= 0) return; const x = o.x, y = o.y + Math.sin(t * 1.4 + o.x) * 12, s = (o.s ?? 1) * u; g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t + o.x) * .05); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 340, o.col, .6 + .12 * Math.sin(t * 5)); g.globalCompositeOperation = 'source-over';
  PTrr(g, -90, -90, 180, 180, 38); const gr = g.createLinearGradient(0, -90, 0, 90); gr.addColorStop(0, shade(o.col, .35)); gr.addColorStop(1, shade(o.col, -.1)); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 12; g.lineCap = 'round';
  if (o.kind === 'play') { g.beginPath(); g.moveTo(-26, -42); g.lineTo(46, 0); g.lineTo(-26, 42); g.closePath(); g.fill(); } else if (o.kind === 'list') { [-38, 0, 38].forEach((yy, i) => { g.beginPath(); g.arc(-44, yy, 7, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-24, yy); g.lineTo(48, yy); g.stroke(); }); } else { g.beginPath(); g.moveTo(16, -58); g.lineTo(-30, 8); g.lineTo(0, 8); g.lineTo(-16, 58); g.lineTo(34, -12); g.lineTo(4, -12); g.closePath(); g.fill(); } g.restore(); } });
/* ripples spreading out of a point (a phone buzzing) */
PT.ripple = (o) => ({ d: o.d ?? .85, draw(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < (o.n || 3); k++) { const u = ((t - o.t0 - k * .28) % (o.per || 1.6)) / (o.per || 1.6); if (t - o.t0 - k * .28 < 0 || u < 0) continue; g.strokeStyle = rgba(o.col || '#9fd8ff', .7 * (1 - u)); g.lineWidth = 6 * (1 - u) + 1; g.beginPath(); g.ellipse(o.x, o.y, 40 + u * (o.r || 420), (40 + u * (o.r || 420)) * (o.sq || 1), 0, 0, TAU); g.stroke(); } g.restore(); } });
/* fence posts / tufts gliding past: a walking backdrop */
PT.posts = (o = {}) => ({ d: o.d ?? .5, draw(g, t) { const sp = o.speed ?? 240, gap = o.gap ?? 300, off = (t * sp) % gap; g.save(); for (let x = -gap * 2 - off; x < 2100; x += gap) { const k = Math.floor((x + off) / gap); const h = (o.h ?? 90) * (.85 + ((k * 7) % 5) * .06); g.fillStyle = o.col || '#10142a'; g.fillRect(x, o.y - h, 12 * (o.w ?? 1), h); if (o.tuft !== false) { g.beginPath(); g.moveTo(x + 150 - 20, o.y); g.quadraticCurveTo(x + 150, o.y - 50, x + 150 + 6, o.y - 64); g.quadraticCurveTo(x + 150 + 14, o.y - 40, x + 150 + 24, o.y); g.fill(); } } g.restore(); } });

/* a layer with its own opacity keyframes [[t,a],..] */
PT.alpha = (layer, keys) => Object.assign({}, layer, { draw(g, t, c) { const a = keyAt(keys, t, 1); if (a <= .004) return; g.save(); g.globalAlpha *= a; layer.draw(g, t, c); g.restore(); } });
/* a tangle of scribbled lines (a crowded mind). drain:{t0,dur,to:[x,y]} sends it into the notebook; calm:[t0,t1] makes it settle and fade */
PT.tangle = (o) => { const r = rng(o.seed || 13), N = o.n || 16, L = Array.from({ length: N }, () => ({ a: 1 + r() * 3, b: 1 + r() * 3, ph: r() * 6, sx: .5 + r() * .7, sy: .4 + r() * .6, c: ['#cfe0ff', '#ffd0b0', '#ffffff', '#ffb0b0'][Math.floor(r() * 4)], rot: r() * 3 })); return { d: o.d ?? .8, draw(g, t) {
  const dr = o.drain ? EASE.io(clamp((t - o.drain.t0) / o.drain.dur)) : 0, ca = o.calm ? clamp((t - o.calm[0]) / (o.calm[1] - o.calm[0])) : 0, R = (o.r ?? 150) * (1 - dr * .85) * (1 - ca * .3), cx = lerp(o.x, o.drain ? o.drain.to[0] : o.x, dr), cy = lerp(o.y, o.drain ? o.drain.to[1] : o.y, dr), al = (1 - dr * .9) * (1 - ca * .92) * (o.a ?? 1); if (al < .01) return;
  g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const sp = 1 - ca * .85;
  L.forEach((l, i) => { g.strokeStyle = rgba(l.c, .55 * al); g.lineWidth = 2.6; g.beginPath(); for (let k = 0; k <= 64; k++) { const u = k / 64 * TAU, x = Math.sin(l.a * u + t * l.sx * sp + l.ph) * R * 1.25 + Math.sin(u * 3 + t * .9 * sp) * R * .18, y = Math.cos(l.b * u + t * l.sy * sp) * R * .85; const c = Math.cos(l.rot), sn = Math.sin(l.rot); const xx = x * c - y * sn, yy = x * sn + y * c; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); });
  PT.glow(g, 0, 0, R * 1.6, '#8fa8ff', .22 * al); g.restore();
  if (o.drain && dr > 0 && dr < 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const u = ((t * .8 + i / 22) % 1), x = lerp(o.x, o.drain.to[0], EASE.io(u)), y = lerp(o.y, o.drain.to[1], EASE.io(u)) - Math.sin(u * Math.PI) * 90; PT.glow(g, x + Math.sin(i * 5) * 18, y, 14, '#cfe0ff', .8 * Math.sin(u * Math.PI)); } g.restore(); }
} }; };
/* strings of bulbs for an evening balcony */
PT.stringLights = (o) => ({ d: o.d ?? .6, draw(g, t) { g.save(); g.strokeStyle = '#120c08'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, x = lerp(o.x0, o.x1, u), y = lerp(o.y0, o.y1, u) + Math.sin(u * Math.PI) * (o.sag ?? 90); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.globalCompositeOperation = 'lighter'; for (let i = 1; i < (o.n || 14); i++) { const u = i / (o.n || 14), x = lerp(o.x0, o.x1, u), y = lerp(o.y0, o.y1, u) + Math.sin(u * Math.PI) * (o.sag ?? 90) + 14, f = .8 + .2 * Math.sin(t * 3 + i * 2); PT.glow(g, x, y, 70, '#ffd890', .55 * f); g.fillStyle = rgba('#fff0c0', .95); g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } g.restore(); } });
/* birds crossing the sky */
PT.birds = (o = {}) => ({ d: o.d ?? .3, draw(g, t) { const r = rng(5); g.save(); g.strokeStyle = o.col || '#2a2a40'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < (o.n || 9); i++) { const x = ((r() * 2400 + t * (50 + r() * 50)) % 2400) - 240, y = (o.y ?? 260) + r() * 180 + Math.sin(t * .8 + i) * 14, f = Math.sin(t * 7 + i * 2) * 9, s = .8 + r() * .7; g.beginPath(); g.moveTo(x - 22 * s, y - f); g.quadraticCurveTo(x - 10 * s, y - 8 * s, x, y); g.quadraticCurveTo(x + 10 * s, y - 8 * s, x + 22 * s, y - f); g.stroke(); } g.restore(); } });
