/* Thumbnail for "ध्यान वापस लीजिए" (YouTube, 1280x720). One still frame built with the video's own engine and painted look:
   Ira hypnotised by her phone, her attention pulled in every direction by glowing app cards and moths, a red 99+ badge.
   Huge two-word Hindi title on the left (red + white) and a yellow tag line. Render: node tools/thumb3.js dhyan-wapas-long-form/thumbnail  (see thumbnail.png). */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const COLD = { x: .9, y: -.1, col: '#9fd8ff', k: .9 };

/* big title text with a hard outline and a drop shadow (readable at small size) */
const title = (text, x, y, size, col, o = {}) => L(.99, (g, t) => {
  const k = EASE.back(clamp((t - (o.at ?? 0)) / .45)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(k, k); g.font = `${size}px Tiro, serif`; g.textAlign = 'left'; g.lineJoin = 'round';
  g.fillStyle = '#000'; g.fillText(text, 10, 12); g.strokeStyle = o.line || '#0a0606'; g.lineWidth = size * (o.stroke ?? .13); g.strokeText(text, 0, 0);
  g.fillStyle = col; g.shadowColor = o.glow || 'transparent'; g.shadowBlur = o.glow ? 30 : 0; g.fillText(text, 0, 0); g.restore();
}, { screen: true });

VIDEO3({
  title: 'ध्यान वापस लीजिए — Thumbnail', ending: 0, fadeIn: 0, outline: 7, lang: 'hi', music: false,
  paint: { radius: 1, tex: .25, mix: .6, sat: 1.12, contrast: 1.08, seed: 17 },
  shots: [
    { line: '', nocap: true, tone: 'indigo', mood: 'dread', energy: .5, scrim: 0, vignette: .45, bloom: .3, dur: 6,
      layers: () => [
        { d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#04061a'], [1, '#101a44']]); PT.glow(g, 1500, 500, 1000, '#4a8ae8', .55); PT.glow(g, 1560, 480, 520, '#9fd8ff', .35); } },
        PT.ripple({ x: 1560, y: 520, t0: 0, n: 4, per: 2.4, r: 650, col: '#9fd8ff', d: .8 }),
        PT.brightIcon({ x: 1090, y: 190, kind: 'play', col: '#ff4a4a', s: 1.0, at: 0, d: .8 }),
        PT.brightIcon({ x: 1800, y: 140, kind: 'bolt', col: '#ffc83a', s: .95, at: 0, d: .8 }),
        PT.brightIcon({ x: 820, y: 640, kind: 'list', col: '#4aa8ff', s: .85, at: 0, d: .8 }),
        PT.brightIcon({ x: 1830, y: 850, kind: 'play', col: '#c860ff', s: .8, at: 0, d: .8 }),
        PT.moth({ path: [[0, 1010, 330]], s: 1.5, d: .85, flap: 3 }),
        PT.moth({ path: [[0, 1860, 470]], s: 1.3, d: .85, seed: 3, flap: 3.4 }),
        PT.dust({ n: 40, col: '#9fd8ff', a: .7, d: .9 }),
        L(.98, (g) => { g.save(); g.translate(1720, 380); g.fillStyle = '#ff2a2a'; g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.fill(); g.stroke(); TXT(g, '९९+', 0, 17, 50, '#fff', { glow: 0 }); g.restore(); }, { screen: true }),
        title('ध्यान', 50, 380, 330, '#ff3a30', { at: .2, glow: 'rgba(255,60,40,.75)', rot: -.03 }),
        title('चोरी!', 50, 650, 250, '#ffffff', { at: .5 }),
        L(.99, (g, t) => { const k = EASE.out(clamp((t - 1) / .4)); if (k <= 0) return; g.save(); g.translate(60, 760); g.rotate(-.01); g.globalAlpha = k; g.fillStyle = '#0a0606'; g.beginPath(); g.roundRect(-10, 0, 700, 110, 18); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = 5; g.stroke(); g.restore(); TXT(g, 'वापस कैसे लें?', 395, 840, 70, '#ffd23a', { glow: 0, stroke: 0 }); }, { screen: true })],
      cast: [{ c: CAST.ira, x: 1130, y: 1830, s: 2.4, pose: 'pStandPhone', shadow: false, opt: { item: 'phone', lit: COLD, amb: '#10163a', shadow: false } }],
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
