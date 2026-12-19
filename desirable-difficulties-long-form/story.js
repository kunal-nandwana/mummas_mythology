/* "सीखना और भूलना" (Desirable Difficulties). Long-form 16:9, engine3 + PAINTED pack + LEARNING pack (paintlayers2.js), no music (owner adds his own).
   Visual idea: a memory is a tree. The canopy is what feels easy right now (Retrieval), the roots are what is truly stored (Storage).
   Re-reading grows a lush canopy on shallow roots; a small struggle (recall, gaps, mixing, explaining, chunking) sends roots deep.
   Cast: Aarav (glasses, rust kurta; "you", the one who re-reads), Kabir (blue shirt; the one who recalls), Sirji (teacher/researcher). All male.
   Arc: night library -> same table, two worlds -> the research puzzle -> the tree (Storage vs Retrieval) -> fluency illusion -> the 2006 experiment -> a climb with five candles
   -> Aarav changes and the tree stands. */
const LIT = { warm: { x: -.6, y: -.5, col: '#ffb870', k: .55 }, cold: { x: 1, y: -.2, col: '#9fd8ff', k: .75 }, rim: { x: -1, y: -.35, col: '#ffcf90', k: .85 }, dawn: { x: 1, y: -.2, col: '#ffd7a0', k: .7 }, lamp: { x: .7, y: -.45, col: '#ffc878', k: .7 }, day: { x: .5, y: -.7, col: '#fff0d0', k: .45 } };
const FY = 950;
const aar = (o) => Object.assign({ c: CAST.aarav, y: FY, s: 1.25 }, o), kab = (o) => Object.assign({ c: CAST.kabir, y: FY, s: 1.25 }, o), sir = (o) => Object.assign({ c: CAST.sirji, y: FY, s: 1.25 }, o);
const est = (line) => Math.max(2.2, line.split(/\s+/).filter(Boolean).reduce((a, x) => a + x.replace(/[,.!?'"“”‘’—–\-;:।…]/g, '').length + 2, 0) / 13 + .5);
/* S(line, mood, energy, tr, layers, cast, cam[[frac,x,y,zoom,ease?]], extra): camera key times are fractions of the shot (0..1) */
const S = (line, mood, energy, tr, layers, cast, cam, x = {}) => { const d = x.dur || est(line); return Object.assign({ line, mood, energy, tr, layers, cast, cam: { keys: cam.map(k => [+(k[0] * d).toFixed(2), k[1], k[2], k[3], k[4] || 'io']) } }, x); };
const lib = (k = '') => [PT.room('lib' + k, { wall: ['#0a1224', '#1c2a46'], floor: ['#2a1e28', '#0a0610'], win: { x: 1240, y: 100, w: 500, h: 430, sky: ['#08102c', '#34428a'], moon: true }, shelf: { x: 110, y: 300, w: 560 }, plant: { x: 1830, y: 780 }, seed: 21 })];
const tbl = (k = '') => [PT.room('tb' + k, { wall: ['#1c2a38', '#364a5c'], floor: ['#3a2a20', '#120c08'], shelf: { x: 110, y: 340, w: 380 }, plant: { x: 1800, y: 780 }, curtain: { x: 1480, y: 0, w: 440, h: 800, col: '#5a3a3a' }, seed: 25 })];
const TABLE = { x: 410, y: FY, w: 880, s: 1.25, h: 318, col: '#5a3a28', items: [{ k: 'openbook', x: 440 }, { k: 'mug', x: 130 }, { k: 'mug', x: 760, col: '#c8a878' }] };
const exam = (k = '') => [PT.room('ex' + k, { wall: ['#cfc4a4', '#a89a78'], floor: ['#8a6a48', '#3a2a1a'], win: { x: 1260, y: 110, w: 460, h: 420, sky: ['#9ac8ec', '#f6e8c0'], lights: false, frame: '#6a4a30' }, seed: 33 }), { d: .5, draw(g, t) { wallClock(g, 960, 190, 74, 10, 20 + t * 5, t); } }, PT.heads({ rows: 2, y: 905, seed: 7, d: .62 })];
const office = (k = '') => [PT.room('of' + k, { wall: ['#2a3640', '#46586a'], floor: ['#3a3a44', '#14141a'], win: { x: 1300, y: 90, w: 480, h: 420, sky: ['#4a6a9a', '#e8c898'], lights: true, frame: '#2a2a30' }, shelf: { x: 110, y: 330, w: 340 }, plant: { x: 1830, y: 780 }, seed: 37 })];
const voidNight = (o = {}) => [PT.sky('vn', [[0, '#05071a'], [.6, '#10183a'], [1, '#1c2448']], { glows: [[o.gx ?? 1100, o.gy ?? 700, 900, o.gc || '#3a4a8a', .35, .5]] }), PT.stars('vns', { seed: 6, h: 800 }), PT.hills({ y: 820, amp: 120, c1: '#0c1128', c2: '#05071a', d: .15, seed: 2 }), PT.ground('vng', 900, '#0c1028', '#04060f', { d: .45, rim: o.rim || '#3a4a8a', rimA: .3 })];
const dawn = (k = '') => [PT.sky('dw' + k, [[0, '#1c2c54'], [.4, '#b87a80'], [1, '#ffd890']], { glows: [[1250, 700, 1200, '#ffd890', .55, .5]] }), PT.hills({ y: 740, amp: 150, c1: '#3a5a58', c2: '#1a3a30', d: .15, seed: 3 }), PT.hills({ y: 820, amp: 90, c1: '#2a4a3a', c2: '#142a20', d: .3, seed: 8 })];
const meadow = (k = '') => [...dawn(k), PT.ground('mg' + k, 900, '#3e6a38', '#173222', { d: .45, rim: '#ffd890', rimA: .35 })];
const PAGE = ['पाठ ७: स्मृति के दो रूप', 'संग्रहण शक्ति: जड़ कितनी गहरी', 'पुनर्प्राप्ति: अभी कितना आसान', 'हर पढ़ाई में दोनों अलग चलती हैं', 'इन्हें एक समझना सबसे बड़ी भूल', 'उदाहरण: परीक्षा से पहले की रात', 'दो दिन बाद क्या बचता है?', 'ज़रा बिना देखे बताइए'];
const climb = (x0, x1, T, dy = 24) => { const xs = [], ys = []; for (let i = 0; i <= 8; i++) { const x = lerp(x0, x1, i / 8); xs.push([T * i / 8, x, 'lin']); ys.push([T * i / 8, PT.trailY(x) + dy, 'lin']); } return { x: xs, y: ys }; };
const STORY = {
  title: 'सीखना और भूलना', ending: 3.4, fadeIn: 1.6, capCurrent: true, handheld: 1, music: false, lang: 'hi',
  paint: { radius: 2, tex: .55, mix: .93, sat: 1.05, contrast: 1.05, seed: 23 },
  shots: [
    /* ───────── 1. the night library: re-reading, and words slipping off the page ───────── */
    S('सोचो, अगर मैं तुमसे कहूँ कि जिस तरीके से तुम पिछले दस साल से', 'calm', .2, 'cut',
      () => [...lib(), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 540, on: 1 }, { k: 'mug', x: 90 }] }), PT.chair({ x: 660, y: FY, s: 1.25 }), PT.textPage({ x: 1270, y: 520, w: 520, h: 360, size: 30, lh: 48, rot: -.03, d: .56, lines: ['हर बार पढ़ो, हर बार लगे—', 'हाँ, ये तो आता है'], hl: [{ i: 0, at: .8, dur: 1.2, w: .9 }, { i: 1, at: 2.2, dur: 1.2, w: .8 }], ruled: true }), PT.light({ x: 1380, y: 440, r: 620, col: '#ffc878', a: .3, flicker: true, d: .9 }), PT.dust({ n: 26, col: '#ffe0a0', a: .5 }), PT.dim({ a: .5 })],
      [aar({ x: 700, pose: 'pSitWrite', opt: { item: 'marker', lit: LIT.lamp, amb: '#101a3a' } })],
      [[0, 900, 560, 2.3], [1, 1000, 560, 1.25]]),

    S('पढ़ाई या कोई नई स्किल सीख रहे हो—', 'wonder', .25, 'cut',
      () => [...lib('c'), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 540, on: 1 }, { k: 'mug', x: 90 }] }), PT.chair({ x: 660, y: FY, s: 1.25 }), PT.screenWin({ mode: 'tutorial', x: 1390, y: 380, w: 420, h: 250, t0: 0, dur: 6, d: .56 }), PT.light({ x: 1380, y: 440, r: 620, col: '#ffc878', a: .26, flicker: true, d: .9 }), PT.dust({ n: 26, col: '#ffe0a0', a: .5 }), PT.dim({ a: .5 })],
      [aar({ x: 700, pose: 'pSitWork', acts: [[1, 'pSitBook', 1.2]], opt: { lit: LIT.lamp, amb: '#101a3a' } })],
      [[0, 1000, 500, 1.1], [1, 1100, 560, 1.4]]),

    S('वही तरीका तुम्हें सबसे तेज़ी से भूलने पर मजबूर कर रहा है?', 'dread', .45, 'fade',
      () => [PT.sky('g1', [[0, '#06081a'], [1, '#141c3a']], {}), PT.stars('g1s', { seed: 9, h: 1000 }), PT.light({ x: 960, y: 520, r: 900, col: '#ffc878', a: .22 }), PT.textPage({ x: 960, y: 530, w: 860, h: 940, size: 46, lh: 76, lines: PAGE, fade: [1.2, 5.4], dust: true, d: .6, rot: -.015 }), PT.dust({ n: 40, col: '#ffe0a0', a: .6, vy: -34 }), PT.dim({ a: .35 })],
      [], [[0, 960, 540, 1.0], [1, 960, 470, 1.22]]),

    /* ───────── 2. one table, one book, two worlds ───────── */
    S('एक सीधा नज़ारा देखो।', 'calm', .2, 'dip',
      () => [...tbl(), PT.desk(TABLE), PT.hangLamp({ x: 960, y: 250 }), PT.light({ x: 960, y: 560, r: 760, col: '#ffc878', a: .26, d: .9 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      [], [[0, 960, 650, 1.35], [1, 960, 560, 1.0]], { dur: 2.6 }),

    S('दो लोग एक ही किताब खोलकर बैठते हैं।', 'wonder', .3, 'fade',
      () => [...tbl(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE), PT.hangLamp({ x: 960, y: 250 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      [aar({ x: 470, pose: 'pSitWork', opt: { lit: LIT.warm, amb: '#2a1a1c' } }), kab({ x: 1450, flip: true, pose: 'pSitWork', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 960, 540, 1.0], [1, 960, 540, 1.14]]),

    S('वही चैप्टर, बराबर घंटे, और बराबर दिमाग।', 'wonder', .3, 'cut',
      () => [...tbl(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE), PT.hangLamp({ x: 960, y: 250 }), PT.light({ x: 600, y: 330, r: 330, col: '#ffd890', a: [[0, 0], [1.4, .55]], d: .9 }), PT.light({ x: 1330, y: 330, r: 330, col: '#ffd890', a: [[0, 0], [1.4, .55]], d: .9 }), PT.timerArc({ x: 780, y: 190, r: 60, t0: .2, dur: 3, d: .9 }), PT.timerArc({ x: 1140, y: 190, r: 60, t0: .2, dur: 3, d: .9 }), PT.dust({ n: 30, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      [aar({ x: 470, pose: 'pSitWork', acts: [[1.2, 'pSitWrite', 1.2]], opt: { lit: LIT.warm, amb: '#2a1a1c' } }), kab({ x: 1450, flip: true, pose: 'pSitWork', acts: [[1.2, 'pSitWrite', 1.2]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 700, 480, 1.5], [.5, 1200, 480, 1.5], [1, 960, 540, 1.05]]),

    S('एक महीना बीतता है।', 'reveal', .35, 'dip',
      () => [PT.sky('mo1', [[0, '#05071a'], [.6, '#16204a'], [1, '#3a3a6a']], { glows: [[900, 600, 900, '#6a7ac0', .3, .5]] }), PT.stars('mo1s', { seed: 5, h: 800 }), PT.moon({ x: [[0, 380], [3.6, 1540]], y: [[0, 520], [1.8, 230], [3.6, 480]], phase: [[0, 0], [3.6, 4.0, 'lin']], r: 96, d: .05 }), PT.hills({ y: 800, amp: 130, c1: '#0e1432', c2: '#05071a', d: .2, seed: 4 }), PT.weekDots({ n: 4, x: 960, y: 760, t0: .3, per: .8, label: 'चार हफ्ते', d: .9 }), PT.dim({ a: .3 })],
      [], [[0, 960, 540, 1.0], [1, 960, 500, 1.1]], { dur: 3.6 }),

    S('पहला इंसान आधी बातें भूलकर वापस पहले पन्ने पर लौट आता है।', 'despair', .4, 'fade',
      () => [...tbl('b'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE), PT.hangLamp({ x: 960, y: 250 }), PT.textPage({ x: 1260, y: 470, w: 520, h: 560, size: 30, lh: 52, lines: PAGE.slice(0, 7), fade: [.8, 3.4], frac: .55, d: .56, rot: .02, alpha: [[0, 0], [.5, 1]] }), PT.dust({ n: 30, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .55 })],
      [aar({ x: 470, pose: 'pSitLook', acts: [[1.4, 'pSitSlump', 1.4], [4, 'pSitBook', 1]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 700, 520, 1.3], [1, 900, 520, 1.05]]),

    S('जबकि दूसरा इंसान एग्जाम के दबाव में', 'hope', .4, 'fade',
      () => [...exam(), PT.desk({ x: 760, y: FY, w: 520, s: 1.25, col: '#7a5a3a', items: [{ k: 'paper', x: 150 }] }), PT.chair({ x: 600, y: FY, s: 1.25 }), PT.dust({ n: 20, col: '#fff0c0', a: .45, d: .8 }), PT.dim({ a: .15 })],
      [kab({ x: 640, pose: 'pSitWrite', opt: { item: 'pen', lit: LIT.day, amb: '#6a5a48' } })],
      [[0, 1000, 480, 1.0], [1, 780, 560, 1.38]]),

    S('या ऑफिस के काम में वही पूरी जानकारी आराम से इस्तेमाल कर लेता है।', 'triumph', .45, 'fade',
      () => [...office(), PT.desk({ x: 760, y: FY, w: 640, s: 1.25, col: '#5a5a66', items: [{ k: 'mug', x: 70 }] }), PT.chair({ x: 580, y: FY, s: 1.25 }), PT.screenWin({ mode: 'code', x: 1160, y: 440, w: 520, h: 300, code: ['पूरा विश्लेषण तैयार', 'डेटा -> नतीजा', 'सब याद से लिखा'], typed: .6, d: .56 }), PT.absorb({ from: [640, 440], to: [1000, 420], n: 30, d: .8 }), PT.dust({ n: 22, col: '#fff0c0', a: .4, d: .8 })],
      [kab({ x: 640, pose: 'pSitWork', acts: [[.8, 'pSitWrite', 1.5], [3.5, 'pSitBack', 1]], opt: { lit: LIT.cold, amb: '#1a2438' } })],
      [[0, 800, 520, 1.3], [1, 1000, 500, 1.1]]),

    S('हम तुरंत फैसला सुना देते हैं—', 'scheme', .35, 'fade',
      () => [...meadow('a'), PT.dust({ n: 24, col: '#fff0c0', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [aar({ x: 780, y: 940, s: 1.0, pose: 'pLook', opt: { lit: LIT.dawn, amb: '#3a3048' } }), kab({ x: 1260, y: 940, s: 1.0, flip: true, pose: 'pStand', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 1000, 600, 1.0], [1, 960, 520, 1.2]]),

    S('"अरे, उसका दिमाग तेज़ है। वो तो पैदाइशी स्मार्ट है।"', 'scheme', .4, 'cut',
      () => [...meadow('a'), PT.light({ x: 1260, y: 420, r: 460, col: '#fff0b0', a: [[0, 0], [1, .6]], d: .9 }), PT.ink({ text: 'पैदाइशी स्मार्ट?', x: 1250, y: 330, size: 72, at: 1.6, dur: 1.2, col: '#fff0c0', glow: 20, glowCol: '#ffb060', d: .9 }), PT.dust({ n: 24, col: '#fff0c0', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [aar({ x: 780, y: 940, s: 1.0, pose: 'pLook', talk: true, opt: { lit: LIT.dawn, amb: '#3a3048' } }), kab({ x: 1260, y: 940, s: 1.0, flip: true, pose: 'pStand', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 960, 600, 1.05], [1, 1160, 430, 1.45]]),

    /* ───────── 3. the research puzzle ───────── */
    S('लेकिन कॉग्निटिव साइकोलॉजी पिछले कई दशकों से एक बिल्कुल अलग सच दिखा रही है।', 'wonder', .35, 'dip',
      () => [...voidNight({ gx: 960, gy: 520, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 500, s: 1.2, flame: 1, d: .7, glow: 1.6 }), PT.ink({ text: '१९७०', x: 380, y: 380, size: 70, at: .8, dur: .9, col: '#c8d8f0', d: .9 }), PT.ink({ text: '१९९०', x: 960, y: 250, size: 70, at: 2.2, dur: .9, col: '#c8d8f0', d: .9 }), PT.ink({ text: '२०१०', x: 1540, y: 380, size: 70, at: 3.6, dur: .9, col: '#c8d8f0', d: .9 }), PT.dust({ n: 30, col: '#ffe8b0', a: .55, d: .8 }), PT.dim({ a: .35 })],
      [], [[0, 960, 580, 1.3], [1, 960, 520, 1.0]]),

    S('फर्क घंटों या टैलेंट का नहीं था—', 'scheme', .4, 'fade',
      () => [...voidNight({ gx: 960, gy: 520, gc: '#3a4a8a' }), { d: .6, draw(g, t) { [560, 1360].forEach(x => { wallClock(g, x, 470, 190, 10, 10 + t * 6, t); }); const k = clamp((t - 1.6) / .5); if (k > 0) { g.save(); g.strokeStyle = '#e8402a'; g.lineWidth = 16; g.lineCap = 'round'; g.shadowColor = '#ff6a40'; g.shadowBlur = 20; g.beginPath(); g.moveTo(300, 200); g.lineTo(300 + 1320 * k, 200 + 540 * k); g.stroke(); g.restore(); } } }, PT.ink({ text: 'बराबर घंटे', x: 960, y: 800, size: 64, at: .4, dur: 1, col: '#f4e6c0', d: .9 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .3 })],
      [], [[0, 960, 540, 1.0], [1, 960, 520, 1.12]]),

    S('फर्क इस बात का था कि उन घंटों के अंदर उन दोनों ने अपने दिमाग से काम कैसे लिया।', 'reveal', .5, 'fade',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#4a5a9a' }), PT.light({ x: 620, y: 420, r: 380, col: '#8fb8ff', a: .3, d: .9 }), PT.light({ x: 1300, y: 420, r: 460, col: '#ffd070', a: [[0, .1], [3, .7]], d: .9 }), PT.absorb({ from: [1420, 380], to: [1340, 440], n: 36, d: .8 }), PT.tangle({ x: 600, y: 400, r: 120, d: .8 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .3 })],
      [aar({ x: 620, y: 960, s: 1.0, pose: 'pBlank', opt: { lit: LIT.cold, amb: '#10163a' } }), kab({ x: 1300, y: 960, s: 1.0, flip: true, pose: 'pLookUp', opt: { lit: LIT.dawn, amb: '#10163a' } })],
      [[0, 960, 600, 1.0], [1, 960, 480, 1.35]]),

    S('यहाँ एक हैरान करने वाली पहेली है।', 'wonder', .35, 'dip',
      () => [...voidNight({ gx: 960, gy: 560, gc: '#8a6a3a' }), PT.ink({ text: '?', x: 960, y: 700, size: 520, at: .4, dur: 1.4, col: '#ffe49a', glow: 50, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .35 })],
      [], [[0, 960, 540, 1.3], [1, 960, 540, 1.0]], { dur: 2.8 }),

    S('UCLA के मेमोरी रिसर्चर रॉबर्ट ब्योर्क ने सालों तक डेटा में एक अजीब पैटर्न देखा।', 'wonder', .35, 'fade',
      () => [...lib('r'), PT.desk({ x: 780, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 560, on: 1 }, { k: 'paper', x: 150 }, { k: 'paper', x: 300 }] }), PT.chair({ x: 560, y: FY, s: 1.25 }), PT.cards({ n: 18, seed: 5, area: [900, 90, 1700, 440], d: .8, spread: 3, a: .7 }), PT.threads({ from: [1000, 540], to: [1400, 220, 1700, 300], n: 8, t0: 1, dur: 3, d: .78 }), PT.ink({ text: 'UCLA', x: 400, y: 280, size: 90, at: .4, dur: 1.2, col: '#ffe49a', glow: 22, glowCol: '#ff9a30', d: .9 }), PT.light({ x: 1300, y: 440, r: 600, col: '#ffc878', a: .26, flicker: true, d: .9 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5 }), PT.dim({ a: .45 })],
      [sir({ x: 600, pose: 'pSitWrite', opt: { item: 'pen', lit: LIT.lamp, amb: '#101a3a' } })],
      [[0, 700, 520, 1.5], [1, 1100, 500, 1.05]]),

    S('जो तरीके पढ़ाई के वक्त बेहद आसान और तेज़ महसूस होते हैं,', 'hope', .4, 'fade',
      () => [...tbl('g'), PT.gauges({ x: 1250, y: 800, h: 480, gap: 330, a: [[0, .05], [4, .12]], b: [[0, .05], [2.4, .96, 'io']], at: .2, sa: 'बाद में कितना टिका', sb: 'पढ़ते वक्त कितना आसान', d: .6 }), PT.streaks({ d: .7 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5 }), PT.dim({ a: .45 })],
      [aar({ x: 560, y: 960, s: 1.1, pose: 'pRelief', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 900, 560, 1.0], [1, 1100, 540, 1.1]]),

    S('वो अक्सर सबसे कमज़ोर याददाश्त देते हैं।', 'dread', .45, 'cut',
      () => [...tbl('g'), PT.gauges({ x: 1250, y: 800, h: 480, gap: 330, a: [[0, .12], [2.4, .03, 'io']], b: [[0, .96], [2, .96]], at: -1, sa: 'बाद में कितना टिका', sb: 'पढ़ते वक्त कितना आसान', d: .6 }), PT.dim({ a: .55 })],
      [aar({ x: 560, y: 960, s: 1.1, pose: 'pTired', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 1100, 540, 1.1], [1, 1200, 640, 1.3]]),

    S('और जो तरीके थोड़ा अटकाते हैं, धीमे लगते हैं और दिमाग को थकाते हैं—', 'power', .5, 'dip',
      () => [...dawn('t'), PT.mountain({ rocks: 18, d: .5 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 })],
      [kab(Object.assign({ s: 1.0, walk: 1, walkSpeed: .55, pose: 'pTired', opt: { lit: LIT.dawn, amb: '#2a3040' } }, climb(260, 1050, 6.2)))],
      [[0, 520, 700, 1.25], [1, 1120, 520, 1.15]]),

    S('वही चीज़ें लंबे वक्त तक दिमाग में टिकती हैं।', 'triumph', .55, 'fade',
      () => [...dawn('tr'), PT.tree({ x: 1100, y: 720, s: .9, crown: [[0, .55], [4, .95]], roots: [[0, .2], [4.5, 1, 'io']], fruit: [[2, 0], [5, 1]], lab: { at: 3, bot: 'जड़ें गहरी', bx: 470 }, d: .55 }), PT.absorb({ from: [1100, 880], to: [1100, 520], n: 30, d: .8 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [kab({ x: 560, y: 720, s: .75, pose: 'pRelief', opt: { lit: LIT.dawn, amb: '#2a3040' } })],
      [[0, 1000, 560, 1.0], [.55, 1100, 820, 1.2], [1, 1100, 620, 1.0]]),

    S('उन्होंने इसे नाम दिया—', 'wonder', .35, 'dip',
      () => [...voidNight({ gx: 960, gy: 560, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 520, s: 1.3, flame: 1, d: .7, glow: 1.8 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .35 })],
      [], [[0, 960, 560, 1.0], [1, 960, 520, 1.25]], { dur: 2.4 }),

    S('Desirable Difficulties,', 'reveal', .6, 'fade',
      () => [...voidNight({ gx: 960, gy: 560, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 520, s: 1.0, flame: 1.3, d: .7, glow: 2 }), PT.ink({ text: 'Desirable', x: 960, y: 480, size: 150, at: .2, dur: 1.4, col: '#fff0c0', glow: 36, glowCol: '#ff9a30', d: .9 }), PT.ink({ text: 'Difficulties', x: 960, y: 680, size: 150, at: 1.1, dur: 1.5, col: '#fff0c0', glow: 36, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 40, col: '#ffe8b0', a: .65, d: .8 }), PT.dim({ a: .3 })],
      [], [[0, 960, 540, 1.0], [1, 960, 540, 1.1]], { dur: 3.2, cues: [{ at: .3, snd: 'chime', v: .4 }] }),

    S('यानी वो ज़रूरी मुश्किलें जो दिमाग को असली रूप में मज़बूत बनाती हैं।', 'power', .55, 'fade',
      () => [...dawn('t2'), PT.mountain({ rocks: 18, d: .5 }), PT.dust({ n: 40, col: '#ffe0a0', a: .6, vy: -30, d: .8 })],
      [kab(Object.assign({ s: 1.0, walk: 1, walkSpeed: .5, pose: 'pStand', opt: { lit: LIT.dawn, amb: '#2a3040' } }, climb(900, 1500, 6)))],
      [[0, 1000, 600, 1.2], [1, 1560, 400, 1.2]]),

    /* ───────── 4. the New Theory of Disuse ───────── */
    S('इसे समझने के लिए 1992 में रॉबर्ट ब्योर्क और एलिज़ाबेथ ब्योर्क ने एक सिद्धांत दिया—', 'calm', .3, 'dip',
      () => [...lib('s'), PT.desk({ x: 780, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 560, on: 1 }, { k: 'notebook', x: 170 }] }), PT.chair({ x: 560, y: FY, s: 1.25 }), PT.ink({ text: '१९९२', x: 1420, y: 300, size: 150, at: .6, dur: 1.4, col: '#ffe49a', glow: 30, glowCol: '#ff9a30', d: .9 }), PT.light({ x: 1300, y: 440, r: 620, col: '#ffc878', a: .26, flicker: true, d: .9 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5 }), PT.dim({ a: .45 })],
      [sir({ x: 600, pose: 'pSitWrite', opt: { item: 'pen', lit: LIT.lamp, amb: '#101a3a' } })],
      [[0, 1000, 560, 1.2], [1, 900, 540, 1.0]]),

    S('New Theory of Disuse।', 'reveal', .5, 'fade',
      () => [...voidNight({ gx: 960, gy: 560, gc: '#6a5a9a' }), PT.ink({ text: 'New Theory', x: 960, y: 470, size: 130, at: .2, dur: 1.2, col: '#fff0c0', glow: 30, glowCol: '#ff9a30', d: .9 }), PT.ink({ text: 'of Disuse', x: 960, y: 640, size: 130, at: 1, dur: 1.2, col: '#fff0c0', glow: 30, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .3 })],
      [], [[0, 960, 540, 1.1], [1, 960, 540, 1.0]], { dur: 2.6 }),

    S('उनके मुताबिक हमारी याददाश्त दो अलग हिस्सों में काम करती है', 'wonder', .4, 'fade',
      () => [...dawn('tt'), PT.tree({ x: 960, y: 700, s: .95, crown: .8, roots: .7, fruit: .4, lab: { at: 1.2, top: 'ऊपर: जो दिखता है', bot: 'नीचे: जो जमा है', tx: 420, bx: 440 }, d: .55 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [], [[0, 960, 380, 1.0], [.5, 960, 380, 1.1], [1, 960, 800, 1.1]]),

    S('जिन्हें ज़्यादातर लोग एक समझ लेते हैं।', 'scheme', .4, 'fade',
      () => [...dawn('tt'), PT.tree({ x: 1100, y: 740, s: .95, soil: false, crown: .85, roots: .1, fruit: .6, d: .55 }), PT.ground('tg1', 740, '#4a7a3e', '#173222', { d: .55, rim: '#ffd890', rimA: .35 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 560, y: 760, s: .8, pose: 'pLookUp', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 800, 560, 1.0], [1, 960, 440, 1.2]]),

    S('पहली है Storage Strength—', 'wonder', .4, 'dip',
      () => [...voidNight({ gx: 900, gy: 600, gc: '#2a5a9a' }), PT.gauges({ x: 960, y: 730, h: 480, gap: 520, a: [[0, 0], [3, .8, 'io']], b: [[0, 0]], at: .2, d: .6 }), PT.ink({ text: 'गहराई से जमा', x: 960, y: 200, size: 70, at: 1.4, dur: 1.2, col: '#9fd0ff', glow: 20, glowCol: '#4a98ff', d: .9 }), PT.dust({ n: 24, col: '#bcd8ff', a: .5, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 800, 600, 1.15], [1, 800, 560, 1.3]], { dur: 3 }),

    S('यानी कोई बात तुम्हारे दिमाग में बाक़ी विचारों से कितनी गहराई से जुड़ी और पक्की जमा है।', 'power', .45, 'fade',
      () => [...dawn('tt'), PT.tree({ x: 960, y: 640, s: .9, crown: .75, roots: [[0, .1], [6, 1, 'io']], fruit: [[3, 0], [6, 1]], d: .55 }), PT.absorb({ from: [960, 900], to: [960, 560], n: 28, d: .8 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [], [[0, 960, 480, 1.0], [.4, 960, 800, 1.35], [1, 960, 850, 1.1]]),

    S('और दूसरी है Retrieval Strength—', 'wonder', .4, 'dip',
      () => [...voidNight({ gx: 1000, gy: 600, gc: '#9a6a2a' }), PT.gauges({ x: 960, y: 730, h: 480, gap: 520, a: [[0, .8]], b: [[0, 0], [3, .92, 'io']], at: -1, d: .6 }), PT.ink({ text: 'अभी ज़ुबान पर', x: 960, y: 200, size: 70, at: 1.4, dur: 1.2, col: '#ffd890', glow: 20, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 1100, 600, 1.15], [1, 1100, 560, 1.3]], { dur: 3 }),

    S('यानी ठीक इस पल कोई चीज़ कितनी आसानी से ज़ुबान पर आ जाती है।', 'hope', .5, 'fade',
      () => [...dawn('tt'), PT.tree({ x: 1280, y: 740, s: .85, soil: false, crown: .9, roots: .1, fruit: .8, d: .55 }), PT.ground('tg2', 740, '#4a7a3e', '#173222', { d: .55, rim: '#ffd890', rimA: .35 }), PT.ink({ text: 'फ़ौरन!', x: 760, y: 330, size: 100, at: 1.6, dur: .8, col: '#fff0c0', glow: 26, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 600, y: 760, s: .9, pose: 'pPoint', talk: true, opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 900, 540, 1.0], [1, 780, 450, 1.35]]),

    /* ───────── 5. the fluency illusion ───────── */
    S('अब असली धोखा पकड़ो।', 'scheme', .5, 'dip',
      () => [...tbl('f'), PT.desk(TABLE), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.ink({ text: 'धोखा', x: 1100, y: 330, size: 150, at: 1, dur: 1, col: '#ff7a50', glow: 34, glowCol: '#ff3a20', d: .9 }), PT.dim({ a: .5 })],
      [aar({ x: 470, pose: 'pSitBook', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 700, 380, 2.3], [1, 900, 420, 1.6]], { dur: 2.6 }),

    S('जब किताब या स्क्रीन तुम्हारे सामने खुली होती है,', 'calm', .3, 'fade',
      () => [...tbl('f'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE), PT.screenWin({ mode: 'tutorial', x: 1400, y: 380, w: 400, h: 240, t0: 0, dur: 8, d: .56 }), PT.hangLamp({ x: 960, y: 250 }), PT.dim({ a: .45 })],
      [aar({ x: 470, pose: 'pSitBook', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 700, 600, 1.0], [1, 1000, 520, 1.3]]),

    S('तो हर लाइन पढ़ते ही लगता है—', 'wonder', .35, 'cut',
      () => [...tbl('f'), PT.textPage({ x: 1250, y: 500, w: 640, h: 760, size: 38, lh: 66, lines: PAGE.slice(0, 7), hl: [0, 1, 2, 3, 4, 5, 6].map(i => ({ i, at: .3 + i * .75, dur: .7, w: .9 })), d: .56, rot: .02 }), PT.light({ x: 1250, y: 500, r: 600, col: '#ffe0a0', a: .3, d: .9 }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.dim({ a: .4 })],
      [aar({ x: 600, pose: 'pSitBook', acts: [[2, 'pSitLook', 1], [4, 'pSitBook', 1]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 900, 540, 1.1], [1, 1150, 500, 1.35]]),

    S('"हाँ, ये तो आता है!"', 'triumph', .5, 'cut',
      () => [...tbl('f'), PT.light({ x: 700, y: 400, r: 560, col: '#ffd890', a: .5, d: .9 }), PT.ink({ text: 'हाँ, ये तो आता है!', x: 960, y: 250, size: 96, at: .2, dur: 1.2, col: '#fff0c0', glow: 30, glowCol: '#ffa040', d: .9 }), PT.dust({ n: 30, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .3 })],
      [aar({ x: 700, y: 960, s: 1.15, pose: 'pRelief', talk: true, opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 840, 520, 1.2], [1, 840, 470, 1.4]], { dur: 2.8 }),

    S('असल में तुम्हारी Retrieval Strength उस वक्त ऊपर होती है,', 'reveal', .45, 'dip',
      () => [...voidNight({ gx: 1000, gy: 600, gc: '#9a6a2a' }), PT.gauges({ x: 960, y: 730, h: 480, gap: 520, a: [[0, .04]], b: [[0, .1], [2, .95, 'io']], at: .2, d: .6 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 960, 560, 1.0], [1, 1100, 520, 1.2]]),

    S('क्योंकि जवाब आँखों के ठीक सामने रखा है।', 'wonder', .4, 'fade',
      () => [...tbl('f'), PT.textPage({ x: 1250, y: 480, w: 560, h: 640, size: 36, lh: 62, lines: PAGE.slice(0, 6), hl: [{ i: 1, at: .5, dur: .8, w: .95, col: '#ffd070' }], d: .56, rot: .02 }), PT.threads({ from: [820, 330], to: [1100, 380, 1250, 330], n: 8, t0: .4, dur: 2.5, d: .78 }), PT.light({ x: 1250, y: 480, r: 500, col: '#ffe0a0', a: .35, d: .9 }), PT.dim({ a: .4 })],
      [aar({ x: 600, pose: 'pSitBook', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 700, 380, 1.9], [1, 1050, 400, 1.4]]),

    S('पर Storage Strength लगभग वैसी ही खाली पड़ी रहती है।', 'dread', .5, 'fade',
      () => [...voidNight({ gx: 900, gy: 600, gc: '#2a3a6a' }), PT.gauges({ x: 960, y: 730, h: 480, gap: 520, a: [[0, .04], [2, .02]], b: [[0, .95]], at: -1, d: .6 }), PT.dim({ a: .45 })],
      [], [[0, 1100, 520, 1.1], [1, 820, 700, 1.5]]),

    S('मनोविज्ञान में इसे Fluency Illusion कहते हैं—', 'reveal', .55, 'fade',
      () => [...dawn('fi'), PT.tree({ x: 960, y: 740, s: .95, crown: .98, roots: .1, fruit: .5, d: .55 }), PT.ink({ text: 'Fluency Illusion', x: 960, y: 170, size: 120, at: .6, dur: 1.6, col: '#fff0c0', glow: 30, glowCol: '#ff8a40', d: .9 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [], [[0, 960, 540, 1.0], [1, 960, 500, 1.15]]),

    S('जब दिमाग चीज़ों के आसान लगने को सीख लेना समझ बैठता है।', 'dread', .65, 'cut',
      () => [PT.sky('fl', [[0, '#2a2a4a'], [.5, '#8a6a7a'], [1, '#d8a888']], {}), PT.clouds ? PT.clouds : null, PT.hills({ y: 740, amp: 110, c1: '#3a4a48', c2: '#1a2a28', d: .15, seed: 5 }), PT.tree({ x: 1000, y: 740, s: .95, crown: .98, roots: .1, fruit: .5, gust: 1.0, fall: 2.8, d: .55 }), PT.dust({ n: 50, col: '#d8c8a8', a: .6, vx: 260, vy: -20, d: .8 }), PT.streaks({ d: .7 })].filter(Boolean),
      [aar({ x: 470, y: 760, s: .8, pose: 'pLook', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 900, 480, 1.0], [.6, 1050, 540, 1.1], [1, 1150, 700, 1.2]], { shake: .5 }),

    S('ठीक यही वजह है कि एग्जाम से एक रात पहले रटा हुआ चैप्टर', 'dread', .5, 'dip',
      () => [...lib('x'), PT.desk({ x: 780, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 560, on: 1 }, { k: 'mug', x: 90 }, { k: 'mug', x: 250 }, { k: 'paper', x: 380 }] }), PT.chair({ x: 560, y: FY, s: 1.25 }), { d: .5, draw(g, t) { wallClock(g, 1500, 220, 80, 3, 5 + t * 3, t); } }, PT.light({ x: 1300, y: 440, r: 600, col: '#ffc878', a: .26, flicker: true, d: .9 }), PT.dust({ n: 26, col: '#ffe0a0', a: .5 }), PT.dim({ a: .5 })],
      [aar({ x: 600, pose: 'pSitWrite', acts: [[2, 'pSitSlump', 1.5]], opt: { item: 'marker', lit: LIT.lamp, amb: '#101a3a' } })],
      [[0, 1100, 520, 1.1], [1, 880, 540, 1.35]]),

    S('दो दिन बाद गायब हो जाता है।', 'despair', .5, 'fade',
      () => [...exam('b'), PT.desk({ x: 760, y: FY, w: 520, s: 1.25, col: '#7a5a3a', items: [{ k: 'paper', x: 150 }] }), PT.chair({ x: 600, y: FY, s: 1.25 }), PT.textPage({ x: 1050, y: 330, w: 420, h: 420, size: 30, lh: 50, lines: PAGE.slice(0, 6), fade: [.6, 3], d: .8, rot: .04, dust: true }), PT.dim({ a: .15 })],
      [aar({ x: 640, pose: 'pSitLost', opt: { lit: LIT.day, amb: '#6a5a48' } })],
      [[0, 900, 520, 1.1], [1, 820, 560, 1.4]], { dur: 3.4 }),

    S('और ट्यूटोरियल देखकर कोडिंग या डिज़ाइन करते वक्त सब समझ आता है—', 'hope', .4, 'fade',
      () => [...tbl('c'), PT.desk({ x: 560, y: FY, w: 900, s: 1.25, items: [{ k: 'mug', x: 80 }] }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.screenWin({ mode: 'tutorial', x: 1030, y: 400, w: 700, h: 400, t0: 0, dur: 9, tick: 2.4, d: .56 }), PT.dim({ a: .35 })],
      [aar({ x: 500, pose: 'pSitLook', acts: [[2.4, 'pSitBack', 1]], opt: { lit: LIT.cold, amb: '#1a2438' } })],
      [[0, 900, 540, 1.0], [1, 1000, 450, 1.3]]),

    S('पर जैसे ही खाली स्क्रीन खुलती है, हाथ रुक जाते हैं।', 'despair', .5, 'cut',
      () => [...tbl('c'), PT.desk({ x: 560, y: FY, w: 900, s: 1.25, items: [{ k: 'mug', x: 80 }] }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.screenWin({ mode: 'blank', x: 1030, y: 400, w: 700, h: 400, msg: 'अब क्या?', msgAt: 1.8, d: .56 }), PT.dim({ a: .5 })],
      [aar({ x: 500, pose: 'pSitLook', acts: [[1.2, 'pSitLost', 1]], opt: { lit: LIT.cold, amb: '#1a2438' } })],
      [[0, 1000, 450, 1.3], [1, 760, 560, 1.4]]),

    /* ───────── 6. the 2006 experiment ───────── */
    S('साल 2006 में रिसर्चर रोडिगर और कार्पिके ने इसका सीधा टेस्ट किया।', 'wonder', .4, 'dip',
      () => [...tbl('e'), PT.textPage({ x: 1280, y: 450, w: 700, h: 560, size: 46, lh: 84, paper: '#1f3a2c', ink: '#e8f0e0', ruled: false, lines: ['परीक्षण · २००६', 'एक पैराग्राफ', 'दो ग्रुप'], typed: .8, per: .5, d: .56, rot: -.015 }), PT.dim({ a: .35 })],
      [sir({ x: 760, pose: 'pPoint', talk: true, opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 900, 520, 1.1], [1, 1100, 500, 1.3]]),

    S('उन्होंने छात्रों को दो ग्रुप में बाँटकर एक ही पैराग्राफ पढ़ाया।', 'wonder', .4, 'fade',
      () => [...tbl('e'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE), PT.hangLamp({ x: 960, y: 250 }), PT.ink({ text: 'ग्रुप A', x: 480, y: 250, size: 90, at: .6, dur: .9, col: '#ffb868', glow: 24, glowCol: '#ff8a30', d: .9 }), PT.ink({ text: 'ग्रुप B', x: 1440, y: 250, size: 90, at: 1.6, dur: .9, col: '#7ad8b8', glow: 24, glowCol: '#30c890', d: .9 }), PT.dim({ a: .5 })],
      [aar({ x: 470, pose: 'pSitBook', opt: { lit: LIT.warm, amb: '#2a1a1c' } }), kab({ x: 1450, flip: true, pose: 'pSitBook', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 960, 540, 1.0], [1, 960, 540, 1.12]]),

    S('ग्रुप A ने उसे दोबारा-दोबारा पढ़ा।', 'scheme', .4, 'fade',
      () => [...tbl('e'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.textPage({ x: 1250, y: 480, w: 600, h: 720, size: 36, lh: 62, lines: PAGE.slice(0, 7), hl: [0, 1, 2, 3, 4, 5, 6].map(i => ({ i, at: .3 + i * .45, dur: .4, w: .9 })), d: .56, rot: .02 }), ...[0, 1, 2, 3].map(i => PT.ink({ text: NUMD(i + 1) + ' बार', x: 700 + i * 160, y: 250, size: 56, at: .8 + i * 1.1, dur: .5, col: '#ffd890', glow: 14, d: .9 })), PT.dim({ a: .4 })],
      [aar({ x: 600, pose: 'pSitBook', acts: [[1, 'pSitLook', .8], [2.2, 'pSitBook', .8], [3.4, 'pSitLook', .8]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 850, 540, 1.1], [1, 1000, 520, 1.3]]),

    S('ग्रुप B ने कागज़ उलटा रखकर जो याद था, उसे खुद लिखने की कोशिश की।', 'hope', .45, 'fade',
      () => [...tbl('e'), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.textPage({ x: 1000, y: 500, w: 460, h: 600, size: 34, lh: 58, lines: PAGE.slice(0, 5), alpha: [[0, 1], [1.2, 0]], d: .56, rot: .04 }), PT.textPage({ x: 760, y: 560, w: 560, h: 700, size: 36, lh: 62, lines: ['जो याद आया:', 'दो हिस्से हैं', 'जड़ और पत्ते', 'आसान लगना धोखा'], typed: 1.6, per: .5, d: .6, rot: -.03, paper: '#f2e6c8' }), PT.absorb({ from: [1330, 330], to: [900, 430], n: 26, d: .8 }), PT.dim({ a: .4 })],
      [kab({ x: 1450, flip: true, pose: 'pSitWrite', opt: { item: 'pen', lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 1200, 520, 1.15], [1, 950, 520, 1.3]]),

    S('पाँच मिनट बाद ग्रुप A थोड़ा आगे रहा—', 'calm', .4, 'dip',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.groupBars({ x: 340, y: 800, w: 1240, h: 480, names: ['ग्रुप A: दोबारा पढ़ा', 'ग्रुप B: याद करके लिखा'], nameAt: .3, groups: [{ label: '५ मिनट बाद', a: .62, b: .5, at: .6 }, { label: '२ दिन बाद', a: .3, b: .6, at: 99 }, { label: '१ हफ्ते बाद', a: .2, b: .6, at: 99 }], d: .6 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 700, 560, 1.0], [1, 800, 540, 1.15]]),

    S('और उन्हें पूरा भरोसा था कि उन्हें सब याद रहेगा।', 'scheme', .4, 'fade',
      () => [...tbl('e'), PT.light({ x: 760, y: 400, r: 540, col: '#ffd890', a: .5, d: .9 }), PT.ink({ text: 'पूरा भरोसा!', x: 1250, y: 400, size: 110, at: .6, dur: 1.2, col: '#fff0c0', glow: 30, glowCol: '#ffa040', d: .9 }), PT.dust({ n: 24, col: '#ffe8b0', a: .55, d: .8 }), PT.dim({ a: .35 })],
      [aar({ x: 760, y: 960, s: 1.15, pose: 'pRelief', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 800, 560, 1.1], [1, 880, 480, 1.35]]),

    S('लेकिन दो दिन और एक हफ्ते बाद नज़ारा पलट गया।', 'reveal', .7, 'flash',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.groupBars({ x: 340, y: 800, w: 1240, h: 480, names: ['ग्रुप A: दोबारा पढ़ा', 'ग्रुप B: याद करके लिखा'], nameAt: -1, groups: [{ label: '५ मिनट बाद', a: .62, b: .5, at: -9 }, { label: '२ दिन बाद', a: .3, b: .6, at: 1 }, { label: '१ हफ्ते बाद', a: .2, b: .6, at: 2.6 }], d: .6 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 800, 540, 1.1], [1, 960, 540, 1.0]]),

    S('ग्रुप B को काफ़ी ज़्यादा याद था,', 'triumph', .6, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a6a5a' }), PT.groupBars({ x: 160, y: 800, w: 1000, h: 480, bw: 100, names: [], groups: [{ label: '५ मिनट', a: .62, b: .5, at: -9 }, { label: '२ दिन', a: .3, b: .6, at: -9 }, { label: '१ हफ्ता', a: .2, b: .6, at: -9 }], d: .6 }), PT.light({ x: 1500, y: 420, r: 480, col: '#7affd0', a: .35, d: .9 }), PT.dust({ n: 24, col: '#bcffe8', a: .45, d: .8 })],
      [kab({ x: 1500, y: 960, s: 1.1, flip: true, pose: 'pRelief', opt: { lit: LIT.dawn, amb: '#10263a' } })],
      [[0, 700, 560, 1.0], [1, 1100, 520, 1.15]]),

    S('जबकि पूरे आत्मविश्वास वाला ग्रुप A ज़्यादातर बातें भूल चुका था।', 'despair', .5, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#5a3a3a' }), PT.groupBars({ x: 160, y: 800, w: 1000, h: 480, bw: 100, names: [], groups: [{ label: '५ मिनट', a: .62, b: .5, at: -9 }, { label: '२ दिन', a: .3, b: .6, at: -9 }, { label: '१ हफ्ता', a: .2, b: .6, at: -9 }], d: .6 }), PT.textPage({ x: 1250, y: 200, w: 380, h: 300, size: 28, lh: 46, lines: PAGE.slice(0, 6), fade: [.6, 3.4], d: .8, dust: true }), PT.dim({ a: .3 })],
      [aar({ x: 1500, y: 960, s: 1.1, flip: true, pose: 'pBlank', opt: { lit: LIT.cold, amb: '#10163a' } })],
      [[0, 1100, 540, 1.1], [1, 1200, 560, 1.2]]),

    /* ───────── 7. the five rules: rule 1 and rule 2 ───────── */
    S('इसलिए अगर सच में कम वक्त में गहराई से सीखना है,', 'hope', .45, 'dip',
      () => [...dawn('m1'), PT.mountain({ rocks: 18, d: .5 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 420, y: PT.trailY(420) + 24, s: 1.0, pose: 'pLookUp', opt: { lit: LIT.dawn, amb: '#2a3040' } })],
      [[0, 600, 700, 1.15], [1, 1100, 420, 1.0]]),

    S('तो आरामदायक तरीके छोड़कर', 'scheme', .4, 'cut',
      () => [...dawn('m2'), PT.mountain({ rocks: 18, slide: true, d: .5 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 })],
      [aar(Object.assign({ s: 1.0, flip: true, walk: 1, walkSpeed: .5, pose: 'pStand', opt: { lit: LIT.dawn, amb: '#2a3040' } }, climb(1560, 1000, 3.2)))],
      [[0, 1500, 620, 1.2], [1, 1150, 640, 1.1]]),

    S('आज से ये पाँच वैज्ञानिक नियम अपनाओ।', 'power', .55, 'fade',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 800, at: [.8, 1.4, 2, 2.6, 3.2], d: .8 }), PT.ink({ text: 'पाँच नियम', x: 960, y: 250, size: 130, at: .3, dur: 1.4, col: '#fff0c0', glow: 30, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 960, 540, 1.1], [1, 960, 560, 1.0]], { dur: 4.4 }),

    S('पहला नियम—दोबारा मत पढ़ो,', 'power', .5, 'dip',
      () => [...tbl('r1'), PT.desk(TABLE), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.numeral({ n: '१', at: .2 }), PT.ink({ text: 'दोबारा मत पढ़ो', x: 1250, y: 250, size: 90, at: .8, dur: 1.2, col: '#ffd0a0', glow: 22, glowCol: '#ff7a30', d: .9 }), PT.dim({ a: .45 })],
      [aar({ x: 470, pose: 'pSitBook', acts: [[2.2, 'pSitBack', 1]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 860, 560, 1.1], [1, 860, 520, 1.25]]),

    S('दिमाग से बाहर निकालो।', 'wonder', .5, 'fade',
      () => [...tbl('r1'), PT.textPage({ x: 1250, y: 500, w: 560, h: 700, size: 38, lh: 64, lines: ['जो याद है:', 'जड़ और पत्ते', 'दोनों अलग हैं'], typed: 1.4, per: .6, paper: '#f2e6c8', d: .56, rot: .02 }), PT.absorb({ from: [760, 340], to: [1150, 380], n: 34, d: .8 }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.dim({ a: .4 })],
      [aar({ x: 600, pose: 'pSitLook', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 760, 520, 1.1], [1, 1000, 420, 1.4]], { dur: 2.8 }),

    S('2008 में Science मैगज़ीन में छपी कार्पिके और रोडिगर की स्टडी ने साफ दिखाया', 'wonder', .4, 'fade',
      () => [...voidNight({ gx: 960, gy: 560, gc: '#4a5a9a' }), PT.textPage({ x: 960, y: 520, w: 700, h: 900, size: 64, lh: 120, paper: '#e8e0c8', ruled: false, lines: ['Science', '२००८', 'याद करने की ताकत'], typed: .6, per: .7, d: .6, rot: -.02 }), PT.light({ x: 960, y: 520, r: 800, col: '#ffe0a0', a: .25, d: .9 }), PT.dust({ n: 30, col: '#ffe8b0', a: .55, d: .8 })],
      [], [[0, 960, 600, 1.0], [1, 960, 480, 1.18]]),

    S('कि एक बार कोई टॉपिक समझ लेने के बाद उसे बार-बार पढ़ते रहने से खास फायदा नहीं होता।', 'dread', .45, 'fade',
      () => [...dawn('r1t'), PT.tree({ x: 1200, y: 740, s: .9, crown: [[0, .55], [6, .62]], roots: [[0, .2], [6, .26]], d: .55 }), ...[0, 1, 2, 3, 4].map(i => PT.ink({ text: NUMD(i + 1) + ' बार पढ़ा', x: 640, y: 220 + i * 70, size: 50, at: .8 + i * 1.1, dur: .6, col: '#ffd890', glow: 10, d: .9 })), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 460, y: 760, s: .85, pose: 'pHoldBook', opt: { item: 'book', lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 900, 480, 1.0], [.6, 1000, 500, 1.02], [1, 1000, 500, 1.02]]),

    S('असली ताकत उसे बिना देखे याद करने में है।', 'triumph', .6, 'fade',
      () => [...dawn('r1t'), PT.tree({ x: 1200, y: 740, s: .9, crown: [[0, .6], [4, .85]], roots: [[0, .26], [3.6, .95, 'io']], fruit: [[2, 0], [4, 1]], d: .55 }), PT.absorb({ from: [620, 600], to: [1200, 900], n: 30, d: .8 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [kab({ x: 540, y: 742, s: .8, pose: 'pCross', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 900, 600, 1.0], [.5, 1000, 800, 1.2], [1, 1000, 640, 1.05]]),

    S('आज से किताब पढ़ो, फिर बंद करो, नोट्स हटाओ,', 'power', .5, 'dip',
      () => [...tbl('r1'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE), PT.bookClose({ x: 1130, y: 560, t0: 2.4, d: .7 }), PT.ink({ text: '१ पढ़ो', x: 560, y: 220, size: 70, at: .3, dur: .8, col: '#fff0c0', glow: 18, d: .9 }), PT.ink({ text: '२ बंद करो', x: 960, y: 220, size: 70, at: 2.4, dur: .8, col: '#fff0c0', glow: 18, d: .9 }), PT.ink({ text: '३ नोट्स हटाओ', x: 1400, y: 220, size: 70, at: 4.2, dur: .8, col: '#fff0c0', glow: 18, d: .9 }), PT.dim({ a: .4 })],
      [aar({ x: 470, pose: 'pSitBook', acts: [[2.4, 'pSitBack', 1], [4.2, 'pReach', .8]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 860, 540, 1.1], [1, 960, 500, 1.15]]),

    S('और एक खाली पन्ने पर जो याद आए वो लिखो या बोलो।', 'hope', .45, 'fade',
      () => [...tbl('r1'), PT.textPage({ x: 1180, y: 520, w: 640, h: 700, size: 40, lh: 66, lines: ['जो याद आया:', 'जमा = जड़', 'आसान = पत्ते', 'दोनों अलग'], typed: 1, per: .55, paper: '#f2e6c8', d: .56, rot: .02 }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.dim({ a: .4 })],
      [aar({ x: 600, pose: 'pSitWrite', opt: { item: 'pen', lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 760, 540, 1.1], [1, 960, 480, 1.3]]),

    S('शुरुआत में यह बेहद अटपटा लगेगा—', 'despair', .4, 'fade',
      () => [...tbl('r1'), PT.textPage({ x: 1180, y: 520, w: 640, h: 700, size: 40, lh: 66, lines: [''], d: .56, rot: .02 }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.dim({ a: .5 })],
      [aar({ x: 600, pose: 'pSitLost', acts: [[1.5, 'pSitSlump', 1]], opt: { item: 'pen', lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 800, 520, 1.25], [1, 780, 480, 1.5]]),

    S('लगेगा जैसे दिमाग खाली हो गया।', 'despair', .4, 'dip',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#2a3a6a' }), PT.light({ x: 960, y: 420, r: 260, col: '#8fa8ff', a: [[0, .5], [2.6, .05]], d: .9 }), PT.dust({ n: 10, col: '#bcd8ff', a: .4, d: .8 }), PT.dim({ a: .4 })],
      [aar({ x: 960, y: 960, s: 1.1, pose: 'pBlank', opt: { lit: LIT.cold, amb: '#10163a' } })],
      [[0, 960, 600, 1.0], [1, 960, 440, 1.7]], { dur: 3 }),

    S('घबराना मत, वही छोटा सा संघर्ष तुम्हारी मेमोरी की जड़ें गहरी कर रहा है।', 'hope', .6, 'fade',
      () => [...dawn('r1u'), PT.tree({ x: 1100, y: 640, s: .9, crown: .8, roots: [[0, .25], [6, 1, 'io']], fruit: [[3, 0], [6, 1]], d: .55 }), PT.absorb({ from: [640, 700], to: [1100, 900], n: 32, d: .8 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 520, y: 642, s: .8, pose: 'pCross', opt: { item: 'none', lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 900, 480, 1.0], [.5, 1050, 800, 1.3], [1, 1050, 820, 1.1]]),

    S('दूसरा नियम—थोड़ा भूलने दो, फिर याद करो।', 'power', .5, 'dip',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a5a8a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: .6, dur: 4.5, reviews: [.4], rl: ['याद किया'], ghost: true, d: .6 }), PT.numeral({ n: '२', at: .2 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 900, 560, 1.0], [1, 960, 540, 1.1]]),

    S('एक ही चैप्टर को एक दोपहर में पाँच बार रटना', 'dread', .45, 'fade',
      () => [...tbl('r2'), PT.desk(TABLE), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.light({ x: 600, y: 330, r: 360, col: '#ff7a50', a: [[0, 0], [4, .55]], d: .9 }), ...[0, 1, 2, 3, 4].map(i => PT.ink({ text: NUMD(i + 1), x: 760 + i * 150, y: 230, size: 90, at: .5 + i * .9, dur: .5, col: '#ffb890', glow: 18, glowCol: '#ff6a30', d: .9 })), PT.dim({ a: .4 })],
      [aar({ x: 470, pose: 'pSitBook', acts: [[2, 'pSitSlump', 1.5]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 860, 540, 1.1], [1, 700, 420, 1.45]]),

    S('वैसा ही है जैसे हफ्ते भर का खाना एक ही शाम खा लेना।', 'dread', .5, 'cut',
      () => [...tbl('r2'), PT.mealRow({ x: 960, y: 700, gap: 220, heap: [0, 0, 0, 0, 0, 0, 5], at: .2, food: 1, d: .6 }), PT.dim({ a: .4 })],
      [aar({ x: 1830, y: 1000, s: .9, flip: true, pose: 'pTired', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 960, 600, 1.05], [1, 1500, 640, 1.35]]),

    S('रिवीज़न तब सबसे ज़्यादा काम करता है जब जानकारी दिमाग से हल्की धुँधली पड़ चुकी हो।', 'wonder', .5, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a5a8a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: .4, dur: 5, reviews: [.4], rl: ['यही सही वक्त'], ghost: true, d: .6 }), PT.ink({ text: 'हल्की धुँधली', x: 1000, y: 520, size: 64, at: 3, dur: 1.2, col: '#bcd8ff', glow: 16, d: .9 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 960, 540, 1.0], [1, 980, 560, 1.1]]),

    S('एक दिन रुककर,', 'calm', .4, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a5a8a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: 0, dur: 1.8, reviews: [.12], rl: ['एक दिन'], ghost: true, d: .6 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 600, 560, 1.35], [1, 640, 540, 1.4]], { dur: 2.4 }),

    S('फिर कुछ दिन बाद,', 'calm', .4, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a5a8a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: 0, dur: 1.8, from: .12, reviews: [.12, .3], rl: ['एक दिन', 'कुछ दिन'], ghost: true, d: .6 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 700, 560, 1.3], [1, 860, 540, 1.35]], { dur: 2.4 }),

    S('और फिर एक हफ्ते बाद उसे खींचकर याद करो।', 'triumph', .55, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a5a8a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: 0, dur: 2.4, from: .3, reviews: [.12, .3, .6], rl: ['एक दिन', 'कुछ दिन', 'एक हफ्ता'], ghost: true, d: .6 }), PT.dust({ n: 36, col: '#ffe0a0', a: .55, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 1000, 560, 1.2], [1, 960, 540, 1.0]]),

    S('अगर तुरंत आसानी से याद आ रहा है,', 'hope', .4, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a5a8a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: 0, dur: 1.5, reviews: [.04], rl: ['तुरंत'], d: .6 }), PT.ink({ text: 'बहुत आसान लग रहा है', x: 1050, y: 280, size: 58, at: .6, dur: 1.2, col: '#d8f0ff', glow: 16, d: .9 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 900, 560, 1.0], [1, 620, 520, 1.35]]),

    S('तो तुमने जल्दी रिवाइज़ कर लिया।', 'scheme', .4, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#5a3a3a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: -9, from: .2, dur: 1, reviews: [.04], rl: ['तुरंत'], col: '#ff9a70', d: .6 }), PT.ink({ text: 'जल्दी हो गई', x: 1000, y: 280, size: 80, at: .3, dur: 1, col: '#ffb090', glow: 20, glowCol: '#ff5a30', d: .9 }), PT.dim({ a: .3 })],
      [], [[0, 640, 520, 1.35], [1, 800, 540, 1.1]], { dur: 2.6 }),

    S('और बिल्कुल खाली हो जाए, तो थोड़ा ज़्यादा इंतज़ार हो गया।', 'despair', .4, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a3a5a' }), PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: .2, dur: 4, reviews: [.9], rl: ['बहुत देर'], col: '#9aa8d0', d: .6 }), PT.ink({ text: 'सब खाली', x: 900, y: 300, size: 80, at: 2.2, dur: 1, col: '#a8b8e0', glow: 14, d: .9 }), PT.dim({ a: .3 })],
      [], [[0, 960, 540, 1.0], [1, 1200, 640, 1.3]]),

    S('अपने लिए वही बीच का गैप पकड़ो।', 'triumph', .55, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#8a6a3a' }), { d: .5, draw(g, t) { const k = clamp(t / 1); g.save(); g.fillStyle = 'rgba(255,220,130,.16)'; g.fillRect(360 + 1200 * .3, 300, 1200 * .2, 500); g.restore(); } }, PT.forgetCurve({ x: 360, y: 790, w: 1200, h: 470, t0: -9, from: .45, dur: 1, reviews: [.4], rl: ['बीच का गैप'], d: .6 }), PT.ink({ text: 'न बहुत जल्दी, न बहुत देर', x: 960, y: 220, size: 70, at: .6, dur: 1.6, col: '#ffe49a', glow: 22, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 36, col: '#ffe0a0', a: .55, d: .8 }), PT.dim({ a: .25 })],
      [], [[0, 960, 540, 1.0], [1, 960, 540, 1.12]]),

    /* ───────── 8. rule 3: interleaving ───────── */
    S('तीसरा नियम—एक जैसे सवालों में मत उलझो, मिक्स करके प्रैक्टिस करो।', 'power', .5, 'dip',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.numeral({ n: '३', at: .2 }), PT.tiles({ x: 960, y: 330, per: .12, rows: [{ label: 'एक जैसे', seq: 'AAAABBBBCCCC', at: .6, y: 330 }, { label: 'मिक्स', seq: 'ABCABCABCABC', at: 2.4, y: 640 }], d: .6 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 540, 1.05], [1, 960, 560, 1.0]]),

    S('ज़्यादातर किताबें और कोर्स एक ही तरह के दस सवाल लगातार करवाते हैं।', 'scheme', .4, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#5a3a3a' }), PT.tiles({ x: 960, y: 420, per: .35, cell: 124, rows: [{ label: 'दस एक जैसे सवाल', seq: 'AAAAAAAAAA', at: .4, y: 440 }], d: .6 }), PT.dim({ a: .25 })],
      [], [[0, 560, 540, 1.15], [1, 1360, 540, 1.15]]),

    S('तीसरे सवाल तक तुम्हें सवाल ढंग से पढ़ने की भी ज़रूरत नहीं पड़ती,', 'despair', .4, 'fade',
      () => [...tbl('i'), PT.desk(TABLE), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.streaks({ d: .7 }), PT.ink({ text: 'बिना पढ़े ही हल', x: 1300, y: 230, size: 80, at: 1, dur: 1.2, col: '#ffd0a0', glow: 16, d: .9 }), PT.dim({ a: .5 })],
      [aar({ x: 470, pose: 'pSitSlump', acts: [[.8, 'pSitWrite', .8], [2.4, 'pSitSlump', .8]], opt: { item: 'pen', lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 860, 540, 1.1], [1, 760, 440, 1.5]]),

    S('क्योंकि तुम्हारा दिमाग जान चुका होता है कि कौन सा फ़ॉर्मूला लगाना है।', 'scheme', .45, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#5a4a3a' }), PT.ink({ text: 'वही फ़ॉर्मूला', x: 960, y: 420, size: 140, at: .3, dur: 1.4, col: '#ffe0b0', glow: 30, glowCol: '#ff8a30', d: .9 }), PT.ink({ text: 'वही फ़ॉर्मूला', x: 960, y: 620, size: 100, at: 1.4, dur: 1.2, col: '#d8b890', d: .9 }), PT.ink({ text: 'वही फ़ॉर्मूला', x: 960, y: 780, size: 70, at: 2.4, dur: 1, col: '#a89070', d: .9 }), PT.dim({ a: .3 })],
      [], [[0, 960, 520, 1.0], [1, 960, 600, 1.15]]),

    S('इसे Interleaving से बदलो—', 'reveal', .6, 'flash',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a6a8a' }), PT.ink({ text: 'Interleaving', x: 960, y: 360, size: 160, at: .2, dur: 1.5, col: '#fff0c0', glow: 34, glowCol: '#ff9a30', d: .9 }), PT.tiles({ x: 960, y: 560, per: .1, rows: [{ label: '', seq: 'ABCABCABCABC', at: 1.2, y: 560 }], d: .6 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 540, 1.1], [1, 960, 540, 1.0]], { dur: 2.8 }),

    S('यानी अलग-अलग तरह के टॉपिक और सवाल एक साथ मिलाकर हल करो।', 'hope', .5, 'fade',
      () => [...tbl('i'), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE), PT.tiles({ x: 960, y: 190, per: .25, cell: 90, rows: [{ label: '', seq: 'ABCABCABC', at: .3, y: 190 }], d: .8 }), PT.dim({ a: .4 })],
      [kab({ x: 1450, flip: true, pose: 'pSitWork', acts: [[1, 'pSitWrite', 1], [3, 'pSitWork', 1], [4, 'pSitWrite', 1]], opt: { item: 'pen', lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 1100, 500, 1.2], [1, 1250, 520, 1.35]]),

    S('एक स्टडी में सातवीं क्लास के बच्चों को नौ हफ्तों तक ऐसे ही दो तरीकों से प्रैक्टिस कराई गई।', 'wonder', .4, 'dip',
      () => [...exam('c'), PT.weekDots({ n: 9, x: 960, y: 640, t0: .8, per: .5, label: 'नौ हफ्ते', d: .9 }), PT.dim({ a: .2 })],
      [sir({ x: 1500, y: 960, s: 1.1, flip: true, pose: 'pPoint', talk: true, opt: { lit: LIT.day, amb: '#6a5a48' } })],
      [[0, 1100, 560, 1.0], [1, 960, 520, 1.1]]),

    S('दो हफ्ते बाद जब बिना बताए टेस्ट हुआ,', 'reveal', .5, 'fade',
      () => [...exam('c'), PT.textPage({ x: 1000, y: 470, w: 520, h: 640, size: 46, lh: 80, lines: ['अचानक टेस्ट', '१.  ?', '२.  ?', '३.  ?'], typed: .4, per: .5, d: .6, rot: -.03 }), PT.ink({ text: 'बिना बताए', x: 700, y: 220, size: 100, at: 1, dur: 1, col: '#ff9a70', glow: 24, glowCol: '#ff4a20', d: .9 }), PT.dim({ a: .2 })],
      [sir({ x: 1500, y: 960, s: 1.1, flip: true, pose: 'pReach', opt: { lit: LIT.day, amb: '#6a5a48' } })],
      [[0, 1200, 520, 1.0], [1, 1000, 480, 1.3]]),

    S('तो मिक्स प्रैक्टिस करने वाले ग्रुप ने लगभग 72 प्रतिशत स्कोर किया—', 'triumph', .65, 'dip',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#2a6a5a' }), PT.groupBars({ x: 460, y: 800, w: 1000, h: 500, bw: 190, unit: '%', cols: ['#ffb040', '#58c8a8'], names: ['एक जैसी प्रैक्टिस', 'मिक्स प्रैक्टिस'], nameAt: .2, groups: [{ label: 'दो हफ्ते बाद', a: 0, b: .72, atA: 99, atB: .6 }], d: .6 }), PT.dust({ n: 30, col: '#bcffe8', a: .5, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 560, 1.0], [1, 1000, 540, 1.15]], { cues: [{ at: 2, snd: 'chime', v: .4 }] }),

    S('जबकि एक जैसी प्रैक्टिस करने वाला ग्रुप करीब 38 प्रतिशत पर अटक गया।', 'despair', .5, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#5a3a3a' }), PT.groupBars({ x: 460, y: 800, w: 1000, h: 500, bw: 190, unit: '%', cols: ['#ffb040', '#58c8a8'], names: ['एक जैसी प्रैक्टिस', 'मिक्स प्रैक्टिस'], nameAt: -1, groups: [{ label: 'दो हफ्ते बाद', a: .38, b: .72, atA: .5, atB: -9 }], d: .6 }), PT.dim({ a: .2 })],
      [], [[0, 1000, 540, 1.15], [1, 900, 580, 1.2]]),

    /* ───────── 9. rule 4: explain it ───────── */
    S('चौथा नियम—सब बंद करके खुद को समझाओ।', 'power', .5, 'dip',
      () => [...tbl('x'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE), PT.numeral({ n: '४', at: .2 }), PT.ink({ text: 'खुद को समझाओ', x: 1250, y: 250, size: 90, at: .8, dur: 1.2, col: '#ffe0a0', glow: 22, glowCol: '#ff9a30', d: .9 }), PT.dim({ a: .45 })],
      [aar({ x: 470, pose: 'pSitLook', talk: true, opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 860, 560, 1.1], [1, 780, 480, 1.3]]),

    S('किसी अच्छे टीचर की बात सुनकर लगता है—', 'calm', .35, 'fade',
      () => [...tbl('x'), PT.textPage({ x: 1500, y: 420, w: 520, h: 520, size: 38, lh: 64, paper: '#1f3a2c', ink: '#e8f0e0', ruled: false, lines: ['जड़ = Storage', 'पत्ते = Retrieval'], typed: .4, per: .8, d: .56, rot: .01 }), PT.chair({ x: 440, y: FY, s: 1.25 }), PT.dim({ a: .4 })],
      [aar({ x: 560, pose: 'pSitLook', opt: { lit: LIT.warm, amb: '#2a1a1c' } }), sir({ x: 1180, flip: true, pose: 'pPoint', talk: true, opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 900, 540, 1.0], [1, 1100, 500, 1.15]]),

    S('"वाह, मैं तो पूरा समझ गया!"', 'triumph', .55, 'cut',
      () => [...tbl('x'), PT.light({ x: 760, y: 400, r: 560, col: '#ffd890', a: .5, d: .9 }), PT.ink({ text: 'वाह! मैं तो पूरा समझ गया!', x: 960, y: 230, size: 84, at: .2, dur: 1.4, col: '#fff0c0', glow: 28, glowCol: '#ffa040', d: .9 }), PT.dust({ n: 40, col: '#ffe8b0', a: .65, d: .8 }), PT.dim({ a: .3 })],
      [aar({ x: 760, y: 960, s: 1.15, pose: 'pRelief', talk: true, opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 860, 520, 1.15], [1, 860, 470, 1.4]], { dur: 2.8 }),

    S('लेकिन किसी और की साफ बात समझ लेना और उसे खुद बोल पाना दो अलग चीज़ें हैं।', 'reveal', .5, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#4a3a7a' }), PT.cardRow({ cw: 560, y: 520, items: [{ text: 'समझ लेना', sub: 'आसान', icon: 'page', at: .4, col: '#8fd0ff', size: 56 }, { text: 'खुद बोल पाना', sub: 'मुश्किल', icon: 'play', at: 1.6, col: '#ffb060', size: 56 }], d: .85 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 540, 1.0], [1, 960, 540, 1.1]]),

    S('इसलिए नोट्स और स्क्रीन बंद करो,', 'calm', .4, 'fade',
      () => [...tbl('x'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE), PT.screenWin({ mode: 'tutorial', x: 1400, y: 360, w: 420, h: 250, alpha: [[0, 1], [1.4, 1], [2, 0]], d: .56 }), PT.textPage({ x: 1050, y: 440, w: 360, h: 340, size: 28, lh: 46, lines: PAGE.slice(0, 5), alpha: [[0, 1], [2.4, 1], [3, 0]], d: .56, rot: .04 }), PT.dim({ a: .45 })],
      [aar({ x: 470, pose: 'pSitBook', acts: [[1.4, 'pSitBack', 1]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 900, 520, 1.0], [1, 920, 500, 1.15]]),

    S('और उस टॉपिक को बिल्कुल सीधी भाषा में ऐसे समझाओ जैसे किसी दोस्त को बता रहे हो।', 'hope', .5, 'fade',
      () => [...tbl('x'), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk({ x: 410, y: FY, w: 880, s: 1.25, h: 318, col: '#5a3a28', items: [{ k: 'mug', x: 130 }, { k: 'mug', x: 760, col: '#c8a878' }] }), PT.hangLamp({ x: 960, y: 250 }), PT.light({ x: 960, y: 560, r: 760, col: '#ffc878', a: .28, d: .9 }), PT.dust({ n: 30, col: '#ffe0a0', a: .55, d: .8 }), PT.dim({ a: .35 })],
      [aar({ x: 470, pose: 'pSitLook', talk: true, acts: [[2, 'pSitWork', 1], [4, 'pSitLook', 1]], opt: { lit: LIT.warm, amb: '#2a1a1c' } }), kab({ x: 1450, flip: true, pose: 'pSitLook', acts: [[2.5, 'pSitBack', 1.2]], opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 700, 520, 1.3], [.5, 1220, 520, 1.3], [1, 960, 540, 1.05]]),

    S('जहाँ भी बोलते-बोलते तुम्हारे शब्द अटकने लगें—', 'scheme', .5, 'cut',
      () => [...tbl('x'), PT.stumble({ words: ['पौधा', 'जड़', 'से', 'पानी', 'खींचता', 'है', 'क्योंकि', '...'], stuck: 7, stuckAt: 3.4, y: 250, t0: .3, per: .42, size: 66, d: .9 }), PT.dim({ a: .4 })],
      [aar({ x: 700, y: 960, s: 1.15, pose: 'pLook', talk: true, acts: [[3.4, 'pBlank', 1]], opt: { lit: LIT.warm, amb: '#2a1a1c' } }), kab({ x: 1260, y: 960, s: 1.15, flip: true, pose: 'pWatch', opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 960, 520, 1.1], [1, 1000, 420, 1.35]]),

    S('समझ लेना ठीक वही हिस्सा अभी तक अधूरा था।', 'reveal', .55, 'cut',
      () => [...tbl('x'), PT.stumble({ words: ['पौधा', 'जड़', 'से', 'पानी', 'खींचता', 'है', 'क्योंकि', '...'], stuck: 7, stuckAt: .2, y: 250, t0: -9, per: 0, size: 66, d: .9 }), PT.ink({ text: 'यही हिस्सा अधूरा है', x: 960, y: 380, size: 80, at: .8, dur: 1.2, col: '#ffe49a', glow: 26, glowCol: '#ff9a30', d: .9 }), PT.dim({ a: .4 })],
      [aar({ x: 700, y: 960, s: 1.15, pose: 'pBlank', opt: { lit: LIT.warm, amb: '#2a1a1c' } }), kab({ x: 1260, y: 960, s: 1.15, flip: true, pose: 'pPoint', talk: true, opt: { lit: LIT.warm, amb: '#2a1a1c' } })],
      [[0, 1000, 420, 1.35], [1, 960, 500, 1.1]]),

    /* ───────── 10. rule 5: chunks ───────── */
    S('पाँचवाँ नियम—बिखरे तथ्य मत रटो, उन्हें कहानी या चंक्स में जोड़ो।', 'power', .5, 'dip',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.numeral({ n: '५', at: .2 }), PT.chunk({ n: 10, at: .3, gather: [3, 5.5], spread: 1500, spreadY: 520, y: 600, labels: ['४७', '१९', '८३', '२६', '७१', '५८', '३४', '९२', '१५', '६३'], name: 'कहानी = एक Chunk', d: .6 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 560, 1.0], [1, 960, 560, 1.1]]),

    S('दस अलग-अलग आँकड़ों को अकेले-अकेले ढोना भारी होता है।', 'dread', .5, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#5a3a4a' }), PT.chunk({ n: 10, at: .1, spread: 1100, spreadY: 300, y: 330, labels: ['४७', '१९', '८३', '२६', '७१', '५८', '३४', '९२', '१५', '६३'], d: .8 }), PT.dim({ a: .3 })],
      [aar({ x: 960, y: 990, s: 1.2, pose: 'pTired', opt: { lit: LIT.cold, amb: '#10163a' } })],
      [[0, 960, 600, 1.0], [1, 960, 620, 1.2]], { shake: .4 }),

    S('लेकिन जैसे ही तुम उन्हें एक कहानी, कारण या पैटर्न से जोड़ देते हो—', 'hope', .55, 'fade',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#8a6a3a' }), PT.chunk({ n: 10, at: 0, gather: [1, 4.8], spread: 1500, spreadY: 500, y: 500, labels: ['४७', '१९', '८३', '२६', '७१', '५८', '३४', '९२', '१५', '६३'], d: .8 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [kab({ x: 960, y: 1020, s: 1.1, pose: 'pReachUp', opt: { lit: LIT.dawn, amb: '#10163a' } })],
      [[0, 960, 600, 1.0], [1, 960, 560, 1.15]]),

    S('वो दस टुकड़े एक अकेले Chunk में बदल जाते हैं।', 'triumph', .65, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#8a6a3a' }), PT.chunk({ n: 10, at: -1, gather: [-9, -8], y: 500, name: 'Chunk', d: .8 }), PT.dust({ n: 40, col: '#ffe0a0', a: .6, d: .8 })],
      [kab({ x: 960, y: 1040, s: 1.0, pose: 'pRelief', opt: { lit: LIT.dawn, amb: '#10163a' } })],
      [[0, 960, 560, 1.4], [1, 960, 540, 1.0]], { cues: [{ at: .3, snd: 'chime', v: .5 }] }),

    S('और एक जुड़ा हुआ विचार दबाव में भी बहुत आसानी से याद आता है।', 'triumph', .6, 'fade',
      () => [...exam('c'), PT.desk({ x: 760, y: FY, w: 520, s: 1.25, col: '#7a5a3a', items: [{ k: 'paper', x: 150 }] }), PT.chair({ x: 600, y: FY, s: 1.25 }), PT.light({ x: 900, y: 250, r: 300, col: '#ffd070', a: .3, d: .9 }), PT.chunk({ n: 10, at: -1, gather: [-9, -8], x: 900, y: 230, name: '', d: .8 }), PT.dim({ a: .15 })],
      [kab({ x: 640, pose: 'pSitWrite', opt: { item: 'pen', lit: LIT.day, amb: '#6a5a48' } })],
      [[0, 900, 520, 1.1], [1, 760, 440, 1.35]]),

    /* ───────── 11. the map, then the change ───────── */
    S('एक साथ देखो तो पूरा नक्शा बिल्कुल साफ है—', 'wonder', .5, 'dip',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 690, at: [.5, 1, 1.5, 2, 2.5], d: .8 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 600, 1.0], [1, 960, 560, 1.12]]),

    S('दोबारा पढ़ने के बजाय बिना देखे याद करो,', 'power', .5, 'cut',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 690, at: [.4, null, null, null, null], labels: [['१', 'बिना देखे याद'], null, null, null, null], d: .8 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 520, 620, 1.2], [1, 400, 640, 1.7]], { dur: 3 }),

    S('एक ही दिन में रटने के बजाय गैप रखो,', 'power', .5, 'cut',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 690, at: [-9, .4, null, null, null], labels: [['१', 'बिना देखे याद'], ['२', 'गैप रखो'], null, null, null], d: .8 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 560, 620, 1.2], [1, 660, 640, 1.7]], { dur: 3 }),

    S('ब्लॉक में नहीं मिक्स प्रैक्टिस करो,', 'power', .5, 'cut',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 690, at: [-9, -9, .4, null, null], labels: [['१', 'बिना देखे याद'], ['२', 'गैप रखो'], ['३', 'मिक्स करो'], null, null], d: .8 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 760, 620, 1.2], [1, 960, 640, 1.7]], { dur: 3 }),

    S('बंद किताब के साथ खुद को समझाओ,', 'power', .55, 'cut',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 690, at: [-9, -9, -9, .4, null], labels: [['१', 'बिना देखे याद'], ['२', 'गैप रखो'], ['३', 'मिक्स करो'], ['४', 'खुद समझाओ'], null], d: .8 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 1060, 620, 1.2], [1, 1260, 640, 1.7]], { dur: 3 }),

    S('और बिखरे तथ्यों को जोड़कर कहानी बनाओ।', 'triumph', .65, 'cut',
      () => [...voidNight({ gx: 960, gy: 700, gc: '#8a6a3a' }), PT.candleRow({ xs: [360, 660, 960, 1260, 1560], y: 690, at: [-9, -9, -9, -9, .4], labels: [['१', 'बिना देखे याद'], ['२', 'गैप रखो'], ['३', 'मिक्स करो'], ['४', 'खुद समझाओ'], ['५', 'कहानी बनाओ']], d: .8 }), PT.dust({ n: 50, col: '#ffe8b0', a: .7, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 1360, 620, 1.2], [.6, 1560, 640, 1.6], [1, 960, 560, 1.0]], { dur: 3.4, cues: [{ at: .4, snd: 'chime', v: .5 }] }),

    S('जब तुम कुछ हफ्तों तक इस तरीके से पढ़ाई', 'hope', .5, 'dip',
      () => [PT.sky('wk', [[0, '#05071a'], [.6, '#16204a'], [1, '#3a3a6a']], { glows: [[900, 600, 900, '#6a7ac0', .3, .5]] }), PT.stars('wks', { seed: 5, h: 800 }), PT.moon({ x: [[0, 300], [6, 1620]], y: [[0, 420], [3, 200], [6, 420]], phase: [[0, 0], [6.4, 4.2, 'lin']], r: 80, d: .05 }), PT.hills({ y: 800, amp: 130, c1: '#0e1432', c2: '#05071a', d: .2, seed: 4 }), PT.tree({ x: 1160, y: 760, s: .9, crown: [[0, .5], [6, .9]], roots: [[0, .3], [6, 1]], fruit: [[3, 0], [6, 1]], d: .55 }), PT.weekDots({ n: 6, x: 960, y: 140, t0: .6, per: .9, label: '', d: .9 }), PT.dust({ n: 24, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 600, y: 762, s: .8, pose: 'pCross', opt: { lit: LIT.cold, amb: '#10163a' } })],
      [[0, 900, 560, 1.0], [1, 1000, 520, 1.15]]),

    S('या कोई नई स्किल सीखोगे,', 'triumph', .5, 'fade',
      () => [...office('e'), PT.desk({ x: 560, y: FY, w: 900, s: 1.25, col: '#5a5a66', items: [{ k: 'mug', x: 80 }] }), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.screenWin({ mode: 'code', x: 1030, y: 400, w: 700, h: 400, typed: .4, code: ['अपना पहला प्रोजेक्ट', 'बिना ट्यूटोरियल के', 'सब याद से बना'], d: .56 }), PT.absorb({ from: [600, 360], to: [900, 380], n: 30, d: .8 }), PT.dim({ a: .1 })],
      [aar({ x: 500, pose: 'pSitWork', acts: [[.6, 'pSitWrite', 1]], opt: { lit: LIT.cold, amb: '#1a2438' } })],
      [[0, 900, 540, 1.0], [1, 1000, 450, 1.3]], { dur: 3 }),

    S('तो आसपास के लोग हैरान होकर कहेंगे—', 'wonder', .5, 'fade',
      () => [...office('e'), PT.desk({ x: 340, y: FY, w: 720, s: 1.25, col: '#5a5a66', items: [{ k: 'mug', x: 80 }] }), PT.chair({ x: 340, y: FY, s: 1.25 }), PT.screenWin({ mode: 'code', x: 780, y: 400, w: 520, h: 330, typed: -9, code: ['अपना पहला प्रोजेक्ट', 'सब याद से बना'], d: .56 }), PT.dim({ a: .1 })],
      [aar({ x: 380, pose: 'pSitWrite', opt: { lit: LIT.cold, amb: '#1a2438' } }), kab({ x: 1350, y: 960, s: 1.1, flip: true, pose: 'pWatch', opt: { lit: LIT.cold, amb: '#1a2438' } }), sir({ x: 1650, y: 960, s: 1.1, flip: true, pose: 'pLook', opt: { lit: LIT.cold, amb: '#1a2438' } })],
      [[0, 700, 540, 1.0], [1, 1100, 520, 1.15]]),

    S('"यार, तुम्हारा दिमाग तो वाकई तेज़ है!"', 'triumph', .55, 'cut',
      () => [...office('e'), PT.light({ x: 1350, y: 400, r: 500, col: '#ffe0a0', a: .4, d: .9 }), PT.ink({ text: 'यार, तुम्हारा दिमाग तो वाकई तेज़ है!', x: 1100, y: 190, size: 70, at: .2, dur: 1.6, col: '#fff0c0', glow: 24, glowCol: '#ffa040', d: .9 }), PT.dim({ a: .15 })],
      [kab({ x: 1350, y: 960, s: 1.15, flip: true, pose: 'pPoint', talk: true, opt: { lit: LIT.cold, amb: '#1a2438' } }), aar({ x: 700, y: 960, s: 1.15, pose: 'pRelief', opt: { lit: LIT.cold, amb: '#1a2438' } })],
      [[0, 1050, 480, 1.05], [1, 1150, 420, 1.2]], { dur: 3.4 }),

    S('तब बस मुस्कुरा देना।', 'calm', .35, 'fade',
      () => [...meadow('s'), PT.light({ x: 1100, y: 420, r: 520, col: '#ffd890', a: .5, d: .9 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .1 })],
      [aar({ x: 960, y: 960, s: 1.2, pose: 'pRelief', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 960, 420, 1.4], [1, 940, 290, 2.1]], { dur: 2.6 }),

    S('क्योंकि अब तुम्हें असली राज़ पता है—', 'reveal', .55, 'fade',
      () => [...dawn('end'), PT.tree({ x: 960, y: 640, s: .9, crown: .98, roots: [[0, .9], [3, 1]], fruit: 1, d: .55 }), PT.absorb({ from: [960, 900], to: [960, 440], n: 36, d: .8 }), PT.dust({ n: 30, col: '#ffe0a0', a: .55, d: .8 })],
      [], [[0, 960, 880, 1.15], [.6, 960, 500, 1.0], [1, 960, 460, 1.0]]),

    S('कोई तेज़ पैदा नहीं होता,', 'wonder', .45, 'fade',
      () => [...dawn('tr3'), PT.mountain({ rocks: 18, d: .5 }), PT.ink({ text: 'कोई तेज़ पैदा नहीं होता', x: 960, y: 220, size: 90, at: .4, dur: 1.8, col: '#fff0c0', glow: 24, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 })],
      [], [[0, 900, 600, 1.0], [1, 1300, 440, 1.2]], { dur: 2.8 }),

    S('बस सही तरीके से सीखने की आदत बनानी पड़ती है।', 'triumph', .65, 'fade',
      () => [...dawn('tr4'), PT.mountain({ rocks: 18, d: .5 }), PT.dust({ n: 50, col: '#ffe0a0', a: .65, vy: -30, d: .8 })],
      [aar(Object.assign({ s: 1.0, walk: 1, walkSpeed: .5, pose: 'pStand', opt: { lit: LIT.dawn, amb: '#2a3040' } }, climb(300, 1250, 6))), kab(Object.assign({ s: 1.0, walk: 1, walkSpeed: .5, pose: 'pStand', opt: { lit: LIT.dawn, amb: '#2a3040' } }, climb(120, 1070, 6)))],
      [[0, 500, 700, 1.1], [1, 1300, 440, 1.2]]),

    /* ───────── 12. the comment question ───────── */
    S('अब कमेंट में ईमानदारी से लिखना—', 'calm', .35, 'dip',
      () => [...lib('z'), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 540, on: 1 }, { k: 'mug', x: 90 }] }), PT.chair({ x: 660, y: FY, s: 1.25 }), PT.light({ x: 1100, y: 440, r: 620, col: '#ffc878', a: .3, flicker: true, d: .9 }), PT.ink({ text: 'ईमानदारी से', x: 1280, y: 250, size: 80, at: .6, dur: 1.2, col: '#ffe0a0', glow: 22, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 26, col: '#ffe0a0', a: .5 }), PT.dim({ a: .45 })],
      [aar({ x: 700, pose: 'pSitPhone', opt: { item: 'phone', phoneGlow: .6, lit: LIT.lamp, amb: '#101a3a' } })],
      [[0, 800, 560, 1.2], [1, 960, 520, 1.1]]),

    S('तुम अपनी कौन सी पुरानी "आरामदायक" आदत सबसे पहले छोड़ने वाले हो:', 'wonder', .4, 'fade',
      () => [...dawn('q'), PT.mountain({ rocks: 18, slide: true, d: .5 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 })],
      [aar({ x: 900, y: PT.trailY(900) + 24, s: .8, pose: 'pLook', opt: { item: 'marker', lit: LIT.dawn, amb: '#2a3040' } })],
      [[0, 1000, 520, 1.0], [1, 900, 560, 1.1]]),

    S('नोट्स हाईलाइट करना,', 'wonder', .4, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.cardRow({ y: 540, items: [{ text: 'नोट्स हाईलाइट करना', icon: 'mark', at: .3, col: '#ffe84a', size: 38 }, { text: 'एक ही पन्ना बार-बार', icon: 'page', at: 99, col: '#8fd0ff', size: 38 }, { text: 'लगातार ट्यूटोरियल', icon: 'play', at: 99, col: '#ff7a60', size: 38 }], d: .85 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 960, 540, 1.0], [1, 580, 540, 1.5]], { dur: 2.4 }),

    S('एक ही पन्ना बार-बार पढ़ना,', 'wonder', .4, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.cardRow({ y: 540, items: [{ text: 'नोट्स हाईलाइट करना', icon: 'mark', at: -9, col: '#ffe84a', size: 38 }, { text: 'एक ही पन्ना बार-बार', icon: 'page', at: .3, col: '#8fd0ff', size: 38 }, { text: 'लगातार ट्यूटोरियल', icon: 'play', at: 99, col: '#ff7a60', size: 38 }], d: .85 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 700, 540, 1.3], [1, 960, 540, 1.5]], { dur: 2.4 }),

    S('या लगातार ट्यूटोरियल देखते रहना?', 'wonder', .45, 'cut',
      () => [...voidNight({ gx: 960, gy: 600, gc: '#3a4a8a' }), PT.cardRow({ y: 540, items: [{ text: 'नोट्स हाईलाइट करना', icon: 'mark', at: -9, col: '#ffe84a', size: 38 }, { text: 'एक ही पन्ना बार-बार', icon: 'page', at: -9, col: '#8fd0ff', size: 38 }, { text: 'लगातार ट्यूटोरियल', icon: 'play', at: .3, col: '#ff7a60', size: 38 }], d: .85 }), PT.dust({ n: 24, col: '#bcd8ff', a: .45, d: .8 }), PT.dim({ a: .2 })],
      [], [[0, 1300, 540, 1.4], [1, 960, 540, 1.0]], { dur: 2.6 }),

    S('ऐसे ही काम के, आसान और साइंटिफिक एनिमेटेड वीडियो के लिए चैनल को सब्सक्राइब कर लेना।', 'hope', .4, 'fade',
      () => [...dawn('fin'), PT.tree({ x: 1200, y: 760, s: .85, crown: .98, roots: 1, fruit: 1, soil: true, d: .55 }), PT.ink({ text: 'सब्सक्राइब', x: 520, y: 250, size: 80, at: 3, dur: 1.4, col: '#fff0c0', glow: 22, glowCol: '#ff9a30', d: .9 }), PT.dust({ n: 30, col: '#ffe0a0', a: .55, d: .8 })],
      [aar({ x: 640, y: 762, s: .8, pose: 'pCross', opt: { lit: LIT.dawn, amb: '#3a3048' } }), kab({ x: 860, y: 762, s: .8, pose: 'pCross', opt: { lit: LIT.dawn, amb: '#3a3048' } })],
      [[0, 900, 560, 1.0], [1, 960, 500, 1.18]]),

    S('मिलते हैं अगले वीडियो में।', 'calm', .3, 'fade',
      () => [...dawn('bye'), PT.mountain({ rocks: 18, d: .5 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 })],
      [aar(Object.assign({ s: 1.0, walk: 1, walkSpeed: .45, pose: 'pStand', acts: [[3, 'pRelief', 1]], opt: { lit: LIT.dawn, amb: '#2a3040' } }, climb(900, 1450, 3.2)))],
      [[0, 1100, 560, 1.15], [1, 1200, 480, 1.0]], { dur: 3.4 }),
  ]
};
VIDEO3(STORY);
