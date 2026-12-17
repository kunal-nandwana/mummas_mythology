/* Thumbnail for "The Region-Beta Paradox", YouTube 1280x720. One still frame on engine3.
   Icon/concept style (per the owner's references: flat black bg, a row of identical silhouette
   figures, one singled out, bold minimal English headline, no literal "scene"). The paradox:
   most people stay in mild, comfortable discomfort forever (grey, dim, one highlighted red =
   "stuck"); only real pain (the storm) snaps you out of it and into growth (warm glowing heads).
   Open index.html?clean=1&t=2 (or run the screenshot script) to save the frame. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});

/* big layered poster text: x,y = centre baseline, size, top/bot gradient colours */
const poster = (text, x, y, size, top, bot, o = {}) => L(.99, (g, t) => {
  const k = EASE.back(clamp((t - (o.at ?? 0)) / .45)); if (k <= 0) return;
  const pad = size * .45; g.save(); g.font = `800 ${size}px Mukta, Tiro, sans-serif`; const w = Math.ceil(g.measureText(text).width) + pad * 2, h = Math.ceil(size * 1.5); g.restore();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.font = `800 ${size}px Mukta, Tiro, sans-serif`; c.textBaseline = 'alphabetic'; c.textAlign = o.align === 'left' ? 'left' : 'center'; c.lineJoin = 'round';
  const bx = o.align === 'left' ? pad : w / 2, by = size * 1.02, st = size * (o.outline ?? .1), ex = o.extrude ?? size * .06;
  c.fillStyle = '#05080c'; c.strokeStyle = '#05080c'; c.lineWidth = st * 2;
  for (let i = ex; i >= 0; i -= 2) { c.strokeText(text, bx + i * .5, by + i); }
  c.fillStyle = '#05080c'; c.fillText(text, bx + ex * .5, by + ex);
  const gr = c.createLinearGradient(0, by - size * .9, 0, by + size * .08); gr.addColorStop(0, top); gr.addColorStop(1, bot);
  c.strokeStyle = o.rim || '#06121c'; c.lineWidth = st * .5; c.strokeText(text, bx, by); c.fillStyle = gr; c.fillText(text, bx, by);
  const sh = c.createLinearGradient(0, by - size * .9, 0, by - size * .3); sh.addColorStop(0, 'rgba(255,255,255,.4)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = sh; c.fillRect(0, by - size * .9, w, size * .6); c.restore();
  g.save(); g.translate(x, y); g.scale(k, k); g.shadowColor = o.glow || 'rgba(0,0,0,.65)'; g.shadowBlur = o.glow ? 40 : 22; g.shadowOffsetY = o.glow ? 0 : 8; g.drawImage(cv, o.align === 'left' ? -pad : -w / 2, -by); g.restore();
}, { screen: true });

/* a faceless head+shoulders silhouette in profile (facing right), like the reference icons.
   x,y = base of neck/shoulders centre. col = body fill. glow: {color,a,r} adds a radiant burst behind the head. */
const bust = (x, y, col, o = {}) => L(.7, (g, t) => {
  const k = EASE.out(clamp((t - (o.at ?? 0)) / .4)) * (o.s ?? 1); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k);
  if (o.glow) { const q = o.glow, n = q.rays ?? 14; g.save(); g.translate(0, -195); g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, q.r); rg.addColorStop(0, rgba(q.color, q.a)); rg.addColorStop(.5, rgba(q.color, q.a * .4)); rg.addColorStop(1, rgba(q.color, 0)); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, q.r, 0, TAU); g.fill();
    if (q.rays) { g.strokeStyle = rgba(q.color, q.a * .8); g.lineWidth = 5; for (let i = 0; i < n; i++) { const a = i / n * TAU; const r1 = q.r * .55, r2 = q.r * (.9 + (i % 3) * .25); g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); g.stroke(); } }
    g.restore(); }
  /* shoulders / torso wedge */
  const bg = g.createLinearGradient(-140, 0, 140, 0); bg.addColorStop(0, shade(col, -.25)); bg.addColorStop(.5, col); bg.addColorStop(1, shade(col, .2));
  g.fillStyle = bg; g.beginPath(); g.moveTo(-150, 360); g.quadraticCurveTo(-150, 40, -60, -30); g.lineTo(60, -30); g.quadraticCurveTo(150, 40, 150, 360); g.closePath(); g.fill();
  /* neck */
  g.fillStyle = shade(col, -.1); g.fillRect(-34, -70, 68, 50);
  /* head (profile-ish but simplified front oval like the reference, since many faces read clearer front-on) */
  g.save(); g.translate(0, -180);
  const hg = g.createLinearGradient(-110, -140, 110, 140); hg.addColorStop(0, shade(col, -.2)); hg.addColorStop(.5, col); hg.addColorStop(1, shade(col, .25));
  g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, 100, 128, 0, 0, TAU); g.fill();
  if (o.brain) { /* brain squiggle silhouette over the top of the head */
    g.save(); g.clip(); g.strokeStyle = o.brainCol || 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.lineCap = 'round';
    const rr = rng(9); for (let i = 0; i < 10; i++) { const yy = -95 + i * 19; g.beginPath(); let xx = -85; g.moveTo(xx, yy); for (let s = 0; s < 6; s++) { xx += 28; g.quadraticCurveTo(xx - 14, yy + (s % 2 ? 11 : -11), xx, yy); } g.stroke(); } g.restore(); }
  if (!o.noFace) { g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(-28, -6, 9, 12, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(28, -6, 9, 12, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, 56); g.quadraticCurveTo(0, 62, 14, 56); g.stroke(); }
  g.restore();
  g.restore();
}, {});

