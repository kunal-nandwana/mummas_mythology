/* Thumbnail for "हल्की बूंदाबांदी" (Region-Beta Paradox), YouTube 1280x720. One still frame on engine3.
   Left: a three-line Hindi hook with layered text (gradient fill, speckle texture, thick outline, 3D extrusion, glow).
   Right: a drenched, shocked hero in a storm, lightning behind him, and a warm chai-stall roof glowing a few steps away.
   Open index.html?clean=1&t=2 (or run the thumbnail screenshot script) to save the frame. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});

/* layered poster text. o: x,y (baseline-left), size, top/bot gradient colours, rot, at, speckle, extrude, outline */
const poster = (text, x, y, size, top, bot, o = {}) => L(.99, (g, t) => {
  const k = EASE.back(clamp((t - (o.at ?? 0)) / .5)); if (k <= 0) return;
  const pad = size * .5; g.save(); g.font = `${size}px Mukta, Tiro, sans-serif`; const w = Math.ceil(g.measureText(text).width) + pad * 2, h = Math.ceil(size * 1.6); g.restore();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.font = `700 ${size}px Mukta, Tiro, sans-serif`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const bx = pad, by = size * 1.08, st = size * (o.outline ?? .11), ex = o.extrude ?? size * .075;
  c.fillStyle = '#0b0405'; c.strokeStyle = '#0b0405'; c.lineWidth = st * 2;
  for (let i = ex; i >= 0; i -= 2) { c.strokeText(text, bx + i * .55, by + i); }
  c.fillStyle = '#0b0405'; c.fillText(text, bx + ex * .55, by + ex);
  const gr = c.createLinearGradient(0, by - size * .95, 0, by + size * .1); gr.addColorStop(0, top); gr.addColorStop(1, bot);
  c.strokeStyle = o.rim || '#fff'; c.lineWidth = st * .55; c.strokeText(text, bx, by); c.fillStyle = gr; c.fillText(text, bx, by);
  c.save(); c.globalCompositeOperation = 'source-atop'; const rs = rng(o.seed || 7);
  c.fillStyle = 'rgba(40,10,0,.35)'; for (let i = 0; i < w * h / 520; i++) { c.beginPath(); c.arc(rs() * w, rs() * h, .8 + rs() * 2.6, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < w * h / 1600; i++) { c.beginPath(); c.arc(rs() * w, rs() * h, .6 + rs() * 1.6, 0, TAU); c.fill(); }
  const sh = c.createLinearGradient(0, by - size * .95, 0, by - size * .35); sh.addColorStop(0, 'rgba(255,255,255,.45)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sh; c.fillRect(0, by - size * .95, w, size * .6);
  c.restore();
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k); g.shadowColor = o.glow || 'rgba(0,0,0,.6)'; g.shadowBlur = o.glow ? 46 : 26; g.shadowOffsetY = o.glow ? 0 : 10; g.drawImage(cv, -pad, -by); g.restore();
}, { screen: true });

/* a drop of water running down the hero's face / shoulder */
const drop = (x, y, s, at) => L(.97, (g, t) => { const u = ((t - at) % 2.2) / 2.2; if (t < at) return; g.save(); g.translate(x, y + u * 90); g.scale(s, s); g.globalAlpha = 1 - u * .6; g.fillStyle = '#bfe8ff'; g.strokeStyle = '#0a2a44'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(26, -2, 24, 24, 0, 24); g.bezierCurveTo(-24, 24, -26, -2, 0, -34); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-8, 4, 5, 9, .3, 0, TAU); g.fill(); g.restore(); }, { screen: true });

/* light burst behind the hero */
const burst = (x, y) => L(.12, (g, t) => { g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; const n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * .02, w = .05 + (i % 3) * .018; g.fillStyle = i % 2 ? 'rgba(120,190,255,.12)' : 'rgba(255,180,90,.10)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * 1800, Math.sin(a - w) * 1800); g.lineTo(Math.cos(a + w) * 1800, Math.sin(a + w) * 1800); g.closePath(); g.fill(); } g.restore(); });

VIDEO3({
  title: 'हल्की बूंदाबांदी — Thumbnail', ending: 0, fadeIn: 0, outline: 7,
  shots: [
    { line: '', nocap: true, tone: 'thunder', mood: 'dread', energy: .5, scrim: 0, vignette: .55, bloom: .35, dur: 6,
      layers: () => [
        FX.sky('thunder', { stars: 0, glow: { x: 1380, y: 380, r: 1100, a: .55, color: '#3a6ec0' } }),
        FX.clouds({ y: 130, d: .08, n: 9, col: ['#3a4a68', '#0a1020'], a: .9, speed: 4 }),
        burst(1400, 420),
        FX.glow(1400, 460, 760, '#6aa8ff', .5, .1),
        FX.shelter({ x: 1750, y: 1010, s: .9, d: .3 }),
        FX.ground({ y: 960, c1: '#1a2430', c2: '#05080c', d: .45 }),
        FX.wetRoad({ y: 960, level: [[0, 1]], lights: [1750], puddles: 6 }),
        FX.monsoon({ level: [[0, 1]], flash: [1.2], bolt: [1080], ground: 980, ground2: 1060 }),
        L(.98, (g, t) => { const pts = [[1180, -20], [1120, 120], [1160, 140], [1060, 300], [1100, 316], [1000, 470]]; g.save(); g.lineJoin = 'miter'; g.globalCompositeOperation = 'lighter'; for (const [w, c] of [[34, 'rgba(120,170,255,.45)'], [14, 'rgba(200,225,255,.8)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore(); }, { screen: true }),
        drop(1330, 460, .9, .4), drop(1500, 520, .7, 1.1), drop(1260, 620, .6, 1.7),
        L(.99, (g, t) => { const k = EASE.out(clamp((t - 1.1) / .4)); if (k <= 0) return; g.save(); g.translate(86, 70); g.rotate(-.02); g.globalAlpha = k; g.fillStyle = '#0b0405'; g.beginPath(); g.roundRect(0, 0, 580, 84, 16); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.stroke(); g.restore(); TXT(g, 'Region-Beta Paradox', 376, 126, 54, '#ffd23a', { glow: 0, stroke: 0 }); }, { screen: true }),
        poster('तूफ़ान में भागे,', 70, 300, 140, '#ffffff', '#cfe0ff', { at: .15, rot: -.03, seed: 3, rim: '#fff' }),
        poster('बूंदाबांदी', 56, 655, 300, '#fff27a', '#ff9a14', { at: .45, rot: -.03, seed: 5, glow: 'rgba(255,170,30,.75)', rim: '#fffbe0' }),
        poster('में भीगे?', 80, 965, 215, '#ff6a52', '#c8101e', { at: .8, rot: -.03, seed: 9, glow: 'rgba(255,40,40,.7)', rim: '#ffe0d8' })],
      cast: [
        { c: CAST.pathik, x: 1320, y: 1660, s: 2.0, pose: 'shock', shadow: false, glow: { r: 700, color: '#9ac8ff', a: .25 } }],
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
