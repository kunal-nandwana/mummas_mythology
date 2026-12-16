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

/* =====================================================================
   Kalki Avatar cast (Dec 2026): Kalki, Parshuram, Kali, Padmavati, Mahadev, Vishnu, the horse and the parrot.
   ===================================================================== */
function man(o) { /* plain villager / brahmin: no jewellery */
  return spec(deepMerge({
    seed: 40, sw: 86, waist: 56, rim: '#ffe9c8', armlet: false, necklace: false, soft: true,
    skin: { d: '#6a4a3a', b: '#8d6650', l: '#b58c72' },
    cloth: { dhoti: '#d9d2bc', belt: '#8a7a56', pouch: null, trim: '#8a7a56', long: true, fold: '#9a5a3a' },
    head: { jaw: 22, fw: 39, iris: '#1c1612', browW: 4.6, earring: false, crop: '#1c1713' }, crown: { type: 'none' }, arm: { u: 112, f: 102, w: 30 }, props: {},
  }, o));
}
function woman(o) {
  return spec(deepMerge({
    seed: 50, female: true, sw: 70, waist: 46, rim: '#ffe6c0',
    skin: { d: '#8a5f4a', b: '#b5866c', l: '#dcb298' },
    skirt: { w: 156, color: '#2f7a74', trim: GOLD, stripes: 'rgba(230,185,90,.2)' },
    top: { color: '#c24a63', trim: GOLD, neckline: true },
    armlet: GOLD, arm: { u: 110, f: 98, w: 27 }, necklace: true, pendant: '#ffd9a0',
    head: { jaw: 17, fw: 37, iris: '#201512', lip: '#8a2a30', lash: '#120c0a', browW: 3 },
    hair: { color: '#15100d', len: 200 }, crown: { type: 'none' }, drape: { color: '#d8a640', trim: GOLD, w: 52, side: 1, hem: -110 }, props: {},
  }, o));
}
function asuraV(o) { return spec(deepMerge(Object.assign({}, CAST.asuraSoldier), o)); }

/* Kalki: deep blue-black skin (tamal), yellow pitambar, gold cone crown, Kaustubh gem and Shrivatsa */
CAST.kalki = deva({
  seed: 31, sw: 96, waist: 58, rim: '#fff0c8',
  skin: { d: '#233a58', b: '#3d5f8a', l: '#7092bb' },
  cloth: { dhoti: '#e3b936', belt: '#c0402a', pouch: null, trim: '#c0402a', long: true, fold: '#c0402a' },
  sash: '#e0a82a', beads: '#f6e6c0', pendant: '#d83a2e', gem: '#d83a2e',
  head: { tilak: 'U', browW: 4.6 }, crown: { type: 'cone', color: GOLD, dark: '#1a1f2c', h: 112, tiers: 6 },
  drape: { color: '#f0cf5a', trim: GOLD, side: -1, hem: -190 }, halo: { r: 150, color: '#fff2c0' },
  props: { R: 'sword' },
});
/* Kalki on the horse: same face and clothes, seated without legs (drawn below) */
const KALKI_SEAT = deva(Object.assign({}, { seed: 31, seated: true, noLegs: true, sw: 96, waist: 58, rim: '#fff0c8',
  skin: { d: '#233a58', b: '#3d5f8a', l: '#7092bb' }, cloth: { dhoti: '#e3b936', belt: '#c0402a', pouch: null, trim: '#c0402a' }, sash: '#e0a82a', beads: '#f6e6c0', pendant: '#d83a2e', gem: '#d83a2e',
  head: { tilak: 'U', browW: 4.6 }, crown: { type: 'cone', color: GOLD, dark: '#1a1f2c', h: 112, tiers: 6 }, drape: { color: '#f0cf5a', trim: GOLD, side: -1, hem: -190 }, props: { R: 'sword' } }));

/* Vishnu / the four-armed form of Kalki */
CAST.vishnu = deva({
  seed: 32, sw: 92, extraArms: 1, rim: '#fff4d0',
  skin: { d: '#2c4a86', b: '#4a74c0', l: '#8fb4f2' },
  cloth: { dhoti: '#eab92f', belt: GOLD, pouch: null, trim: GOLD, long: true, fold: '#c0402a' }, sash: '#d9a52a', pendant: '#7fd8ff',
  crown: { type: 'cone', color: GOLD, dark: '#14203c', h: 138, tiers: 7 }, head: { tilak: 'U' },
  drape: { color: '#f4d470', trim: GOLD, side: -1, hem: -190 }, halo: { r: 190, color: '#fff2c0' },
  extraProps: ['chakra', 'mace'], props: { L: 'conch', R: 'lotus' },
});

