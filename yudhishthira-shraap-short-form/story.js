/* Yudhishthira's curse on women (Kunti's secret about Karna): 9:16 Short on engine3.
   Staging rule for Shorts: the visible column is x 656..1264 of the 1920 scene; every subject stays inside it.
   Look: Ganga ghat at rose-violet dusk (steps, reeds, diyas), brothers waist-deep in the river, Kunti's secret shown as a golden light. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const GOLDC = '#f0cf7a';
const K = (a, b, c) => [[0, a[0], a[1], a[2], 'io'], [c, b[0], b[1], b[2], 'io']];
/* ---------- new scene pieces (this video only) ---------- */
/* swaying reeds with cat-tail heads */
const reeds = (o = {}) => L(o.d ?? .3, (g, t) => {
  const r = rng(o.seed || 3), n = o.n || 14; g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = lerp(o.x0, o.x1, r()), h = (o.h || 420) * (.6 + r() * .6), lean = (r() - .5) * 80, sw = Math.sin(t * .9 + i * 1.7) * 9 * (o.sway ?? 1), y = o.y;
    g.strokeStyle = o.color || '#4a3030'; g.lineWidth = (o.w || 5) * (.7 + r() * .6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * .3 + sw * .3, y - h * .5, x + lean + sw, y - h); g.stroke();
    if (r() < .75) { g.fillStyle = o.tip || '#2a1a1c'; g.beginPath(); g.ellipse(x + lean + sw, y - h + 20, 7 * (o.w || 5) / 5, 26 * (o.w || 5) / 5, (lean + sw) * .007, 0, TAU); g.fill(); }
    if (o.rim) { g.strokeStyle = rgba(o.rim, .45); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 2, y); g.quadraticCurveTo(x + lean * .3 + sw * .3 + 2, y - h * .5, x + lean + sw + 2, y - h); g.stroke(); }
  }
  g.restore();
});
/* stone ghat steps going down to the river */
const steps = (o = {}) => L(o.d ?? .4, (g, t) => {
  const y0 = o.y0 ?? 700, n = o.n ?? 5, h = o.h ?? 40, xL = o.xL ?? 360, xR = o.xR ?? 1560;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * h, pad = i * 26;
    let gr = g.createLinearGradient(0, y, 0, y + h * .56); gr.addColorStop(0, o.top0 || '#e4a47c'); gr.addColorStop(1, o.top1 || '#b97a62'); g.fillStyle = gr; g.fillRect(xL - pad, y, xR - xL + pad * 2, h * .56);
    gr = g.createLinearGradient(0, y + h * .56, 0, y + h); gr.addColorStop(0, o.ris0 || '#80504e'); gr.addColorStop(1, o.ris1 || '#4a3040'); g.fillStyle = gr; g.fillRect(xL - pad, y + h * .56, xR - xL + pad * 2, h * .44);
    g.fillStyle = 'rgba(255,230,190,.35)'; g.fillRect(xL - pad, y, xR - xL + pad * 2, 2.5);
    g.strokeStyle = 'rgba(60,30,40,.28)'; g.lineWidth = 2; for (let k = 0; k < 22; k++) { const x = xL - pad + ((k * 97 + i * 53) % (xR - xL + pad * 2)); g.beginPath(); g.moveTo(x, y + h * .56); g.lineTo(x, y + h); g.stroke(); }
  }
});
/* water in front of the standing brothers: hides their legs, ripples around them. o: y (surface), rings:[x,...] */
const waterFront = (o) => L(o.d ?? .605, (g, t) => {
  const y = o.y, gr = g.createLinearGradient(0, y - 6, 0, y + 380); gr.addColorStop(0, rgba(o.c0 || '#a07a98', .9)); gr.addColorStop(.18, rgba(o.c0 || '#7a5a8a', .94)); gr.addColorStop(1, rgba(o.c1 || '#2a2040', .98));
  g.fillStyle = gr; g.beginPath(); g.moveTo(-900, y + 900); for (let x = -900; x <= 2800; x += 40) g.lineTo(x, y + Math.sin(x * .02 + t * 1.6) * 3.5 + Math.sin(x * .007 - t) * 3); g.lineTo(2800, y + 900); g.closePath(); g.fill();
  g.strokeStyle = rgba('#ffe6c0', .75); g.lineWidth = 3; g.beginPath(); for (let x = -900; x <= 2800; x += 40) { const yy = y + Math.sin(x * .02 + t * 1.6) * 3.5 + Math.sin(x * .007 - t) * 3; x === -900 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke();
  (o.rings || []).forEach((x, i) => { for (let k = 0; k < 2; k++) { const u = ((t * .35 + i * .31 + k * .5) % 1); g.strokeStyle = rgba('#ffe6c0', .5 * (1 - u)); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 6, 40 + u * 120, 7 + u * 16, 0, 0, TAU); g.stroke(); } });
  const r = rng(11); g.lineCap = 'round'; for (let i = 0; i < 40; i++) { const u = r(), yy = y + 14 + u * u * 300, w = 20 + r() * 90, x = -600 + r() * 3000 + Math.sin(t * .6 + i) * 18; g.strokeStyle = rgba('#ffe0b8', (.12 + r() * .25) * (.6 + .4 * Math.sin(t * 1.4 + i * 1.9))); g.lineWidth = 2 + u * 2; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
});
/* the whole ghat: dusk sky, low sun, far trees, steps, river, reeds, diyas */
const ghat = (o = {}) => [
  FX.sky(o.tone || 'rose', { stars: o.stars ?? 36, glow: { x: 960, y: o.sy ?? 600, r: 1000, a: o.ga ?? .75, color: o.gc || '#ffc08a' } }),
  FX.clouds({ y: 230, d: .1, n: 8, col: o.cl || ['#ecbab0', '#7a5a78'], a: .6, speed: 5, seed: 3 }),
  FX.sun(960, o.sy ?? 600, 62, .04, { color: '#ffe4b8' }),
  FX.ridge({ y: 700, amp: 70, c1: o.r1 || '#6a4a5e', c2: o.r2 || '#3a2a42', d: .14, seed: 5 }),
  FX.birds({ y: 300, n: 4, d: .12, color: '#3a2838' }),
  FX.water({ y: 880, c0: '#e4a08e', c1: '#4a3a66', sunX: 960, glare: .5, d: .3 }),
  steps(o.steps), reeds({ x0: 420, x1: 760, y: 900, h: 480, n: 9, d: .45, seed: 4, rim: '#ffd9a0' }), reeds({ x0: 1160, x1: 1500, y: 900, h: 460, n: 9, d: .45, seed: 8, rim: '#ffd9a0' }),
  FX.clayLamp({ x: 700, y: 742, s: .26, d: .42 }), FX.clayLamp({ x: 1230, y: 782, s: .26, d: .42 }), FX.clayLamp({ x: 880, y: 862, s: .3, d: .43 }),
  FX.fog({ y: 900, a: .16, d: .5, color: '#e0b0b4' }), FX.motes({ n: 28, color: '#ffe2b0', size: 2, d: .66 })];
/* every woman standing on the steps. o: rows [[y,s,[xs]]], returns cast entries */
const WOMEN = ['sariW1', 'sariW2', 'sariW3', 'sariW4'];
const womenCast = (rows, o = {}) => { const a = []; let k = 0; rows.forEach(([y, s, xs]) => xs.forEach(x => { a.push({ c: CAST[WOMEN[k++ % 4]], x, y, s, pose: o.pose || 'idle', acts: o.acts ? o.acts(k) : undefined, d: .45 + (y / 10000), tOff: k * .3, alpha: o.alpha }); })); return a; };
/* the baby's basket: woven reed basket on glowing water (the secret). o: x, y, s, a */
const basket = (o) => L(o.d ?? .5, (g, t) => {
  const s = o.s || 1, bob = Math.sin(t * 1.5 + 1) * 6 * s, a = o.a ?? 1; if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(o.x, o.y + bob); g.scale(s, s);
  g.globalCompositeOperation = 'lighter'; let rg = g.createRadialGradient(0, -40, 10, 0, -40, 380); rg.addColorStop(0, 'rgba(255,200,110,.55)'); rg.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = rg; g.fillRect(-400, -420, 800, 800); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(20,10,20,.4)'; g.beginPath(); g.ellipse(0, 40, 250, 36, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-200, -60); g.bezierCurveTo(-190, 30, -120, 50, 0, 52); g.bezierCurveTo(120, 50, 190, 30, 200, -60); g.closePath(); let gr = g.createLinearGradient(-200, 0, 200, 0); gr.addColorStop(0, '#7a4a22'); gr.addColorStop(.45, '#c88a42'); gr.addColorStop(1, '#6a3a1a'); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(60,28,10,.5)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 30, -56); g.quadraticCurveTo(i * 26, 0, i * 16, 50); g.stroke(); } for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(-195 + j * 12, -40 + j * 26); g.quadraticCurveTo(0, -20 + j * 26 + 22, 195 - j * 12, -40 + j * 26); g.stroke(); }
  g.beginPath(); g.ellipse(0, -60, 204, 52, 0, 0, TAU); g.fillStyle = '#e0a458'; g.fill(); g.strokeStyle = '#7a4a22'; g.lineWidth = 5; g.stroke();
  g.beginPath(); g.ellipse(0, -62, 170, 38, 0, 0, TAU); g.fillStyle = '#fbf3de'; g.fill();
  g.beginPath(); g.arc(-34, -78, 38, 0, TAU); g.fillStyle = '#b87a4a'; g.fill(); g.beginPath(); g.arc(-44, -92, 30, Math.PI * 1.1, Math.PI * 2.05); g.fillStyle = '#1a100c'; g.fill();
  g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.beginPath(); g.arc(-44, -76, 7, .2, Math.PI - .2); g.stroke(); g.beginPath(); g.arc(-22, -76, 7, .2, Math.PI - .2); g.stroke();
  g.beginPath(); g.arc(-3, -74, 7, 0, TAU); g.fillStyle = '#ffd36a'; g.fill();
  g.beginPath(); g.moveTo(10, -66); g.quadraticCurveTo(80, -92, 150, -62); g.quadraticCurveTo(80, -40, 10, -50); g.closePath(); g.fillStyle = '#f0e2bc'; g.fill();
  g.restore();
});
/* a pulsing golden light held inside someone's chest (the secret). o: x, y, r, from, to (pulse window) */
const secret = (o) => L(o.d ?? .62, (g, t) => {
  const a = (o.a ?? 1) * (o.fade ? smooth(o.fade[0], o.fade[1], t) : 1) * (o.out ? 1 - smooth(o.out[0], o.out[1], t) : 1); if (a <= 0) return; const p = .75 + .25 * Math.sin(t * (o.rate || 3.2)), r = (o.r || 150) * p;
  g.save(); g.globalCompositeOperation = 'lighter'; let rg = g.createRadialGradient(o.x, o.y, 2, o.x, o.y, r); rg.addColorStop(0, rgba('#fff0b8', .85 * a)); rg.addColorStop(.35, rgba('#ffc04a', .45 * a)); rg.addColorStop(1, rgba('#ff8a2a', 0)); g.fillStyle = rg; g.fillRect(o.x - r, o.y - r, r * 2, r * 2);
  g.restore();
});
/* a diya drifting on the river. o: x0,y0,x1,y1,t0,t1,s */
const floatDiya = (o) => L(o.d ?? .62, (g, t) => {
  const u = clamp((t - (o.t0 || 0)) / Math.max(.01, (o.t1 || 4) - (o.t0 || 0))), e = EASE.io(u), x = lerp(o.x0, o.x1, e), y = lerp(o.y0, o.y1, e) + Math.sin(t * 2.2) * 4, s = (o.s || 1) * lerp(1, o.end ?? 1, e), fl = .88 + .12 * Math.sin(t * 8) * Math.sin(t * 3), a = o.a ?? 1;
  g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s);
  g.globalCompositeOperation = 'lighter'; let rg = g.createRadialGradient(0, -30, 4, 0, -30, 220 * fl); rg.addColorStop(0, 'rgba(255,200,110,.7)'); rg.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = rg; g.fillRect(-240, -260, 480, 480); g.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 2; k++) { const w = ((t * .5 + k * .5) % 1); g.strokeStyle = rgba('#ffe6c0', .5 * (1 - w)); g.lineWidth = 2; g.beginPath(); g.ellipse(0, 10, 50 + w * 110, 8 + w * 18, 0, 0, TAU); g.stroke(); }
  g.beginPath(); g.moveTo(-44, -20); g.lineTo(44, -20); g.quadraticCurveTo(34, 14, 0, 16); g.quadraticCurveTo(-34, 14, -44, -20); g.closePath(); g.fillStyle = '#c8602a'; g.fill(); g.strokeStyle = '#4a1a08'; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.moveTo(-12, -22); g.quadraticCurveTo(-22, -60 * fl, 0, -92 * fl); g.quadraticCurveTo(22, -58 * fl, 12, -22); g.closePath(); g.fillStyle = '#ffd36a'; g.fill();
  g.restore();
});
/* secrets leaving the women: golden orbs rise from each chest and scatter. list: [[x,y],...] */
const secretsEscape = (list, t0) => L(.7, (g, t) => {
  const u0 = t - t0; if (u0 < 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  list.forEach(([x, y], i) => { const r = rng(40 + i), lag = i * .06 + r() * .2, u = (u0 - lag) / 2.6; if (u < 0 || u > 1) return; const e = EASE.out(u), px = x + Math.sin(u * 5 + i) * 26 + (r() - .5) * 140 * e, py = y - e * (420 + r() * 220), a = Math.sin(Math.min(1, u * 1.2) * Math.PI) * .95, rad = 26 - u * 10;
    for (let k = 0; k < 4; k++) { const e2 = EASE.out(Math.max(0, u - k * .03)), qx = x + Math.sin((u - k * .03) * 5 + i) * 26 + (r() - .5) * 0, qy = y - e2 * (420 + 160); g.fillStyle = rgba('#ffcf6a', a * .18 * (1 - k / 4)); g.beginPath(); g.arc(qx, qy, rad * (1 - k * .12), 0, TAU); g.fill(); }
    const rg = g.createRadialGradient(px, py, 1, px, py, rad * 2.6); rg.addColorStop(0, rgba('#fff4c8', a)); rg.addColorStop(.4, rgba('#ffc04a', a * .6)); rg.addColorStop(1, rgba('#ff8a2a', 0)); g.fillStyle = rg; g.fillRect(px - rad * 3, py - rad * 3, rad * 6, rad * 6); });
  g.restore();
});
/* soft red anger tint over the whole frame, screen-space */
const redTint = (a0, a1, t0, t1) => L(.97, (g, t) => { const a = lerp(a0, a1, smooth(t0, t1, t)); if (a <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(200,60,50,${a})`; g.fillRect(0, 0, W, H); g.restore(); }, { screen: true });
/* a golden arrow of light streaking between two points */
const lightArrow = (x0, y0, x1, y1, t0, dur) => L(.7, (g, t) => {
  const u = (t - t0) / dur; if (u < 0 || u > 1.5) return; const e = Math.min(1, u), x = lerp(x0, x1, EASE.in(e)), y = lerp(y0, y1, EASE.in(e)), tx = lerp(x0, x1, Math.max(0, EASE.in(e) - .25)), ty = lerp(y0, y1, Math.max(0, EASE.in(e) - .25)), a = 1 - smooth(1, 1.5, u);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.shadowColor = '#ffd06a'; g.shadowBlur = 26; g.strokeStyle = rgba('#fff0c0', a); g.lineWidth = 6; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); g.strokeStyle = rgba('#ffb040', a * .6); g.lineWidth = 14; g.stroke();
  if (u > 1) { const k = (u - 1) / .5, R = 40 + k * 150, rg = g.createRadialGradient(x1, y1, 2, x1, y1, R); rg.addColorStop(0, rgba('#fff4c8', .8 * (1 - k))); rg.addColorStop(1, rgba('#ffb040', 0)); g.fillStyle = rg; g.fillRect(x1 - R, y1 - R, R * 2, R * 2); }
  g.restore();
});
/* battlefield at the end of the day: low sun, smoke, leaning flags, a broken chariot wheel, arrows in the ground */
const flag = (x, y, h, col, lean, seed) => L(.46, (g, t) => {
  g.save(); g.translate(x, y); g.rotate(lean); g.strokeStyle = '#2a1618'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke();
  const w = 190, hh = 120, sw = Math.sin(t * 1.6 + seed) * 12; g.beginPath(); g.moveTo(0, -h); g.bezierCurveTo(w * .35, -h + sw, w * .7, -h - sw, w, -h + 20 + sw * .6); g.lineTo(w * .86, -h + hh * .55); g.lineTo(w, -h + hh); g.bezierCurveTo(w * .7, -h + hh - sw, w * .35, -h + hh + sw, 0, -h + hh); g.closePath();
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, shade(col, -.25)); gr.addColorStop(1, col); g.fillStyle = gr; g.fill(); g.strokeStyle = rgba('#ffd9a0', .6); g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = rgba('#f0c060', .75); g.lineWidth = 4; g.beginPath(); g.moveTo(w * .2, -h + hh * .5); g.quadraticCurveTo(w * .5, -h + hh * .3 + sw * .5, w * .78, -h + hh * .5); g.stroke(); g.restore();
});
const wheel = (x, y, r, rot) => L(.5, (g, t) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, r * .96, r * 1.1, r * .12, 0, 0, TAU); g.fill();
  g.strokeStyle = '#4a2a1a'; g.lineWidth = r * .13; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = rgba('#e0a050', .75); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * 1.06, 0, TAU); g.stroke();
  g.strokeStyle = '#5a321e'; g.lineWidth = r * .07; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * r * .2, Math.sin(a) * r * .2); g.lineTo(Math.cos(a) * r * .96, Math.sin(a) * r * .96); g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * .2, 0, TAU); g.fillStyle = '#3a2214'; g.fill(); g.strokeStyle = '#d9a050'; g.lineWidth = 4; g.stroke(); g.restore();
});
const arrowsInGround = (list, d) => L(d ?? .74, (g, t) => { g.save(); list.forEach(([x, y, h, ang]) => { g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = '#2a1a16'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h); g.stroke(); g.fillStyle = '#7a2a2a'; g.beginPath(); g.moveTo(0, -h); g.lineTo(-14, -h - 34); g.lineTo(14, -h - 34); g.closePath(); g.fill(); g.restore(); }); g.restore(); }, { blur: 5 });
const battlefield = (o = {}) => [
  FX.sky('ember', { stars: 10, glow: { x: 960, y: 650, r: 1000, a: .8, color: '#ffa86a' } }), FX.clouds({ y: 280, d: .1, n: 9, col: ['#d88a6a', '#4a2430'], a: .75, speed: 6, seed: 12 }),
  FX.sun(960, 660, 100, .04, { color: '#ffd09a' }), FX.ridge({ y: 760, amp: 50, c1: '#5a2a30', c2: '#2a1218', d: .14, seed: 9 }), FX.smoke({ y: 880, x: 300, span: 1400, h: 520, d: .3, a: .34, color: '#4a2a2a', n: 6, seed: 5 }),
  FX.ground({ y: 880, c1: '#4a2a26', c2: '#140a0c', d: .45, rim: '#ffb080' }),
  flag(720, 900, 560, '#7a1a22', -.12, 1), flag(1180, 910, 520, '#b8802a', .1, 2), wheel(o.wx ?? 960, o.wy ?? 880, 150, o.wr ?? -.18),
  FX.fog({ y: 900, a: .26, d: .5, color: '#c88a70' }), FX.embers({ x: 960, y: 900, n: 30, r: 700, rise: 360, spawn: 3, d: .66, color: '#ffb060' }), arrowsInGround([[700, 1010, 360, -.2], [830, 1040, 320, .12], [1130, 1030, 400, .2], [1240, 1000, 340, -.1]])];

const VCFG = {
  title: 'युधिष्ठिर का शाप', format: 'short', target: 64, ending: 3, fadeIn: .3, minShot: 1.7,
  music: { root: 'E', bpm: 48, seed: 29, level: 1 },
  shots: [
    /* 1 ─ HOOK: Yudhishthira in close-up, red-gold glow, hand rising */
    { line: 'युधिष्ठिर ने एक बार धरती की हर स्त्री को शाप दिया था,', tone: 'rose', mood: 'dread', energy: .5, tr: 'cut', cues: [{ at: .1, snd: 'riser', dur: 2.6, v: .5 }],
      layers: () => [...ghat({ sy: 640 }), redTint(0, .3, .8, 3)],
      cast: [{ c: CAST.yudhishthira, x: 960, y: 1090, s: 1.05, pose: 'stern', acts: [[1.2, 'command', .9]], glow: { r: 380, color: '#ff8a4a', a: .22 }, talk: [[.3, 3]] }],
      cam: { keys: [[0, 960, 430, 2.0, 'io'], [4.4, 960, 560, 1.15, 'io']] } },
    /* 2 ─ the secret: Kunti, a golden light inside her chest */
    { line: 'और इसकी शुरुआत उस एक राज़ से हुई', tone: 'indigo', mood: 'mystery', energy: .4, tr: 'dip', trDur: .7,
      layers: () => [FX.sky('indigo', { stars: 120, glow: { x: 960, y: 520, r: 700, a: .3, color: '#8aa4ff' } }), FX.bokeh({ n: 10, color: '#8aa4ff', a: .05, d: .7 }), FX.motes({ n: 26, color: '#ffe2b0', size: 2, d: .66 }), secret({ x: 960, y: 700, r: 200, fade: [.4, 1.2] })],
      cast: [{ c: CAST.kunti, x: 960, y: 1130, s: 1.05, pose: 'grief', acts: [[1.4, 'worry', .9]], glow: { r: 300, color: '#ffb85a', a: .1 } }],
      cam: { keys: [[0, 960, 520, 1.5, 'io'], [3, 960, 600, 1.9, 'io']] } },
    /* 3 ─ the basket on glowing water: the secret she kept */
    { line: 'जिसे उनकी अपनी माँ ने छिपाए रखा था।', tone: 'dusk', mood: 'wonder', energy: .4, tr: 'glow', cues: [{ at: .3, snd: 'bell', n: 12, v: .6 }],
      layers: () => [FX.sky('dusk', { stars: 30, glow: { x: 960, y: 560, r: 900, a: .6, color: '#ffb070' } }), FX.water({ y: 700, c0: '#d88a6a', c1: '#2a1a3a', sunX: 960, glare: .5, d: .3 }), basket({ x: 960, y: 820, s: 1.15 }), FX.petals({ d: .66 }), FX.motes({ n: 40, color: '#ffd9a0', size: 2.4, d: .66 })],
      cast: [], cam: { keys: [[0, 960, 700, 1.0, 'io'], [3.4, 960, 780, 1.45, 'io']], roll: [[0, -1.5], [3.4, 1.5]] } },
    /* 4 ─ the war was over */
    { line: 'युद्ध समाप्त हो चुका था।', tone: 'ember', mood: 'despair', energy: .45, tr: 'fade', cues: [{ at: .2, snd: 'gong', v: .5 }],
      layers: () => battlefield(),
      cast: [], cam: { keys: [[0, 960, 760, 1.25, 'io'], [2.4, 960, 640, 1.0, 'io']] } },
    /* 5 ─ the five brothers waist-deep in the Ganga, offering water */
    { line: 'गंगा के तट पर पांडव अपने मृतकों को तर्पण दे रहे थे,', tone: 'rose', mood: 'calm', energy: .35, tr: 'wipe',
      layers: () => [...ghat(), waterFront({ y: 920, rings: [760, 860, 960, 1060, 1160] }), floatDiya({ x0: 1220, y0: 1000, x1: 1300, y1: 1030, t0: 0, t1: 4, s: .45, d: .62 })],
      cast: [{ c: CAST.nakulP, x: 780, y: 1070, s: .52, pose: 'namaste' }, { c: CAST.arjunaP, x: 870, y: 1070, s: .56, pose: 'namaste' }, { c: CAST.yudhishthira, x: 960, y: 1070, s: .58, pose: 'namaste' },
        { c: CAST.bhima, x: 1055, y: 1070, s: .58, pose: 'namaste' }, { c: CAST.sahdevP, x: 1140, y: 1070, s: .52, pose: 'namaste' },
        ...womenCast([[772, .36, [740, 840, 1080, 1180]], [814, .4, [790, 900, 1020, 1130]]], { pose: 'idle' })],
      cam: { keys: [[0, 960, 700, 1.0, 'io'], [4, 960, 820, 1.55, 'io']] } },
    /* 6 ─ Kunti steps forward from the women on the ghat */
    { line: 'तभी कुंती आगे आईं और बोलीं,', tone: 'rose', mood: 'wonder', energy: .45, tr: 'cut', cues: [{ at: 1.0, snd: 'chime', v: .6 }],
      layers: () => [...ghat(), waterFront({ y: 1010, rings: [780, 1140] })],
      cast: [...womenCast([[772, .4, [700, 800, 1120, 1220]]], {}), { c: CAST.kunti, x: 960, y: [[0, 830], [1.6, 880]], s: [[0, .5], [1.6, .66]], pose: 'walk', walk: [[0, 1], [1.6, 0]], walkSpeed: 4, acts: [[1.8, 'idle', .6]] },
        { c: CAST.yudhishthira, x: 780, y: 1190, s: .8, pose: 'namaste', d: .59 }, { c: CAST.bhima, x: 1150, y: 1190, s: .8, pose: 'namaste', d: .59 }],
      cam: { keys: [[0, 960, 760, 1.15, 'io'], [3, 960, 800, 1.45, 'io']] } },
    /* 7 ─ "give water for Karna too" */
    { line: '"कर्ण के लिए भी जल दो।', tone: 'rose', mood: 'despair', energy: .5, tr: 'cut',
      layers: () => [...ghat({ sy: 650 })],
      cast: [{ c: CAST.kunti, x: 960, y: 1160, s: 1.05, pose: 'plead', talk: [[.3, 2.2]], tears: true, acts: [[1.8, 'grief', .7]] }],
      cam: { keys: [[0, 960, 510, 2.4, 'io'], [2.6, 960, 540, 2.0, 'io']] } },
    /* 8 ─ "he was your eldest brother" */
    { line: 'वह तुम्हारा सबसे बड़ा भाई था।"', tone: 'rose', mood: 'reveal', energy: .55, tr: 'cut', cues: [{ at: 1.0, snd: 'sting', v: .6 }],
      layers: () => [...ghat({ sy: 650 }), secret({ x: 960, y: 740, r: 260, fade: [.3, 1.4] })],
      cast: [{ c: CAST.kunti, x: 960, y: 1160, s: 1.05, pose: 'chest', talk: [[.2, 2.2]], tears: true }],
      cam: { keys: [[0, 960, 560, 1.7, 'io'], [3, 960, 600, 2.1, 'io']] } },
    /* 9 ─ Yudhishthira freezes */
    { line: 'युधिष्ठिर सन्न रह गए।', tone: 'rose', mood: 'dread', energy: .6, tr: 'flash', trDur: .35, cues: [{ at: .1, snd: 'hit', v: .7 }, { at: .3, snd: 'sting', v: .6 }],
      layers: () => [...ghat({ sy: 650 })],
      cast: [{ c: CAST.yudhishthira, x: 960, y: 1090, s: 1.1, pose: 'namaste', acts: [[.5, 'shock', .25]], still: false }],
      cam: { keys: [[0, 960, 470, 1.8, 'io'], [2.2, 960, 450, 2.3, 'io']], shake: 3 } },
    /* 10 ─ Karna, the man they feared (a memory of the war) */
    { line: 'कर्ण—जिस व्यक्ति से वे पूरे युद्ध में डरते रहे थे,', tone: 'ember', mood: 'war', energy: .6, tr: 'dip', trDur: .7, cues: [{ at: .8, snd: 'boom', v: .6 }],
      layers: () => [...battlefield({ wx: 760, wy: 905, wr: .1 })],
      cast: [{ c: CAST.karnaB, x: 960, y: 1210, s: 1.2, pose: 'proud', acts: [[1.4, 'stern', .8]], glow: { r: 420, color: '#ffcf7a', a: .22 } }],
      cam: { keys: [[0, 960, 880, 1.0, 'io'], [3.6, 960, 560, 1.45, 'io']], shake: 1.5 } },
    /* 11 ─ Arjuna looses the arrow; Karna's light goes out softly */
    { line: 'जिसे अर्जुन ने मारा था—', tone: 'ember', mood: 'war', energy: .75, tr: 'cut', cues: [{ at: .9, snd: 'hit', v: .8 }, { at: 1.6, snd: 'chime', v: .6 }],
      layers: () => [...battlefield({ wx: 960, wy: 890, wr: -.1 }), lightArrow(1090, 650, 830, 650, .8, .55)],
      cast: [{ c: CAST.karnaB, x: 790, y: 1040, s: .7, pose: 'stern', acts: [[1.4, 'stagger', .5]], alpha: [[0, 1], [1.8, 1], [3, .25]], glow: { r: 300, color: '#ffcf7a', a: .25 } },
        { c: CAST.arjunaP, x: 1140, y: 1040, s: .7, flip: true, pose: 'guard', acts: [[.6, 'strike', .3], [1.5, 'calm', .6]] }],
      cam: { keys: [[0, 960, 640, 1.05, 'io'], [3, 940, 640, 1.3, 'io']], shake: 3 } },
    /* 12 ─ TURN: he was Kunti's first son (Kunti, with Karna's light behind her and the basket) */
    { line: 'वही कुंती का पहला पुत्र था।', tone: 'divine', mood: 'reveal', energy: .8, tr: 'slit', cues: [{ at: .5, snd: 'bell', n: 17, v: .8 }, { at: 1.4, snd: 'chime', v: .9 }],
      layers: () => [FX.sky('divine', { stars: 30, glow: { x: 960, y: 520, r: 900, a: .6, color: '#ffe3a0' } }), FX.mandala({ x: 960, y: 520, r: 340, d: .3, a: .5, speed: .14, color: '#ffe9a8' }), FX.rays({ x: 960, y: -100, spread: .9, n: 8, a: .16, d: .3 }),
        FX.water({ y: 900, c0: '#e8c890', c1: '#4a3a56', sunX: 960, glare: .6, d: .3 }), basket({ x: 960, y: 960, s: .42, a: .85, d: .4 }), FX.motes({ n: 60, color: '#fff0c0', size: 2.4, d: .66 })],
      cast: [{ c: CAST.karnaB, x: 960, y: 1070, s: .86, pose: 'divine', alpha: [[0, 0], [1.2, 0], [2.6, .45]], glow: { r: 480, color: '#ffe3a0', a: .3 }, d: .55 },
        { c: CAST.kunti, x: 960, y: 1170, s: .96, pose: 'chest', glow: { r: 360, color: '#ffe3a0', a: .2 }, d: .6 }],
      cam: { keys: [[0, 960, 640, 1.2, 'io'], [3.4, 960, 600, 1.0, 'io']] } },
    /* 13 ─ Karna knew before the war began */
    { line: 'कर्ण यह सच्चाई युद्ध शुरू होने से पहले ही जानते थे।', tone: 'sunrise', mood: 'mystery', energy: .5, tr: 'fade',
      layers: () => [FX.sky('sunrise', { stars: 0, glow: { x: 960, y: 580, r: 1000, a: .85, color: '#ffd9a0' } }), FX.clouds({ y: 250, d: .1, n: 9, col: ['#ffe0b8', '#b88a8a'], a: .7, speed: 5, seed: 6 }), FX.sun(960, 590, 130, .04, { color: '#fff0c8', halo: 5 }),
        FX.ridge({ y: 760, amp: 60, c1: '#8a6a7a', c2: '#4a3a52', d: .14, seed: 7 }), FX.water({ y: 880, c0: '#f6c898', c1: '#5a4a70', sunX: 960, glare: .65, d: .3 }), reeds({ x0: 420, x1: 780, y: 940, h: 460, n: 8, d: .45, seed: 5, rim: '#fff0c0' }), reeds({ x0: 1150, x1: 1500, y: 940, h: 440, n: 8, d: .45, seed: 9, rim: '#fff0c0' }), FX.motes({ n: 30, color: '#fff0c0', size: 2, d: .66 })],
      cast: [{ c: CAST.karnaB, x: 960, y: 1090, s: .66, pose: 'calm', acts: [[1.5, 'think', .8], [3.2, 'calm', .8]], glow: { r: 360, color: '#ffe3a0', a: .2 } }],
      cam: { keys: [[0, 960, 620, 1.0, 'io'], [5, 960, 560, 1.55, 'io']] } },
    /* 14 ─ Yudhishthira learns it only now; a light drifts away on the river */
    { line: 'युधिष्ठिर को यह बात अब पता चल रही थी, जब कर्ण जा चुके थे।', tone: 'rose', mood: 'despair', energy: .5, tr: 'fade',
      layers: () => [...ghat({ sy: 650 }), waterFront({ y: 950, rings: [900] }), floatDiya({ x0: 1010, y0: 1060, x1: 1200, y1: 960, t0: .6, t1: 5, s: .55, end: .35, d: .62 })],
      cast: [{ c: CAST.yudhishthira, x: 900, y: 1090, s: .66, pose: 'grief', acts: [[2, 'worry', .8]], glow: { r: 320, color: '#ffb070', a: .12 } }],
      cam: { keys: [[0, 920, 760, 1.3, 'io'], [5, 1020, 800, 1.1, 'io']] } },
    /* 15 ─ "Mother, why did you hide this from us?" */
    { line: '"माँ, आपने हमसे यह क्यों छिपाया?', tone: 'rose', mood: 'despair', energy: .6, tr: 'cut',
      layers: () => [...ghat({ sy: 650 })],
      cast: [{ c: CAST.kunti, x: 1160, y: 1030, s: .6, pose: 'grief', alpha: .85, d: .5, blur: 3 }, { c: CAST.yudhishthira, x: 900, y: 1090, s: 1.1, pose: 'plead', talk: [[.2, 2.2]], acts: [[1.8, 'beg', .7]], tears: true }],
      cam: { keys: [[0, 940, 450, 2.2, 'io'], [2.6, 960, 470, 1.9, 'io']] } },
    /* 16 ─ "We would never fight our own brother" */
    { line: 'हम कभी अपने ही भाई से युद्ध नहीं करते।"', tone: 'rose', mood: 'despair', energy: .65, tr: 'cut', cues: [{ at: 1.6, snd: 'hit', v: .5 }],
      layers: () => [...ghat({ sy: 650 }), waterFront({ y: 960, rings: [760, 860, 960, 1060, 1160] })],
      cast: [{ c: CAST.nakulP, x: 780, y: 1090, s: .56, pose: 'grief' }, { c: CAST.arjunaP, x: 870, y: 1090, s: .6, pose: 'grief' }, { c: CAST.yudhishthira, x: 960, y: 1090, s: .62, pose: 'plead', talk: [[.2, 2.8]], tears: true },
        { c: CAST.bhima, x: 1055, y: 1090, s: .62, pose: 'rage', acts: [[1.8, 'grief', .8]] }, { c: CAST.sahdevP, x: 1140, y: 1090, s: .56, pose: 'grief' }],
      cam: { keys: [[0, 960, 800, 1.5, 'io'], [3.4, 960, 760, 1.15, 'io']] } },
    /* 17 ─ Kunti has no answer (silence) */
    { line: 'कुंती के पास कोई जवाब नहीं था।', tone: 'indigo', mood: 'dread', energy: .3, tr: 'dip', trDur: .9,
      layers: () => [FX.sky('indigo', { stars: 100, glow: { x: 960, y: 560, r: 700, a: .25, color: '#8aa4ff' } }), FX.bokeh({ n: 8, color: '#8aa4ff', a: .05, d: .7 }), FX.motes({ n: 18, color: '#cfe0ff', size: 2, d: .66 })],
      cast: [{ c: CAST.kunti, x: 960, y: 1130, s: 1.0, pose: 'grief', tears: true, acts: [[2, 'weary', 1]] }],
      cam: { keys: [[0, 960, 560, 1.6, 'io'], [3.2, 960, 540, 1.95, 'io']] } },
    /* 18 ─ she carried it for her whole life: time-lapse of sun and moon, the light dims inside her */
    { line: 'उन्होंने यह राज़ अपनी पूरी ज़िंदगी अपने भीतर दबाए रखा था।', tone: 'indigo', mood: 'despair', energy: .4, tr: 'cut',
      layers: () => [FX.sky('indigo', { stars: 60, glow: { x: 960, y: 560, r: 800, a: .2, color: '#ffb070' } }), FX.skyCycle({ per: 1.3, d: .02 }), FX.ridge({ y: 800, amp: 60, c1: '#2a2442', c2: '#120e22', d: .2, seed: 6 }), FX.ground({ y: 930, c1: '#241a30', c2: '#0a0710', d: .45, rim: '#ffb890' }), secret({ x: 960, y: 700, r: 170, rate: 2.2, a: .8 }), FX.motes({ n: 20, color: '#ffe2b0', size: 2, d: .66 })],
      cast: [{ c: CAST.kunti, x: 960, y: 1120, s: .96, pose: 'weary', acts: [[2.4, 'grief', 1]], glow: { r: 260, color: '#ffb070', a: .08 } }],
      cam: { keys: [[0, 960, 600, 1.2, 'io'], [5, 960, 620, 1.6, 'io']] } },
    /* 19 ─ grief turns to anger */
    { line: 'दुख गुस्से में बदल गया,', tone: 'ember', mood: 'power', energy: .6, tr: 'fade', cues: [{ at: 1.0, snd: 'riser', dur: 1.2, v: .5 }],
      layers: () => [...ghat({ sy: 700, tone: 'ember', gc: '#ff6a4a', ga: .8, cl: ['#d86a5a', '#4a2030'] }), redTint(.05, .5, .3, 2), FX.embers({ x: 960, y: 900, n: 30, r: 500, rise: 400, spawn: 3, d: .66, color: '#ff7a4a' })],
      cast: [{ c: CAST.yudhishthira, x: 960, y: 1100, s: 1.05, pose: 'grief', acts: [[1.0, 'stern', .6], [1.9, 'rage', .6]], glow: { r: 400, color: '#ff5a3a', a: [[0, .0], [1.6, .3]] } }],
      cam: { keys: [[0, 960, 480, 1.7, 'io'], [2.6, 960, 450, 2.2, 'io']], shake: 2 } },
    /* 20 ─ "and Yudhishthira said" */
    { line: 'और युधिष्ठिर ने कहा,', tone: 'ember', mood: 'power', energy: .7, tr: 'cut',
      layers: () => [...ghat({ sy: 700, tone: 'ember', gc: '#ff6a4a', ga: .8, cl: ['#d86a5a', '#4a2030'] }), redTint(.5, .5, 0, 1)],
      cast: [{ c: CAST.yudhishthira, x: 960, y: 1100, s: .9, pose: 'rage', acts: [[.8, 'command', .5]], talk: [[.2, 1.8]], glow: { r: 420, color: '#ff5a3a', a: .3 } }],
      cam: { keys: [[0, 960, 560, 1.5, 'io'], [2, 960, 520, 1.9, 'io']], shake: 2 } },
    /* 21 ─ the curse is spoken: a red thread flies from his hand to the women on the steps */
    { line: '"आज से कोई भी स्त्री', tone: 'ember', mood: 'war', energy: .85, tr: 'whip', cues: [{ at: .5, snd: 'gong', v: .8 }, { at: .8, snd: 'boom', v: .8 }],
      layers: () => [...ghat({ sy: 700, tone: 'ember', gc: '#ff6a4a', ga: .8, cl: ['#d86a5a', '#4a2030'] }), redTint(.5, .5, 0, 1), FX.curse({ from: [1090, 900], to: [900, 780], t0: .6, dur: 2.2, color: '#ff4a3a', d: .72 })],
      cast: [...womenCast([[772, .4, [700, 800, 1000, 1120, 1220]], [816, .46, [740, 860, 1070, 1180]]], { pose: 'idle', acts: k => [[1.2 + (k % 4) * .1, 'shock', .4]] }),
        { c: CAST.yudhishthira, x: 1170, y: 1200, s: .6, flip: true, pose: 'point', acts: [[.4, 'unleash', .6]], glow: { r: 420, color: '#ff4a3a', a: .3 }, talk: [[.2, 2.6]], d: .6 }],
      cam: { keys: [[0, 1100, 880, 1.2, 'io'], [3.0, 940, 800, 1.4, 'io']], shake: 4 } },
    /* 22 ─ climax: every woman's secret rises out of her as light and scatters */
    { line: 'कोई राज़ अपने भीतर नहीं रख पाएगी।"', tone: 'rose', mood: 'reveal', energy: .9, tr: 'flash', trDur: .4, cues: [{ at: .1, snd: 'hit', v: .7 }, { at: .6, snd: 'bell', n: 15, v: .8 }, { at: 1.4, snd: 'chime', v: .9 }, { at: 2.2, snd: 'bell', n: 22, v: .6 }],
      layers: () => [...ghat({ sy: 650 }), secretsEscape([[700, 650], [800, 650], [1000, 650], [1120, 650], [1220, 650], [740, 700], [860, 700], [960, 700], [1070, 700], [1180, 700]], .5), FX.motes({ n: 50, color: '#fff0c0', size: 2.6, d: .66 })],
      cast: womenCast([[772, .4, [700, 800, 1000, 1120, 1220]], [816, .46, [740, 860, 1070, 1180]], [868, .5, [960]]], { pose: 'shock', acts: k => [[1.6 + (k % 4) * .15, 'chest', .6]] }),
      cam: { keys: [[0, 960, 700, 1.3, 'io'], [4.2, 960, 560, 1.0, 'io']] } },
    /* 23 ─ a lifetime of silence */
    { line: 'उम्र भर की चुप्पी,', tone: 'indigo', mood: 'despair', energy: .4, tr: 'dip', trDur: .9,
      layers: () => [FX.sky('indigo', { stars: 110, glow: { x: 960, y: 560, r: 700, a: .25, color: '#8aa4ff' } }), FX.bokeh({ n: 8, color: '#8aa4ff', a: .05, d: .7 }), FX.motes({ n: 18, color: '#cfe0ff', size: 2, d: .66 }), secret({ x: 960, y: 740, r: 150, a: .5, out: [.6, 2] })],
      cast: [{ c: CAST.kunti, x: 960, y: 1140, s: 1.0, pose: 'weary', tears: true }],
      cam: { keys: [[0, 960, 580, 1.4, 'io'], [2.2, 960, 560, 1.7, 'io']] } },
    /* 24 ─ the price: five brothers and an empty place where the sixth should stand */
    { line: 'और इसकी क़ीमत पांडवों को एक ऐसे भाई को खोकर चुकानी पड़ी', tone: 'rose', mood: 'despair', energy: .55, tr: 'fade',
      layers: () => [...ghat({ sy: 640 }), waterFront({ y: 940, rings: [740, 830, 1090, 1180] }), floatDiya({ x0: 960, y0: 1050, x1: 960, y1: 1040, t0: 0, t1: 3, s: .5, d: .62 }), L(.6, (g, t) => { const a = .5 * smooth(.6, 2, t); const rg = g.createLinearGradient(0, 600, 0, 1000); rg.addColorStop(0, rgba('#ffe3a0', 0)); rg.addColorStop(1, rgba('#ffe3a0', a)); g.fillStyle = rg; g.fillRect(920, 600, 80, 420); })],
      cast: [{ c: CAST.nakulP, x: 730, y: 1080, s: .58, pose: 'grief' }, { c: CAST.arjunaP, x: 830, y: 1080, s: .62, pose: 'grief' }, { c: CAST.karnaB, x: 960, y: 1070, s: .66, pose: 'calm', alpha: [[0, 0], [1, 0], [2.2, .35]], glow: { r: 380, color: '#ffe3a0', a: .25 }, d: .58 },
        { c: CAST.yudhishthira, x: 1090, y: 1080, s: .64, pose: 'grief' }, { c: CAST.bhima, x: 1190, y: 1080, s: .64, pose: 'grief' }],
      cam: { keys: [[0, 960, 780, 1.2, 'io'], [4.6, 960, 800, 1.6, 'io']] } },
    /* 25 ─ final: the light drifts away over the river at sunset */
    { line: 'जिसे वे कभी भाई कह ही न सके।', tone: 'sunrise', mood: 'hope', energy: .3, tr: 'fade', trDur: 1.0, cues: [{ at: .4, snd: 'bell', n: 12, v: .5 }],
      layers: () => [FX.sky('sunrise', { stars: 10, glow: { x: 960, y: 640, r: 1000, a: .8, color: '#ffc08a' } }), FX.clouds({ y: 260, d: .1, n: 8, col: ['#ffd0b0', '#9a7a8a'], a: .7, speed: 5, seed: 6 }), FX.sun(960, 650, 90, .04, { color: '#ffe0b0', halo: 5 }),
        FX.ridge({ y: 780, amp: 60, c1: '#7a5a72', c2: '#3a2a46', d: .14, seed: 3 }), FX.water({ y: 860, c0: '#f0b090', c1: '#4a3a62', sunX: 960, glare: .7, d: .3 }), reeds({ x0: 420, x1: 760, y: 1000, h: 480, n: 8, d: .66, seed: 4, rim: '#ffd9a0', w: 6 }), reeds({ x0: 1160, x1: 1500, y: 1000, h: 460, n: 8, d: .66, seed: 8, rim: '#ffd9a0', w: 6 }),
        floatDiya({ x0: 960, y0: 1000, x1: 980, y1: 800, t0: 0, t1: 4.6, s: .8, end: .18, d: .5 }), FX.motes({ n: 36, color: '#ffe8b8', size: 2.2, d: .66 })],
      cast: [], cam: { keys: [[0, 960, 760, 1.2, 'io'], [5, 960, 640, 1.0, 'io']] } },
  ],
};
/* every shot: captions sit under the subject, a gentle roll on shots that don't set one */
VCFG.shots.forEach((sh, i) => { sh.capY = 965; if (!sh.cam.roll) { const d = (i % 2 ? -1 : 1); sh.cam.roll = [[0, -.5 * d], [4, .5 * d]]; } });
VIDEO3(VCFG);
