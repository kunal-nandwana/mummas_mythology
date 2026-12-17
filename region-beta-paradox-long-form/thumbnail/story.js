/* Thumbnail for "The Region-Beta Paradox", YouTube 1280x720. One still frame on engine3.
   Split-screen contrast (same idea as the reference the owner liked): left = "10 YEARS LATER" / Region Beta,
   cold grey fog, a figure trudging away, slow decay. Right = "3 MONTHS LATER" / Region Alpha,
   hot orange sky, a figure launching off a ledge in a burst of fire, fast and alive.
   English poster title across the top. Open index.html?clean=1&t=2 (or run the screenshot script) to save the frame. */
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
  g.save(); g.translate(x - (o.align === 'left' ? 0 : 0), y); g.scale(k, k); g.shadowColor = o.glow || 'rgba(0,0,0,.65)'; g.shadowBlur = o.glow ? 40 : 22; g.shadowOffsetY = o.glow ? 0 : 8; g.drawImage(cv, o.align === 'left' ? -pad : -w / 2, -by); g.restore();
}, { screen: true });

/* small rounded pill badge with text, e.g. "10 YEARS LATER" */
const badge = (text, x, y, col, o = {}) => L(.98, (g, t) => {
  const k = EASE.out(clamp((t - (o.at ?? 0)) / .35)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.font = '700 34px Mukta, Tiro, sans-serif'; const w = Math.ceil(g.measureText(text).width) + 56;
  g.fillStyle = 'rgba(5,8,10,.82)'; g.beginPath(); g.roundRect(-w / 2, -32, w, 64, 14); g.fill();
  g.strokeStyle = col; g.lineWidth = 3; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 10; g.fillText(text, 0, 2); g.restore();
}, { screen: true });

/* fire burst trailing behind a leaping figure */
const fireTrail = (x, y, ang, len) => L(.55, (g, t) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.globalCompositeOperation = 'lighter';
  for (const [w2, l2, c] of [[160, len, 'rgba(255,90,20,.6)'], [100, len * .8, 'rgba(255,170,40,.7)'], [52, len * .54, 'rgba(255,230,140,.8)']]) {
    const gr = g.createLinearGradient(0, 0, 0, l2); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-w2 / 2, 0); g.quadraticCurveTo(-w2 * .22, l2 * .55, 0, l2); g.quadraticCurveTo(w2 * .22, l2 * .55, w2 / 2, 0); g.closePath(); g.fill();
  }
  g.restore();
}, { screen: true });