CAST.parshuram = man({
  seed: 33, sw: 106, waist: 62, rim: '#ffd9b0',
  skin: { d: '#5a3626', b: '#82523a', l: '#ad7a5a' },
  cloth: { dhoti: '#c4601f', belt: '#6b3a1c', pouch: null, trim: '#e0a040' }, sash: '#7a3a1a', beads: '#5a3a1a', necklace: true, pendant: '#7a4a22', armlet: '#7a4a22',
  head: { jaw: 25, fw: 41, beard: 'long', beardCol: '#d9d3c4', hairCol: '#d9d3c4', brow: '#d9d3c4', browW: 6, tilak: 'tri', iris: '#2a1608' },
  crown: { type: 'jata', hair: '#cfc8b8', color: '#8a6a3a' }, arm: { u: 122, f: 110, w: 38 }, props: { R: 'axe' }, halo: null,
});
CAST.markandeya = man({ seed: 34, sw: 80, skin: { d: '#5a4a38', b: '#85705a', l: '#b19a80' }, cloth: { dhoti: '#e0d8bf', belt: '#8a7a56' }, head: { beard: 'long', beardCol: '#ece9e1', hairCol: '#ece9e1', brow: '#d8d4ca', tilak: 'tri' }, crown: { type: 'jata', hair: '#e5e1d6', color: '#9a7a46' }, props: { L: 'mala' }, necklace: true, beads: '#7a4a22', halo: { r: 130, color: '#fff2c4' } });
CAST.narada = man({ seed: 35, skin: { d: '#7a5a42', b: '#a37d60', l: '#cfa688' }, cloth: { dhoti: '#f0ead8', belt: '#c9b27a' }, sash: '#d9d3bc', necklace: true, beads: '#7a4a22', head: { tilak: 'U', browW: 4 }, crown: { type: 'bun', hair: '#15110e', color: GOLD }, props: { L: 'mala' }, halo: { r: 120, color: '#fff2c4' } });
CAST.vishnuyasha = man({ seed: 36, head: { beard: 'goatee', beardCol: '#2a2420', tilak: 'U' }, crown: { type: 'bun', hair: '#15110e', color: '#8a7a56' }, strap: '#d9d3bc', sash: null });
CAST.vishnuyasha.sash = null;
CAST.villager1 = man({ seed: 37, skin: { d: '#6a4a3a', b: '#8d6650', l: '#b58c72' }, cloth: { dhoti: '#b8ad90', belt: '#6a5a3a' }, crown: { type: 'none' }, head: { stubble: true } });
CAST.villager2 = man({ seed: 38, sw: 80, skin: { d: '#7a5a46', b: '#a47c62', l: '#cfa688' }, cloth: { dhoti: '#8a7f62', belt: '#5a4a2a' }, crown: { type: 'bun', hair: '#2a2420', color: '#6a5a3a' } });
CAST.villager3 = man({ seed: 39, sw: 82, skin: { d: '#5a3e30', b: '#7d5a46', l: '#a67c64' }, cloth: { dhoti: '#a09574', belt: '#4a3a22' }, head: { beard: 'goatee', beardCol: '#8a8478' } });
/* ---- Crowd (Dec 2026): varied ordinary people, so a group of villagers never looks like copies ---- */
const VIL_TOP = (color, trim) => ({ color, trim: trim || '#6a5a3a', neckline: true });
CAST.villager4 = man({ seed: 81, sw: 84, skin: { d: '#6a4634', b: '#8f6248', l: '#b8876a' }, cloth: { dhoti: '#e6dfc8', belt: '#8a4a2a', fold: '#7a3a2a' }, top: VIL_TOP('#b09a6a'), sleeve: '#b09a6a', crown: { type: 'turban', color: '#c9a35a', h: 64, tail: true }, head: { moustache: 'small', hairCol: '#15110e', crop: null } });
CAST.villager5 = man({ seed: 82, sw: 78, waist: 52, skin: { d: '#5a3e30', b: '#80584a', l: '#a97e66' }, cloth: { dhoti: '#8c8168', belt: '#4a3a22', fold: '#5a4a32' }, crown: { type: 'turban', color: '#3d5a7a', h: 58 }, head: { moustache: 'small', hairCol: '#15110e', crop: null, browW: 5.2 } });
CAST.villager6 = man({ seed: 83, sw: 82, skin: { d: '#7a5a46', b: '#a47c62', l: '#cfa688' }, cloth: { dhoti: '#cfc7a8', belt: '#8a7a56', fold: '#8a6a42' }, drape: { color: '#d8d0b4', trim: '#8a7a56', side: 1, hem: -170 }, crown: { type: 'turban', color: '#e6e0cc', h: 52 }, head: { beard: 'full', beardCol: '#e8e4da', brow: '#d8d4ca', crop: null, hairCol: '#e8e4da' } });
CAST.elder1 = man({ seed: 84, sw: 76, waist: 52, skin: { d: '#6a4a3a', b: '#8d6650', l: '#b58c72' }, cloth: { dhoti: '#dcd5be', belt: '#8a7a56', fold: '#8a6a42' }, drape: { color: '#e4dcc4', trim: '#8a7a56', side: -1, hem: -160 }, crown: { type: 'turban', color: '#f0ece0', h: 56 }, head: { beard: 'long', beardCol: '#f2efe6', brow: '#e0dcd0', crop: null, hairCol: '#f2efe6', jaw: 19 }, crouchy: true });
CAST.worker1 = man({ seed: 85, sw: 88, skin: { d: '#5a3e30', b: '#7d5a46', l: '#a67c64' }, cloth: { dhoti: '#9a8e6c', belt: '#4a3a22', fold: '#6a5a3a' }, crown: { type: 'none' }, head: { stubble: true, crop: '#120f0c' } });
CAST.farmer = man({ seed: 86, sw: 84, skin: { d: '#6a4a3a', b: '#8d6650', l: '#b58c72' }, cloth: { dhoti: '#b5a888', belt: '#5a4a2a', fold: '#7a6a3a' }, top: VIL_TOP('#8a8a74'), sleeve: '#8a8a74', crown: { type: 'turban', color: '#a8472f', h: 56 }, head: { moustache: 'big', hairCol: '#15110e', crop: null } });
const SARI = (o) => woman(deepMerge({ hair: null, crown: { type: 'veil', color: '#d8cfb8' }, armlet: false, necklace: false, head: { lip: '#7a3a3a' }, drape: null, top: { color: '#d8cfb8', trim: '#8a7a56', neckline: true } }, o));
CAST.woman1 = SARI({ seed: 91, skin: { d: '#8a5f4a', b: '#b5866c', l: '#dcb298' }, skirt: { w: 150, color: '#c8d6dc', trim: '#7a8a96', stripes: 'rgba(255,255,255,.1)' }, crown: { color: '#c8d6dc' }, top: { color: '#8aa0ac', trim: '#6a7a86', neckline: true } });
CAST.woman2 = SARI({ seed: 92, skin: { d: '#7a5240', b: '#a67a62', l: '#cfa488' }, skirt: { w: 150, color: '#b5522f', trim: '#e0b060', stripes: 'rgba(240,200,120,.15)' }, crown: { color: '#c9663a', trim: '#e0b060' }, top: { color: '#8a3a22', trim: '#e0b060', neckline: true }, necklace: true });
CAST.woman3 = SARI({ seed: 93, skin: { d: '#6a4634', b: '#94684e', l: '#bf9278' }, skirt: { w: 148, color: '#cfc7a8', trim: '#8a7a56', stripes: 'rgba(120,100,60,.14)' }, crown: { color: '#e6dfc8', trim: '#8a7a56' }, top: { color: '#9a8a6a', trim: '#8a7a56', neckline: true } });
CAST.seth = deva({ seed: 41, sw: 100, waist: 76, skin: { d: '#7a5a3e', b: '#a37a56', l: '#d0a47c' }, cloth: { dhoti: '#a8352f', belt: GOLD, pouch: '#2a1a10', trim: GOLD }, sash: '#e0b84a', beads: '#f3e6b4', pendant: '#ff6a5a', crown: { type: 'none' }, head: { tilak: 'tri', moustache: 'small', hairCol: '#15110e', iris: '#1a1410' }, props: { R: 'none' } });
CAST.rajaK = deva({ seed: 42, sw: 104, skin: { d: '#5a3a30', b: '#835548', l: '#b07e6c' }, cloth: { dhoti: '#5c1f26', belt: GOLD, pouch: '#1a0f10', trim: GOLD }, sash: '#2a1214', pendant: '#d34030', crown: { type: 'cone', color: '#b99342', dark: '#240d10', h: 96, tiers: 5 }, head: { tilak: null, moustache: 'big', hairCol: '#15110e', brow: '#15110e', iris: '#2a1608' }, props: { R: 'sword' }, drape: { color: '#7a1f26', trim: GOLD, side: -1, hem: -190 } });
CAST.maru = deva({ seed: 43, skin: { d: '#7a4a2e', b: '#a8704a', l: '#d19c76' }, cloth: { dhoti: '#e0862a', belt: GOLD, pouch: null, trim: GOLD }, crown: { color: '#f0a83a' }, head: { tilak: 'tri' }, props: { R: 'mace' }, rim: '#ffe0b0' });
CAST.devapi = deva({ seed: 44, skin: { d: '#667284', b: '#94a1b6', l: '#c4cfdf' }, cloth: { dhoti: '#dde3ee', belt: '#c8d0dc', pouch: null, trim: '#c8d0dc' }, crown: { color: '#cfd6e0' }, props: { R: 'bow' }, rim: '#e8f0ff' });
CAST.brihadratha = deva({ seed: 45, sw: 96, skin: { d: '#7a5238', b: '#a47450', l: '#cfa07a' }, cloth: { dhoti: '#2f7a74', belt: GOLD, pouch: null, trim: GOLD }, crown: { color: GOLD, h: 90 }, head: { beard: 'goatee', beardCol: '#cfc8b8', tilak: 'tri' }, props: { R: 'none' } });
CAST.dharma = deva({ seed: 46, sw: 94, skin: { d: '#8e8670', b: '#c0b79a', l: '#ece3c4' }, cloth: { dhoti: '#f4efe0', belt: GOLD, pouch: null, trim: GOLD }, head: { beard: 'long', beardCol: '#fffdf4', hairCol: '#fffdf4', brow: '#e8e4d8', tilak: 'tri' }, crown: { type: 'jata', hair: '#f4f0e4', color: GOLD }, props: { R: 'lotus' }, halo: { r: 150, color: '#fff7d8' } });
CAST.krita = deva({ seed: 47, skin: { d: '#9a7420', b: '#d4ac4a', l: '#f6e49a' }, cloth: { dhoti: '#fff1c4', belt: GOLD, pouch: null, trim: GOLD }, crown: { color: '#ffe08a', h: 120 }, head: { tilak: 'U' }, props: { R: 'lotus' }, halo: { r: 150, color: '#fff2b8' }, rim: '#fff8d8' });
CAST.bhai1 = deva({ seed: 51, sw: 88, skin: { d: '#6a4a38', b: '#8f6a52', l: '#b88f74' }, cloth: { dhoti: '#c9c2a8', belt: GOLD, pouch: null }, crown: { type: 'bun', color: GOLD, hair: '#15110e' }, props: { R: 'none' }, head: { tilak: 'U' } });
CAST.bhai2 = deva({ seed: 52, sw: 88, skin: { d: '#5e4434', b: '#83614a', l: '#ac856a' }, cloth: { dhoti: '#d6c9a0', belt: GOLD, pouch: null }, crown: { type: 'bun', color: GOLD, hair: '#15110e' }, props: { R: 'none' }, head: { tilak: 'tri' } });
CAST.bhai3 = deva({ seed: 53, sw: 88, skin: { d: '#74503c', b: '#9a7058', l: '#c49c82' }, cloth: { dhoti: '#bdb596', belt: GOLD, pouch: null }, crown: { type: 'bun', color: GOLD, hair: '#15110e' }, props: { R: 'none' }, head: { tilak: 'U', beard: 'goatee', beardCol: '#15110e' } });

CAST.mahadev = spec({
  seed: 60, sw: 100, waist: 62, rim: '#e8f2ff',
  skin: { d: '#7f8ea8', b: '#b4c0d4', l: '#e6ecf5' },
  cloth: { dhoti: '#a4752f', belt: '#d9b65c', pouch: null, trim: '#5a3a14' }, sash: null, beads: '#6a4a2a', pendant: '#e8e0c8', armlet: '#6a4a2a',
  head: { jaw: 23, fw: 40, iris: '#1a1c22', tilak: 'tri', browW: 5, earring: false, beard: 'goatee', beardCol: '#1a1612' },
  crown: { type: 'jata', hair: '#1a1612', color: '#cfd6e0' }, halo: { r: 160, color: '#dfeaff' },
  arm: { u: 118, f: 106, w: 34 }, props: { R: 'trident' },
  front(g, S, st) { /* crescent moon on the jata, and the glow of the third eye */
    g.save(); g.translate(30, -738); g.rotate(.4); g.beginPath(); g.arc(0, 0, 24, .6, TAU - .6); g.arc(9, 0, 19, TAU - .7, .7, true); g.closePath(); g.fillStyle = '#f4f0dc'; g.fill(); g.restore();
    g.strokeStyle = 'rgba(210,225,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, -740); g.quadraticCurveTo(-40, -690, -34, -620); g.stroke();
  },
});

