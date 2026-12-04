/* Valmiki / Ratnakar: 9:16 Short on engine3.
   Look: warm hearth interiors, purple-rose dusk forest, big-moon night road, olive dawn grove, saffron river sunrise.
   Staging rule for Shorts: the visible column is x 656..1264 of the 1920 scene; every subject stays inside it. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const GOLDC = '#f0cf7a';
const SILD = { color: '#070a14', a: 1 };
const K = (a, b, c, e) => [[0, a[0], a[1], a[2], e || 'io'], [c, b[0], b[1], b[2], e || 'io']];
const lab = (text, x, y, at, size, extra) => FX.label(Object.assign({ text, x, y, at, size: size || 46, color: GOLDC }, extra || {}));
const noAxe = Object.assign({}, CAST.ratnakar, { props: {} });

/* the pile of fallen travellers (shot 1): heads to the left, overlapping, front rows lower */
const PILE = [[CAST.yatri2, 1010, 860, .5, -80], [CAST.villager5, 640, 880, .48, 98], [CAST.worker1, 1040, 900, .5, -94], [CAST.farmer, 700, 925, .5, 84], [CAST.yatri1, 990, 940, .5, -86],
  [CAST.villager4, 660, 962, .5, 104], [CAST.elder1, 1050, 985, .52, -78], [CAST.villager6, 730, 1000, .52, 92], [CAST.yatri2, 1000, 1018, .52, -102], [CAST.worker1, 680, 1040, .54, 80],
  [CAST.farmer, 1030, 1052, .54, -90], [CAST.yatri1, 780, 1068, .54, 100], [CAST.villager5, 1000, 1085, .56, -84], [CAST.villager4, 720, 1100, .56, 94]]
  .map(([c, x, y, s, r], i) => ({ c, x, y, s, rot: r, pose: ['limp1', 'limp2', 'limp3', 'limp4'][i % 4], still: true, tOff: i * 1.7, d: .55 + (y - 800) / 2000, shadow: false }));
/* ---------- reusable scenes ---------- */
/* big-moon night road with domed trees (Ratnakar's killing ground and the place where Narada is stopped) */
const nightRoad = (o = {}) => [
  FX.sky('indigo', { stars: 170, moon: o.moon === false ? undefined : { x: o.mx ?? 1130, y: o.my ?? 260, r: o.mr ?? 105 }, glow: { x: o.mx ?? 1130, y: o.my ?? 260, r: 820, a: .38, color: '#9ab0ff' } }),
  FX.clouds({ y: 380, d: .1, n: 7, col: ['#2e3a62', '#0c1328'], a: .55, speed: 4, seed: 3 }), FX.birds({ d: .12, y: 330, n: 3 }),
  FX.canopy({ y: 800, h: 380, n: 11, color: '#141c30', hi: '#1f2a44', d: .2, seed: 3 }), FX.canopy({ y: 880, h: 300, n: 9, color: '#0c1222', hi: '#151e34', d: .3, seed: 8 }),
  ...(o.hut ? [FX.hut(Object.assign({ y: 930, s: .55, d: .42, wall: '#3a2a22', roof: '#a88230' }, o.hut))] : []),
  FX.ground({ y: 850, c1: '#101828', c2: '#05080f', d: .4, rim: '#5a70a8' }), FX.path({ y0: 850, y1: 1300, wTop: 200, wBot: 1900, c0: '#5e6a8a', c1: '#323a56', edge: '#aab8e8', d: .45 }),
  FX.fog({ y: 850, a: .2, d: .5, color: '#5a6a96' }), FX.motes({ n: 24, color: '#cfe0ff', size: 2, d: .66 })];
