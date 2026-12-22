/* "वो जो तुम्हारे साथ रहता है" (Obsession). Long-form 16:9 on engine3, dark kinetic-typography style (owner request, Dec 2026).
   Look: near-black teal night, rim-lit faceless silhouettes, blurred city bokeh, glowing phone light, blood-red words.
   The spoken words appear on screen one by one (KT layer, synced to the same word clock as captions/tap-sync), so normal captions are off (nocap).
   Fast cuts (~3 s shots) plus in-shot motion: push-ins, shakes, glitch slices, quick montages.
   Arc: the unseen companion (hook) -> phone -> school marks -> the night calls -> who is he -> name reveal (Obsession) -> his secret ("नहीं") -> twist (one more video).
   Tone map: mystery -> scheme -> dread -> despair -> swarm/power -> reveal -> hope -> mystery. All art below is new for this video. */

const RED = '#e0262e', ICE = '#9fd8ff', WARM = '#ffb870', O_INK = '#030406';
const L = (d, draw, x) => Object.assign({ d, draw }, x || {});
const K = (v, t, d) => Array.isArray(v) && Array.isArray(v[0]) ? keyAt(v, t, d) : (v === undefined ? d : v);
const orr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const MK = (fam, sz) => fam === 'm' ? `600 ${sz}px Mukta` : `${sz}px Tiro`;
const TX = (g, s, x, y, sz, col, o = {}) => { g.save(); g.font = MK(o.f || 'm', sz); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.shadowColor = o.glowCol || col; g.shadowBlur = o.glow ?? 0; g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
const CACHE = {};
const cached = (key, fn) => { if (!CACHE[key]) { const c = document.createElement('canvas'); c.width = 2720; c.height = 1680; const gg = c.getContext('2d'); gg.translate(400, 300); fn(gg); CACHE[key] = c; } return CACHE[key]; };

/* ===================== backgrounds ===================== */
const grad = (c0, c1, d = 0) => L(d, g => { const gr = g.createLinearGradient(0, -300, 0, 1380); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(-400, -300, 2720, 1680); });
const glowAt = (x, y, r, col, a = .3, d = .1) => L(d, (g, t) => { const A = K(a, t, .3); if (A <= .005) return; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, A)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); });
const dust = (o = {}) => { const r = rng(o.seed || 7), n = o.n || 50, P = Array.from({ length: n }, () => [r() * 2200 - 140, r() * 1200 - 60, .5 + r(), r()]);
  return L(o.d ?? .8, (g, t) => { g.save(); g.globalCompositeOperation = 'lighter'; P.forEach(([x, y, s, q]) => { const yy = ((y - t * (o.vy ?? 18) * s) % 1200 + 1200) % 1200 - 60, xx = x + Math.sin(t * .6 + q * 9) * 20; g.fillStyle = rgba(o.col || '#cfe8ff', (o.a ?? .35) * (.4 + .6 * Math.abs(Math.sin(t * 1.3 + q * 7)))); g.beginPath(); g.arc(xx, yy, (o.size || 2.2) * s, 0, TAU); g.fill(); }); g.restore(); }); };
const black = () => [grad('#000', '#030405')];

/* night city: blurred windows + bokeh (cached, drawn once) */
const city = (o = {}) => {
  const seed = o.seed || 3, key = 'city' + seed + (o.warm ? 'w' : '');
  const bld = cached(key, g => { const r = rng(seed); let x = -300; while (x < 2300) { const w = 90 + r() * 200, h = 260 + r() * 620, y0 = 1060 - h; g.fillStyle = '#04090c'; g.fillRect(x, y0, w, h + 400);
      for (let wy = y0 + 22; wy < 1060; wy += 36) for (let wx = x + 12; wx < x + w - 16; wx += 30) { const v = r(); if (v < .3) { const warm = v < (o.warm ? .16 : .07); g.fillStyle = warm ? `rgba(255,206,140,${.35 + v * 1.6})` : `rgba(150,215,230,${.22 + v * 1.5})`; g.fillRect(wx, wy, 14, 19); } }
      x += w + 14 + r() * 50; } });
  const bok = cached(key + 'b', g => { const r = rng(seed + 9); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const x = r() * 2300 - 190, y = 100 + r() * 950, rad = 16 + r() * 60, c = r() < (o.warm ? .45 : .22) ? '#ffcf96' : '#8fdcea', a = .05 + r() * .12;
      const gr = g.createRadialGradient(x, y, rad * .3, x, y, rad); gr.addColorStop(0, rgba(c, a * 1.6)); gr.addColorStop(.85, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); } });
  return [grad(o.top || '#020608', o.bot || '#0a1c24'), L(.1, g => g.drawImage(bld, -400, -300), { blur: o.blur ?? 9 }), L(.18, (g, t) => { g.globalAlpha = .8 + .2 * Math.sin(t * .7); g.drawImage(bok, -400 + Math.sin(t * .2) * 20, -300); }, { blur: 5 })];
};
/* dark room with window-blind light stripes */
const room = (o = {}) => { const col = o.col || ICE;
  return [grad(o.c0 || '#05080b', o.c1 || '#0b141a'),
    L(.12, (g, t) => { const x = o.wx ?? 1350, y = 160, w = 520, h = 560; const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, rgba(col, .55 * K(o.lit, t, 1))); gr.addColorStop(1, rgba(col, .2 * K(o.lit, t, 1))); g.fillStyle = gr; g.fillRect(x, y, w, h);
      g.fillStyle = '#05070a'; for (let k = 0; k < 14; k++) g.fillRect(x, y + k * 40 + 20, w, 16); g.fillRect(x + w / 2 - 6, y, 12, h); g.strokeStyle = '#05070a'; g.lineWidth = 26; g.strokeRect(x, y, w, h); }),
    L(.5, (g, t) => { const a = .16 * K(o.lit, t, 1); if (a <= .01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.transform(1, 0, -.55, 1, 0, 0); for (let k = 0; k < 12; k++) { const y = 380 + k * 52; g.fillStyle = rgba(col, a * (1 - k / 14)); g.fillRect(-200 + (o.sx ?? 900), y, 1100, 20); } g.restore(); }, { blur: 6 }),
    dust({ col, a: .3, n: 40 })];
};
/* rain on glass, screen space */
const rain = (o = {}) => { const r = rng(o.seed || 5), S = Array.from({ length: 140 }, () => [r() * 2000, r() * 1200, .6 + r()]), D = Array.from({ length: 46 }, () => [r() * 1920, r() * 1080, 4 + r() * 12, r()]);
  return L(4, (g, t) => { g.save(); g.strokeStyle = 'rgba(170,200,230,.22)'; g.lineWidth = 1.6; S.forEach(([x, y, v]) => { const yy = (y + t * 1500 * v) % 1200 - 60, xx = x - yy * .12; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 6, yy + 46 * v); g.stroke(); });
    D.forEach(([x, y, rad, q]) => { const yy = y + ((t * 30 * q) % 200); g.fillStyle = 'rgba(200,225,255,.08)'; g.beginPath(); g.arc(x, yy, rad, 0, TAU); g.fill(); g.fillStyle = 'rgba(230,245,255,.25)'; g.beginPath(); g.arc(x - rad * .3, yy - rad * .3, rad * .25, 0, TAU); g.fill(); }); g.restore(); }, { screen: true }); };

/* ===================== the silhouette (you) and the shade (him) ===================== */
function bustShape(g, x, y, s, hx = 0, tilt = 0) {
  const X = x + hx * s, Y = y - 560 * s; g.beginPath();
  g.moveTo(x - 450 * s, y + 80 * s); g.bezierCurveTo(x - 440 * s, y - 160 * s, x - 330 * s, y - 250 * s, x - 150 * s, y - 285 * s); g.quadraticCurveTo(x, y - 300 * s, x + 150 * s, y - 285 * s); g.bezierCurveTo(x + 330 * s, y - 250 * s, x + 440 * s, y - 160 * s, x + 450 * s, y + 80 * s); g.closePath();
  g.moveTo(x - 82 * s, y - 250 * s); g.lineTo(X - 78 * s, Y + 120 * s); g.lineTo(X + 78 * s, Y + 120 * s); g.lineTo(x + 82 * s, y - 250 * s); g.closePath();
  g.moveTo(X + 150 * s, Y); g.ellipse(X, Y, 150 * s, 192 * s, tilt, 0, TAU);
  g.moveTo(X - 122 * s, Y + 15 * s); g.ellipse(X - 148 * s, Y + 15 * s, 26 * s, 48 * s, 0, 0, TAU);
  g.moveTo(X + 174 * s, Y + 15 * s); g.ellipse(X + 148 * s, Y + 15 * s, 26 * s, 48 * s, 0, 0, TAU);
  g.moveTo(X - 162 * s, Y - 50 * s); g.ellipse(X, Y - 62 * s, 162 * s, 156 * s, tilt, Math.PI, TAU);
}
/* o: x,y (bottom centre), s, hx (head turn, keyframes ok), rim colour + lx/ly light side, face {col,a}, wet, smoke (= the shade), a (alpha) */
function drawBust(g, t, o) {
  const s = K(o.s, t, 1), x = K(o.x, t, 960), y = K(o.y, t, 1080) + Math.sin(t * 1.5 + (o.ph || 0)) * 4 * s, hx = K(o.hx, t, 0), a = K(o.a, t, 1);
  if (a <= .01) return; g.save(); g.globalAlpha = a;
  const shape = () => bustShape(g, x, y, s, hx, o.tilt || 0), body = o.col || O_INK;
  if (o.smoke) { const r = rng(o.seed || 9); for (let i = 0; i < 30; i++) { const q = r(), px = x + (r() - .5) * 980 * s + Math.sin(t * .7 + q * 9) * 30 * s, py = y - 150 * s - r() * 760 * s - ((t * 50 * (.5 + q)) % 240) * s, rad = (90 + r() * 160) * s;
      const gr = g.createRadialGradient(px, py, 0, px, py, rad); gr.addColorStop(0, rgba(o.smokeCol || '#000000', .5)); gr.addColorStop(1, rgba(o.smokeCol || '#000000', 0)); g.fillStyle = gr; g.fillRect(px - rad, py - rad, rad * 2, rad * 2); } }
  shape(); g.fillStyle = body; g.fill();
  if (o.rim) { const lx = o.lx ?? -1, ly = o.ly ?? -.35, w = (o.rimW ?? 13) * s, ra = K(o.rimA, t, .95);
    g.save(); shape(); g.clip(); g.fillStyle = rgba(o.rim, ra); g.fillRect(x - 800 * s, y - 1000 * s, 1600 * s, 1300 * s);
    g.filter = `blur(${Math.max(1, 7 * s).toFixed(1)}px)`; g.translate(-lx * w, -ly * w); g.fillStyle = body; shape(); g.fill(); g.restore(); }
  if (o.face) { const X = x + hx * s, Y = y - 560 * s, fa = K(o.face.a, t, .5), fc = o.face.col || ICE;
    g.save(); shape(); g.clip(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(X + (o.face.dx || 0) * s, Y + 120 * s, 10 * s, X, Y + 60 * s, 260 * s); gr.addColorStop(0, rgba(fc, .55 * fa)); gr.addColorStop(.6, rgba(fc, .18 * fa)); gr.addColorStop(1, rgba(fc, 0)); g.fillStyle = gr; g.fillRect(X - 300 * s, Y - 300 * s, 600 * s, 600 * s); g.restore();
    g.save(); g.globalAlpha = a * fa; g.fillStyle = 'rgba(0,0,0,.75)'; g.filter = `blur(${10 * s}px)`; [-1, 1].forEach(sd => { g.beginPath(); g.ellipse(X + sd * 58 * s, Y + 8 * s, 40 * s, 22 * s, 0, 0, TAU); g.fill(); }); g.filter = 'none';
    g.strokeStyle = rgba(fc, .35); g.lineWidth = 5 * s; g.beginPath(); g.moveTo(X + 4 * s, Y + 20 * s); g.lineTo(X + 12 * s, Y + 96 * s); g.stroke(); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - 34 * s, Y + 128 * s, 68 * s, 7 * s);
    if (o.eyes) [-1, 1].forEach(sd => { g.fillStyle = rgba('#ffffff', .8); g.beginPath(); g.arc(X + sd * 58 * s + 6 * s, Y + 6 * s, 3.4 * s, 0, TAU); g.fill(); }); g.restore(); }
  if (o.wet) { const X = x + hx * s, Y = y - 560 * s, r = rng(3); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const px = X + (r() - .5) * 200 * s, py = Y - 120 * s + r() * 90 * s; g.fillStyle = rgba('#ffffff', .25 + .5 * Math.abs(Math.sin(t * 3 + i))); g.beginPath(); g.arc(px, py, (1.5 + r() * 2.5) * s, 0, TAU); g.fill(); } g.restore(); }
  g.restore();
}
const bust = (o, d = .6, x) => L(d, (g, t) => drawBust(g, t, o), x);
const shadeL = (o, d = .45) => L(d, (g, t) => drawBust(g, t, Object.assign({ smoke: true, col: '#000000' }, o)), { blur: o.blur ?? 3 });

