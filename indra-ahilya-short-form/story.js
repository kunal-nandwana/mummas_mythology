/* Indra, Ahilya and Kutsa: 9:16 Short on engine3 (vedic cast, night village, lit hall, palm-leaf manuscripts).
   Staging rule for Shorts: the visible column is x 656..1264 of the 1920 scene; every subject stays inside it. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const GOLDC = '#f0cf7a';
const SIL = { color: '#03050b', a: 1 };
/* ---- reusable scenes ---- */
const nightSky = (mx = 1120, my = 230, a = .35) => [FX.sky('indigo', { stars: 150, moon: { x: mx, y: my, r: 58 }, glow: { x: mx, y: my, r: 760, a, color: '#8aa4ff' } }),
  FX.clouds({ y: 330, d: .1, n: 10, col: ['#34406a', '#0b1226'], a: .75, speed: 5, seed: 6 })];
const village = (o = {}) => [...nightSky(o.mx, o.my), FX.ridge({ y: 760, amp: 120, c1: '#0d1530', c2: '#070b1c', d: .16, seed: 4 }),
  FX.tree({ x: 560, y: 960, s: .9, d: .3, color: '#070c1a', seed: 3 }), FX.tree({ x: 1420, y: 960, s: .7, d: .3, color: '#070c1a', seed: 5, flip: true }),
  ...(o.hut === false ? [] : [FX.hut({ x: o.hx ?? 1130, y: 960, s: o.hs ?? .62, d: .42, wall: '#3a2a22', roof: '#a88230', fig: o.fig })]),
  FX.ground({ y: 940, c1: '#0b1226', c2: '#04060d', d: .45, rim: '#6a80b8' }), FX.fog({ y: 930, a: .22, d: .5, color: '#5a6a96' }),
  FX.fence({ y: 1010, d: .66, color: '#04070d' }), FX.motes({ n: 28, color: '#cfe0ff', size: 2, d: .66 })];
const dawnVillage = (o = {}) => [FX.sky('amber', { glow: { x: 760, y: 560, r: 900, a: .5, color: '#ffe0a0' } }), FX.clouds({ y: 280, d: .1, n: 9, col: ['#e8c9a0', '#8a6a58'], a: .8, speed: 6 }),
  FX.ridge({ y: 740, amp: 110, c1: '#7a6670', c2: '#4a3a44', d: .14, seed: 8, a: .9 }), FX.tree({ x: 560, y: 960, s: .9, d: .3, color: '#2a1a16', seed: 3 }),
  FX.hut({ x: o.hx ?? 1160, y: 960, s: o.hs ?? .6, d: .42, wall: '#6a4a36', roof: '#c49a40', lit: '#ffcf8a', fig: o.fig }),
  FX.ground({ y: 940, c1: '#4a3228', c2: '#1a100c', d: .45, rim: '#ffd9a0' }), FX.fog({ y: 930, a: .25, d: .5, color: '#f0d0a0' }), FX.fence({ y: 1010, d: .66, color: '#1a100c', rim: '#ffd9a0' }), FX.motes({ n: 30, color: '#ffe9b0', size: 2, d: .66 })];
const hall = (o = {}) => [FX.hall({ x: 960, archW: 330, archTop: 150, floor: 930 }), FX.hangLamp({ x: 760, y: 400, len: 520, r: 360 }), FX.hangLamp({ x: 1170, y: 360, len: 480, r: 360 }),
  FX.bokeh({ n: 12, x0: 680, x1: 1240, y0: 140, y1: 700, a: .08 }), FX.fog({ y: 940, a: .2, d: .5, color: '#a8805a' }), FX.motes({ n: 30, color: '#ffd9a0', size: 2, d: .66 })];
const peak = () => [FX.sky('indigo', { stars: 100, glow: { x: 960, y: 300, r: 800, a: .3, color: '#8aa4ff' } }), FX.clouds({ y: 250, d: .08, n: 12, col: ['#7a88aa', '#1c2744'], a: .9, speed: 8, seed: 2 }),
  FX.clouds({ y: 560, d: .2, n: 12, col: ['#5a6890', '#141c34'], a: .9, speed: 10, seed: 9 }), FX.peak({ x: 960, y: 590, w: 620, h: 800, d: .3 }),
  FX.clouds({ y: 1000, d: .5, n: 11, col: ['#6a7aa2', '#1a2440'], a: .95, speed: 12, seed: 4 }), FX.motes({ n: 24, color: '#dfe8ff', size: 2, d: .66 })];