/* purple-rose dusk forest road, light shafts from the left */
const duskPath = (o = {}) => [
  FX.sky('rose', { glow: { x: o.gx ?? 560, y: o.gy ?? 640, r: 900, a: .55, color: '#ffd8b0' } }), FX.clouds({ y: 300, d: .1, n: 8, col: ['#f0b8a8', '#6a4a6e'], a: .7, speed: 5, seed: 2 }),
  FX.canopy({ y: 830, h: 430, n: 10, color: '#5a3f52', hi: '#7a5870', d: .2, seed: 5 }), FX.canopy({ y: 900, h: 300, n: 8, color: '#46304a', hi: '#5e4262', d: .3, seed: 9 }),
  FX.rays({ x: 200, y: 640, angle: .16, spread: .55, n: 6, a: .17, len: 1700, d: .32, color: '#ffe0b8' }),
  FX.ground({ y: 850, c1: '#7a5240', c2: '#3a2430', d: .4, rim: '#ffd0a0' }), FX.path({ y0: 850, y1: 1300, wTop: 220, wBot: 1900, c0: '#d49a78', c1: '#7a4a3a', edge: '#ffe0b0', d: .45 }),
  FX.fog({ y: 860, a: .22, d: .5, color: '#f0c0a8' }), FX.motes({ n: 30, color: '#ffe3b8', size: 2, d: .66 })];
/* olive dawn grove where Narada waits */
const dawnGrove = () => [
  FX.sky('rose', { glow: { x: 760, y: 600, r: 1000, a: .6, color: '#ffe0c0' } }), FX.clouds({ y: 280, d: .1, n: 8, col: ['#f6c8b8', '#8a6a80'], a: .75, speed: 5, seed: 6 }),
  FX.canopy({ y: 830, h: 400, n: 10, color: '#6a5e60', hi: '#867a7c', d: .2, seed: 2 }), FX.canopy({ y: 900, h: 280, n: 8, color: '#564c4c', hi: '#6e6464', d: .3, seed: 7 }),
  FX.rays({ x: 220, y: 700, angle: .14, spread: .5, n: 6, a: .16, len: 1700, d: .32, color: '#fff0d0' }),
  FX.ground({ y: 880, c1: '#8a7a3a', c2: '#3e3618', d: .4, rim: '#ffe8b0', grass: '#a89848' }), FX.fog({ y: 880, a: .22, d: .5, color: '#f4d8b8' }), FX.motes({ n: 26, color: '#fff0c8', size: 2, d: .66 })];
const hutRoom = (o = {}) => [FX.hutInside({ floor: 930, lx: o.lx ?? 960 }), FX.hearth({ x: o.hx ?? 960, y: o.hy ?? 1010, s: o.hs ?? 1, d: .5 }), FX.motes({ n: 26, color: '#ffc880', size: 2, d: .66, rise: 40, a: .6 }), FX.bokeh({ n: 8, x0: 640, x1: 1280, y0: 200, y1: 800, a: .05, color: '#ffb060', d: .7 })];
const study = (o = {}) => [FX.studyRoom({ floor: 640, lx: o.lx ?? 1200, ly: o.ly ?? 700 }), FX.motes({ n: 24, color: '#ffd9a0', size: 2, d: .66, rise: 30, a: .55 })];
const dayNight = (t0, per) => L(.95, (g, t) => { const night = .5 + .5 * Math.cos((t - t0) / per * TAU); g.save(); g.fillStyle = `rgba(8,12,40,${.04 + .42 * night})`; g.fillRect(0, 0, W, H); g.restore(); }, { screen: true });