/* small full-body silhouette; arms in radians (0 = down, PI = up), keyframes ok; strings = puppet strings to hands + head */
function oWalker(g, t, o) {
  const x = K(o.x, t, 960), y = K(o.y, t, 900), s = K(o.s, t, 1), a = K(o.a, t, 1), sp = o.walk || 0, ph = t * sp * 5, sw = sp ? Math.sin(ph) : 0;
  if (a <= .01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round'; const col = o.col || O_INK; g.strokeStyle = col; g.fillStyle = col;
  const jerk = o.jerk ? Math.sin(t * 9) * .18 + Math.sin(t * 5.3) * .1 : 0;
  [sw, -sw].forEach(q => { g.lineWidth = 34; g.beginPath(); g.moveTo(0, -230); g.lineTo(q * 46 + (o.jerk ? jerk * 30 : 0), -115); g.lineTo(q * 64, 0); g.stroke(); });
  g.lineWidth = 74; g.beginPath(); g.moveTo(0, -250); g.lineTo(0, -395); g.stroke();
  const arms = K(o.arms, t, [.15, .15]), hands = [];
  [-1, 1].forEach((sd, k) => { const an = arms[k] + (sp ? -sw * sd * .35 : 0) + jerk * (k ? 1 : -1), sx = sd * 26, sy = -385, ex = sx + Math.sin(an) * sd * 80, ey = sy + Math.cos(an) * 80, hxp = ex + Math.sin(an * 1.05) * sd * 78, hyp = ey + Math.cos(an * 1.05) * 78;
    g.lineWidth = 26; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hxp, hyp); g.stroke(); hands.push([hxp, hyp]); });
  g.beginPath(); g.arc(jerk * 20, -470, 50, 0, TAU); g.fill();
  if (o.rim) { g.strokeStyle = rgba(o.rim, .55); g.lineWidth = 4; g.beginPath(); g.arc(jerk * 20, -470, 51, Math.PI * .9, Math.PI * 1.6); g.stroke(); }
  if (o.strings) { const sa = K(o.strings, t, 1); g.strokeStyle = rgba(o.strCol || '#d8d0c0', .55 * sa); g.lineWidth = 2 / s; [...hands, [jerk * 20, -520]].forEach(([hx, hy], k) => { g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx * .3 + (k - 1) * 60, -1400 / s); g.stroke(); }); }
  g.restore();
}
const walker = (o, d = .6, x) => L(d, (g, t) => oWalker(g, t, o), x);
const floor = (y = 900, col = '#0d1418', d = .45) => L(d, g => { const gr = g.createLinearGradient(0, y, 0, y + 300); gr.addColorStop(0, col); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(-400, y, 2720, 800); });
const spot = (x, y, r, col = '#cfe2ff', a = .22) => L(.3, (g, t) => { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, K(a, t, .2))); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * .35, 0, 0, TAU); g.fill(); g.restore(); });

/* ===================== the phone ===================== */
const SCREEN = {
  lock(g, t, o) { const gr = g.createLinearGradient(0, -300, 0, 300); gr.addColorStop(0, '#0c1830'); gr.addColorStop(1, '#2a1a3a'); g.fillStyle = gr; g.fillRect(-150, -310, 300, 620); TX(g, o.time || '3:07', 0, -170, 92, '#f2f4ff'); TX(g, 'मंगलवार', 0, -100, 26, 'rgba(240,240,255,.7)');
    const u = clamp((t - (o.noteAt ?? .5)) / .3); if (u > 0) { g.globalAlpha *= u; orr(g, -130, -10 + (1 - u) * 30, 260, 80, 18); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); TX(g, o.note || 'नई स्टोरी', 10, 30 + (1 - u) * 30, 26, '#fff'); g.fillStyle = RED; g.beginPath(); g.arc(-100, 30 + (1 - u) * 30, 14, 0, TAU); g.fill(); } },
  story(g, t, o) { const gr = g.createRadialGradient(0, 40, 20, 0, 40, 360); gr.addColorStop(0, '#c87aa8'); gr.addColorStop(1, '#2a1030'); g.fillStyle = gr; g.fillRect(-150, -310, 300, 620);
    g.save(); g.filter = 'blur(6px)'; bustShape(g, 0, 330, .48, 0, 0); g.fillStyle = 'rgba(30,10,30,.75)'; g.fill(); g.restore();
    const n = 3, per = o.per || 1.6, k = Math.floor(t / per) % n, u = (t % per) / per; for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-130 + i * 90, -290, 80, 6); g.fillStyle = '#fff'; g.fillRect(-130 + i * 90, -290, 80 * (i < k ? 1 : i === k ? u : 0), 6); }
    g.fillStyle = '#ddd'; g.beginPath(); g.arc(-110, -250, 20, 0, TAU); g.fill(); TX(g, 'वो', -60, -250, 24, '#fff', { align: 'left' }); },
  feed(g, t, o) { g.fillStyle = '#0c0c10'; g.fillRect(-150, -310, 300, 620); const sp = o.speed || 900, off = (t * sp) % 260, r = rng(3), cols = ['#c8505a', '#4a7ad0', '#e0b040', '#5aa070', '#9a5ac0', '#d07a40'];
    for (let i = -1; i < 4; i++) { const idx = i + Math.floor(t * sp / 260), y = -300 + i * 260 - off; orr(g, -134, y, 268, 236, 14); g.fillStyle = cols[((idx % 6) + 6) % 6]; g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-120, y + 200, 120, 10); } },
  profile(g, t, o) { g.fillStyle = '#0c0c10'; g.fillRect(-150, -310, 300, 620); const off = (t * (o.speed || 260)) % 96; g.fillStyle = '#c87aa8'; g.beginPath(); g.arc(-90, -250 - off * .2, 34, 0, TAU); g.fill(); TX(g, 'वो', 10, -250 - off * .2, 30, '#fff');
    const cols = ['#5a3a4a', '#3a4a6a', '#6a5a3a', '#4a2a3a', '#2a4a4a'], r = rng(2); for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) { g.fillStyle = cols[(i + j * 2) % 5]; g.fillRect(-140 + i * 95, -180 + j * 95 - off, 90, 90); } },
  call(g, t, o) { const gr = g.createLinearGradient(0, -300, 0, 300); gr.addColorStop(0, '#10241c'); gr.addColorStop(1, '#050a08'); g.fillStyle = gr; g.fillRect(-150, -310, 300, 620);
    const p = .5 + .5 * Math.sin(t * 6); g.strokeStyle = rgba('#7affb0', .3 * p); g.lineWidth = 3; g.beginPath(); g.arc(0, -120, 80 + p * 20, 0, TAU); g.stroke(); g.fillStyle = '#3a5a4a'; g.beginPath(); g.arc(0, -120, 70, 0, TAU); g.fill(); TX(g, 'वो', 0, -120, 50, '#fff');
    TX(g, 'कॉल हो रही है...', 0, -10, 26, 'rgba(220,255,235,.8)'); const n = Math.round(K(o.count, t, 1)); TX(g, '× ' + NUMD(n), 0, 60, 54, n > 1 ? '#ff6a6a' : '#fff');
    g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(0, 220, 40, 0, TAU); g.fill(); },
  chat(g, t, o) { g.fillStyle = '#0e0e14'; g.fillRect(-150, -310, 300, 620); TX(g, 'वो', 0, -270, 28, '#fff'); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-150, -240, 300, 2);
    const u = clamp((t - (o.at ?? .8)) / .25); if (u <= 0) { [0, 1, 2].forEach(i => { g.fillStyle = rgba('#ffffff', .3 + .5 * Math.abs(Math.sin(t * 5 + i))); g.beginPath(); g.arc(-110 + i * 22, 60, 7, 0, TAU); g.fill(); }); return; }
    g.globalAlpha *= u; orr(g, -134, 10, 240, 110, 18); g.fillStyle = '#2a2a36'; g.fill(); g.save(); g.font = MK('m', 24); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; const words = (o.msg || '').split(' '), half = Math.ceil(words.length / 2); g.fillText(words.slice(0, half).join(' '), -118, 46); g.fillText(words.slice(half).join(' '), -118, 84); g.restore(); },
  dark(g) { g.fillStyle = '#000'; g.fillRect(-150, -310, 300, 620); },
};
function drawPhone(g, t, o) {
  const x = K(o.x, t, 960), y = K(o.y, t, 540), s = K(o.s, t, 1), rot = K(o.rot, t, 0), on = K(o.on, t, 1);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (on > .01 && o.glow !== false) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 60, 0, 0, 760); gr.addColorStop(0, rgba(o.glowCol || '#6aa8ff', .3 * on)); gr.addColorStop(1, rgba(o.glowCol || '#6aa8ff', 0)); g.fillStyle = gr; g.fillRect(-760, -760, 1520, 1520); g.restore(); }
  orr(g, -160, -322, 320, 644, 42); g.fillStyle = '#08090c'; g.fill(); g.strokeStyle = '#30343c'; g.lineWidth = 4; g.stroke();
  g.save(); orr(g, -146, -306, 292, 612, 30); g.clip(); g.fillStyle = '#000'; g.fillRect(-150, -310, 300, 620); if (on > .01) { g.globalAlpha = on; (SCREEN[o.mode] || SCREEN.lock)(g, t, o); } g.restore();
  if (o.hand !== false) { g.fillStyle = '#050608'; g.beginPath(); g.ellipse(-158, 110, 40, 120, .25, 0, TAU); g.fill(); [-30, 70, 170].forEach(fy => { g.beginPath(); g.ellipse(166, fy, 32, 50, 0, 0, TAU); g.fill(); });
    g.beginPath(); g.moveTo(-190, 210); g.quadraticCurveTo(0, 430, 190, 230); g.lineTo(230, 800); g.lineTo(-230, 800); g.closePath(); g.fill(); }
  g.restore();
}
const phone = (o, d = .7) => L(d, (g, t) => drawPhone(g, t, o));

/* ===================== the eye ===================== */
function oEye(g, t, o) {
  const cx = o.x ?? 960, cy = o.y ?? 540, s = o.s || 1, w = 760 * s, h = 300 * s;
  const sk = g.createRadialGradient(cx, cy, 100 * s, cx, cy, 1400 * s); sk.addColorStop(0, o.skin || '#3a2418'); sk.addColorStop(1, '#040202'); g.fillStyle = sk; g.fillRect(cx - 1800, cy - 1200, 3600, 2400);
  let b = 1; (o.blink || []).forEach(bt => { const u = Math.abs(t - bt) / .13; if (u < 1) b = Math.min(b, u); });
  const op = K(o.open, t, 1) * b, top = h * Math.max(op, .03), bot = h * .75 * Math.max(op, .12);
  const path = () => { g.beginPath(); g.moveTo(cx - w, cy); g.bezierCurveTo(cx - w * .5, cy - top * 1.25, cx + w * .45, cy - top * 1.3, cx + w, cy - h * .05); g.bezierCurveTo(cx + w * .45, cy + bot * 1.2, cx - w * .5, cy + bot * 1.2, cx - w, cy); g.closePath(); };
  g.save(); g.filter = `blur(${36 * s}px)`; path(); g.lineWidth = 90 * s; g.strokeStyle = 'rgba(0,0,0,.6)'; g.stroke(); g.restore();
  g.save(); path(); g.clip();
  const sc = g.createRadialGradient(cx, cy, 40 * s, cx, cy, w); sc.addColorStop(0, '#e6ded6'); sc.addColorStop(.6, '#a8968c'); sc.addColorStop(1, '#3a2a24'); g.fillStyle = sc; g.fillRect(cx - w, cy - h * 1.6, 2 * w, 3.2 * h);
  if (o.veins) { g.strokeStyle = 'rgba(175,30,30,.5)'; g.lineWidth = 2.2 * s; const r = rng(4); for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1; let px = cx + sd * w * .95, py = cy + (r() - .5) * h * .7; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 5; k++) { px -= sd * (40 + r() * 60) * s; py += (r() - .5) * 44 * s; g.lineTo(px, py); } g.stroke(); } }
  const lk = K(o.look, t, [0, 0]), ix = cx + lk[0] * w * .45, iy = cy + lk[1] * h * .3, R = 190 * s, pr = K(o.pupil, t, .33) * R, ic = o.iris || '#3a7ab8';
  const ir = g.createRadialGradient(ix, iy, pr * .8, ix, iy, R); ir.addColorStop(0, shade(ic, .3)); ir.addColorStop(.7, ic); ir.addColorStop(1, shade(ic, -.75)); g.fillStyle = ir; g.beginPath(); g.arc(ix, iy, R, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2 * s; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; g.beginPath(); g.moveTo(ix + Math.cos(a) * pr * 1.1, iy + Math.sin(a) * pr * 1.1); g.lineTo(ix + Math.cos(a + .06) * R * .95, iy + Math.sin(a + .06) * R * .95); g.stroke(); }
  g.fillStyle = '#020202'; g.beginPath(); g.arc(ix, iy, pr, 0, TAU); g.fill();
  if (o.refl) { const ra = K(o.reflA, t, 1); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(o.refl, .65 * ra); orr(g, ix + R * .12, iy - R * .48, R * .24, R * .42, 6 * s); g.fill(); g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(ix - R * .36, iy - R * .4, R * .12, R * .08, -.5, 0, TAU); g.fill();
  const ls = g.createLinearGradient(0, cy - top * 1.3, 0, cy - top * 1.3 + 150 * s); ls.addColorStop(0, 'rgba(0,0,0,.8)'); ls.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ls; g.fillRect(cx - w, cy - top * 1.4, 2 * w, top * 1.4 + 150 * s);
  g.restore();
  g.strokeStyle = '#050302'; g.lineWidth = 12 * s; path(); g.stroke(); g.lineWidth = 4 * s; g.lineCap = 'round';
  for (let i = 2; i < 24; i++) { const u = i / 25, px = cx - w + u * 2 * w, py = cy - top * .95 * Math.sin(u * Math.PI) - (u > .5 ? 0 : 0); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + (u - .5) * 40 * s, py - 40 * s, px + (u - .5) * 80 * s, py - 70 * s * (.5 + .5 * Math.sin(u * Math.PI))); g.stroke(); }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 9 * s; g.beginPath(); g.moveTo(cx - w * .8, cy - h * .7); g.quadraticCurveTo(cx, cy - h * 1.7 - top * .2, cx + w * .85, cy - h * .7); g.stroke();
}
const eye = (o = {}, d = .6) => L(d, (g, t) => oEye(g, t, o));

/* ===================== reaching hands (light) ===================== */
function handStrokes(g, col, curl) { g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = 150; g.beginPath(); g.moveTo(-1000, 20); g.lineTo(-180, 0); g.stroke(); g.beginPath(); g.ellipse(-60, 0, 150, 110, 0, 0, TAU); g.fill();
  g.lineWidth = 40; [[-72, 170, .12], [-25, 198, .03], [22, 186, -.05], [66, 150, -.14]].forEach(([fy, len, a], i) => { const b = a + curl * (1 + i * .15); g.beginPath(); g.moveTo(70, fy); const mx = 70 + Math.cos(a) * len * .55, my = fy + Math.sin(a) * len * .55; g.lineTo(mx, my); g.lineTo(mx + Math.cos(b) * len * .45, my + Math.sin(b) * len * .45); g.stroke(); });
  g.lineWidth = 46; g.beginPath(); g.moveTo(-40, -80); g.lineTo(40, -150); g.lineTo(110, -168); g.stroke(); }
