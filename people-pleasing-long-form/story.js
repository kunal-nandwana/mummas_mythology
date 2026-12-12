/* "ना कहना सीखिए" (People Pleasing). Long-form 16:9 on engine3 + the Everyday India pack (Dec 2026).
   Arc: tired and kind (hook) -> why we say yes -> the glass of water parable -> the bitter truth -> the Zen stone -> three rules -> peace.
   Tone map: calm -> scheme/dread -> despair (empty glass) -> wonder (Zen) -> hope -> triumph. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const GOLDC = '#f0cf7a';

/* ---------- backgrounds (each returns an array of layers) ---------- */
const homeNight = (o = {}) => [FX.homeRoom(o), FX.homeExtras(o), FX.dust({ n: 22, color: '#ffd9a0', size: 5, d: .8 }), FX.fgPlants({ col: '#050a08' })];
const homeDay = (o = {}) => [FX.homeRoom(Object.assign({ wall0: '#8a6a50', wall1: '#d6b88c', lamp: [[0, .12]], win: { sky: ['#8ac4ec', '#cfe8f6', '#f6f2de'], moon: false, frame: '#5a4030' }, clock: [4, 10] }, o)), FX.homeExtras(o), FX.dust({ n: 24, color: '#fff2c8', size: 5, d: .8 }), FX.fgPlants({ col: '#2a4a24' })];
const streetDusk = (o = {}) => [FX.sky('rose', { stars: 0, glow: { x: 1200, y: 560, r: 900, a: .35, color: '#ffb070' } }), FX.clouds({ y: 220, d: .08, n: 7, col: ['#d8a8b0', '#6a4a62'], a: .6, speed: 5 }), FX.street(Object.assign({ y: 900 }, o)), FX.motes({ n: 36, color: '#ffd9a0', size: 2.4, d: .66 }), Object.assign(FX.bokeh({ n: 8, a: .18, d: .95, x0: -100, x1: 2000, y0: 700, y1: 1100, color: '#ffb868', seed: 3 }), { blur: 9 })];
const officeDay = (o = {}) => [FX.office(Object.assign({}, o)), FX.officeExtras({ desks: o.late ? [1] : [0, 2] }), FX.dust({ n: 22, color: '#fffbe8', size: 5, d: .8 }), FX.fgPlants({ col: o.late ? '#08100c' : '#1c3a22', side: 'l' })];
const dawnPath = (o = {}) => [FX.sky('dawn', { stars: 0, glow: { x: o.sunX ?? 1330, y: 470, r: 1000, a: .6, color: '#fff0c0' } }), FX.sun(o.sunX ?? 1330, 470, 78, .03, { color: '#fff4cf' }), FX.clouds({ y: 250, d: .08, n: 7, col: ['#f2ead2', '#a8a898'], a: .6, speed: 5 }),
  FX.ridge({ y: 760, amp: 150, c1: '#7a8a82', c2: '#4a5a58', d: .15, seed: 6, a: .9 }), FX.ridge({ y: 840, amp: 120, c1: '#4a5a4a', c2: '#2a3a2e', d: .26, seed: 9 }),
  FX.tree({ x: 220, y: 900, s: 1.3, color: '#1c2a1e', d: .36, seed: 3 }), FX.tree({ x: 1750, y: 900, s: 1.1, color: '#1c2a1e', d: .36, seed: 5, flip: true }),
  FX.path({ y0: 800, y1: 1250, wTop: 260, wBot: 2000, cx: 960, c0: '#b8a888', c1: '#6a5a44', d: .45 }), FX.fog({ y: 820, a: .2, d: .5, color: '#fff0d0' }), FX.motes({ n: 40, color: '#fff2c8', size: 2.4, d: .66 }), FX.petals({ n: 14, d: .7, vx: 60, vy: 24 }), FX.butterflies({ x0: 300, x1: 1700, y0: 520, y1: 800, n: 3 }), FX.grass({ y: 1100, col: '#2a4a2a', h: 130 })];
const drySet = (o = {}) => [FX.sky('amber', { stars: 0, glow: { x: 960, y: 260, r: 1100, a: .55, color: '#fff0b8' } }), FX.sun(960, 250, 110, .03, { color: '#fff6d8' }), FX.ridge({ y: 780, amp: 130, c1: '#b8946a', c2: '#7a5a3e', d: .18, seed: 4 }),
  FX.cracks({ y: 820, c1: '#a8845a', c2: '#4a3220', d: .42 }), FX.dust({ n: 40, color: '#f6e0b0', size: 6, d: .9, wind: 40 }), FX.fog({ y: 860, a: .16, d: .5, color: '#f6d8a0' })];
const zenSet = (o = {}) => [FX.sky('dawn', { stars: 0, glow: { x: 1400, y: 420, r: 1000, a: .5, color: '#fff0c8' } }), FX.sun(1400, 400, 70, .03, { color: '#fff4d8' }),
  FX.peak({ x: 420, y: 250, w: 640, h: 760, color: '#6a7a7c', d: .08 }), FX.peak({ x: 1500, y: 340, w: 760, h: 700, color: '#58686a', d: .12 }), FX.fog({ y: 600, a: .45, d: .14, color: '#e8e4d0', h: 220 }),
  FX.hall2({ x: 1180, y: 760, s: .9, d: .22 }), FX.bamboo({ x0: -200, x1: 700, y: 830, n: 12, d: .3, seed: 3 }), FX.bamboo({ x0: 1600, x1: 2200, y: 830, n: 8, d: .3, seed: 5 }), FX.fog({ y: 800, a: .22, d: .34, color: '#f4efdc' }),
  FX.sandGarden({ y: 800, stones: o.stones || [{ x: 1500, r: 60 }, { x: 330, r: 80 }], d: .42 }), FX.birds({ y: 200, n: 4, color: '#3a4a50', d: .1 }), FX.petals({ n: 10, d: .7, vx: 40, vy: 30, colors: ['#f6e8c0', '#e8d098'], seed: 4 }), FX.shaft({ x: 700, w0: 40, w1: 260, a: .16, skew: 200, d: .4 }), FX.grass({ y: 1100, col: '#3a5a3a', h: 120, seed: 9 }), FX.fgPlants({ col: '#16301c', side: 'r' })];
const lakeDawn = (o = {}) => [FX.sky('sunrise', { stars: 0, glow: { x: 960, y: 520, r: 1100, a: .7, color: '#ffe6a0' } }), FX.sun(960, 500, 96, .03, { color: '#fff6d8' }), FX.clouds({ y: 260, d: .08, n: 8, col: ['#ffe6c8', '#c89aa0'], a: .65, speed: 5 }),
  FX.ridge({ y: 700, amp: 110, c1: '#7a6a8a', c2: '#4a4060', d: .14, seed: 7 }), FX.water({ y: 760, c0: '#f0b090', c1: '#7a5a8a', sunX: 960, d: .3 }), FX.lotus({ x: o.lx ?? 1500, y: 900, s: .5, d: .5 }), FX.birds({ y: 260, n: 5, color: '#4a3a5a', d: .1 }), FX.motes({ n: 46, color: '#fff2c8', size: 2.6, d: .66 }), FX.petals({ n: 18, d: .7, vx: 50, vy: 22 }), FX.grass({ y: 1100, col: '#4a3a5a', col2: '#9a7aa0', h: 160, n: 40, seed: 3 })];
const mindSpace = (o = {}) => [FX.sky('indigo', { stars: 150, glow: { x: o.gx ?? 960, y: o.gy ?? 520, r: 900, a: .35, color: o.gc || '#8a9aff' } }), FX.mandala({ x: o.gx ?? 960, y: o.gy ?? 520, r: 560, d: .2, a: .26, speed: .05, color: '#c8d0ff' }), FX.fog({ y: 940, a: .22, d: .5, color: '#6a7aa8' }), FX.motes({ n: 50, color: '#cfd8ff', size: 2.4, d: .66 })];
const gnd = (y, c1, c2) => FX.ground({ y, c1, c2, d: .45 });

const crowd = (seed = 1) => Array.from({ length: 5 }, (_, i) => { const dir = (i + seed) % 2 ? 1 : -1; return { c: [CAST.vilT1, CAST.womanT, CAST.vilT3, CAST.dost, CAST.didi][i % 5], x: [[0, dir > 0 ? -300 - i * 260 : 2200 + i * 260], [16, dir > 0 ? 2500 : -600]], y: 905 + (i % 2) * 8, s: .4, d: .4, flip: dir < 0, walk: 1, walkSpeed: 4.6 + i * .5, pose: 'idle', sil: { color: '#1a1424', a: .74 }, blur: 2.2, shadow: false, outline: 0 }; });
const BUB = (text, x, y, at, extra) => Object.assign({ text, x, y, at }, extra || {});