const VCFG = {
  title: 'वाल्मीकि: रत्नाकर से ऋषि', format: 'short', target: 66, ending: 3, fadeIn: .2, minShot: 1.8,
  music: { root: 'E', bpm: 52, seed: 23, level: 1 },
  shots: [
    /* 1 ─ HOOK: Ratnakar with the raised axe under a huge moon, a pile of fallen travellers at his feet (coloured, stylised, nothing graphic) */
    { line: 'वाल्मीकि ने अपने परिवार का पेट पालने के लिए', tone: 'indigo', mood: 'dread', energy: .55, tr: 'cut', cues: [{ at: .1, snd: 'riser', dur: 2.4, v: .5 }],
      layers: () => [...nightRoad({ mx: 1060, my: 240, mr: 120 }), FX.birds({ d: .14, y: 380, n: 5, speed: 18 })],
      cast: PILE.concat([{ c: CAST.ratnakar, x: 1120, y: 1060, s: .74, flip: true, pose: 'strike', acts: [[2.4, 'stern', 1]], d: .7 }]),
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [4.0, 990, 650, 1.1, 'io']] } },
    /* 2 ─ close on the face, the axe rises, the moon behind his head */
    { line: 'सालों तक अजनबियों को मारा।', tone: 'indigo', mood: 'dread', energy: .65, tr: 'cut', cues: [{ at: 1.0, snd: 'hit', v: .5 }],
      layers: () => nightRoad({ mx: 1060, my: 420, mr: 130 }),
      cast: [{ c: CAST.ratnakar, x: 960, y: 1140, s: .96, pose: 'stern', acts: [[1.1, 'strike', .6]], talk: [[.2, 2]] }],
      cam: { keys: [[0, 960, 610, 2.0, 'io'], [2.6, 960, 600, 2.35, 'io']], shake: 1.5 } },
    /* 3 ─ one night: he walks home towards a lit hut */
    { line: 'फिर एक रात वे घर गए', tone: 'indigo', mood: 'scheme', energy: .4, tr: 'fade', trDur: .6,
      layers: () => nightRoad({ mx: 900, my: 280, mr: 96, hut: { x: 1420, lit: '#ffb85a' } }),
      cast: [{ c: CAST.ratnakar, x: [[0, 620], [3.6, 1160]], y: 1150, s: .8, pose: 'idle', walk: 1, walkSpeed: 4.6 }],
      cam: { keys: [[0, 800, 620, 1.0, 'io'], [3.6, 1300, 650, 1.12, 'io']] } },
    /* 4 ─ inside the hut: he, his wife, father and mother around the hearth (warm, orange) */
    { line: 'और उन्होंने उनसे एक सीधा सवाल पूछा—', tone: 'ember', mood: 'mystery', energy: .5, tr: 'dip', trDur: .5,
      layers: () => hutRoom(),
      cast: [{ c: CAST.fatherR, x: 1010, y: 1030, s: .72, pose: 'idle', d: .56, alpha: .96 }, { c: CAST.motherR, x: 1200, y: 1030, s: .72, pose: 'idle', d: .56, alpha: .96 },
        { c: CAST.wifeR, x: 1100, y: 1045, s: .82, pose: 'idle', d: .6 },
        { c: CAST.ratnakar, x: 790, y: 1050, s: .86, pose: 'idle', acts: [[1.0, 'explain', .7]], talk: [[.5, 3.2]], props: {} }],
      cam: { keys: K([960, 650, 1.0], [980, 610, 1.15], 3.4) } },
    /* 5 ─ "everything I did, I did for you" */
    { line: 'मैंने जो कुछ भी किया, तुम्हारे लिए किया।', tone: 'ember', mood: 'mystery', energy: .5, tr: 'cut',
      layers: () => hutRoom(),
      cast: [{ c: CAST.fatherR, x: 1010, y: 1030, s: .72, pose: 'idle', d: .56, alpha: .96 }, { c: CAST.motherR, x: 1200, y: 1030, s: .72, pose: 'idle', d: .56, alpha: .96 },
        { c: CAST.wifeR, x: 1100, y: 1045, s: .82, pose: 'listen', d: .6 },
        { c: CAST.ratnakar, x: 790, y: 1050, s: .86, pose: 'explain', acts: [[2.0, 'plead', .8]], talk: [[.2, 3.6]], props: {} }],
      cam: { keys: K([900, 650, 1.1], [900, 590, 1.35], 3.8) } },
    /* 6 ─ the question, close on his face */
    { line: 'क्या तुम इन पापों में मेरे भागीदार बनोगे?', tone: 'ember', mood: 'scheme', energy: .45, tr: 'cut',
      layers: () => hutRoom({ hx: 1200 }),
      cast: [{ c: CAST.ratnakar, x: 960, y: 1110, s: 1.0, pose: 'plead', talk: [[.2, 3]], props: {}, glow: { r: 380, color: '#ff9a40', a: .12 } }],
      cam: { keys: [[0, 960, 540, 2.3, 'io'], [3.4, 960, 540, 1.95, 'io']] } },
    /* 7 ─ all three shake their heads: no */
    { line: 'और उनमें से हर एक ने ना कह दिया।', tone: 'ember', mood: 'despair', energy: .6, tr: 'cut', cues: [{ at: .5, snd: 'hit', v: .5 }, { at: 2.2, snd: 'boom', v: .5 }],
      layers: () => hutRoom({ hx: 900 }),
      cast: [{ c: CAST.fatherR, x: 1000, y: 1030, s: .78, pose: 'stern', hdx: [[0, 0], [.7, -1], [1.1, 1], [1.5, -1], [1.9, 0]], d: .56 },
        { c: CAST.motherR, x: 1210, y: 1030, s: .78, pose: 'grief', hdx: [[0, 0], [1.2, 1], [1.6, -1], [2.0, 1], [2.5, 0]], d: .56 },
        { c: CAST.wifeR, x: 1105, y: 1050, s: .9, pose: 'stern', hdx: [[0, 0], [.2, -1], [.6, 1], [1.0, -1], [1.4, 0]], d: .6 },
        { c: CAST.ratnakar, x: 760, y: 1050, s: .84, pose: 'shock', props: {}, acts: [[1.6, 'grief', .8]] }],
      cam: { keys: [[0, 1040, 640, 1.35, 'io'], [3.2, 960, 620, 1.12, 'io']] } },
    /* 8 ─ Skanda Purana: palm-leaf pages and a clay lamp */
    { line: 'यह कथा स्कंद पुराण', tone: 'ember', mood: 'wonder', energy: .45, tr: 'wipe', cues: [{ at: .3, snd: 'bell', n: 14, v: .6 }],
      layers: () => [...study({ lx: 1220, ly: 760 }), FX.leafStack({ x: 880, y: 930, s: .5, fan: [.8, 1.9], d: .5 }), FX.clayLamp({ x: 1130, y: 880, s: .9, d: .45 }), lab('स्कंद पुराण', 960, 240, 1.0, 54, { glow: 16 })],
      cast: [], cam: { keys: [[0, 960, 740, 1.0, 'io'], [2.8, 960, 760, 1.2, 'io']], roll: [[0, -1], [2.8, .6]] } },
    /* 9 ─ Adhyatma Ramayana: a second stack, the camera drifts to it */
    { line: 'और आध्यात्म रामायण में बताई गई है।', tone: 'ember', mood: 'wonder', energy: .5, tr: 'cut', cues: [{ at: 1.0, snd: 'chime', v: .6 }],
      layers: () => [...study({ lx: 800, ly: 760 }), FX.leafStack({ x: 930, y: 940, s: .5, rot: -.03, fan: [.4, 1.6], d: .5 }), FX.clayLamp({ x: 790, y: 900, s: .9, d: .45 }), lab('आध्यात्म रामायण', 960, 240, 1.2, 50, { glow: 16 })],
      cast: [], cam: { keys: [[0, 860, 780, 1.15, 'io'], [3.4, 1000, 760, 1.05, 'io']], roll: [[0, .6], [3.4, -.6]] } },
    /* 10 ─ Ratnakar the dacoit (dusk, close-up) */
    { line: 'ऋषि बनने से पहले वे रत्नाकर नाम के एक डाकू थे।', tone: 'rose', mood: 'dread', energy: .5, tr: 'fade', trDur: .5,
      layers: () => [...duskPath({ gx: 700, gy: 600 }), lab('रत्नाकर', 960, 215, .8, 56, { glow: 18 })],
      cast: [{ c: CAST.ratnakar, x: 960, y: 1130, s: .96, pose: 'stern', acts: [[2.0, 'proud', 1]] }],
      cam: { keys: [[0, 960, 610, 2.25, 'io'], [4.0, 960, 640, 1.55, 'io']] } },
    /* 11 ─ he robs travellers on the forest road */
    { line: 'वे जंगल के रास्ते पर यात्रियों को लूटते थे,', tone: 'rose', mood: 'scheme', energy: .55, tr: 'cut', cues: [{ at: 1.0, snd: 'hit', v: .4 }],
      layers: () => duskPath(),
      cast: [{ c: CAST.yatri1, x: 780, y: 1140, s: .82, pose: 'idle', acts: [[1.0, 'cower', .5]] }, { c: CAST.ratnakar, x: 1110, y: 1140, s: .9, flip: true, pose: 'stern', acts: [[.6, 'hold', .5]], talk: [[.3, 2.6]] }],
      cam: { keys: K([950, 640, 1.0], [940, 600, 1.28], 3.6) } },
    /* 12 ─ those who fought back never came home: only their things on the empty road */
    { line: 'और जो पलटकर लड़ते थे, वे घर नहीं लौट पाते थे।', tone: 'rose', mood: 'despair', energy: .5, tr: 'cut', cues: [{ at: 2.8, snd: 'gong', v: .5 }],
      layers: () => [...duskPath({ gx: 760, gy: 700 }), FX.relics({ x: 900, y: 1110, s: .9, d: .55, fade: [.2, 1.0] }), FX.birds({ d: .12, y: 380, n: 4, speed: 60, color: '#2a1a2e' })],
      cast: [{ c: CAST.ratnakar, x: 1010, y: 880, s: .22, pose: 'stern', sil: { color: '#2a1a2e', a: .9 }, d: .4, shadow: false }],
      cam: { keys: [[0, 920, 1040, 1.4, 'io'], [4.6, 960, 660, 1.0, 'io']] } },
    /* 13 ─ one evening he stops the rishi Narada */
    { line: 'फिर एक शाम उन्होंने नारद नाम के एक ऋषि को रोका,', tone: 'rose', mood: 'wonder', energy: .45, tr: 'whip', cues: [{ at: 1.7, snd: 'chime', v: .6 }],
      layers: () => duskPath({ gx: 900, gy: 620 }),
      cast: [{ c: CAST.naradaMuni, x: [[0, 1480], [1.8, 1090]], y: 1130, s: .88, pose: 'idle', walk: [[0, 1], [1.8, 0]], walkSpeed: 5, acts: [[1.9, 'bless', .7]], talk: [[2.2, 4]] },
        { c: CAST.ratnakar, x: 740, y: 1290, s: 1.25, pose: 'stern', sil: SILD, d: .9, blur: 5 }],
      cam: { keys: K([980, 650, 1.0], [1000, 620, 1.12], 4.2) } },
    /* 14 ─ Narada, calm, asks */
    { line: 'जिन्होंने उनसे पूछा—', tone: 'rose', mood: 'calm', energy: .35, tr: 'cut',
      layers: () => duskPath({ gx: 1000, gy: 560 }),
      cast: [{ c: CAST.naradaMuni, x: 1000, y: 1140, s: .92, pose: 'bless', talk: [[.2, 1.8]] }, { c: CAST.ratnakar, x: 680, y: 1330, s: 1.4, pose: 'stern', sil: SILD, d: .92, blur: 7 }],
      cam: { keys: [[0, 1000, 620, 2.2, 'io'], [2.2, 1000, 610, 2.0, 'io']] } },
    /* 15 ─ "your family eats what you steal" */
    { line: 'तुम्हारा परिवार वह खाता है जो तुम चुराते हो।', tone: 'rose', mood: 'mystery', energy: .45, tr: 'cut',
      layers: () => duskPath({ gx: 1000, gy: 620 }),
      cast: [{ c: CAST.ratnakar, x: 790, y: 1150, s: .88, pose: 'listen', d: .6 }, { c: CAST.naradaMuni, x: 1070, y: 1150, s: .88, pose: 'explain', talk: [[.2, 3.6]] }],
      cam: { keys: K([940, 650, 1.1], [950, 620, 1.2], 4.2) } },
    /* 16 ─ night: Narada tied to a tree, still asking */
    { line: 'क्या वे तुम्हारे पापों में भागीदार बनेंगे?', tone: 'indigo', mood: 'mystery', energy: .5, tr: 'dip', trDur: .6,
      layers: () => [...nightRoad({ mx: 1230, my: 300, mr: 100 }), FX.tree({ x: 1100, y: 1000, s: 1.7, d: .42, color: '#070c1a', seed: 4, trunk: 60 }), FX.rope({ x: 1085, y: 700, h: 140, t0: .5, dur: 1.5, w: 82, n: 4, d: .62 })],
      cast: [{ c: CAST.naradaMuni, x: 1085, y: 1150, s: .88, pose: 'calm', talk: [[.2, 3]] }, { c: CAST.ratnakar, x: 800, y: 1150, s: .88, pose: 'stern', acts: [[1.8, 'smirk', .7]] }],
      cam: { keys: K([950, 650, 1.0], [990, 610, 1.25], 3.6) } },
    /* 17 ─ he is sure they will agree */
    { line: 'रत्नाकर को पूरा यक़ीन था कि वे मान जाएँगे,', tone: 'indigo', mood: 'scheme', energy: .45, tr: 'fade', trDur: .4,
      layers: () => [...nightRoad({ mx: 1240, my: 320, mr: 100 }), FX.tree({ x: 1160, y: 1000, s: 1.7, d: .42, color: '#070c1a', seed: 4, trunk: 60 }), FX.rope({ x: 1150, y: 760, h: 100, t0: -4, dur: 1, w: 62, n: 4, d: .52 })],
      cast: [{ c: CAST.naradaMuni, x: 1150, y: 1130, s: .7, pose: 'calm', d: .5 }, { c: CAST.ratnakar, x: 870, y: 1170, s: .96, pose: 'proud', acts: [[1.2, 'smirk', .8]], talk: [[.3, 3.4]] }],
      cam: { keys: K([1020, 640, 1.1], [940, 590, 1.5], 3.8) } },
    /* 18 ─ he goes home to ask (wide crane, small figure, lit hut) */
    { line: 'इसलिए वे घर पूछने गए।', tone: 'indigo', mood: 'hope', energy: .4, tr: 'cut',
      layers: () => nightRoad({ mx: 760, my: 250, mr: 96, hut: { x: 1500, s: .6, lit: '#ffb85a' } }),
      cast: [{ c: CAST.ratnakar, x: [[0, 700], [3.0, 1260]], y: 1150, s: .62, pose: 'idle', walk: 1, walkSpeed: 5.2 }],
      cam: { keys: [[0, 860, 400, 1.0, 'io'], [3.0, 1300, 700, 1.25, 'io']] } },
    /* 19 ─ his wife says no */
    { line: 'उनकी पत्नी ने ना कह दिया।', tone: 'ember', mood: 'despair', energy: .55, tr: 'dip', trDur: .4, cues: [{ at: 1.0, snd: 'hit', v: .5 }],
      layers: () => hutRoom({ hx: 1180, hs: 1.1 }),
      cast: [{ c: CAST.wifeR, x: 960, y: 1130, s: 1.0, pose: 'stern', hdx: [[0, .9], [.6, -1], [1.1, 1], [1.6, -1], [2.1, 0]], talk: [[.3, 2.2]], glow: { r: 360, color: '#ff8a3a', a: .12 } }],
      cam: { keys: [[0, 960, 560, 2.2, 'io'], [2.6, 960, 560, 2.5, 'io']] } },
    /* 20 ─ father and mother say no too */
    { line: 'उनके पिता और यहाँ तक कि उनकी माँ ने भी ना कह दिया।', tone: 'ember', mood: 'despair', energy: .6, tr: 'cut', cues: [{ at: 2.6, snd: 'hit', v: .5 }],
      layers: () => hutRoom({ hx: 1000, hy: 1070, hs: .9 }),
      cast: [{ c: CAST.fatherR, x: 840, y: 1100, s: .98, pose: 'stern', hdx: [[0, 0], [.8, -1], [1.3, 1], [1.8, -1], [2.3, 0]] },
        { c: CAST.motherR, x: 1090, y: 1100, s: .98, pose: 'grief', hdx: [[0, 0], [2.3, 1], [2.8, -1], [3.3, 1], [3.8, 0]] }],
      cam: { keys: [[0, 960, 640, 1.3, 'io'], [4.8, 970, 620, 1.55, 'io']] } },
    /* 21 ─ he comes back at dawn and drops the axe */
    { line: 'इसलिए वे वापस लौटे,', tone: 'rose', mood: 'hope', energy: .35, tr: 'fade', trDur: 1.0, cues: [{ at: .9, snd: 'hit', v: .4 }],
      layers: () => [...dawnGrove(), FX.axeDown({ x: 700, y: 1170, t0: .9, s: .9, rot: -.12, d: .58 })],
      cast: [{ c: CAST.naradaMuni, x: 1060, y: 1150, s: .86, pose: 'bless', alpha: 1 },
        { c: CAST.ratnakar, x: [[0, 520], [2.6, 830]], y: 1160, s: .86, pose: 'idle', walk: [[0, 1], [2.6, 0]], walkSpeed: 4.4, swap: [{ t: .8, c: noAxe, dur: .12 }] }],
      cam: { keys: K([840, 650, 1.0], [940, 640, 1.2], 3.0) } },
    /* 22 ─ he falls at Narada's feet */
    { line: 'नारद के चरणों में गिरे', tone: 'rose', mood: 'hope', energy: .5, tr: 'cut', cues: [{ at: .8, snd: 'bell', n: 14, v: .6 }],
      layers: () => [...dawnGrove(), FX.axeDown({ x: 640, y: 1190, t0: -4, s: .9, rot: -.12, d: .58 })],
      cast: [{ c: CAST.naradaMuni, x: 1070, y: 1160, s: .88, pose: 'bless' }, { c: CAST.ratnakarSeat, x: 800, y: 1190, s: .86, pose: 'stern', acts: [[.3, 'bow', .9]] }],
      cam: { keys: [[0, 960, 700, 1.12, 'io'], [3.0, 900, 700, 1.5, 'io']] } },
    /* 23 ─ he chants Ram's name: it rises like light */
    { line: 'और राम का नाम जपने लगे।', tone: 'rose', mood: 'divine', energy: .55, tr: 'glow', cues: [{ at: .4, snd: 'bell', n: 17, v: .7 }, { at: 1.6, snd: 'chime', v: .6 }],
      layers: () => [...dawnGrove(), FX.glow(960, 760, 460, '#ffe0a0', .35, .5), FX.nameRise({ x: 960, y: 640, text: 'राम', t0: .8, n: 6, size: 74, rise: 520, life: 3.4, spread: 100 })],
      cast: [{ c: CAST.ratnakarSeat, x: 960, y: 1160, s: .98, pose: 'bow', acts: [[.2, 'japa', 1.0]], glow: { r: 420, color: '#ffd98a', a: [[0, .0], [2, .28]] } }],
      cam: { keys: [[0, 960, 740, 1.3, 'io'], [3.4, 960, 660, 1.55, 'io']] } },
    /* 24 ─ time passes: sun and moon cross the sky again and again */
    { line: 'वे इतनी देर तक बैठे रहे', tone: 'rose', mood: 'wonder', energy: .45, tr: 'dip', trDur: .5,
      layers: () => [FX.sky('rose', {}), FX.skyCycle({ per: 1.2, t0: 0 }), FX.canopy({ y: 830, h: 400, n: 10, color: '#4a3e4a', hi: '#62566a', d: .2, seed: 2 }), FX.canopy({ y: 900, h: 280, n: 8, color: '#3a303a', hi: '#4c4254', d: .3, seed: 7 }),
        FX.ground({ y: 880, c1: '#6a6232', c2: '#2e2a12', d: .4, rim: '#ffe8b0', grass: '#8a7e3a' }), FX.fog({ y: 880, a: .2, d: .5, color: '#d8c0a8' }), FX.nameRise({ x: 960, y: 700, text: 'राम', t0: 0, n: 5, size: 62, rise: 420, life: 3.2, spread: 90, a: .6 }), dayNight(0, 1.2)],
      cast: [{ c: CAST.ratnakarSeat, x: 960, y: 1160, s: .92, pose: 'japa', glow: { r: 380, color: '#ffd98a', a: .22 } }],
      cam: { keys: [[0, 960, 700, 1.45, 'io'], [3.2, 960, 640, 1.0, 'io']] } },
    /* 25 ─ ants climb and build the mound over him */
    { line: 'कि चींटियों ने उनके ऊपर एक टीला बना दिया—', tone: 'indigo', mood: 'mystery', energy: .5, tr: 'fade', trDur: .7,
      layers: () => [...nightRoad({ mx: 1160, my: 330, mr: 100 }), FX.anthill({ x: 960, y: 1170, w: 560, h: 650, from: 0, to: .52, t0: .4, dur: 3.4, d: .64 })],
      cast: [{ c: CAST.ratnakarSeat, x: 960, y: 1160, s: .95, pose: 'japa', glow: { r: 380, color: '#ffd98a', a: .18 } }],
      cam: { keys: [[0, 960, 760, 1.25, 'io'], [4.2, 960, 720, 1.5, 'io']] } },
    /* 26 ─ Valmik: the anthill, now covering him completely */
    { line: 'वाल्मीक, जिसका अर्थ है चींटियों का टीला।', tone: 'indigo', mood: 'reveal', energy: .6, tr: 'cut', cues: [{ at: 2.0, snd: 'bell', n: 20, v: .7 }],
      layers: () => [...nightRoad({ mx: 1160, my: 330, mr: 100 }), FX.anthill({ x: 960, y: 1170, w: 560, h: 650, from: .52, to: 1, t0: 0, dur: 2.6, d: .64, glow: true }), FX.nameRise({ x: 960, y: 560, text: 'राम', t0: 1.4, n: 5, size: 60, rise: 380, life: 3.2, spread: 80, a: .7 }),
        lab('वाल्मीक', 960, 200, 1.6, 64, { glow: 22 }), lab('चींटियों का टीला', 960, 296, 2.2, 42, { glow: 14 })],
      cast: [{ c: CAST.ratnakarSeat, x: 960, y: 1160, s: .95, pose: 'japa' }],
      cam: { keys: [[0, 960, 720, 1.5, 'io'], [5.0, 960, 640, 1.02, 'io']] } },
    /* 27 ─ years later: the sage on the river bank at sunrise */
    { line: 'सालों बाद उसी व्यक्ति ने', tone: 'sunrise', mood: 'hope', energy: .5, tr: 'glow', trDur: 1.2,
      layers: () => [FX.sky('sunrise', { glow: { x: 960, y: 700, r: 1100, a: .6, color: '#fff0c0' } }), FX.sun(960, 690, 120, .04, {}), FX.clouds({ y: 330, d: .1, n: 7, col: ['#ffd8c0', '#a0809a'], a: .7, speed: 5, seed: 4 }),
        FX.ridge({ y: 760, amp: 90, c1: '#9a7a9a', c2: '#6a5a82', d: .14, seed: 8, a: .9 }), FX.water({ y: 800, sunX: 960, d: .3 }), FX.ground({ y: 975, c1: '#5a6a30', c2: '#2a3416', d: .4, rim: '#fff0c0', grass: '#7a8a3a' }),
        FX.fog({ y: 810, a: .18, d: .5, color: '#ffe8d0' }), FX.motes({ n: 26, color: '#fff2c8', size: 2, d: .66 })],
      cast: [{ c: CAST.valmikiSeat, x: 960, y: 1090, s: .92, pose: 'calm', talk: [[.4, 2.4]] }],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [3.0, 960, 740, 1.3, 'io']] } },
    /* 28 ─ he writes the Ramayana: the first verse rises in gold */
    { line: 'रामायण लिखी।', tone: 'sunrise', mood: 'triumph', energy: .7, tr: 'cut', cues: [{ at: .3, snd: 'bell', n: 22, v: .8 }, { at: 1.4, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('sunrise', { glow: { x: 960, y: 700, r: 1100, a: .7, color: '#fff0c0' } }), FX.sun(960, 690, 130, .04, {}), FX.clouds({ y: 330, d: .1, n: 7, col: ['#ffd8c0', '#a0809a'], a: .7, speed: 5, seed: 4 }),
        FX.ridge({ y: 760, amp: 90, c1: '#9a7a9a', c2: '#6a5a82', d: .14, seed: 8, a: .9 }), FX.water({ y: 800, sunX: 960, d: .3 }), FX.ground({ y: 975, c1: '#5a6a30', c2: '#2a3416', d: .4, rim: '#fff0c0', grass: '#7a8a3a' }),
        FX.fog({ y: 810, a: .18, d: .5, color: '#ffe8d0' }), FX.rays({ x: 960, y: 690, spread: 2.2, n: 9, a: .14, len: 1500, d: .32, color: '#fff2c4' }),
        FX.nameRise({ x: 960, y: 520, text: 'मा निषाद प्रतिष्ठां', t0: .5, n: 1, size: 52, rise: 220, life: 6, spread: 0, a: .95, glowColor: '#fff0b0' }),
        FX.nameRise({ x: 960, y: 590, text: 'त्वमगमः शाश्वतीः समाः', t0: 1.3, n: 1, size: 46, rise: 220, life: 6, spread: 0, a: .95, glowColor: '#fff0b0' })],
      cast: [{ c: CAST.valmikiSeat, x: 960, y: 1090, s: .92, pose: 'calm', glow: { r: 460, color: '#fff0c0', a: .22 } }],
      cam: { keys: [[0, 960, 760, 1.5, 'io'], [3.6, 960, 700, 1.05, 'io']] } },
  ],
};
/* captions sit under the subject; a gentle roll on shots that don't set one */
VCFG.shots.forEach((sh, i) => { sh.capY = 965; if (!sh.cam.roll) { const d = (i % 2 ? -1 : 1); sh.cam.roll = [[0, -.6 * d], [4, .6 * d]]; } });
VIDEO3(VCFG);