function oHand(g, t, o) { const x = K(o.x, t, 600), y = K(o.y, t, 540), s = K(o.s, t, .8), a = K(o.a, t, 1), curl = K(o.curl, t, .15); if (a <= .01) return;
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(K(o.rot, t, 0)); g.scale(o.flip ? -s : s, o.flipY ? -s : s);
  g.save(); g.translate(-10, 6); g.shadowColor = o.edge || '#2a46ff'; g.shadowBlur = 50; handStrokes(g, rgba(o.edge || '#3a5aff', .9), curl); g.restore();
  g.save(); g.translate(5, -3); handStrokes(g, 'rgba(255,60,90,.35)', curl); g.restore();
  g.shadowColor = 'rgba(220,230,255,.8)'; g.shadowBlur = 30; handStrokes(g, o.col || '#eef0ff', curl); g.restore(); }
const hand = (o, d = .6) => L(d, (g, t) => oHand(g, t, o));
const hands = (gapK, o = {}) => [hand({ x: [[0, 960 - K(gapK, 0, 200) - 120], [8, 960 - K(gapK, 8, 200) - 120]].map(k => k), y: 600, s: .78, rot: -.32, a: o.aL ?? 1 }), hand({ x: [[0, 960 + K(gapK, 0, 200) + 120], [8, 960 + K(gapK, 8, 200) + 120]], y: 470, s: .78, rot: .32, flip: true, a: o.aR ?? 1, curl: o.curlR })];

/* ===================== props and symbols ===================== */
function drawCard(g, x, y, s, rot, o) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.save(); g.filter = 'blur(16px)'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-250, -320, 530, 700); g.restore();
  g.fillStyle = o.grey ? '#77736c' : '#e8dcc0'; g.fillRect(-260, -340, 520, 680); TX(g, 'परिणाम', 0, -270, 48, '#3a2a1a', { f: 't' }); TX(g, o.name || '', 0, -210, 30, '#6a5a4a');
  ['गणित', 'विज्ञान', 'हिंदी', 'अंग्रेज़ी'].forEach((sub, i) => { TX(g, sub, -200, -130 + i * 62, 30, '#4a3a2a', { align: 'left' }); TX(g, NUMD(o.marks[i]), 200, -130 + i * 62, 32, '#4a3a2a', { align: 'right' }); g.fillStyle = 'rgba(60,40,20,.25)'; g.fillRect(-200, -100 + i * 62, 400, 2); });
  g.strokeStyle = o.ring || '#2a8a4a'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 210, 150, 95, -.06, 0, TAU); g.stroke(); TX(g, NUMD(o.total) + '%', 0, 214, 96, o.ring || '#2a8a4a', { f: 't' });
  if (o.stamp) { const u = clamp(o.stamp); g.save(); g.globalAlpha = u; g.translate(150, -300); g.rotate(.25); g.scale(2 - u, 2 - u); TX(g, o.stampText || '+२', 0, 0, 110, RED, { f: 't', glow: 20 }); g.restore(); }
  g.restore(); }
const card = (o, d = .6) => L(d, (g, t) => drawCard(g, K(o.x, t, 960), K(o.y, t, 540), K(o.s, t, 1), K(o.rot, t, 0), Object.assign({}, o, { stamp: o.stampAt !== undefined ? clamp((t - o.stampAt) / .25) : 0 })));

function drawVoid(g, t, o) { const x = o.x ?? 960, y = o.y ?? 540, R = K(o.R, t, 180), gl = K(o.glow, t, 1), r = rng(5), c = o.col || '#ff3a20';
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 260; i++) { const q = r(), ph = (r() + t * (.22 + q * .3)) % 1, ang = r() * TAU + ph * 5, rad = R * (1.05 + (1 - ph) * 3.4); g.fillStyle = rgba(i % 3 ? c : '#ffb070', .55 * ph * gl); g.fillRect(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad * .55, 3, 3); }
  const rg = g.createRadialGradient(x, y, R * .9, x, y, R * 2.3); rg.addColorStop(0, rgba(c, .85 * gl)); rg.addColorStop(.25, rgba(c, .3 * gl)); rg.addColorStop(1, rgba(c, 0)); g.fillStyle = rg; g.beginPath(); g.arc(x, y, R * 2.3, 0, TAU); g.fill(); g.restore();
  g.fillStyle = '#000'; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, rr2 = R * (1 + .04 * Math.sin(a * 5 + t * 3)); i ? g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2) : g.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.fill();
  if (o.cracks) { const u = K(o.cracks, t, 0); if (u > 0) { g.strokeStyle = rgba('#ffd8b0', .7 * u); g.lineWidth = 3; const r2 = rng(8); for (let i = 0; i < 9; i++) { let a = r2() * TAU, px = x + Math.cos(a) * R * .2, py = y + Math.sin(a) * R * .2; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 4; k++) { a += (r2() - .5) * .8; px += Math.cos(a) * R * .3 * u; py += Math.sin(a) * R * .3 * u; g.lineTo(px, py); } g.stroke(); } } }
  (o.items || []).forEach((it, k) => { const u = clamp((t - it.at) / (it.dur || 1.5)); if (u <= 0 || u >= 1) return; const ang = (it.a ?? k * 1.7) + u * 3.5, rad = (1 - EASE.in(u)) * 850 + R * .5; TX(g, it.text, x + Math.cos(ang) * rad, y + Math.sin(ang) * rad * .6, 64 * (1 - u * .75), it.col || '#ffd8c0', { f: 't', glow: 22 }); });
}
const voidL = (o, d = .55) => L(d, (g, t) => drawVoid(g, t, o));

const ICONS = [
  (g) => { g.beginPath(); g.moveTo(-110, 40); g.lineTo(-110, -50); g.lineTo(-55, 0); g.lineTo(0, -80); g.lineTo(55, 0); g.lineTo(110, -50); g.lineTo(110, 40); g.closePath(); g.fill(); g.fillRect(-115, 50, 230, 26); },
  (g) => { g.save(); g.rotate(.2); orr(g, -80, -80, 160, 160, 22); g.fill(); g.fillStyle = '#d8b88a'; [[-40, -40], [40, 40], [0, 0], [40, -40], [-40, 40]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 13, 0, TAU); g.fill(); }); g.restore(); },
  (g) => { g.beginPath(); g.moveTo(-190, 90); g.lineTo(-20, -100); g.lineTo(60, -20); g.lineTo(110, -60); g.lineTo(210, 90); g.closePath(); g.fill(); g.fillRect(-24, -190, 7, 100); g.beginPath(); g.moveTo(-17, -190); g.lineTo(50, -165); g.lineTo(-17, -140); g.fill(); },
  (g) => { g.beginPath(); g.moveTo(-70, 90); g.lineTo(-45, -10); g.quadraticCurveTo(-70, -60, -30, -80); g.lineTo(30, -80); g.quadraticCurveTo(70, -60, 45, -10); g.lineTo(70, 90); g.closePath(); g.fill(); g.fillRect(-8, -140, 16, 60); g.fillRect(-30, -120, 60, 16); g.fillRect(-90, 90, 180, 24); },
];
function drawFilm(g, t, o) { const fw = 520, fh = 360, step = fw + 40, y = o.y ?? 540, sp = o.speed ?? 240, dist = t * sp * (o.rev ? -1 : 1), n = Math.floor(dist / step), off = dist - n * step;
  g.fillStyle = '#0b0907'; g.fillRect(-400, y - fh / 2 - 70, 2720, fh + 140);
  for (let i = -2; i < 6; i++) { const x = -180 + i * step - off, idx = i + n, fl = .72 + .28 * hash1(Math.floor(t * 16) + idx * 3);
    const gr = g.createRadialGradient(x + fw / 2, y, 30, x + fw / 2, y, fw * .7); gr.addColorStop(0, rgba('#e0c090', .9 * fl)); gr.addColorStop(1, rgba('#4a3420', .9 * fl)); g.fillStyle = gr; g.fillRect(x, y - fh / 2, fw, fh);
    if (o.shade) { g.save(); g.filter = 'blur(10px)'; bustShape(g, x + fw / 2 + 60, y + fh / 2 + 40, .42, 0, 0); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); g.restore(); }
    g.save(); g.translate(x + fw / 2, y + 40); g.fillStyle = '#1a1008'; ICONS[((idx % 4) + 4) % 4](g); g.restore();
    g.fillStyle = '#d8c8a8'; for (let k = 0; k < 9; k++) { g.fillRect(x + 6 + k * 62, y - fh / 2 - 48, 30, 24); g.fillRect(x + 6 + k * 62, y + fh / 2 + 24, 30, 24); } }
  g.fillStyle = 'rgba(30,20,10,.18)'; for (let i = 0; i < 6; i++) { const lx = hash1(Math.floor(t * 12) + i * 7) * 1920; g.fillRect(lx, -300, 2, 1600); } }
const film = (o = {}, d = .55) => L(d, (g, t) => drawFilm(g, t, o));

function drawStairs(g, t, o) { const sw = 280, sh = 120, sp = o.speed ?? .8, f = t * sp, n = Math.floor(f), off = f - n;
  for (let i = -4; i < 12; i++) { const k = i - off, x = 80 + k * sw, y = 980 - k * sh, a = clamp(1 - Math.abs(k - 3) / 8);
    g.fillStyle = '#07090c'; g.fillRect(x, y, sw + 2, 1400); g.strokeStyle = rgba(o.col || '#ff4a4a', .75 * a); g.lineWidth = 4; g.shadowColor = o.col || '#ff4a4a'; g.shadowBlur = 16; g.beginPath(); g.moveTo(x, y + sh); g.lineTo(x, y); g.lineTo(x + sw, y); g.stroke(); g.shadowBlur = 0;
    const lab = (o.labels || [])[((i + n) % 99 + 99) % 99]; if (lab && a > .2) TX(g, lab, x + sw / 2, y + 60, 40, rgba('#ffd0c8', .8 * a), { f: 't' }); }
  const wx = 80 + 3.4 * sw, kk = 3.4 - 0, stepK = Math.floor(kk + off) - off, wy = 980 - stepK * sh; oWalker(g, t, { x: wx, y: wy, s: .55, walk: 1.4, rim: o.col || '#ff4a4a' }); }
const stairs = (o = {}, d = .55) => L(d, (g, t) => drawStairs(g, t, o));

function drawWave(g, t, o) { const amp = K(o.amp, t, 80), col = o.col || RED; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(col, .9); g.lineWidth = 5; g.shadowColor = col; g.shadowBlur = 24; g.beginPath();
  for (let x = -100; x <= 2020; x += 6) { const e = Math.exp(-Math.pow((x - 960) / 620, 2)), v = (Math.sin(x * .045 + t * 14) * .6 + Math.sin(x * .013 - t * 6) * .4 + (noise1(x * .05 + t * 9) - .5) * .8) * amp * e; x === -100 ? g.moveTo(x, 540 + v) : g.lineTo(x, 540 + v); } g.stroke(); g.restore(); }
const wave = (o = {}, d = .6) => L(d, (g, t) => drawWave(g, t, o));

function drawCalls(g, t, o) { const n = Math.round(K(o.count, t, 1)), rows = Math.min(n, 14), blur = n > 20;
  for (let i = 0; i < rows; i++) { const y = 160 + i * 64 + (blur ? ((t * 300) % 64) : 0); g.globalAlpha = clamp(1 - i / 14); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(520, y, 880, 56); g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(560, y + 28, 14, 0, TAU); g.fill();
    TX(g, 'वो', 610, y + 28, 30, '#f2f2f2', { align: 'left' }); TX(g, 'कॉल का जवाब नहीं', 1000, y + 28, 26, 'rgba(255,140,140,.85)'); TX(g, '3:' + String(7 + ((n - i) % 50)).padStart(2, '0'), 1370, y + 28, 24, 'rgba(255,255,255,.5)', { align: 'right' }); }
  g.globalAlpha = 1; }
const calls = (o, d = .6) => L(d, (g, t) => drawCalls(g, t, o));

function drawOrbs(g, t, o) { const items = o.items || [], dr = o.drainAt !== undefined ? clamp((t - o.drainAt) / 2.2) : 0, to = o.to || [960, 160];
  items.forEach((it, i) => { const u = EASE.back(clamp((t - it.at) / .5)); if (u <= 0) return; const x = it.x, y = 640, lv = 1 - dr * .9;
    if (dr > 0) { g.save(); g.strokeStyle = rgba('#b01820', .7 * dr); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + to[0]) / 2, y - 300, to[0], to[1]); g.stroke(); const pp = (t * 1.2 + i * .3) % 1; g.fillStyle = rgba(it.col, .9); g.beginPath(); g.arc(lerp(x, to[0], pp), lerp(y, to[1], pp) - Math.sin(pp * Math.PI) * 150, 8, 0, TAU); g.fill(); g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter'; const r = 110 * u * (.6 + .4 * lv), gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2); gr.addColorStop(0, rgba(it.col, .9 * lv)); gr.addColorStop(.35, rgba(it.col, .35 * lv)); gr.addColorStop(1, rgba(it.col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill(); g.restore();
    TX(g, it.text, x, y + 230, 54, rgba('#ffffff', .4 + .5 * lv), { f: 't' }); }); }
const orbs = (o, d = .6) => L(d, (g, t) => drawOrbs(g, t, o));