/* downward pointer arrow (engine3 UI chrome, screen space) */
const arrow = (x, y, len, o = {}) => L(.99, (g, t) => {
  const k = EASE.out(clamp((t - (o.at ?? 0)) / .35)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(1, k); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
  g.beginPath(); g.moveTo(-38, len - 30); g.lineTo(0, len + 26); g.lineTo(38, len - 30); g.closePath(); g.fill();
  g.restore();
}, { screen: true });

VIDEO3({
  title: 'The Region-Beta Paradox — Thumbnail', lang: 'en', ending: 0, fadeIn: 0, outline: 7,
  shots: [
    { line: '', nocap: true, tone: 'night', mood: 'dread', energy: .5, scrim: 0, vignette: 0, bloom: .15, dur: 6,
      layers: () => {
        const xs = [110, 380, 650, 920, 1190, 1460, 1730], baseY = 980;
        return [
          L(0, (g) => { g.save(); g.fillStyle = '#060608'; g.fillRect(-20, -20, 1960, 1120); g.restore(); }),
          /* faint grid like the reference's dark backdrop texture */
          L(.02, (g) => { g.save(); g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 2; for (let x = -20; x < 1940; x += 80) { g.beginPath(); g.moveTo(x, -20); g.lineTo(x, 1100); g.stroke(); } for (let y = -20; y < 1100; y += 80) { g.beginPath(); g.moveTo(-20, y); g.lineTo(1940, y); g.stroke(); } g.restore(); }),
          /* row of 7 busts: 0-1 dim grey (early comfort), 2 = red "stuck", 3-6 progressively warmer/brighter (after real pain) */
          bust(xs[0], baseY, '#4a5560', { at: .05, s: .98, brain: true, brainCol: 'rgba(180,170,230,.5)' }),
          bust(xs[1], baseY, '#4a5560', { at: .12, s: .98, brain: true, brainCol: 'rgba(170,200,230,.55)' }),
          bust(xs[2], baseY, '#c23a2e', { at: .2, s: .98, noFace: false }),
          bust(xs[3], baseY, '#4a5560', { at: .3, s: .98, brain: true, brainCol: 'rgba(160,230,120,.8)', glow: { color: '#8aff6a', a: .3, r: 100, rays: 10 } }),
          bust(xs[4], baseY, '#4a5560', { at: .37, s: .98, brain: true, brainCol: 'rgba(255,220,120,.85)', glow: { color: '#ffd060', a: .4, r: 120, rays: 12 } }),
          bust(xs[5], baseY, '#4a5560', { at: .44, s: .98, brain: true, brainCol: 'rgba(255,170,120,.9)', glow: { color: '#ff8a40', a: .5, r: 140, rays: 14 } }),
          bust(xs[6], baseY, '#4a5560', { at: .5, s: .98, brain: true, brainCol: 'rgba(255,245,230,1)', glow: { color: '#fff0c0', a: .6, r: 165, rays: 16 } }),
          arrow(xs[2], 230, 260, { at: .15 }),
          poster('MOST PEOPLE STAY', 960, 78, 76, '#ffffff', '#e8eef5', { at: 0, align: 'center' }),
          poster('IN THE DRIZZLE', 960, 164, 86, '#ff6a52', '#c8101e', { at: .1, align: 'center', glow: 'rgba(255,60,40,.6)' })
        ];
      },
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
