/* Hanuman Chalisa, Part 1: "Jai Hanuman Gyan Gun Sagar". 9:16 Short on engine3.
   Why does the Chalisa open with Hanuman's knowledge, not his strength? Because of the first meeting with Shri Ram (Valmiki Ramayana, Kishkindha Kanda).
   Look: warm sepia + gold, dusk skies, soft bokeh, glowing halos. New cast: hanuman, hanumanSeat, hanumanSanyasi, ramR, lakshmanR (cast.js).
   Staging rule for Shorts: the visible column is x 656..1264 of the 1920 scene; every subject stays inside it. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const GOLDC = '#f0cf7a';
const K = (a, b, c) => [[0, a[0], a[1], a[2], 'io'], [c, b[0], b[1], b[2], 'io']];
const lab = (text, x, y, at, size, extra) => FX.label(Object.assign({ text, x, y, at, size: size || 44, color: GOLDC }, extra || {}));

/* ---- reusable scenes ---- */
const warmSky = (gx = 960, gy = 480, a = .45) => [FX.sky('dusk', { glow: { x: gx, y: gy, r: 900, a, color: '#ffcf8a' } }),
  FX.clouds({ y: 360, d: .1, n: 9, col: ['#e8c9a0', '#6a4a3a'], a: .7, speed: 6, seed: 3 })];
const peakScene = (o = {}) => [...warmSky(960, o.gy ?? 470, o.ga ?? .5), FX.ridge({ y: 700, amp: 130, c1: '#5a4034', c2: '#2a1a14', d: .16, seed: 5, a: .9 }),
  FX.clouds({ y: 840, d: .24, n: 10, col: ['#d8b890', '#5a4030'], a: .8, speed: 9, seed: 8 }),
  FX.peak({ x: 960, y: o.py ?? 760, w: 600, h: 700, d: .3, color: '#2e1d15', rim: '#e8c898' }),
  FX.clouds({ y: 1040, d: .5, n: 10, col: ['#e0c09a', '#4a3226'], a: .9, speed: 12, seed: 4 }), FX.motes({ n: 30, color: '#ffe3a8', size: 2, d: .66 })];
const forest = (o = {}) => [FX.sky('amber', { glow: { x: 1180, y: 520, r: 800, a: .5, color: '#fff0c0' } }), FX.sun(1180, 470, 62, .05, { color: '#fff0c8' }),
  FX.clouds({ y: 300, d: .1, n: 7, col: ['#f0dcb0', '#9a8060'], a: .6, speed: 5, seed: 2 }),
  FX.ridge({ y: 700, amp: 120, c1: '#7a7050', c2: '#4a4430', d: .14, seed: 6, a: .9 }),
  FX.tree({ x: 600, y: 900, s: .8, d: .28, color: '#3a3a20', seed: 3 }), FX.tree({ x: 1380, y: 900, s: .65, d: .28, color: '#3a3a20', seed: 5, flip: true }),
  FX.path({ cx: 1020, y0: 790, y1: 1260, wTop: 90, wBot: 1250, c0: '#a89870', c1: '#5a4a30', edge: '#ffe8b0', d: .45 }),
  FX.fog({ y: 880, a: .2, d: .5, color: '#f0dcb0' }), FX.motes({ n: 28, color: '#fff0c0', size: 2, d: .66 }), ...(o.near ? [FX.tree({ x: 470, y: 1150, s: .8, d: .72, color: '#14160a', seed: 9 })] : [])];
const nightHut = () => [FX.sky('indigo', { stars: 140, moon: { x: 1130, y: 240, r: 56 }, glow: { x: 1130, y: 240, r: 760, a: .35, color: '#8aa4ff' } }),
  FX.clouds({ y: 340, d: .1, n: 8, col: ['#34406a', '#0b1226'], a: .7, speed: 5, seed: 6 }), FX.ridge({ y: 760, amp: 110, c1: '#0d1530', c2: '#070b1c', d: .16, seed: 4 }),
  FX.tree({ x: 600, y: 960, s: .9, d: .3, color: '#070c1a', seed: 3 }), FX.hut({ x: 1230, y: 960, s: .55, d: .42, wall: '#3a2a22', roof: '#a88230' }),
  FX.ground({ y: 950, c1: '#0b1226', c2: '#04060d', d: .45, rim: '#6a80b8' }), FX.fog({ y: 940, a: .2, d: .5, color: '#5a6a96' }), FX.motes({ n: 26, color: '#cfe0ff', size: 2, d: .66 })];