function drawMirror(g, t, o) { const cx = 960, cy = 520, rx = 360, ry = 470; g.save(); g.lineWidth = 34; const fr = g.createLinearGradient(cx - rx, 0, cx + rx, 0); fr.addColorStop(0, '#3a3a40'); fr.addColorStop(.5, '#9a9aa4'); fr.addColorStop(1, '#2a2a30'); g.strokeStyle = fr; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke();
  g.beginPath(); g.ellipse(cx, cy, rx - 14, ry - 14, 0, 0, TAU); g.clip(); const gl = g.createLinearGradient(0, cy - ry, 0, cy + ry); gl.addColorStop(0, '#0e1a22'); gl.addColorStop(1, '#03070a'); g.fillStyle = gl; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const sw = o.swap !== undefined ? clamp((t - o.swap) / .6) : 0; drawBust(g, t, { x: cx, y: cy + ry + 40, s: .78, rim: ICE, a: 1 - sw, face: { a: .35 } }); if (sw > 0) drawBust(g, t, { x: cx, y: cy + ry + 40, s: .86, rim: RED, rimA: .8, a: sw, smoke: true, col: '#000' });
  const ca = o.crackAt !== undefined ? clamp((t - o.crackAt) / .25) : 0; if (ca > 0) { g.strokeStyle = rgba('#e8f0ff', .75 * ca); g.lineWidth = 3; const r = rng(12), px = cx + 80, py = cy - 120; for (let i = 0; i < 12; i++) { let a = i / 12 * TAU + r() * .3, x = px, y = py; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { a += (r() - .5) * .5; x += Math.cos(a) * 130 * ca; y += Math.sin(a) * 130 * ca; g.lineTo(x, y); } g.stroke(); } }
  g.globalCompositeOperation = 'lighter'; const sh = g.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); sh.addColorStop(.3, 'rgba(255,255,255,0)'); sh.addColorStop(.45, 'rgba(255,255,255,.07)'); sh.addColorStop(.6, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); g.restore(); }
const mirror = (o = {}, d = .6) => L(d, (g, t) => drawMirror(g, t, o));

function drawClock(g, t, o) { const s = o.s || 1, x = o.x ?? 960, y = o.y ?? 470; g.save(); g.translate(x, y); g.scale(s, s); const blink = Math.floor(t * 2) % 2; g.font = MK('m', 300); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = RED; g.shadowBlur = 60; g.fillStyle = RED; g.fillText('03' + (blink ? ':' : ' ') + (o.m || '00'), 0, 0); g.restore(); }
const clock = (o = {}, d = .6) => L(d, (g, t) => drawClock(g, t, o));
function drawSpin(g, t, o) { const x = 960, y = 540, R = o.R || 380, sp = K(o.speed, t, 6); g.save(); g.strokeStyle = 'rgba(200,220,235,.35)'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? 14 : 34; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(x + Math.cos(a) * (R - l), y + Math.sin(a) * (R - l)); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); g.stroke(); }
  const m = t * sp * TAU, h = m / 12; g.lineCap = 'round'; g.strokeStyle = 'rgba(230,240,250,.8)'; g.lineWidth = 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(h) * R * .5, y - Math.cos(h) * R * .5); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(m) * R * .82, y - Math.cos(m) * R * .82); g.stroke();
  for (let k = 1; k < 6; k++) { g.strokeStyle = rgba('#e6f0fa', .12 / k); g.lineWidth = 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(m - k * .12) * R * .82, y - Math.cos(m - k * .12) * R * .82); g.stroke(); } g.restore(); }