const STORY = {
  title: 'ना कहना सीखिए — पीपल प्लीज़िंग', ending: 3.4, fadeIn: 1.2, capCurrent: true, outline: 4.5, handheld: 1,
  music: { root: 'D', bpm: 52, seed: 11, level: 1 },
  shots: [
    /* ───────── 1. HOOK: tired and kind ───────── */
    { line: 'क्या आपके साथ भी ऐसा होता है कि आप पहले से ही बहुत थके हुए हैं,', tone: 'indigo', mood: 'calm', energy: .22, tr: 'cut',
      cues: [{ at: .2, snd: 'bell', n: 7, v: .6 }],
      layers: () => [...homeNight({ lamp: [[0, .55], [5, .22]] }), FX.battery({ x: 1480, y: 330, s: 1.2, level: [[0, .5], [5, .06]], label: 'ऊर्जा' })],
      cast: [{ c: CAST.aman, x: 760, y: 985, s: 1.04, pose: 'weary', acts: [[2.2, 'grief', 1.4]] }],
      cam: { keys: [[0, 980, 560, 1, 'io'], [5.2, 900, 540, 1.14, 'io']] } },

    { line: 'आपके पास अपना ज़रूरी काम है, या आपका मन बिल्कुल नहीं है...', tone: 'indigo', mood: 'calm', energy: .3, tr: 'fade',
      layers: () => [...homeNight({ lamp: [[0, .3]] }), FX.burden({ x: 1500, y: 900, sway: 2.4, items: [{ text: 'रिपोर्ट', at: .6, w: 230, color: '#4a5a7a' }, { text: 'बिल भरना', at: 1.7, w: 200, color: '#7a5a3a' }, { text: 'पैकिंग', at: 2.8, w: 180, color: '#4a6a5a' }, { text: 'अपना काम', at: 3.9, w: 210, color: '#8a4a4a' }] })],
      cast: [{ c: CAST.aman, x: 800, y: 985, s: 1.04, pose: 'think', acts: [[3, 'weary', 1.4]], talk: false }],
      cam: { keys: [[0, 1100, 560, 1, 'io'], [6, 1220, 540, 1.1, 'io']] } },

    { line: 'फिर भी जब कोई आपसे मदद मांगता है,', tone: 'indigo', mood: 'scheme', energy: .38, tr: 'fade',
      cues: [{ at: .5, snd: 'chime', v: .6 }, { at: 1.4, snd: 'chime', v: .6 }, { at: 2.2, snd: 'chime', v: .6 }],
      layers: () => [...homeNight({ lamp: [[0, .35]] }), FX.bubbles({ items: [BUB('भाई, एक छोटा-सा काम था...', 1330, 330, .5, { buzz: 1, side: -1 }), BUB('कल तक हो जाएगा न?', 1480, 480, 1.4, { buzz: 1, side: -1 }), BUB('बस तुम ही कर सकते हो', 1370, 630, 2.3, { buzz: 1, side: -1 })] })],
      cast: [{ c: CAST.aman, x: 860, y: 985, s: 1.04, pose: 'hold', props: { R: 'phone' }, acts: [[.4, 'listen', .6]] }],
      cam: { keys: [[0, 1000, 560, 1, 'io'], [3.4, 1150, 520, 1.16, 'io']] } },

    { line: 'तो आपके मुंह से अपने आप निकल जाता है—"हाँ, ठीक है, मैं कर दूंगा"?', tone: 'indigo', mood: 'scheme', energy: .5, tr: 'zoom', bloom: .3,
      cues: [{ at: 1.6, snd: 'hit', v: .7 }],
      layers: () => [...homeNight({ lamp: [[0, .5]] }), FX.bigWord({ text: 'हाँ', x: 1380, y: 520, size: 300, at: 1.6, color: '#8ae0a0', rot: -.08, spin: .5 }), FX.bubbles({ items: [BUB('हाँ, ठीक है, मैं कर दूंगा', 1060, 250, .5, { kind: 'speech', side: -1, size: 40 })] })],
      cast: [{ c: CAST.aman, x: 760, y: 1080, s: 1.4, pose: 'calm', talk: [[.6, 4]], acts: [[2.4, 'smirk', 1]] }],
      cam: { keys: [[0, 790, 560, 1.28, 'out'], [1.5, 790, 560, 1.3, 'io'], [1.85, 800, 540, 1.46, 'spring'], [4.6, 800, 540, 1.5, 'io']] } },

    { line: 'और फिर थोड़ी देर बाद आप अकेले बैठकर खुद पर गुस्सा करते हैं कि मैंने हाँ क्यों कहा?', tone: 'night', mood: 'despair', energy: .4, tr: 'dip',
      cues: [{ at: .3, snd: 'riser', dur: 3, v: .5 }, { at: 4.8, snd: 'hit', v: .5 }],
      layers: () => [...homeNight({ lamp: [[0, .35], [3, .06]], clock: [12, 10], wall0: '#0a0e18', wall1: '#1a2030' }), FX.anger({ x: 900, y: 600, r: 120, level: [[0, 0], [1, .15], [6, .95]], d: .7 }), FX.bubbles({ items: [BUB('मैंने हाँ क्यों कहा?', 1220, 300, 1.4, { kind: 'thought', side: -1, size: 42 })] })],
      cast: [{ c: CAST.aman, x: 780, y: 990, s: 1.1, pose: 'grief', acts: [[3.5, 'stagger', 1.5]], flip: false }],
      cam: { keys: [[0, 1000, 540, 1, 'io'], [7, 860, 560, 1.2, 'io']] } },

    /* ───────── 2. the promise of the video ───────── */
    { line: 'अगर ऐसा आपके साथ होता है, तो आज का यह वीडियो आपके लिए है।', tone: 'dawn', mood: 'hope', energy: .4, tr: 'glow',
      cues: [{ at: .2, snd: 'chime', v: .7 }],
      layers: () => [...homeDay({}), FX.shaft({ x: 560, w0: 40, w1: 280, a: .26, skew: 260, d: .4 }), FX.bokeh({ n: 10, a: .12, d: .75 })],
      cast: [{ c: CAST.aman, x: 960, y: 1000, s: 1.08, pose: 'chest', acts: [[.6, 'calm', 1]], glow: { r: 520, color: '#ffe3a0', a: .22 } }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [4, 960, 540, 1.14, 'io']] } },

    { crowd: 1, line: 'क्योंकि आज हम उस एक आदत के बारे में बात करेंगे, जो बाहर से तो आपको बहुत "अच्छा इंसान" दिखाती है,', tone: 'rose', mood: 'wonder', energy: .42, tr: 'wipe',
      layers: () => [...streetDusk({}), FX.label({ text: 'अच्छा इंसान', x: 1180, y: 330, size: 64, at: 1.4, color: '#ffe9a8', world: true, glow: 30 })],
      cast: [{ c: CAST.dost, x: 1500, y: 960, s: .9, flip: true, pose: 'bless', talk: [[.2, 3]] }, { c: CAST.aunty, x: 1780, y: 955, s: .86, flip: true, pose: 'namaste', d: .58 },
        { c: CAST.aman, x: [[0, 140], [6.8, 1100]], y: 990, s: 1.04, walk: 1, walkSpeed: 5.2, pose: 'calm', glow: { r: 460, color: '#ffe9a8', a: .26 } }],
      cam: { keys: [[0, 700, 560, 1, 'io'], [6.8, 1150, 540, 1.12, 'io']] } },

    { line: 'लेकिन अंदर ही अंदर आपकी शांति, आपका समय और आपकी खुशी चुपचाप खत्म कर रही है।', tone: 'indigo', mood: 'dread', energy: .5, tr: 'dip',
      cues: [{ at: .3, snd: 'riser', dur: 4, v: .6 }],
      layers: () => [...mindSpace({ gc: '#6a7aff' }), L(.64, (g, t) => {
        [['शांति', .9, 1.2, '#8ad0f0'], ['समय', 2.3, 2.6, '#f0cf7a'], ['खुशी', 3.8, 4, '#ff9ab0']].forEach(([w, a, b, col], i) => { const u = t - a; if (u < 0) return; const x = 1060 + u * 60 + i * 40, y = 640 - u * 60 - i * 30, al = Math.max(0, 1 - u / 3.2); g.save(); g.globalAlpha = al; const rg = g.createRadialGradient(x, y, 4, x, y, 60); rg.addColorStop(0, rgba(col, .9)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(x - 70, y - 70, 140, 140); TXT(g, w, x + 20, y - 80, 50, col, { glow: 14 }); g.restore(); }); })],
      cast: [{ c: CAST.aman, x: 960, y: 1000, s: 1.1, pose: 'weary', acts: [[3, 'grief', 1.4]], alpha: [[0, 1], [6, .72]] }],
      cam: { keys: [[0, 960, 560, 1, 'io'], [6.6, 960, 520, 1.18, 'io']] } },

    /* ───────── 3. who is the most tired? ───────── */
    { crowd: 1, line: 'कभी आपने सोचा है कि दुनिया में सबसे ज़्यादा दुखी और थके हुए कौन लोग रहते हैं?', tone: 'rose', mood: 'wonder', energy: .4, tr: 'fade',
      layers: () => [...streetDusk({ lamps: [200, 900, 1600] }), FX.bigWord({ text: '?', x: 1560, y: 520, size: 420, at: 1.2, color: 'rgba(255,233,168,.55)', world: true, glow: 40 })],
      cast: [{ c: CAST.dost, x: [[0, 2100], [8, -300]], y: 950, s: .8, d: .5, flip: true, walk: 1, walkSpeed: 4.4, pose: 'weary' }, { c: CAST.didi, x: [[0, -300], [8, 2100]], y: 960, s: .84, d: .5, walk: 1, walkSpeed: 4.8, pose: 'weary' },
        { c: CAST.boss, x: [[0, 2300], [8, -100]], y: 965, s: .88, d: .52, flip: true, walk: 1, walkSpeed: 3.8, pose: 'weary' }, { c: CAST.aunty, x: [[0, -500], [8, 1900]], y: 975, s: .84, d: .52, walk: 1, walkSpeed: 4.2, pose: 'weary' },
        { c: CAST.aman, x: 960, y: 1010, s: 1.1, pose: 'weary', acts: [[3, 'grief', 1.4]] }],
      cam: { keys: [[0, 960, 560, 1, 'io'], [8, 960, 540, 1.1, 'io']] } },

    { crowd: 1, line: 'बुरे लोग नहीं—बल्कि वो अच्छे लोग, जो हर किसी को खुश रखने की कोशिश करते हैं।', tone: 'rose', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...streetDusk({ lamps: [400, 1200, 1900] }), FX.hearts({ x: 960, y: 520, n: 12, t0: 1.2, spread: 300, rise: 120 })],
      cast: [{ c: CAST.dost, x: 560, y: 975, s: 1.0, pose: 'plead', pop: 0.2 }, { c: CAST.didi, x: 270, y: 975, s: .96, pose: 'plead', pop: 0.9 }, { c: CAST.boss, x: 1370, y: 985, s: 1.0, flip: true, pose: 'point', pop: 1.6 }, { c: CAST.aunty, x: 1640, y: 985, s: .98, flip: true, pose: 'plead', pop: 2.3 },
        { c: CAST.aman, x: 960, y: 1010, s: 1.08, pose: 'calm', talk: [[1, 5]], glow: { r: 460, color: '#ffe9a8', a: .26 } }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [6.2, 960, 560, 1.12, 'io']] } },

    { line: 'मनोविज्ञान की भाषा में इस आदत को \'पीपल प्लीज़िंग\' (People Pleasing) कहते हैं।', tone: 'indigo', mood: 'reveal', energy: .55, tr: 'flash',
      cues: [{ at: .2, snd: 'gong', v: .8 }],
      layers: () => [...mindSpace({ gc: '#ffd890' }), FX.bigWord({ text: 'पीपल प्लीज़िंग', x: 960, y: 330, size: 150, at: .3, color: GOLDC }), FX.bigWord({ text: 'People Pleasing', x: 960, y: 450, size: 76, at: 1.1, color: '#e8ecff', s0: 1.15 }), FX.hearts({ x: 960, y: 900, n: 14, t0: 1.6, spread: 700, rise: 150 })],
      cast: [{ c: CAST.dost, x: 300, y: 1020, s: .95, pose: 'plead', sil: { color: '#05070d', a: .85 }, d: .4, blur: 2 }, { c: CAST.boss, x: 1640, y: 1020, s: .98, flip: true, pose: 'point', sil: { color: '#05070d', a: .85 }, d: .4, blur: 2 }, { c: CAST.aman, x: 960, y: 1060, s: .92, pose: 'namaste', glow: { r: 380, color: '#ffe9a8', a: .25 } }],
      cam: { keys: [[0, 960, 540, 1.1, 'out'], [6, 960, 540, 1, 'io']] } },

    /* ───────── 4. where it starts ───────── */
    { line: 'बचपन से ही हमें सिखाया जाता है कि अच्छा इंसान वही है जो कभी किसी को मना न करे,', tone: 'dawn', mood: 'calm', energy: .3, tr: 'wipe',
      layers: () => [...homeDay({}), FX.bubbles({ items: [BUB('बेटा, किसी को मना नहीं करते', 1100, 250, 1, { kind: 'speech', side: 1, size: 40 })] })],
      cast: [{ c: CAST.bachcha, x: 640, y: 1010, s: .8, pose: 'listen', acts: [[2, 'namaste', .8]] }, { c: CAST.aunty, x: 1250, y: 990, s: 1.02, flip: true, pose: 'point', talk: [[.6, 5]], acts: [[3.5, 'bless', 1]] }],
      cam: { keys: [[0, 960, 600, 1, 'io'], [6, 920, 580, 1.15, 'io']] } },

    { line: 'जो हमेशा सबकी बात माने और किसी का दिल न दुखाए।', tone: 'dawn', mood: 'calm', energy: .3, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1500 }), FX.hearts({ x: 960, y: 700, n: 10, t0: .8, spread: 500, rise: 140 })],
      cast: [{ c: CAST.chacha, x: 1380, y: 960, s: .94, flip: true, pose: 'bless', talk: true }, { c: CAST.vilT3, x: 520, y: 960, s: .62, pose: 'plead' }, { c: CAST.bachcha, x: 900, y: 985, s: .78, pose: 'bless', acts: [[2, 'namaste', .8]] }],
      cam: { keys: [[0, 900, 600, 1, 'io'], [4.4, 1000, 580, 1.1, 'io']] } },

    { line: 'धीरे-धीरे यह बात हमारे दिमाग में इतनी गहरी बैठ जाती है कि हमें \'ना\' (No) कहने से डर लगने लगता है।', tone: 'indigo', mood: 'dread', energy: .55, tr: 'dip',
      cues: [{ at: 3, snd: 'riser', dur: 3, v: .6 }],
      layers: () => [...mindSpace({ gc: '#ff5a48', gy: 400 }), FX.bigWord({ text: 'ना', x: 960, y: 560, size: 560, at: 2.6, color: 'rgba(255,90,72,.42)', world: true, d: .3, s0: 1.2, glow: 60 }), FX.bigWord({ text: 'No', x: 1380, y: 300, size: 110, at: 4, color: 'rgba(255,150,130,.5)', world: true, d: .3 })],
      cast: [{ c: CAST.bachcha, x: 960, y: 1010, s: [[0, .7], [3, .78], [5.2, 1.0]], swap: [{ t: 3, c: CAST.aman, dur: 1.8 }], pose: 'idle', acts: [[5.4, 'cower', 1.2]] }],
      cam: { keys: [[0, 960, 600, 1.05, 'io'], [8.2, 960, 520, 1.0, 'io']] } },

    { line: 'हमें लगता है कि अगर मैंने मना कर दिया, तो सामने वाला नाराज़ हो जाएगा, या मुझे स्वार्थी समझेगा।', tone: 'storm', mood: 'dread', energy: .6, tr: 'fade',
      cues: [{ at: 1.2, snd: 'hit', v: .5 }, { at: 3.6, snd: 'hit', v: .5 }],
      layers: () => [...mindSpace({ gc: '#ff4a3a', gy: 460 }), FX.label({ text: 'नाराज़', x: 440, y: 230, size: 64, at: 1, color: '#ff8a7a', world: true, glow: 26 }), FX.label({ text: 'स्वार्थी', x: 1480, y: 230, size: 64, at: 3.4, color: '#ff8a7a', world: true, glow: 26 })],
      cast: [{ c: CAST.dost, x: 440, y: 990, s: .94, pose: 'rage', sil: { color: '#3a0a10', a: .78 }, d: .5, pop: 0.7 }, { c: CAST.aunty, x: 1480, y: 990, s: .94, flip: true, pose: 'point', sil: { color: '#3a0a10', a: .78 }, d: .5, pop: 3.1 },
        { c: CAST.aman, x: 960, y: 1020, s: 1.1, pose: 'cower', acts: [[2.5, 'plead', 1], [5, 'cower', 1]] }],
      cam: { keys: [[0, 960, 560, 1, 'io'], [8, 960, 540, 1.1, 'io']], shake: 1.2 } },

    /* ───────── 5. who are you saying no to? ───────── */
    { line: 'लेकिन ज़रा एक पल रुककर सोचिए।', tone: 'cosmos', mood: 'wonder', energy: .3, tr: 'dip',
      cues: [{ at: .2, snd: 'bell', n: 5, v: .6 }],
      layers: () => [...mindSpace({ gc: '#cfd8ff', gy: 560 }), FX.pulse({ x: 960, y: 360, r: 260, color: '#cfd8ff', d: .64 }), FX.bokeh({ n: 8, a: .1, color: '#cfd8ff' })],
      cast: [{ c: CAST.aman, x: 960, y: 1020, s: 1.1, pose: 'think', glow: { r: 480, color: '#cfd8ff', a: .2 } }],
      cam: { keys: [[0, 960, 600, 1, 'io'], [3.6, 960, 500, 1.2, 'io']] } },

    { crowd: 1, line: 'जब आप हर किसी को \'हाँ\' कहते हैं, तो असल में आप किसको \'ना\' कह रहे होते हैं?', tone: 'rose', mood: 'scheme', energy: .45, tr: 'fade',
      cues: [{ at: 5.6, snd: 'sting', v: .6 }],
      layers: () => [...streetDusk({ lamps: [300, 1100, 1800] }), FX.bubbles({ items: [BUB('हाँ!', 520, 330, .8, { kind: 'speech', col: '#d8f4dc', side: 1 }), BUB('हाँ!', 320, 500, 1.6, { kind: 'speech', col: '#d8f4dc', side: 1 }), BUB('हाँ!', 1400, 330, 2.4, { kind: 'speech', col: '#d8f4dc', side: -1 }), BUB('हाँ!', 1620, 500, 3.2, { kind: 'speech', col: '#d8f4dc', side: -1 })] }), FX.bigWord({ text: '?', x: 960, y: 340, size: 300, at: 5.2, color: '#ff8a7a' })],
      cast: [{ c: CAST.dost, x: 560, y: 985, s: .98, pose: 'listen' }, { c: CAST.didi, x: 290, y: 985, s: .94, pose: 'listen' }, { c: CAST.boss, x: 1370, y: 990, s: 1.0, flip: true, pose: 'crossed' }, { c: CAST.aunty, x: 1640, y: 990, s: .96, flip: true, pose: 'listen' },
        { c: CAST.aman, x: 960, y: 1015, s: 1.08, pose: 'calm', talk: [[.6, 4]], acts: [[5, 'think', 1]] }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [7.4, 960, 560, 1.1, 'io']] } },

    { line: 'आप खुद को \'ना\' कह रहे होते हैं।', tone: 'night', mood: 'power', energy: .62, tr: 'flash',
      cues: [{ at: 1.1, snd: 'hit', v: .9 }],
      layers: () => [...homeNight({ lamp: [[0, .2]], wall0: '#080b14', wall1: '#161c2a' }), FX.bigWord({ text: 'ना', x: 960, y: 640, size: 380, at: 1.1, color: '#ff5a48', rot: -.08, spin: .6, world: true })],
      cast: [{ c: CAST.aman, x: 560, y: 1000, s: 1.0, pose: 'plead', sil: { color: '#0a1020', a: .88 }, alpha: .85, d: .5 }, { c: CAST.aman, x: 1340, y: 1010, s: 1.08, flip: true, pose: 'stern', acts: [[1, 'proud', .6]] }],
      cam: { keys: [[0, 960, 580, 1.05, 'out'], [1.0, 960, 580, 1.0, 'io'], [1.2, 960, 560, 1.14, 'snap'], [3.6, 960, 560, 1.02, 'io']] } },

    { line: 'आप अपनी नींद को, अपनी सेहत को, अपने सपनों को और अपनी मानसिक शांति को \'ना\' कह रहे होते हैं।', tone: 'indigo', mood: 'despair', energy: .6, tr: 'dip',
      cues: [{ at: 1.5, snd: 'hit', v: .5 }, { at: 3.1, snd: 'hit', v: .5 }, { at: 4.7, snd: 'hit', v: .5 }, { at: 6.3, snd: 'gong', v: .8 }],
      layers: () => [...mindSpace({ gc: '#6a7aff' }), FX.wordCards({ items: [{ text: 'नींद', icon: 'moon', x: 405, y: 480, at: .6, stampAt: 1.5, color: '#9ab8ff' }, { text: 'सेहत', icon: 'heart', x: 775, y: 480, at: 2.2, stampAt: 3.1, color: '#ff8aa0' }, { text: 'सपने', icon: 'star', x: 1145, y: 480, at: 3.8, stampAt: 4.7, color: '#ffe08a' }, { text: 'मानसिक शांति', icon: 'ripple', x: 1515, y: 480, at: 5.4, stampAt: 6.3, color: '#8ae0e0', fs: 36 }] })],
      cast: [],
      cam: { keys: [[0, 960, 540, 1, 'io'], [9, 960, 540, 1.06, 'io']] } },

    /* ───────── 6. the glass of water ───────── */
    { line: 'इसे एक छोटे-से उदाहरण से समझिए।', tone: 'dawn', mood: 'wonder', energy: .35, tr: 'iris', trAt: [960, 600],
      cues: [{ at: .2, snd: 'chime', v: .7 }],
      layers: () => [...dawnPath({ sunX: 1560 }), FX.rays({ x: 1560, y: 420, angle: Math.PI * .72, spread: 1.2, n: 8, a: .12, d: .3, color: '#fff0c0' }), FX.glasses({ list: [{ x: 960, y: 930, s: 1.75, level: [[0, 1]] }], d: .62 }), FX.bokeh({ n: 12, a: .14, color: '#fff0c0' })],
      cast: [],
      cam: { keys: [[0, 960, 640, 1, 'io'], [3.2, 960, 600, 1.12, 'io']] } },

    { line: 'मान लीजिए आपके हाथ में पानी से भरा एक गिलास है।', tone: 'dawn', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1560 })],
      cast: [{ c: CAST.aman, x: 900, y: 1000, s: 1.1, pose: 'hold', props: { R: 'glassF' }, talk: [[.4, 4]], acts: [[.2, 'calm', .5], [.8, 'hold', .8]] }],
      cam: { keys: [[0, 960, 600, 1, 'io'], [4.8, 930, 640, 1.5, 'io']] } },

    { line: 'आप रास्ते में चलते जा रहे हैं, और जो भी मिलता है, आपसे थोड़ा पानी मांगता है।', tone: 'dawn', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1560 })],
      cast: [{ c: CAST.aman, x: [[0, 260], [7.4, 1000]], y: 1010, s: 1.06, walk: 1, walkSpeed: 5, pose: 'hold', props: { R: 'glassF' } },
        { c: CAST.womanT, x: 1300, y: 985, s: .92, flip: true, pose: 'plead', props: { R: 'glassE' }, pop: 1.4, d: .56 }, { c: CAST.vilT3, x: 1520, y: 985, s: .9, flip: true, pose: 'plead', props: { R: 'glassE' }, pop: 3.0, d: .56 },
        { c: CAST.elderT, x: 1720, y: 985, s: .88, flip: true, pose: 'plead', props: { R: 'glassE' }, pop: 4.6, d: .56 }, { c: CAST.dost, x: 1860, y: 985, s: .9, flip: true, pose: 'plead', props: { R: 'glassE' }, pop: 6.0, d: .56 }],
      cam: { keys: [[0, 700, 580, 1, 'io'], [7.8, 1150, 580, 1.05, 'io']] } },

    { line: 'आप सबको खुश रखने के लिए थोड़ा-थोड़ा पानी सबके गिलास में डालते जाते हैं।', tone: 'dawn', mood: 'scheme', energy: .45, tr: 'fade',
      cues: [{ at: .9, snd: 'chime', v: .5 }, { at: 2.4, snd: 'chime', v: .5 }, { at: 3.8, snd: 'chime', v: .5 }],
      layers: () => [FX.sky('dawn', { stars: 0, glow: { x: 1300, y: 400, r: 1100, a: .7, color: '#ffe8b0' } }), FX.fog({ y: 700, a: .3, d: .2, color: '#fff0d0' }), FX.ground({ y: 892, c1: '#8a7658', c2: '#2a2218', d: .45 }), FX.rays({ x: 1500, y: -100, spread: 1, n: 7, a: .12, d: .3 }), FX.bokeh({ n: 18, a: .16, color: '#ffd890', y0: 100, y1: 700 }),
        FX.glasses({ list: [{ x: 560, y: 880, s: 1.15, level: [[0, 1], [5.8, .46]], tilt: [[0, 0], [.8, 28]] }, { x: 1010, y: 880, s: .78, level: [[0, 0], [.9, 0], [2.4, .82]], tint: '#8fd4f4' }, { x: 1330, y: 880, s: .78, level: [[0, 0], [2.3, 0], [3.8, .82]] }, { x: 1650, y: 880, s: .78, level: [[0, 0], [3.7, 0], [5.2, .82]] }] }),
        FX.stream({ from: [822, 628], to: [1010, 668], t0: .9, t1: 2.5, sag: 110 }), FX.stream({ from: [822, 628], to: [1330, 668], t0: 2.3, t1: 3.9, sag: 150 }), FX.stream({ from: [822, 628], to: [1650, 668], t0: 3.7, t1: 5.3, sag: 190 }), FX.motes({ n: 30, color: '#fff2c8', size: 2.4, d: .66 })],
      cast: [],
      cam: { keys: [[0, 900, 600, 1, 'io'], [7, 1000, 600, 1.08, 'io']] } },

    { line: 'कुछ ही देर में आपका अपना गिलास पूरी तरह खाली हो जाता है।', tone: 'dusk', mood: 'despair', energy: .5, tr: 'cut',
      cues: [{ at: 3.6, snd: 'hit', v: .5 }],
      layers: () => [FX.sky('dusk', { stars: 0, glow: { x: 1300, y: 400, r: 1100, a: .45, color: '#ffb070' } }), FX.fog({ y: 700, a: .3, d: .2, color: '#d8a888' }), FX.ground({ y: 892, c1: '#6a5640', c2: '#1a140e', d: .45 }), FX.bokeh({ n: 12, a: .1, color: '#ffb070', y0: 100, y1: 700 }),
        FX.glasses({ list: [{ x: 560, y: 880, s: 1.15, level: [[0, .46], [4.2, 0]], tilt: [[0, 28], [4.6, 52]] }, { x: 1010, y: 880, s: .78, level: [[0, .82], [1, .96]] }, { x: 1330, y: 880, s: .78, level: [[0, .82], [1.4, .96]] }, { x: 1650, y: 880, s: .78, level: [[0, .82], [1.8, .96]] }] }),
        FX.stream({ from: [822, 628], to: [880, 892], t0: 0, t1: 4.3, sag: 20 }), FX.dust({ n: 20, color: '#ffd8b0', d: .8 })],
      cast: [],
      cam: { keys: [[0, 1000, 600, 1.05, 'io'], [5.2, 640, 700, 1.5, 'io']] } },

    { line: 'अब जब आपको खुद प्यास लगती है, तो आपके पास एक बूंद भी नहीं बचती—', tone: 'amber', mood: 'despair', energy: .58, tr: 'dip',
      cues: [{ at: .2, snd: 'riser', dur: 4, v: .5 }],
      layers: () => [...drySet({}), FX.bubbles({ items: [BUB('प्यास...', 1280, 330, 1.2, { kind: 'thought', side: -1, size: 48 })] })],
      cast: [{ c: CAST.aman, x: 900, y: 1010, s: 1.12, pose: 'grief', props: { R: 'glassE' }, acts: [[1, 'hold', 1.2], [3.8, 'weary', 1]] }],
      cam: { keys: [[0, 900, 600, 1, 'io'], [6, 900, 520, 1.3, 'io']] } },

    { line: 'और जिन लोगों का गिलास आपने भरा था, वे अपने रास्ते आगे बढ़ चुके होते हैं।', tone: 'amber', mood: 'despair', energy: .55, tr: 'fade',
      layers: () => [...drySet({}), FX.path({ y0: 790, y1: 1250, wTop: 120, wBot: 1500, cx: 1300, c0: '#c8a878', c1: '#7a5a3a', d: .44 })],
      cast: [{ c: CAST.aman, x: 520, y: 1020, s: 1.12, pose: 'grief', props: { R: 'glassE' }, acts: [[3, 'weary', 1]] },
        { c: CAST.womanT, x: [[0, 900], [9, 1900]], y: 900, s: .6, d: .46, walk: 1, walkSpeed: 3.4, pose: 'proud', props: { R: 'glassF' } }, { c: CAST.vilT3, x: [[0, 1050], [9, 2050]], y: 905, s: .58, d: .46, walk: 1, walkSpeed: 3.8, pose: 'proud', props: { R: 'glassF' } },
        { c: CAST.elderT, x: [[0, 1200], [9, 2250]], y: 900, s: .56, d: .46, walk: 1, walkSpeed: 3.2, pose: 'proud', props: { R: 'glassF' } }, { c: CAST.dost, x: [[0, 1360], [9, 2400]], y: 905, s: .58, d: .46, walk: 1, walkSpeed: 3.6, pose: 'proud', props: { R: 'glassF' } }],
      cam: { keys: [[0, 900, 600, 1, 'io'], [9, 1100, 600, 1.0, 'io']] } },

    { crowd: 1, line: 'यही हमारी ज़िंदगी में हो रहा है। हम खाली गिलास लेकर दूसरों की प्यास बुझाने की कोशिश कर रहे हैं।', tone: 'rose', mood: 'despair', energy: .5, tr: 'fade',
      layers: () => [...streetDusk({ lamps: [300, 1100, 1800] }), FX.glasses({ list: [{ x: 1560, y: 1050, s: 1.2, level: [[0, 0]], shadow: false }], d: .8 })],
      cast: [{ c: CAST.dost, x: [[0, 2100], [10, -200]], y: 950, s: .8, d: .5, flip: true, walk: 1, walkSpeed: 4, pose: 'crossed' }, { c: CAST.didi, x: [[0, -300], [10, 2100]], y: 960, s: .84, d: .5, walk: 1, walkSpeed: 4.4, pose: 'crossed' },
        { c: CAST.aman, x: 820, y: 1010, s: 1.1, pose: 'plead', props: { R: 'glassE' }, acts: [[5, 'grief', 1.4]] }],
      cam: { keys: [[0, 900, 600, 1.15, 'out'], [10, 1000, 580, 1.0, 'io']] } },

    /* ───────── 7. the bitter truth ───────── */
    { line: 'और इस आदत का सबसे कड़वा सच यह है कि जब आप हर वक्त सबके लिए उपलब्ध रहते हैं,', tone: 'night', mood: 'scheme', energy: .5, tr: 'dip',
      cues: [{ at: 1, snd: 'chime', v: .5 }, { at: 2.2, snd: 'chime', v: .5 }, { at: 3.4, snd: 'chime', v: .5 }, { at: 4.6, snd: 'chime', v: .5 }],
      layers: () => [...homeNight({ lamp: [[0, .3], [6, .12]], clock: [6, 5] }), FX.bubbles({ items: [BUB('सुबह ६:०० — ज़रा हेल्प करना', 1420, 260, 1, { buzz: 1, side: -1, size: 34 }), BUB('दोपहर १:३० — एक मिनट आना', 1480, 400, 2.2, { buzz: 1, side: -1, size: 34 }), BUB('रात ११:४५ — सुनो, अर्जेंट!', 1420, 540, 3.4, { buzz: 1, side: -1, size: 34 }), BUB('रात २:१० — जाग रहे हो?', 1480, 680, 4.6, { buzz: 1, side: -1, size: 34 })] })],
      cast: [{ c: CAST.aman, x: 760, y: 1000, s: 1.08, pose: 'hold', props: { R: 'phone' }, acts: [[3, 'weary', 1.4]] }],
      cam: { keys: [[0, 1000, 560, 1, 'io'], [7, 1060, 540, 1.1, 'io']] } },

    { line: 'तो लोग आपकी कद्र करना बंद कर देते हैं।', tone: 'hall', mood: 'dread', energy: .52, tr: 'fade',
      layers: () => [...officeDay({}), FX.bubbles({ items: [BUB('हम्म... रख दो वहाँ', 1180, 270, 1.4, { kind: 'speech', side: 1, size: 36 })] })],
      cast: [{ c: CAST.aman, x: 640, y: 1000, s: 1.06, pose: 'plead', props: { R: 'files' }, acts: [[.5, 'hold', .8], [3, 'weary', 1]] }, { c: CAST.boss, x: 1380, y: 990, s: 1.04, flip: true, pose: 'crossed', hdx: .9, talk: [[1.4, 3]] }],
      cam: { keys: [[0, 980, 580, 1, 'io'], [4.4, 1020, 560, 1.1, 'io']] } },

    { line: 'आपकी मदद उनके लिए एक एहसान नहीं, बल्कि आपकी ज़िम्मेदारी बन जाती है।', tone: 'hall', mood: 'power', energy: .6, tr: 'fade',
      cues: [{ at: 3.2, snd: 'gong', v: .8 }],
      layers: () => [...officeDay({ late: true }), FX.bigWord({ text: 'एहसान', x: 960, y: 380, size: 150, at: .4, until: 3, color: GOLDC, world: true }), L(.92, (g, t) => { const k = EASE.out(clamp((t - 1.9) / .4)); if (k <= 0) return; g.save(); g.globalAlpha = 1 - smooth(3, 3.4, t); g.strokeStyle = '#ff5a48'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(740, 330); g.lineTo(740 + 440 * k, 330); g.stroke(); g.restore(); }), FX.bigWord({ text: 'ज़िम्मेदारी', x: 960, y: 400, size: 190, at: 3.2, color: '#ff6a58', world: true })],
      cast: [{ c: CAST.aman, x: 560, y: 1000, s: 1.06, pose: 'bow', props: { R: 'files' }, acts: [[2.4, 'weary', 1]] }, { c: CAST.boss, x: 1400, y: 990, s: 1.04, flip: true, pose: 'point', hdx: .8 }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [6.4, 960, 560, 1.08, 'io']] } },

    { crowd: 1, line: 'जिस दिन आप सौ बार \'हाँ\' कहने के बाद एक बार भी \'ना\' कह देंगे,', tone: 'rose', mood: 'scheme', energy: .55, tr: 'fade',
      cues: [{ at: 5.4, snd: 'hit', v: .7 }],
      layers: () => [...streetDusk({ lamps: [300, 1100, 1800] }), L(.95, (g, t) => { const n = Math.floor(clamp(t / 4.6) * 100); TXT(g, 'हाँ × ' + NUMD(Math.max(1, n)), 340, 150, 96, '#8ae0a0', { glow: 20 }); }, { screen: true }), FX.bubbles({ items: [BUB('ना', 1110, 300, 5.2, { kind: 'speech', side: -1, size: 60, w: 160 })] })],
      cast: [{ c: CAST.dost, x: 560, y: 985, s: .98, pose: 'bless' }, { c: CAST.didi, x: 290, y: 985, s: .94, pose: 'bless' }, { c: CAST.boss, x: 1400, y: 990, s: 1.0, flip: true, pose: 'bless' }, { c: CAST.aunty, x: 1660, y: 990, s: .96, flip: true, pose: 'bless' },
        { c: CAST.aman, x: 960, y: 1015, s: 1.08, pose: 'calm', talk: [[5, 6.2]], acts: [[5, 'hold', .5]] }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [6.6, 960, 560, 1.08, 'io']] } },

    { crowd: 1, line: 'लोग आपके पिछले सारे एहसान भूलकर आपको बुरा बना देंगे।', tone: 'storm', mood: 'dread', energy: .72, tr: 'flash', grade: { color: '#ff2a1a', a: .16 },
      cues: [{ at: .1, snd: 'boom', v: .8 }, { at: 2.2, snd: 'hit', v: .6 }],
      layers: () => [...streetDusk({ lamps: [300, 1100, 1800] }), FX.bubbles({ items: [BUB('स्वार्थी!', 480, 260, .6, { kind: 'speech', col: '#ffd0c8', side: 1, size: 44 }), BUB('तुम बदल गए हो!', 1400, 250, 1.4, { kind: 'speech', col: '#ffd0c8', side: -1, size: 44 }), BUB('बुरा इंसान!', 1640, 400, 2.4, { kind: 'speech', col: '#ffd0c8', side: -1, size: 44 })] })],
      cast: [{ c: CAST.dost, x: 560, y: 985, s: .98, pose: 'rage', talk: true }, { c: CAST.didi, x: 290, y: 985, s: .94, pose: 'point' }, { c: CAST.boss, x: 1400, y: 990, s: 1.0, flip: true, pose: 'rage', talk: true }, { c: CAST.aunty, x: 1660, y: 990, s: .96, flip: true, pose: 'point' },
        { c: CAST.aman, x: 960, y: 1015, s: 1.08, pose: 'cower', acts: [[3, 'grief', 1.2]] }],
      cam: { keys: [[0, 960, 580, 1.08, 'out'], [5.4, 960, 580, 1.0, 'io']], shake: 2 } },

    { crowd: 1, line: 'इतना ही नहीं, जब आप बिना मन के किसी के लिए कुछ करते हैं, तो आपके अंदर एक अनकहा गुस्सा जमा होने लगता है।', tone: 'rose', mood: 'dread', energy: .6, tr: 'dip',
      cues: [{ at: .3, snd: 'riser', dur: 6, v: .6 }],
      layers: () => [...streetDusk({ lamps: [500, 1300, 1900] }), FX.anger({ x: 960, y: 590, r: 140, level: [[0, 0], [1, .12], [8, 1]], d: .7 })],
      cast: [{ c: CAST.dost, x: 420, y: 985, s: .98, pose: 'point', talk: true }, { c: CAST.aman, x: 960, y: 1015, s: 1.1, pose: 'calm', props: { R: 'files' }, acts: [[.4, 'hold', .8]] }],
      cam: { keys: [[0, 960, 600, 1, 'io'], [9, 960, 600, 1.4, 'io']] } },

    { line: 'आप बाहर से मुस्कुराते रहते हैं, लेकिन अंदर ही अंदर चिड़चिड़े होते जाते हैं।', tone: 'storm', mood: 'dread', energy: .62, tr: 'wipe',
      layers: () => [L(.02, (g, t) => { const a = g.createLinearGradient(0, 0, 960, 0); a.addColorStop(0, '#ffe2a8'); a.addColorStop(1, '#f2c78a'); g.fillStyle = a; g.fillRect(0, 0, 960, 1080); const b = g.createLinearGradient(960, 0, 1920, 0); b.addColorStop(0, '#3a0c12'); b.addColorStop(1, '#14040a'); g.fillStyle = b; g.fillRect(960, 0, 960, 1080); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 880, 960, 200); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(960, 880, 960, 200); g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(960, 0); g.lineTo(960, 1080); g.stroke(); }, { screen: true }),
        FX.anger({ x: 1440, y: 600, r: 150, level: [[0, .7], [6, 1]], d: .7, always: true }), FX.label({ text: 'बाहर से', x: 480, y: 130, size: 60, at: .3, color: '#7a4a10', box: false, glow: 0 }), FX.label({ text: 'अंदर से', x: 1440, y: 130, size: 60, at: 1.6, color: '#ff8a7a', box: false, glow: 20 }), FX.dust({ n: 18, color: '#ff8a6a', d: .9 })],
      cast: [{ c: CAST.aman, x: 480, y: 1010, s: 1.08, pose: 'calm', glow: { r: 380, color: '#fff0c0', a: .2 }, alpha: 1 }, { c: CAST.aman, x: 1440, y: 1010, s: 1.08, pose: 'rage', talk: true, acts: [[3, 'stern', 1]], glow: { r: 380, color: '#ff4a3a', a: .24 } }],
      cam: { keys: [[0, 960, 540, 1, 'io'], [7, 960, 540, 1.04, 'io']] } },

    { line: 'धीरे-धीरे यह आदत आपके सबसे करीबी रिश्तों को भी खोखला कर देती है।', tone: 'night', mood: 'despair', energy: .5, tr: 'dip',
      cues: [{ at: 1, snd: 'boom', v: .5 }],
      layers: () => [...homeNight({ lamp: [[0, .5], [6, .1]], wall0: '#0c101a', wall1: '#1c2230' }), FX.fissure({ from: [960, 800], to: [960, 1100], t0: .8, dur: 3.4, jag: 110, w: 2.4, d: .55 }), FX.dust({ n: 24, color: '#ffb080', d: .85 })],
      cast: [{ c: CAST.aman, x: 640, y: 1000, s: 1.06, flip: true, pose: 'grief' }, { c: CAST.didi, x: 1300, y: 995, s: 1.02, pose: 'weary' }],
      cam: { keys: [[0, 960, 700, 1.25, 'out'], [7, 960, 560, 1, 'io']] } },

    /* ───────── 8. the Zen story ───────── */
    { line: 'एक पुरानी ज़ेन कहानी है।', tone: 'dawn', mood: 'wonder', energy: .35, tr: 'glow',
      cues: [{ at: .2, snd: 'bell', n: 9, v: .8 }, { at: .3, snd: 'chime', v: .6 }],
      layers: () => [...zenSet({}), FX.label({ text: 'एक पुरानी ज़ेन कहानी', x: 960, y: 200, size: 60, at: .6, until: 3, color: '#f6e9c0', glow: 20, box: false, world: true })],
      cast: [{ c: CAST.zenGuru, x: 760, y: 960, s: .96, pose: 'calm', acts: [[1.5, 'bless', 1]] }],
      cam: { keys: [[0, 960, 480, 1, 'io'], [4, 920, 560, 1.12, 'io']] } },

    { line: 'एक बार एक गुरु के पास एक व्यक्ति आया और ज़ोर-ज़ोर से शिकायत करने लगा', tone: 'dawn', mood: 'scheme', energy: .45, tr: 'fade',
      cues: [{ at: 2.4, snd: 'hit', v: .4 }],
      layers: () => [...zenSet({}), FX.bubbles({ items: [BUB('उफ़्! अब बस, बहुत हो गया!', 1380, 250, 2.4, { kind: 'speech', side: -1, size: 40 })] })],
      cast: [{ c: CAST.zenGuru, x: 700, y: 985, s: .98, pose: 'listen' }, { c: CAST.zenShishya, x: [[0, 2000], [2.4, 1340]], y: 990, s: 1.0, flip: true, walk: [[0, 1], [2.2, 1], [2.6, 0]], walkSpeed: 7, pose: 'stern', acts: [[2.5, 'rage', .6]], talk: [[2.6, 6]] }],
      cam: { keys: [[0, 1200, 580, 1, 'io'], [6.4, 1020, 570, 1.12, 'io']] } },

    { line: 'कि लोग उससे बहुत ज़्यादा उम्मीदें रखते हैं और वह सबका बोझ उठाते-उठाते थक चुका है।', tone: 'dawn', mood: 'despair', energy: .5, tr: 'fade',
      cues: [{ at: .8, snd: 'hit', v: .4 }, { at: 1.9, snd: 'hit', v: .4 }, { at: 3, snd: 'hit', v: .5 }, { at: 4.1, snd: 'hit', v: .5 }],
      layers: () => [...zenSet({}), FX.burden({ x: 1020, y: 436, sway: 3.2, d: .6, items: [{ text: 'उम्मीदें', at: .8, w: 230, color: '#7a5a3a' }, { text: 'फ़र्ज़', at: 1.9, w: 200, color: '#4a5a7a' }, { text: 'शिकायतें', at: 3, w: 230, color: '#7a3a3a' }, { text: 'सबका काम', at: 4.1, w: 240, color: '#4a6a5a' }] })],
      cast: [{ c: CAST.zenGuru, x: 520, y: 985, s: .92, pose: 'listen' }, { c: CAST.zenShishya, x: 1020, y: 1000, s: .86, flip: true, pose: 'stern', acts: [[1.2, 'weary', 1.6]], talk: [[.2, 3]] }],
      cam: { keys: [[0, 1000, 540, 1, 'io'], [6.4, 1010, 540, 1.06, 'io']] } },

    { line: 'गुरु ने पास रखा एक भारी पत्थर उठाया और उस व्यक्ति की तरफ बढ़ाते हुए कहा—"इसे पकड़ो।"', tone: 'dawn', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: 1.6, snd: 'boom', v: .5 }],
      layers: () => [...zenSet({}), FX.bubbles({ items: [BUB('इसे पकड़ो।', 880, 250, 2.2, { kind: 'speech', side: -1, size: 48 })] })],
      cast: [{ c: CAST.zenGuru, x: 700, y: 990, s: 1.04, pose: 'calm', props: { R: 'stone' }, acts: [[1, 'hold', 1]], talk: [[2.2, 5]] }, { c: CAST.zenShishya, x: 1360, y: 990, s: 1.0, flip: true, pose: 'weary', acts: [[1.4, 'listen', .8]] }],
      cam: { keys: [[0, 1000, 580, 1, 'io'], [6.4, 820, 560, 1.3, 'io']] } },

    { line: 'उस व्यक्ति ने कहा—"नहीं गुरु जी, यह बहुत भारी है, मेरे हाथ में दर्द होने लगेगा।"', tone: 'dawn', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [...zenSet({}), FX.bubbles({ items: [BUB('नहीं गुरु जी, यह बहुत भारी है!', 1300, 240, 1, { kind: 'speech', side: 1, size: 40 }), BUB('मेरे हाथ में दर्द होने लगेगा', 1250, 360, 3.2, { kind: 'speech', side: 1, size: 36 })] })],
      cast: [{ c: CAST.zenGuru, x: 620, y: 990, s: 1.0, pose: 'hold', props: { R: 'stone' } }, { c: CAST.zenShishya, x: 1260, y: 990, s: 1.04, flip: true, pose: 'listen', acts: [[.6, 'cower', .8]], talk: [[1, 6]] }],
      cam: { keys: [[0, 900, 580, 1.1, 'io'], [6.4, 1150, 560, 1.28, 'io']] } },

    { line: 'गुरु मुस्कुराए और बोले—"बस यही जवाब तुम्हें दुनिया को देना है।"', tone: 'divine', mood: 'divine', energy: .55, tr: 'glow',
      cues: [{ at: .2, snd: 'bell', n: 7, v: .8 }],
      layers: () => [...zenSet({}), FX.lantern({ x: 1500, y: 905, s: 1.2, d: .5 }), FX.rays({ x: 960, y: -100, spread: .9, n: 7, a: .12, d: .3, color: '#fff0c0' })],
      cast: [{ c: CAST.zenGuru, x: 960, y: 1020, s: 1.12, pose: 'bless', talk: [[.8, 5]], glow: { r: 480, color: '#ffe0a0', a: .3 } }],
      cam: { keys: [[0, 960, 540, 1.7, 'out'], [5, 960, 480, 1.95, 'io']] } },

    { line: 'जब कोई तुम्हारी तरफ अपनी उम्मीदों का बोझ बढ़ाए, और तुम उसे न उठाओ, तो वह बोझ उसी के पास रह जाता है।', tone: 'dawn', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: 5, snd: 'hit', v: .6 }],
      layers: () => [...zenSet({ stones: [{ x: 960, r: 50 }] })],
      cast: [{ c: CAST.vilT1, x: 560, y: 990, s: 1.0, pose: 'plead', props: { R: 'stone' }, acts: [[.5, 'hold', .8], [5.2, 'cower', 1.4]] }, { c: CAST.zenShishya, x: 1340, y: 990, s: 1.0, flip: true, pose: 'calm', acts: [[2.2, 'point', .8], [5.4, 'calm', 1]] }, { c: CAST.zenGuru, x: 960, y: 940, s: .72, d: .5, pose: 'bless' }],
      cam: { keys: [[0, 960, 600, 1, 'io'], [8.2, 900, 620, 1.18, 'io']] } },

    { line: 'तुम बुरे नहीं बनते, तुम बस अपनी सीमा तय करते हो।', tone: 'divine', mood: 'hope', energy: .6, tr: 'fade',
      cues: [{ at: 1.2, snd: 'chime', v: .8 }],
      layers: () => [...zenSet({ stones: [{ x: 1700, r: 60 }] }), L(.5, (g, t) => { const k = EASE.out(clamp((t - .8) / 1.8)); if (k <= 0) return; g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#ffd890', .5); g.lineWidth = 34; g.beginPath(); g.moveTo(960, 780); g.lineTo(960, 780 + 340 * k); g.stroke(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff0c0'; g.lineWidth = 8; g.beginPath(); g.moveTo(960, 780); g.lineTo(960, 780 + 340 * k); g.stroke(); g.restore(); }), FX.label({ text: 'सीमा', x: 960, y: 420, size: 90, at: 2, color: '#ffe9a8', box: false, glow: 30, world: true })],
      cast: [{ c: CAST.zenShishya, x: 640, y: 1000, s: 1.02, pose: 'calm', glow: { r: 380, color: '#ffe9a8', a: .18 } }, { c: CAST.zenGuru, x: 330, y: 960, s: .9, pose: 'bless', d: .55 }, { c: CAST.vilT1, x: 1300, y: 1000, s: 1.0, flip: true, pose: 'plead' }, { c: CAST.vilT2, x: 1560, y: 970, s: .92, flip: true, pose: 'plead', d: .56 }],
      cam: { keys: [[0, 960, 620, 1, 'io'], [5, 960, 640, 1.15, 'io']] } },

    /* ───────── 9. 'No' is not a crime ───────── */
    { line: 'याद रखिए, \'ना\' कहना कोई अपराध नहीं है।', tone: 'dawn', mood: 'hope', energy: .5, tr: 'wipe',
      cues: [{ at: .4, snd: 'chime', v: .7 }, { at: 1.8, snd: 'hit', v: .5 }],
      layers: () => [...homeDay({}), FX.bigWord({ text: 'ना', x: 1420, y: 520, size: 380, at: .4, color: '#ffe9a8', world: true }), FX.bigWord({ text: 'अपराध', x: 1420, y: 700, size: 110, at: 1.8, until: 5, color: '#ff6a58', world: true }), L(.92, (g, t) => { const k = EASE.out(clamp((t - 3) / .35)); if (k <= 0) return; g.save(); g.globalAlpha = 1 - smooth(5, 5.4, t); g.strokeStyle = '#ff5a48'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(1230, 662); g.lineTo(1230 + 380 * k, 662); g.stroke(); g.restore(); })],
      cast: [{ c: CAST.aman, x: 760, y: 1005, s: 1.08, pose: 'chest', talk: [[.4, 3]], glow: { r: 460, color: '#ffe3a0', a: .22 } }],
      cam: { keys: [[0, 1000, 580, 1, 'io'], [5.4, 1060, 560, 1.1, 'io']] } },

    { line: '\'ना\' कहना एक कला है, जो आपकी ऊर्जा को सही जगह लगाने के लिए बहुत ज़रूरी है।', tone: 'dawn', mood: 'hope', energy: .55, tr: 'fade',
      cues: [{ at: 4.6, snd: 'chime', v: .8 }],
      layers: () => [...homeDay({}), FX.battery({ x: 1440, y: 340, s: 1.15, level: [[0, .12], [5.4, 1]], label: 'ऊर्जा' }), FX.motes({ n: 40, color: '#ffe08a', size: 3, d: .66, rise: 40 }), FX.petals({ n: 14, d: .7 })],
      cast: [{ c: CAST.aman, x: 800, y: 1005, s: 1.08, pose: 'weary', acts: [[1.5, 'calm', 1.6], [4.4, 'proud', 1]], glow: { r: 460, color: '#ffe3a0', a: [[0, .05], [5, .3]] } }],
      cam: { keys: [[0, 1000, 560, 1, 'io'], [6.6, 1060, 540, 1.1, 'io']] } },

    /* ───────── 10. the three rules ───────── */
    { line: 'तो सवाल यह है कि बिना किसी को दुख पहुंचाए और बिना गिल्ट महसूस किए \'ना\' कहना कैसे सीखें?', tone: 'night', mood: 'wonder', energy: .4, tr: 'dip',
      layers: () => [...homeNight({ lamp: [[0, .9]] }), FX.bubbles({ items: [BUB('किसी को दुख न हो?', 1330, 270, 1, { kind: 'thought', side: -1, size: 40 }), BUB('गिल्ट न हो?', 1500, 440, 2.4, { kind: 'thought', side: -1, size: 40 })] }), FX.bigWord({ text: '?', x: 1580, y: 600, size: 260, at: 4, color: 'rgba(255,233,168,.5)', world: true })],
      cast: [{ c: CAST.aman, x: 800, y: 1005, s: 1.08, pose: 'think', acts: [[5, 'chest', 1]] }],
      cam: { keys: [[0, 1000, 580, 1, 'io'], [7.6, 1060, 560, 1.12, 'io']] } },

    { line: 'इसके लिए आज से बस तीन छोटे नियम अपनाइए।', tone: 'indigo', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: .8, snd: 'chime', v: .8 }, { at: 1.8, snd: 'chime', v: .8 }, { at: 2.8, snd: 'chime', v: .8 }],
      layers: () => [...mindSpace({ gc: '#ffd890' }), L(.64, (g, t) => { ['१', '२', '३'].forEach((n, i) => { const u = t - (.6 + i), k = EASE.back(clamp(u / .5)); if (u < 0) return; const x = 560 + i * 400, y = 520; g.save(); g.translate(x, y); g.scale(k, k); const rg = g.createRadialGradient(0, 0, 20, 0, 0, 200); rg.addColorStop(0, rgba(GOLDC, .32)); rg.addColorStop(1, rgba(GOLDC, 0)); g.fillStyle = rg; g.fillRect(-220, -220, 440, 440); g.strokeStyle = GOLDC; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 132, 0, TAU); g.stroke(); TXT(g, n, 0, 56, 170, '#fff0c8', { glow: 26, glowCol: GOLDC }); g.restore(); }); }), FX.bigWord({ text: 'तीन छोटे नियम', x: 960, y: 820, size: 96, at: .2, color: '#fff0c8', s0: 1.1 })],
      cast: [],
      cam: { keys: [[0, 960, 540, 1.06, 'out'], [4.4, 960, 540, 1, 'io']] } },

    /* ───────── 11. rule one ───────── */
    { crowd: 1, line: 'पहला नियम—तुरंत जवाब न दें।', tone: 'rose', mood: 'reveal', energy: .5, tr: 'wipe',
      cues: [{ at: .2, snd: 'chime', v: .7 }],
      layers: () => [...streetDusk({ lamps: [200, 1000, 1700] }), FX.ruleCard({ n: '१', title: 'तुरंत जवाब न दें', sub: 'पहला नियम', at: .2 }), FX.bubbles({ items: [BUB('भाई, ये कर दोगे?', 520, 330, .6, { kind: 'speech', side: 1, size: 40 })] }), L(.9, (g, t) => { const k = EASE.back(clamp((t - 1.4) / .5)); if (k <= 0) return; g.save(); g.translate(1230, 300); g.scale(k, k); g.fillStyle = '#ffe9a8'; g.shadowColor = '#ffd890'; g.shadowBlur = 26; g.beginPath(); g.roundRect(-46, -56, 32, 112, 8); g.fill(); g.beginPath(); g.roundRect(14, -56, 32, 112, 8); g.fill(); g.restore(); })],
      cast: [{ c: CAST.dost, x: 440, y: 990, s: 1.0, pose: 'plead', talk: [[.4, 2.4]] }, { c: CAST.aman, x: 1230, y: 1010, s: 1.06, flip: true, pose: 'calm', acts: [[1.2, 'point', .7]] }],
      cam: { keys: [[0, 860, 580, 1, 'io'], [4.2, 900, 560, 1.1, 'io']] } },

    { crowd: 1, line: 'जब भी कोई आपसे कोई काम कहे, उसी सेकंड \'हाँ\' या \'ना\' मत बोलिए।', tone: 'rose', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...streetDusk({ lamps: [200, 1000, 1700] }), FX.bubbles({ items: [BUB('भाई, एक काम है...', 520, 330, .4, { kind: 'speech', side: 1, size: 40 }), BUB('हाँ', 1170, 240, 2, { kind: 'speech', col: '#d8f4dc', side: -1, size: 52, w: 150, strike: 3.4 }), BUB('ना', 1400, 340, 3, { kind: 'speech', col: '#ffd8d0', side: -1, size: 52, w: 150, strike: 4.4 })] })],
      cast: [{ c: CAST.dost, x: 440, y: 990, s: 1.0, pose: 'plead', talk: [[.4, 2]] }, { c: CAST.aman, x: 1230, y: 1010, s: 1.06, flip: true, pose: 'listen', acts: [[3.6, 'chest', 1]] }],
      cam: { keys: [[0, 860, 580, 1, 'io'], [6, 960, 560, 1.1, 'io']] } },

    { crowd: 1, line: 'बस इतना कहिए—"मैं थोड़ा देखकर या अपना शेड्यूल चेक करके आपको बताता हूँ।"', tone: 'rose', mood: 'hope', energy: .45, tr: 'fade',
      cues: [{ at: 3, snd: 'chime', v: .6 }],
      layers: () => [...streetDusk({ lamps: [200, 1000, 1700] }), FX.bubbles({ items: [BUB('मैं थोड़ा देखकर या अपना शेड्यूल', 1180, 250, .8, { kind: 'speech', side: -1, size: 40 }), BUB('चेक करके आपको बताता हूँ', 1200, 360, 2.2, { kind: 'speech', side: -1, size: 40 })] })],
      cast: [{ c: CAST.dost, x: 440, y: 990, s: 1.0, pose: 'listen', acts: [[3.6, 'bless', 1]] }, { c: CAST.aman, x: 1230, y: 1010, s: 1.06, flip: true, pose: 'hold', props: { R: 'phone' }, talk: [[.8, 5]] }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [6.4, 1080, 560, 1.18, 'io']] } },

    { line: 'यह दस सेकंड का ठहराव आपको सोचने का समय देता है कि क्या आपके पास सच में इसके लिए ऊर्जा है।', tone: 'indigo', mood: 'calm', energy: .35, tr: 'dip',
      cues: [{ at: .2, snd: 'bell', n: 5, v: .6 }, { at: 5.2, snd: 'chime', v: .8 }],
      layers: () => [...mindSpace({ gc: '#cfd8ff' }), FX.countdown({ x: 1380, y: 470, r: 170, t0: .3, from: 10, per: .5 }), FX.battery({ x: 640, y: 230, s: .62, level: [[0, .3], [5.4, .85]], label: 'ऊर्जा' })],
      cast: [{ c: CAST.aman, x: 640, y: 1030, s: 1.0, pose: 'think', acts: [[5.4, 'chest', 1]], glow: { r: 420, color: '#cfd8ff', a: .2 } }],
      cam: { keys: [[0, 960, 560, 1, 'io'], [8, 980, 540, 1.08, 'io']] } },

    /* ───────── 12. rule two ───────── */
    { line: 'दूसरा नियम—लंबे बहाने मत बनाइए।', tone: 'night', mood: 'scheme', energy: .5, tr: 'wipe',
      cues: [{ at: .2, snd: 'chime', v: .7 }],
      layers: () => [...homeNight({ lamp: [[0, .8]] }), FX.ruleCard({ n: '२', title: 'लंबे बहाने मत बनाइए', sub: 'दूसरा नियम', at: .2, w: 840 }), FX.bubbles({ items: [BUB('आज तबीयत ठीक नहीं है...', 1400, 330, .8, { size: 34, side: -1 }), BUB('मम्मी को डॉक्टर के पास ले जाना है', 1370, 450, 1.5, { size: 34, side: -1 }), BUB('ऑफिस में बहुत काम है...', 1400, 570, 2.2, { size: 34, side: -1 }), BUB('कल मेहमान आ रहे हैं...', 1400, 690, 2.9, { size: 34, side: -1 })] })],
      cast: [{ c: CAST.aman, x: 760, y: 1010, s: 1.06, pose: 'plead', acts: [[2.4, 'cower', 1]] }],
      cam: { keys: [[0, 1000, 580, 1, 'io'], [4.8, 1100, 560, 1.1, 'io']] } },

    { line: 'जब हम मना करते हैं, तो डर के मारे झूठे बहाने बनाने लगते हैं। इसकी कोई ज़रूरत नहीं है।', tone: 'indigo', mood: 'dread', energy: .55, tr: 'fade',
      cues: [{ at: 5.2, snd: 'hit', v: .7 }],
      layers: () => [...mindSpace({ gc: '#ff8a6a' }), FX.bubbles({ items: [BUB('तबीयत ठीक नहीं', 520, 320, .4, { kind: 'thought', size: 38, until: 5.2 }), BUB('बहुत काम है', 1400, 320, 1, { kind: 'thought', size: 38, until: 5.3 }), BUB('मम्मी बीमार हैं', 460, 560, 1.6, { kind: 'thought', size: 38, until: 5.4 }), BUB('मेहमान आ रहे हैं', 1460, 560, 2.2, { kind: 'thought', size: 38, until: 5.5 })] }), FX.label({ text: 'इसकी कोई ज़रूरत नहीं है', x: 960, y: 250, size: 70, at: 5.6, color: '#ffe9a8', box: false, glow: 26, world: true })],
      cast: [{ c: CAST.aman, x: 960, y: 1015, s: 1.1, pose: 'cower', acts: [[5.2, 'calm', 1.2]] }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [8, 960, 560, 1.1, 'io']] } },

    { crowd: 1, line: 'शांत और विनम्र आवाज़ में सीधा जवाब दीजिए—जैसे, "अभी मेरे पास समय नहीं है, लेकिन अगली बार ज़रूर कोशिश करूंगा"', tone: 'rose', mood: 'hope', energy: .5, tr: 'glow',
      cues: [{ at: .3, snd: 'bell', n: 5, v: .6 }],
      layers: () => [...streetDusk({ lamps: [200, 1000, 1700] }), FX.mandala({ x: 1260, y: 520, r: 380, d: .5, a: .22, speed: .06, color: '#ffe9a8' }), FX.bubbles({ items: [BUB('अभी मेरे पास समय नहीं है,', 1180, 240, .8, { kind: 'speech', side: -1, size: 40 }), BUB('लेकिन अगली बार ज़रूर कोशिश करूंगा', 1200, 350, 2.8, { kind: 'speech', side: -1, size: 40 })] })],
      cast: [{ c: CAST.dost, x: 440, y: 990, s: 1.0, pose: 'listen', acts: [[5, 'namaste', 1]] }, { c: CAST.aman, x: 1260, y: 1010, s: 1.06, flip: true, pose: 'chest', talk: [[.8, 6]], glow: { r: 440, color: '#ffe9a8', a: .22 } }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [8, 1060, 560, 1.12, 'io']] } },

    { line: 'या "अभी मैं इस ज़िम्मेदारी को नहीं ले पाऊंगा।"', tone: 'hall', mood: 'hope', energy: .5, tr: 'fade',
      layers: () => [...officeDay({}), FX.bubbles({ items: [BUB('अभी मैं इस ज़िम्मेदारी को नहीं ले पाऊंगा', 700, 250, .6, { kind: 'speech', side: 1, size: 40 })] })],
      cast: [{ c: CAST.aman, x: 640, y: 1000, s: 1.06, pose: 'chest', talk: [[.6, 3.4]], glow: { r: 420, color: '#ffe9a8', a: .15 } }, { c: CAST.boss, x: 1380, y: 990, s: 1.04, flip: true, pose: 'listen', acts: [[3.2, 'namaste', 1]] }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [4.6, 920, 560, 1.12, 'io']] } },

    { line: 'आपकी सच्चाई और शांति ही सामने वाले को आपकी बात समझा देगी।', tone: 'dawn', mood: 'hope', energy: .6, tr: 'glow',
      cues: [{ at: .3, snd: 'chime', v: .8 }],
      layers: () => [...dawnPath({ sunX: 960 }), FX.hearts({ x: 960, y: 760, n: 14, t0: 1, spread: 520, rise: 150 }), FX.mandala({ x: 960, y: 500, r: 520, d: .4, a: .16, speed: .05, color: '#ffe9a8' })],
      cast: [{ c: CAST.aman, x: 700, y: 1000, s: 1.06, pose: 'namaste', glow: { r: 420, color: '#ffe3a0', a: .25 } }, { c: CAST.dost, x: 1220, y: 995, s: 1.04, flip: true, pose: 'weary', acts: [[1.4, 'calm', 1.2], [3, 'namaste', 1]] }],
      cam: { keys: [[0, 960, 600, 1, 'io'], [6, 960, 580, 1.12, 'io']] } },

    /* ───────── 13. rule three ───────── */
    { line: 'और तीसरा नियम—कुछ मिनटों की नाराज़गी को जीवन भर के पछतावे से बड़ा मत बनने दीजिए।', tone: 'indigo', mood: 'scheme', energy: .55, tr: 'wipe',
      cues: [{ at: .2, snd: 'chime', v: .7 }, { at: 3.6, snd: 'boom', v: .6 }],
      layers: () => [...mindSpace({ gc: '#7a8aff' }), FX.ruleCard({ n: '३', title: 'मिनटों की नाराज़गी, उम्र भर का पछतावा', sub: 'तीसरा नियम', at: .2, w: 1100 }), FX.anger({ x: 480, y: 500, r: 70, level: [[0, .7]], always: true, d: .7 }), FX.anger({ x: 1400, y: 560, r: 210, level: [[0, 0], [2.4, 0], [5, 1]], color: '#6a7aa8', color2: '#1a2038', always: true, d: .7 }), FX.label({ text: 'नाराज़गी', x: 480, y: 380, size: 44, at: 1, color: '#ff9a8a', box: false, world: true }), FX.label({ text: 'पछतावा', x: 1400, y: 300, size: 64, at: 3.2, color: '#a8b8ff', box: false, world: true })],
      cast: [{ c: CAST.dost, x: 480, y: 1000, s: .8, pose: 'crossed', d: .55 }, { c: CAST.aman, x: 1400, y: 1030, s: 1.0, flip: true, pose: 'grief' }],
      cam: { keys: [[0, 960, 560, 1, 'io'], [8, 960, 560, 1.06, 'io']] } },

    { crowd: 1, line: 'अगर आपके \'ना\' कहने से कोई पांच मिनट के लिए नाराज़ हो भी जाता है, तो होने दीजिए।', tone: 'rose', mood: 'calm', energy: .4, tr: 'fade',
      cues: [{ at: 4.6, snd: 'chime', v: .7 }],
      layers: () => [...streetDusk({ lamps: [200, 1000, 1700] }), FX.anger({ x: 560, y: 330, r: 90, level: [[0, .9], [4.6, 0]], always: true, d: .7 }), FX.countdown({ x: 1560, y: 400, r: 120, t0: .2, from: 5, per: .9, color: '#8ae0a0' }), FX.label({ text: 'मिनट', x: 1560, y: 600, size: 44, at: .4, color: '#cfe8d0', box: false, world: true })],
      cast: [{ c: CAST.dost, x: 560, y: 990, s: 1.0, pose: 'crossed', hdx: .9, acts: [[4.4, 'calm', 1.2]] }, { c: CAST.aman, x: 1100, y: 1010, s: 1.06, flip: true, pose: 'calm' }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [6.4, 1000, 570, 1.08, 'io']] } },

    { line: 'किसी और को पांच मिनट खुश रखने के लिए खुद को पांच दिन तक परेशान रखना कोई समझदारी नहीं है।', tone: 'indigo', mood: 'power', energy: .6, tr: 'dip',
      cues: [{ at: 1.4, snd: 'hit', v: .5 }, { at: 5.4, snd: 'gong', v: .8 }],
      layers: () => [...mindSpace({ gc: '#ff8a7a' }), FX.durationBars({ x: 520, y: 330, w: 900, t0: .5, a: { text: '५ मिनट', len: .1 }, b: { text: '५ दिन', len: 1 } }), FX.bigWord({ text: 'समझदारी नहीं', x: 960, y: 760, size: 100, at: 5.4, color: '#ff7a68' })],
      cast: [{ c: CAST.aman, x: 1700, y: 1060, s: .8, pose: 'weary', alpha: .9 }],
      cam: { keys: [[0, 960, 540, 1, 'io'], [8, 960, 540, 1.05, 'io']] } },

    /* ───────── 14. the promise ───────── */
    { line: 'आज से एक छोटा-सा वादा खुद से कीजिए।', tone: 'sunrise', mood: 'hope', energy: .5, tr: 'glow',
      cues: [{ at: .3, snd: 'bell', n: 7, v: .8 }],
      layers: () => [...lakeDawn({ lx: 1560 })],
      cast: [{ c: CAST.aman, x: 960, y: 1030, s: 1.06, pose: 'calm', acts: [[1, 'chest', 1.2]], glow: { r: 480, color: '#ffe3a0', a: .3 } }],
      cam: { keys: [[0, 960, 620, 1, 'io'], [4, 960, 580, 1.15, 'io']] } },

    { line: 'अगली बार जब आपकी जुबान पर \'हाँ\' आए, तो एक पल रुककर अपने दिल से पूछिए—', tone: 'indigo', mood: 'wonder', energy: .4, tr: 'dip',
      cues: [{ at: 3.4, snd: 'bell', n: 3, v: .7 }],
      layers: () => [...mindSpace({ gc: '#ff9ab0', gy: 600 }), FX.pulse({ x: 960, y: 640, r: 240, color: '#ff8aa0', d: .7, fade: [3, 3.6] }), FX.bubbles({ items: [BUB('हाँ', 1190, 330, .6, { kind: 'speech', side: -1, size: 60, w: 160, until: 3.4 })] })],
      cast: [{ c: CAST.aman, x: 960, y: 1060, s: 1.4, pose: 'calm', talk: [[.6, 2.4]], acts: [[3, 'chest', 1]], glow: { r: 520, color: '#ffb0c0', a: .2 } }],
      cam: { keys: [[0, 960, 430, 1.35, 'out'], [6, 960, 520, 1.45, 'io']] } },

    { line: 'क्या मैं यह सच में करना चाहता हूँ, या सिर्फ़ सामने वाले को खुश रखने के लिए कर रहा हूँ?', tone: 'indigo', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: 5.4, snd: 'chime', v: .8 }],
      layers: () => [...mindSpace({ gc: '#ffd890' }), FX.bubbles({ items: [BUB('क्या मैं यह सच में करना चाहता हूँ?', 520, 330, .6, { kind: 'thought', side: 1, size: 40, col: '#ffe8ee' }), BUB('या सिर्फ़ सामने वाले को खुश रखने के लिए?', 1400, 330, 3, { kind: 'thought', side: -1, size: 40 })] }), FX.pulse({ x: 520, y: 330, r: 260, color: '#ff8aa0', d: .64, fade: [5.4, 6] })],
      cast: [{ c: CAST.aman, x: 960, y: 1030, s: 1.06, pose: 'think', acts: [[5.4, 'chest', 1]], glow: { r: 460, color: '#ffe9a8', a: .2 } }],
      cam: { keys: [[0, 960, 580, 1, 'io'], [8, 960, 560, 1.08, 'io']] } },

    { line: 'जिस दिन आप अपनी सीमाएं तय करना सीख जाएंगे, उसी दिन से असली लोग आपकी असली कद्र करना शुरू करेंगे।', tone: 'sunrise', mood: 'triumph', energy: .88, tr: 'flash',
      cues: [{ at: .2, snd: 'gong', v: .9 }, { at: 3.4, snd: 'chime', v: .8 }],
      layers: () => [...dawnPath({ sunX: 960 }), L(.44, (g, t) => { const k = EASE.out(clamp(t / 1.6)); g.save(); g.translate(960, 1010); g.scale(1, .22); g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('#ffd890', .6 * k); g.lineWidth = 30; g.beginPath(); g.arc(0, 0, 330 * k, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff0c0'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 330 * k, 0, TAU); g.stroke(); g.restore(); }), FX.petals({ n: 30, d: .72, vx: 80, vy: 30 }), FX.hearts({ x: 960, y: 700, n: 14, t0: 2.4, spread: 700, rise: 150 })],
      cast: [{ c: CAST.didi, x: 330, y: 995, s: 1.0, pose: 'namaste', pop: 1.7 }, { c: CAST.dost, x: 1560, y: 995, s: 1.02, flip: true, pose: 'namaste', pop: 2.3 }, { c: CAST.boss, x: 150, y: 960, s: .84, d: .5, pose: 'namaste', pop: 2.9 }, { c: CAST.chacha, x: 1760, y: 960, s: .84, d: .5, flip: true, pose: 'bless', pop: 3.5 },
        { c: CAST.aman, x: 960, y: 1020, s: 1.1, pose: 'calm', acts: [[1, 'proud', 1.4]], glow: { r: 560, color: '#ffe3a0', a: .35 } }],
      cam: { keys: [[0, 960, 600, 1.1, 'out'], [9, 960, 580, 1.0, 'io']] } },

    /* ───────── 15. closing ───────── */
    { line: 'अगर इस वीडियो ने आज आपके मन की किसी उलझन को थोड़ा भी हल्का किया है,', tone: 'sunrise', mood: 'hope', energy: .6, tr: 'glow',
      layers: () => [...lakeDawn({ lx: 1500 }), L(.7, (g, t) => { const r = rng(7); g.save(); g.lineWidth = 4; g.lineCap = 'round'; for (let k = 0; k < 8; k++) { const u = clamp((t - .6 - k * .1) / 3.4), a0 = r() * TAU; if (u <= 0) continue; g.strokeStyle = rgba('#3a2a4a', (1 - u) * .8); g.beginPath(); for (let i = 0; i <= 14; i++) { const a = a0 + i / 14 * 5; const rr2 = 50 + 26 * Math.sin(i * 1.3 + k) ; const x = 700 + Math.cos(a) * rr2 + u * (r() * 80 - 40) , y = 360 - u * 330 + Math.sin(a) * rr2 * .7; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore(); })],
      cast: [{ c: CAST.aman, x: 700, y: 1030, s: 1.04, pose: 'weary', acts: [[1.4, 'calm', 1.6], [3.6, 'chest', 1]], glow: { r: 460, color: '#ffe3a0', a: .25 } }],
      cam: { keys: [[0, 900, 600, 1, 'io'], [6, 860, 580, 1.1, 'io']] } },

    { line: 'तो नीचे कमेंट्स में लिखिए—"मैं अपनी शांति चुनता हूँ"।', tone: 'sunrise', mood: 'triumph', energy: .75, tr: 'fade',
      cues: [{ at: 4.4, snd: 'chime', v: .8 }],
      layers: () => [...lakeDawn({ lx: 1560 }), FX.comment({ x: 960, y: 480, text: 'मैं अपनी शांति चुनता हूँ', t0: .4, cps: 5.6 }), FX.hearts({ x: 960, y: 760, n: 16, t0: 4.2, spread: 620, rise: 170 })],
      cast: [],
      cam: { keys: [[0, 960, 540, 1, 'io'], [6, 960, 540, 1.05, 'io']] } },

    { line: 'और इसे अपने उस दोस्त के साथ ज़रूर शेयर कीजिए, जो सबका भला करते-करते खुद को भूल चुका है।', tone: 'dawn', mood: 'hope', energy: .65, tr: 'fade',
      cues: [{ at: 4.4, snd: 'chime', v: .8 }],
      layers: () => [...dawnPath({ sunX: 1500 }), FX.hearts({ x: 960, y: 760, n: 16, t0: 4.6, spread: 600, rise: 150 })],
      cast: [{ c: CAST.aman, x: 720, y: 1010, s: 1.08, pose: 'hold', props: { R: 'glassF' }, acts: [[2, 'explain', 1]], talk: [[.4, 7]], glow: { r: 420, color: '#ffe3a0', a: .2 } }, { c: CAST.dost, x: 1260, y: 1000, s: 1.06, flip: true, pose: 'weary', acts: [[4.4, 'calm', 1.2], [6.5, 'namaste', 1]] }],
      cam: { keys: [[0, 980, 600, 1, 'io'], [9, 980, 580, 1.1, 'io']] } },

    { line: 'अपना ख्याल रखिए, मिलते हैं अगले वीडियो में।', tone: 'sunrise', mood: 'calm', energy: .35, tr: 'glow',
      cues: [{ at: .3, snd: 'bell', n: 9, v: .8 }],
      layers: () => [...lakeDawn({ lx: 1520 }), FX.birds({ y: 200, n: 7, color: '#4a3a5a', d: .1 })],
      cast: [{ c: CAST.aman, x: 960, y: 1030, s: 1.0, pose: 'namaste', glow: { r: 520, color: '#ffe3a0', a: .3 } }],
      cam: { keys: [[0, 960, 620, 1.2, 'out'], [6, 960, 540, 1, 'io']] } },
  ]
};
STORY.shots.forEach((sh, i) => { if (sh.crowd) sh.cast = [...crowd(i), ...(sh.cast || [])]; });
VIDEO3(STORY);