const leaves = (o = {}) => [FX.sky(o.tone || 'dusk', { glow: { x: 960, y: 540, r: 900, a: .35, color: '#ffcf8a' } }), FX.leafScroll(Object.assign({ x: 960, y: 540, w: 980, rh: 170, speed: 70, d: .3 }, o)), FX.bokeh({ n: 8, a: .06, d: .7 })];
const lab = (text, x, y, at, size, extra) => FX.label(Object.assign({ text, x, y, at, size: size || 44, color: GOLDC }, extra || {}));
/* heads: head centre is at (x, y - 580*s); shoulders at y - 488*s */
const face = (x, y, s) => [x, y - 560 * s];
const K = (a, b, c) => [[0, a[0], a[1], a[2], 'io'], [c, b[0], b[1], b[2], 'io']];

const VCFG = {
  title: 'इंद्र, अहिल्या और कुत्स', format: 'short', target: 66, ending: 3, fadeIn: .2, minShot: 1.7,
  music: { root: 'D', bpm: 50, seed: 11, level: 1 },
  shots: [
    /* 1 ─ HOOK: Indra looming at night beside a lit hut */
    { line: 'इंद्र इतने वासनाग्रस्त थे', tone: 'indigo', mood: 'scheme', energy: .5, tr: 'cut', cues: [{ at: .1, snd: 'riser', dur: 2, v: .5 }],
      layers: () => village({ hx: 1180, hs: .5 }),
      cast: [{ c: CAST.indraV, x: 900, y: 1190, s: 1.2, pose: 'scheme', acts: [[1.2, 'cunning', .8]], talk: [[.3, 2]] }],
      cam: { keys: K([960, 650, 1.0], [940, 600, 1.1], 3) } },
    /* 2 ─ Ahilya at her door, Indra's dark shape in the foreground */
    { line: 'और अहिल्या को इतना ज़्यादा चाहते थे', tone: 'indigo', mood: 'scheme', energy: .45, tr: 'fade', trDur: .4,
      layers: () => village({ hx: 1040, hs: .95, mx: 1180, my: 200, fig: false }),
      cast: [{ c: CAST.ahilya, x: 950, y: 975, s: .66, pose: 'idle', acts: [[1.4, 'bless', .8]], glow: { r: 260, color: '#ffb85a', a: .22 } },
        { c: CAST.indraV, x: 720, y: 1230, s: 1.15, pose: 'scheme', sil: SIL, d: .9, blur: 5, alpha: [[0, 0], [.8, .95]] }],
      cam: { keys: K([980, 640, 1.0], [960, 600, 1.12], 3.2) } },
    /* 3 ─ Indra close-up */
    { line: 'कि वे उनके पति गौतम का', tone: 'indigo', mood: 'mystery', energy: .5, tr: 'cut',
      layers: () => [FX.sky('indigo', { stars: 90, glow: { x: 960, y: 400, r: 600, a: .3, color: '#8aa4ff' } }), FX.bokeh({ n: 8, color: '#8aa4ff', a: .05, d: .7 }), FX.motes({ n: 20, color: '#cfe0ff', size: 2, d: .66 })],
      cast: [{ c: CAST.indraV, x: 960, y: 1020, s: 1.0, pose: 'cunning', talk: [[.2, 2]] }],
      cam: { keys: [[0, 960, 470, 2.7, 'io'], [2.6, 960, 450, 2.2, 'io']] } },
    /* 4 ─ disguise: Indra's face becomes Gautama's */
    { line: 'रूप धारण करके उनके पास गए।', tone: 'indigo', mood: 'mystery', energy: .65, tr: 'cut', cues: [{ at: .9, snd: 'chime', v: .8 }, { at: .9, snd: 'hit', v: .4 }],
      layers: () => [FX.sky('indigo', { stars: 90, glow: { x: 960, y: 400, r: 600, a: .3, color: '#8aa4ff' } }), FX.motes({ n: 20, color: '#cfe0ff', size: 2, d: .66 }), Object.assign(FX.glow(960, 470, 520, '#fff0c0', .6, .7), { fade: [.7, 1.3] })],
      cast: [{ c: CAST.indraV, x: 960, y: 1020, s: 1.0, pose: 'cunning', swap: [{ t: .9, c: CAST.gautama, dur: .7 }], acts: [[1.8, 'idle', .8]] }],
      cam: { keys: [[0, 960, 450, 2.2, 'io'], [3.0, 960, 500, 1.6, 'io']] } },
    /* 5 ─ but the Rig Veda does not say so: lone Indra on a peak */
    { line: 'पर ऋग्वेद यह कहानी नहीं बताता।', tone: 'indigo', mood: 'dread', energy: .45, tr: 'dip', cues: [{ at: .3, snd: 'gong', v: .6 }],
      layers: () => peak(),
      cast: [{ c: CAST.indraV, x: 960, y: 600, s: .36, pose: 'stern', shadow: false }],
      cam: { keys: [[0, 960, 760, 1.0, 'io'], [3.4, 960, 520, 1.2, 'io']] } },
    /* 6 ─ the manuscripts */
    { line: 'ऋग्वेद के मंडल चार,', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'wipe', cues: [{ at: .2, snd: 'bell', n: 14, v: .6 }],
      layers: () => [...leaves({ speed: 90 }), lab('ऋग्वेद · मंडल ४', 960, 190, .3, 46)],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [2.6, 960, 540, 1.12, 'io']], roll: [[0, -1], [2.6, 1]] } },
    /* 7 ─ hymn sixteen, verse ten, highlighted */
    { line: 'सूक्त सोलह, मंत्र दस में', tone: 'dusk', mood: 'wonder', energy: .6, tr: 'cut', cues: [{ at: .6, snd: 'chime', v: .8 }],
      layers: () => [...leaves({ speed: 0, hl: 2, hlAt: .5, x: 960, y: 560 }), lab('४ · १६ · १०', 960, 220, .5, 64, { glow: 24 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.15, 'io'], [2.8, 960, 560, 1.45, 'io']] } },
    /* 8 ─ Indra in the lit hall */
    { line: 'इंद्र का ही एक हमशक्ल है', tone: 'hall', mood: 'mystery', energy: .5, tr: 'fade',
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: 960, y: 1010, s: .86, pose: 'proud', acts: [[1.4, 'stern', .8]], talk: [[.3, 2.2]] }],
      cam: { keys: K([960, 620, 1.0], [960, 560, 1.12], 3) } },
    /* 9 ─ Kutsa steps in beside him */
    { line: 'जिसका नाम कुत्स है,', tone: 'hall', mood: 'mystery', energy: .55, tr: 'cut', cues: [{ at: 1.0, snd: 'chime', v: .6 }],
      layers: () => [...hall()],
      cast: [{ c: CAST.indraV, x: 800, y: 1010, s: .55, pose: 'proud' }, { c: CAST.kutsa, x: [[0, 1330], [1.0, 1130]], y: 1010, s: .55, pose: 'proud', walk: [[0, 1], [1.0, 0]], walkSpeed: 5 }],
      cam: { keys: K([960, 700, 1.0], [960, 640, 1.18], 2.6) } },
    /* 10 ─ identical, slow pan across both faces */
    { line: 'जो इंद्र जैसा ही दिखता है', tone: 'hall', mood: 'mystery', energy: .55, tr: 'cut',
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: 800, y: 1010, s: .55, pose: 'stern', acts: [[1.2, 'smirk', .8]] }, { c: CAST.kutsa, x: 1130, y: 1010, s: .55, pose: 'stern', acts: [[1.2, 'smirk', .8]], tOff: .35 }],
      cam: { keys: [[0, 800, 700, 1.7, 'io'], [1.6, 1130, 700, 1.7, 'io'], [2.8, 960, 660, 1.05, 'io']] } },
    /* 11 ─ Indrani between two Indras */
    { line: 'कि इंद्र की पत्नी भी दोनों के बीच', tone: 'hall', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: 810, y: 960, s: .46, pose: 'stern', alpha: .8, d: .56 }, { c: CAST.kutsa, x: 1110, y: 960, s: .46, pose: 'stern', alpha: .8, d: .56 },
        { c: CAST.indrani, x: 960, y: 1100, s: .86, pose: 'idle', acts: [[1, 'listen', .8]], d: .64 }],
      cam: { keys: K([960, 640, 1.0], [960, 600, 1.1], 3) } },
    /* 12 ─ she cannot tell */
    { line: 'फ़र्क़ पहचानने में संघर्ष करती हैं।', tone: 'hall', mood: 'despair', energy: .45, tr: 'cut',
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: 800, y: 960, s: .46, pose: 'stern', alpha: .8, d: .56 }, { c: CAST.kutsa, x: 1120, y: 960, s: .46, pose: 'stern', alpha: .8, d: .56 },
        { c: CAST.indrani, x: 960, y: 1100, s: .86, pose: 'plead', hdx: [[0, -1], [.9, 1], [1.8, -1], [2.6, 1], [3.4, 0]], talk: [[.3, 3]], d: .64 }],
      cam: { keys: [[0, 960, 600, 1.15, 'io'], [3.6, 960, 560, 1.4, 'io']] } },
    /* 13 ─ Indra seizes Kutsa */
    { line: 'और ऋग्वेद में इंद्र कुत्स को', tone: 'hall', mood: 'power', energy: .6, tr: 'whip', cues: [{ at: .9, snd: 'hit', v: .7 }],
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: [[0, 700], [1, 860]], y: 1010, s: .62, pose: 'stern', acts: [[.7, 'strike', .5]], walk: [[0, 1], [1, 0]] }, { c: CAST.kutsa, x: 1100, y: 1010, s: .6, pose: 'shock', acts: [[1, 'cower', .5]] }],
      cam: { keys: [[0, 820, 600, 1.1, 'io'], [3, 980, 600, 1.2, 'io']], shake: 2 } },
    /* 14 ─ Indra a dark shape in front, Kutsa and Indrani caught */
    { line: 'अपनी पत्नी के साथ पकड़ लेते हैं।', tone: 'hall', mood: 'power', energy: .65, tr: 'cut', cues: [{ at: .3, snd: 'boom', v: .6 }],
      layers: () => hall(),
      cast: [{ c: CAST.indrani, x: 880, y: 990, s: .6, pose: 'shock', acts: [[1.4, 'grief', .8]], d: .5 }, { c: CAST.kutsa, x: 1090, y: 1010, s: .66, pose: 'cower', d: .5 },
        { c: CAST.indraV, x: 700, y: 1330, s: 1.45, pose: 'stern', flip: true, sil: SIL, d: .92, blur: 7 }],
      cam: { keys: K([960, 620, 1.0], [960, 640, 1.1], 3.2) } },
    /* 15 ─ Indrani speaks */
    { line: 'वे कहती हैं कि वे', tone: 'hall', mood: 'despair', energy: .4, tr: 'cut',
      layers: () => hall(),
      cast: [{ c: CAST.indrani, x: 960, y: 1060, s: .95, pose: 'plead', talk: [[.2, 1.8]] }],
      cam: { keys: [[0, 960, 470, 2.3, 'io'], [2.2, 960, 480, 2.0, 'io']] } },
    /* 16 ─ could not tell the difference */
    { line: 'फ़र्क़ नहीं पहचान सकीं।', tone: 'hall', mood: 'despair', energy: .4, tr: 'fade', trDur: .3,
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: 760, y: 960, s: .44, pose: 'stern', alpha: .6, d: .56 }, { c: CAST.kutsa, x: 1160, y: 960, s: .44, pose: 'stern', alpha: .6, d: .56 },
        { c: CAST.indrani, x: 960, y: 1090, s: .9, pose: 'grief', hdx: [[0, -1], [.8, 1], [1.6, 0]], talk: [[.2, 2]], d: .64 }],
      cam: { keys: [[0, 960, 560, 1.4, 'io'], [2.6, 960, 600, 1.15, 'io']] } },
    /* 17 ─ Kutsa's head is shaved */
    { line: 'इसलिए इंद्र कुत्स को गंजा कर देते हैं,', tone: 'hall', mood: 'scheme', energy: .6, tr: 'cut', cues: [{ at: 1.2, snd: 'hit', v: .5 }],
      layers: () => [...hall(), FX.hairFall({ x: 1000, y: 560, t0: 1.2, n: 50, spread: 150, d: .8 })],
      cast: [{ c: CAST.indraV, x: 780, y: 1000, s: .55, pose: 'stern', acts: [[1, 'command', .6]], props: { R: 'vajra' } },
        { c: CAST.kutsa, x: 1100, y: 1050, s: .8, pose: 'shock', swap: [{ t: 1.25, c: CAST.kutsaBald, dur: .3 }], acts: [[1.4, 'grief', .6]] }],
      cam: { keys: [[0, 960, 600, 1.1, 'io'], [3.8, 1060, 520, 1.5, 'io']] } },
    /* 18 ─ the turban goes on */
    { line: 'पर वह पगड़ी के नीचे', tone: 'hall', mood: 'scheme', energy: .55, tr: 'cut',
      layers: () => hall(),
      cast: [{ c: CAST.kutsaBald, x: 960, y: 1130, s: 1.05, pose: 'grief', swap: [{ t: .9, c: CAST.kutsaTurban, dur: .5 }], acts: [[1.3, 'smirk', .8]] }],
      cam: { keys: [[0, 960, 560, 1.9, 'io'], [2.4, 960, 600, 1.4, 'io']] } },
    /* 19 ─ hides his head and walks back in */
    { line: 'अपना सिर छिपा लेता है और लौट आता है।', tone: 'hall', mood: 'scheme', energy: .5, tr: 'wipe',
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: 1130, y: 1010, s: .55, pose: 'idle', flip: true }, { c: CAST.kutsaTurban, x: [[0, 640], [3.0, 880]], y: 1010, s: .58, pose: 'smirk', walk: 1, walkSpeed: 5.4 }],
      cam: { keys: [[0, 800, 640, 1.05, 'io'], [4, 960, 620, 1.15, 'io']] } },
    /* 20 ─ Indra's vajra marks his shoulder */
    { line: 'इसके बाद इंद्र उसके कंधों पर निशान लगाते हैं,', tone: 'hall', mood: 'dread', energy: .6, tr: 'cut', cues: [{ at: .9, snd: 'hit', v: .7 }, { at: .9, snd: 'chime', v: .7 }],
      layers: () => [...hall(), L(.8, (g, t) => { const u = smooth(.1, .9, t); if (u <= 0 || t > 1.3) return; const x = lerp(560, 850, EASE.out(u)), y = lerp(700, 660, EASE.out(u)); g.save(); g.translate(x, y); g.rotate(.7); g.scale(.8, .8); g.shadowColor = '#ffe9a0'; g.shadowBlur = 20; PROPS.vajra(g, { gold: '#d9b65c' }, t); g.restore(); }),
        L(.8, (g, t) => { const u = t - .9; if (u < 0 || u > .7) return; g.save(); g.globalCompositeOperation = 'lighter'; const r = 120 * EASE.out(u / .7), rg = g.createRadialGradient(850, 640, 2, 850, 640, r + 4); rg.addColorStop(0, `rgba(255,240,180,${.8 * (1 - u / .7)})`); rg.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = rg; g.fillRect(650, 440, 400, 400); g.restore(); })],
      cast: [{ c: CAST.kutsaTurban, x: 980, y: 1250, s: 1.3, pose: 'stern', mark: [[0, 0], [.9, 0], [1.3, 1]] }],
      cam: { keys: [[0, 940, 700, 1.5, 'io'], [3.4, 900, 650, 1.9, 'io']] } },
    /* 21 ─ he covers the mark */
    { line: 'कुत्स उन्हें भी ढक लेता है।', tone: 'hall', mood: 'scheme', energy: .5, tr: 'cut',
      layers: () => hall(),
      cast: [{ c: CAST.kutsaTurban, x: 980, y: 1250, s: 1.3, pose: 'smirk', acts: [[.2, 'hold', .6]], mark: [[0, 1], [.5, 0]], cover: [[0, 0], [.4, 0], [1.2, 1]] }],
      cam: { keys: [[0, 900, 650, 1.9, 'io'], [2.8, 960, 600, 1.45, 'io']] } },
    /* 22 ─ third time: Indra catches him */
    { line: 'तीसरी बार इंद्र उसे पकड़ लेते हैं', tone: 'hall', mood: 'power', energy: .7, tr: 'whip', cues: [{ at: 1.6, snd: 'hit', v: .8 }],
      layers: () => hall(),
      cast: [{ c: CAST.kutsaTurban, x: [[0, 1000], [1.6, 1180]], y: 1010, s: .6, pose: 'shock', flip: true, walk: [[0, 1], [1.6, 0]], walkSpeed: 8, acts: [[1.7, 'cower', .5]] },
        { c: CAST.indraV, x: [[0, 640], [1.6, 940]], y: 1020, s: .64, pose: 'rage', walk: [[0, 1], [1.6, 0]], walkSpeed: 8, acts: [[1.7, 'strike', .4]] }],
      cam: { keys: [[0, 880, 620, 1.1, 'io'], [3, 1060, 620, 1.25, 'io']], shake: 3 } },
    /* 23 ─ tied up */
    { line: 'और बाँध देते हैं।', tone: 'hall', mood: 'power', energy: .6, tr: 'cut', cues: [{ at: 1.2, snd: 'hit', v: .5 }],
      layers: () => [...hall(), FX.rope({ x: 1090, y: 660, h: 120, t0: .3, dur: 1.4, w: 74, n: 5 })],
      cast: [{ c: CAST.kutsaTurban, x: 1090, y: 1040, s: .72, pose: 'cower', d: .6 }, { c: CAST.indraV, x: 770, y: 1020, s: .62, pose: 'proud', acts: [[1.4, 'smirk', .8]], props: { R: 'vajra' } }],
      cam: { keys: [[0, 960, 640, 1.1, 'io'], [2.6, 1050, 650, 1.35, 'io']] } },
    /* 24 ─ Valmiki Ramayana */
    { line: 'अब वाल्मीकि रामायण में', tone: 'amber', mood: 'calm', energy: .35, tr: 'glow', cues: [{ at: .2, snd: 'bell', n: 17, v: .7 }],
      layers: () => [...leaves({ tone: 'amber', speed: 60, lines: ['तपोवनं गौतमस्य', 'आश्रमं पुण्यकर्मणः', 'अहल्या गौतमस्य भार्या', 'इन्द्रः सहस्राक्षः'] }), lab('वाल्मीकि रामायण', 960, 200, .3, 46)],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [2.4, 960, 540, 1.1, 'io']] } },
    /* 25 ─ Indra crosses the dawn field to the hut */
    { line: 'इंद्र अहिल्या के पास जाने के लिए', tone: 'amber', mood: 'calm', energy: .4, tr: 'fade',
      layers: () => dawnVillage({ fig: true, hx: 1180 }),
      cast: [{ c: CAST.indraV, ns: 1, x: [[0, 720], [3.2, 850]], y: 1090, s: .8, pose: 'idle', walk: 1, walkSpeed: 4.6, shadow: true }],
      cam: { keys: K([900, 640, 1.0], [980, 620, 1.1], 3.6) } },
    /* 26 ─ he takes Gautama's form */
    { line: 'गौतम का भेष धारण करते हैं।', tone: 'amber', mood: 'mystery', energy: .6, tr: 'cut', cues: [{ at: 1.0, snd: 'chime', v: .8 }, { at: 1.0, snd: 'riser', dur: 1, v: .5 }],
      layers: () => [...dawnVillage({ fig: true, hx: 1250, hs: .5 }), Object.assign(FX.glow(900, 620, 520, '#fff0c0', .6, .7), { fade: [.8, 1.4] })],
      cast: [{ c: CAST.indraV, x: 900, y: 1090, s: .8, pose: 'cunning', swap: [{ t: 1.0, c: CAST.gautama, dur: .8 }], acts: [[2.2, 'idle', .8]] }],
      cam: { keys: [[0, 900, 640, 1.3, 'io'], [3.0, 900, 600, 1.0, 'io']] } },
    /* 27 ─ Ahilya recognises him */
    { line: 'वे उन्हें पहचान लेती हैं,', tone: 'amber', mood: 'reveal', energy: .55, tr: 'cut', cues: [{ at: .9, snd: 'sting', v: .5 }],
      layers: () => [...dawnVillage({ hx: 1000, hs: .9 }), L(.2, g => { })],
      cast: [{ c: CAST.gautama, x: 760, y: 1160, s: .8, pose: 'idle', alpha: .9, d: .5 }, { c: CAST.ahilya, x: 1010, y: 1150, s: 1.0, pose: 'shock', acts: [[1.1, 'stern', .6]], hdx: [[0, .6], [1, 0]], glow: { r: 260, color: '#ffb85a', a: .2 } }],
      cam: { keys: [[0, 960, 560, 1.6, 'io'], [2.4, 1000, 560, 2.0, 'io']] } },
    /* 28 ─ the real Gautama returns and seizes him */
    { line: 'पर गौतम उन्हें पकड़ लेते हैं', tone: 'amber', mood: 'power', energy: .7, tr: 'whip', cues: [{ at: .3, snd: 'hit', v: .8 }],
      layers: () => dawnVillage({ hx: 1260, hs: .45 }),
      cast: [{ c: CAST.gautama, x: 780, y: 1070, s: .66, pose: 'idle', swap: [{ t: .6, c: CAST.indraV, dur: .4 }], acts: [[.8, 'shock', .5]] },
        { c: CAST.gautama, x: [[0, 1400], [1.2, 1130]], y: 1070, s: .7, flip: true, pose: 'rage', walk: [[0, 1], [1.2, 0]], walkSpeed: 7, acts: [[1.3, 'point', .5]] }],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [3, 960, 620, 1.2, 'io']], shake: 2 } },
    /* 29 ─ the curse */
    { line: 'और इंद्र को अपने अंडकोष खोने का शाप देते हैं।', tone: 'storm', mood: 'war', energy: .8, tr: 'flash', cues: [{ at: .6, snd: 'gong', v: .9 }, { at: 1.1, snd: 'boom', v: .9 }, { at: 3.6, snd: 'sting', v: .6 }],
      layers: () => [FX.sky('storm', { glow: { x: 960, y: 560, r: 900, a: .35, color: '#ff3a4a' } }), FX.clouds({ y: 300, d: .1, n: 10, col: ['#4a2a34', '#14080c'], a: .85, speed: 9 }), FX.ground({ y: 960, c1: '#1a0c10', c2: '#050203', d: .45, rim: '#ff6a70' }), FX.fog({ y: 940, a: .26, d: .5, color: '#a04050' }),
        FX.curse({ from: [1090, 700], to: [820, 760], t0: .9, dur: 2.8 }), FX.embers({ x: 820, y: 960, n: 60, r: 200, rise: 420, spawn: 3, d: .66, color: '#ff6a70' })],
      cast: [{ c: CAST.indraV, x: 800, y: 1060, s: .66, pose: 'cower', acts: [[1.2, 'grief', .6]] },
        { c: CAST.gautama, x: 1120, y: 1060, s: .7, flip: true, pose: 'point', acts: [[.5, 'unleash', 1]], glow: { r: 360, color: '#ff4a5a', a: .25 }, talk: [[.3, 3.8]] }],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [4.2, 940, 660, 1.3, 'io']], shake: 4 } },
    /* 30 ─ the storyteller thinks */
    { line: 'और मैं यही सोचता हूँ—', tone: 'indigo', mood: 'despair', energy: .3, tr: 'dip', trDur: 1.0,
      layers: () => village({ hut: false, mx: 960, my: 330, a: .5 }),
      cast: [{ c: CAST.indraV, x: 960, y: 1050, s: .5, pose: 'grief' }],
      cam: { keys: [[0, 960, 700, 1.0, 'io'], [3, 960, 640, 1.25, 'io']] } },
    /* 31 ─ many later texts */
    { line: 'इतनी सारी बाद की कहानियों में', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'fade',
      layers: () => [...leaves({ speed: 200, rot: .06, lines: ['इन्द्रः कामुकः', 'इन्द्रः छलेन', 'इन्द्रः शप्तः', 'इन्द्रः लज्जितः'] }), FX.leafScroll({ x: 1100, y: 540, w: 800, rh: 150, speed: -150, rot: -.05, d: .5, lines: ['पुराणकथा', 'लोककथा', 'काव्यम्'], fade: [.2, .8] }), lab('बाद की कहानियाँ', 960, 190, .3, 44)],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [3, 960, 540, 1.15, 'io']], roll: [[0, -2], [3, 2]] } },
    /* 32 ─ Indra becomes the villain: the room turns red */
    { line: 'इंद्र विलेन बन जाते हैं।', tone: 'hall', mood: 'dread', energy: .7, tr: 'cut', cues: [{ at: 1.0, snd: 'boom', v: .8 }],
      layers: () => [...hall(), L(.97, (g, t) => { const a = smooth(.6, 1.8, t) * .6; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(190,30,40,${a})`; g.fillRect(0, 0, W, H); g.restore(); }, { screen: true })],
      cast: [{ c: CAST.indraV, x: 960, y: 1130, s: 1.0, pose: 'proud', acts: [[1.2, 'cunning', .8]], glow: { r: 420, color: '#ff2a3a', a: .25 } }],
      cam: { keys: [[0, 960, 700, 1.0, 'io'], [3, 960, 520, 1.35, 'io']], roll: [[0, 2], [3, -2]] } },
    /* 33 ─ roles swap */
    { line: 'क्या भूमिकाएँ बदल गई थीं', tone: 'hall', mood: 'wonder', energy: .6, tr: 'flash', trDur: .3, cues: [{ at: .8, snd: 'chime', v: .7 }],
      layers: () => hall(),
      cast: [{ c: CAST.indraV, x: [[0, 800], [.6, 800], [2.4, 1120]], y: [[0, 1010], [1.5, 1040], [2.4, 1010]], s: .55, pose: 'proud', walk: [[0, 0], [.6, 1], [2.4, 0]], walkSpeed: 5 },
        { c: CAST.gautama, x: [[0, 1120], [.6, 1120], [2.4, 800]], y: [[0, 1010], [1.5, 990], [2.4, 1010]], s: .55, pose: 'proud', walk: [[0, 0], [.6, 1], [2.4, 0]], walkSpeed: 5, flip: true }],
      cam: { keys: [[0, 960, 640, 1.1, 'io'], [3, 960, 620, 1.2, 'io']] } },
    /* 34 ─ back to the Rig Veda */
    { line: 'और शायद ऋग्वेद में', tone: 'dusk', mood: 'mystery', energy: .5, tr: 'fade',
      layers: () => [...leaves({ speed: 40, hl: 1, hlAt: .8 }), lab('ऋग्वेद', 960, 190, .3, 50)],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [3, 960, 540, 1.3, 'io']] } },
    /* 35 ─ the question: Gautama as Indra */
    { line: 'गौतम ही वास्तव में इंद्र थे?', tone: 'divine', mood: 'reveal', energy: .7, tr: 'glow', cues: [{ at: .4, snd: 'bell', n: 20, v: .8 }, { at: 1.6, snd: 'chime', v: .9 }],
      layers: () => [FX.sky('divine', { stars: 40, glow: { x: 960, y: 480, r: 900, a: .5, color: '#ffe6a0' } }), FX.mandala({ x: 960, y: 500, r: 330, d: .3, a: .6, speed: .14, color: '#ffe9a8' }), FX.rays({ x: 960, y: -100, spread: .9, n: 8, a: .16, d: .3 }),
        FX.clouds({ y: 1010, d: .5, n: 10, col: ['#d6c9a4', '#5b523c'], a: .9, speed: 8 }), FX.motes({ n: 60, color: '#fff0c0', size: 2.4, d: .66 }), lab('?', 960, 230, 2.0, 120, { box: false, glow: 30, d: .95 })],
      cast: [{ c: CAST.indraV, x: 960, y: 1040, s: .82, pose: 'divine', sil: { color: '#fff0c0', a: [[0, .0], [1.2, .0], [2.4, .35]] }, alpha: [[0, 0], [1.4, 0], [2.6, .35]], d: .58 },
        { c: CAST.gautama, x: 960, y: 1040, s: .82, pose: 'bless', props: { R: 'vajra' }, acts: [[1.4, 'divine', 1]], glow: { r: 480, color: '#ffe3a0', a: .3 }, talk: [[.3, 2.6]] }],
      cam: { keys: [[0, 960, 600, 1.0, 'io'], [4, 960, 520, 1.2, 'io']] } },
  ],
};
/* every shot: captions sit under the subject, a gentle roll on shots that don't set one */
VCFG.shots.forEach((sh, i) => { sh.capY = 965; if (!sh.cam.roll) { const d = (i % 2 ? -1 : 1); sh.cam.roll = [[0, -.6 * d], [4, .6 * d]]; } });
VIDEO3(VCFG);