const spin = (o = {}, d = .6) => L(d, (g, t) => drawSpin(g, t, o));
function drawTimer(g, t, o) { const sec = Math.floor((o.from || 9000) + t * (o.rate || 2400)), hh = Math.floor(sec / 3600), mm = Math.floor(sec / 60) % 60, ss = sec % 60;
  TX(g, 'आज का स्क्रीन टाइम', 960, 360, 52, 'rgba(220,230,240,.65)'); TX(g, `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, 960, 520, 220, '#eef4ff', { glow: 30, glowCol: '#6aa8ff' }); }
const timer = (o = {}, d = .6) => L(d, (g, t) => drawTimer(g, t, o));

function drawWhisper(g, t, o) { const [x0, y0] = o.from, [x1, y1] = o.to, r = rng(6); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 70; i++) { const q = r(), p = (q + t * (.35 + r() * .2)) % 1, x = lerp(x0, x1, p), y = lerp(y0, y1, p) + Math.sin(p * 9 + q * 7 + t * 2) * 30 * (1 - p); g.fillStyle = rgba(o.col || RED, .7 * Math.sin(p * Math.PI)); g.beginPath(); g.arc(x, y, 2 + q * 3, 0, TAU); g.fill(); } g.restore(); }
const whisper = (o, d = .62) => L(d, (g, t) => drawWhisper(g, t, o));

function drawFrames(g, t, o) { const r = rng(4); for (let i = 0; i < 9; i++) { const q = r(), z = ((q + t * .28) % 1), sc = .3 + z * 1.6, x = 960 + (r() - .5) * 1700 * z, y = 540 + (r() - .5) * 900 * z, a = Math.sin(z * Math.PI);
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate((r() - .5) * .3); g.scale(sc, sc); g.fillStyle = '#f4efe6'; g.fillRect(-180, -140, 360, 300); const gr = g.createLinearGradient(0, -120, 0, 100); gr.addColorStop(0, ['#f0a868', '#68a8f0', '#e8c070'][i % 3]); gr.addColorStop(1, ['#6a3a5a', '#2a4a6a', '#5a4a2a'][i % 3]); g.fillStyle = gr; g.fillRect(-160, -120, 320, 220);
    g.fillStyle = 'rgba(10,10,20,.75)'; if (i % 3 === 0) { g.beginPath(); g.moveTo(-90, 80); g.lineTo(-90, 0); g.lineTo(0, -70); g.lineTo(90, 0); g.lineTo(90, 80); g.fill(); } else if (i % 3 === 1) { orr(g, -110, 20, 220, 50, 18); g.fill(); g.beginPath(); g.moveTo(-70, 20); g.lineTo(-40, -20); g.lineTo(50, -20); g.lineTo(80, 20); g.fill(); g.fillStyle = '#111'; [-60, 60].forEach(wx => { g.beginPath(); g.arc(wx, 72, 22, 0, TAU); g.fill(); }); } else { g.beginPath(); g.arc(0, -40, 34, 0, TAU); g.fill(); g.fillRect(-50, 0, 100, 100); }
    g.restore(); } }
const frames = (o = {}, d = .6) => L(d, (g, t) => drawFrames(g, t, o));

function drawDoor(g, t, o) { const op = K(o.open, t, .3), x = 960, w = 300, top = 240, bot = 920; g.fillStyle = '#06080b'; g.fillRect(-400, -300, 2720, 1680);
  g.fillStyle = rgba('#ffd8a0', .9); g.fillRect(x - w / 2, top, w * op, bot - top);
  g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, bot, 0, bot + 300); gr.addColorStop(0, rgba('#ffc88a', .35 * op * 2)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, bot); g.lineTo(x - w / 2 + w * op, bot); g.lineTo(x + 400 * op + 200, bot + 300); g.lineTo(x - 300, bot + 300); g.fill(); g.restore();
  g.fillStyle = '#0d1014'; g.fillRect(x - w / 2 + w * op, top, w * (1 - op) + 4, bot - top); g.strokeStyle = '#020304'; g.lineWidth = 20; g.strokeRect(x - w / 2 - 10, top - 10, w + 20, bot - top + 10); }
const door = (o, d = .5) => L(d, (g, t) => drawDoor(g, t, o));

function drawPlayer(g, t, o) { const x0 = 300, y0 = 130, w = 1320, h = 742; g.fillStyle = '#060606'; g.fillRect(-400, -300, 2720, 1680);
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.translate(x0 + w / 2, y0 + h / 2); g.scale(.69, .69); g.translate(-960, -540); oEye(g, t, { blink: [1.8], look: [[0, [0, 0]], [3, [-.25, 0]]], iris: '#4a8ad0', refl: '#ffffff' }); g.restore();
  if (o.dim) { g.fillStyle = `rgba(0,0,0,${o.dim})`; g.fillRect(x0, y0, w, h); }
  const p = K(o.p, t, .97); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x0, y0 + h + 30, w, 8); g.fillStyle = '#e8262e'; g.fillRect(x0, y0 + h + 30, w * p, 8); g.beginPath(); g.arc(x0 + w * p, y0 + h + 34, 14, 0, TAU); g.fill();
  const tot = 362, cur = Math.floor(tot * p); TX(g, `${Math.floor(cur / 60)}:${String(cur % 60).padStart(2, '0')} / 6:02`, x0, y0 + h + 76, 30, 'rgba(255,255,255,.75)', { align: 'left' });
  if (o.next !== undefined && t >= o.next) { const u = t - o.next, per = o.per || .75, n = Math.max(1, 5 - Math.floor(u / per)); g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(x0, y0, w, h);
    TX(g, 'अगला वीडियो', 960, 330, 56, 'rgba(255,255,255,.8)'); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 10; g.beginPath(); g.arc(960, 520, 110, 0, TAU); g.stroke(); g.strokeStyle = '#fff'; g.beginPath(); g.arc(960, 520, 110, -Math.PI / 2, -Math.PI / 2 + TAU * ((u / per) % 1)); g.stroke(); TX(g, NUMD(n), 960, 528, 120, '#fff', { f: 't' }); } }
const player = (o = {}, d = .6) => L(d, (g, t) => drawPlayer(g, t, o));

function drawTable(g, t, o) { const gr = g.createLinearGradient(0, 600, 0, 1300); gr.addColorStop(0, '#1a120c'); gr.addColorStop(1, '#050302'); g.fillStyle = gr; g.fillRect(-400, 600, 2720, 1000);
  const lift = K(o.lift, t, 0), flip = K(o.flip, t, 0), on = K(o.on, t, 1), x = 960, y = 820 - lift * 260;
  g.save(); g.translate(x, y); g.scale(1, .35 + .65 * Math.abs(Math.cos(flip * Math.PI / 2)) * 0 + .3); const face = flip < .5; orr(g, -150, -300, 300, 600, 40); g.fillStyle = face ? '#08090c' : '#22252c'; g.fill();
  if (face && on > .01) { g.save(); orr(g, -136, -286, 272, 572, 30); g.clip(); const sg = g.createLinearGradient(0, -280, 0, 280); sg.addColorStop(0, rgba('#6aa8ff', on)); sg.addColorStop(1, rgba('#c87aa8', on)); g.fillStyle = sg; g.fillRect(-140, -290, 280, 580); g.restore(); }
  if (!face) { g.fillStyle = '#3a3e46'; g.beginPath(); g.arc(-80, -220, 26, 0, TAU); g.fill(); } g.restore();
  if (face && on > .01) { g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createRadialGradient(x, y, 40, x, y, 600); lg.addColorStop(0, rgba('#6aa8ff', .3 * on)); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(x - 600, y - 600, 1200, 1200); g.restore(); }
  if (o.handK) { const hy = K(o.handK, t, 1400); g.save(); g.fillStyle = '#050405'; g.translate(x + 150, hy); g.rotate(-.5); g.beginPath(); g.ellipse(0, 0, 130, 80, 0, 0, TAU); g.fill(); g.fillRect(-40, 0, 200, 900); g.restore(); } }
const table = (o, d = .55) => L(d, (g, t) => drawTable(g, t, o));

/* ===================== screen effects ===================== */
const GTMP = {};
const glitch = (spans, k = 1) => L(9, (g, t) => { if (!spans.some(([a, b]) => t >= a && t < b)) return; const f = Math.floor(t * 22), c = g.canvas;
  if (!GTMP.c) { GTMP.c = document.createElement('canvas'); GTMP.c.width = 1920; GTMP.c.height = 1080; GTMP.g = GTMP.c.getContext('2d'); } GTMP.g.clearRect(0, 0, 1920, 1080); GTMP.g.drawImage(c, 0, 0);
  for (let i = 0; i < 7 * k; i++) { const y = hash1(f * 13 + i) * 1080, hh = 8 + hash1(f * 7 + i) * 80, dx = (hash1(f * 3 + i) - .5) * 160 * k; g.drawImage(GTMP.c, 0, y, 1920, hh, dx, y, 1920, hh); }
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .28 * k; g.drawImage(GTMP.c, 10 * k, 0); g.globalAlpha = .18 * k; g.drawImage(GTMP.c, -10 * k, 0); g.restore();
  g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 1080; y += 4) g.fillRect(0, y, 1920, 2); }, { screen: true });
const flicker = (a = .25) => L(8, (g, t) => { const v = hash1(Math.floor(t * 18)); if (v > .82) { g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, 1920, 1080); } }, { screen: true });
const pulse = (col = RED, a = .25, rate = 1.1) => L(8, (g, t) => { const p = Math.pow(Math.max(0, Math.sin(t * rate * TAU)), 8); if (p < .02) return; const gr = g.createRadialGradient(960, 540, 300, 960, 540, 1100); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, rgba(col, a * p)); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080); }, { screen: true });
/* quick montage: cycles through scene builders every `per` seconds inside one shot */
const montage = (scenes, per = .45) => scenes.flatMap((sc, k) => sc().map(ly => Object.assign({}, ly, { draw(g, t, c) { if (Math.floor(t / per) % scenes.length === k) ly.draw(g, t, c); } })));

/* ===================== kinetic words (the captions of this video) ===================== */
const stripW = w => w.replace(/[.,!?'"‘’“”—\-–…:;।()]/g, '');
/* ts: 'one' (only the word being spoken, big), 'build' (words appear one by one), 'small' (clean Mukta, like a subtitle), 'side' (red serif block on the right) */
const KT = (i, o) => ({ d: 6, screen: true, draw(g, t) {
  const P = PLAN.shots[i]; if (!P || !P.words.length) return; const st = o.ts || 'build', out = clamp((P.dur - t) / .2), hot = o.hot || [];
  const ws = P.words.map(w => ({ text: w.text.replace(/^["“]|["”]$/g, '').replace(/["“”]/g, ''), t: w.t - P.start }));
  const isHot = w => o.allHot || hot.some(h => stripW(w).includes(h)), font = sz => st === 'small' ? `500 ${sz}px Mukta` : `${sz}px Tiro`;
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'center';
  if (st === 'one') { const k = ws.findIndex((w, j) => t >= w.t && (j === ws.length - 1 || t < ws[j + 1].t)); if (k < 0) { g.restore(); return; }
    const w = ws[k], u = clamp((t - w.t) / .12), sz = o.size || 180, [x, y] = o.at || [960, 540], h = isHot(w.text), jit = o.jit ? (hash1(Math.floor(t * 20)) - .5) * 8 : 0;
    g.font = font(sz); g.translate(x + jit, y); const sc = 1 + (1 - EASE.out(u)) * .3; g.scale(sc, sc); g.globalAlpha = u * out;
    g.shadowColor = h ? 'rgba(255,20,20,.7)' : 'rgba(0,0,0,.95)'; g.shadowBlur = h ? 36 : 26; g.fillStyle = h ? RED : (o.col || '#f4efe6'); g.fillText(w.text, 0, 0); g.restore(); return; }
  const chars = ws.reduce((a, w) => a + w.text.length + 1, 0), sz = o.size || (st === 'small' ? 60 : chars < 14 ? 150 : chars < 26 ? 116 : chars < 44 ? 88 : 72), maxW = o.w || (st === 'side' ? 720 : 1460);
  g.font = font(sz); const sp = g.measureText(' ').width, lines = []; let cur = [], lw = 0;
  ws.forEach(w => { w.ww = g.measureText(w.text).width; if (cur.length && lw + sp + w.ww > maxW) { lines.push({ ws: cur, w: lw }); cur = []; lw = 0; } lw += (cur.length ? sp : 0) + w.ww; cur.push(w); }); lines.push({ ws: cur, w: lw });
  const lh = sz * 1.3, [cx, cy] = o.at || (st === 'side' ? [1240, 540] : st === 'small' ? [960, 900] : [960, 540]), y0 = cy - (lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => { let x = st === 'side' ? cx : cx - ln.w / 2; const y = y0 + li * lh;
    ln.ws.forEach(w => { const u = clamp((t - w.t) / .2); if (u > 0) { const h = isHot(w.text); g.save(); g.globalAlpha = u * out; g.translate(x + w.ww / 2, y + (1 - EASE.out(u)) * 20); const sc = 1 + (1 - EASE.out(u)) * .2; g.scale(sc, sc);
      g.fillStyle = h ? RED : (o.col || (st === 'side' ? RED : '#f2ede4')); g.shadowColor = h || st === 'side' ? 'rgba(255,20,20,.5)' : 'rgba(0,0,0,.95)'; g.shadowBlur = h ? 30 : 22; if (u < 1) g.filter = `blur(${((1 - u) * 7).toFixed(1)}px)`; g.fillText(w.text, 0, 0); g.restore(); } x += w.ww + sp; }); });
  g.restore(); } });

/* ===================== shot helper ===================== */
const SH = [];
/* S(line, scene()->layers, {ts, hot, at, size, mood, e(energy), tone, tr, cam, cues, gl:[[t0,t1]], dur, ...extra}) */
const S = (line, scene, o = {}) => { const i = SH.length, ex = o.x || {};
  const sh = Object.assign({ line, tone: o.tone || 'hall', mood: o.mood || 'mystery', energy: o.e ?? .4, tr: o.tr || 'cut', nocap: true, vignette: o.vig ?? .75, bloom: o.bloom ?? .26,
    layers: () => [...scene(), ...(o.ts === 'none' ? [] : [KT(i, o)]), ...(o.gl ? [glitch(o.gl, o.glk || 1)] : []), ...(o.fl ? [flicker()] : []), ...(o.pulse ? [pulse(o.pulse)] : [])] }, ex);
  if (o.cam) sh.cam = o.cam; if (o.cues) sh.cues = o.cues; if (o.dur) sh.dur = o.dur; if (o.buzz) sh.buzz = o.buzz; if (o.trDur) sh.trDur = o.trDur;
  SH.push(sh); };
const push = (x, y, z0, z1, T = 4, extra = {}) => Object.assign({ keys: [[0, x, y, z0, 'out'], [T, x, y, z1, 'io']] }, extra);
const pan = (x0, x1, y, z, T = 4) => ({ keys: [[0, x0, y, z, 'io'], [T, x1, y, z, 'io']] });

/* reusable framings for this video */
const youBack = (o = {}) => [...city(o.city || {}), shadeL({ x: o.sx ?? 1320, y: 1150, s: 1.25, a: o.sa ?? 0, rim: RED, rimA: .35, blur: 4 }, .4), bust({ x: o.x ?? 860, y: 1120, s: o.s ?? 1.05, rim: ICE, lx: -1, hx: o.hx }), dust({ a: .25 })];
const youFront = (o = {}) => [...city({ seed: o.seed || 11, warm: o.warm }), bust({ x: o.x ?? 960, y: 1140, s: o.s ?? 1.35, rim: o.rim || ICE, lx: o.lx ?? 1, ly: -.2, face: { a: o.fa ?? .55, col: o.fc || ICE, dx: 0 }, wet: o.wet, eyes: o.eyes }), ...(o.ph ? [phone({ x: 960, y: 1230, s: .9, rot: -.08, mode: o.ph, hand: true }, .7)] : [])];
const withShade = (o = {}) => [...city({ seed: 5 }), shadeL({ x: o.sx ?? 1180, y: 1100, s: o.ss ?? 1.4, a: o.sa ?? [[0, 0], [1.2, 1]], hx: -40, rim: RED, rimA: .45 }), bust({ x: o.x ?? 720, y: 1120, s: .95, rim: ICE, lx: -1, hx: 30 }), ...(o.wh ? [whisper({ from: [1080, 420], to: [860, 560] })] : [])];

/* ================================================================== SHOTS ================================================================== */
/* ---------- 1. the voice ---------- */
S('सुनो।', () => [...black(), dust({ a: .18, n: 30, col: '#ffffff' }), glowAt(960, 540, 700, '#203040', [[0, 0], [2, .25]])], { ts: 'small', at: [960, 540], size: 64, mood: 'mystery', e: .12, cues: [{ at: .1, snd: 'boom', v: .5 }], cam: push(960, 540, 1, 1.08, 3), x: { tone: 'divine' } });
S('पलटकर मत देखना।', () => youBack({ sa: 0, s: 1.25, x: 760 }), { ts: 'side', at: [1260, 470], mood: 'mystery', e: .2, cam: push(820, 520, 1.15, 1.02, 3), tr: 'dip', trDur: .5 });
S('कोई तुम्हारे साथ है।', () => youBack({ sa: [[0, 0], [1.6, 1]], sx: 1300 }), { hot: ['साथ'], at: [960, 200], mood: 'mystery', e: .3, cues: [{ at: 1.2, snd: 'riser', dur: 1.2, v: .4 }], cam: push(1000, 520, 1, 1.12, 3) });
S('आज से नहीं।', () => [...city({ seed: 5 }), shadeL({ x: 960, y: 1300, s: 1.9, a: 1, rim: RED, rimA: .5 })], { ts: 'one', size: 200, mood: 'dread', e: .35, tr: 'flash', cam: push(960, 400, 1.3, 1.4, 2) });
S('बरसों से।', () => [...black(), spin({ speed: [[0, 2], [2, 9]] }), dust({ a: .2 })], { ts: 'one', hot: ['बरसों'], size: 170, at: [960, 540], mood: 'dread', e: .35, cam: push(960, 540, 1, 1.2, 2.4), gl: [[0, .15]] });
S('जब तुम सुबह उठते हो, वो पहले से जाग रहा होता है।', () => [...room({ col: '#a8c8e8', lit: [[0, .2], [2, 1]] }), shadeL({ x: 1380, y: 1160, s: 1.45, a: 1, rim: RED, rimA: .3 }, .45), bust({ x: 700, y: 1160, s: 1, rim: '#bcd8f0', lx: 1, hx: [[0, -20], [3, 40]] })], { hot: ['जाग'], at: [960, 190], mood: 'mystery', e: .32, tone: 'dawn', cam: pan(800, 1100, 540, 1.08, 5), tr: 'fade' });
S('जब तुम सोते हो, वो तब भी जाग रहा होता है।', () => [...black(), clock({ y: 430 }), shadeL({ x: 1000, y: 1250, s: 1.3, a: .9, rim: RED, rimA: .4 }, .55)], { hot: ['जाग'], at: [960, 860], size: 82, mood: 'dread', e: .38, cam: push(960, 500, 1, 1.1, 4), fl: 1 });
S('तुम उसे देख नहीं सकते।', () => [eye({ look: [[0, [-.6, 0]], [1, [.6, 0]], [2, [-.3, .1]]], blink: [2.6], veins: true, iris: '#5a8aa0' })], { ts: 'one', size: 150, at: [960, 900], mood: 'dread', e: .4, tr: 'whip', cam: push(960, 540, 1.1, 1.25, 3) });
S('पर तुम उसकी हर बात मानते हो।', () => [grad('#050506', '#14080a'), spot(960, 900, 500, '#ff6a6a', .18), floor(900, '#120a0c'), walker({ x: 960, y: 900, s: 1.1, arms: [[0, [.3, .3]], [1.5, [1.6, .4]], [3, [.4, 1.7]]], strings: [[0, 0], [1, 1]], jerk: 1, rim: RED }, .6)], { hot: ['मानते'], at: [960, 200], size: 96, mood: 'scheme', e: .42, cam: push(960, 500, 1, 1.12, 3.5) });
S('और सबसे अजीब बात ये है...', () => youFront({ wet: true, fa: .6, s: 1.5 }), { ts: 'small', mood: 'mystery', e: .35, tr: 'dip', trDur: .6, cam: push(960, 420, 1.05, 1.3, 4) });
S('तुम्हें लगता है, वो तुम्हारा अपना फ़ैसला है।', () => [...black(), mirror({ swap: 2.4, crackAt: 3.2 }), dust({ a: .15 })], { hot: ['फ़ैसला'], at: [960, 980], size: 70, mood: 'reveal', e: .45, cues: [{ at: 2.4, snd: 'sting', v: .5 }, { at: 3.2, snd: 'hit', v: .6 }], cam: push(960, 520, 1, 1.12, 4) });

/* ---------- 2. the phone ---------- */
S('चलो, एक छोटा खेल खेलते हैं।', () => [grad('#040506', '#0a0c10'), spot(960, 760, 700, '#bcd0ff', .2), table({ on: [[0, 0], [1.2, 0], [1.4, 1]] }, .5)], { ts: 'small', at: [960, 300], mood: 'scheme', e: .3, tr: 'fade', cam: push(960, 700, 1.1, 1.25, 3.5) });
S('पिछली बार तुमने फ़ोन कब उठाया था?', () => [...black(), phone({ x: 960, y: [[0, 1300], [1, 640]], s: 1.1, mode: 'lock', noteAt: 1.2 }), dust({ a: .2 })], { hot: ['फ़ोन'], at: [960, 130], size: 76, mood: 'scheme', e: .38, cam: push(960, 600, 1, 1.1, 3) });
S('किसी ज़रूरी काम से?', () => [...black(), phone({ x: 960, y: 560, s: 1.5, rot: .05, mode: 'feed', speed: 1600 })], { ts: 'one', size: 160, at: [960, 540], mood: 'scheme', e: .42, tr: 'whip' });
S('या सिर्फ़ ये देखने के लिए कि उसने कुछ डाला या नहीं?', () => [eye({ refl: '#d890c0', reflA: 1, look: [[0, [.1, .2]], [4, [.12, .25]]], pupil: [[0, .3], [2, .5]], iris: '#6a5a3a' })], { hot: ['उसने'], at: [960, 960], size: 64, mood: 'scheme', e: .45, cam: push(980, 560, 1.05, 1.3, 5) });
S('तुमने स्टोरी देखी।', () => [...black(), phone({ x: 960, y: 560, s: 1.35, mode: 'story', per: 1.2, glowCol: '#d890c0' })], { ts: 'side', at: [1260, 540], mood: 'scheme', e: .45, tr: 'zoom', cam: push(900, 540, 1, 1.1, 3) });
S('दो बार देखी।', () => [...black(), phone({ x: 900, y: 560, s: 1.6, rot: -.06, mode: 'story', per: .7, glowCol: '#d890c0' })], { ts: 'one', hot: ['दो'], at: [1450, 540], size: 160, mood: 'scheme', e: .5, tr: 'whip', cam: { keys: [[0, 900, 540, 1.1], [2, 900, 540, 1.2]], shake: .3 } });
S('फिर तीसरी बार, ये सोचकर कि शायद कुछ छूट गया हो।', () => youFront({ ph: 'story', fa: .8, fc: '#d890c0', s: 1.25, eyes: true }), { hot: ['तीसरी'], at: [960, 160], size: 70, mood: 'scheme', e: .5, cam: push(960, 520, 1, 1.18, 5) });
S('छूटा कुछ नहीं था।', () => [...black(), phone({ x: 960, y: 560, s: 1.3, mode: 'story', on: [[0, 1], [1.6, 0]], glowCol: '#d890c0' })], { ts: 'one', size: 150, at: [960, 920], mood: 'despair', e: .35, tr: 'dip', trDur: .4 });
S('छूटा सिर्फ़ तुम्हारा वक़्त था।', () => [grad('#03060a', '#081420'), timer({ from: 15300, rate: 900 }), dust({ a: .2 })], { hot: ['वक़्त'], at: [960, 820], size: 96, mood: 'despair', e: .4, cam: push(960, 520, 1, 1.12, 4) });
S('और इस बार भी...', () => youBack({ sa: 1, sx: 1150, hx: -30 }), { ts: 'small', at: [960, 920], mood: 'mystery', e: .35, tr: 'fade', cam: push(1000, 500, 1.05, 1.18, 3) });
S('उसने तुम्हें कुछ करने को कहा नहीं।', () => [...city({ seed: 5 }), shadeL({ x: 960, y: 1240, s: 1.7, a: 1, rim: RED, rimA: .55, hx: [[0, -30], [3, 30]] })], { at: [960, 160], size: 80, mood: 'mystery', e: .4, cam: push(960, 400, 1.1, 1.25, 4), fl: 1 });
S('उसने बस तुम्हारे कान में एक बात रख दी।', () => withShade({ sa: 1, sx: 1060, ss: 1.3, wh: 1, x: 760 }), { hot: ['कान'], at: [960, 140], size: 76, mood: 'scheme', e: .45, cues: [{ at: 1, snd: 'riser', dur: 2.2, v: .4 }], cam: push(900, 480, 1.25, 1.55, 4.5) });
S('"देख लो, एक बार और।"', () => [eye({ veins: true, refl: '#ff4a4a', pupil: [[0, .3], [1.5, .6]], iris: '#7a2a2a', open: [[0, .7], [1, 1]] })], { allHot: true, ts: 'one', size: 170, at: [960, 930], mood: 'dread', e: .6, tr: 'flash', gl: [[0, .3], [1.2, 1.5]], cues: [{ at: 0, snd: 'hit', v: .7 }], cam: { keys: [[0, 960, 540, 1.3], [2.5, 960, 540, 1.5]], shake: .4 } });

/* ---------- 3. the school day ---------- */
S('अब थोड़ा पीछे चलते हैं।', () => [...black(), film({ rev: true, speed: 900 })], { ts: 'small', at: [960, 920], mood: 'calm', e: .3, tr: 'whip', gl: [[0, .4]], tone: 'amber' });
S('याद करो, स्कूल का वो दिन।', () => [grad('#120a04', '#2a1a0c'), L(.15, (g, t) => { for (let i = 0; i < 4; i++) { const x = 140 + i * 470; const gr = g.createLinearGradient(x, 120, x, 620); gr.addColorStop(0, 'rgba(255,214,150,.75)'); gr.addColorStop(1, 'rgba(255,170,90,.3)'); g.fillStyle = gr; g.fillRect(x, 120, 330, 500); g.fillStyle = '#120a04'; g.fillRect(x + 160, 120, 12, 500); g.fillRect(x, 360, 330, 12); } }), L(.5, g => { g.save(); g.globalCompositeOperation = 'lighter'; g.transform(1, 0, .6, 1, 0, 0); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,190,110,.1)'; g.fillRect(-200 + i * 470, 620, 330, 460); } g.restore(); }, { blur: 10 }), floor(780, '#1a0e06'), L(.62, g => { g.fillStyle = '#080402'; for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 120 + i * 300 + r * 90, y = 860 + r * 130; g.fillRect(x, y, 220, 26); g.fillRect(x + 10, y + 26, 16, 120); g.fillRect(x + 194, y + 26, 16, 120); } }), walker({ x: 1000, y: 850, s: .7, rim: WARM }, .58), dust({ col: '#ffd8a0', a: .45, n: 70 })], { hot: ['स्कूल'], at: [960, 200], size: 90, mood: 'calm', e: .3, tone: 'amber', tr: 'fade', cam: pan(800, 1100, 520, 1.1, 5) });
S('रिज़ल्ट आया था।', () => [grad('#140c06', '#050302'), spot(960, 700, 700, '#ffd8a0', .3), card({ x: 960, y: [[0, 1500], [.7, 560]], s: 1, rot: [[0, .3], [.7, -.04]], marks: [97, 95, 96, 96], total: 96, name: 'तुम' })], { ts: 'side', at: [1340, 300], col: '#f4efe6', mood: 'calm', e: .35, tone: 'amber', cues: [{ at: .6, snd: 'chime', v: .5 }] });
S('तुम्हारे नंबर अच्छे थे। बहुत अच्छे।', () => [grad('#140c06', '#050302'), spot(960, 700, 700, '#ffd8a0', .3), card({ x: 960, y: 560, s: 1.3, rot: -.04, marks: [97, 95, 96, 96], total: 96, name: 'तुम' })], { hot: ['अच्छे'], at: [960, 980], size: 68, mood: 'hope', e: .4, tone: 'amber', cam: push(960, 760, 1, 1.5, 4) });
S('पर तुम ख़ुश नहीं थे।', () => [grad('#0a0604', '#020101'), floor(820, '#140a06'), spot(960, 830, 260, '#ffd8a0', .2), walker({ x: 960, y: 830, s: .75, arms: [.05, .05], rim: WARM }, .6)], { ts: 'one', size: 150, at: [960, 300], mood: 'despair', e: .3, tone: 'amber', tr: 'dip', trDur: .5, cam: push(960, 600, 1.3, 1.1, 3) });
S('क्योंकि किसी और के नंबर, दो ज़्यादा थे।', () => [grad('#140c06', '#050302'), card({ x: 640, y: 560, s: .95, rot: -.08, marks: [97, 95, 96, 96], total: 96, name: 'तुम' }), card({ x: 1280, y: 540, s: .95, rot: .06, marks: [98, 97, 98, 99], total: 98, name: 'वो', ring: '#b02020', stampAt: 2.4 })], { hot: ['दो', 'ज़्यादा'], at: [960, 960], size: 66, mood: 'scheme', e: .45, tone: 'amber', tr: 'wipe', cam: pan(700, 1250, 560, 1.12, 4.5), cues: [{ at: 2.4, snd: 'hit', v: .6 }] });
S('दो।', () => [...black(), glowAt(960, 540, 600, RED, .3)], { ts: 'one', allHot: true, size: 420, mood: 'dread', e: .55, tr: 'flash', dur: 1.4, cues: [{ at: 0, snd: 'boom', v: .7 }], cam: { keys: [[0, 960, 540, 1.2], [1.4, 960, 540, 1]], shake: .6 } });
S('उस दिन तुम्हारी जीत, हार में बदल गई।', () => [grad('#0a0806', '#020101'), card({ x: 960, y: 500, s: 1.0, rot: -.04, marks: [97, 95, 96, 96], total: 96, name: 'तुम', grey: true, ring: '#5a5a5a' }), L(.7, (g, t) => { const u = clamp((t - 1.4) / 1.2); if (u <= 0) return; g.strokeStyle = rgba('#000000', .85); g.lineWidth = 5; const r = rng(3); for (let i = 0; i < 8; i++) { let x = 960, y = 500, a = i / 8 * TAU; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - .5) * .7; x += Math.cos(a) * 90 * u; y += Math.sin(a) * 90 * u; g.lineTo(x, y); } g.stroke(); } })], { hot: ['हार'], at: [960, 980], size: 80, mood: 'despair', e: .42, cam: push(960, 560, 1, 1.15, 4) });
S('किसने बदली?', () => [grad('#0a0604', '#020101'), floor(820, '#140a06'), shadeL({ x: 1060, y: 1000, s: .9, a: [[0, 0], [1, .95]], rim: RED, rimA: .4 }, .5), walker({ x: 900, y: 830, s: .75, rim: WARM }, .6)], { ts: 'one', size: 170, at: [960, 220], mood: 'mystery', e: .4, tr: 'whip', cam: push(960, 600, 1.1, 1.25, 2.5) });
S('तुमने?', () => [grad('#0a0604', '#020101'), floor(820, '#140a06'), spot(960, 830, 260, '#ffd8a0', .3), walker({ x: 960, y: 830, s: .75, rim: WARM }, .6)], { ts: 'one', size: 200, at: [960, 300], mood: 'mystery', e: .4, dur: 1.5, cam: push(960, 620, 1.6, 1.8, 1.5) });
S('या उसने, जिसने कान में कहा था...', () => [grad('#0a0604', '#020101'), floor(820, '#140a06'), shadeL({ x: 1040, y: 1000, s: .95, a: 1, rim: RED, rimA: .5, hx: -60 }, .5), walker({ x: 900, y: 830, s: .75, rim: WARM }, .6), whisper({ from: [1000, 470], to: [905, 470] })], { hot: ['उसने'], at: [960, 180], size: 84, mood: 'scheme', e: .45, cam: push(940, 520, 1.2, 1.6, 4) });
S('"काफ़ी नहीं है। और चाहिए।"', () => [...black(), voidL({ R: [[0, 40], [2.4, 260]] })], { allHot: true, ts: 'one', size: 170, at: [960, 900], mood: 'swarm', e: .6, tr: 'flash', gl: [[0, .25], [1.4, 1.6]], cues: [{ at: 0, snd: 'hit', v: .7 }, { at: .3, snd: 'riser', dur: 2, v: .5 }], cam: { keys: [[0, 960, 540, 1], [2.6, 960, 540, 1.15]], shake: .35 } });
S('वो आवाज़ तब से कभी चुप नहीं हुई।', () => [...black(), wave({ amp: [[0, 30], [3, 120]] }), dust({ a: .2 })], { hot: ['चुप'], at: [960, 180], size: 84, mood: 'swarm', e: .5, buzz: .3, cam: push(960, 540, 1, 1.1, 4) });
S('पहले नंबर माँगती थी।', () => [...black(), stairs({ labels: ['नंबर', 'नौकरी', 'तनख़्वाह', 'घर', 'गाड़ी'], speed: .9 })], { hot: ['नंबर'], at: [960, 150], size: 90, mood: 'power', e: .5, tr: 'zoom', cam: push(1000, 500, 1, 1.1, 3) });
S('फिर नौकरी।', () => [...black(), stairs({ labels: ['नौकरी', 'तनख़्वाह', 'घर', 'गाड़ी', 'ज़िंदगी'], speed: 1.3 })], { ts: 'one', hot: ['नौकरी'], at: [960, 170], size: 150, mood: 'power', e: .55, dur: 1.6 });
S('फिर तनख़्वाह।', () => [...black(), stairs({ labels: ['तनख़्वाह', 'घर', 'गाड़ी', 'ज़िंदगी', 'और'], speed: 1.7, col: '#ff7a4a' })], { ts: 'one', hot: ['तनख़्वाह'], at: [960, 170], size: 150, mood: 'power', e: .6, dur: 1.6, cam: { shake: .2 } });
S('फिर वो घर, वो गाड़ी, वो ज़िंदगी, जो किसी और की तस्वीर में अच्छी लगती है।', () => [grad('#06040a', '#120a18'), frames(), dust({ a: .2, col: '#ffd8f0' })], { hot: ['तस्वीर'], at: [960, 540], size: 76, mood: 'scheme', e: .55, tr: 'whip', cam: push(960, 540, 1, 1.15, 6) });
S('जो भी तुम पाते गए, उसका पेट कभी नहीं भरा।', () => [...black(), voidL({ R: [[0, 200], [5, 300]], items: [{ text: 'नंबर', at: .3 }, { text: 'नौकरी', at: .9 }, { text: 'घर', at: 1.5 }, { text: 'गाड़ी', at: 2.1 }, { text: 'तनख़्वाह', at: 2.7 }, { text: 'तारीफ़', at: 3.3 }] })], { hot: ['पेट'], at: [960, 960], size: 76, mood: 'swarm', e: .6, buzz: .4, cam: push(960, 540, 1, 1.2, 5), pulse: RED });

/* ---------- 4. the night ---------- */
S('अब वो बात, जो तुमने किसी को नहीं बताई।', () => [...room({ col: '#7a9ac8', lit: .8, c0: '#04060a', c1: '#080c14' }), bust({ x: 960, y: 1140, s: 1.2, rim: '#8aaad8', lx: 1, hx: 20 }), rain()], { at: [960, 180], size: 80, mood: 'despair', e: .35, tone: 'storm', tr: 'dip', trDur: 1, cam: push(960, 540, 1, 1.15, 5) });
S('एक रात थी।', () => [...city({ seed: 21, top: '#020408', bot: '#0a1220' }), clock({ y: 300, s: .35 }), rain()], { ts: 'small', at: [960, 620], size: 72, mood: 'despair', e: .3, tone: 'storm', tr: 'fade', cam: push(960, 540, 1.15, 1.05, 3) });
S('कोई था, जिसे तुम खोना नहीं चाहते थे।', () => [...black(), ...hands([[0, 160], [8, 120]]), dust({ a: .2, col: '#a8b8ff' })], { ts: 'small', at: [960, 540], size: 56, mood: 'despair', e: .35, tone: 'divine', tr: 'fade', cam: push(960, 540, 1, 1.1, 5) });
S('उसने कहा था, "मुझे थोड़ी जगह चाहिए।"', () => [...black(), phone({ x: 960, y: 560, s: 1.35, mode: 'chat', msg: 'मुझे थोड़ी जगह चाहिए', at: 1.2, glowCol: '#8aa0ff' }), rain()], { hot: ['जगह'], ts: 'side', at: [1280, 540], w: 560, size: 72, col: '#f4efe6', mood: 'despair', e: .4, tone: 'storm', cam: push(960, 560, 1, 1.12, 4) });
S('और तुम्हारे अंदर कुछ हिल गया।', () => youFront({ fa: .4, s: 1.4, wet: true }), { hot: ['हिल'], at: [960, 180], size: 92, mood: 'dread', e: .5, tone: 'storm', cues: [{ at: 1.4, snd: 'boom', v: .6 }], cam: { keys: [[0, 960, 480, 1.2], [3, 960, 480, 1.3]], shake: .5 }, pulse: '#6a8aff' });
S('वो आवाज़ फिर आई।', () => [...city({ seed: 21, top: '#020408', bot: '#0a1220' }), shadeL({ x: 960, y: 1250, s: [[0, 1.2], [3, 1.8]], a: [[0, 0], [1, 1]], rim: RED, rimA: .6 }), rain()], { ts: 'one', size: 170, at: [960, 260], mood: 'dread', e: .55, tone: 'storm', tr: 'flash', fl: 1 });
S('इस बार धीमी नहीं थी।', () => [...black(), wave({ amp: [[0, 120], [2, 300]], col: '#ff3a3a' })], { hot: ['धीमी'], at: [960, 170], size: 96, mood: 'war', e: .65, tone: 'storm', cam: { shake: .7 }, gl: [[1.4, 1.7]] });
S('"मत जाने दो। फ़ोन करो। एक बार और। बस एक बार।"', () => montage([() => [...black(), phone({ x: 960, y: 560, s: 1.4, mode: 'call', count: 1, glowCol: '#7affb0' })], () => [eye({ veins: true, refl: '#7affb0', iris: '#7a2a2a', pupil: .6 })], () => [...black(), shadeL({ x: 960, y: 1300, s: 1.9, a: 1, rim: RED, rimA: .7 })]], .4), { allHot: true, ts: 'one', size: 170, at: [960, 930], mood: 'war', e: .75, tone: 'storm', tr: 'cut', gl: [[0, .2], [1.5, 1.7], [3, 3.2]], cam: { shake: .5 } });
S('तुमने फ़ोन किया।', () => [...black(), phone({ x: 960, y: 560, s: 1.4, mode: 'call', count: 1, glowCol: '#7affb0' }), rain()], { ts: 'side', col: '#f4efe6', at: [1300, 540], mood: 'dread', e: .55, tone: 'storm', cam: push(960, 560, 1, 1.12, 3) });
S('एक बार।', () => [...black(), calls({ count: 1 })], { ts: 'one', at: [960, 820], size: 140, mood: 'dread', e: .55, tone: 'storm', dur: 1.4 });
S('दस बार।', () => [...black(), calls({ count: [[0, 2], [1, 10]] })], { ts: 'one', hot: ['दस'], at: [960, 820], size: 160, mood: 'war', e: .65, tone: 'storm', dur: 1.5, cam: { shake: .3 } });
S('सौ बार।', () => [...black(), calls({ count: [[0, 10], [1.2, 100]] })], { ts: 'one', allHot: true, at: [960, 540], size: 260, mood: 'war', e: .8, tone: 'storm', dur: 1.8, cam: { shake: .8 }, gl: [[.6, 1.2]], cues: [{ at: .1, snd: 'hit', v: .7 }] });
S('और जितना तुमने पकड़ा,', () => [...black(), hand({ x: [[0, 520], [2.5, 700]], y: 600, s: .78, rot: -.3, curl: [[0, .1], [2, .9]] }), hand({ x: [[0, 1400], [2.5, 1280]], y: 470, s: .78, rot: .32, flip: true }), dust({ a: .2, col: '#a8b8ff' })], { ts: 'small', at: [960, 920], mood: 'despair', e: .45, tone: 'divine', tr: 'fade', trDur: .5, cam: push(960, 540, 1.05, 1.2, 3) });
S('वो उतना दूर होता गया।', () => [...black(), hand({ x: 700, y: 600, s: .78, rot: -.3, curl: .9 }), hand({ x: [[0, 1280], [3, 1900]], y: [[0, 470], [3, 380]], s: [[0, .78], [3, .5]], rot: .32, flip: true, a: [[0, 1], [3, .1]] }), dust({ a: .2, col: '#a8b8ff' })], { hot: ['दूर'], ts: 'small', at: [960, 920], size: 64, mood: 'despair', e: .4, tone: 'divine', cam: pan(900, 1100, 540, 1.1, 4) });
S('तुम्हें याद है, उस रात तुमने क्या सोचा था?', () => [...youFront({ fa: .5, s: 1.3, wet: true, seed: 21 }), rain()], { at: [960, 170], size: 80, mood: 'despair', e: .4, tone: 'storm', tr: 'dip', trDur: .6, cam: push(960, 500, 1, 1.15, 4.5) });
S('"मैं उसे इतना चाहता हूँ, फिर वो समझता क्यों नहीं?"', () => [...youFront({ ph: 'call', fa: .8, fc: '#7affb0', s: 1.2, eyes: true, seed: 21 }), rain()], { ts: 'small', at: [960, 140], size: 58, mood: 'despair', e: .45, tone: 'storm', cam: push(960, 480, 1.1, 1.3, 5) });
S('पर सच ये है...', () => [...black(), glowAt(960, 540, 500, RED, .12)], { ts: 'side', at: [1240, 540], mood: 'reveal', e: .4, tr: 'dip', trDur: .4, cues: [{ at: .2, snd: 'gong', v: .4 }] });
S('उस रात तुम उसे नहीं चाह रहे थे।', () => [...black(), hand({ x: 700, y: 600, s: .78, rot: -.3, curl: .6 }), L(.62, (g, t) => { g.strokeStyle = rgba('#e8e0d0', .5 * clamp(t / 1.5)); g.lineWidth = 2; [[640, 560], [770, 520], [820, 600]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40, -300); g.stroke(); }); }), dust({ a: .2, col: '#a8b8ff' })], { hot: ['नहीं'], at: [1240, 540], w: 760, size: 80, ts: 'side', col: '#f4efe6', mood: 'reveal', e: .45, tone: 'divine', cam: push(800, 520, 1, 1.15, 4) });
S('तुम उस आवाज़ की बात मान रहे थे।', () => [grad('#050506', '#14080a'), floor(900, '#120a0c'), shadeL({ x: 960, y: 520, s: 1.1, a: 1, rim: RED, rimA: .5 }, .4), walker({ x: 960, y: 900, s: 1, arms: [[0, [.4, 1.6]], [1.5, [1.7, .3]], [3, [.5, 1.5]]], strings: 1, jerk: 1, rim: RED, strCol: '#ff8a8a' }, .6)], { hot: ['आवाज़'], at: [960, 1000], size: 72, mood: 'dread', e: .55, cam: push(960, 600, 1.05, 1.2, 4) });

/* ---------- 5. who is he ---------- */
S('अब तुम पूछोगे, "तू है कौन?"', () => youBack({ sa: [[0, .3], [2, 1]], sx: 1300, hx: [[0, 0], [1.5, 70]] }), { hot: ['कौन'], at: [960, 170], size: 92, mood: 'mystery', e: .5, tr: 'whip', cam: pan(900, 1150, 520, 1.12, 3.5) });
S('पहले ये सुनो।', () => [...black(), dust({ a: .15, col: '#ffffff' })], { ts: 'small', at: [960, 540], size: 66, mood: 'mystery', e: .3, tr: 'dip', trDur: .4, dur: 2 });
S('वो हर इंसान के साथ रहता है।', () => [...city({ seed: 31, warm: true }), floor(880, '#0a0e12'), ...[0, 1, 2, 3, 4, 5].map(i => walker({ x: [[0, -200 + i * 420], [8, -200 + i * 420 + (i % 2 ? 260 : -260)]], y: 880 + (i % 2) * 30, s: .62 + (i % 3) * .06, walk: 1.2 + i * .1, rim: WARM }, .6)), ...[0, 1, 2, 3, 4, 5].map(i => shadeL({ x: [[0, -140 + i * 420], [8, -140 + i * 420 + (i % 2 ? 260 : -260)]], y: 900, s: .45, a: .9, rim: RED, rimA: .3, blur: 5 }, .55))], { hot: ['हर'], at: [960, 180], size: 86, mood: 'swarm', e: .45, tone: 'night', tr: 'fade', cam: pan(800, 1100, 600, 1.05, 5) });
S('किसी के पास ज़्यादा।', () => [grad('#050608', '#0c0a0c'), floor(880, '#100a0c'), shadeL({ x: 1060, y: 950, s: 1.2, a: 1, rim: RED, rimA: .5 }, .5), walker({ x: 900, y: 880, s: .7, rim: WARM }, .6)], { ts: 'one', hot: ['ज़्यादा'], size: 150, at: [960, 200], mood: 'swarm', e: .5, dur: 1.8 });
S('किसी के पास कम।', () => [grad('#050608', '#0c0a0c'), floor(880, '#100a0c'), shadeL({ x: 1000, y: 900, s: .3, a: .8, rim: RED, rimA: .5 }, .5), walker({ x: 900, y: 880, s: .7, rim: WARM }, .6)], { ts: 'one', size: 150, at: [960, 200], mood: 'swarm', e: .45, dur: 1.8, tr: 'whip' });
S('कुछ लोगों में वो इतना बड़ा हो जाता है', () => [grad('#050608', '#100608'), floor(900, '#100608'), shadeL({ x: 980, y: [[0, 1000], [4, 1250]], s: [[0, .5], [4, 2.1]], a: 1, rim: RED, rimA: .55 }, .5), walker({ x: 960, y: 900, s: .55, rim: WARM }, .6)], { hot: ['बड़ा'], at: [960, 160], size: 86, mood: 'power', e: .6, buzz: .4, cues: [{ at: .2, snd: 'riser', dur: 3.5, v: .5 }], cam: push(960, 600, 1.2, 1, 4) });
S('कि वो इंसान ही नहीं रहते।', () => [grad('#050608', '#100608'), floor(900, '#100608'), shadeL({ x: 980, y: 1250, s: 2.1, a: 1, rim: RED, rimA: .55 }, .5), walker({ x: 960, y: 900, s: .55, a: [[0, 1], [2.5, 0]], rim: WARM }, .6), L(.62, (g, t) => { const u = clamp((t - .6) / 2.4); if (u <= 0) return; const r = rng(8); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const x = 960 + (r() - .5) * 90 + (r() - .3) * 400 * u, y = 640 + r() * 260 - u * 300 * r(); g.fillStyle = rgba(WARM, .7 * (1 - u)); g.fillRect(x, y, 3, 3); } g.restore(); })], { hot: ['इंसान'], at: [960, 160], size: 92, mood: 'dread', e: .6 });
S('वो सिर्फ़ उस आवाज़ का हाथ-पैर बनकर रह जाते हैं।', () => [grad('#050506', '#14080a'), floor(900, '#120a0c'), ...[600, 960, 1320].map((x, k) => walker({ x, y: 900, s: .8, arms: [[0, [.3 + k * .4, 1.5]], [1.2, [1.6, .3 + k * .3]], [2.4, [.4, 1.6]], [3.6, [1.5, .5]]], strings: 1, jerk: 1, rim: RED, strCol: '#ff8a8a' }, .6))], { hot: ['हाथ-पैर'], at: [960, 170], size: 80, mood: 'swarm', e: .6, cam: push(960, 600, 1.1, 1, 4) });
S('इतिहास में जिसने भी सब कुछ दाँव पर लगा दिया,', () => [...black(), film({ speed: 260 })], { hot: ['दाँव'], at: [960, 130], size: 70, mood: 'power', e: .55, tone: 'amber', tr: 'wipe', fl: 1 });
S('हर बार, उसके पीछे यही था।', () => [...black(), film({ speed: 120, shade: true })], { hot: ['यही'], at: [960, 960], size: 84, mood: 'reveal', e: .55, tone: 'amber', cam: push(700, 560, 1.1, 1.45, 4), cues: [{ at: 1.6, snd: 'sting', v: .4 }] });
S('वो कहता है कि वो तुम्हारा सबसे बड़ा सहारा है।', () => [...city({ seed: 41, warm: true }), glowAt(1100, 500, 700, WARM, .25, .3), shadeL({ x: 1180, y: 1120, s: 1.4, a: 1, rim: WARM, rimA: .55, hx: -50 }), bust({ x: 760, y: 1130, s: 1, rim: WARM, lx: 1 })], { hot: ['सहारा'], at: [960, 160], size: 80, mood: 'scheme', e: .45, tone: 'dusk', tr: 'fade', cam: push(960, 520, 1, 1.1, 5) });
S('वो तुम्हें ताक़त देता है, तुम्हें भूखा रखता है, जगाए रखता है।', () => montage([() => [...youFront({ fa: .9, fc: '#ff7a4a', rim: '#ff7a4a', s: 1.4 }), pulse('#ff4a2a', .3, 2)], () => [...black(), clock({ y: 520, m: '41' })], () => [eye({ veins: true, iris: '#7a3a2a', pupil: .7, refl: '#ff6a4a' })], () => [...black(), stairs({ speed: 2.4, col: '#ff7a4a' })]], .55), { hot: ['ताक़त', 'भूखा', 'जगाए'], size: 76, at: [960, 980], mood: 'power', e: .7, buzz: .3, cam: { shake: .3 } });
S('और तुम सोचते हो, "यही तो मेरी ताक़त है।"', () => [grad('#08040a', '#1a0a08'), stairs({ speed: .25, col: '#ffb070' }), glowAt(1100, 200, 800, WARM, .2)], { ts: 'small', at: [960, 150], hot: ['ताक़त'], size: 60, mood: 'triumph', e: .55, cam: push(1100, 400, 1, 1.12, 4) });
S('पर एक बात उसने तुम्हें आज तक नहीं बताई।', () => [...city({ seed: 5 }), shadeL({ x: 960, y: 1300, s: 2, a: 1, rim: RED, rimA: .5, hx: [[0, 40], [4, -40]] })], { hot: ['नहीं'], at: [960, 150], size: 78, mood: 'mystery', e: .45, tr: 'dip', trDur: .5, fl: 1, cam: push(960, 400, 1.15, 1.3, 4.5) });
S('वो ताक़त देता नहीं है। वो ताक़त उधार लेता है।', () => [...black(), orbs({ items: [{ text: 'ताक़त', x: 960, at: .2, col: '#ffb070' }], drainAt: 2.4, to: [960, -200] })], { hot: ['उधार'], at: [960, 200], size: 80, mood: 'reveal', e: .55, cues: [{ at: 2.4, snd: 'riser', dur: 1.5, v: .4 }] });
S('और ब्याज में तुम्हारी नींद, तुम्हारे रिश्ते और तुम्हारा सुकून ले जाता है।', () => [...black(), shadeL({ x: 960, y: 520, s: .8, a: 1, rim: RED, rimA: .5 }, .4), orbs({ items: [{ text: 'नींद', x: 520, at: .9, col: '#8ab0ff' }, { text: 'रिश्ते', x: 960, at: 1.9, col: '#ff9ab0' }, { text: 'सुकून', x: 1400, at: 3.2, col: '#9affc8' }], drainAt: 4.2, to: [960, 200] })], { hot: ['ब्याज'], at: [960, 120], size: 66, mood: 'despair', e: .55, cam: push(960, 540, 1, 1.08, 6) });

/* ---------- 6. the name ---------- */
S('तुम जानना चाहते हो, मेरा नाम?', () => [...black(), shadeL({ x: 960, y: 1300, s: [[0, 1.6], [4, 1.9]], a: [[0, 0], [1.5, 1]], rim: RED, rimA: .7 }), dust({ a: .15 })], { ts: 'side', at: [1300, 540], w: 560, size: 84, mood: 'reveal', e: .4, tr: 'dip', trDur: 1, cam: push(960, 420, 1, 1.15, 4) });
S('तुम मुझे बहुत नामों से बुलाते हो।', () => [...black(), mirror({}), dust({ a: .15 })], { at: [960, 980], size: 70, mood: 'mystery', e: .45 });
S('कभी "जुनून"।', () => [...black(), mirror({ crackAt: .4 })], { ts: 'one', hot: ['जुनून'], size: 200, mood: 'reveal', e: .5, tr: 'flash', dur: 1.6, cues: [{ at: .4, snd: 'hit', v: .5 }] });
S('कभी "प्यार"।', () => [...black(), ...hands([[0, 60], [8, 60]])], { ts: 'one', hot: ['प्यार'], size: 200, mood: 'reveal', e: .5, tr: 'flash', dur: 1.6, x: { tone: 'divine' } });
S('कभी "मेहनत"।', () => [...black(), stairs({ speed: 1.5 })], { ts: 'one', hot: ['मेहनत'], size: 200, mood: 'reveal', e: .55, tr: 'flash', dur: 1.6 });
S('कभी "मेरी ज़िम्मेदारी"।', () => [...room({ col: '#ffb870', lit: .7 }), bust({ x: 960, y: 1150, s: 1.1, rim: WARM, lx: -1 })], { ts: 'one', hot: ['ज़िम्मेदारी'], size: 170, mood: 'reveal', e: .55, tr: 'flash', dur: 2 });
S('पर मेरा असली नाम...', () => [...black(), glowAt(960, 540, 800, RED, [[0, 0], [2.5, .2]])], { ts: 'small', at: [960, 540], size: 70, mood: 'mystery', e: .3, tr: 'dip', trDur: .5, cues: [{ at: .2, snd: 'riser', dur: 2.4, v: .6 }], cam: push(960, 540, 1, 1.2, 3) });
S('Obsession।', () => [...black(), glowAt(960, 540, 900, RED, .35), voidL({ R: [[0, 600], [2.5, 520]], glow: .7 }, .3)], { ts: 'one', allHot: true, size: 300, jit: 1, mood: 'reveal', e: .9, tr: 'flash', dur: 2.6, gl: [[0, .5], [1.2, 1.4], [2, 2.2]], glk: 1.4, cues: [{ at: 0, snd: 'boom', v: .9 }, { at: 0, snd: 'gong', v: .6 }], cam: { keys: [[0, 960, 540, 1.25], [2.6, 960, 540, 1]], shake: .6 } });
S('मैं वही हूँ, जो तुम्हारे साथ रहता है।', () => youBack({ sa: 1, sx: 1260 }), { hot: ['साथ'], at: [960, 170], size: 84, mood: 'dread', e: .55, tr: 'fade', cam: push(1050, 480, 1.1, 1.25, 4) });
S('और अब तक मैंने जो बोला, वो सब तुम्हारा ही सच था।', () => montage([() => [...black(), phone({ x: 960, y: 560, s: 1.3, mode: 'story' })], () => [grad('#140c06', '#050302'), card({ x: 960, y: 490, s: .95, rot: .05, marks: [98, 97, 98, 99], total: 98, name: 'वो', ring: '#b02020' })], () => [...black(), calls({ count: 60 })], () => [...black(), ...hands([[0, 300], [8, 300]])], () => [eye({ veins: true, iris: '#5a8aa0' })]], .5), { hot: ['सच'], at: [960, 970], size: 76, mood: 'reveal', e: .6, gl: [[0, .2]], cam: { shake: .2 } });

/* ---------- 7. his secret ---------- */
S('पर एक राज़ है।', () => [...black(), voidL({ R: 120, glow: [[0, .3], [2, .7]] })], { ts: 'side', at: [1300, 540], mood: 'mystery', e: .35, tr: 'dip', trDur: .6, cam: push(960, 540, 1.2, 1, 3) });
S('जो मैं तुम्हें कभी नहीं बताता।', () => [...black(), voidL({ R: 140, glow: .6 }), whisper({ from: [960, 540], to: [1800, 300], col: '#ff8a6a' })], { at: [960, 900], size: 80, mood: 'mystery', e: .4 });
S('मैं तभी तक ज़िंदा हूँ, जब तक तुम मुझे खिलाते रहो।', () => [...black(), voidL({ R: [[0, 150], [5, 220]], items: [0, 1, 2, 3, 4].map(k => ({ text: ['स्टोरी', 'प्रोफ़ाइल', 'यादें', 'कॉल', 'चैट'][k], at: .4 + k * .8 })) }), phone({ x: 300, y: 820, s: .6, rot: .3, mode: 'feed', speed: 700 })], { hot: ['खिलाते'], at: [960, 130], size: 76, mood: 'swarm', e: .55, buzz: .3, cam: push(960, 540, 1, 1.1, 5) });
S('हर बार जब तुम किसी की प्रोफ़ाइल खंगालते हो,', () => [...black(), phone({ x: 960, y: 560, s: 1.4, mode: 'profile', speed: 520, glowCol: '#d890c0' }), dust({ a: .15 })], { hot: ['प्रोफ़ाइल'], ts: 'side', at: [1220, 540], w: 620, size: 72, col: '#f4efe6', mood: 'scheme', e: .5, tr: 'zoom', cam: push(900, 540, 1, 1.12, 4) });
S('मैं एक निवाला खाता हूँ।', () => [...black(), voidL({ R: [[0, 200], [1.3, 200], [1.6, 270]], items: [{ text: 'प्रोफ़ाइल', at: 0, dur: 1.4, a: 2 }] })], { hot: ['निवाला'], at: [960, 920], size: 96, mood: 'swarm', e: .6, cues: [{ at: 1.4, snd: 'boom', v: .5 }], cam: { keys: [[0, 960, 540, 1], [1.4, 960, 540, 1.05], [1.7, 960, 540, 1.15, 'spring']], shake: .25 } });
S('हर बार जब तुम बीती बात दोहराते हो,', () => [...black(), film({ rev: true, speed: 500, shade: true })], { hot: ['बीती'], at: [960, 130], size: 80, mood: 'scheme', e: .5, tone: 'amber', gl: [[.8, 1]] });
S('मैं और बड़ा हो जाता हूँ।', () => [...black(), voidL({ R: [[0, 270], [2.4, 470]] })], { hot: ['बड़ा'], at: [960, 960], size: 100, mood: 'war', e: .75, cam: { keys: [[0, 960, 540, 1], [2.4, 960, 540, 1.2]], shake: .6 }, pulse: RED });
S('और जिस दिन तुम फ़ोन उठाओगे... और रख दोगे,', () => [grad('#06040a', '#0c0806'), table({ lift: [[0, 0], [1, 1], [2.6, 1], [3.6, 0]], flip: [[0, 0], [2.8, 0], [3.4, 1]], on: 1, handK: [[0, 1400], [.8, 560], [3.6, 760], [4.4, 1400]] }), spot(960, 860, 600, '#ffd0a0', .14)], { hot: ['रख'], at: [960, 160], size: 80, mood: 'hope', e: .45, tone: 'hall', tr: 'fade', cam: push(960, 700, 1.15, 1.25, 4.5) });
S('जिस दिन तुम कहोगे, "आज नहीं"...', () => [grad('#06040a', '#0c0806'), table({ flip: 1, on: 0 }), spot(960, 860, 600, '#ffd0a0', [[0, .1], [3, .3]])], { hot: ['नहीं'], at: [960, 220], size: 96, mood: 'hope', e: .45, cam: push(960, 760, 1.3, 1.2, 4) });
S('मैं उसी दिन से भूखा मरना शुरू हो जाता हूँ।', () => [...black(), voidL({ R: [[0, 300], [4, 60]], glow: [[0, 1], [4, .1]], col: '#c04020', cracks: [[0, 0], [3, 1]] })], { hot: ['भूखा'], at: [960, 940], size: 80, mood: 'hope', e: .5, cues: [{ at: 3, snd: 'chime', v: .5 }], cam: push(960, 540, 1, 1.15, 5) });
S('बस इतना ही।', () => [...room({ col: '#ffd8a0', lit: [[0, .3], [2, 1]], c0: '#0c0806', c1: '#1a120a' }), bust({ x: 900, y: 1150, s: 1, rim: '#ffd8a0', lx: 1 })], { ts: 'small', at: [960, 540], size: 66, mood: 'hope', e: .35, tone: 'dawn', tr: 'glow', cam: push(960, 540, 1, 1.08, 3) });
S('ना कोई जादू, ना कोई जंग।', () => [...room({ col: '#ffd8a0', lit: 1, c0: '#0c0806', c1: '#1a120a', sx: 700 }), dust({ col: '#ffe0b0', a: .5, n: 80 })], { at: [960, 540], size: 96, col: '#fff3dc', mood: 'hope', e: .4, tone: 'dawn', cam: pan(800, 1100, 540, 1.1, 4) });
S('सिर्फ़ एक छोटा-सा "नहीं।"', () => [grad('#120c06', '#2a1a0a'), glowAt(960, 540, 900, '#ffd8a0', .3), table({ flip: 1, on: 0 }), dust({ col: '#ffe0b0', a: .5, n: 60 })], { hot: [], at: [960, 360], size: 120, col: '#fff3dc', mood: 'hope', e: .5, tone: 'dawn', cues: [{ at: 1.8, snd: 'bell', n: 24, v: .6 }], cam: push(960, 500, 1, 1.12, 4) });

/* ---------- 8. the twist ---------- */
S('अब तुम सोच रहे हो, "ठीक है, मैं आज से छोड़ दूँगा।"', () => youFront({ warm: true, rim: WARM, fc: '#ffd8a0', fa: .6, seed: 41 }), { ts: 'small', at: [960, 140], size: 60, mood: 'hope', e: .4, tone: 'dusk', tr: 'fade', cam: push(960, 500, 1, 1.1, 5) });
S('पर एक बात बताओ...', () => [...black()], { ts: 'side', at: [1240, 540], mood: 'mystery', e: .35, tr: 'cut', dur: 2, cues: [{ at: 0, snd: 'hit', v: .5 }] });
S('तुम ये पूरा वीडियो क्यों देख रहे हो?', () => [player({ p: [[0, .9], [4, .93]], dim: .55 })], { hot: ['वीडियो'], at: [960, 520], size: 86, mood: 'mystery', e: .45, cam: push(960, 540, 1.2, 1, 4) });
S('तुम्हारे पास और भी काम थे।', () => [player({ p: .94, dim: .55 }), L(.7, (g, t) => { ['बिल भरना', 'माँ को फ़ोन', 'नींद', 'कल की तैयारी'].forEach((s, k) => { const u = EASE.back(clamp((t - .3 - k * .5) / .4)); if (u <= 0) return; g.save(); g.globalAlpha = u; orr(g, 1380, 160 + k * 110, 460, 90, 16); g.fillStyle = 'rgba(30,30,36,.92)'; g.fill(); TX(g, s, 1610, 205 + k * 110, 34, '#fff'); g.restore(); }); })], { at: [700, 540], w: 760, size: 76, mood: 'mystery', e: .45 });
S('पर तुम रुके रहे।', () => [eye({ refl: '#ffffff', pupil: .45, iris: '#4a8ad0', blink: [1.6] })], { ts: 'one', size: 150, at: [960, 900], mood: 'mystery', e: .45, tr: 'whip', cam: push(960, 540, 1.1, 1.3, 2.5) });
S('आख़िर तक।', () => [player({ p: [[0, .96], [2, .995]], dim: .55 })], { ts: 'one', size: 170, at: [960, 520], mood: 'mystery', e: .5, dur: 1.8 });
S('तुम्हें जानना था, "आगे क्या होगा?"', () => [...black(), L(.6, (g, t) => TX(g, '?', 960, 560, 700, rgba('#ffffff', .07 + .03 * Math.sin(t * 4)), { f: 't' }))], { hot: ['आगे'], at: [960, 540], size: 96, mood: 'mystery', e: .5, cam: push(960, 540, 1, 1.15, 4) });
S('तो एक बात बता दूँ...', () => [...city({ seed: 5 }), shadeL({ x: 960, y: 1300, s: 1.8, a: 1, rim: RED, rimA: .45 })], { ts: 'small', at: [960, 980], size: 60, mood: 'reveal', e: .4, tr: 'dip', trDur: .6, cam: push(960, 420, 1.2, 1.35, 3) });
S('ये आवाज़ मेरी नहीं थी।', () => [...city({ seed: 5 }), shadeL({ x: 960, y: 1300, s: 1.8, a: [[0, 1], [2.5, 0]], rim: RED, rimA: .45 }), L(.6, (g, t) => { const u = clamp((t - .4) / 2.4); if (u <= 0) return; const r = rng(4); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 160; i++) { const x = 960 + (r() - .5) * 900, y = 300 + r() * 900 - u * 500 * r(); g.fillStyle = rgba(RED, .7 * (1 - u) * Math.min(1, u * 4)); g.fillRect(x, y, 3, 3); } g.restore(); })], { hot: ['मेरी'], at: [960, 150], size: 96, mood: 'reveal', e: .55, cues: [{ at: .3, snd: 'sting', v: .5 }] });
S('ये वही थी, जो अभी तुमसे कह रही है...', () => [...black(), glowAt(960, 540, 700, '#4a6aff', [[0, 0], [3, .18]])], { ts: 'small', at: [960, 540], size: 64, mood: 'mystery', e: .35, tr: 'dip', trDur: .8, cam: push(960, 540, 1, 1.15, 4) });
S('"बस एक वीडियो और देख लो।"', () => [player({ p: .999, next: 0, per: .8 })], { hot: ['वीडियो'], at: [960, 960], size: 84, mood: 'mystery', e: .4, tr: 'cut', cues: [{ at: 0, snd: 'chime', v: .5 }] });

const STORY = {
  title: 'वो जो तुम्हारे साथ रहता है (Obsession)', ending: 2.6, fadeIn: .6, autoCam: true, handheld: 1, minShot: 1.3, target: 360,
  music: { root: 'C#', bpm: 66, seed: 29, level: .9 },
  shots: SH,
};
VIDEO3(STORY);
