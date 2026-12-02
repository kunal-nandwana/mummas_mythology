/* =====================================================================
   engine3/cast.js: the character designs (all drawn new for engine3).
   Each spec feeds rig.js. Add a character here, never inside a story.
   ===================================================================== */
const GOLD = '#d9b65c';
function deepMerge(a, b) { for (const k in b) a[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') ? deepMerge(Object.assign({}, a[k]), b[k]) : b[k]; return a; }
function spec(o) {
  const d = {
    sw: 90, waist: 58, gold: GOLD, rim: '#fff0c8', seed: 1, heads: 1,
    skin: { d: '#6f7378', b: '#8f9399', l: '#b4b8b9' },
    cloth: { dhoti: '#6b5b3a', belt: GOLD, pouch: '#241f19' },
    head: { jaw: 22, fw: 40 }, crown: { type: 'none' }, hair: null, props: {},
  };
  const m = (a, b) => { for (const k in b) a[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') ? m(Object.assign({}, a[k]), b[k]) : b[k]; return a; };
  return m(d, o);
}
function lerpHex(a, b, t) { return mixc(a, b, t); }

const CAST = {};

/* ---- Brahma: seated creator, four heads, white beard, sandy skin, lotus ---- */
CAST.brahma = spec({
  seed: 3, seated: true, sw: 84, waist: 56, heads: 3, extraArms: 1, rim: '#fff3d2',
  skin: { d: '#7a6954', b: '#a18d71', l: '#c9b693' },
  cloth: { dhoti: '#cfc7ad', belt: GOLD, pouch: null, trim: GOLD },
  sash: '#6c5a3c', beads: '#7a4a22', pendant: '#f0dea0',
  head: { jaw: 20, fw: 39, beard: 'long', beardCol: '#ece9e1', hairCol: '#ece9e1', brow: '#d8d4ca', browW: 5.5, iris: '#2b2a2a', tilak: 'tri' },
  crown: { type: 'jata', hair: '#e5e1d6', color: '#9a7a46' },
  drape: { color: '#e3dbc2', trim: GOLD, side: 1, hem: -160 },
  halo: { r: 150, color: '#fff2c4' },
  extraProps: ['veda', null, 'kamandalu', null],
  props: { L: 'lotus', R: 'mala' },
  arm: { u: 110, f: 100, w: 32 },
});

/* ---- Arunasura: the boon-proud asura. Ash-dark skin, horned iron crown, tusks, black plate, giant mace ---- */
CAST.arunasura = spec({
  seed: 5, sw: 116, waist: 72, rim: '#ffe2c0',
  skin: { d: '#3b2b2b', b: '#5b4341', l: '#85645d' },
  cloth: { dhoti: '#4a1d1d', belt: '#b99342', pouch: '#14100e', trim: '#c9a24a' },
  top: { color: '#1b1816', trim: '#c9a24a', plate: true, gem: '#b32c22' },
  pauldrons: true, armlet: '#b99342', vambrace: '#26221f', boots: '#1d1a17', legSpread: 50,
  necklace: true, pendant: '#d34030',
  head: { jaw: 28, fw: 42, beard: 'full', beardCol: '#15110e', hairCol: '#15110e', moustache: 'big', tusks: true, iris: '#ff6a3d', eyeWhite: '#d6c2a4', glow: '#ff5a2a', tilak: 'eye', browW: 6.5, s: 1.08 },
  crown: { type: 'horn', color: '#c9a24a', dark: '#1a1613', gem: '#c8321f' },
  arm: { u: 128, f: 116, w: 44 },
  props: { R: 'mace' },
  back(g, S, st) { /* heavy cape */
    const sw = Math.sin(st.t * 1.2) * 10;
    g.beginPath(); g.moveTo(-120, -480); g.bezierCurveTo(-190 + sw, -300, -210 + sw, -120, -170 + sw * 1.4, 4); g.quadraticCurveTo(0, 26, 170 + sw * 1.4, 4); g.bezierCurveTo(210 + sw, -120, 190 + sw, -300, 120, -480); g.closePath();
    const gr = g.createLinearGradient(0, -480, 0, 0); gr.addColorStop(0, '#2a1111'); gr.addColorStop(1, '#0a0606'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,200,160,.35)'; g.lineWidth = 2.5; g.stroke();
  },
});

/* ---- Devas (blue-skinned, conical crowns) ---- */
function deva(o) {
  return spec(deepMerge({
    seed: 7, sw: 90, waist: 58, rim: '#f2f6ff',
    skin: { d: '#44566f', b: '#6a809c', l: '#97abc6' },
    cloth: { dhoti: '#d9d3bf', belt: GOLD, pouch: '#2a3a46', trim: GOLD },
    sash: '#2d3d46', beads: '#e9e7de', pendant: '#9fd8ff',
    head: { jaw: 22, fw: 40, iris: '#1c1f24', tilak: 'U', browW: 4.4 },
    crown: { type: 'cone', color: GOLD, dark: '#14181c', flare: '#14181c', h: 96, tiers: 5 },
    drape: { color: '#e9e4d0', trim: GOLD, side: -1, hem: -190 },
    props: { R: 'vajra' },
  }, o));
}
CAST.indra = deva({ seed: 8, sw: 98, props: { R: 'vajra' }, crown: { h: 108 } });
CAST.agni = deva({ seed: 9, skin: { d: '#7b4e3a', b: '#a96f52', l: '#d29a78' }, crown: { type: 'flame', color: GOLD }, cloth: { dhoti: '#9c4a2a', belt: GOLD, pouch: '#3a1c10', trim: GOLD }, props: { R: 'diya' }, head: { tilak: 'tri' }, rim: '#ffe3b8' });
CAST.vayu = deva({ seed: 10, skin: { d: '#59706b', b: '#7f9c94', l: '#a8c4bc' }, cloth: { dhoti: '#bfd0c8', belt: GOLD, pouch: '#244', trim: GOLD }, props: { R: 'bow' }, crown: { type: 'bun', color: GOLD, hair: '#15110e' } });
CAST.varuna = deva({ seed: 11, skin: { d: '#2f5360', b: '#46778a', l: '#74a3b5' }, cloth: { dhoti: '#c8d6d8', belt: GOLD, pouch: '#1d3a44', trim: GOLD }, props: { R: 'conch' }, head: { beard: 'goatee', beardCol: '#e8e8e2' } });
CAST.kubera = deva({ seed: 12, sw: 96, waist: 66, skin: { d: '#6c6240', b: '#948a5b', l: '#bcb184' }, cloth: { dhoti: '#e0d5a8', belt: GOLD, pouch: '#4c4020', trim: GOLD }, props: { R: 'mace' }, crown: { h: 90 } });

/* ---- Durga: warm-skinned goddess, red sari, tall crown, eight arms, halo ---- */
CAST.durga = spec({
  seed: 14, female: true, sw: 70, waist: 46, extraArms: 3, rim: '#ffe6c0',
  skin: { d: '#7a5646', b: '#a87d68', l: '#d3a88f' },
  skirt: { w: 168, color: '#8c2b2f', trim: GOLD, stripes: 'rgba(230,185,90,.22)' },
  top: { color: '#a8352f', trim: GOLD, neckline: true },
  armlet: GOLD, armletH: 24, arm: { u: 112, f: 100, w: 28 }, necklace: true, pendant: '#ffd9a0',
  head: { jaw: 17, fw: 37, iris: '#201512', lip: '#8a2a30', lash: '#120c0a', browW: 3, tilak: null },
  hair: { color: '#15100d', len: 210 },
  crown: { type: 'cone', color: GOLD, dark: '#5a1d1f', flare: '#b8923e', h: 118, tiers: 6 },
  drape: { color: '#b13a33', trim: GOLD, w: 56, side: 1, hem: -110 },
  halo: { r: 175, color: '#ffe8b0' },
  extraProps: ['sword', 'bell', 'chakra', 'conch', 'trident', 'shield', 'lotus', 'bow'],
  props: { L: 'lotus', R: 'trident' },
});

/* ---- Bhramari Devi: indigo-dark goddess, bee-stripe skirt, bee crown with antennae, translucent wings, six arms ---- */
CAST.bhramari = spec({
  seed: 16, female: true, sw: 72, waist: 46, extraArms: 2, rim: '#ffeaa8',
  skin: { d: '#2a3558', b: '#46567f', l: '#7487b3' },
  skirt: { w: 176, color: '#14111a', trim: '#f0c24a', stripes: 'rgba(240,194,74,.55)' },
  top: { color: '#1b1722', trim: '#f0c24a', neckline: true },
  armlet: '#f0c24a', armletH: 24, arm: { u: 112, f: 100, w: 28 }, necklace: true, pendant: '#ffd24a',
  head: { jaw: 17, fw: 37, iris: '#ffd24a', eyeWhite: '#2a2a2a', glow: '#ffd24a', lip: '#c2902a', lash: '#080808', browW: 3, tilak: null, glowAura: '#ffcf4a' },
  hair: { color: '#08070a', len: 230 },
  crown: { type: 'bee', color: '#f0c24a', dark: '#12100c' },
  drape: { color: '#1a1722', trim: '#f0c24a', w: 56, side: 1, hem: -110 },
  halo: { r: 170, color: '#ffe08a' },
  extraProps: ['bee', 'lotus', 'bell', 'chakra', 'bee', 'trident'].slice(0, 4),
  props: { L: 'bee', R: 'trident' },
  back(g, S, st) { /* four translucent bee-wings */
    const f = Math.sin(st.t * 9) * .06;
    for (const k of [-1, 1]) for (const [ang, len, w, y] of [[1.0, 330, 90, -470], [1.5, 250, 70, -430]]) {
      g.save(); g.translate(k * 40, y); g.rotate(k * (ang + f)); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -len * .3, -w * .8, -len * .9, 0, -len); g.bezierCurveTo(w * .8, -len * .9, w, -len * .3, 0, 0); g.closePath();
      const gr = g.createLinearGradient(0, 0, 0, -len); gr.addColorStop(0, 'rgba(255,224,140,.38)'); gr.addColorStop(1, 'rgba(210,235,255,.10)'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(255,240,190,.55)'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(255,240,190,.28)'; g.lineWidth = 1.4; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(i * w * .4, -len * .55, i * w * .22, -len * .92); g.stroke(); } g.restore();
    }
  },
});

/* ---- a nameless asura soldier (full rig, used close up) ---- */
CAST.asuraSoldier = spec({
  seed: 21, sw: 100, waist: 64, rim: '#ffd9b0',
  skin: { d: '#34292a', b: '#523f3d', l: '#765a56' },
  cloth: { dhoti: '#3a1717', belt: '#8c7236', pouch: '#14100e', trim: '#8c7236' },
  top: { color: '#201c19', trim: '#8c7236', plate: true }, boots: '#1d1a17', pauldrons: true,
  head: { jaw: 27, fw: 41, beard: 'goatee', beardCol: '#15110e', moustache: 'small', iris: '#ff7a44', glow: '#ff6a30', tusks: true },
  crown: { type: 'horn', color: '#8c7236', dark: '#1a1613', gem: '#a02a1c' },
  props: { R: 'sword' }, armlet: '#8c7236',
});

/* --------------------------- lion (Durga's vahana) --------------------------- */
function drawLion(g, S, st) {
  const t = st.t, b = Math.sin(t * 1.8) * 3;
  const fur = '#9c8458', dk = '#5d4a2c', lt = '#d5bf8c', rim = 'rgba(255,240,200,.55)';
  g.save();
  /* back legs + body */
  g.beginPath(); g.moveTo(-170, -10); g.bezierCurveTo(-190, -170, -120, -270 + b, 0, -280 + b); g.bezierCurveTo(120, -270 + b, 190, -170, 170, -10); g.closePath();
  g.fillStyle = hgradLion(g, fur, dk, lt); g.fill(); g.strokeStyle = rim; g.lineWidth = 2.4; g.stroke();
  /* front paws */
  for (const k of [-1, 1]) { limb(g, k * 54, -210 + b, k * 64, -22, 60, 50, fur, rim, 'rgba(255,240,200,.3)'); g.beginPath(); g.ellipse(k * 66, -12, 40, 18, 0, 0, TAU); g.fillStyle = fur; g.fill(); g.stroke(); g.strokeStyle = dk; g.lineWidth = 3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(k * 66 + i * 14, -6); g.lineTo(k * 66 + i * 14, 6); g.stroke(); } g.strokeStyle = rim; }
  /* mane */
  g.save(); g.translate(0, -330 + b);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, l1 = 118 + (i % 2) * 26 + Math.sin(t * 2 + i) * 4; g.beginPath(); g.moveTo(Math.cos(a - .12) * 80, Math.sin(a - .12) * 80); g.lineTo(Math.cos(a) * l1, Math.sin(a) * l1); g.lineTo(Math.cos(a + .12) * 80, Math.sin(a + .12) * 80); g.closePath(); g.fillStyle = i % 2 ? '#7a6238' : '#a8905f'; g.fill(); g.strokeStyle = rim; g.lineWidth = 1.4; g.stroke(); }
  g.beginPath(); g.arc(0, 0, 88, 0, TAU); g.fillStyle = '#8a7347'; g.fill();
  /* face */
  g.beginPath(); g.ellipse(0, 6, 62, 66, 0, 0, TAU); g.fillStyle = lt; g.fill(); g.strokeStyle = rim; g.lineWidth = 2; g.stroke();
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 24, -8, 12, 8, k * .2, 0, TAU); g.fillStyle = '#f2e7c0'; g.fill(); g.beginPath(); g.arc(k * 24, -8, 5, 0, TAU); g.fillStyle = '#2a1a0a'; g.fill(); g.strokeStyle = '#2a1a0a'; g.lineWidth = 4; g.beginPath(); g.moveTo(k * 8, -24); g.lineTo(k * 38, -20); g.stroke(); }
  g.fillStyle = '#4a3322'; g.beginPath(); g.moveTo(-14, 8); g.lineTo(14, 8); g.lineTo(0, 24); g.closePath(); g.fill();
  g.strokeStyle = '#4a3322'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 24); g.lineTo(0, 36); g.quadraticCurveTo(-18, 52, -30, 40); g.moveTo(0, 36); g.quadraticCurveTo(18, 52, 30, 40); g.stroke();
  g.fillStyle = '#efe6cf'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 12, 42); g.lineTo(k * 16, 60); g.lineTo(k * 6, 44); g.fill(); }
  g.restore(); g.restore();
}
function hgradLion(g, c1, c0, c2) { const gr = g.createLinearGradient(-170, 0, 170, 0); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2); return gr; }

CAST.lion = { custom: drawLion, sw: 90 };