VIDEO3({
  title: 'The Region-Beta Paradox — Thumbnail', lang: 'en', ending: 0, fadeIn: 0, outline: 7,
  shots: [
    { line: '', nocap: true, tone: 'night', mood: 'dread', energy: .5, scrim: 0, vignette: .5, bloom: .3, dur: 6,
      layers: () => [
        /* ---- LEFT half: Region Beta, 10 years later — cold, grey, decaying ---- */
        L(0, (g, t) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip();
          const sky = g.createLinearGradient(0, 0, 0, 1080); sky.addColorStop(0, '#2a3034'); sky.addColorStop(.55, '#4a5054'); sky.addColorStop(1, '#6c7074'); g.fillStyle = sky; g.fillRect(-20, -20, 1000, 1120);
          g.restore(); }),
        FX.fog({ y: 520, color: '#9aa0a0', a: .4, n: 8, h: 220, speed: 8 }),
        FX.fog({ y: 760, color: '#b4b4ae', a: .32, n: 6, h: 160, speed: 5 }),
        L(.2, (g, t) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip(); g.globalAlpha = .5;
          for (let i = 0; i < 6; i++) { const x = 40 + i * 170, h = 220 + (i % 3) * 90; g.fillStyle = '#383e40'; g.fillRect(x, 980 - h, 90, h); g.fillStyle = 'rgba(0,0,0,.25)'; for (let r2 = 0; r2 < h / 36; r2++) for (let c2 = 0; c2 < 2; c2++) g.fillRect(x + 14 + c2 * 42, 980 - h + 14 + r2 * 36, 22, 18); }
          g.restore(); }),
        FX.ground({ y: 940, c1: '#4a4e4e', c2: '#282c2c', d: .4, grass: null, rim: '#9aa0a0' }),
        L(.45, (g, t) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.setLineDash([46, 60]);
          g.beginPath(); g.moveTo(-40, 950); g.lineTo(980, 950); g.stroke(); g.beginPath(); g.moveTo(-40, 1010); g.lineTo(980, 1010); g.stroke(); g.setLineDash([]);
          g.strokeStyle = 'rgba(20,22,22,.6)'; g.lineWidth = 10; for (let x = -40; x < 1000; x += 70) { g.beginPath(); g.moveTo(x, 936); g.lineTo(x - 14, 1024); g.stroke(); }
          g.restore(); }),
        L(.92, (g, t) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip(); const gg = g.createLinearGradient(0, 760, 0, 1080); gg.addColorStop(0, 'rgba(10,12,12,0)'); gg.addColorStop(1, 'rgba(6,8,8,.55)'); g.fillStyle = gg; g.fillRect(0, 0, 958, 1080); g.restore(); }, { screen: true }),
        /* ---- RIGHT half: Region Alpha, 3 months later — hot, alive, launching ---- */
        L(0, (g, t) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip();
          const sky = g.createLinearGradient(0, 0, 0, 1080); sky.addColorStop(0, '#2a1230'); sky.addColorStop(.5, '#7a2a28'); sky.addColorStop(1, '#ff8a2a'); g.fillStyle = sky; g.fillRect(940, -20, 1000, 1120);
          g.restore(); }),
        FX.glow(1560, 760, 760, '#ffb050', .5, .08),
        FX.rays({ x: 1560, y: 820, n: 9, angle: -Math.PI / 2, spread: 1.4, width: .05, color: '#ffd080', a: .22, len: 1400, d: .1 }),
        L(.22, (g, t) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip(); g.globalAlpha = .55;
          for (let i = 0; i < 5; i++) { const x = 1000 + i * 190, h = 180 + (i % 2) * 70; g.fillStyle = '#4a2420'; g.fillRect(x, 980 - h, 100, h); }
          g.restore(); }),
        L(.5, (g, t) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip();
          g.fillStyle = '#3a1e16'; g.beginPath(); g.moveTo(940, 1080); g.lineTo(940, 880); g.lineTo(1260, 760); g.lineTo(1920, 820); g.lineTo(1920, 1080); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255,170,80,.4)'; g.lineWidth = 4; g.beginPath(); g.moveTo(940, 880); g.lineTo(1260, 760); g.lineTo(1920, 820); g.stroke();
          g.restore(); }),
        FX.embers({ x: 1500, y: 950, r: 160, n: 60, rise: 380, color: '#ffb050', d: .62, spawn: 1.2 }),
        fireTrail(1500, 920, Math.PI - .32, 520),
        FX.motes({ x0: 962, x1: 1920, n: 40, color: '#ffd8a0', size: 2.4, a: .6, d: .64 }),
        L(.93, (g, t) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip(); const gg = g.createLinearGradient(0, 700, 0, 1080); gg.addColorStop(0, 'rgba(20,6,0,0)'); gg.addColorStop(1, 'rgba(20,6,0,.4)'); g.fillStyle = gg; g.fillRect(940, 0, 1000, 1080); g.restore(); }, { screen: true }),
        /* dividing seam */
        L(.96, (g, t) => { g.save(); g.fillStyle = '#05070a'; g.fillRect(954, -20, 12, 1120); g.restore(); }, { screen: true }),
        /* ---- labels and title ---- */
        badge('10 YEARS LATER', 400, 210, '#8fd0ff', { at: .15 }),
        badge('3 MONTHS LATER', 1520, 210, '#ffb25a', { at: .15 }),
        poster('THE REGION-BETA', 960, 88, 92, '#ffffff', '#d6e4f2', { at: .05, align: 'center', glow: 'rgba(255,255,255,.35)' }),
        poster('PARADOX', 960, 188, 108, '#fff27a', '#ff9a14', { at: .3, align: 'center', glow: 'rgba(255,170,40,.55)' }),
        poster('REGION BETA', 400, 1010, 56, '#cfe0ea', '#8fa8b4', { at: .6, align: 'center' }),
        poster('REGION ALPHA', 1520, 1010, 56, '#ffe4b0', '#ff9a3a', { at: .75, align: 'center', glow: 'rgba(255,150,40,.5)' })],
      cast: [
        { c: CAST.pathikF, x: 420, y: 1010, s: .78, pose: 'weary', flip: true, rot: 6, shadow: false },
        { c: CAST.vikram, x: 1480, y: 790, s: .82, pose: 'victory', rot: -26, shadow: false, glow: { r: 420, color: '#ffb050', a: .35 } }],
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