const leaves = (o = {}) => [FX.sky(o.tone || 'dusk', { glow: { x: 960, y: 540, r: 900, a: .38, color: '#ffcf8a' } }), FX.leafScroll(Object.assign({ x: 960, y: 540, w: 980, rh: 170, speed: 60, d: .3 }, o)), FX.bokeh({ n: 8, a: .06, d: .7 }), L(.97, (g, t) => { const gr = g.createLinearGradient(0, 800, 0, 1080); gr.addColorStop(0, 'rgba(22,12,6,0)'); gr.addColorStop(.5, 'rgba(22,12,6,.72)'); gr.addColorStop(1, 'rgba(22,12,6,.85)'); g.fillStyle = gr; g.fillRect(0, 800, 1920, 280); }, { screen: true })];
const warmBokeh = (a = .45) => [...warmSky(960, 480, a), FX.bokeh({ n: 12, x0: 700, x1: 1220, y0: 160, y1: 800, a: .09 }), FX.motes({ n: 28, color: '#ffe3a8', size: 2, d: .66 })];
const GADA = { gold: '#b8a45a' };

/* three palm leaves, one per Veda, rising in one after another */
const threeVedas = L(.6, (g, t) => {
  [['ऋग्वेद', 'अग्निमीळे पुरोहितं यज्ञस्य देवम्'], ['यजुर्वेद', 'इषे त्वोर्जे त्वा वायवस्स्थ'], ['सामवेद', 'अग्न आ याहि वीतये']].forEach(([n, v], i) => {
    const at = .15 + i * .75, a = smooth(at, at + .5, t); if (a <= 0) return; const y = 220 + i * 235 + (1 - EASE.out(a)) * 50, w = 560, h = 180, x = 960 - w / 2, hl = smooth(at + .2, at + .7, t) * (1 - smooth(at + 1.2, at + 1.8, t) * .5);
    g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.beginPath(); g.roundRect(x, y, w, h, h * .46); const lg = g.createLinearGradient(0, y, 0, y + h); lg.addColorStop(0, '#ecd9a0'); lg.addColorStop(1, '#b89a5c'); g.fillStyle = lg; g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(60,40,12,.6)'; g.lineWidth = 3; g.stroke(); g.save(); g.shadowColor = '#ffe07a'; g.shadowBlur = 30 * hl; g.strokeStyle = rgba('#ffe9a0', hl); g.lineWidth = 5; g.stroke(); g.restore();
    g.fillStyle = '#1c1208'; for (const sx of [x + w * .22, x + w * .78]) { g.beginPath(); g.arc(sx, y + h / 2, 8, 0, TAU); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a1a06'; g.font = '58px Tiro, serif'; g.fillText(n, 960, y + h * .36); g.fillStyle = 'rgba(58,40,16,.85)'; g.font = '27px Tiro, serif'; g.fillText(v, 960, y + h * .72); g.restore();
  });
});
/* the gada, big, hanging in a glow (flipped so the ball is up) */
const bigGada = (x, y, sc, rot, fade) => L(.6, (g, t) => { const a = fade ? 1 - smooth(fade[0], fade[1], t) : 1; if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y + Math.sin(t * 1.4) * 6); g.rotate(rot); g.scale(sc, -sc); g.rotate(-.42); PROPS.gada(g, GADA, t); g.restore(); });