CAST.kali = spec({
  seed: 61, sw: 82, waist: 52, rim: '#d8ff9a',
  skin: { d: '#2e382d', b: '#4e5f49', l: '#7e9276' },
  cloth: { dhoti: '#241c30', belt: '#7a8a3a', pouch: '#0c0a10', trim: '#7a8a3a' },
  top: { color: '#1b1424', trim: '#7a8a3a', plate: false, gem: '#9aff4a' }, sash: null, beads: '#c9d6a0', pendant: '#9aff4a', armlet: '#7a8a3a', gem: '#9aff4a',
  head: { jaw: 31, fw: 37, iris: '#c9ff5a', eyeWhite: '#1c2418', glow: '#9aff4a', tusks: true, browW: 7, stubble: true, earring: false, tilak: null },
  crown: { type: 'spike', color: '#8d8a4a', dark: '#16121c', n: 7, h: 160 },
  arm: { u: 130, f: 118, w: 30 }, props: { R: 'staffK' }, legSpread: 36,
  back(g, S, st) { /* ragged violet cloak and green smoke */
    const sw = Math.sin(st.t * 1.4) * 12;
    g.beginPath(); g.moveTo(-96, -490); g.bezierCurveTo(-200 + sw, -320, -230 + sw, -120, -190 + sw, 10); for (let i = 0; i < 7; i++) g.lineTo(-190 + i * 63 + sw * (1 - i / 7), 10 + (i % 2 ? 34 : -6)); g.bezierCurveTo(230 + sw, -120, 200 + sw, -320, 96, -490); g.closePath();
    const gr = g.createLinearGradient(0, -490, 0, 20); gr.addColorStop(0, '#2a1f38'); gr.addColorStop(1, '#07050a'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(190,255,130,.35)'; g.lineWidth = 2.4; g.stroke();
    for (let i = 0; i < 6; i++) { const k = i % 2 ? 1 : -1, ph = st.t * .9 + i; g.strokeStyle = `rgba(150,255,110,${.1 + .06 * Math.sin(ph)})`; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(k * (50 + i * 12), -300); g.bezierCurveTo(k * (110 + i * 20) + Math.sin(ph) * 20, -420, k * (30 + i * 10), -560, k * (80 + i * 16) + Math.cos(ph) * 24, -720 - i * 10); g.stroke(); }
  },
});
CAST.kin1 = woman({ seed: 62, skin: { d: '#3c4538', b: '#5f6d58', l: '#8d9c84' }, skirt: { color: '#2a1f3a', trim: '#7a8a3a', stripes: 'rgba(160,230,100,.2)' }, top: { color: '#1b1424', trim: '#7a8a3a', neckline: true }, drape: { color: '#2a1f3a', trim: '#7a8a3a', side: 1, hem: -110 }, armlet: '#7a8a3a', head: { iris: '#c9ff5a', glow: '#9aff4a', lip: '#2a3a24' }, hair: { color: '#0c0a10', len: 230 }, crown: { type: 'spike', color: '#8d8a4a', dark: '#16121c', n: 5, h: 90 }, rim: '#d8ff9a', pendant: '#9aff4a' });
CAST.kin2 = asuraV({ seed: 63, skin: { d: '#2b3326', b: '#47563f', l: '#718468' }, cloth: { dhoti: '#241c30', belt: '#7a8a3a', pouch: '#0c0a10' }, top: { color: '#1b1424', trim: '#7a8a3a', plate: true }, head: { iris: '#c9ff5a', glow: '#9aff4a', beard: null, moustache: null }, crown: { type: 'spike', color: '#8d8a4a', dark: '#16121c', n: 5, h: 120 }, props: { R: 'sword' }, rim: '#d8ff9a' });
CAST.kok = asuraV({ seed: 64, sw: 112, skin: { d: '#5a2a22', b: '#8a4a38', l: '#b57a62' }, top: { color: '#3a1a14', trim: '#c9a24a', plate: true }, head: { iris: '#ffb040', glow: '#ff8a20' }, props: { R: 'mace' } });
CAST.vikok = asuraV({ seed: 65, sw: 112, skin: { d: '#22343e', b: '#3d5a68', l: '#6e8fa0' }, top: { color: '#142028', trim: '#9ab6c8', plate: true }, head: { iris: '#9ae0ff', glow: '#6ac8ff' }, props: { R: 'trident' } });
CAST.kataDhvaj = asuraV({ seed: 66, skin: { d: '#3a4658', b: '#5a6c84', l: '#8ea2bc' }, head: { iris: '#bfe6ff', glow: '#9ad0ff' }, props: { R: 'bow' }, rim: '#e8f4ff' });
CAST.vikanj = asuraV({ seed: 67, skin: { d: '#44352a', b: '#6a5240', l: '#947a64' }, head: { iris: '#ffd070', glow: '#ffb040' }, props: { R: 'shield' }, rim: '#fff0d0' });

CAST.padmavati = woman({ seed: 70, skin: { d: '#9a6c54', b: '#c79880', l: '#ecc8b0' }, skirt: { w: 160, color: '#2f7a74', trim: GOLD, stripes: 'rgba(240,210,120,.22)' }, top: { color: '#c24a63', trim: GOLD, neckline: true }, drape: { color: '#e8c25a', trim: GOLD, side: 1, hem: -110 },
  crown: { type: 'cone', color: GOLD, dark: '#5a1d3f', flare: '#b8923e', h: 78, tiers: 4 }, halo: { r: 150, color: '#ffe8c8' }, props: { L: 'lotus' } });
CAST.kaumudi = woman({ seed: 71, skin: { d: '#8a5f4a', b: '#b5866c', l: '#dcb298' }, skirt: { color: '#6a3a8a', trim: GOLD }, top: { color: '#d8a640', trim: GOLD }, drape: { color: '#7a4a9a', trim: GOLD, side: 1, hem: -110 }, crown: { type: 'cone', color: GOLD, dark: '#3a2050', h: 70, tiers: 4 } });
CAST.rama = woman({ seed: 72, skin: { d: '#8a6048', b: '#b88a6c', l: '#e0b89c' }, skirt: { color: '#8a3a5e', trim: GOLD }, top: { color: '#e0a64a', trim: GOLD, neckline: true }, drape: { color: '#d96a8a', trim: GOLD, side: 1, hem: -110 }, crown: { type: 'cone', color: GOLD, dark: '#4a1a30', h: 74, tiers: 4 }, props: { L: 'lotus' } });
CAST.sulocha = woman({ seed: 73, skin: { d: '#5a6a64', b: '#8a9a94', l: '#bccac4' }, skirt: { color: '#5a6a72', trim: '#9aaab0', stripes: null }, top: { color: '#6a7a82', trim: '#9aaab0', neckline: true }, drape: { color: '#7a8a92', trim: '#9aaab0', side: 1, hem: -110 }, armlet: '#9aaab0', pendant: '#bccac4', hair: { color: '#2a2a2e', len: 220 }, rim: '#dce8f0' });
CAST.sumati = woman({ seed: 74, skin: { d: '#8a6048', b: '#b0846a', l: '#d8b094' }, skirt: { w: 150, color: '#e6e0cf', trim: '#d9b65c', stripes: null }, top: { color: '#c9632e', trim: GOLD, neckline: true }, drape: { color: '#e6e0cf', trim: GOLD, side: 1, hem: -110 }, armlet: '#c9a24a', necklace: true, pendant: '#c9632e' });
CAST.shakti1 = woman({ seed: 75, skin: { d: '#9a6a54', b: '#c79880', l: '#ecc8b0' }, skirt: { color: '#b8323a', trim: GOLD }, top: { color: '#d8a640', trim: GOLD }, drape: { color: '#d96a6a', trim: GOLD, side: 1, hem: -110 }, crown: { type: 'cone', color: GOLD, dark: '#4a1a1e', h: 80, tiers: 4 }, halo: { r: 140, color: '#ffe0c0' }, props: { L: 'lotus' } });
CAST.shakti2 = woman({ seed: 76, skin: { d: '#7a5446', b: '#a67a68', l: '#d4aa98' }, skirt: { color: '#3a5aa0', trim: GOLD }, top: { color: '#e8d8a0', trim: GOLD }, drape: { color: '#7a9ae0', trim: GOLD, side: 1, hem: -110 }, crown: { type: 'cone', color: GOLD, dark: '#1a2a50', h: 80, tiers: 4 }, halo: { r: 140, color: '#d8e8ff' }, props: { L: 'bell' } });
CAST.shakti3 = woman({ seed: 77, skin: { d: '#a67a64', b: '#d2a890', l: '#f2d4c0' }, skirt: { color: '#e6e0cf', trim: GOLD }, top: { color: '#c84a8a', trim: GOLD }, drape: { color: '#f4eede', trim: GOLD, side: 1, hem: -110 }, crown: { type: 'cone', color: GOLD, dark: '#50203a', h: 80, tiers: 4 }, halo: { r: 140, color: '#fff0d8' }, props: { L: 'veda' } });

/* ------------------------------ white horse (Devadatta) ------------------------------ */
function drawHorseBody(g, S, st) {
  const t = st.t, wa = st.walkAmt || 0, ph = st.walkPh || 0, col = S.coat || '#f4f0e4', sh = shade(col, -.2), dk = shade(col, -.42), rim = 'rgba(255,246,214,.75)', gold = '#d9b65c';
  const bob = Math.sin(t * 1.9) * 2 - (wa ? Math.abs(Math.sin(ph)) * 9 * wa : 0);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (S.wings) { /* later-art winged horse: seven feathers, flapping slowly */
    const fl = Math.sin(t * 2.2) * .12;
    for (const k of [0, 1]) for (let i = 0; i < 8; i++) { const a = -2.35 + i * .27 + fl * (i / 8 + .3) - (k ? .05 : 0), len = 300 - Math.abs(i - 3) * 14; g.save(); g.translate(40 + k * 12, -338 + bob); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, -len * .3, -30, -len * .85, 0, -len); g.bezierCurveTo(30, -len * .85, 26, -len * .3, 0, 0); g.fillStyle = k ? shade('#ffffff', -.06 - i * .01) : shade('#ffffff', -.18); g.fill(); g.strokeStyle = rgba(gold, .8); g.lineWidth = 2; g.stroke(); g.restore(); }
  }
  const leg = (hx, hy, off, front, far) => {
    const sw = Math.sin(ph + off) * wa, lift = Math.max(0, Math.cos(ph + off)) * 36 * wa, fx = hx + sw * 52, fy = -20 - lift, kx = (hx + fx) / 2 + (front ? 14 + lift * .3 : -18), ky = hy + (fy - hy) * .52 - lift * .25, c = far ? sh : col;
    limb(g, hx, hy + bob, kx, ky + bob * .5, 50, 32, c, rim); limb(g, kx, ky + bob * .5, fx, fy, 30, 22, c, rim);
    g.beginPath(); g.ellipse(fx + 5, fy + 12, 18, 10, 0, 0, TAU); g.fillStyle = far ? dk : '#3a3024'; g.fill(); g.strokeStyle = rgba(gold, .8); g.lineWidth = 2; g.stroke();
    band(g, (kx + fx) / 2 + 4, fy - 14, 0, 26, 7, gold, 'rgba(255,245,210,.8)');
  };
  leg(112, -218, Math.PI, true, true); leg(-128, -218, .1, false, true);
  /* tail */
  for (const j of [-1, 0, 1]) { g.strokeStyle = j ? '#e8e4d6' : '#fffdf4'; g.lineWidth = 20; g.beginPath(); g.moveTo(-176, -290 + bob + j * 5); g.bezierCurveTo(-236, -270 + j * 8 + Math.sin(t * 2.3) * 12, -250 + Math.sin(t * 1.7 + j) * 16, -190, -222 + Math.sin(t * 2.1) * 14, -96 + j * 10); g.stroke(); }
  /* flowing tail (behind the body) */
  g.save(); g.translate(0, bob); for (let i = 0; i < 9; i++) { const u = i / 8, sw1 = Math.sin(t * 2 + i * .5 + wa * ph) * (10 + wa * 14), x0 = -172, y0 = -300 + u * 22; g.strokeStyle = i % 2 ? '#fffdf4' : '#e3dfd0'; g.lineWidth = 11 - u * 3; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 - 50 - u * 8 + sw1 * .4, y0 + 10, x0 - 86 + sw1, y0 + 70 + u * 30, x0 - 70 + sw1 * 1.4 - u * 18, y0 + 190 + u * 36 - wa * 40); g.stroke(); } g.restore();
  /* body + neck */
  g.save(); g.translate(0, bob);
  g.beginPath(); g.moveTo(-180, -280); g.bezierCurveTo(-190, -340, -120, -352, -40, -340); g.bezierCurveTo(30, -334, 90, -350, 140, -352); g.bezierCurveTo(172, -382, 200, -452, 222, -494); g.lineTo(256, -444); g.bezierCurveTo(244, -384, 214, -330, 192, -290); g.bezierCurveTo(172, -214, 100, -188, 20, -190); g.bezierCurveTo(-80, -184, -162, -198, -180, -250); g.closePath();
  const gr = g.createLinearGradient(0, -350, 0, -186); gr.addColorStop(0, col); gr.addColorStop(.6, col); gr.addColorStop(1, sh); g.fillStyle = gr; g.fill(); g.strokeStyle = rim; g.lineWidth = 2.4; g.stroke();
  g.save(); g.clip(); const sg = g.createRadialGradient(-40, -300, 10, -40, -300, 220); sg.addColorStop(0, 'rgba(255,255,255,.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(-200, -380, 460, 220);
  const bg2 = g.createLinearGradient(0, -300, 0, -186); bg2.addColorStop(0, 'rgba(0,0,0,0)'); bg2.addColorStop(1, 'rgba(60,50,40,.35)'); g.fillStyle = bg2; g.fillRect(-200, -330, 460, 150);
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-110, -280, 60, 42, -.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(100, -290, 46, 38, .3, 0, TAU); g.fill(); g.fillStyle = 'rgba(90,75,60,.14)'; g.beginPath(); g.ellipse(190, -400, 22, 70, .45, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(120,110,90,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-120, -260); g.quadraticCurveTo(-90, -300, -50, -256); g.moveTo(90, -270); g.quadraticCurveTo(130, -310, 160, -270); g.stroke(); g.restore();
  /* saddle cloth + saddle */
  g.beginPath(); g.roundRect(-70, -352, 150, 70, 14); g.fillStyle = '#a8352f'; g.fill(); g.strokeStyle = gold; g.lineWidth = 4; g.stroke(); g.beginPath(); g.roundRect(-52, -334, 114, 34, 8); g.strokeStyle = rgba(gold, .7); g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(-44, -350); g.quadraticCurveTo(10, -386, 66, -350); g.closePath(); g.fillStyle = '#6a2a24'; g.fill(); g.strokeStyle = gold; g.lineWidth = 2.4; g.stroke();
  g.strokeStyle = gold; g.lineWidth = 6; g.beginPath(); g.moveTo(10, -320); g.lineTo(10, -214); g.stroke(); /* girth */
  /* mane */
  for (let i = 0; i < 9; i++) { const u = i / 8, px = lerp(142, 216, u), py = lerp(-354, -490, u), sw = Math.sin(t * 2.6 + i * .8) * 9; g.strokeStyle = i % 2 ? '#fffdf4' : '#e6e2d4'; g.lineWidth = 15; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px - 30, py + 14 + sw, px - 54 + sw, py + 52 - u * 10); g.stroke(); }
  /* head */
  g.beginPath(); g.moveTo(212, -492); g.bezierCurveTo(250, -490, 292, -430, 308, -390); g.quadraticCurveTo(320, -366, 296, -360); g.bezierCurveTo(272, -360, 252, -396, 238, -430); g.bezierCurveTo(226, -446, 208, -470, 212, -492); g.closePath(); g.fillStyle = hgrad(g, 210, 320, shade(col, -.1), col, shade(col, .1)); g.fill(); g.strokeStyle = rim; g.lineWidth = 2.4; g.stroke();
  g.beginPath(); g.moveTo(216, -494); g.lineTo(206, -540); g.lineTo(238, -502); g.closePath(); g.fillStyle = col; g.fill(); g.stroke();
  g.strokeStyle = gold; g.lineWidth = 5; g.beginPath(); g.moveTo(236, -462); g.lineTo(290, -382); g.moveTo(240, -430); g.quadraticCurveTo(262, -408, 276, -394); g.stroke();
  g.beginPath(); g.ellipse(254, -452, 7, 5, .6, 0, TAU); g.fillStyle = '#1a120c'; g.fill(); g.beginPath(); g.arc(256, -454, 2, 0, TAU); g.fillStyle = '#fff'; g.fill();
  g.beginPath(); g.ellipse(304, -376, 3.6, 2.4, .5, 0, TAU); g.fillStyle = '#6a5a4a'; g.fill();
  g.beginPath(); g.arc(224, -500, 7, 0, TAU); g.fillStyle = '#c33a2e'; g.fill(); /* forelock jewel */
  g.strokeStyle = '#a8352f'; g.lineWidth = 3; g.beginPath(); g.moveTo(292, -380); g.quadraticCurveTo(160, -300, 66, -350); g.stroke();
  g.restore();
  leg(118, -214, 0, true, false); leg(-122, -214, Math.PI + .1, false, false);
  g.restore();
}
CAST.horse = { custom: drawHorseBody, sw: 120 };
CAST.horseWinged = { custom: drawHorseBody, sw: 120, wings: true };
CAST.kalkiHorse = { sw: 120, custom(g, S, st) {
  drawHorseBody(g, S, st);
  const wa = st.walkAmt || 0, bob = Math.sin(st.t * 1.9) * 2 - (wa ? Math.abs(Math.sin(st.walkPh || 0)) * 9 * wa : 0), sc = S.rs || .64;
  g.save(); g.translate(0, bob);
  limb(g, 4, -330, 40, -220, 40, 28, '#e3b936', 'rgba(255,240,190,.5)'); limb(g, 40, -220, 52, -128, 28, 20, '#3d5f8a', 'rgba(255,240,190,.5)'); g.beginPath(); g.ellipse(60, -118, 22, 9, 0, 0, TAU); g.fillStyle = '#3d5f8a'; g.fill();
  g.translate(8, -345 + 148 * sc); g.scale(sc, sc);
  drawCharacter(g, KALKI_SEAT, Object.assign({}, st, { walkAmt: 0, walkPh: 0 }));
  g.restore();
} };

