/* Thumbnail for "The Region-Beta Paradox", YouTube 1280x720. One still frame on engine3.
   Advanced split-screen: left = "STUCK 3 YEARS" — the same man, slumped at a late-night office
   desk, cold blue-grey light, a wall calendar racked with crossed-off months behind him.
   Right = "FIXED IN 6 MONTHS" — a bright, warm, sunlit room, the man standing tall, hands on
   hips, confident, gold rim light and bloom. Real engine3 characters + rooms (not flat icons),
   full lighting/grade/vignette/bloom for a cinematic look.
   Open index.html?clean=1&t=2 (or run the screenshot script) to save the frame. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});

/* big layered poster text: x,y = centre baseline, size, top/bot gradient colours */
const poster = (text, x, y, size, top, bot, o = {}) => L(.99, (g, t) => {
  const k = EASE.back(clamp((t - (o.at ?? 0)) / .45)); if (k <= 0) return;
  const pad = size * .45; g.save(); g.font = `800 ${size}px Mukta, Tiro, sans-serif`; const w = Math.ceil(g.measureText(text).width) + pad * 2, h = Math.ceil(size * 1.5); g.restore();
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.font = `800 ${size}px Mukta, Tiro, sans-serif`; c.textBaseline = 'alphabetic'; c.textAlign = o.align === 'left' ? 'left' : 'center'; c.lineJoin = 'round';
  const bx = o.align === 'left' ? pad : w / 2, by = size * 1.02, st = size * (o.outline ?? .11), ex = o.extrude ?? size * .07;
  c.fillStyle = '#05080c'; c.strokeStyle = '#05080c'; c.lineWidth = st * 2;
  for (let i = ex; i >= 0; i -= 2) { c.strokeText(text, bx + i * .5, by + i); }
  c.fillStyle = '#05080c'; c.fillText(text, bx + ex * .5, by + ex);
  const gr = c.createLinearGradient(0, by - size * .9, 0, by + size * .08); gr.addColorStop(0, top); gr.addColorStop(1, bot);
  c.strokeStyle = o.rim || '#06121c'; c.lineWidth = st * .5; c.strokeText(text, bx, by); c.fillStyle = gr; c.fillText(text, bx, by);
  const sh = c.createLinearGradient(0, by - size * .9, 0, by - size * .3); sh.addColorStop(0, 'rgba(255,255,255,.4)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = sh; c.fillRect(0, by - size * .9, w, size * .6); c.restore();
  g.save(); g.translate(x, y); g.scale(k, k); g.shadowColor = o.glow || 'rgba(0,0,0,.65)'; g.shadowBlur = o.glow ? 42 : 24; g.shadowOffsetY = o.glow ? 0 : 8; g.drawImage(cv, o.align === 'left' ? -pad : -w / 2, -by); g.restore();
}, { screen: true });

/* small rounded pill badge, e.g. "EVERY MONTH THE SAME" */
const badge = (text, x, y, col, o = {}) => L(.98, (g, t) => {
  const k = EASE.out(clamp((t - (o.at ?? 0)) / .35)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.font = '700 30px Mukta, Tiro, sans-serif'; const w = Math.ceil(g.measureText(text).width) + 48;
  g.fillStyle = 'rgba(5,8,10,.82)'; g.beginPath(); g.roundRect(-w / 2, -28, w, 56, 13); g.fill();
  g.strokeStyle = col; g.lineWidth = 3; g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 8; g.fillText(text, 0, 2); g.restore();
}, { screen: true });

/* a wall calendar grid with most days crossed off in red, 1-2 left, for the left (stuck) side */
const calendar = (x, y, s, o = {}) => L(.18, (g, t) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#1a1f26'; g.beginPath(); g.roundRect(-150, -210, 300, 290, 14); g.fill(); g.strokeStyle = '#3a424e'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#c0392b'; g.beginPath(); g.roundRect(-150, -210, 300, 46, 14); g.fill(); g.fillStyle = '#fff'; g.font = '700 30px Mukta, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('36 MONTHS', 0, -188);
  const cols = 6, rows = 5, cw = 46, ch = 36, gx = -135, gy = -148; const rr = rng(o.seed || 3);
  for (let i = 0; i < cols * rows - 2; i++) { const cx = gx + (i % cols) * cw, cy = gy + Math.floor(i / cols) * ch; g.strokeStyle = '#5a6472'; g.lineWidth = 2; g.strokeRect(cx, cy, cw - 4, ch - 4);
    g.strokeStyle = 'rgba(220,60,50,.9)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx + 3, cy + 3); g.lineTo(cx + cw - 7, cy + ch - 7); g.moveTo(cx + cw - 7, cy + 3); g.lineTo(cx + 3, cy + ch - 7); g.stroke(); }
  g.restore();
}, {});

/* a simple checklist card, 2 of 3 items ticked, for the right (fixed) side */
const checklist = (x, y, s) => L(.18, (g, t) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#fffdf6'; g.beginPath(); g.roundRect(-150, -170, 300, 250, 16); g.fill(); g.strokeStyle = '#e0d8b8'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#2e7d4f'; g.beginPath(); g.roundRect(-150, -170, 300, 44, 16); g.fill(); g.fillStyle = '#fff'; g.font = '700 28px Mukta, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('6 MONTHS', 0, -149);
  const rows = [['Day 1 - commit', 1], ['Month 3 - habit', 1], ['Month 6 - fixed', 1]];
  rows.forEach(([txt, done], i) => { const ry = -92 + i * 58; g.fillStyle = done ? '#2e7d4f' : '#d8d0b0'; g.beginPath(); g.roundRect(-128, ry - 18, 36, 36, 9); g.fill();
    if (done) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-120, ry); g.lineTo(-112, ry + 10); g.lineTo(-98, ry - 12); g.stroke(); }
    g.fillStyle = '#2a2a24'; g.font = '600 24px Mukta, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(txt, -78, ry); });
  g.restore();
}, {});

VIDEO3({
  title: 'The Region-Beta Paradox — Thumbnail', lang: 'en', ending: 0, fadeIn: 0, outline: 7,
  shots: [
    { line: '', nocap: true, tone: 'night', mood: 'dread', energy: .5, scrim: 0, vignette: .3, bloom: .34, grade: { color: '#1a2230', a: .14 }, dur: 6,
      layers: () => [
        /* ---- LEFT half: office, late at night, cold blue-grey, stuck for 3 years ---- */
        L(0, (g) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip(); FX.office({ late: true, floor: 840, wx: 90, ww: 560 }).draw(g, 0); g.restore(); }),
        L(.08, (g) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip(); const gg = g.createLinearGradient(0, 0, 0, 1080); gg.addColorStop(0, 'rgba(20,28,40,.35)'); gg.addColorStop(1, 'rgba(6,8,10,.1)'); g.fillStyle = gg; g.fillRect(-20, -20, 1000, 1120); g.restore(); }, { screen: true }),
        calendar(770, 330, .78, { seed: 4 }),
        L(.92, (g) => { g.save(); g.beginPath(); g.rect(0, 0, 958, 1080); g.clip(); const gg = g.createLinearGradient(0, 640, 0, 1080); gg.addColorStop(0, 'rgba(4,6,10,0)'); gg.addColorStop(1, 'rgba(2,3,5,.6)'); g.fillStyle = gg; g.fillRect(0, 0, 958, 1080); g.restore(); }, { screen: true }),

        /* ---- RIGHT half: same room, bright morning light, warm, fixed in 6 months ---- */
        L(0, (g) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip(); g.translate(962, 0); FX.office({ late: false, floor: 840, wx: 130, ww: 560 }).draw(g, 0); g.restore(); }),
        L(.08, (g) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip(); FX.glow(1550, 420, 820, '#ffe6a0', .22, .1).draw(g, 0); g.restore(); }),
        checklist(1760, 330, .78),
        L(.92, (g) => { g.save(); g.beginPath(); g.rect(962, 0, 958, 1080); g.clip(); const gg = g.createLinearGradient(0, 640, 0, 1080); gg.addColorStop(0, 'rgba(30,18,4,0)'); gg.addColorStop(1, 'rgba(20,12,2,.4)'); g.fillStyle = gg; g.fillRect(940, 0, 1000, 1080); g.restore(); }, { screen: true }),

        /* dividing seam */
        L(.96, (g) => { g.save(); g.fillStyle = '#05070a'; g.fillRect(954, -20, 12, 1120); g.restore(); }, { screen: true }),

        /* ---- labels and title ---- */
        badge('EVERY MONTH THE SAME', 390, 760, '#8fd0ff', { at: .2 }),
        badge('ONE DECISION CHANGED IT', 1570, 760, '#ffd76a', { at: .3 }),
        poster('STUCK 3 YEARS', 390, 1000, 76, '#cfe0ea', '#7f9aa8', { at: .4, align: 'center' }),
        poster('FIXED IN 6 MONTHS', 1570, 1000, 76, '#fff4c8', '#ffb43a', { at: .5, align: 'center', glow: 'rgba(255,170,40,.6)' }),
        poster('THE REGION-BETA', 960, 72, 70, '#ffffff', '#e4ecf4', { at: 0, align: 'center' }),
        poster('PARADOX', 960, 150, 82, '#fff27a', '#ff9a14', { at: .1, align: 'center', glow: 'rgba(255,170,40,.55)' })],
      cast: [
        { c: CAST.boss, x: 380, y: 1070, s: .86, pose: 'grief', rot: 2, shadow: false },
        { c: CAST.boss, x: 1600, y: 1070, s: .86, pose: 'victory', rot: -4, shadow: false, glow: { r: 520, color: '#ffe0a0', a: .42 } }],
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
