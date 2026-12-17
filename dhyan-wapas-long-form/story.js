/* "ध्यान वापस लीजिए" (attention / Shiny Object Syndrome). Long-form 16:9 on engine3 + the PAINTED pack (Dec 2026).
   Look: oil-paint filter + canvas texture on everything (VIDEO3 paint:{}), painted profile figures (Ira, Kabir) with a real skeleton, no music (owner adds his own).
   Visual idea: attention is a flame. It is split into a hundred flames (moths chase every bright lamp), and four habits gather it back into one steady light.
   Arc: phone glow -> the table and the cinema beam -> shiny objects (moths) -> the cost (loop, drain) -> four habits -> one steady flame among a restless world. */
const WARM = { x: -.6, y: -.5, col: '#ffb870', k: .55 }, COLD = { x: 1, y: -.2, col: '#9fd8ff', k: .75 }, RIM = { x: -1, y: -.35, col: '#ffcf90', k: .85 }, DAWN = { x: 1, y: -.2, col: '#ffd7a0', k: .6 };
const FY = 950; /* feet line of the people in rooms */
const ira = (o) => Object.assign({ c: CAST.ira, y: FY, s: 1.25 }, o), kabir = (o) => Object.assign({ c: CAST.kabir, y: FY, s: 1.25 }, o);
const nightRoom = (o = {}) => [PT.room('nr' + (o.k || ''), { wall: o.wall || ['#0c1124', '#1a2040'], floor: ['#241c2c', '#0c0810'], win: o.win === false ? null : { x: 1180, y: 120, w: 520, h: 430, sky: o.sky || ['#0a1030', '#3a3a70'], moon: o.moon !== false, frame: o.frame }, shelf: o.shelf === false ? null : { x: 130, y: 400, w: 440 }, plant: { x: 1800, y: 770 }, seed: 3 })];
const screens = (n, seed) => PT.cards({ n, seed, area: [200, 100, 1800, 700], d: .8, spread: 4, a: .75 });
const tableRoom = (o = {}) => [PT.room('tbl' + (o.cold || ''), { wall: o.cold ? ['#12142a', '#262a48'] : ['#2a1c1a', '#4a3228'], floor: ['#3a2418', '#140c08'], shelf: { x: 120, y: 360, w: 360 }, plant: { x: 1790, y: 770 }, curtain: { x: 1480, y: 0, w: 440, h: 800, col: '#6a2a2a' }, seed: 5 })];
const TABLE = (book) => ({ x: 410, y: FY, w: 880, s: 1.25, h: 318, col: '#5a3a28', items: [{ k: 'openbook', x: 440 }, { k: 'mug', x: 130 }, { k: 'mug', x: 760, col: '#c8a878' }] });
const voidNight = (o = {}) => [PT.sky('vn', [[0, '#05071a'], [.6, '#10183a'], [1, '#1c2448']], { glows: [[o.gx ?? 1100, o.gy ?? 700, 900, o.gc || '#3a4a8a', .35, .5]] }), PT.stars('vns', { seed: 6, h: 800 }), PT.hills({ y: 820, amp: 120, c1: '#0c1128', c2: '#05071a', d: .15, seed: 2 }), PT.ground('vng', 900, '#0c1028', '#04060f', { d: .45, rim: o.rim || '#3a4a8a', rimA: .3 })];
const deskScene = (o = {}) => [...nightRoom({ k: o.k || '' }), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: o.items || [] }), PT.chair({ x: 660, y: FY, s: 1.25 })];
const SITX = 660;
const L1 = ['बिजली का बिल भरना', 'जिम फिर से शुरू करना', 'वो ऑनलाइन कोर्स', 'अपनी पहली किताब पूरी करना', 'माँ को फ़ोन करना', 'नया बिज़नेस आइडिया', 'रील एडिट करना सीखना'];
const dayNook = (o = {}) => [PT.room('nook' + (o.k || ''), { wall: ['#d8c4a0', '#b89a74'], floor: ['#8a6a48', '#4a3422'], win: { x: 1140, y: 90, w: 600, h: 500, sky: ['#8ac4ec', '#f6e8c0'], lights: false, frame: '#6a4a30' }, shelf: { x: 130, y: 400, w: 420 }, plant: { x: 1840, y: 780 }, seed: 11 }), PT.shaft('nsh' + (o.k || ''), { x0: 1180, y0: 140, w0: 480, x1: 640, y1: 1000, w1: 700, col: '#fff0c0', a: .34, d: .35 })];
const studio = (o = {}) => [PT.room('stu' + (o.k || ''), { wall: ['#3a2a28', '#5a463a'], floor: ['#4a3422', '#1a1008'], win: { x: 1260, y: 110, w: 460, h: 420, sky: ['#6a7ab0', '#f0c890'], lights: false, moon: false, frame: '#3a2a22' }, shelf: { x: 120, y: 330, w: 300 }, seed: 14 }), PT.shaft('stsh' + (o.k || ''), { x0: 1300, y0: 130, w0: 380, x1: 700, y1: 1000, w1: 600, col: '#ffd890', a: .3, d: .35 })];
const EAS = (progs) => [[330, 960, .95], [720, 960, .95], [1110, 960, .95]].map(([x, y, s], i) => PT.easel({ x, y, s, prog: progs[i], kind: i, d: .55 }));
const STORY = {
  title: 'ध्यान वापस लीजिए', ending: 3.4, fadeIn: 1.6, capCurrent: true, handheld: 1, music: false, lang: 'hi',
  paint: { radius: 2, tex: .55, mix: .93, sat: 1.05, contrast: 1.05, seed: 17 },
  shots: [
    /* ───────── 1. the glow of a phone in a dark room ───────── */
    { line: 'पिछले पाँच मिनट में क्या आपने कुछ नया देखे बिना एक भी काम पूरा किया है?', mood: 'calm', energy: .2, tr: 'cut',
      layers: () => [...nightRoom(), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 560, on: 0 }, { k: 'mug', x: 120 }] }), PT.chair({ x: 660, y: FY, s: 1.25 }), PT.light({ x: 740, y: 400, r: 560, col: '#8fd0ff', a: .32, flicker: true, d: .9 }), PT.dust({ n: 26, col: '#9fd8ff', a: .55 }), PT.dim({ a: .6 })],
      cast: [ira({ x: 700, pose: 'pSitPhone', talk: false, opt: { item: 'phone', lit: COLD, amb: '#10163a', shadow: false } })],
      cam: { keys: [[0, 760, 420, 2.7, 'io'], [8.6, 960, 560, 1.06, 'io']] } },

    { line: 'सच बताना—शायद ये वीडियो सुनते हुए भी आपकी उंगली कमेंट्स खोलने के लिए मचल रही होगी।', mood: 'wonder', energy: .3, tr: 'dip',
      layers: () => [PT.vgrad ? { d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#121a30']]); } } : null, PT.thumbPhone({ thumb: [[0, 0], [3.8, .78], [6.2, .93], [8, .88]] }), PT.dust({ n: 30, col: '#9fd8ff', a: .5 }), PT.dim({ a: .55 })].filter(Boolean),
      cast: [], cam: { keys: [[0, 1100, 620, 1.0, 'io'], [8, 1340, 760, 1.5, 'io']] } },

    { line: 'और यही असली दिक्कत है।', mood: 'dread', energy: .4, tr: 'fade', dur: 2.8,
      layers: () => [...nightRoom({ k: 'b' }), PT.light({ x: 760, y: 470, r: 420, col: '#8fd0ff', a: .2, d: .9 }), PT.dim({ a: .75 })],
      cast: [ira({ x: 880, y: 1250, pose: 'pStand', acts: [[0, 'pBlank', 1.2]], opt: { lit: COLD, amb: '#10163a', shadow: false }, s: 1.5 })], cam: { keys: [[0, 900, 330, 1.5, 'io'], [3, 930, 270, 2.0, 'io']] } },

    { line: 'आपके पास वक्त है, दिमाग है, और सपने भी बड़े हैं।', mood: 'hope', energy: .35, tr: 'fade',
      layers: () => [PT.sky('sk1', [[0, '#080c24'], [.55, '#1e2a5a'], [1, '#6a4a6a']], { glows: [[1300, 780, 900, '#ff9a5a', .35, .5]] }), PT.stars('st1', { seed: 3, h: 700 }), PT.skyline('sl1', { y: 860, h: 300, col: '#0a0e22', seed: 4, glow: '#ffa060', d: .12 }), PT.ground('gr1', 880, '#10142a', '#06081a', { d: .45, rim: '#ffb070', rimA: .25 }), PT.absorb({ from: [860, 600], to: [1500, 120], n: 50, d: .8 }), PT.dust({ n: 40, col: '#ffe0a0', a: .6, vy: -26, d: .8 })],
      cast: [ira({ x: 860, y: 930, pose: 'pLookUp', opt: { lit: RIM, amb: '#1a2048', shadow: true }, s: 1.15 })],
      cam: { keys: [[0, 900, 600, 1.1, 'io'], [6.5, 1080, 400, 1.25, 'io']] } },

    { line: 'फिर भी पिछले कई महीनों से ज़िंदगी लगभग वहीं खड़ी है—', mood: 'despair', energy: .4, tr: 'fade',
      layers: () => [PT.sky('sk1', [[0, '#080c24'], [.55, '#1e2a5a'], [1, '#6a4a6a']], { glows: [[1300, 780, 900, '#ff9a5a', .35, .5]] }), PT.stars('st1', { seed: 3, h: 700 }), PT.moon({ x: [[0, 300], [6, 1500]], y: [[0, 520], [3, 200], [6, 460]], phase: [[0, 0], [6.2, 4.2, 'lin']], r: 68 }), PT.skyline('sl1', { y: 860, h: 300, col: '#0a0e22', seed: 4, glow: '#ffa060', d: .12 }), PT.ground('gr1', 880, '#10142a', '#06081a', { d: .45, rim: '#ffb070', rimA: .25 }), PT.dim({ a: .45 })],
      cast: [ira({ x: 900, y: 930, pose: 'pBlank', opt: { lit: RIM, amb: '#1a2048' }, s: 1.15 })],
      cam: { keys: [[0, 900, 560, 1.0], [6.2, 900, 560, 1.12]] } },

    { line: 'क्योंकि आपका ध्यान अब आपका नहीं रहा।', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [PT.sky('sk1', [[0, '#080c24'], [.55, '#1e2a5a'], [1, '#6a4a6a']], { glows: [[1300, 780, 900, '#ff9a5a', .35, .5]] }), PT.stars('st1', { seed: 3, h: 700 }), PT.skyline('sl1', { y: 860, h: 300, col: '#0a0e22', seed: 4, glow: '#ffa060', d: .12 }), PT.ground('gr1', 880, '#10142a', '#06081a', { d: .45, rim: '#ffb070', rimA: .25 }), PT.cards({ n: 14, seed: 4, area: [300, 60, 1700, 380], t0: .4, rise: -26, d: .8, spread: 2.4, a: .8 }), PT.threads({ from: [905, 500], to: [980, 220, 1300, 320], n: 12, t0: .3, dur: 2.2, d: .78 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 900, y: 930, pose: 'pLookUp', acts: [[2.4, 'pTired', 1.6]], opt: { lit: RIM, amb: '#1a2048' }, s: 1.15 })],
      cam: { keys: [[0, 900, 480, 1.25, 'io'], [5, 940, 360, 1.05, 'io']] } },

    /* ───────── 2. one table, one book, two worlds ───────── */
    { line: 'एक सीधा दृश्य सोचिए।', mood: 'calm', energy: .2, tr: 'dip', dur: 2.6,
      layers: () => [...tableRoom(), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .55 })],
      cast: [], cam: { keys: [[0, 960, 640, 1.25, 'io'], [3.2, 960, 560, 1.0, 'io']] } },

    { line: 'एक ही मेज़ पर, एक ही किताब खोलकर दो लोग बैठे हैं।', mood: 'wonder', energy: .3, tr: 'fade',
      layers: () => [...tableRoom(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 470, pose: 'pSitWork', opt: { lit: WARM, amb: '#2a1a1c' } }), kabir({ x: 1450, flip: true, pose: 'pSitWork', opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 960, 520, 1.0, 'io'], [5, 960, 540, 1.16, 'io']] } },

    { line: 'एक उसे गहराई से समझ रहा है,', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [...tableRoom(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250 }), PT.absorb({ from: [930, 540], to: [575, 330], n: 26, d: .8 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 470, pose: 'pSitWork', acts: [[1, 'pSitWrite', 1.4]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 700, 470, 1.5, 'io'], [4.4, 640, 430, 1.9, 'io']] } },

    { line: 'और दूसरा कल रात की किसी बहस में खोया है।', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [...tableRoom({ cold: 1 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250, a: .3 }), PT.thoughtStorm({ x: 1250, y: 150, s: 1.1, fade: [.5, 1.5] }), PT.light({ x: 1330, y: 360, r: 520, col: '#4a6aff', a: .2, flicker: true, d: .9 }), PT.dim({ a: .62 })],
      cast: [kabir({ x: 1450, flip: true, pose: 'pSitWork', acts: [[.6, 'pSitLost', 1.2]], opt: { lit: { x: 1, y: -.3, col: '#8aa0ff', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 1350, 400, 1.45, 'io'], [5, 1290, 330, 1.2, 'io']] } },

    { line: 'जगह वही, समय वही—पर दोनों की दुनिया बिल्कुल अलग।', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [...tableRoom(), PT.clipX(PT.storm({ x0: 960, x1: 1920, d: .06 }), 960, 1920), { d: .07, draw(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(930, 0, 990, 0); gr.addColorStop(0, 'rgba(255,220,150,0)'); gr.addColorStop(.5, `rgba(255,226,170,${.5 + .15 * Math.sin(t * 2)})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(930, 0, 60, 1080); g.restore(); } }, PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250, a: .35 }), PT.dust({ n: 30, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 470, pose: 'pSitWrite', opt: { lit: WARM, amb: '#2a1a1c' } }), kabir({ x: 1450, flip: true, pose: 'pSitLost', opt: { lit: { x: 1, y: -.3, col: '#8aa0ff', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 960, 560, 1.25, 'io'], [6, 960, 520, 1.0, 'io']] } },

    /* ───────── 3. the film: attention makes it real ───────── */
    { line: 'जैसे दो घंटे की फिल्म देखते वक्त वह हमें असली लगती है,', mood: 'wonder', energy: .4, tr: 'fade',
      layers: () => [PT.cinema(), PT.projBeam(), PT.heads({ rows: 2, y: 930 }), PT.dust({ n: 30, col: '#fff0c8', a: .5, d: .8, vy: -4 }), PT.dim({ a: .55, y: 400 })],
      cast: [], cam: { keys: [[0, 960, 640, 1.0, 'io'], [6.2, 960, 420, 1.55, 'io']] } },

    { line: 'क्योंकि पूरा ध्यान वहीं अटका होता है।', mood: 'wonder', energy: .45, tr: 'fade',
      layers: () => [PT.cinema(), PT.projBeam(), PT.light({ x: 1100, y: 480, r: 900, col: '#ffe0b0', a: .28, flicker: true, d: .9 }), PT.heads({ rows: 1, y: 1160, seed: 8 }), PT.dim({ a: .6, x: 1000, y: 480 })],
      cast: [ira({ x: 640, y: 1250, s: 1.35, pose: 'pSitLook', acts: [[1.5, 'pLook', 1.2]], opt: { lit: { x: 1, y: -.2, col: '#ffe4b0', k: .95 }, amb: '#1a1428', shadow: false } })],
      cam: { keys: [[0, 740, 520, 1.5, 'io'], [4, 780, 440, 2.1, 'io']] } },

    /* the lantern beam: what the light touches becomes real */
    { line: 'जिस चीज़ पर आपका ध्यान जाता है, वही आपकी असलियत बन जाती है—', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [...voidNight({ gx: 1300, gy: 560, gc: '#6a5a8a' }), PT.beam({ key: 'village', x: 770, y: 500, ang: [[0, -16], [2.6, -3], [5.6, 7], [8.4, -2]], spread: 15, len: 1350, grow: [.2, 1.6], d: .3 }), PT.lantern({ x: 770, y: 500, s: .9, flame: 1, d: .7, glow: 1.6 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .55 })],
      cast: [ira({ x: 480, y: 1020, s: 1.1, pose: 'pReach', opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .9 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 860, 560, 1.0, 'io'], [8.6, 1080, 520, 1.2, 'io']] } },

    { line: 'और हमने इसे दिन भर में सौ टुकड़ों में बाँट दिया है।', mood: 'dread', energy: .6, tr: 'flash', trDur: .35,
      layers: () => [...voidNight({ gx: 1100, gy: 500, gc: '#6a4a3a' }), PT.lantern({ x: 770, y: 500, s: .9, flame: 0, d: .7 }), PT.flameSwarm({ x: 770, y: 536, t0: .5, n: 80, s: 1, d: .8, fadeEnd: 4 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 480, y: 1020, s: 1.1, pose: 'pReach', acts: [[.7, 'pLook', 1.2], [2.6, 'pTired', 1.6]], opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .9 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 800, 520, 1.5, 'snap'], [6.2, 1000, 480, 1.0, 'io']] } },

    /* ───────── 4. apps, books, and the moths ───────── */
    { line: 'अपना फोन देखिए—कितने ऐप ऐसे हैं जो जोश में डाउनलोड किए गए, पर अब कोई नहीं खोलता?', mood: 'scheme', energy: .4, tr: 'dip',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#101830']]); } }, PT.appGrid({ dust: 1.5 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 380, 1.4, 'io'], [8.2, 960, 700, 1.15, 'io']] } },

    { line: 'कितनी किताबें चार पन्ने पढ़कर बंद हो गईं?', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [...nightRoom({ k: 'bk', win: false, shelf: false }), PT.bookStack({ x: 340, y: 880 }), PT.ink({ text: '४', x: 960, y: 250, size: 210, at: 2.2, dur: 1.2, col: '#f4dc9a', glow: 26, glowCol: '#ffb060' }), PT.light({ x: 960, y: 500, r: 800, col: '#ffc880', a: .22, d: .9 }), PT.dust({ n: 40, col: '#c8c0a8', a: .5, d: .8, vy: 8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 700, 600, 1.2, 'io'], [5.4, 1000, 520, 1.0, 'io']] } },

    { line: 'शुरू में हर नई चीज़ अच्छी लगती है।', mood: 'wonder', energy: .45, tr: 'fade',
      layers: () => [...nightRoom({ k: 'sh', win: false }), PT.light({ x: 1180, y: 430, r: 900, col: '#ffcf70', a: .35, d: .9 }), PT.shiny({ x: 1230, y: 430, s: 1.1, at: .6, d: .8 }), PT.dust({ n: 40, col: '#ffe8a0', a: .8, d: .8 }), PT.dim({ a: .55, x: 1000 })],
      cast: [ira({ x: 760, y: 1200, s: 1.4, pose: 'pStand', acts: [[.6, 'pLook', 1], [1.6, 'pReach', 1.2]], opt: { lit: { x: 1, y: -.2, col: '#ffe090', k: 1 }, amb: '#1a1430', shadow: false } })],
      cam: { keys: [[0, 900, 480, 1.4, 'io'], [4.2, 1000, 450, 1.7, 'io']] } },

    { line: 'लेकिन जैसे ही काम थोड़ा बोरिंग होता है,', mood: 'despair', energy: .35, tr: 'fade',
      layers: () => [...deskScene({ k: 'd1', items: [{ k: 'notebook', x: 110 }, { k: 'candle', x: 330, noflame: true }] }), PT.flame({ x: 1292, y: 463, s: [[0, 1.1], [3.4, .42]], glow: 1.3, d: .7 }), PT.moth({ path: [[0, 1900, 120], [1.6, 1500, 340], [2.8, 1320, 400], [4.2, 1250, 360]], s: .9, d: .8, fade: [0, .4] }), PT.dust({ n: 22, col: '#ffd890', a: .4, d: .8 }), PT.dim({ a: .62 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', acts: [[1.2, 'pSitWork', .8], [2.2, 'pSitBack', 1.4]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1000, 560, 1.15, 'io'], [4.4, 1100, 520, 1.3, 'io']] } },

    { line: 'दिमाग तुरंत किसी चमकदार नई चीज़ की तरफ भागता है—नई रील, नया प्लान, नया शॉर्टकट।', mood: 'swarm', energy: .65, buzz: .6, tr: 'whip',
      layers: () => [...deskScene({ k: 'd2', items: [{ k: 'notebook', x: 110 }, { k: 'candle', x: 330, noflame: true }] }), PT.flame({ x: 1292, y: 463, s: .36, glow: 1.0, d: .7 }), PT.brightIcon({ x: 1180, y: 250, kind: 'play', col: '#ff5a6a', at: .4, s: .9 }), PT.brightIcon({ x: 1500, y: 430, kind: 'list', col: '#5ab0ff', at: 2.2, s: .9 }), PT.brightIcon({ x: 1700, y: 190, kind: 'bolt', col: '#ffc83a', at: 4.2, s: .9 }),
        PT.moth({ path: [[0, 1292, 400], [.8, 1240, 300], [1.4, 1200, 250], [2.0, 1180, 240], [2.6, 1330, 380], [3.4, 1500, 430], [4.2, 1560, 300], [4.6, 1640, 200], [5.4, 1700, 190], [6.4, 1660, 210]], s: 1, d: .85, flap: 9 }), PT.dim({ a: .5 })],
      cast: [ira({ x: SITX, pose: 'pSitBack', acts: [[.6, 'pSitLook', 1.2]], opt: { lit: { x: 1, y: -.3, col: '#ffb0b0', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 500, 1.1, 'io'], [6.8, 1400, 400, 1.25, 'io']] } },

    { line: 'इसी आदत को Shiny Object Syndrome कहते हैं।', mood: 'reveal', energy: .6, tr: 'fade',
      layers: () => [...voidNight({ gx: 960, gy: 560, gc: '#8a6a3a' }), PT.light({ x: 960, y: 520, r: 900, col: '#ffcf70', a: .3, d: .5 }), PT.ink({ text: 'Shiny Object Syndrome', x: 960, y: 560, size: 124, at: .5, dur: 2.2, col: '#ffe49a', glow: 34, glowCol: '#ff9a30', d: .6 }),
        PT.moth({ path: [[0, 300, 300], [1.6, 700, 380], [3.2, 1100, 330], [4.8, 1560, 420], [6, 1700, 300]], s: 1.1, d: .85 }), PT.moth({ path: [[0, 1650, 250], [1.8, 1200, 420], [3.4, 800, 300], [5, 400, 440], [6, 300, 360]], s: .9, d: .85, seed: 3 }), PT.moth({ path: [[0, 960, 800], [1.6, 1200, 700], [3, 760, 640], [4.5, 1100, 760], [6, 960, 700]], s: .7, d: .85, seed: 6 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.06, 'io'], [6.4, 960, 540, 1.0, 'io']] } },

    /* ───────── 5. the cost ───────── */
    { line: 'नुकसान सिर्फ़ उन दो मिनट का नहीं होता जो आप फोन पर बिताते हैं।', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...deskScene({ k: 'd3', items: [{ k: 'notebook', x: 110 }, { k: 'hourglass', x: 430, t0: 1, dur: 5, amt: .14 }, { k: 'phone', x: 640, buzz: 0 }] }), PT.ripple({ x: 1680, y: 540, t0: 1.6, n: 3, r: 260, sq: .5 }), PT.dust({ n: 22, col: '#9fd8ff', a: .4, d: .8 }), PT.dim({ a: .6 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[2.2, 'pSitLook', .9]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 560, 1.1, 'io'], [6.4, 1420, 480, 1.7, 'io']] } },

    { line: 'काम के बीच एक नोटिफिकेशन आता है—आप सोचते हैं, "बस एक सेकंड देख लूँ।"', mood: 'dread', energy: .55, tr: 'fade',
      layers: () => [...deskScene({ k: 'd4', items: [{ k: 'notebook', x: 110 }, { k: 'lamp', x: 380 }, { k: 'phone', x: 700, buzz: 1 }] }), PT.ripple({ x: 1750, y: 540, t0: 2.4, n: 4, r: 380, sq: .5 }), PT.light({ x: 1740, y: 520, r: 600, col: '#9fd8ff', a: { 0: 0 }, d: .9 }), PT.dim({ a: .55 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', acts: [[3.4, 'pSitLook', .5], [5.2, 'pSitPhone', 1.0]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 960, 520, 1.1, 'io'], [3.2, 1000, 520, 1.2, 'io'], [7.4, 1400, 500, 1.55, 'io']] } },

    { line: 'पर उसी पल दिमाग में एक लूप खुल जाता है—किसका मैसेज था, क्या जवाब दूँ?', mood: 'swarm', energy: .75, buzz: .8, tr: 'flash', trDur: .4,
      layers: () => [PT.vortex({ x: 960, y: 560 }), PT.dim({ a: .35, col: '#000010' })],
      cast: [ira({ x: 960, y: 760, s: .5, pose: 'pSitLook', sil: { color: '#04050e', a: .95 }, opt: { shadow: false } })],
      cam: { keys: [[0, 960, 560, 1.0, 'lin'], [7, 960, 560, 1.5, 'lin']], roll: [[0, 0], [7, 14]] } },

    { line: 'उस एक झटके के बाद वापस पुराने फोकस में लौटने में कई बार बीस मिनट से ज़्यादा लग जाते हैं।', mood: 'despair', energy: .5, tr: 'dip',
      layers: () => [...voidNight({ gx: 1700, gy: 640, gc: '#a07a3a' }), PT.posts({ y: 960, speed: 210, gap: 330, d: .62, col: '#080b1c' }), PT.flame({ x: 1710, y: 700, s: [[0, .5], [10, 1.6]], glow: 1.6, d: .35 }), PT.ink({ text: '२० मिनट', x: 960, y: 250, size: 96, at: 1.2, dur: 1.8, col: '#d8c8a0', glow: 18, glowCol: '#ffb860', d: .95 }), PT.dust({ n: 24, col: '#ffd890', a: .4, d: .8 }), PT.dim({ a: .55 })],
      cast: [ira({ x: 760, y: 990, s: 1.1, pose: 'pTired', walk: 1, walkSpeed: 5.2, opt: { lit: { x: 1, y: -.2, col: '#ffcf90', k: .6 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 600, 1.05, 'io'], [10, 1100, 600, 1.15, 'io']] } },

    { line: 'ऊपर से दर्जनों अधूरे काम बैकग्राउंड ऐप की तरह दिमाग की बैटरी चूसते रहते हैं।', mood: 'dread', energy: .65, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#04050e'], [1, '#101634']]); } }, PT.stars('dst', { seed: 9, h: 900, n: 140 }), PT.drain({ x: 960, y: 560 }), PT.lantern({ x: 960, y: 560, s: 2.1, flame: [[0, 1.15], [8.6, .25]], glow: 2.6, d: .7 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.0, 'io'], [8.6, 960, 560, 1.12, 'io']] } },

    { line: 'इसीलिए रात तक थकान पूरी होती है, पर असली काम कुछ नहीं होता।', mood: 'despair', energy: .3, tr: 'fade',
      layers: () => [...deskScene({ k: 'd5', items: [{ k: 'paper', x: 150 }, { k: 'candle', x: 420, noflame: true, s: .5 }, { k: 'mug', x: 640 }] }), PT.flame({ x: 1405, y: 463, s: [[0, .5], [6, .15]], glow: .8, d: .7 }), PT.dust({ n: 18, col: '#ffd890', a: .3, d: .8 }), PT.dim({ a: .75 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[.6, 'pSitSlump', 2.2]], opt: { lit: WARM, amb: '#141a3a', shadow: false } })],
      cam: { keys: [[0, 1000, 520, 1.5, 'io'], [6.4, 960, 540, 1.05, 'io']] } },

    /* ───────── 6. the turn: four habits ───────── */
    { line: 'अगर भीड़ से आगे निकलना है, तो बारह घंटे की भागदौड़ नहीं चाहिए।', mood: 'hope', energy: .5, tr: 'slit',
      layers: () => [PT.sky('dsk', [[0, '#3a3a6a'], [.5, '#e08a6a'], [1, '#ffd8a0']], { glows: [[1300, 760, 900, '#fff0c0', .6, .6]] }), PT.skyline('dsl', { y: 860, h: 320, col: '#3a2a46', seed: 7, lit: .04, glow: '#ffe0a0', d: .12 }), PT.ground('dgr', 900, '#4a3a4a', '#1a1420', { d: .45, rim: '#ffd8a0', rimA: .4 }), PT.streaks({ n: 46, col: '#2a2030', d: .7 }), PT.dust({ n: 30, col: '#fff0c8', a: .6, d: .8 })],
      cast: [...[[-300, 6.8, .9, 990], [-1100, 7.6, 1.05, 1010], [-1900, 9, .8, 975], [-2600, 8, 1, 1000]].map(([x0, sp, sc, y], i) => ({ c: CAST[i % 2 ? 'kabir' : 'ira'], x: [[0, x0 + 400], [8, x0 + 400 + 2800]], y, s: sc, walk: 1, walkSpeed: sp * 1.6, pose: 'pStandPhone', sil: { color: '#1a1424', a: .92 }, d: .58, opt: { shadow: false } })), ira({ x: 960, y: 1020, s: 1.1, pose: 'pStand', acts: [[1, 'pRelief', 1.4]], opt: { lit: DAWN, amb: '#3a2a48' } })],
      cam: { keys: [[0, 960, 600, 1.05, 'io'], [6.4, 960, 580, 1.15, 'io']] } },

    { line: 'बस चार सीधी आदतों से अपना ध्यान वापस लेना होगा।', mood: 'hope', energy: .55, tr: 'fade',
      layers: () => [...voidNight({ gx: 960, gy: 420, gc: '#8a6a3a' }), PT.cards({ n: 12, seed: 4, area: [200, 40, 1700, 300], t0: 0, d: .8, spread: 1, a: .5, rise: 0 }), PT.threads({ from: [860, 420], to: [960, 150, 1300, 220], n: 12, dir: -1, d: .78, a: 1 }), PT.candles({ xs: [560, 800, 1040, 1280], y: 1000, t0: 1.6, gap: .9, d: .85 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 860, y: 960, s: 1.15, pose: 'pLookUp', acts: [[1.4, 'pRelief', 1.6]], opt: { lit: RIM, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 520, 1.1, 'io'], [6, 920, 560, 1.0, 'io']] } },

    /* ───────── HABIT 1: empty the mind onto paper ───────── */
    { line: 'पहली: दिमाग का कचरा कागज़ पर उतारिए।', mood: 'scheme', energy: .45, tr: 'dip',
      layers: () => [...deskScene({ k: 'h1', items: [{ k: 'notebook', x: 110 }, { k: 'lamp', x: 420 }, { k: 'mug', x: 640 }] }), PT.tangle({ x: 830, y: 190, r: 170, drain: { t0: 2.4, dur: 3.2, to: [1017, 545] }, d: .85 }), PT.dust({ n: 24, col: '#ffd890', a: .5, d: .8 }), PT.numeral({ n: NUMD(1), at: .5, out: [4.8, 5.6] }), PT.dim({ a: .6 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[1.6, 'pSitWrite', 1.0]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 900, 420, 1.3, 'io'], [6.2, 1000, 480, 1.1, 'io']] } },

    { line: 'एक नोटबुक में हर वो अधूरा काम और आइडिया लिख दीजिए जो आपके दिमाग में घूम रहा है।', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: L1.map((text, i) => ({ text, at: .6 + i * 1.05, dur: .95 })), x: 960, y: 560, rot: -.025 }), PT.dust({ n: 26, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 900, 480, 1.25, 'io'], [9.6, 1010, 600, 1.1, 'io']] } },

    { line: 'फिर खुद से पूछिए—अगर अगले छह महीने में सिर्फ़ एक ही चीज़ पूरी करनी हो, तो वो क्या होगी?', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: L1.map((text, i) => ({ text, at: -9, dur: .1 })), dimAt: 3.0, keep: 3, circleAt: 4.4, pen: false, x: 960, y: 560, rot: -.025 }), PT.dust({ n: 26, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.05, 'io'], [5.8, 900, 470, 1.55, 'io'], [8.4, 900, 470, 1.6, 'io']] } },

    { line: 'और हर रात सोने से पहले', mood: 'calm', energy: .3, tr: 'fade',
      layers: () => [...deskScene({ k: 'h1n', items: [{ k: 'notebook', x: 110 }, { k: 'lamp', x: 420 }] }), PT.light({ x: 1330, y: 360, r: 520, col: '#ffcf90', a: .3, d: .9, flicker: true }), PT.dust({ n: 24, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .62 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 500, 1.15, 'io'], [3.2, 960, 540, 1.05, 'io']] } },

    { line: 'कल के सिर्फ़ तीन ज़रूरी काम लिख लीजिए।', mood: 'hope', energy: .4, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: ['१   प्रोजेक्ट का पहला ड्राफ़्ट', '२   एक घंटा पढ़ाई', '३   शाम की सैर'].map((text, i) => ({ text, at: .5 + i * 1.3, dur: 1.1, size: 56, y: -140 + i * 120 })), x: 960, y: 560, rot: -.02 }), PT.dust({ n: 26, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 980, 520, 1.2, 'io'], [4.6, 940, 560, 1.1, 'io']] } },

    { line: 'वरना सुबह उठते ही हर नोटिफिकेशन और फालतू मैसेज आपको ज़रूरी लगने लगेगा।', mood: 'swarm', energy: .6, buzz: .5, tr: 'flash', trDur: .4,
      layers: () => [...nightRoom({ k: 'mor', sky: ['#6a7ab0', '#ffd0a0'], moon: false, frame: '#3a2a22', wall: ['#2a2a48', '#4a3a48'] }), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'phone', x: 250, buzz: 1 }, { k: 'mug', x: 560 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.cards({ n: 34, seed: 9, area: [300, 60, 1800, 700], t0: 1, spread: 5, d: .8, a: .85, rise: -14 }), PT.dim({ a: .5 })],
      cast: [ira({ x: SITX, pose: 'pSitBack', acts: [[2.2, 'pSitPhone', 1.0]], opt: { lit: { x: 1, y: -.2, col: '#bfe0ff', k: .7 }, amb: '#2a2a48' } })],
      cam: { keys: [[0, 1000, 520, 1.1, 'io'], [7.4, 1100, 450, 1.3, 'io']] } },

    /* ───────── HABIT 2: change the room, not your willpower ───────── */
    { line: 'दूसरी: इच्छाशक्ति से मत लड़िए,', mood: 'war', energy: .6, tr: 'fade',
      layers: () => [...voidNight({ gx: 1500, gy: 560, gc: '#4a7ab0' }), PT.streaks({ n: 40, col: '#9fd8ff', dir: -1, d: .7 }), PT.cards({ n: 46, seed: 3, area: [1700, 100, 2400, 900], t0: 0, spread: .5, wind: -620, d: .8, a: .85 }), PT.numeral({ n: NUMD(2), at: .4, out: [3.6, 4.4] }), PT.dim({ a: .55 })],
      cast: [ira({ x: 760, y: 1000, s: 1.15, pose: 'pReach', walk: 1, walkSpeed: 8, opt: { lit: COLD, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 560, 1.1, 'io'], [4.6, 880, 560, 1.2, 'io']], shake: 2 } },

    { line: 'माहौल बदलिए।', mood: 'hope', energy: .4, tr: 'glow', dur: 2.6, paint: { warm: [[0, 0], [2.6, .7]] },
      layers: () => [...voidNight({ gx: 1300, gy: 600, gc: '#ffb070', rim: '#ffcf90' }), PT.cards({ n: 46, seed: 3, area: [1700, 100, 2400, 900], t0: -2, spread: .5, wind: -620, d: .8, a: .85, fadeOut: [.1, 1.2] }), PT.light({ x: 1300, y: 640, r: 900, col: '#ffb870', a: [[0, 0], [2.4, .5]], d: .5 }), PT.dust({ n: 30, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 760, y: 1000, s: 1.15, pose: 'pReach', acts: [[.3, 'pRelief', 1.2]], opt: { lit: DAWN, amb: '#101a3a' } })],
      cam: { keys: [[0, 880, 560, 1.2, 'io'], [3, 960, 560, 1.0, 'io']] } },

    { line: 'काम के वक्त इंटरनेट बंद रखिए, या कम से कम सारी नोटिफिकेशंस म्यूट कर दीजिए।', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#060810'], [1, '#12183a']]); } }, PT.muteIcons({ x0: 600, x1: 1320, t0: .8 }), PT.dust({ n: 30, col: '#9fd8ff', a: .4, d: .8 }), PT.dim({ a: .55 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [8.4, 960, 540, 1.1, 'io']] } },

    { line: 'जिन ऐप्स पर हाथ अपने आप जाता है, उन्हें छिपा दीजिए।', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#101830']]); } }, PT.appGrid({ dust: 0, dead: false, hide: [1.6, 4.4], hideSet: [0, 1, 2, 4, 5, 6, 9, 10, 13], s: 1.15, rot: .04 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.2, 'io'], [6, 960, 600, 1.05, 'io']] } },

    { line: 'और काम के लिए एक ही साफ जगह चुनिए—', mood: 'hope', energy: .4, tr: 'fade', paint: { warm: .25 },
      layers: () => [...dayNook(), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'notebook', x: 120 }, { k: 'plant', x: 640 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.dust({ n: 40, col: '#fff0c0', a: .7, d: .8, vy: -5 }), PT.dim({ a: .35 })],
      cast: [ira({ x: [[0, 120], [2.8, SITX], [8, SITX]], walk: [[0, 1], [2.5, 1], [3, 0]], pose: 'pStand', acts: [[2.7, 'pSitWork', 1.3]], opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 700, 560, 1.05, 'io'], [5, 940, 520, 1.15, 'io']] } },

    { line: 'उस कुर्सी पर कभी स्क्रॉल मत कीजिए।', mood: 'calm', energy: .35, tr: 'fade', paint: { warm: .25 },
      layers: () => [...dayNook({ k: 'b' }), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'notebook', x: 120 }, { k: 'plant', x: 640 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.light({ x: 760, y: 600, r: 520, col: '#ffe8a8', a: .28, d: .9 }), PT.dust({ n: 40, col: '#fff0c0', a: .7, d: .8, vy: -5 }), PT.dim({ a: .35 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[1, 'pSitWrite', 1.2]], opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 800, 480, 1.5, 'io'], [3.6, 900, 520, 1.1, 'io']] } },

    { line: 'धीरे-धीरे दिमाग उस जगह को सीधे फोकस से जोड़ लेगा।', mood: 'triumph', energy: .6, tr: 'fade', paint: { warm: [[0, .1], [6, .5]] },
      layers: () => [...dayNook({ k: 'c' }), PT.alpha(PT.shaft('nshB', { x0: 1180, y0: 140, w0: 400, x1: 1000, y1: 1000, w1: 700, col: '#ffe08a', a: .4, d: .36 }), [[0, 0], [2, 1], [5, 1], [6.4, 0]]), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'notebook', x: 120 }, { k: 'plant', x: 640 }, { k: 'mug', x: 420 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.threads({ from: [SITX + 110, 360], to: [1040, 540, 260, 30], n: 7, t0: 1, dur: 2.4, col: '#ffd070', d: .78 }), PT.dust({ n: 50, col: '#fff0c0', a: .8, d: .8, vy: -5 }), PT.dim({ a: .35 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 900, 520, 1.05, 'io'], [7, 1000, 480, 1.25, 'io']] } },

    /* ───────── HABIT 3: finish what you start ───────── */
    { line: 'तीसरी: शुरू किया काम खत्म करने की आदत डालिए।', mood: 'scheme', energy: .45, tr: 'dip',
      layers: () => [...studio(), ...EAS([.42, .3, .55]), PT.dust({ n: 40, col: '#ffd890', a: .6, d: .8, vy: -3 }), PT.numeral({ n: NUMD(3), at: .5, out: [4.8, 5.6] }), PT.dim({ a: .55 })],
      cast: [ira({ x: 1620, flip: true, y: 990, s: 1.15, pose: 'pStand', acts: [[1.4, 'pBlank', 1.2]], opt: { lit: { x: 1, y: -.3, col: '#ffd890', k: .7 }, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 1500, 520, 1.1, 'io'], [6, 700, 560, 1.0, 'io']] } },

    { line: 'हर बार बीच में रुककर नई चीज़ पर कूदने से आप दिमाग को छोड़ने की ट्रेनिंग देते हैं।', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [...studio({ k: 'b' }), PT.easel({ x: 330, y: 960, s: .95, prog: [[0, .42], [1.6, .5]], kind: 0, d: .55 }), PT.easel({ x: 720, y: 960, s: .95, prog: [[0, .3], [3.4, .3], [4.4, .38]], kind: 1, d: .55 }), PT.easel({ x: 1110, y: 960, s: .95, prog: [[0, .55], [6, .55], [7, .6]], kind: 2, d: .55 }), PT.dust({ n: 40, col: '#ffd890', a: .6, d: .8, vy: -3 }), PT.dim({ a: .55 })],
      cast: [ira({ y: 990, s: 1.15, x: [[0, 560], [1.8, 560], [2.8, 960], [4.6, 960], [5.6, 1340]], walk: [[0, 0], [1.9, 0], [2.0, 1], [2.7, 1], [2.8, 0], [4.6, 0], [4.7, 1], [5.5, 1], [5.6, 0]], pose: 'pReach', acts: [[2.8, 'pStand', .4], [3.2, 'pReach', .5], [5.6, 'pBlank', .6]], opt: { lit: { x: 1, y: -.3, col: '#ffd890', k: .7 }, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 560, 560, 1.15, 'io'], [3, 900, 560, 1.1, 'io'], [6, 1200, 560, 1.15, 'io'], [8.4, 1100, 560, 1.05, 'io']] } },

    { line: 'अब उल्टा कीजिए।', mood: 'hope', energy: .5, tr: 'glow', dur: 2.6, paint: { warm: [[0, 0], [2.6, .6]] },
      layers: () => [...studio({ k: 'c' }), PT.easel({ x: 330, y: 960, s: .95, prog: [[0, .5], [2.4, .86]], kind: 0, d: .55 }), PT.easel({ x: 720, y: 960, s: .95, prog: .38, kind: 1, d: .55 }), PT.dust({ n: 40, col: '#ffd890', a: .7, d: .8, vy: -3 }), PT.dim({ a: .5 })],
      cast: [ira({ y: 990, s: 1.15, x: [[0, 640], [1, 560]], pose: 'pStand', walk: [[0, 1], [.9, 1], [1, 0]], acts: [[1, 'pReach', .6]], opt: { lit: { x: 1, y: -.3, col: '#ffe0a0', k: .9 }, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 700, 560, 1.0, 'io'], [3, 520, 520, 1.3, 'io']] } },

    { line: 'दिन में पैंतालीस मिनट का समय तय कीजिए—सिर्फ़ एक काम, और फोन दूसरे कमरे में।', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [PT.clipX(PT.room('tw1', { wall: ['#3a2a28', '#5a463a'], floor: ['#4a3422', '#1a1008'], shelf: { x: 120, y: 330, w: 300 }, lamp: { x: 560, y: 340, r: 800, a: .5 }, seed: 14 }), -300, 944), PT.clipX(PT.room('tw2', { wall: ['#0c1022', '#1c2240'], floor: ['#1c1824', '#08060c'], win: { x: 1380, y: 130, w: 400, h: 380, sky: ['#0a1030', '#3a3a70'], moon: true }, seed: 6 }), 944, 2300), PT.wall({ x: 930, w: 56, top: 260 }),
        PT.easel({ x: 640, y: 960, s: .95, prog: [[0, .5], [8, .78]], kind: 0, d: .55 }), PT.hangLamp({ x: 520, y: 210, a: .4, r: 520 }),
        PT.desk({ x: 1280, y: FY, w: 300, s: 1.1, items: [{ k: 'phone', x: 150, buzz: 1 }] }), PT.ripple({ x: 1445, y: 580, t0: 1, n: 3, r: 240, sq: .5, d: .86 }), PT.timerArc({ x: 790, y: 215, r: 84, t0: 1.2, dur: 6.5, d: .9 }), PT.dust({ n: 30, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 360, y: 990, s: 1.15, pose: 'pReach', acts: [[2, 'pPoint', .8], [3.4, 'pReach', .8]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 520, 540, 1.2, 'io'], [4, 960, 520, 1.0, 'io'], [8.4, 1300, 540, 1.1, 'io']] } },

    { line: 'कॉल या मैसेज ब्रेक में देखिए।', mood: 'calm', energy: .35, tr: 'fade', dur: 3.0,
      layers: () => [PT.clipX(PT.room('tw1', { wall: ['#3a2a28', '#5a463a'], floor: ['#4a3422', '#1a1008'], shelf: { x: 120, y: 330, w: 300 }, lamp: { x: 560, y: 340, r: 800, a: .5 }, seed: 14 }), -300, 944), PT.clipX(PT.room('tw2', { wall: ['#0c1022', '#1c2240'], floor: ['#1c1824', '#08060c'], win: { x: 1380, y: 130, w: 400, h: 380, sky: ['#0a1030', '#3a3a70'], moon: true }, seed: 6 }), 944, 2300), PT.wall({ x: 930, w: 56, top: 260 }), PT.easel({ x: 640, y: 960, s: .95, prog: .8, kind: 0, d: .55 }), PT.desk({ x: 1280, y: FY, w: 300, s: 1.1, items: [{ k: 'phone', x: 150, buzz: 0 }] }), PT.dim({ a: .5 })],
      cast: [ira({ y: 990, s: 1.15, x: [[0, 560], [2.4, 1180]], walk: [[0, 1], [2.2, 1], [2.5, 0]], pose: 'pStand', acts: [[2.2, 'pStandPhone', .8]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 620, 540, 1.1, 'io'], [3, 1150, 540, 1.15, 'io']] } },

    { line: 'बीच में कोई नया आइडिया आए, तो तुरंत उस पर मत भागिए—', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [...deskScene({ k: 'h3', items: [{ k: 'notebook', x: 110 }, { k: 'candle', x: 380, noflame: true }] }), PT.flame({ x: 1355, y: 463, s: 1.0, glow: 1.3, d: .7 }), PT.brightIcon({ x: 1500, y: 220, kind: 'bolt', col: '#ffc83a', at: 1.0, s: .75 }), PT.moth({ path: [[0, 1600, 130], [1.2, 1500, 260], [2.4, 1560, 330], [3.6, 1470, 250], [4.6, 1520, 300], [5.6, 1480, 270]], s: .9, d: .85, flap: 8 }), PT.dim({ a: .55 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', acts: [[1.2, 'pSitLook', .8], [3.8, 'pSitWrite', 1.0]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 500, 1.15, 'io'], [5.8, 1040, 480, 1.3, 'io']] } },

    { line: 'कागज़ पर लिखकर खुद से पूछिए: "ये सच में ज़रूरी है, या मेरा दिमाग बोरियत से भाग रहा है?"', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: [{ text: 'नया आइडिया: एक और ऑनलाइन कोर्स', at: .5, dur: 1.6, y: -190 }, { text: 'ये सच में ज़रूरी है,', at: 3.2, dur: 1.4, y: -40, size: 58, col: '#7a2a1c' }, { text: 'या मेरा दिमाग बोरियत से भाग रहा है?', at: 4.8, dur: 2.4, y: 50, size: 58, col: '#7a2a1c' }], x: 960, y: 560, rot: -.02 }), PT.moth({ path: [[0, 1700, 100], [2.6, 1500, 330], [4, 1260, 380], [5, 1120, 300], [6, 1090, 318], [9, 1090, 318]], s: 1.0, d: .85, flap: [[0, 8]] ? 7 : 7 }), PT.dust({ n: 24, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'io'], [9, 960, 500, 1.35, 'io']] } },

    /* ───────── HABIT 4: learn to be bored ───────── */
    { line: 'चौथी: दिमाग को थोड़ा बोर होना सिखाइए।', mood: 'calm', energy: .25, tr: 'dip',
      layers: () => [PT.sky('dk4', [[0, '#2a2a5a'], [.55, '#d8785a'], [1, '#ffc080']], { glows: [[1100, 800, 900, '#ffd890', .55, .5]] }), PT.skyline('dsl4', { y: 850, h: 280, col: '#2a2038', seed: 12, lit: .1, glow: '#ffb070', d: .12 }), PT.ground('dgr4', 880, '#3a2c3a', '#140e18', { d: .45, rim: '#ffcf90', rimA: .35 }), PT.tangle({ x: 960, y: 380, r: 220, n: 14, calm: [1.5, 6.5], d: .8 }), PT.birds({ y: 200, n: 6, col: '#3a2a40' }), PT.numeral({ n: NUMD(4), at: .5, out: [4.8, 5.6] }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 }), PT.dim({ a: .45 })],
      cast: [ira({ x: 960, y: 960, s: 1.2, pose: 'pCross', acts: [[3, 'pCross', 1]], opt: { lit: { x: 1, y: -.2, col: '#ffd0a0', k: .9 }, amb: '#2a2048' } })],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [6.6, 960, 560, 1.28, 'io']] } },

    { line: 'आज लाइन में खड़े हों या खाना खा रहे हों—', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [PT.sky('dk5', [[0, '#1c2250'], [.6, '#8a5a6a'], [1, '#e89a68']], { glows: [[300, 700, 800, '#ffb070', .4, .5]] }), PT.skyline('dsl5', { y: 850, h: 260, col: '#1a1630', seed: 3, lit: .2, glow: '#ff9a60', d: .12 }), PT.ground('dgr5', 900, '#2a2230', '#0e0a12', { d: .45 }), PT.light({ x: 1100, y: 560, r: 900, col: '#8fd0ff', a: .16, d: .9 }), PT.dim({ a: .5 })],
      cast: [1540, 1270, 1000, 740].map((x, i) => ({ c: CAST[i % 2 ? 'ira' : 'kabir'], x: [[0, x + 60], [1.4, x]], y: 1000, s: 1.05, pose: 'pStandPhone', sil: i % 2 ? { color: '#150f22', a: .93 } : undefined, flip: false, opt: { item: 'phone', lit: COLD, amb: '#1a1a3a', shadow: true } })).concat([ira({ x: [[0, 330], [1.4, 460]], y: 1000, s: 1.05, pose: 'pStand', acts: [[1.8, 'pLookUp', 1.2]], walk: [[0, 1], [1.3, 1], [1.5, 0]], opt: { lit: { x: 1, y: -.3, col: '#ffcf90', k: .6 }, amb: '#1a1a3a' } })]),
      cam: { keys: [[0, 700, 560, 1.1, 'io'], [5.2, 1200, 560, 1.05, 'io']] } },

    { line: 'दो मिनट की चुप्पी भी लोगों से बर्दाश्त नहीं होती।', mood: 'despair', energy: .4, tr: 'fade',
      layers: () => [...tableRoom({ cold: 1 }), PT.chair({ x: 600, y: FY, s: 1.25 }), PT.desk({ x: 700, y: FY, w: 560, s: 1.25, items: [{ k: 'plate', x: 120 }, { k: 'phoneStand', x: 380 }, { k: 'mug', x: 480 }] }), PT.hangLamp({ x: 960, y: 250, a: .25 }), PT.dust({ n: 24, col: '#9fd8ff', a: .4, d: .8 }), PT.dim({ a: .62 })],
      cast: [kabir({ x: 600, pose: 'pSitWork', acts: [[1.4, 'pSitPhone', 1]], opt: { lit: COLD, amb: '#141a3a' } })],
      cam: { keys: [[0, 900, 520, 1.1, 'io'], [5, 1000, 500, 1.4, 'io']] } },

    { line: 'अगर एक दिन फोन दूर रखने से भीतर बेचैनी होने लगे,', mood: 'dread', energy: .55, tr: 'fade',
      layers: () => [...deskScene({ k: 'h4', items: [{ k: 'notebook', x: 110 }, { k: 'mug', x: 380 }] }), PT.shelfPhone ? null : null, PT.ripple({ x: SITX + 90, y: 640, t0: .3, n: 3, r: 190, sq: .8, col: '#ff7a5a', per: 1.0, d: .86 }), PT.light({ x: 300, y: 330, r: 420, col: '#8fd0ff', a: .3, flicker: true, d: .9 }), PT.dim({ a: .7 })].filter(Boolean),
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[.8, 'pSitLost', 1], [2.6, 'pSitSlump', 1.2], [4.0, 'pSitLost', .8]], opt: { lit: { x: -1, y: -.2, col: '#8fd0ff', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 900, 480, 1.4, 'io'], [5.4, 840, 460, 1.7, 'io']], shake: 1.5 } },

    { line: 'तो साफ है कि फोन आपके हाथ में नहीं, आप फोन के हाथ में हैं।', mood: 'reveal', energy: .7, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#04060e'], [1, '#0e1430']]); } }, PT.stars('pst', { seed: 15, h: 800, n: 120 }), PT.ground('pgr', 960, '#0c1228', '#04060e', { d: .45 }), PT.puppet({ hand: [960, 200], pts: [[955, 300], [900, 520], [1020, 520], [820, 780], [1100, 790], [930, 900], [1000, 900]], d: .7, fade: [0, .6] }), PT.dim({ a: .4 })],
      cast: [ira({ x: 960, y: 1060, s: 1.1, pose: 'pWatch', acts: [[1.5, 'pBlank', 1]], opt: { lit: COLD, amb: '#101a3a' } })],
      cam: { keys: [[0, 960, 420, 2.0, 'io'], [3.2, 960, 420, 2.0, 'io'], [7, 960, 520, 1.0, 'io']] } },

    { line: 'हफ्ते में या दो हफ्ते में एक दिन स्क्रीन से दूरी रखिए।', mood: 'hope', energy: .45, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#101830']]); } }, PT.dayGrid({ pick: [10], sunAt: 3.2 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [3, 960, 540, 1.04, 'io'], [6.4, 1000, 640, 1.8, 'io']] } },

    { line: 'कोई अच्छी किताब पढ़िए,', mood: 'calm', energy: .25, tr: 'fade', paint: { warm: .2 },
      layers: () => [...dayNook({ k: 'r' }), PT.chair({ x: 1000, y: FY, s: 1.25 }), PT.alpha(PT.shaft('nshR', { x0: 1180, y0: 140, w0: 400, x1: 1000, y1: 1000, w1: 700, col: '#ffe08a', a: .4, d: .36 }), [[0, 1]]), PT.dust({ n: 50, col: '#fff0c0', a: .8, d: .8, vy: -4 }), PT.dim({ a: .35 })],
      cast: [ira({ x: 1000, pose: 'pSitBook', opt: { item: 'book', lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 1100, 520, 1.3, 'io'], [3.6, 1060, 480, 1.1, 'io']] } },

    { line: 'बिना हेडफोन टहलिए।', mood: 'hope', energy: .4, tr: 'fade', paint: { warm: .3, sat: 1.12 },
      layers: () => [PT.sky('wk', [[0, '#7aa0d8'], [.6, '#f0d4a8'], [1, '#fff0c8']], { glows: [[1500, 560, 900, '#fff0c0', .6, .6]], clouds: { y: 100, h: 300, cols: ['#ffffff', '#f4e0c0'], n: 40, a: .22 } }), PT.hills({ y: 760, amp: 160, c1: '#7a9a8a', c2: '#3a5a4a', d: .12, seed: 4, speed: 8 }), PT.hills({ y: 860, amp: 120, c1: '#4a6a4a', c2: '#2a4a32', d: .26, seed: 9, speed: 22 }), PT.ground('wkg', 930, '#5a7a4a', '#1a3022', { d: .45, rim: '#fff0c0', rimA: .3 }), PT.posts({ y: 980, speed: 190, gap: 380, d: .62, col: '#1a2c1a' }), PT.birds({ y: 160, n: 7, col: '#2a3a4a' }), PT.dust({ n: 30, col: '#fff2c0', a: .8, d: .8, vx: -40, vy: -10 })],
      cast: [ira({ x: 840, y: 1000, s: 1.15, pose: 'pLook', walk: 1, walkSpeed: 5, opt: { lit: { x: 1, y: -.3, col: '#fff0c0', k: .8 }, amb: '#4a5a6a' } })],
      cam: { keys: [[0, 900, 600, 1.05, 'io'], [4.2, 1000, 600, 1.1, 'io']] } },

    { line: 'जब दिमाग लगातार शोर से बाहर आता है,', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [...tableRoom({ k: 'j' }), PT.light({ x: 1300, y: 300, r: 900, col: '#ffe0a0', a: .25, d: .5 }), PT.desk({ x: 560, y: FY + 40, w: 880, s: 1.25, items: [] }), PT.jar({ x: 960, y: 500, t0: .8, dur: 5.6 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 520, 1.0, 'io'], [5.6, 960, 500, 1.4, 'io']] } },

    { line: 'तो साधारण काम भी वापस दिलचस्प लगने लगता है।', mood: 'triumph', energy: .6, tr: 'glow', paint: { sat: [[0, .5], [5.5, 1.28]], warm: [[0, 0], [5.5, .55]] },
      layers: () => [...dayNook({ k: 'f' }), PT.light({ x: 1100, y: 360, r: 900, col: '#fff0b0', a: [[0, .1], [5.5, .5]], d: .6 }), PT.dust({ n: 60, col: '#fff4c8', a: .9, d: .8, vy: -6 }), PT.birds({ y: 200, n: 5, col: '#6a4a3a', d: .3 })],
      cast: [ira({ x: 960, pose: 'pStand', acts: [[1, 'pLook', 1.2]], opt: { item: 'cup', lit: DAWN, amb: '#6a5a50', phoneGlow: 0 } })],
      cam: { keys: [[0, 960, 540, 1.2, 'io'], [6.4, 1020, 480, 1.0, 'io']] } },

    /* ───────── outro: moderation, the thesis, the ask ───────── */
    { line: 'मैं यह नहीं कह रहा कि सोशल मीडिया छोड़ दो या मज़ा करना बंद कर दो।', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [...tableRoom(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250, a: .4 }), PT.dust({ n: 30, col: '#ffe0a0', a: .55, d: .8 }), PT.dim({ a: .4 })],
      cast: [ira({ x: 470, pose: 'pStandPhone', acts: [[1.6, 'pLook', 1.4]], opt: { item: 'phone', lit: WARM, amb: '#2a1a1c' } }), kabir({ x: 1450, flip: true, pose: 'pStand', acts: [[1.2, 'pRelief', 1.6]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 960, 520, 1.1, 'io'], [5, 960, 540, 1.0, 'io']] } },

    { line: 'दोस्तों से बात कीजिए, रील्स भी देखिए—बस उनके लिए दिन का एक वक्त तय कीजिए,', mood: 'hope', energy: .4, tr: 'fade',
      layers: () => [...dayNook({ k: 'frn' }), PT.chair({ x: 760, y: FY, s: 1.2 }), PT.chair({ x: 1180, y: FY, s: 1.2, flip: true }), PT.dust({ n: 36, col: '#fff0c0', a: .6, d: .8, vy: -4 }), PT.dim({ a: .35 })],
      cast: [ira({ x: 760, s: 1.2, pose: 'pStandPhone', acts: [[1.6, 'pRelief', 1.8]], opt: { item: 'phone', lit: DAWN, amb: '#6a5a50' } }), kabir({ x: 1180, flip: true, s: 1.2, pose: 'pStand', acts: [[1, 'pPoint', 1.2], [2.4, 'pRelief', 1.6]], opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 960, 540, 1.1, 'io'], [5.6, 960, 540, 1.0, 'io']] } },

    { line: 'ताकि वो आपकी ज़िंदगी पर राज न करें।', mood: 'reveal', energy: .45, tr: 'fade',
      layers: () => [...voidNight({ gx: 960, gy: 500, gc: '#6a5a3a' }), PT.lantern({ x: 960, y: 500, s: 1.0, flame: 1, d: .7, glow: 1.5 }), PT.ripple({ x: 1130, y: 500, t0: .6, n: 2, r: 160, sq: .5, d: .4, col: '#8a6a3a' }), PT.dust({ n: 30, col: '#ffe8b0', a: .55, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 660, y: 1020, s: 1.1, pose: 'pStand', acts: [[1, 'pCross', 1.6]], opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .85 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 520, 1.1, 'io'], [4.6, 960, 500, 1.0, 'io']] } },

    { line: 'आज की इस भटकी हुई दुनिया में सबसे आगे वही नहीं निकल रहा जो ज़्यादा मेहनत कर रहा है—', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [...voidNight({ gx: 1000, gy: 560, gc: '#5a5a3a' }), PT.flameSwarm({ x: 960, y: 560, t0: 0, n: 50, s: .8, d: .7, fadeEnd: 10 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 900, 480, 1.3, 'io'], [5.6, 1000, 480, 1.3, 'io']] } },

    { line: 'बल्कि वही जो एक चीज़ पर टिक पा रहा है।', mood: 'triumph', energy: .55, tr: 'glow', paint: { sat: [[0, .9], [5, 1.22]], warm: [[0, .1], [5, .5]] },
      layers: () => [...voidNight({ gx: 960, gy: 500, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 500, s: 1.3, flame: 1, d: .7, glow: 2.0 }), PT.dust({ n: 36, col: '#ffe8b0', a: .7, d: .8, vy: -4 }), PT.dim({ a: [[0, .5], [5, .3]] })],
      cast: [], cam: { keys: [[0, 960, 540, 1.3, 'io'], [5.4, 960, 500, 1.05, 'io']] } },

    { line: 'कमेंट में सिर्फ़ इतना लिखिए—कल से आप किस एक भटकाव को काम के वक्त दूर रखेंगे?', mood: 'hope', energy: .5, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 960, 540, 900, '#ffb870', .3); } },
        PT.ink({ text: 'कमेंट में लिखिए:', x: 960, y: 420, size: 72, at: .3, dur: 1.4, col: '#ffe49a', glow: 22, glowCol: '#ff9a30', d: .9 }),
        PT.ink({ text: 'कल से कौन सा भटकाव दूर रखेंगे?', x: 960, y: 560, size: 84, at: 1.8, dur: 1.8, col: '#fff0c8', glow: 28, glowCol: '#ffb060', d: .9 }),
        PT.dust({ n: 30, col: '#ffd890', a: .5, d: .8 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.05, 'io'], [6.4, 960, 540, 1.0, 'io']] } },

    { line: 'मिलते हैं अगले वीडियो में।', mood: 'calm', energy: .3, tr: 'fade', dur: 3.4,
      layers: () => [...voidNight({ gx: 960, gy: 500, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 500, s: 1.1, flame: 1, d: .7, glow: 1.6 }), PT.dust({ n: 26, col: '#ffe8b0', a: .55, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 700, y: 1020, s: 1.1, pose: 'pStand', acts: [[.6, 'pRelief', 2.2]], opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .85 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 960, 520, 1.1, 'io'], [3.4, 960, 500, 1.0, 'io']] } },
  ]
};
VIDEO3(STORY);