/* ------------------------------ Shuka the parrot ------------------------------ */
CAST.parrot = { sw: 40, custom(g, S, st) {
  const t = st.t, fly = st.walkAmt || 0, fl = Math.sin(t * 15) * fly, bob = fly ? Math.sin(t * 7) * 6 : Math.sin(t * 2.4) * 1.5, rim = 'rgba(255,246,214,.7)';
  g.save(); g.translate(0, bob); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-10, -48); g.lineTo(-92, 4 + fl * 6); g.lineTo(-70, 10 + fl * 6); g.lineTo(-4, -34); g.closePath(); g.fillStyle = '#2b8a4a'; g.fill(); g.strokeStyle = rim; g.lineWidth = 1.6; g.stroke();
  g.beginPath(); g.moveTo(-30, 8); g.lineTo(-76, 34); g.moveTo(-6, -36); g.strokeStyle = '#2b6fb0'; g.lineWidth = 6; g.beginPath(); g.moveTo(-80, 6 + fl * 6); g.lineTo(-92, 4 + fl * 6); g.stroke();
  if (!fly) { g.strokeStyle = '#d9b65c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, -18); g.lineTo(-6, 0); g.moveTo(10, -18); g.lineTo(10, 0); g.stroke(); }
  g.save(); g.translate(0, -66); g.rotate(-.3); g.beginPath(); g.ellipse(0, 0, 26, 42, 0, 0, TAU); const bg = g.createLinearGradient(-26, 0, 26, 0); bg.addColorStop(0, '#2f9a48'); bg.addColorStop(.6, '#5cc652'); bg.addColorStop(1, '#a6e46a'); g.fillStyle = bg; g.fill(); g.strokeStyle = rim; g.stroke(); g.restore();
  g.save(); g.translate(-8, -78); g.rotate(fly ? -.5 + fl * .9 : -.1); g.beginPath(); g.ellipse(0, -14, fly ? 16 : 13, fly ? 54 : 34, 0, 0, TAU); g.fillStyle = '#2b8a4a'; g.fill(); g.strokeStyle = rim; g.stroke(); g.fillStyle = '#2b6fb0'; g.beginPath(); g.ellipse(0, fly ? -50 : -34, 9, 14, 0, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.arc(16, -112, 21, 0, TAU); g.fillStyle = '#5cc652'; g.fill(); g.strokeStyle = rim; g.stroke();
  g.strokeStyle = '#d93a3a'; g.lineWidth = 4; g.beginPath(); g.arc(12, -100, 20, .4, 1.6); g.stroke();
  const op = st.talk ? Math.abs(Math.sin(t * 12)) * 7 : 0; g.fillStyle = '#e0452c'; g.beginPath(); g.moveTo(28, -122); g.quadraticCurveTo(56, -118, 48, -96 + op); g.quadraticCurveTo(40, -108, 28, -106); g.closePath(); g.fill(); g.strokeStyle = '#8a2a1c'; g.lineWidth = 1.4; g.stroke();
  g.beginPath(); g.arc(22, -118, 5.4, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(23, -118, 2.6, 0, TAU); g.fillStyle = '#111'; g.fill();
  g.restore();
} };

/* =====================================================================
   Vedic cast (Dec 2026, Indra / Ahilya / Kutsa Short): warm-brown vedic warriors with long black hair, gold shoulder discs,
   a coloured sash with a trailing end, and a vajra. Kutsa is Indra's look-alike: same body, green sash, so the audience (like Indrani) has to look twice.
   ===================================================================== */
function sashTail(color) { /* the loose end of the cross-chest sash, swaying beside the hip (drawn over the body) */
  return function (g, S, st) {
    const t = st.t, sw = S.sw, x0 = sw * .5 + 2, y0 = -336, w1 = Math.sin(t * 1.7 + S.seed) * 9, w2 = Math.sin(t * 1.1 + S.seed * 2) * 14;
    g.beginPath(); g.moveTo(x0 - 12, y0 - 4); g.bezierCurveTo(x0 + 30 + w1, y0 + 70, x0 + 62 + w2, y0 + 150, x0 + 54 + w2 * 1.2, y0 + 240); g.lineTo(x0 + 22 + w2 * 1.2, y0 + 246); g.bezierCurveTo(x0 + 22 + w1, y0 + 150, x0 + 6, y0 + 80, x0 - 22, y0 + 10); g.closePath();
    g.fillStyle = hgrad(g, x0 - 20, x0 + 60, shade(color, -.35), color, shade(color, .22)); g.fill(); g.strokeStyle = rgba(S.rim, .75); g.lineWidth = 2.6; g.stroke();
  };
}
const VEDIC_SKIN = { d: '#5f3a24', b: '#855431', l: '#b07a4e' };
const INK = '#120d0a';
function vedic(o) {
  return spec(deepMerge({
    seed: 61, sw: 98, waist: 64, rim: '#ffe9bf', pauldrons: 'disc', armlet: '#c9a24a', soft: false,
    skin: VEDIC_SKIN, cloth: { dhoti: '#7a2824', belt: '#c9a24a', pouch: null, trim: '#d9b65c', fold: '#4a1512' },
    sash: '#27447c', sashW: 24, necklace: true, pendant: '#f0dea0',
    head: { jaw: 22, fw: 40, iris: '#1b130d', beard: 'full', beardCol: INK, hairCol: INK, moustache: 'small', browW: 5.6, crop: INK },
    hair: { color: INK, len: 250 }, crown: { type: 'knot', hair: INK, color: '#d9b65c' },
    arm: { u: 118, f: 108, w: 37 }, props: { R: 'vajra' }, front: sashTail('#27447c'),
  }, o));
}
CAST.indraV = vedic({ seed: 61 });
CAST.kutsa = vedic({ seed: 62, sash: '#1f6b62', front: sashTail('#1f6b62'), props: {} });
CAST.kutsaBald = vedic({ seed: 62, sash: '#1f6b62', front: sashTail('#1f6b62'), props: {}, hair: null, head: { crop: null }, crown: { type: 'none' } });
CAST.kutsaTurban = vedic({ seed: 62, sash: '#1f6b62', front: sashTail('#1f6b62'), props: {}, hair: null, head: { crop: null }, crown: { type: 'turban', color: '#d8cba4', h: 62, band: '#a8935a' } });
CAST.indrani = woman({
  seed: 63, sw: 72, waist: 48, rim: '#ffe6c0', skin: { d: '#74492f', b: '#a06b46', l: '#cf9a70' },
  skirt: { w: 158, color: '#1f6b62', trim: '#d9b65c', stripes: 'rgba(240,210,120,.16)' }, top: { color: '#7a1f26', trim: '#d9b65c', neckline: true },
  drape: { color: '#2a8a7c', trim: '#d9b65c', w: 56, side: 1, hem: -120 }, armlet: '#d9b65c', pendant: '#f0dea0',
  head: { jaw: 17, fw: 37, iris: '#1b130d', lip: '#8a2a30', lash: '#120c0a', browW: 3.2, tilak: 'dot' }, hair: { color: INK, len: 190 },
  crown: { type: 'cone', color: '#e0b84a', dark: '#3a1410', h: 46, tiers: 3 },
});
CAST.gautama = man({
  seed: 65, sw: 80, waist: 54, rim: '#fff0d0', skin: { d: '#6a4630', b: '#8d6044', l: '#b98c68' },
  cloth: { dhoti: '#e4dcc6', belt: '#8a7a56', fold: '#8a6a42' }, drape: { color: '#cfc8b4', trim: '#8a7a56', side: -1, hem: -170 }, sash: '#b9b2a0', sashW: 20,
  head: { jaw: 21, fw: 39, beard: 'long', beardCol: '#f1eee6', hairCol: '#f1eee6', brow: '#e4e0d6', browW: 5.4, tilak: 'tri', moustache: 'big', crop: null, iris: '#1c1612' },
  crown: { type: 'jata', hair: '#b6b3ab', color: '#8a6a4a', tall: 1.35, bands: '#6e6b64' }, necklace: true, beads: '#6a2a1a', props: { L: 'mala', R: 'kamandalu' },
});
CAST.ahilya = woman({
  seed: 66, sw: 66, waist: 44, rim: '#ffeccc', skin: { d: '#7a4e36', b: '#a87250', l: '#d8a47c' },
  skirt: { w: 150, color: '#ece5d2', trim: '#b8a26a', stripes: null }, top: { color: '#e6dcc5', trim: '#b8a26a', neckline: true },
  drape: { color: '#f2ecdc', trim: '#b8a26a', w: 56, side: 1, hem: -110 }, armlet: '#b8a26a', pendant: '#f4efe0', necklace: true,
  head: { jaw: 17, fw: 36, iris: '#1b130d', lip: '#7a3a3a', lash: '#120c0a', browW: 3, tilak: 'dot' }, hair: { color: INK, len: 170 },
  crown: { type: 'bun', hair: INK, color: '#f4efe0' },
});

/* =====================================================================
   Valmiki / Ratnakar cast (Dec 2026): the dacoit Ratnakar (matted hair with sticks, red tilak, cross strap, brown loincloth, axe),
   Narada (saffron robe, veena), Ratnakar's wife (red sari), father (white dhoti, white moustache), mother (white veil sari),
   travellers, and the old sage Valmiki (white beard, white top-knot, saffron robe, palm-leaf book).
   ===================================================================== */
const RK_INK = '#120d0a';
CAST.ratnakar = man({
  seed: 101, sw: 104, waist: 66, rim: '#ffd9b0', soft: false,
  skin: { d: '#4a2a1a', b: '#6e4126', l: '#9a6238' },
  cloth: { dhoti: '#6a4a2a', belt: '#2a1a10', pouch: null, trim: '#2a1a10', fold: '#3a2414' }, strap: '#3a2414',
  head: { jaw: 25, fw: 42, beard: 'full', beardCol: RK_INK, hairCol: RK_INK, moustache: 'big', browW: 6.4, tilak: 'line', tilakCol: '#c8201e', iris: '#1c120c', crop: null, earring: false },
  hair: { color: RK_INK, len: 240 }, crown: { type: 'matted', hair: RK_INK }, arm: { u: 120, f: 110, w: 38 }, props: { R: 'axe' }, legSpread: 38,
});
/* the same man seated (kneeling / chanting). Props off so the axe is left behind */
CAST.ratnakarSeat = Object.assign({}, CAST.ratnakar, { seated: true, props: {} });
CAST.naradaMuni = man({
  seed: 102, sw: 82, waist: 54, rim: '#ffe9c8', skin: { d: '#8a6446', b: '#b08560', l: '#d8ae88' },
  cloth: { dhoti: '#e8742a', belt: '#b8541a', pouch: null, trim: '#c8641e', long: true, fold: '#b8541a' },
  drape: { color: '#d9621e', trim: '#e8a050', w: 54, side: 1, hem: -230 }, necklace: true, beads: '#4a2814', pendant: '#4a2814',
  head: { jaw: 20, fw: 38, tilak: 'U', browW: 4.2, iris: '#1c1612', moustache: 'small', hairCol: '#15110e', crop: null, earring: false },
  crown: { type: 'bun', hair: '#15110e', color: '#d9b65c' }, props: { L: 'veena' },
});
CAST.wifeR = woman({
  seed: 103, sw: 68, waist: 46, rim: '#ffd9b0', skin: { d: '#8a5a3a', b: '#b8825a', l: '#e0b088' },
  skirt: { w: 160, color: '#d6262a', trim: '#f0b040', stripes: 'rgba(255,200,120,.2)' }, top: { color: '#8a1a22', trim: '#f0b040', neckline: true },
  drape: { color: '#e63a2a', trim: '#f0b040', w: 56, side: 1, hem: -120 }, armlet: '#f0b040', pendant: '#f0b040', necklace: true,
  head: { jaw: 17, fw: 37, iris: '#201512', lip: '#8a2a30', lash: '#120c0a', browW: 3.4, bindi: '#c8161c' }, hair: { color: RK_INK, len: 190 },
  crown: { type: 'bun', hair: RK_INK, color: '#f0b040' },
});
CAST.fatherR = man({
  seed: 104, sw: 78, waist: 54, rim: '#fff0d0', skin: { d: '#7a5238', b: '#a2744f', l: '#cfa07a' },
  cloth: { dhoti: '#f2ead2', belt: '#b8a67a', pouch: null, trim: '#b8a67a', long: true, fold: '#b8a67a' },
  drape: { color: '#f6efd8', trim: '#b8a67a', side: -1, hem: -200 },
  head: { jaw: 20, fw: 39, tilak: 'tri', browW: 5.4, moustache: 'big', beard: 'goatee', beardCol: '#ece8de', hairCol: '#ece8de', brow: '#d8d4ca', crop: '#e9e5da', iris: '#1c1612', earring: false }, props: {},
});
CAST.motherR = SARI({
  seed: 105, sw: 66, rim: '#fff0d0', skin: { d: '#7a5238', b: '#a2744f', l: '#cfa07a' },
  skirt: { w: 152, color: '#f2ead2', trim: '#b8a67a', stripes: null }, crown: { color: '#f2ead2', trim: '#b8a67a', hem: 150 },
  top: { color: '#e6dcc5', trim: '#b8a67a', neckline: true }, armlet: '#c9a24a', necklace: false, head: { lip: '#7a3a3a', iris: '#1c1612' },
});
CAST.yatri1 = man({ seed: 106, sw: 84, skin: { d: '#7a5a46', b: '#a47c62', l: '#cfa688' }, cloth: { dhoti: '#e8d4a0', belt: '#8a6a3a', fold: '#a8894a' }, top: VIL_TOP('#d8b878', '#8a6a3a'), sleeve: '#d8b878', necklace: true, pendant: '#d9b65c', beads: '#d9b65c', crown: { type: 'turban', color: '#2f7a6a', h: 60 }, head: { moustache: 'small', hairCol: '#15110e', crop: null, earring: false } });
CAST.yatri2 = man({ seed: 107, sw: 80, skin: { d: '#6a4634', b: '#94684e', l: '#bf9278' }, cloth: { dhoti: '#d9d0b4', belt: '#6a5a3a', fold: '#8a7a56' }, top: VIL_TOP('#8a9a7a', '#5a6a4a'), sleeve: '#8a9a7a', crown: { type: 'turban', color: '#c8602a', h: 58 }, head: { beard: 'goatee', beardCol: '#15110e', hairCol: '#15110e', crop: null, earring: false } });
CAST.valmikiSage = man({
  seed: 110, sw: 92, waist: 60, rim: '#ffe9c8', skin: { d: '#6a4630', b: '#8d6044', l: '#b98c68' },
  cloth: { dhoti: '#e8742a', belt: '#b8541a', pouch: null, trim: '#b8541a', long: true, fold: '#b8541a' },
  drape: { color: '#f08a32', trim: '#c8641e', w: 60, side: -1, hem: -210 }, necklace: true, beads: '#4a2814', pendant: '#4a2814',
  head: { jaw: 20, fw: 39, beard: 'long', beardCol: '#f3efe6', hairCol: '#f3efe6', brow: '#e6e2d8', browW: 6, tilak: 'tri', moustache: 'big', crop: null, iris: '#1c1612', earring: false },
  crown: { type: 'bun', hair: '#f3efe6', color: '#ffffff' }, props: { L: 'veda' }, halo: { r: 128, color: '#fff2c4' },
});
CAST.valmikiSeat = Object.assign({}, CAST.valmikiSage, { seated: true });

/* =====================================================================
   Hanuman / Ramayana pack (Dec 2026, Hanuman Chalisa Part 1 Short): Hanuman as a vanara (fur-brown skin and mane, pale muzzle, big ears,
   gold hoops, olive-gold cone crown, red cape, curling tail, gada), Hanuman as a sanyasi, Shri Ram (blue, gold drape, bow) and Lakshman.
   ===================================================================== */
function hanumanTail(g, S, st) { /* tail rising behind the left hip, curling over at the tip */
  const t = st.t, sw = Math.sin(t * 1.3 + 1) * 10, sk = S.skin;
  const trace = () => { g.beginPath(); g.moveTo(-34, -300); g.bezierCurveTo(-170 + sw * .3, -270, -250 + sw * .6, -420, -226 + sw, -560); g.bezierCurveTo(-210 + sw, -650, -130 + sw * 1.2, -690 + sw * .4, -92 + sw * 1.3, -648); g.bezierCurveTo(-76 + sw * 1.3, -626, -98 + sw * 1.3, -604, -116 + sw * 1.3, -616); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  trace(); g.strokeStyle = rgba(S.rim, .55); g.lineWidth = 40; g.stroke();
  trace(); g.strokeStyle = sk.b; g.lineWidth = 34; g.stroke();
  trace(); g.strokeStyle = rgba(sk.d, .65); g.lineWidth = 16; g.setLineDash([]); g.save(); g.translate(8, 0); g.stroke(); g.restore();
  trace(); g.strokeStyle = rgba(sk.l, .35); g.lineWidth = 6; g.save(); g.translate(-9, 0); g.stroke(); g.restore();
  g.restore();
}
CAST.hanuman = spec({
  seed: 130, sw: 98, waist: 62, rim: '#ffe6b8', gold: '#b8a45a', soft: false, pauldrons: 'disc', armlet: '#b8a45a',
  skin: { d: '#5e3822', b: '#855434', l: '#b07e52' },
  cloth: { dhoti: '#7a5a2c', belt: '#b8a45a', pouch: '#3a2412', trim: '#b8a45a', fold: '#4a3418' },
  sash: '#efe6c8', sashW: 4, necklace: true, beads: '#e8dcb0', pendant: '#9a2a24',
  head: { vanara: true, jaw: 24, fw: 44, iris: '#2a1608', brow: '#1e1008', browW: 7.5, tilak: 'U', earring: true },
  crown: { type: 'cone', color: '#b8a45a', dark: '#6a5a28', h: 92, tiers: 5 },
  drape: { color: '#8f2428', trim: '#b8a45a', side: 1, w: 74, hem: -110 },
  arm: { u: 118, f: 108, w: 40 }, props: { R: 'gada' }, back: hanumanTail,
});
CAST.hanumanSeat = Object.assign({}, CAST.hanuman, { seated: true, props: {} });
CAST.hanumanSanyasi = man({
  seed: 131, sw: 92, waist: 60, rim: '#ffe6b8', soft: false, skin: { d: '#6a4630', b: '#8d6044', l: '#b98c68' },
  cloth: { dhoti: '#c8761f', belt: '#8a4a14', pouch: null, trim: '#e0a040', long: true, fold: '#8a4a14' },
  drape: { color: '#d9792a', trim: '#e0a050', w: 64, side: -1, hem: -200 }, necklace: true, beads: '#4a2a14', pendant: '#4a2a14',
  head: { jaw: 24, fw: 41, beard: 'full', beardCol: '#1a110c', hairCol: '#1a110c', moustache: 'big', tilak: 'tri', browW: 6.2, iris: '#1c120c', crop: null, earring: false },
  hair: { color: '#1a110c', len: 230 }, crown: { type: 'bun', hair: '#1a110c', color: '#c8761f' }, arm: { u: 118, f: 108, w: 38 }, props: { L: 'kamandalu', R: 'dand' },
});
CAST.ramR = deva({
  seed: 132, sw: 98, waist: 60, rim: '#eaf2ff',
  skin: { d: '#2c4670', b: '#47689c', l: '#7d9cc9' },
  cloth: { dhoti: '#6a4a2a', belt: '#c9a24a', pouch: '#3a2a1a', trim: '#c9a24a' },
  sash: '#c9a24a', sashW: 20, beads: '#e8dcb0', pendant: '#d9b65c', gem: '#d9b65c',
  head: { tilak: 'U', iris: '#1a1410', browW: 5.2 }, crown: { type: 'jata', hair: '#14100c', color: '#c9a24a' },
  drape: { color: '#d6b04a', trim: '#c9a24a', side: -1, hem: -190 }, props: { R: 'bow' },
});
CAST.lakshmanR = deva({
  seed: 133, sw: 96, waist: 60, rim: '#ffe9c8',
  skin: { d: '#6a4026', b: '#90603c', l: '#bf8c5c' },
  cloth: { dhoti: '#6a2a24', belt: '#c9a24a', pouch: '#2a1a10', trim: '#c9a24a' },
  sash: '#3a6a4a', sashW: 20, beads: '#e8dcb0', pendant: '#d9b65c', gem: '#d9b65c',
  head: { tilak: 'U', iris: '#1a1410', browW: 5.4 }, crown: { type: 'bun', hair: '#14100c', color: '#c9a24a' },
  drape: { color: '#3f6a48', trim: '#c9a24a', side: 1, hem: -190 }, props: { R: 'bow' },
});

/* =====================================================================
   Tarpan / Ganga ghat cast (Dec 2026, `yudhishthira-shraap-short-form/`): the five Pandavas (tall gold cone crowns, bare chest, pearl strings,
   white or coloured dhoti), Kunti (white sari, white veil, gold border), Karna (sun-bronze, gold sash, sun halo) and white-sari women.
   ===================================================================== */
const PEARL = '#f4efe0';
const pandava = o => deva(deepMerge({
  seed: 130, sw: 94, waist: 60, rim: '#ffe2b0',
  skin: { d: '#6a3a22', b: '#8f5632', l: '#bd8450' },
  cloth: { dhoti: '#f1ead4', belt: GOLD, pouch: null, trim: GOLD, long: true, fold: '#b8a67a' }, sash: '#f4efe0', beads: PEARL, pendant: '#d8301e', gem: '#d8301e',
  head: { jaw: 22, fw: 40, iris: '#1b130d', tilak: 'dot', tilakCol: '#c8201e', moustache: 'small', browW: 5, hairCol: INK, crop: INK, earring: true },
  hair: { color: INK, len: 230 }, crown: { type: 'cone', color: GOLD, dark: '#2a1608', h: 140, tiers: 6 }, drape: null, armlet: GOLD, props: { R: 'none' },
}, o));
CAST.yudhishthira = pandava({ seed: 131, head: { beard: 'goatee', beardCol: INK } });
CAST.bhima = pandava({ seed: 132, sw: 112, waist: 70, cloth: { dhoti: '#b0352c' }, arm: { u: 122, f: 110, w: 40 }, crown: { h: 104, tiers: 4 }, head: { beard: 'full', beardCol: INK, moustache: 'big', browW: 6.4 }, props: { R: 'mace' } });
CAST.arjunaP = pandava({ seed: 133, sw: 98, cloth: { dhoti: '#3f5fa8' }, crown: { h: 124, tiers: 5 }, head: { moustache: 'small' }, props: { R: 'bow' } });
CAST.nakulP = pandava({ seed: 134, sw: 84, waist: 56, cloth: { dhoti: '#2f7a5a' }, crown: { h: 90, tiers: 4 }, head: { moustache: null } });
CAST.sahdevP = pandava({ seed: 135, sw: 84, waist: 56, cloth: { dhoti: '#c9972a' }, crown: { h: 90, tiers: 4 }, head: { moustache: null, tilak: 'U' } });
CAST.kunti = woman({
  seed: 136, sw: 70, waist: 48, rim: '#fff0d0', skin: { d: '#7a4e36', b: '#a87250', l: '#d4a07a' },
  skirt: { w: 154, color: '#f6f0de', trim: GOLD, stripes: null }, top: { color: '#efe7d0', trim: GOLD, neckline: true },
  drape: { color: '#faf5e6', trim: GOLD, w: 58, side: 1, hem: -120 }, armlet: GOLD, necklace: true, pendant: '#d8301e',
  head: { jaw: 17, fw: 37, iris: '#1b130d', lip: '#8a3a3a', lash: '#120c0a', browW: 3.2, tilak: 'dot', tilakCol: '#c8201e' },
  hair: null, crown: { type: 'veil', color: '#f6f0de', trim: GOLD },
});
CAST.karnaB = vedic({
  seed: 137, rim: '#ffe0a0', skin: { d: '#7a4a24', b: '#a8702e', l: '#d6a050' }, sash: '#e0b84a', sashW: 26, front: sashTail('#e0b84a'),
  cloth: { dhoti: '#f1ead4', belt: '#e0b84a', pouch: null, trim: '#e0b84a', fold: '#b8a67a' }, pendant: '#ffd9a0', halo: { r: 190, color: '#ffe3a0' },
  head: { beard: null, moustache: 'small' }, props: { R: 'bow' },
});
const WHITE = (seed, skin, extra) => SARI(deepMerge({ seed, skin, skirt: { w: 150, color: '#f4eedc', trim: GOLD, stripes: null }, crown: { type: 'veil', color: '#f4eedc', trim: GOLD }, top: { color: '#ece4cc', trim: GOLD, neckline: true }, armlet: GOLD, head: { tilak: 'dot', tilakCol: '#c8201e' } }, extra || {}));
CAST.sariW1 = WHITE(140, { d: '#8a5f4a', b: '#b5866c', l: '#dcb298' });
CAST.sariW2 = WHITE(141, { d: '#7a5240', b: '#a67a62', l: '#cfa488' });
CAST.sariW3 = WHITE(142, { d: '#6a4634', b: '#94684e', l: '#bf9278' });
CAST.sariW4 = WHITE(143, { d: '#8a6048', b: '#b88a6c', l: '#e0b89c' });

/* =====================================================================
   Everyday India pack (Dec 2026, people-pleasing-long-form): toon-style characters (big eyes, thick brows, dark linework,
   sleeves to the wrist, no jewellery) so a modern story reads like a clean explainer cartoon. toonify(spec, {head:{...}}).
   ===================================================================== */
function toonify(c, o = {}) {
  const t = deepMerge(Object.assign({}, c), { toon: true, rim: '#1e120c', armlet: false, necklace: false, sleeveFull: !!c.sleeve });
  t.head = Object.assign({}, c.head, { toon: true, earring: c.female ? c.head.earring : false }, o.head || {});
  return Object.assign(t, o.top || {});
}
const KURTA = (c, trim) => ({ top: { color: c, trim: trim || shade(c, -.35), neckline: true, len: -190 }, sleeve: c });
const TROUSER = (c) => ({ dhoti: c, belt: shade(c, -.4), pouch: null, trim: shade(c, -.3), trouser: true });
CAST.aman = toonify(man(deepMerge({ seed: 201, sw: 86, skin: { d: '#b07850', b: '#d49a6c', l: '#eab88a' }, cloth: TROUSER('#2f3644'), head: { browW: 5, jaw: 22, fw: 39, iris: '#3a2214' }, crown: { type: 'none' } }, KURTA('#5f86a8', '#34506a'))), { head: { toonHair: 'quiff', hairCol: '#1b130e' } });
CAST.dost = toonify(man(deepMerge({ seed: 202, sw: 92, waist: 60, skin: { d: '#a87450', b: '#cc9468', l: '#e6b488' }, cloth: TROUSER('#6a5a44'), head: { moustache: 'small', browW: 5, iris: '#3a2214' }, crown: { type: 'none' } }, KURTA('#e08a30', '#8a4e1c'))), { head: { toonHair: 'short', hairCol: '#1a130e' } });
CAST.boss = toonify(man(deepMerge({ seed: 203, sw: 106, waist: 80, skin: { d: '#a06c48', b: '#c48c60', l: '#e0aa80' }, cloth: TROUSER('#1f2430'), head: { moustache: 'big', browW: 6.5, jaw: 26, fw: 44, tilak: 'tri', iris: '#2a1608' }, crown: { type: 'none' } }, KURTA('#eee6d4', '#8a7a56'))), { head: { toonHair: 'short', hairCol: '#2a2420', glasses: '#3a2c20' } });
CAST.didi = toonify(woman({ seed: 204, skin: { d: '#b07850', b: '#d49a6c', l: '#eab88a' }, skirt: { w: 138, color: '#25605e', trim: '#d8b45c', stripes: 'rgba(255,255,255,.08)' }, top: { color: '#2f8a82', trim: '#d8b45c', neckline: true, len: -330 }, sleeve: '#2f8a82', drape: { color: '#e8c05a', trim: '#d8b45c', w: 50, side: 1, hem: -120 }, hair: { color: '#1a1210', len: 230 }, head: { lip: '#a8303a', iris: '#3a2214' } }), { head: { toonHair: 'fringe', hairCol: '#1a1210' } });
CAST.aunty = toonify(woman({ seed: 205, skin: { d: '#a87450', b: '#cc9468', l: '#e6b488' }, skirt: { w: 152, color: '#9a3a52', trim: '#e0b060', stripes: 'rgba(240,200,120,.16)' }, top: { color: '#7a2a3e', trim: '#e0b060', neckline: true }, drape: null, crown: { type: 'veil', color: '#c25a72', trim: '#e0b060' }, hair: null, head: { lip: '#8a2a30', iris: '#3a2214' } }));
CAST.bachcha = toonify(man(deepMerge({ seed: 206, sw: 74, waist: 50, skin: { d: '#b07850', b: '#d49a6c', l: '#eab88a' }, cloth: TROUSER('#3a5a7a'), head: { browW: 4.6, jaw: 20, fw: 40, iris: '#3a2214' }, crown: { type: 'none' } }, KURTA('#e8c030', '#8a7a20'))), { head: { toonHair: 'short', hairCol: '#1b130e' } });
CAST.chacha = toonify(man(deepMerge({ seed: 207, sw: 80, waist: 58, skin: { d: '#a06c48', b: '#c48c60', l: '#e0aa80' }, cloth: TROUSER('#d8d0b8'), head: { moustache: 'big', browW: 6, iris: '#2a1608', brow: '#d8d4ca', hairCol: '#e8e4da' }, crown: { type: 'none' } }, KURTA('#eae2ca', '#8a7a56'))), { head: { toonHair: 'short', hairCol: '#e4e0d6' } });
/* Zen master: bald, big white brows, white goatee, ochre robe */
CAST.zenGuru = toonify(man(deepMerge({ seed: 210, sw: 82, waist: 56, skin: { d: '#a87450', b: '#cc9468', l: '#e6b488' }, cloth: { dhoti: '#8a4a22', belt: '#5a2e14', pouch: null, trim: '#5a2e14', long: true, fold: '#6a3a1a' }, head: { beard: 'goatee', beardCol: '#f0ede4', brow: '#f0ece2', browW: 7, jaw: 20, fw: 38, iris: '#2a1608' }, crown: { type: 'none' } }, { top: { color: '#d07a1c', trim: '#7a3a10', neckline: true, len: -150 }, sleeve: '#d07a1c' })), { head: { toonHair: 'none' } });
CAST.zenShishya = toonify(man(deepMerge({ seed: 211, sw: 84, skin: { d: '#a87450', b: '#cc9468', l: '#e6b488' }, cloth: TROUSER('#4a4a42'), head: { browW: 5, iris: '#3a2214' }, crown: { type: 'none' } }, KURTA('#7a9a6a', '#4a5a3a'))), { head: { toonHair: 'short', hairCol: '#1b130e', stubble: true } });
/* village / crowd: toon versions */
CAST.vilT1 = toonify(man({ seed: 81, sw: 84, skin: { d: '#a06c48', b: '#c48c60', l: '#e0aa80' }, cloth: { dhoti: '#e6dfc8', belt: '#8a4a2a', fold: '#7a3a2a', long: true }, top: { color: '#c0a468', trim: '#6a5a3a', neckline: true, len: -230 }, sleeve: '#c0a468', crown: { type: 'turban', color: '#d8a838', h: 64, tail: true }, head: { moustache: 'small', browW: 5.4, iris: '#2a1608' } }));
CAST.vilT2 = toonify(man({ seed: 82, sw: 78, waist: 52, skin: { d: '#946040', b: '#b88458', l: '#d4a478' }, cloth: { dhoti: '#8c8168', belt: '#4a3a22', fold: '#5a4a32', long: true }, crown: { type: 'turban', color: '#3d6a9a', h: 58 }, head: { moustache: 'small', browW: 5.4, iris: '#2a1608' } }));
CAST.vilT3 = toonify(man({ seed: 38, sw: 80, skin: { d: '#a87450', b: '#cc9468', l: '#e6b488' }, cloth: { dhoti: '#8a7f62', belt: '#5a4a2a', long: true }, crown: { type: 'bun', hair: '#2a2420', color: '#6a5a3a' }, head: { browW: 5, iris: '#2a1608' } }));
CAST.elderT = toonify(man({ seed: 84, sw: 76, waist: 52, skin: { d: '#a06c48', b: '#c48c60', l: '#e0aa80' }, cloth: { dhoti: '#dcd5be', belt: '#8a7a56', fold: '#8a6a42', long: true }, drape: { color: '#e4dcc4', trim: '#8a7a56', side: -1, hem: -160 }, crown: { type: 'turban', color: '#f0ece0', h: 56 }, head: { beard: 'long', beardCol: '#f2efe6', brow: '#e0dcd0', browW: 6.4, jaw: 19, iris: '#2a1608' } }));
CAST.womanT = toonify(woman({ seed: 92, skin: { d: '#a06c48', b: '#c48c60', l: '#e0aa80' }, skirt: { w: 150, color: '#c85a30', trim: '#e0b060', stripes: 'rgba(240,200,120,.15)' }, crown: { type: 'veil', color: '#d8703a', trim: '#e0b060' }, hair: null, top: { color: '#8a3a22', trim: '#e0b060', neckline: true }, head: { lip: '#8a2a30', iris: '#3a2214' } }));

/* ---- Monsoon pack (Dec 2026, region-beta-paradox-long-form): pathik = "you" walking in the rain (teal jacket), pathikF = the same man two years on
   (grey hair, stubble, faded jacket), rohan (grey shirt, glasses: the one who stays), vikram (rust shirt, stubble: the one who jumps),
   prof (generic cartoon professor), chaiwala (tea-stall owner). ---- */
const SHIRT = (c, trim) => ({ top: { color: c, trim: trim || shade(c, -.35), neckline: true, len: -230 }, sleeve: c });
CAST.pathik = toonify(man(deepMerge({ seed: 220, sw: 86, skin: { d: '#9a6a46', b: '#c08a5e', l: '#dca87c' }, cloth: TROUSER('#26323a'), head: { browW: 5, jaw: 22, fw: 39, iris: '#3a2214' }, crown: { type: 'none' } }, SHIRT('#3f8a78', '#27584c'))), { head: { toonHair: 'fringe', hairCol: '#1b130e' } });
CAST.pathikF = toonify(man(deepMerge({ seed: 220, sw: 86, skin: { d: '#9a6a46', b: '#c08a5e', l: '#dca87c' }, cloth: TROUSER('#2a3236'), head: { browW: 5.4, jaw: 22, fw: 39, iris: '#3a2214' }, crown: { type: 'none' } }, SHIRT('#5a7a72', '#34504a'))), { head: { toonHair: 'fringe', hairCol: '#9a9a96', stubble: true } });
CAST.rohan = toonify(man(deepMerge({ seed: 221, sw: 88, skin: { d: '#a87450', b: '#cc9468', l: '#e6b488' }, cloth: TROUSER('#3a3f4c'), head: { browW: 5, jaw: 22, fw: 40, iris: '#3a2214' }, crown: { type: 'none' } }, SHIRT('#8a94a8', '#566074'))), { head: { toonHair: 'short', hairCol: '#1b130e', glasses: '#2a2018' } });
CAST.vikram = toonify(man(deepMerge({ seed: 222, sw: 94, waist: 60, skin: { d: '#a06c48', b: '#c48c60', l: '#e0aa80' }, cloth: TROUSER('#2a2420'), head: { browW: 5.6, jaw: 23, fw: 41, iris: '#2a1608' }, crown: { type: 'none' } }, SHIRT('#c0502e', '#6e2a14'))), { head: { toonHair: 'quiff', hairCol: '#1a130e', stubble: true } });
CAST.prof = toonify(man(deepMerge({ seed: 223, sw: 84, waist: 60, skin: { d: '#c89a76', b: '#e8bc98', l: '#f6d4b8' }, cloth: TROUSER('#4a3a2c'), head: { browW: 6, jaw: 22, fw: 40, iris: '#2a3a4a', moustache: 'small' }, crown: { type: 'none' } }, SHIRT('#7a5a3a', '#4a3420'))), { head: { toonHair: 'short', hairCol: '#e0dcd2', glasses: '#3a2c20' } });
CAST.chaiwala = toonify(man(deepMerge({ seed: 224, sw: 88, waist: 62, skin: { d: '#9a6642', b: '#bc8458', l: '#d8a278' }, cloth: TROUSER('#d8d0b8'), head: { moustache: 'big', browW: 6, iris: '#2a1608' }, crown: { type: 'none' } }, SHIRT('#e8e0c8', '#8a7a56'))), { head: { toonHair: 'short', hairCol: '#1a130e' } });
