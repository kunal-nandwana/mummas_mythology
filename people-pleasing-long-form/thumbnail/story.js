/* Thumbnail for "ना कहना सीखिए" (YouTube, 1280x720). One still frame built with the same engine:
   huge two-colour Hindi title on the left, a shocked, over-polite hero on the right, people pulling at him,
   chat requests piling up. Open index.html?clean=1&t=2 and save the frame (see thumbnail.png). */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});

/* big title text with a hard outline and a drop shadow (readable at small size) */
const title = (text, x, y, size, col, o = {}) => L(.99, (g, t) => {
  const k = EASE.back(clamp((t - (o.at ?? 0)) / .45)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k); g.font = `${size}px Tiro, serif`; g.textAlign = 'left'; g.lineJoin = 'round';
  g.fillStyle = '#000'; g.fillText(text, 10, 12); g.strokeStyle = '#0a0606'; g.lineWidth = size * (o.stroke ?? .13); g.strokeText(text, 0, 0);
  g.fillStyle = col; g.shadowColor = o.glow || 'transparent'; g.shadowBlur = o.glow ? 30 : 0; g.fillText(text, 0, 0); g.restore();
}, { screen: true });

const sweat = (x, y, s, at) => L(.97, (g, t) => { const u = clamp((t - at) / 1.2); if (u <= 0) return; g.save(); g.translate(x, y + u * 26); g.scale(s, s); g.globalAlpha = 1 - u * .5; g.fillStyle = '#8ad8ff'; g.strokeStyle = '#0a2a44'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -34); g.bezierCurveTo(26, -2, 24, 24, 0, 24); g.bezierCurveTo(-24, 24, -26, -2, 0, -34); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-8, 4, 5, 9, .3, 0, TAU); g.fill(); g.restore(); }, { screen: true });

VIDEO3({
  title: 'ना कहना सीखिए — Thumbnail', ending: 0, fadeIn: 0, outline: 7,
  shots: [
    { line: '', nocap: true, tone: 'indigo', mood: 'dread', energy: .5, scrim: 0, vignette: .5, bloom: .3, dur: 6,
      layers: () => [
        FX.sky('ember', { stars: 0, glow: { x: 1200, y: 420, r: 1100, a: .95, color: '#ff7a38' } }),
        FX.rays({ x: 1180, y: 380, angle: Math.PI / 2, spread: 6.2, n: 22, a: .16, d: .08, len: 1500, color: '#ffb070' }),
        FX.glow(1180, 420, 760, '#ff9a50', .5, .1),
        FX.mandala({ x: 1180, y: 420, r: 620, d: .12, a: .12, speed: .03, color: '#ffd8a0' }),
        FX.bubbles({ items: [
          { text: 'ज़रा हेल्प कर दो', x: 1560, y: 120, at: .1, kind: 'chat', size: 40, buzz: 1, side: -1 },
          { text: 'कल तक हो जाएगा न?', x: 1640, y: 250, at: .3, kind: 'chat', size: 40, buzz: 1, side: -1 },
          { text: 'बस तुम ही कर सकते हो!', x: 1580, y: 380, at: .5, kind: 'chat', size: 40, buzz: 1, side: -1 }] }),
        L(.98, (g, t) => { /* red notification badge */ g.save(); g.translate(1800, 96); g.fillStyle = '#ff2a2a'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.fill(); g.stroke(); TXT(g, '९९+', 0, 14, 40, '#fff', { glow: 0 }); g.restore(); }, { screen: true }),
        sweat(1230, 215, 1.1, .6), sweat(840, 300, .9, 1.2), sweat(1290, 330, .7, 1.8),
        title('हाँ', 60, 330, 340, '#ff3a30', { at: .2, glow: 'rgba(255,60,40,.7)', rot: -.03 }),
        title('कहना बंद', 50, 560, 190, '#ffffff', { at: .5 }),
        L(.99, (g, t) => { const k = EASE.out(clamp((t - 1) / .4)); if (k <= 0) return; g.save(); g.translate(60, 618); g.rotate(-.01); g.globalAlpha = k; g.fillStyle = '#0a0606'; g.beginPath(); g.roundRect(-10, 0, 760, 100, 18); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.stroke(); g.restore(); TXT(g, 'People Pleasing का सच', 372, 692, 62, '#ffd23a', { glow: 0, stroke: 0 }); }, { screen: true })],
      cast: [
        { c: CAST.dost, x: 1540, y: 1180, s: 1.15, flip: true, pose: 'plead', sil: { color: '#2a0508', a: .9 }, d: .4, blur: 2, outline: 0, shadow: false },
        { c: CAST.aunty, x: 1800, y: 1200, s: 1.1, flip: true, pose: 'point', sil: { color: '#2a0508', a: .9 }, d: .4, blur: 2, outline: 0, shadow: false },
        { c: CAST.boss, x: 760, y: 1230, s: 1.0, pose: 'point', sil: { color: '#2a0508', a: .9 }, d: .36, blur: 3, outline: 0, shadow: false },
        { c: CAST.aman, x: 1030, y: 1690, s: 2.1, pose: 'shock', shadow: false, glow: { r: 700, color: '#ffb070', a: .22 } }],
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