const VCFG = {
  title: 'हनुमान चालीसा भाग १', format: 'short', target: 62, ending: 3, fadeIn: .2, minShot: 1.7,
  music: { root: 'D', bpm: 52, seed: 21, level: 1 },
  shots: [
    /* 1 HOOK: Hanuman on the peak, gada in hand */
    { line: 'जय हनुमान ज्ञान गुणसागर।', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'cut', cues: [{ at: .1, snd: 'bell', n: 10, v: .7 }],
      layers: () => [...peakScene(), FX.rays({ x: 960, y: 380, spread: 1.6, n: 7, a: .12, len: 1500, d: .32, color: '#ffe0b0' })],
      cast: [{ c: CAST.hanuman, x: 960, y: 770, s: .62, pose: 'hipL', talk: [[.3, 2]], glow: { r: 300, color: '#ffd9a0', a: .2 } }],
      cam: { keys: K([960, 570, 1.25], [960, 540, 1.45], 3) } },
    /* 2 face close-up with halo mandala */
    { line: 'जय कपीस तिहुँ लोक उजागर।', tone: 'dusk', mood: 'divine', energy: .6, tr: 'glow', cues: [{ at: .3, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 470, r: 800, a: .5, color: '#ffcf8a' } }), FX.mandala({ x: 960, y: 480, r: 360, d: .3, a: .6, speed: .14, color: '#f5e2a8' }), FX.glow(960, 480, 520, '#ffe6b0', .5, .4), FX.petals({ n: 22, colors: ['#f0cf7a', '#fff0e0'], d: .66 }), FX.motes({ n: 30, color: '#ffe3a8', size: 2.4, d: .66 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 1020, s: 1.0, pose: 'calm', acts: [[1.2, 'bless', .8]], talk: [[.3, 2.2]], props: {} }],
      cam: { keys: [[0, 960, 480, 2.5, 'io'], [3.2, 960, 470, 2.0, 'io']] } },
    /* 3 manuscript: Chalisa verses on palm leaves */
    { line: 'हनुमान चालीसा के हर शब्द का मतलब', tone: 'dusk', mood: 'wonder', energy: .45, tr: 'wipe', cues: [{ at: .2, snd: 'bell', n: 14, v: .6 }],
      layers: () => [...leaves({ speed: 70, lines: ['श्रीगुरु चरन सरोज रज', 'निज मनु मुकुरु सुधारि', 'जय हनुमान ज्ञान गुन सागर', 'जय कपीस तिहुँ लोक उजागर'] }), lab('हनुमान चालीसा', 960, 190, .3, 48)],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [3, 960, 540, 1.14, 'io']], roll: [[0, -1], [3, 1]] } },
    /* 4 part one */
    { line: 'समझने की यह पहली कड़ी है।', tone: 'dusk', mood: 'wonder', energy: .45, tr: 'cut', cues: [{ at: .5, snd: 'chime', v: .7 }],
      layers: () => [...leaves({ speed: 0, hl: 1, hlAt: .4, lines: ['जय हनुमान ज्ञान गुन सागर', 'जय कपीस तिहुँ लोक उजागर', 'राम दूत अतुलित बल धामा', 'अंजनि पुत्र पवनसुत नामा'] }), lab('भाग १', 960, 230, .5, 96, { box: false, glow: 30 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'io'], [2.6, 960, 520, 1.4, 'io']] } },
    /* 5 the opening lines: Hanuman seated over the sea */
    { line: 'शुरू की इन लाइनों में', tone: 'dusk', mood: 'calm', energy: .4, tr: 'fade',
      layers: () => [...warmSky(960, 560, .55), FX.clouds({ y: 640, d: .2, n: 8, col: ['#c8a880', '#4a3a40'], a: .75, speed: 8, seed: 7 }), FX.sea({ y: 740, c1: '#3a2a2c', c2: '#0e0a0c', glint: '#ffe0a8', d: .3, glow: { x: 960, a: .2, color: '#ffe0b0' } }),
        FX.peak({ x: 960, y: 900, w: 420, h: 500, d: .38, color: '#2a1a14', rim: '#e8c898' }), FX.motes({ n: 26, color: '#ffe3a8', size: 2, d: .66 })],
      cast: [{ c: CAST.hanumanSeat, x: 960, y: 880, s: .72, pose: 'japa', glow: { r: 320, color: '#ffd9a0', a: .22 } }],
      cam: { keys: K([960, 620, 1.1], [960, 580, 1.3], 2.6) } },
    /* 6 gyaan and gun */
    { line: 'हनुमान जी को ज्ञान और अच्छे गुणों का', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'cut',
      layers: () => [...peakScene({ ga: .6 }), FX.rays({ x: 960, y: 360, spread: 1.8, n: 8, a: .14, len: 1500, d: .32, color: '#ffe0b0' }), lab('ज्ञान', 800, 250, .5, 56, { glow: 22 }), lab('गुण', 1120, 250, 1.4, 56, { glow: 22 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 770, s: .6, pose: 'hipL', acts: [[1.2, 'proud', .8]], talk: [[.3, 3]], glow: { r: 300, color: '#ffd9a0', a: .22 } }],
      cam: { keys: [[0, 960, 600, 1.0, 'io'], [3.2, 960, 540, 1.3, 'io']] } },
    /* 7 sagar */
    { line: 'सागर बताया गया है,', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'fade', cues: [{ at: .2, snd: 'chime', v: .6 }],
      layers: () => [...warmSky(960, 600, .6), FX.sea({ y: 700, c1: '#4a3228', c2: '#100a08', glint: '#ffe0a8', d: .3, glow: { x: 960, a: .3, color: '#ffe0b0' } }), FX.sea({ y: 840, c1: '#3a2820', c2: '#0a0606', glint: '#ffe0a8', d: .5 }), FX.peak({ x: 960, y: 860, w: 360, h: 420, d: .42, color: '#2a1a14', rim: '#e8c898' }), FX.motes({ n: 28, color: '#ffe3a8', size: 2, d: .66 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 868, s: .55, pose: 'hipL', glow: { r: 260, color: '#ffd9a0', a: .2 } }],
      cam: { keys: [[0, 960, 740, 1.0, 'io'], [3, 960, 640, 1.35, 'io']] } },
    /* 8 three worlds */
    { line: 'जिनकी पहचान तीनों लोकों में है।', tone: 'divine', mood: 'divine', energy: .65, tr: 'glow', cues: [{ at: .3, snd: 'riser', dur: 1.5, v: .5 }, { at: 1.8, snd: 'bell', n: 17, v: .7 }],
      layers: () => [FX.sky('divine', { glow: { x: 960, y: 420, r: 900, a: .5, color: '#ffe6a0' } }), FX.palace({ x: 960, y: 480, s: .8, d: .2, color: '#b8a070' }), FX.clouds({ y: 520, d: .24, n: 10, col: ['#f0dcb0', '#8a7050'], a: .9, speed: 7, seed: 5 }),
        FX.ridge({ y: 790, amp: 90, c1: '#6a7a48', c2: '#2a3220', d: .3, seed: 9, a: .95 }), FX.shaft({ x: 960, w0: 14, w1: 40, y0: -100, y1: 1100, sk: 0, a: .3, d: .4 }),
        FX.ground({ y: 880, c1: '#1c2a2a', c2: '#060c0e', d: .45, rim: '#ffe0a8' }), FX.motes({ n: 40, color: '#fff0c0', size: 2.4, d: .66 }), lab('स्वर्ग', 960, 250, .5, 48, { glow: 18 }), lab('पृथ्वी', 1120, 560, 1.1, 48, { glow: 18 }), lab('पाताल', 960, 860, 1.7, 48, { glow: 18 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 810, s: .45, pose: 'hipL', glow: { r: 200, color: '#ffe3a0', a: .3 } }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [3.4, 960, 560, 1.12, 'io']] } },
    /* 9 the question */
    { line: 'लेकिन एक सवाल आता है—', tone: 'dusk', mood: 'dread', energy: .45, tr: 'dip', cues: [{ at: .3, snd: 'gong', v: .5 }],
      layers: () => [FX.sky('storm', { glow: { x: 960, y: 480, r: 800, a: .3, color: '#ffcf8a' } }), FX.clouds({ y: 300, d: .1, n: 10, col: ['#6a5a58', '#1a1214'], a: .85, speed: 8, seed: 2 }), FX.peak({ x: 960, y: 760, w: 600, h: 700, d: .3, color: '#1e1410', rim: '#c8a070' }), FX.clouds({ y: 1040, d: .5, n: 9, col: ['#a8887a', '#2a1a16'], a: .85, speed: 10, seed: 4 }), FX.motes({ n: 20, color: '#ffe3a8', size: 2, d: .66 }), lab('?', 960, 270, 1.2, 130, { box: false, glow: 30 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 770, s: .62, pose: 'think', props: {} }],
      cam: { keys: [[0, 960, 600, 1.05, 'io'], [3, 960, 520, 1.45, 'io']] } },
    /* 10 strength: the gada */
    { line: 'हनुमान चालीसा की शुरुआत उनकी ताक़त की जगह', tone: 'dusk', mood: 'power', energy: .6, tr: 'cut', cues: [{ at: .2, snd: 'boom', v: .7 }, { at: 1.6, snd: 'hit', v: .5 }],
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 520, r: 800, a: .55, color: '#ffb870' } }), FX.rays({ x: 960, y: 420, spread: 2.2, n: 9, a: .16, len: 1500, d: .32, color: '#ffd9a0' }), FX.ground({ y: 900, c1: '#3a2418', c2: '#100806', d: .45, rim: '#ffd9a0' }), bigGada(960, 880, 1.25, -.12), FX.embers({ x: 960, y: 900, n: 40, r: 220, rise: 360, spawn: 3, color: '#ffcf7a', d: .66 }), lab('ताक़त', 960, 190, .6, 76, { box: false, glow: 28 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [3.4, 960, 600, 1.3, 'io']], shake: 2 } },
    /* 11 knowledge: the gada fades, a manuscript glows */
    { line: 'उनके ज्ञान की तारीफ़ से क्यों होती है?', tone: 'dusk', mood: 'reveal', energy: .6, tr: 'cut', cues: [{ at: 1.0, snd: 'chime', v: .8 }],
      layers: () => [...leaves({ speed: 0, hl: 1, hlAt: 1.0, fade: [.8, 1.6], lines: ['जय हनुमान ज्ञान गुन सागर', 'ज्ञानिनामग्रगण्यम्', 'वेदवेदाङ्गतत्त्वज्ञः', 'बुद्धिमतां वरिष्ठम्'] }), bigGada(960, 880, 1.25, -.12, [.2, 1.0]), lab('ज्ञान', 960, 190, 1.2, 76, { box: false, glow: 28 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.15, 'io'], [3.2, 960, 540, 1.0, 'io']] } },
    /* 12 forest: Hanuman waits, Ram and Lakshman far away */
    { line: 'इसका जवाब श्रीराम से उनकी', tone: 'amber', mood: 'calm', energy: .4, tr: 'fade', cues: [{ at: .2, snd: 'bell', n: 12, v: .6 }],
      layers: () => forest(),
      cast: [{ c: CAST.hanuman, x: 770, y: 1010, s: .8, pose: 'hipL', d: .62 },
        { c: CAST.ramR, x: [[0, 1160], [3, 1040]], y: [[0, 810], [3, 850]], s: [[0, .2], [3, .26]], pose: 'walk', walk: 1, walkSpeed: 3, d: .5 }, { c: CAST.lakshmanR, x: [[0, 1230], [3, 1110]], y: [[0, 812], [3, 852]], s: [[0, .2], [3, .26]], pose: 'walk', walk: 1, walkSpeed: 3, d: .5 }],
      cam: { keys: K([900, 640, 1.0], [980, 640, 1.12], 3) } },
    /* 13 first meeting: they come closer */
    { line: 'पहली मुलाक़ात में मिलता है।', tone: 'amber', mood: 'hope', energy: .45, tr: 'cut',
      layers: () => forest(),
      cast: [{ c: CAST.hanuman, x: 760, y: 1010, s: .8, pose: 'hipL', acts: [[1, 'explain', .8]], d: .62, props: {} },
        { c: CAST.ramR, x: [[0, 1040], [2.6, 960]], y: [[0, 850], [2.6, 900]], s: [[0, .26], [2.6, .4]], pose: 'walk', walk: 1, walkSpeed: 3, d: .5 }, { c: CAST.lakshmanR, x: [[0, 1110], [2.6, 1060]], y: [[0, 852], [2.6, 902]], s: [[0, .26], [2.6, .4]], pose: 'walk', walk: 1, walkSpeed: 3, d: .5 }],
      cam: { keys: [[0, 980, 640, 1.05, 'io'], [2.8, 990, 640, 1.35, 'io']] } },
    /* 14 Ram and Lakshman walk the forest path */
    { line: 'जब श्रीराम और लक्ष्मण जी', tone: 'amber', mood: 'calm', energy: .45, tr: 'cut',
      layers: () => forest({ near: true }),
      cast: [{ c: CAST.ramR, x: 880, y: 1040, s: .8, pose: 'proud', walk: 1, walkSpeed: 3.2 }, { c: CAST.lakshmanR, x: 1080, y: 1044, s: .78, pose: 'stern', walk: 1, walkSpeed: 3.2, tOff: .4 }],
      cam: { keys: K([980, 640, 1.0], [980, 600, 1.2], 3) } },
    /* 15 searching for Sita */
    { line: 'माता सीता को ढूँढ रहे थे,', tone: 'amber', mood: 'despair', energy: .4, tr: 'fade',
      layers: () => forest({ near: true }),
      cast: [{ c: CAST.ramR, x: 880, y: 1040, s: .86, pose: 'worry', hdx: [[0, -1], [.9, 1], [1.8, -1], [2.6, 1], [3.2, 0]] }, { c: CAST.lakshmanR, x: 1090, y: 1044, s: .84, pose: 'stern', hdx: [[0, 1], [1, -1], [2, 1], [3, -.5]] }],
      cam: { keys: [[0, 980, 640, 1.1, 'io'], [3.4, 970, 600, 1.5, 'io']] } },
    /* 16 sanyasi with the monkey shadow */
    { line: 'तब हनुमान जी एक संन्यासी के भेष में', tone: 'dusk', mood: 'mystery', energy: .55, tr: 'dip', cues: [{ at: .4, snd: 'chime', v: .6 }],
      layers: () => [...warmSky(960, 560, .5), FX.ridge({ y: 640, amp: 150, c1: '#9a7a54', c2: '#4a3424', d: .2, seed: 12, a: .95 }), FX.ground({ y: 960, c1: '#5a3e28', c2: '#1a1008', d: .45, rim: '#ffd9a0' }), FX.fog({ y: 940, a: .22, d: .5, color: '#e0b888' }), FX.motes({ n: 24, color: '#ffe3a8', size: 2, d: .66 })],
      cast: [{ c: CAST.hanuman, x: 1120, y: 1180, s: 1.5, pose: 'hipL', sil: { color: '#1a0e08', a: .85 }, alpha: .42, d: .3, blur: 6, shadow: false, props: {} },
        { c: CAST.hanumanSanyasi, x: 900, y: 1010, s: .85, pose: 'hips', acts: [[1.6, 'proud', .8]], talk: false }],
      cam: { keys: K([980, 620, 1.0], [960, 600, 1.2], 3.4) } },
    /* 17 he walks up to them */
    { line: 'उनके पास आए।', tone: 'amber', mood: 'hope', energy: .45, tr: 'fade',
      layers: () => forest(),
      cast: [{ c: CAST.hanumanSanyasi, x: [[0, 960], [2.6, 960]], y: [[0, 850], [2.6, 1040]], s: [[0, .4], [2.6, .8]], pose: 'walk', walk: 1, walkSpeed: 4, d: .62 }],
      cam: { keys: K([960, 700, 1.0], [960, 660, 1.15], 2.6) } },
    /* 18 he speaks, hands joined */
    { line: 'और जैसे ही हनुमान जी बोले,', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'cut', cues: [{ at: .2, snd: 'chime', v: .6 }],
      layers: () => warmBokeh(.55),
      cast: [{ c: CAST.hanumanSanyasi, x: 960, y: 1020, s: 1.0, pose: 'namaste', talk: [[.3, 2.4]], props: {} }],
      cam: { keys: [[0, 960, 500, 2.2, 'io'], [3, 960, 500, 2.5, 'io']] } },
    /* 19 Ram is astonished */
    { line: 'उनकी बात सुनकर श्रीराम हैरान रह गए।', tone: 'amber', mood: 'reveal', energy: .6, tr: 'cut', cues: [{ at: 1.5, snd: 'sting', v: .5 }],
      layers: () => [...forest(), FX.bokeh({ n: 10, x0: 700, x1: 1220, y0: 120, y1: 800, a: .1, color: '#fff0c0' })],
      cast: [{ c: CAST.ramR, x: 960, y: 1030, s: 1.0, pose: 'listen', acts: [[1.4, 'shock', .5], [3.0, 'calm', .8]] }],
      cam: { keys: [[0, 960, 480, 2.3, 'io'], [3.6, 960, 470, 2.7, 'io']] } },
    /* 20 Valmiki at night */
    { line: 'वाल्मीकि रामायण के किष्किंधा कांड में', tone: 'indigo', mood: 'calm', energy: .35, tr: 'dip', cues: [{ at: .3, snd: 'bell', n: 17, v: .7 }],
      layers: () => [...nightHut(), FX.clayLamp({ x: 750, y: 1010, s: .55, d: .5 }), FX.glow(900, 820, 420, '#ffb85a', .22, .5), lab('किष्किंधा कांड', 960, 170, .5, 44)],
      cast: [{ c: CAST.valmikiSeat, x: 940, y: 1090, s: .85, pose: 'calm', props: { L: 'veda' }, glow: { r: 300, color: '#ffd98a', a: .15 } }],
      cam: { keys: K([960, 640, 1.0], [960, 600, 1.2], 3.2) } },
    /* 21 Shri Ram explains */
    { line: 'श्रीराम कहते हैं कि', tone: 'amber', mood: 'calm', energy: .4, tr: 'fade',
      layers: () => forest({ near: true }),
      cast: [{ c: CAST.ramR, x: 860, y: 1030, s: .86, pose: 'explain', talk: [[.2, 2]] }, { c: CAST.lakshmanR, x: 1090, y: 1034, s: .84, pose: 'listen' }],
      cam: { keys: K([980, 640, 1.0], [960, 600, 1.2], 2.6) } },
    /* 22 the three Vedas */
    { line: 'जिसने ऋग्वेद, यजुर्वेद और सामवेद न पढ़ा हो,', tone: 'dusk', mood: 'wonder', energy: .6, tr: 'wipe', cues: [{ at: .3, snd: 'chime', v: .7 }, { at: 1.0, snd: 'chime', v: .7 }, { at: 1.75, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 560, r: 900, a: .45, color: '#ffcf8a' } }), FX.bokeh({ n: 10, a: .07, d: .7 }), threeVedas, FX.motes({ n: 30, color: '#ffe3a8', size: 2.2, d: .66 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [4.4, 960, 540, 1.1, 'io']] } },
    /* 23 pure speech */
    { line: 'वह इतनी साफ़ और सही भाषा में', tone: 'dusk', mood: 'wonder', energy: .55, tr: 'fade',
      layers: () => [...warmBokeh(.55), FX.nameRise({ x: 960, y: 560, text: 'ज्ञान', t0: .6, n: 5, size: 52, rise: 380, life: 3, spread: 120 })],
      cast: [{ c: CAST.hanumanSanyasi, x: 960, y: 1030, s: .95, pose: 'explain', talk: [[.2, 2.6]], props: { L: 'kamandalu' } }],
      cam: { keys: [[0, 960, 600, 1.4, 'io'], [3, 960, 560, 1.75, 'io']] } },
    /* 24 nobody could speak so */
    { line: 'बोल ही नहीं सकता।', tone: 'amber', mood: 'reveal', energy: .55, tr: 'cut',
      layers: () => forest({ near: true }),
      cast: [{ c: CAST.lakshmanR, x: 760, y: 1010, s: .66, pose: 'shock', d: .55 }, { c: CAST.ramR, x: 1000, y: 1040, s: .85, pose: 'listen', acts: [[.8, 'smirk', .8]] }, { c: CAST.hanumanSanyasi, x: 1180, y: 1020, s: .7, pose: 'namaste', d: .6, props: {} }],
      cam: { keys: [[0, 980, 640, 1.0, 'io'], [2.2, 960, 560, 1.3, 'io']] } },
    /* 25 the reveal: the sanyasi is Hanuman */
    { line: 'हनुमान जी ने बिना एक भी ग़लती किए', tone: 'amber', mood: 'power', energy: .7, tr: 'whip', cues: [{ at: 1.1, snd: 'chime', v: .9 }, { at: 1.1, snd: 'riser', dur: 1, v: .5 }],
      layers: () => [...forest(), Object.assign(FX.glow(960, 600, 560, '#fff0c0', .8, .7), { fade: [1.0, 1.9] }), FX.rays({ x: 960, y: 520, spread: 2.4, n: 9, a: .2, len: 1400, d: .32, color: '#fff2c4', fade: [1.1, 2] })],
      cast: [{ c: CAST.hanumanSanyasi, x: 960, y: 1030, s: .9, pose: 'hips', alpha: [[0, 1], [1.0, 1], [1.9, 0]], d: .62 }, { c: CAST.hanuman, x: 960, y: 1030, s: .9, pose: 'hipL', alpha: [[0, 0], [1.0, 0], [1.9, 1]], d: .62, glow: { r: 360, color: '#ffe3a0', a: [[0, 0], [1.4, .3]] } }],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [3.4, 960, 580, 1.3, 'io']] } },
    /* 26 a good thing said */
    { line: 'इतनी अच्छी बात कही थी।', tone: 'amber', mood: 'hope', energy: .6, tr: 'cut',
      layers: () => [...forest(), FX.petals({ n: 18, colors: ['#f0cf7a', '#fff0e0'], d: .66 })],
      cast: [{ c: CAST.hanuman, x: 790, y: 1030, s: .82, pose: 'hipL', acts: [[.4, 'namaste', .8]], props: {}, talk: [[.2, 1.6]] }, { c: CAST.ramR, x: 1120, y: 1034, s: .82, pose: 'listen', acts: [[1.2, 'bless', .8]] }],
      cam: { keys: K([960, 640, 1.0], [960, 600, 1.2], 2.6) } },
    /* 27 strength not yet shown */
    { line: 'यानी अपनी अद्भुत ताक़त दिखाने से पहले ही', tone: 'dusk', mood: 'power', energy: .75, tr: 'glow', cues: [{ at: .3, snd: 'boom', v: .8 }],
      layers: () => [...peakScene({ ga: .7 }), FX.rays({ x: 960, y: 360, spread: 2, n: 9, a: .18, len: 1500, d: .32, color: '#ffd9a0' }), FX.embers({ x: 960, y: 770, n: 50, r: 200, rise: 420, spawn: 2.5, color: '#ffcf7a', d: .66 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 770, s: .62, pose: 'hipL', acts: [[1.4, 'proud', .8]], glow: { r: 380, color: '#ffc880', a: .3 } }],
      cam: { keys: [[0, 960, 540, 1.7, 'io'], [3.6, 960, 600, 1.05, 'io']] } },
    /* 28 knowledge wins */
    { line: 'हनुमान जी ने अपने ज्ञान से', tone: 'divine', mood: 'divine', energy: .8, tr: 'cut', cues: [{ at: .4, snd: 'bell', n: 20, v: .8 }],
      layers: () => [FX.sky('divine', { stars: 30, glow: { x: 960, y: 480, r: 900, a: .55, color: '#ffe6a0' } }), FX.mandala({ x: 960, y: 500, r: 340, d: .3, a: .6, speed: .14, color: '#ffe9a8' }), FX.glow(960, 480, 520, '#ffe6b0', .4, .4), FX.motes({ n: 40, color: '#fff0c0', size: 2.4, d: .66 })],
      cast: [{ c: CAST.hanuman, x: 960, y: 1020, s: .9, pose: 'chest', props: {}, glow: { r: 420, color: '#ffe3a0', a: .3 }, talk: [[.3, 2]] }],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [3, 960, 560, 1.4, 'io']] } },
    /* 29 he won Shri Ram's heart */
    { line: 'श्रीराम का दिल जीत लिया था।', tone: 'divine', mood: 'triumph', energy: .9, tr: 'glow', cues: [{ at: .5, snd: 'chime', v: .9 }, { at: 1.5, snd: 'bell', n: 22, v: .8 }],
      layers: () => [FX.sky('divine', { stars: 30, glow: { x: 960, y: 520, r: 900, a: .6, color: '#ffe6a0' } }), FX.mandala({ x: 960, y: 520, r: 380, d: .3, a: .6, speed: .12, color: '#ffe9a8' }), FX.rays({ x: 960, y: -100, spread: .9, n: 8, a: .18, d: .3 }), FX.clouds({ y: 1010, d: .5, n: 9, col: ['#e0c9a0', '#6a5238'], a: .9, speed: 8 }), FX.petals({ n: 40, d: .66 }), FX.motes({ n: 50, color: '#fff0c0', size: 2.4, d: .66 })],
      cast: [{ c: CAST.hanuman, x: 790, y: 1030, s: .82, pose: 'bow', acts: [[1.6, 'namaste', .8]], props: {}, glow: { r: 320, color: '#ffe3a0', a: .25 } }, { c: CAST.ramR, x: 1120, y: 1034, s: .82, pose: 'bless', glow: { r: 380, color: '#cfe0ff', a: .22 } }],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [4.2, 960, 580, 1.3, 'io']] } },
  ],
};
/* captions sit under the subject; a gentle roll on shots that don't set one */
VCFG.shots.forEach((sh, i) => { sh.capY = 965; if (!sh.cam.roll) { const d = (i % 2 ? -1 : 1); sh.cam.roll = [[0, -.6 * d], [4, .6 * d]]; } });
VIDEO3(VCFG);
