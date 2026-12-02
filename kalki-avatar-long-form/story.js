/* Kalki Avatar: the full story from the Bhagavata, Kalki Purana, Mahabharata and Kalisantarana Upanishad (engine3, 16:9).
   Colour story: ash-olive and green smoke for Kali's age, dawn gold for what Kalki brings back. */
const C = CAST, GOLDC = '#f0cf7a', GREENC = '#b6ff7a';
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const E = line => Math.max(2.2, tWords(line).reduce((a, w) => a + tStrip(w).length + 2, 0) / 13 + .5);
const K = (D, ...pts) => pts.map(([u, x, y, z, e]) => [u * D, x, y, z, e || 'io']);
const push = (D, x, y, z0, z1, extra) => Object.assign({ keys: K(D, [0, x, y, z0], [1, x, y, z1]) }, extra || {});
const pan = (D, x0, y0, x1, y1, z, extra) => Object.assign({ keys: K(D, [0, x0, y0, z], [1, x1, y1, z]) }, extra || {});
const S = (line, f) => Object.assign({ line }, f(E(line)));
const fadeIn = (a, b) => [[0, 0], [a, 0], [b, 1]];
const fadeOut = (a, b) => [[0, 1], [a, 1], [b, 0]];
const sun = (x, y, c = '#fff0c0', a = .55, r = 1000) => ({ x, y, r, a, color: c });
const lbl = (text, x, y, at, o) => FX.label(Object.assign({ text, x, y, at }, o || {}));

/* ----------------------------- reusable sets ----------------------------- */
const dawn = (o = {}) => [FX.sky('dawn', { glow: sun(o.gx ?? 1350, o.gy ?? 430) }), FX.clouds({ y: 380, d: .1, n: 8, col: ['#f4efe0', '#8a9490'], a: .7, speed: 5 }),
  FX.ridge({ y: 820, amp: 200, c1: '#5f6f6c', c2: '#27312f', d: .2, seed: o.seed ?? 3, peak: o.peak || 0 }), FX.ground({ y: 955, c1: '#3b3e31', c2: '#101310', d: .45, grass: '#6f7a4a' }),
  FX.fog({ y: 940, a: .3, d: .52, color: '#e8e0c4' }), FX.motes({ n: 50, color: '#fff0c0', size: 2.2, d: .66 })];
const night = (o = {}) => [FX.sky('night', { stars: 200, moon: o.moon === false ? null : { x: o.mx ?? 1500, y: o.my ?? 240, r: 84 }, glow: o.glow }), FX.ridge({ y: 780, amp: 220, c1: '#1b2a2d', c2: '#080c0d', d: .15, seed: o.seed ?? 12, peak: o.peak || 200 }),
  FX.ground({ y: 955, c1: '#10191b', c2: '#040506', d: .45 }), FX.fog({ y: 930, a: .26, d: .5, color: '#a9b8b4' }), FX.motes({ n: 60, color: '#ffe9a8', size: 2, d: .66 })];
const ash = (o = {}) => [FX.sky('storm', { glow: sun(o.gx ?? 1400, 470, o.gc || '#b9a070', .32, 900) }), FX.clouds({ y: 340, d: .1, n: 9, col: ['#6a655a', '#181613'], a: .85, speed: 6 }),
  FX.ridge({ y: 830, amp: 170, c1: '#1c1713', c2: '#0a0807', d: .2, seed: o.seed ?? 4 }), FX.ground({ y: 955, c1: '#2b251c', c2: '#0a0908', d: .45 }),
  FX.smoke({ x: 150, y: 880, n: 5, span: 1650, h: 560, color: '#2a2620', a: .3, d: .3, seed: o.seed ?? 4 }), FX.deadTree({ x: o.tx ?? 1700, y: 960, s: .9, d: .4, color: '#15110d', seed: o.seed ?? 4 }),
  FX.fog({ y: 940, a: .3, d: .52, color: o.fog || '#8a8460' }), FX.motes({ n: 70, color: '#b0a080', size: 2, d: .66, wind: -30 })];
const ember = (o = {}) => [FX.sky('ember', { glow: sun(o.gx ?? 900, 560, '#ff7a40', .3, 900) }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a3a30', '#150c0a'], a: .8, speed: 8 }),
  FX.ridge({ y: 850, amp: 150, c1: '#140b09', c2: '#060303', d: .22, seed: o.seed ?? 9 }), FX.ground({ y: 955, c1: '#1a0f0c', c2: '#050202', d: .45, rim: '#ff9060' }),
  FX.smoke({ x: 100, y: 900, n: 6, span: 1700, h: 600, color: '#1c0f0c', a: .34, d: .3, seed: o.seed ?? 9 }), FX.embers({ x: 960, y: 940, n: 80, r: 800, rise: 460, spawn: 3, d: .66 })];
const divine = (o = {}) => [FX.sky('divine', { stars: 60, glow: sun(o.gx ?? 960, o.gy ?? 440, '#ffe6a0', .5) }), FX.mandala({ x: o.gx ?? 960, y: o.gy ?? 440, r: 520, d: .26, a: .6, speed: .06 }), FX.rays({ x: o.gx ?? 960, y: -150, spread: 1.0, n: 7, a: .15, d: .3 }),
  FX.clouds({ y: 1020, d: .5, n: 13, scale: 1.5, spread: 90, speed: 7, col: ['#cfc7ad', '#4d4a42'], a: .95, seed: 4 }), FX.motes({ n: 80, color: '#fff0c0', size: 2.4, d: .66 })];
const hall = (o = {}) => [FX.sky('hall', { glow: sun(960, 380, '#e6dcc0', .22, 900) }), FX.columns({ xs: [180, 520, 1400, 1740], color: '#050607', w: 120, d: .3 }), FX.ground({ y: 960, c1: '#1a1c1b', c2: '#050606', d: .45, rim: '#e6dcc0' }),
  FX.fog({ y: 930, a: .3, d: .52, color: o.fog || '#6e7674' }), FX.motes({ n: 40, color: '#e6dcc0', size: 2, d: .66 })];
const snow = (o = {}) => [FX.sky('dawn', { glow: sun(1300, 380, '#eaf2ff', .5) }), FX.ridge({ y: 700, amp: 380, c1: '#dfe8f2', c2: '#7d8da0', d: .1, seed: 17, peak: 420 }), FX.ridge({ y: 860, amp: 240, c1: '#9fb0c4', c2: '#4a5a6e', d: .22, seed: 19, peak: 220 }),
  FX.ground({ y: 955, c1: '#dfe6ee', c2: '#6a7a8c', d: .45, rim: '#ffffff' }), FX.fog({ y: 930, a: .35, d: .52, color: '#f2f6fb' }), FX.motes({ n: 90, color: '#ffffff', size: 2.4, d: .66, rise: -30 })];
const seaSet = (o = {}) => [FX.sky('night', { stars: 160, moon: { x: o.mx ?? 1400, y: 230, r: 90 } }), FX.ridge({ y: 740, amp: 100, c1: '#142226', c2: '#070c0d', d: .15, seed: 22 }),
  FX.palace({ x: o.px ?? 1500, y: 790, s: 1.4, d: .2, color: '#3a4a4a', lit: '#ffe29a', a: .95 }), FX.sea({ y: 800, d: .35, glow: { x: o.mx ?? 1400, color: '#fff0c8', a: .3 } }), FX.fog({ y: 820, a: .25, d: .5, color: '#a9b8b4' }), FX.motes({ n: 40, color: '#ffe9a8', size: 2, d: .66 })];
const crowd = (x, y, n, span, s, o) => FX.army(Object.assign({ x, y, n, span, s, color: '#0a0707', d: .5, rowGap: 22, step: 3 }, o || {}));

/* ---------- polish pass (Dec 2026 upgrade): crowd variety, natural poses, dust, ambience ---------- */
const NAME = new Map(Object.entries(CAST).map(([k, v]) => [v, k]));
const SWAP = { villager1: ['villager1', 'villager4', 'farmer', 'worker1'], villager2: ['villager2', 'villager5', 'villager6', 'farmer'], villager3: ['villager3', 'elder1', 'villager6', 'villager5'] };
const POOL = { kalkiR: ['calm', 'hipL', 'calm', 'listen', 'calm', 'hipL'], kalki: ['calm', 'hipR', 'explain', 'chest', 'calm', 'listen', 'hips'], woman: ['calm', 'clasped', 'chest', 'listen', 'explain', 'calm'], man: ['idle', 'crossed', 'clasped', 'weary', 'hips', 'think', 'listen', 'chest'] };
const WOMEN = new Set(['sumati', 'padmavati', 'kaumudi', 'sulocha', 'shakti1', 'shakti2', 'shakti3', 'kin1', 'woman1', 'woman2', 'woman3']);
const MEN = new Set(['villager1', 'villager2', 'villager3', 'villager4', 'villager5', 'villager6', 'elder1', 'farmer', 'worker1', 'vishnuyasha', 'bhai1', 'bhai2', 'bhai3', 'markandeya']);
function polish(cfg) {
  cfg.shots.forEach((s, i) => {
    (s.cast || []).forEach((e, j) => {
      let nm = NAME.get(e.c); if (!nm) return;
      if (SWAP[nm] && !e.keep) { const pool = SWAP[nm]; nm = pool[(i * 3 + j) % pool.length]; e.c = CAST[nm]; }
      if (e.walk || e.keepPose || (e.pose && e.pose !== 'calm' && e.pose !== 'idle')) return;
      const pool = nm === 'kalki' ? (e.props && e.props.R ? POOL.kalkiR : POOL.kalki) : WOMEN.has(nm) ? POOL.woman : MEN.has(nm) ? POOL.man : null;
      if (pool) e.pose = pool[(i * 5 + j * 3) % pool.length];
    });
    const tn = s.tone, old = s.layers; if (old) s.layers = () => { const L = typeof old === 'function' ? old() : old; return L.concat([FX.dust({ seed: i + 3, color: tn === 'dusk' || tn === 'ember' ? '#ffd9b0' : tn === 'night' ? '#cfe0ff' : '#fff0d0', n: 30, a: tn === 'divine' || tn === 'dawn' ? .13 : .1 })]); };
  });
  return cfg;
}

VIDEO3(polish({
  title: 'कल्कि अवतार: कथा, कलि और सतयुग की वापसी', ending: 3.4, fadeIn: 1.4,
  music: { root: 'D', bpm: 52, seed: 11, level: 1 },
  shots: [
    /* ───────────────────────────── 1. the promise ───────────────────────────── */
    S('कल्कि भगवान विष्णु के वे अवतार होंगे जो कलियुग का अंत करेंगे,', D => ({ tone: 'cosmos', mood: 'wonder', energy: .4, tr: 'cut',
      cues: [{ at: .2, snd: 'bell', n: 19, v: .8 }, { at: 3, snd: 'chime', v: .5 }],
      layers: () => [FX.sky('cosmos', { stars: 150, glow: sun(960, 520, '#fff0c8', .5) }), FX.mandala({ x: 960, y: 520, r: 560, d: .2, a: .5, speed: .05 }), FX.yuga({ x: 960, y: 540, r: 330, d: .3, a: .9, ptr: [[0, 342], [D, 342]] }),
        FX.rays({ x: 960, y: -100, spread: 1.0, n: 7, a: .16, d: .32 }), FX.clouds({ y: 1040, d: .5, n: 12, scale: 1.5, spread: 80, col: ['#8d908a', '#2a2d2d'], a: .9, seed: 4 }), FX.motes({ n: 80, color: '#ffe9a8', size: 2.4, d: .66 })],
      cast: [{ c: C.vishnu, x: 960, y: 1040, s: .78, pose: 'divine', acts: [[1.5, 'bless', 1]], glow: { r: 560, color: '#fff0c0', a: .3 } }],
      cam: push(D, 960, 560, 1.0, 1.16) })),

    S('लेकिन कल्कि पुराण के अनुसार कलि के साथ होने वाली उनकी लड़ाई कलि की मौत के बिना ही समाप्त हो जाती है।', D => ({ tone: 'storm', mood: 'scheme', energy: .55, tr: 'fade',
      cues: [{ at: 1, snd: 'hit', v: .5 }, { at: D * .72, snd: 'sting', v: .5 }],
      layers: () => [...ash({ gc: '#7aff5a' }), lbl('कल्कि पुराण', 960, 130, .6, { size: 42 }), FX.rays({ x: 1450, y: -80, spread: .8, n: 5, a: .14, d: .3, color: '#ffe9a0' })],
      cast: [{ c: C.kalki, x: 1420, y: 975, s: .92, pose: 'guard', acts: [[2, 'hold', 1], [D * .6, 'calm', 1]], glow: { r: 460, color: '#ffe9a0', a: .22 } },
        { c: C.kali, x: [[0, 900], [D, 360]], y: 975, s: .95, flip: true, walk: [[0, 0], [D * .45, 0], [D * .55, 1]], walkSpeed: 5, pose: 'rage', acts: [[D * .4, 'stagger', .8]], alpha: [[0, 1], [D * .8, 1], [D, .15]], shadow: false }],
      cam: pan(D, 1000, 560, 800, 540, 1.02) })),

    S('हममें से ज़्यादातर लोगों ने कल्कि को सफ़ेद घोड़े पर सवार, हाथ में तलवार लिए और बुराई से लड़ते हुए देखा है,', D => ({ tone: 'dawn', mood: 'power', energy: .65, tr: 'whip',
      cues: [{ at: .1, snd: 'riser', dur: 2.5, v: .6 }],
      layers: () => [...dawn({ gx: 1500, gy: 400, peak: 200 }), FX.embers({ x: 900, y: 960, n: 40, r: 400, rise: 120, spawn: 4, d: .66, color: '#f0d9a0' })],
      cast: [{ c: C.kalkiHorse, x: [[0, 380], [D, 1560]], y: 985, s: .86, walk: 1, walkSpeed: 9, pose: 'strike', props: { R: 'sword' } }],
      cam: pan(D, 600, 600, 1380, 590, 1.05) })),

    S('पर उनकी कथा इससे कहीं आगे जाती है।', D => ({ tone: 'dawn', mood: 'wonder', energy: .4, tr: 'fade',
      layers: () => [...dawn({ gx: 960, gy: 380 }), FX.rays({ x: 960, y: 380, angle: Math.PI / 2, spread: 5, n: 14, a: .1, d: .3, len: 1500 })],
      cast: [{ c: C.kalkiHorse, x: 1380, y: 880, s: .5, pose: 'calm', d: .3 }],
      cam: push(D, 960, 640, 1.5, 1.0) })),

    S('ग्रंथ बताते हैं कि कल्कि का जन्म कहाँ होगा, उनके माता-पिता कौन होंगे, उनका स्वरूप कैसा होगा और उन्हें युद्ध की शिक्षा कौन देगा।', D => ({ tone: 'dawn', mood: 'wonder', energy: .45, tr: 'dip',
      layers: () => [...dawn({ gx: 900 }), FX.village({ x: 150, y: 950, n: 3, span: 360, s: .9, color: '#1c2220', d: .42, seed: 5 }),
        lbl('जन्म कहाँ?', 260, 330, D * .08, { world: true, size: 44, d: .7 }), lbl('माता-पिता कौन?', 760, 250, D * .3, { world: true, size: 44, d: .7 }), lbl('स्वरूप कैसा?', 1230, 250, D * .52, { world: true, size: 44, d: .7 }), lbl('शिक्षा कौन देगा?', 1620, 250, D * .74, { world: true, size: 44, d: .7 })],
      cast: [{ c: C.vishnuyasha, x: 700, y: 975, s: .78, pose: 'calm', alpha: fadeIn(D * .28, D * .4) }, { c: C.sumati, x: 880, y: 975, s: .74, pose: 'calm', alpha: fadeIn(D * .3, D * .42) },
        { c: C.kalki, x: 1240, y: 975, s: .84, pose: 'calm', alpha: fadeIn(D * .5, D * .62), glow: { r: 400, color: '#ffe9a0', a: .22 } }, { c: C.parshuram, x: 1620, y: 975, s: .84, pose: 'bless', alpha: fadeIn(D * .72, D * .84) }],
      cam: pan(D, 700, 580, 1250, 580, 1.0) })),

    S('कल्कि पुराण के अनुसार परशुराम जी उनके गुरु बनेंगे, उनका विवाह होगा, संतान होगी और वे कई शक्तिशाली शत्रुओं से लड़ेंगे,', D => ({ tone: 'dawn', mood: 'power', energy: .55, tr: 'fade',
      layers: () => [...dawn({ gx: 700, seed: 6 }), crowd(1480, 950, 11, 600, .8, { eyes: '#ff5a2a', color: '#0b0808' })],
      cast: [{ c: C.parshuram, x: 520, y: 975, s: .95, pose: 'bless', talk: [[.5, D * .45]] }, { c: C.kalki, x: 860, y: 975, s: .92, pose: 'calm', acts: [[D * .55, 'guard', 1]] },
        { c: C.padmavati, x: 1160, y: 975, s: .85, pose: 'calm', alpha: fadeIn(D * .3, D * .45), glow: { r: 380, color: '#ffe0c0', a: .2 } }],
      cam: pan(D, 800, 580, 1140, 570, 1.02) })),

    S('लेकिन उनका सबसे बड़ा कार्य कलियुग को समाप्त कर सतयुग को वापस लाना होगा।', D => ({ tone: 'cosmos', mood: 'hope', energy: .6, tr: 'glow',
      cues: [{ at: D * .5, snd: 'chime', v: .8 }, { at: D * .6, snd: 'bell', n: 26, v: .8 }],
      layers: () => [FX.sky('cosmos', { stars: 120, glow: sun(960, 540, '#ffd77a', .4) }), FX.mandala({ x: 960, y: 540, r: 600, d: .2, a: .5, speed: .1 }), FX.yuga({ x: 960, y: 540, r: 360, d: .3, ptr: [[0, 342], [D * .45, 359.5], [D * .451, 0], [D * .85, 72]] }),
        Object.assign(FX.glow(960, 540, 900, '#fff0b0', .5, .12), { fade: [D * .5, D * .85] }), FX.motes({ n: 70, color: '#ffe9a8', size: 2.4, d: .66 })],
      cast: [], cam: push(D, 960, 540, 1.0, 1.12) })),

    S('जब यह देखा जाता है कि यह सब कैसे होगा, तो कलि को लेकर एक चौंकाने वाली बात सामने आती है,', D => ({ tone: 'storm', mood: 'reveal', energy: .5, tr: 'iris', trAt: [960, 540],
      cues: [{ at: D * .6, snd: 'sting', v: .7 }],
      layers: () => [...ash({ gx: 960, gc: '#6aff5a' }), FX.rays({ x: 960, y: 300, spread: 2, n: 9, a: .08, d: .3, color: '#9aff6a' })],
      cast: [{ c: C.kali, x: 960, y: 1180, s: 1.5, pose: 'scheme', acts: [[D * .55, 'smirk', .8]], talk: [[1, D * .5]], glow: { r: 520, color: '#7aff5a', a: .2 }, shadow: false }],
      cam: push(D, 960, 520, 1.0, 1.35) })),

    S('पर उससे पहले यह समझना ज़रूरी है कि भगवान विष्णु कल्कि अवतार क्यों लेंगे।', D => ({ tone: 'divine', mood: 'divine', energy: .5, tr: 'glow',
      cues: [{ at: .3, snd: 'bell', n: 22, v: .8 }],
      layers: () => [...divine({ gx: 960, gy: 460 }), FX.lotus({ x: 960, y: 1000, s: .7, d: .5 })],
      cast: [{ c: C.vishnu, x: 960, y: 960, s: .92, pose: 'divine', acts: [[D * .5, 'bless', 1]], glow: { r: 560, color: '#ffe3a0', a: .3 } }],
      cam: push(D, 960, 540, 1.0, 1.25) })),

    /* ───────────────────────────── 2. the age of decay ───────────────────────────── */
    S('श्रीमद्भागवत पुराण के स्कंध बारह, अध्याय दो के अनुसार, जब तक कल्कि प्रकट होंगे, तब तक संसार पूरी तरह बदल चुका होगा।', D => ({ tone: 'storm', mood: 'dread', energy: .4, tr: 'dip',
      layers: () => [...ash(), FX.village({ x: 200, y: 955, n: 7, span: 1500, s: 1.1, color: '#0b0908', d: .42, ruin: true, seed: 9 }), lbl('श्रीमद्भागवत पुराण · स्कंध १२ · अध्याय २', 960, 130, .5, { size: 40 })],
      cast: [{ c: C.villager2, x: [[0, 240], [D, 980]], y: 985, s: .66, walk: 1, walkSpeed: 3.5, pose: 'grief', d: .5 }],
      cam: pan(D, 800, 600, 1150, 590, 1.0) })),

    S('जैसे-जैसे कलियुग आगे बढ़ेगा, लोग सच्चाई की परवाह कम करने लगेंगे और चरित्र से ज़्यादा महत्व धन को दिया जाएगा।', D => ({ tone: 'dusk', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [FX.sky('dusk', { glow: sun(1200, 480, '#ff9a4a', .35, 900) }), FX.clouds({ y: 340, d: .1, n: 9, col: ['#5a4038', '#1a1110'], a: .8, speed: 7 }), FX.ground({ y: 955, c1: '#1c1412', c2: '#060303', d: .45 }), FX.coinPile({ x: 640, y: 965, s: 1.2, d: .55 }),
        crowd(1350, 960, 9, 520, .62, { eyes: null, color: '#0c0807', d: .56 }), FX.coins({ x0: 500, x1: 1700, n: 70, d: .66 })],
      cast: [{ c: C.seth, x: 1000, y: 985, s: 1.0, pose: 'proud', glow: { r: 520, color: '#ffd36a', a: .3 } }, { c: C.villager3, x: 250, y: 985, s: .66, pose: 'plead', props: { R: 'diya' }, alpha: .75 }],
      cam: pan(D, 1000, 580, 800, 580, 1.0) })),

    S('यदि कोई व्यक्ति धनी है, तो बुरे कर्म करने के बावजूद लोग उसे सम्मानित मानेंगे,', D => ({ tone: 'dusk', mood: 'scheme', energy: .45, tr: 'cut',
      layers: () => [FX.sky('dusk', { glow: sun(960, 460, '#ffb060', .4, 900) }), FX.clouds({ y: 330, d: .1, n: 8, col: ['#5a4038', '#1a1110'], a: .8, speed: 6 }), FX.ground({ y: 955, c1: '#1c1412', c2: '#060303', d: .45 }), FX.coins({ n: 50, d: .66, seed: 3 }), FX.motes({ n: 60, color: '#ffd36a', size: 2.4, d: .66 })],
      cast: [{ c: C.seth, x: 960, y: 990, s: 1.08, pose: 'proud', acts: [[1, 'smirk', .8]], glow: { r: 560, color: '#ffd36a', a: .35 } },
        { c: C.villager1, x: 540, y: 985, s: .78, pose: 'namaste', acts: [[1.5, 'bow', 1]] }, { c: C.villager2, x: 1380, y: 985, s: .78, pose: 'namaste', acts: [[1.8, 'bow', 1]] }, { c: C.villager3, x: 280, y: 985, s: .66, pose: 'namaste', d: .5 }, { c: C.villager1, x: 1640, y: 985, s: .66, pose: 'namaste', d: .5 }],
      cam: push(D, 960, 600, 1.0, 1.15) })),

    S('और यदि कोई निर्धन है, तो सच बोलने पर भी लोग उसकी बात नहीं सुनेंगे।', D => ({ tone: 'storm', mood: 'despair', energy: .35, tr: 'fade',
      layers: () => ash({ gx: 700 }),
      cast: [{ c: C.villager3, x: 640, y: 990, s: 1.05, pose: 'plead', talk: true, props: { R: 'diya' } },
        { c: C.villager1, x: [[0, 1100], [D, 1800]], y: 985, s: .82, flip: true, walk: 1, walkSpeed: 5, pose: 'idle' }, { c: C.villager2, x: [[0, 1350], [D, 2100]], y: 985, s: .78, flip: true, walk: 1, walkSpeed: 5.3, pose: 'idle' }],
      cam: push(D, 900, 600, 1.0, 1.12) })),

    S('स्थिति इससे भी अधिक गंभीर हो जाएगी, क्योंकि ग्रंथों के अनुसार शासक ही लुटेरों जैसा व्यवहार करने लगेंगे।', D => ({ tone: 'ember', mood: 'dread', energy: .6, tr: 'wipe',
      cues: [{ at: 2.5, snd: 'hit', v: .6 }],
      layers: () => [...ember({ gx: 600 }), FX.village({ x: 100, y: 955, n: 4, span: 700, s: 1, color: '#0b0706', d: .4, ruin: true }), FX.coinPile({ x: 1500, y: 965, s: 1, d: .55 }), crowd(1250, 960, 10, 700, .8, { eyes: '#ff5a2a' })],
      cast: [{ c: C.rajaK, x: 960, y: 990, s: 1.05, pose: 'command', acts: [[3, 'rage', .8]], glow: { r: 520, color: '#ff6a30', a: .22 }, talk: [[1, 5]] }],
      cam: push(D, 960, 580, 1.0, 1.12) })),

    S('जो राजा प्रजा की रक्षा करने के लिए होता है, जब वही भय का कारण बन जाए,', D => ({ tone: 'ember', mood: 'dread', energy: .65, tr: 'cut',
      layers: () => [...ember({ gx: 960, seed: 5 }), FX.rays({ x: 960, y: 200, spread: 1.6, n: 9, a: .1, d: .3, color: '#ff9a60' })],
      cast: [{ c: C.rajaK, x: 640, y: 1500, s: 2.2, pose: 'rage', shadow: false, glow: { r: 600, color: '#ff6a30', a: .2 } },
        { c: C.villager1, x: 1380, y: 985, s: .6, pose: 'cower', d: .6 }, { c: C.villager2, x: 1500, y: 990, s: .56, pose: 'cower' }, { c: C.sumati, x: 1620, y: 985, s: .56, pose: 'cower' }],
      cam: pan(D, 800, 700, 1100, 640, 1.05) })),

    S('तो लोग अपनी संपत्ति छिनने और सत्ता के दुरुपयोग के डर से घर छोड़कर जंगलों और पहाड़ों की ओर भागने लगेंगे।', D => ({ tone: 'dusk', mood: 'despair', energy: .6, tr: 'whip',
      layers: () => [FX.sky('dusk', { glow: sun(300, 620, '#ff7a30', .5, 900) }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a4038', '#1a1110'], a: .8, speed: 9 }), FX.ridge({ y: 760, amp: 300, c1: '#1c1a1a', c2: '#080606', d: .15, seed: 7, peak: 360 }),
        FX.village({ x: -200, y: 955, n: 4, span: 900, s: 1, color: '#0b0706', d: .4, ruin: true }), FX.ground({ y: 955, c1: '#1a1210', c2: '#060303', d: .45 }), FX.tree({ x: 1750, y: 960, s: 1.1, d: .38, seed: 3 }), FX.embers({ x: 300, y: 900, n: 90, r: 400, rise: 500, spawn: 5, d: .66 }), FX.fog({ y: 940, a: .25, d: .52 })],
      cast: [{ c: C.villager1, x: [[0, 300], [D, 1560]], y: 990, s: .8, walk: 1, walkSpeed: 7, pose: 'cower' }, { c: C.sumati, x: [[0, 140], [D, 1400]], y: 985, s: .76, walk: 1, walkSpeed: 7.4, pose: 'grief' },
        { c: C.villager3, x: [[0, 20], [D, 1280]], y: 988, s: .78, walk: 1, walkSpeed: 6.8, pose: 'grief' }],
      cam: pan(D, 700, 580, 1300, 560, 1.0) })),

    S('इसके साथ ही भूख, रोग, अत्यधिक गर्मी-सर्दी और अनियमित वर्षा से लोग पीड़ित होंगे,', D => ({ tone: 'ember', mood: 'despair', energy: .45, tr: 'fade',
      layers: () => [FX.sky('ember', { glow: sun(1300, 300, '#ff9a50', .55, 900) }), FX.moon(1300, 300, 150, .05, { color: '#e8a070' }), FX.ridge({ y: 840, amp: 130, c1: '#1a0f0c', c2: '#070303', d: .2, seed: 4 }), FX.cracks({ y: 950, d: .45, seed: 5 }), FX.motes({ n: 90, color: '#c0a070', size: 2, d: .66, wind: 60 })],
      cast: [{ c: C.villager2, x: 760, y: 1000, s: 1.0, pose: 'grief', acts: [[2, 'stagger', 1]] }],
      cam: push(D, 960, 560, 1.0, 1.15) })),

    S('आयु और शक्ति घटेगी, और पौधों व पशुओं का आकार भी छोटा होता जाएगा,', D => ({ tone: 'storm', mood: 'despair', energy: .35, tr: 'cut',
      layers: () => [...ash({ gx: 1100 }), FX.tree({ x: 1500, y: 960, s: 1, d: .38, seed: 7, color: '#0a0a09' }), L(.6, (g, t) => { const k = 1 - .62 * smooth(0, D, t), x = 1180; g.save(); g.translate(x, 965); g.scale(k, k); g.strokeStyle = '#3a4a22'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -80, 0, -150); g.stroke(); g.fillStyle = '#4a5c2a'; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 24, -110, 30, 12, q * .5, 0, TAU); g.fill(); } g.restore(); })],
      cast: [{ c: C.villager3, x: 700, y: 995, s: [[0, 1.0], [D, .74]], pose: 'stagger', acts: [[1, 'grief', 1]] }],
      cam: push(D, 900, 600, 1.0, 1.1) })),

    S('यहाँ तक कि गायें भी बकरियों जितनी छोटी बताई गई हैं।', D => ({ tone: 'dusk', mood: 'despair', energy: .3, tr: 'fade',
      layers: () => [...ash({ gx: 960, gc: '#c0a070' }), L(.6, (g, t) => { const k = lerp(1.0, .4, EASE.io(smooth(.8, D - .6, t))); drawQuad(g, 760, 965, 1.5 * k, '#d9cfb0', false, t); drawQuad(g, 1260, 965, .6, '#a09470', false, t); g.font = '40px Tiro, serif'; g.textAlign = 'center'; g.fillStyle = rgba('#f0cf7a', smooth(2, 3, t)); g.fillText('गाय', 760, 1010 + 0); g.fillText('बकरी', 1260, 1010); })],
      cast: [], cam: push(D, 1010, 700, 1.0, 1.08) })),

    S('ये कलियुग के अंतिम पतन के वर्णन हैं,', D => ({ tone: 'storm', mood: 'dread', energy: .35, tr: 'fade',
      layers: () => [...ash(), FX.village({ x: 300, y: 955, n: 6, span: 1300, s: 1, color: '#0b0908', d: .42, ruin: true, seed: 3 }), FX.yuga({ x: 1560, y: 260, r: 150, d: .12, a: .55, ptr: [[0, 342], [D, 342]], labels: false })],
      cast: [], cam: push(D, 960, 560, 1.18, 1.0) })),

    S('जिनका अर्थ यह नहीं कि आज ही सब कुछ हो रहा है,', D => ({ tone: 'dawn', mood: 'calm', energy: .3, tr: 'glow',
      layers: () => [...dawn({ gx: 1200 }), FX.village({ x: 160, y: 955, n: 6, span: 1500, s: 1.05, color: '#242c2a', d: .42, seed: 4 })],
      cast: [{ c: C.villager1, x: 640, y: 995, s: .8, pose: 'calm' }, { c: C.sumati, x: 840, y: 990, s: .76, pose: 'calm' }, { c: C.kalki, x: 1130, y: 995, s: .42, pose: 'idle' }],
      cam: push(D, 900, 600, 1.0, 1.08) })),

    S('बल्कि यह कि एक ऐसा समय आएगा जब धर्म लगभग लुप्त हो जाएगा और तब भगवान विष्णु कल्कि रूप में प्रकट होंगे।', D => ({ tone: 'storm', mood: 'hope', energy: .5, tr: 'fade',
      cues: [{ at: D * .72, snd: 'chime', v: .9 }, { at: D * .72, snd: 'bell', n: 24, v: .8 }],
      layers: () => [FX.sky('storm', { glow: sun(960, 640, '#ffd77a', .2, 900) }), FX.clouds({ y: 300, d: .1, n: 8, col: ['#4a4640', '#121110'], a: .85, speed: 5 }), FX.ground({ y: 955, c1: '#201a14', c2: '#060505', d: .45 }), FX.lamp({ x: 960, y: 940, s: 1.3, d: .55, lvl: [[0, 1], [D * .62, .08], [D * .72, .06], [D * .95, .5]] }),
        Object.assign(FX.rays({ x: 960, y: -100, spread: 1.2, n: 8, a: .24, d: .3, color: '#fff0b0' }), { fade: [D * .72, D * .95] }), FX.motes({ n: 50, color: '#ffe9a8', size: 2, d: .66 })],
      cast: [{ c: C.vishnu, x: 960, y: 640, s: .62, pose: 'divine', alpha: fadeIn(D * .7, D * .95), glow: { r: 560, color: '#ffe3a0', a: .3 }, d: .4, shadow: false }],
      cam: K(D, [0, 960, 760, 1.2], [.6, 960, 760, 1.35], [1, 960, 560, 1.0]).length ? { keys: K(D, [0, 960, 780, 1.25], [.6, 960, 800, 1.4], [1, 960, 560, 1.0]) } : null })),

    /* ───────────────────────────── 3. Kali, the devas, the birthplace ───────────────────────────── */
    S('कल्कि पुराण में कलि केवल एक युग का नाम नहीं हैं, बल्कि एक जीवित पात्र और उनका परिवार भी बताया गया है,', D => ({ tone: 'storm', mood: 'dread', energy: .55, tr: 'dip',
      cues: [{ at: .4, snd: 'gong', v: .6 }],
      layers: () => [...ash({ gx: 960, gc: '#5aff4a' }), FX.rays({ x: 960, y: 200, spread: 2, n: 9, a: .08, d: .3, color: '#9aff6a' }), FX.fog({ y: 900, a: .3, d: .56, color: '#4a7a3a', speed: 20 })],
      cast: [{ c: C.kali, x: 960, y: 985, s: .98, pose: 'scheme', acts: [[3, 'command', 1]], talk: [[1, D * .5]], glow: { r: 520, color: '#7aff5a', a: .2 } },
        { c: C.kin1, x: 520, y: 985, s: .86, pose: 'cunning', alpha: fadeIn(1.5, 2.3) }, { c: C.kin2, x: 1400, y: 985, s: .86, pose: 'stern', alpha: fadeIn(2.2, 3) }],
      cam: push(D, 960, 590, 1.0, 1.12) })),

    S('जो अधर्म, कटु वाणी, भय और विनाश से जुड़ा है।', D => ({ tone: 'storm', mood: 'dread', energy: .6, tr: 'cut',
      cues: [{ at: .4, snd: 'hit', v: .4 }, { at: 1.1, snd: 'hit', v: .4 }, { at: 1.8, snd: 'hit', v: .4 }, { at: 2.5, snd: 'hit', v: .5 }],
      layers: () => [...ash({ gx: 960, gc: '#5aff4a' }), lbl('अधर्म', 520, 400, .3, { world: true, size: 74, box: false, color: GREENC, d: .7 }), lbl('कटु वाणी', 1420, 380, 1.0, { world: true, size: 74, box: false, color: GREENC, d: .7 }),
        lbl('भय', 560, 700, 1.7, { world: true, size: 74, box: false, color: GREENC, d: .7 }), lbl('विनाश', 1380, 700, 2.4, { world: true, size: 74, box: false, color: GREENC, d: .7 })],
      cast: [{ c: C.kali, x: 960, y: 1000, s: 1.05, pose: 'rage', talk: true, glow: { r: 560, color: '#7aff5a', a: .25 } }],
      cam: push(D, 960, 580, 1.0, 1.1) })),

    S('जब कलि का प्रभाव इतना बढ़ जाएगा कि देवता भी चिंतित हो उठेंगे,', D => ({ tone: 'hall', mood: 'dread', energy: .45, tr: 'fade',
      layers: () => [...hall({ fog: '#4a7a3a' }), FX.fog({ y: 960, a: .4, d: .64, color: '#3a6a2a', speed: 30 })],
      cast: [{ c: C.indra, x: 560, y: 985, s: .86, pose: 'grief' }, { c: C.agni, x: 800, y: 990, s: .82, pose: 'plead' }, { c: C.vayu, x: 1040, y: 988, s: .82, pose: 'cower' }, { c: C.varuna, x: 1280, y: 990, s: .82, pose: 'grief' }, { c: C.kubera, x: 1520, y: 988, s: .84, pose: 'stagger' }],
      cam: pan(D, 800, 580, 1150, 580, 1.0) })),

    S('तब ब्रह्मा जी के माध्यम से प्रार्थना होने पर भगवान विष्णु पृथ्वी पर अवतरित होने का वचन देंगे।', D => ({ tone: 'divine', mood: 'hope', energy: .55, tr: 'glow',
      cues: [{ at: D * .5, snd: 'bell', n: 22, v: .8 }, { at: D * .5, snd: 'chime', v: .7 }],
      layers: () => [...divine({ gx: 1250 }), FX.lotus({ x: 640, y: 980, s: .7, d: .5 })],
      cast: [{ c: C.brahma, x: 640, y: 970, s: .86, pose: 'seat', acts: [[2, 'bless', 1]], glow: { r: 480, color: '#fff0c0', a: .3 } }, { c: C.indra, x: 1000, y: 985, s: .64, pose: 'namaste' }, { c: C.agni, x: 1150, y: 985, s: .62, pose: 'namaste' }, { c: C.vayu, x: 1300, y: 985, s: .62, pose: 'namaste' },
        { c: C.vishnu, x: 1660, y: 990, s: .84, pose: 'bless', alpha: fadeIn(D * .4, D * .62), glow: { r: 520, color: '#ffe3a0', a: .3 } }],
      cam: pan(D, 800, 570, 1250, 560, 1.0) })),

    S('श्रीमद्भागवत पुराण के बारहवें स्कंध, अध्याय दो, श्लोक अठारह के अनुसार, कल्कि शंभल ग्राम में विष्णुयशा नामक प्रतिष्ठित ब्राह्मण के घर प्रकट होंगे।', D => ({ tone: 'dawn', mood: 'wonder', energy: .45, tr: 'dip',
      cues: [{ at: D * .72, snd: 'chime', v: .8 }],
      layers: () => [...dawn({ gx: 1000 }), lbl('भागवत पुराण · स्कंध १२ · अध्याय २ · श्लोक १८', 960, 130, .5, { size: 38 }), FX.village({ x: 250, y: 955, n: 7, span: 1400, s: 1.1, color: '#242c2a', d: .42, seed: 8 }),
        Object.assign(FX.rays({ x: 1000, y: -100, angle: Math.PI / 2, spread: .25, n: 5, a: .45, d: .3, color: '#fff0b0', len: 1300 }), { fade: [D * .5, D * .8] }), lbl('शंभल ग्राम', 520, 780, 1, { world: true, size: 46, d: .7 })],
      cast: [{ c: C.vishnuyasha, x: 1000, y: 995, s: .92, pose: 'calm', acts: [[D * .6, 'namaste', 1]], glow: { r: 460, color: '#ffe9a0', a: [[0, 0], [D * .6, 0], [D * .85, .35]] } }],
      cam: pan(D, 700, 600, 1050, 590, 1.05) })),

    S('उत्तर प्रदेश के संभल को लेकर कई मान्यताएँ हैं,', D => ({ tone: 'hall', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [FX.sky('hall', { stars: 90, glow: sun(960, 500, '#e6dcc0', .22, 900) }), FX.mandala({ x: 960, y: 500, r: 620, d: .25, a: .35, speed: .04 }), FX.pulse({ x: 960, y: 540, r: 260, d: .5 }), FX.pulse({ x: 520, y: 620, r: 120, color: '#8da0a0', d: .5 }), FX.pulse({ x: 1420, y: 420, r: 120, color: '#8da0a0', d: .5 }), FX.pulse({ x: 1560, y: 700, r: 100, color: '#8da0a0', d: .5 }),
        lbl('संभल', 960, 400, .6, { world: true, size: 96, box: false, d: .7 }), FX.motes({ n: 60, color: '#e6dcc0', size: 2, d: .66 })],
      cast: [], cam: push(D, 960, 540, 1.0, 1.12) })),

    S('लेकिन श्लोक में आधुनिक भौगोलिक स्थान नहीं, केवल ग्राम और परिवार का उल्लेख मिलता है।', D => ({ tone: 'hall', mood: 'reveal', energy: .35, tr: 'fade',
      layers: () => [FX.sky('hall', { stars: 40, glow: sun(960, 500, '#ffd77a', .2, 800) }), FX.manuscript({ x: 960, y: 480, w: 900, h: 360, hl: 2, d: .5 }), FX.motes({ n: 50, color: '#ffe29a', size: 2, d: .66 }),
        lbl('ग्राम', 700, 800, D * .4, { world: true, size: 64, box: false, d: .7 }), lbl('परिवार', 1240, 800, D * .65, { world: true, size: 64, box: false, d: .7 })],
      cast: [], cam: push(D, 960, 560, 1.0, 1.14) })),

    S('जहाँ भागवत पुराण विष्णुयशा को कल्कि के पिता बताते हैं,', D => ({ tone: 'dawn', mood: 'hope', energy: .4, tr: 'dip',
      layers: () => [...dawn({ gx: 1100 }), lbl('भागवत पुराण', 960, 130, .4, { size: 40 }), FX.village({ x: 1100, y: 955, n: 3, span: 700, s: 1, color: '#242c2a', d: .42, seed: 2 })],
      cast: [{ c: C.vishnuyasha, x: 780, y: 995, s: 1.0, pose: 'calm', glow: { r: 420, color: '#ffe9a0', a: .2 } }, { c: C.kalki, x: 1010, y: 995, s: .34, pose: 'idle', glow: { r: 260, color: '#ffe9a0', a: .35 } }],
      cam: push(D, 900, 640, 1.0, 1.25) })),

    S('वहीं महाभारत के एक प्रसंग में विष्णुयशा कल्कि के ही नाम के हिस्से के रूप में आता है।', D => ({ tone: 'night', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [...night({ moon: false, glow: sun(960, 400, '#ffe3a0', .25, 800) }), FX.tree({ x: 300, y: 960, s: 1.1, d: .38, seed: 5 }), lbl('महाभारत', 960, 130, .4, { size: 40 }),
        lbl('कल्कि', 960, 470, 1.0, { size: 120, box: false, color: GOLDC }), lbl('विष्णुयशा', 1400, 470, 2.0, { size: 120, box: false, color: '#f6efd5' })],
      cast: [{ c: C.markandeya, x: 560, y: 990, s: .9, pose: 'bless', talk: true }],
      cam: push(D, 960, 560, 1.0, 1.06) })),

    S('कल्कि पुराण के अनुसार विष्णुयशा का विवाह सुमति से होगा, जो कल्कि की माता बनेंगी,', D => ({ tone: 'dawn', mood: 'hope', energy: .4, tr: 'glow',
      layers: () => [...dawn({ gx: 960 }), FX.petals({ n: 40, d: .66, vx: 40 }), FX.glow(960, 700, 700, '#ffd77a', .25, .5)],
      cast: [{ c: C.vishnuyasha, x: 740, y: 995, s: .95, pose: 'namaste', acts: [[2, 'calm', 1]] }, { c: C.sumati, x: 1180, y: 990, s: .9, pose: 'namaste', acts: [[2.4, 'bless', 1]] }],
      cam: push(D, 960, 600, 1.0, 1.14) })),

    S('और उनके तीन भाई कवि, प्रज्ञ और सुमंत्र बताए गए हैं।', D => ({ tone: 'dawn', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [...dawn({ gx: 800 }), lbl('कवि', 420, 230, .6, { world: true, size: 52, d: .7 }), lbl('प्रज्ञ', 780, 230, 1.5, { world: true, size: 52, d: .7 }), lbl('सुमंत्र', 1140, 230, 2.4, { world: true, size: 52, d: .7 })],
      cast: [{ c: C.bhai1, x: 420, y: 995, s: .86, pose: 'calm' }, { c: C.bhai2, x: 780, y: 995, s: .86, pose: 'calm' }, { c: C.bhai3, x: 1140, y: 995, s: .86, pose: 'calm' }, { c: C.kalki, x: 1560, y: 995, s: .92, pose: 'calm', glow: { r: 420, color: '#ffe9a0', a: .22 } }],
      cam: pan(D, 700, 570, 1200, 570, 1.0) })),

    /* ───────────────────────────── 4. birth, childhood, teacher, gifts ───────────────────────────── */
    S('कल्कि पुराण के अनुसार उनका जन्म साधारण शिशु की तरह नहीं होगा;', D => ({ tone: 'night', mood: 'wonder', energy: .4, tr: 'dip',
      cues: [{ at: D * .5, snd: 'chime', v: .6 }],
      layers: () => [...night({ moon: false }), FX.village({ x: 700, y: 955, n: 3, span: 700, s: 1.1, color: '#0a1012', d: .42, seed: 6 }), Object.assign(FX.glow(960, 120, 600, '#fff0c0', .9, .2), { fade: [0, D * .6] }),
        Object.assign(FX.rays({ x: 1000, y: -50, angle: Math.PI / 2, spread: .3, n: 5, a: .35, d: .3, color: '#fff0b0', len: 1300 }), { fade: [D * .25, D * .8] })],
      cast: [{ c: C.sumati, x: 960, y: 995, s: .86, pose: 'calm', acts: [[D * .5, 'namaste', 1]] }],
      cam: pan(D, 960, 420, 960, 640, 1.0) })),

    S('माधव (वैशाख) मास के शुक्ल पक्ष की द्वादशी को वे चतुर्भुज दिव्य रूप में प्रकट होंगे,', D => ({ tone: 'divine', mood: 'reveal', energy: .75, tr: 'flash',
      cues: [{ at: .1, snd: 'riser', dur: 1.8, v: .8 }, { at: 1.8, snd: 'bell', n: 28, v: .9 }, { at: 1.8, snd: 'chime', v: .9 }],
      layers: () => [...divine({ gx: 960, gy: 480 }), FX.moon(380, 300, 90, .08, { color: '#f4f0d8' }), lbl('वैशाख · शुक्ल पक्ष · द्वादशी', 380, 470, 1.4, { size: 36 }), FX.lotus({ x: 960, y: 1010, s: .7, d: .5 })],
      cast: [{ c: C.vishnu, x: 960, y: 970, s: .98, pose: 'divine', acts: [[2, 'unleash', 1]], alpha: fadeIn(1, 2), glow: { r: 640, color: '#ffe3a0', a: .38 } }],
      cam: push(D, 960, 540, 1.0, 1.2) })),

    S('जहाँ महाषष्ठी, अंबिका और सावित्री जैसी दिव्य शक्तियाँ उनकी सेवा करेंगी।', D => ({ tone: 'divine', mood: 'divine', energy: .6, tr: 'cut',
      cues: [{ at: .3, snd: 'bell', n: 24, v: .7 }],
      layers: () => [...divine({ gx: 960, gy: 480 }), lbl('महाषष्ठी', 480, 270, .8, { world: true, size: 46, d: .7 }), lbl('अंबिका', 1340, 270, 1.8, { world: true, size: 46, d: .7 }), lbl('सावित्री', 1600, 270, 2.8, { world: true, size: 46, d: .7 })],
      cast: [{ c: C.vishnu, x: 960, y: 975, s: .92, pose: 'divine', glow: { r: 620, color: '#ffe3a0', a: .35 } }, { c: C.shakti1, x: 520, y: 990, s: .78, pose: 'namaste', alpha: fadeIn(.5, 1.2) }, { c: C.shakti2, x: 1380, y: 990, s: .78, pose: 'namaste', alpha: fadeIn(1.5, 2.2) }, { c: C.shakti3, x: 1620, y: 990, s: .74, pose: 'bow', alpha: fadeIn(2.5, 3.2) }],
      cam: push(D, 1000, 560, 1.0, 1.08) })),

    S('फिर ब्रह्मा जी के कहने पर पवनदेव उनसे चतुर्भुज रूप त्यागकर मानवीय रूप लेने का अनुरोध करेंगे,', D => ({ tone: 'divine', mood: 'hope', energy: .5, tr: 'fade',
      layers: () => [...divine({ gx: 1300, gy: 460 }), FX.motes({ n: 90, color: '#e8f0ff', size: 2, d: .68, wind: 160 }), FX.petals({ n: 25, d: .68, vx: 260, colors: ['#e8f0ff', '#fff0e0'] })],
      cast: [{ c: C.brahma, x: 330, y: 940, s: .56, pose: 'seat', alpha: .85, d: .4, glow: { r: 300, color: '#fff0c0', a: .25 } }, { c: C.vayu, x: 760, y: 990, s: .9, pose: 'plead', acts: [[3, 'namaste', 1]], talk: [[.5, 4]] }, { c: C.vishnu, x: 1330, y: 985, s: .96, pose: 'divine', acts: [[4.2, 'calm', 1]], glow: { r: 600, color: '#ffe3a0', a: .3 } }],
      cam: pan(D, 800, 570, 1100, 570, 1.0) })),

    S('जिसके बाद वे सामान्य बालक की तरह बड़े होंगे।', D => ({ tone: 'dawn', mood: 'hope', energy: .4, tr: 'glow',
      layers: () => [...dawn({ gx: 1100 }), FX.village({ x: 160, y: 955, n: 5, span: 1100, s: 1, color: '#242c2a', d: .42, seed: 4 })],
      cast: [{ c: C.vishnu, x: 1150, y: 985, s: .9, pose: 'divine', alpha: fadeOut(.6, 1.8), glow: { r: 500, color: '#ffe3a0', a: .25 } }, { c: C.kalki, x: 1150, y: 990, s: [[0, .3], [D, .66, 'out']], pose: 'idle', alpha: fadeIn(.8, 2), acts: [[D * .6, 'calm', 1]] },
        { c: C.sumati, x: 760, y: 990, s: .84, pose: 'bless' }],
      cam: push(D, 960, 640, 1.0, 1.1) })),

    S('बाद में वे महेंद्र पर्वत पर परशुराम जी के आश्रम जाकर वेद, धनुर्वेद और चौंसठ कलाओं की शिक्षा लेंगे।', D => ({ tone: 'dawn', mood: 'wonder', energy: .5, tr: 'wipe',
      layers: () => [FX.sky('dawn', { glow: sun(1500, 300, '#fff0c0', .55) }), FX.clouds({ y: 520, d: .1, n: 9, col: ['#f4efe0', '#7a8a88'], a: .8, speed: 6 }), FX.ridge({ y: 640, amp: 340, c1: '#6a7c78', c2: '#2a3836', d: .12, seed: 24, peak: 440 }), FX.ridge({ y: 840, amp: 220, c1: '#44544f', c2: '#1a2422', d: .22, seed: 26, peak: 260 }),
        FX.ground({ y: 955, c1: '#3b4034', c2: '#101310', d: .45 }), FX.village({ x: 1560, y: 955, n: 1, span: 10, s: 1.5, color: '#1a1e1a', d: .42 }), FX.fog({ y: 930, a: .3, d: .52, color: '#e8e0c4' }), lbl('महेंद्र पर्वत', 960, 130, .5, { size: 44 })],
      cast: [{ c: C.kalki, x: [[0, -140], [D * .55, 880], [D, 880]], y: 995, s: .86, walk: [[0, 1], [D * .52, 1], [D * .58, 0]], walkSpeed: 5.5, pose: 'calm', props: { L: 'bow', R: 'veda' }, acts: [[D * .6, 'namaste', 1]] },
        { c: C.parshuram, x: 1340, y: 990, s: 1.0, pose: 'stern', acts: [[D * .55, 'bless', 1]] }],
      cam: pan(D, 700, 590, 1180, 580, 1.0) })),

    S('शिक्षा पूरी होने पर परशुराम जी उन्हें जन्म के उद्देश्य और पद्मा नामक राजकुमारी के बारे में बताएँगे।', D => ({ tone: 'dawn', mood: 'wonder', energy: .45, tr: 'fade',
      layers: () => [...dawn({ gx: 960, peak: 260, seed: 24 }), Object.assign(FX.glow(960, 640, 520, '#ffe0c0', .5, .5), { fade: [D * .45, D * .8] })],
      cast: [{ c: C.parshuram, x: 520, y: 990, s: .96, pose: 'bless', talk: [[.4, D * .8]] }, { c: C.kalki, x: 1400, y: 990, s: .92, pose: 'calm' },
        { c: C.padmavati, x: 960, y: 900, s: .5, pose: 'calm', alpha: [[0, 0], [D * .45, 0], [D * .8, .6]], glow: { r: 300, color: '#ffe0c0', a: .3 }, d: .5, shadow: false }],
      cam: push(D, 960, 590, 1.0, 1.12) })),

    S('अभियान से पहले कल्कि महादेव की आराधना करेंगे,', D => ({ tone: 'night', mood: 'divine', energy: .5, tr: 'dip',
      cues: [{ at: .4, snd: 'bell', n: 20, v: .8 }],
      layers: () => [FX.sky('night', { stars: 240, moon: { x: 400, y: 220, r: 90 } }), FX.ridge({ y: 650, amp: 360, c1: '#bfcde0', c2: '#3a4a60', d: .1, seed: 30, peak: 420, a: .55 }), FX.ridge({ y: 860, amp: 200, c1: '#2a3a4c', c2: '#0a1018', d: .22, seed: 31 }),
        FX.ground({ y: 955, c1: '#18222c', c2: '#05080c', d: .45, rim: '#cfe0f5' }), FX.fog({ y: 930, a: .3, d: .52, color: '#9fb0c8' }), FX.mandala({ x: 1400, y: 460, r: 420, d: .3, a: .35, speed: .05, color: '#cfe0ff' }), FX.motes({ n: 70, color: '#e8f0ff', size: 2.2, d: .66 })],
      cast: [{ c: C.kalki, x: 640, y: 995, s: .86, pose: 'namaste', acts: [[D * .55, 'bow', 1]] }, { c: C.mahadev, x: 1400, y: 990, s: 1.02, pose: 'bless', glow: { r: 520, color: '#cfe0ff', a: .25 } }],
      cam: push(D, 1000, 560, 1.0, 1.12) })),

    S('जिनसे उन्हें रूप बदलने व कहीं भी जाने में सक्षम दिव्य घोड़ा,', D => ({ tone: 'night', mood: 'wonder', energy: .55, tr: 'cut',
      cues: [{ at: 1.2, snd: 'chime', v: .8 }],
      layers: () => [...night({ mx: 400, my: 220 }), Object.assign(FX.rays({ x: 480, y: -80, angle: Math.PI / 2, spread: .4, n: 5, a: .3, d: .3, color: '#fff0b0', len: 1300 }), { fade: [.8, 2.2] })],
      cast: [{ c: C.mahadev, x: 1480, y: 990, s: .96, pose: 'bless', glow: { r: 500, color: '#cfe0ff', a: .22 } }, { c: C.kalki, x: 1060, y: 995, s: .84, pose: 'calm', acts: [[2, 'point', 1]] },
        { c: C.horse, x: 480, y: 990, s: .72, alpha: fadeIn(1, 2.4), glow: { r: 460, color: '#fff0c0', a: .3 } }],
      cam: pan(D, 1000, 580, 800, 580, 1.0) })),

    S('ज्ञानी व संवाद करने वाला शुक नामक तोता,', D => ({ tone: 'night', mood: 'wonder', energy: .45, tr: 'cut',
      layers: () => night({ mx: 1500, my: 220 }),
      cast: [{ c: C.kalki, x: 980, y: 1000, s: 1.0, pose: 'calm', glow: { r: 420, color: '#ffe9a0', a: .18 } },
        { c: C.parrot, x: [[0, -100], [D * .55, 870], [D * .62, 870]], y: [[0, 220], [D * .55, 400], [D * .62, 496]], s: [[0, 1.2], [D, .62]], walk: [[0, 1], [D * .55, 1], [D * .62, 0]], talk: [[D * .65, D]], d: .7 }],
      cam: push(D, 900, 560, 1.0, 1.28) })),

    S('और रत्नजड़ित मूठ वाली तेज़ तलवार मिलेगी।', D => ({ tone: 'night', mood: 'power', energy: .55, tr: 'cut',
      cues: [{ at: 1.3, snd: 'hit', v: .7 }, { at: 1.3, snd: 'chime', v: .8 }],
      layers: () => [...night({ mx: 1500, my: 220 }), Object.assign(FX.glow(1000, 480, 600, '#fff6d0', .8, .72), { fade: [1.2, 2] }), FX.bolt({ t0: 1.3, dur: .35, from: [1000, 700], to: [1000, 200], color: '#fff6d0', d: .7 })],
      cast: [{ c: C.mahadev, x: 520, y: 990, s: .98, pose: 'bless', acts: [[.5, 'command', 1]], glow: { r: 500, color: '#cfe0ff', a: .22 } }, { c: C.kalki, x: 1260, y: 995, s: .96, pose: 'idle', props: { R: 'sword' }, acts: [[1.2, 'strike', .8], [D * .8, 'hold', 1]], glow: { r: 420, color: '#ffe9a0', a: .2 } }],
      cam: push(D, 1000, 560, 1.0, 1.15) })),

    S('भागवत पुराण के अनुसार उनके घोड़े का नाम देवदत्त है,', D => ({ tone: 'dawn', mood: 'calm', energy: .35, tr: 'dip',
      layers: () => [...dawn({ gx: 1300 }), lbl('भागवत पुराण', 960, 130, .4, { size: 40 }), lbl('देवदत्त', 1000, 400, 1.4, { world: true, size: 76, box: false, color: GOLDC, d: .7 })],
      cast: [{ c: C.horse, x: 740, y: 995, s: 1.1, pose: 'idle' }],
      cam: push(D, 900, 620, 1.0, 1.15) })),

    S('जबकि चित्रों में दिखने वाले पंखों वाले सफ़ेद घोड़े की छवि परवर्ती कला परंपराओं से आई है।', D => ({ tone: 'hall', mood: 'reveal', energy: .4, tr: 'fade',
      layers: () => [FX.sky('hall', { glow: sun(960, 500, '#e6dcc0', .2, 900) }), FX.ground({ y: 1000, c1: '#151615', c2: '#050505', d: .45, rim: false }), lbl('परवर्ती कला परंपरा', 960, 120, .6, { size: 44 }),
        L(.5, (g, t) => { g.save(); g.fillStyle = '#d6c590'; g.beginPath(); g.roundRect(520, 190, 880, 800, 14); g.fill(); const gr = g.createRadialGradient(960, 600, 100, 960, 600, 560); gr.addColorStop(0, 'rgba(255,240,190,.5)'); gr.addColorStop(1, 'rgba(90,60,20,.45)'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#c9a24a'; g.lineWidth = 26; g.stroke(); g.strokeStyle = '#7a5a20'; g.lineWidth = 4; g.strokeRect(518, 188, 884, 804); g.restore(); })],
      cast: [{ c: C.horseWinged, x: 880, y: 930, s: .72, pose: 'idle' }],
      cam: push(D, 960, 560, 1.0, 1.08) })),

    /* ───────────────────────────── 5. Padmavati and the campaigns ───────────────────────────── */
    S('कल्कि पुराण के अनुसार सिंहल द्वीप के राजा बृहद्रथ और रानी कौमुदी की पुत्री पद्मावती को महादेव का वरदान था कि विष्णु ही उनके पति होंगे,', D => ({ tone: 'night', mood: 'wonder', energy: .45, tr: 'dip',
      cues: [{ at: .4, snd: 'bell', n: 22, v: .6 }, { at: D * .6, snd: 'chime', v: .7 }],
      layers: () => [...seaSet({ px: 1600 }), lbl('सिंहल द्वीप', 960, 130, .5, { size: 44 })],
      cast: [{ c: C.mahadev, x: 960, y: 1040, s: 1.3, d: .5, alpha: [[0, 0], [D * .4, 0], [D * .65, .32]], blur: 3, pose: 'bless', shadow: false, glow: { r: 520, color: '#cfe0ff', a: .2 } },
        { c: C.padmavati, x: 960, y: 995, s: .94, pose: 'calm', glow: { r: 420, color: '#ffe0c0', a: .2 } }, { c: C.brihadratha, x: 520, y: 990, s: .66, pose: 'calm' }, { c: C.kaumudi, x: 1400, y: 990, s: .64, pose: 'calm' }],
      cam: push(D, 960, 580, 1.0, 1.12) })),

    S('और जो पुरुष कामनावश उन्हें देखेगा वह स्त्री बन जाएगा।', D => ({ tone: 'night', mood: 'scheme', energy: .5, tr: 'fade',
      cues: [{ at: D * .5, snd: 'chime', v: .8 }],
      layers: () => [...seaSet({ px: 1700 }), Object.assign(FX.orbit({ x: 560, y: 650, r: 160, n: 40, size: 3, speed: 1.2, d: .68 }), { fade: [D * .4, D * .7] }), FX.motes({ n: 60, color: '#ffd9f0', size: 2.6, d: .68 })],
      cast: [{ c: C.padmavati, x: 1380, y: 995, s: .94, pose: 'calm', glow: { r: 480, color: '#ffe0c0', a: .3 } }, { c: C.villager3, x: 560, y: 995, s: .9, pose: 'idle', acts: [[1, 'shock', .6]], alpha: fadeOut(D * .42, D * .62) }, { c: C.rama, x: 560, y: 995, s: .9, pose: 'shock', acts: [[D * .7, 'calm', 1]], alpha: fadeIn(D * .45, D * .65) }],
      cam: push(D, 960, 600, 1.0, 1.08) })),

    S('शुक तोते के संदेशों के बाद कल्कि सिंहल पहुँचेंगे;', D => ({ tone: 'night', mood: 'hope', energy: .55, tr: 'whip',
      layers: () => [...seaSet({ px: 1700, mx: 1200 }), FX.embers({ x: 900, y: 900, n: 30, r: 600, rise: 80, spawn: 4, d: .66, color: '#cfe0ff' })],
      cast: [{ c: C.kalkiHorse, x: [[0, 200], [D, 1500]], y: 1010, s: .78, walk: 1, walkSpeed: 8, pose: 'calm', props: { R: 'sword' } }, { c: C.parrot, x: [[0, 520], [D, 1850]], y: [[0, 420], [D, 380]], s: .8, walk: 1, talk: true, d: .7 }],
      cam: pan(D, 700, 600, 1250, 590, 1.0) })),

    S('वहाँ सोते हुए कल्कि को देखकर पद्मावती उनका तमाल के समान श्याम वर्ण, पीतांबर, कमल-नयन,', D => ({ tone: 'night', mood: 'wonder', energy: .35, tr: 'dip',
      layers: () => [FX.sky('night', { stars: 140, glow: sun(800, 500, '#ffe0b0', .3, 900) }), FX.ridge({ y: 780, amp: 160, c1: '#15221f', c2: '#070b0b', d: .18, seed: 14 }), FX.ground({ y: 975, c1: '#241a14', c2: '#080605', d: .45 }), FX.lotus({ x: 900, y: 1040, s: .8, d: .5 }),
        L(.55, (g, t) => { g.save(); g.fillStyle = '#c9a24a'; g.beginPath(); g.ellipse(920, 975, 640, 30, 0, 0, TAU); g.fill(); g.fillStyle = '#e8d8a0'; g.beginPath(); g.ellipse(920, 960, 600, 20, 0, 0, TAU); g.fill(); g.restore(); }), FX.motes({ n: 50, color: '#ffe9a8', size: 2, d: .66 })],
      cast: [{ c: C.kalki, x: 560, y: 940, s: .9, rot: 90, pose: 'sleep', glow: { r: 360, color: '#ffe9a0', a: .22 }, shadow: false }, { c: C.padmavati, x: 1500, y: 995, s: .92, pose: 'shock', acts: [[2, 'calm', 1.2]] }],
      cam: { keys: K(D, [0, 1050, 600, 1.0], [1, 840, 760, 1.4]) } })),

    S('आजानुबाहु भुजाएँ, वक्षस्थल पर श्रीवत्स व कौस्तुभ मणि', D => ({ tone: 'night', mood: 'reveal', energy: .45, tr: 'glow',
      cues: [{ at: 1.2, snd: 'chime', v: .7 }],
      layers: () => [FX.sky('night', { stars: 120, glow: sun(960, 640, '#ffe0b0', .35, 900) }), FX.glow(960, 700, 360, '#9ae0ff', .5, .5), lbl('श्रीवत्स', 620, 640, 1.2, { world: true, size: 54, d: .7 }), lbl('कौस्तुभ मणि', 1330, 640, 2.2, { world: true, size: 54, d: .7 }), FX.motes({ n: 40, color: '#ffe9a8', size: 2, d: .66 })],
      cast: [{ c: C.kalki, x: 960, y: 1240, s: 1.3, pose: 'idle', glow: { r: 520, color: '#ffe9a0', a: .22 }, shadow: false }],
      cam: { keys: K(D, [0, 960, 760, 1.0], [.5, 960, 640, 1.5], [1, 960, 700, 1.7]) } })),

    S('और सूर्य से भी अधिक तेज देखेंगी।', D => ({ tone: 'night', mood: 'triumph', energy: .8, tr: 'cut',
      cues: [{ at: .8, snd: 'riser', dur: 1.4, v: .7 }, { at: 2.2, snd: 'gong', v: .9 }],
      layers: () => [FX.sky('dusk', { glow: sun(480, 300, '#ffb040', .8, 700) }), FX.moon(480, 300, 120, .05, { color: '#ffd070' }), FX.ground({ y: 960, c1: '#1a120e', c2: '#060303', d: .45 }),
        Object.assign(FX.glow(1200, 520, 1900, '#fff6d8', 1.0, .72), { fade: [.8, 2.8] }), Object.assign(FX.rays({ x: 1200, y: 480, angle: Math.PI / 2, spread: 6.2, n: 22, a: .35, d: .7, color: '#fff6d8', len: 1800 }), { fade: [1, 3] })],
      cast: [{ c: C.kalki, x: 1200, y: 1000, s: .96, pose: 'divine', acts: [[1, 'unleash', 1]], glow: { r: 700, color: '#fff0c0', a: .45 } }, { c: C.padmavati, x: 1620, y: 1000, s: .8, pose: 'shock', acts: [[2.2, 'namaste', 1]], d: .5 }],
      cam: push(D, 1000, 560, 1.0, 1.12) })),

    S('विवाह के बाद वे शंभल लौटेंगे और उनके दो पुत्र जय व विजय होंगे।', D => ({ tone: 'dawn', mood: 'hope', energy: .45, tr: 'glow',
      layers: () => [...dawn({ gx: 1000 }), FX.village({ x: 160, y: 955, n: 6, span: 1500, s: 1, color: '#242c2a', d: .42, seed: 5 }), FX.petals({ n: 30, d: .66, vx: 40 }), lbl('जय', 1330, 450, 2.4, { world: true, size: 50, d: .7 }), lbl('विजय', 1520, 450, 3.2, { world: true, size: 50, d: .7 })],
      cast: [{ c: C.kalki, x: 700, y: 995, s: .9, pose: 'calm' }, { c: C.padmavati, x: 1010, y: 990, s: .84, pose: 'calm' }, { c: C.kalki, x: 1330, y: 995, s: .38, pose: 'idle', alpha: fadeIn(2.2, 3) }, { c: C.kalki, x: 1520, y: 995, s: .38, pose: 'idle', alpha: fadeIn(3, 3.8) }],
      cam: pan(D, 800, 600, 1100, 590, 1.0) })),

    S('इसके बाद कल्कि विभिन्न अभियानों में निकलेंगे—', D => ({ tone: 'dusk', mood: 'power', energy: .7, tr: 'whip',
      cues: [{ at: .1, snd: 'riser', dur: 2, v: .7 }, { at: 2.2, snd: 'boom', v: .6 }],
      layers: () => [FX.sky('dusk', { glow: sun(1500, 480, '#ff9a4a', .55, 1000) }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#6a4a40', '#1a1110'], a: .8, speed: 12 }), FX.ridge({ y: 780, amp: 260, c1: '#241714', c2: '#0a0605', d: .15, seed: 33, peak: 300 }), FX.ground({ y: 975, c1: '#241713', c2: '#080403', d: .45, rim: '#ff9a60' }), FX.embers({ x: 900, y: 980, n: 60, r: 700, rise: 200, spawn: 4, d: .66, color: '#ffb060' })],
      cast: [{ c: C.kalkiHorse, x: [[0, 100], [D, 1700]], y: 1010, s: .9, walk: 1, walkSpeed: 11, pose: 'strike', props: { R: 'sword' } }],
      cam: pan(D, 500, 640, 1500, 620, 1.05) })),

    S('कीकट प्रदेश में जिन से संघर्ष,', D => ({ tone: 'dusk', mood: 'war', energy: .7, tr: 'cut',
      cues: [{ at: 1, snd: 'hit', v: .7 }, { at: 2, snd: 'hit', v: .7 }],
      layers: () => [FX.sky('dusk', { glow: sun(900, 600, '#d09040', .5, 1000) }), FX.clouds({ y: 400, d: .1, n: 7, col: ['#7a5a40', '#2a1c14'], a: .7, speed: 14 }), FX.ground({ y: 955, c1: '#6a4a2a', c2: '#1a0f08', d: .45, rim: '#ffcf90' }), FX.fog({ y: 920, a: .35, d: .6, color: '#4a7a3a', speed: 40 }), lbl('कीकट प्रदेश', 960, 130, .4, { size: 44 }),
        FX.bolt({ t0: 1, dur: .3, from: [700, 520], to: [1250, 600], color: '#ffe9a0', d: .7 }), FX.bolt({ t0: 2, dur: .3, from: [700, 520], to: [1250, 700], color: '#ffe9a0', d: .7 })],
      cast: [{ c: C.kalki, x: 620, y: 1000, s: .94, pose: 'guard', props: { R: 'sword' }, acts: [[.9, 'strike', .3], [1.4, 'guard', .5], [1.9, 'strike', .3]], glow: { r: 420, color: '#ffe9a0', a: .22 } }, { c: C.kin2, x: 1320, y: 1000, s: 1.15, pose: 'roar', alpha: .72, blur: 2, glow: { r: 520, color: '#7aff5a', a: .3 }, shadow: false, acts: [[1.2, 'stagger', .5], [2.3, 'roar', .5]] }],
      cam: { keys: K(D, [0, 960, 590, 1.0], [1, 980, 570, 1.12]), shake: 2 } })),

    S('हिमालय क्षेत्र में कटुध्वज व विकंज का सामना,', D => ({ tone: 'dawn', mood: 'war', energy: .6, tr: 'wipe',
      layers: () => [...snow(), lbl('हिमालय क्षेत्र', 960, 130, .4, { size: 44 })],
      cast: [{ c: C.kalki, x: 560, y: 1000, s: .94, pose: 'guard', props: { R: 'sword' }, glow: { r: 420, color: '#ffe9a0', a: .2 } }, { c: C.kataDhvaj, x: 1280, y: 1000, s: .94, flip: true, pose: 'guard', acts: [[2, 'strike', .5]] }, { c: C.vikanj, x: 1580, y: 1000, s: .9, flip: true, pose: 'stern' }],
      cam: pan(D, 800, 600, 1100, 590, 1.02) })),

    S('और कोक व विकोक नामक दो भाइयों का वध,', D => ({ tone: 'ember', mood: 'war', energy: .75, tr: 'fade',
      cues: [{ at: 1.3, snd: 'hit', v: .8 }],
      layers: () => [...ember({ gx: 1400 }), FX.bolt({ t0: 1.3, dur: .3, from: [760, 540], to: [1500, 640], color: '#ffe9a0', d: .7 })],
      cast: [{ c: C.kalki, x: 560, y: 1000, s: .96, pose: 'guard', props: { R: 'sword' }, acts: [[1.1, 'strike', .3], [2, 'hold', .6]] }, { c: C.kok, x: 1180, y: 1000, s: 1.0, flip: true, pose: 'roar' }, { c: C.vikok, x: 1560, y: 1000, s: 1.0, flip: true, pose: 'roar', acts: [[1.4, 'stagger', .4]], rot: [[0, 0], [1.4, 0], [2.6, -80]]}],
      cam: { keys: K(D, [0, 960, 600, 1.0], [1, 1100, 590, 1.1]), shake: 2 } })),

    S('जिन्हें एक-दूसरे को जीवित कर देने के कारण ब्रह्मा जी के संकेत पर एक साथ प्रहार करके परास्त किया जाएगा।', D => ({ tone: 'ember', mood: 'power', energy: .8, tr: 'cut',
      cues: [{ at: D * .3, snd: 'chime', v: .6 }, { at: D * .45, snd: 'bell', n: 24, v: .7 }, { at: D * .78, snd: 'boom', v: 1 }],
      layers: () => [...ember({ gx: 1000 }), Object.assign(FX.glow(960, 150, 500, '#fff0c0', .7, .3), { fade: [D * .4, D * .55] }), FX.bolt({ t0: D * .78, dur: .35, from: [700, 560], to: [1300, 650], color: '#ffe9a0', d: .7 }), FX.bolt({ t0: D * .78, dur: .35, from: [700, 560], to: [1560, 650], color: '#ffe9a0', d: .7 })],
      cast: [{ c: C.brahma, x: 960, y: 330, s: .5, pose: 'seat', alpha: [[0, 0], [D * .38, 0], [D * .5, .9], [D * .75, .9], [D * .9, 0]], d: .4, shadow: false, glow: { r: 300, color: '#fff0c0', a: .3 }, acts: [[D * .55, 'bless', .6]] },
        { c: C.kalki, x: 520, y: 1000, s: .96, pose: 'guard', props: { R: 'sword' }, acts: [[D * .74, 'strike', .3]] },
        { c: C.kok, x: 1180, y: 1000, s: 1.0, flip: true, pose: 'command', acts: [[D * .8, 'stagger', .4]], glow: { r: 380, color: '#ffb040', a: [[0, 0], [D * .15, .4], [D * .3, 0]] } },
        { c: C.vikok, x: 1560, y: 1000, s: 1.0, flip: true, pose: 'idle', rot: [[0, -80], [D * .15, -80], [D * .3, 0]], acts: [[D * .8, 'stagger', .4]], alpha: [[0, 1], [D * .85, 1], [D, .2]] }],
      cam: { keys: K(D, [0, 960, 640, 1.0], [.5, 960, 600, 1.08], [1, 1000, 600, 1.12]), shake: 2 } })),

    S('इन अभियानों में वे सूर्यवंश के मरु और चंद्रवंश के देवापि से मिलेंगे,', D => ({ tone: 'dawn', mood: 'hope', energy: .5, tr: 'glow',
      layers: () => [...dawn({ gx: 1000 }), FX.glow(380, 520, 520, '#ffb040', .45, .4), FX.glow(1560, 520, 520, '#cfe0ff', .4, .4), lbl('सूर्यवंश', 420, 230, .8, { world: true, size: 50, d: .7, color: '#ffd070' }), lbl('चंद्रवंश', 1520, 230, 1.8, { world: true, size: 50, d: .7, color: '#dbe8ff' })],
      cast: [{ c: C.maru, x: 440, y: 995, s: .9, pose: 'calm', acts: [[1.5, 'namaste', 1]] }, { c: C.kalki, x: 960, y: 1000, s: .96, pose: 'calm', glow: { r: 420, color: '#ffe9a0', a: .2 } }, { c: C.devapi, x: 1480, y: 995, s: .9, pose: 'calm', acts: [[2.2, 'namaste', 1]] }],
      cam: push(D, 960, 590, 1.0, 1.1) })),

    S('जिन्हें अयोध्या और हस्तिनापुर के पुनर्स्थापन से जोड़ा गया है,', D => ({ tone: 'dawn', mood: 'hope', energy: .55, tr: 'fade',
      cues: [{ at: 1.2, snd: 'boom', v: .5 }],
      layers: () => { const p1 = FX.palace({ x: 520, y: 900, s: 1.2, d: .22, color: '#c9ad6a', lit: '#fff2b0' }), p2 = FX.palace({ x: 1400, y: 900, s: 1.2, d: .22, color: '#cfd6e0', lit: '#fff2b0' }); return [...dawn({ gx: 960 }), L(.22, (g, t) => { g.save(); g.translate(0, (1 - EASE.out(smooth(.4, 2.8, t))) * 520); p1.draw(g, t); p2.draw(g, t); g.restore(); }), lbl('अयोध्या', 520, 130, 1.6, { size: 46 }), lbl('हस्तिनापुर', 1400, 130, 2.6, { size: 46 })]; },
      cast: [{ c: C.maru, x: 520, y: 995, s: .8, pose: 'calm' }, { c: C.devapi, x: 1400, y: 995, s: .8, pose: 'calm' }],
      cam: push(D, 960, 600, 1.0, 1.08) })),

    S('ताकि केवल शत्रुओं को हराना ही नहीं बल्कि सुशासन और धर्म की स्थापना भी हो सके।', D => ({ tone: 'divine', mood: 'triumph', energy: .6, tr: 'glow',
      cues: [{ at: 1, snd: 'bell', n: 24, v: .8 }],
      layers: () => [...divine({ gx: 960, gy: 500 }), FX.petals({ n: 40, d: .66, vx: 30 })],
      cast: [{ c: C.maru, x: 560, y: 990, s: .88, pose: 'bow', acts: [[3, 'namaste', 1]] }, { c: C.kalki, x: 960, y: 995, s: .98, pose: 'bless', glow: { r: 520, color: '#ffe9a0', a: .3 } }, { c: C.devapi, x: 1360, y: 990, s: .88, pose: 'bow', acts: [[3, 'namaste', 1]] }],
      cam: push(D, 960, 580, 1.0, 1.14) })),

    /* ───────────────────────────── 6. the decisive battle ───────────────────────────── */
    S('इसके बाद कलि के साथ निर्णायक संघर्ष होगा,', D => ({ tone: 'ember', mood: 'war', energy: .9, tr: 'whip',
      cues: [{ at: .1, snd: 'riser', dur: 2, v: .9 }, { at: 2, snd: 'gong', v: 1 }],
      layers: () => [...ember({ gx: 960 }), FX.fog({ y: 940, a: .4, d: .56, color: '#3a6a2a', speed: 24 }), crowd(60, 950, 12, 700, .8, { eyes: '#9aff5a', color: '#07060a' })],
      cast: [{ c: C.kali, x: 620, y: 1000, s: 1.1, pose: 'rage', talk: true, glow: { r: 520, color: '#7aff5a', a: .25 } }, { c: C.kalkiHorse, x: 1380, y: 1010, s: .96, pose: 'strike', props: { R: 'sword' }, glow: { r: 520, color: '#ffe9a0', a: .2 } }],
      cam: { keys: K(D, [0, 960, 620, 1.0], [1, 960, 600, 1.15]), shake: 3 } })),

    S('जहाँ धर्म और कृतयुग (सतयुग) भी स्वरूप में सामने आते हैं।', D => ({ tone: 'divine', mood: 'divine', energy: .65, tr: 'glow',
      cues: [{ at: .5, snd: 'bell', n: 26, v: .9 }, { at: 2, snd: 'chime', v: .8 }],
      layers: () => [...divine({ gx: 960, gy: 480 }), lbl('धर्म', 560, 230, 1.0, { world: true, size: 56, d: .7 }), lbl('कृतयुग', 1360, 230, 2.0, { world: true, size: 56, d: .7 })],
      cast: [{ c: C.dharma, x: 560, y: 990, s: .94, pose: 'bless', alpha: fadeIn(.5, 1.4), glow: { r: 520, color: '#fff7d8', a: .35 } }, { c: C.kalki, x: 960, y: 1000, s: .98, pose: 'hold', props: { R: 'sword' } }, { c: C.krita, x: 1360, y: 990, s: .94, pose: 'divine', alpha: fadeIn(1.5, 2.4), glow: { r: 520, color: '#ffe08a', a: .35 } }],
      cam: push(D, 960, 580, 1.0, 1.14) })),

    S('कलि की सेना और स्वयं कलि पराजित होते हैं,', D => ({ tone: 'ember', mood: 'triumph', energy: .85, tr: 'flash',
      cues: [{ at: .5, snd: 'hit', v: .8 }, { at: 1.5, snd: 'boom', v: .9 }],
      layers: () => [...ember({ gx: 1200 }), FX.fog({ y: 940, a: .35, d: .56, color: '#3a6a2a' }), crowd(100, 950, 12, 900, .8, { eyes: '#9aff5a', color: '#07060a' }), FX.bolt({ t0: .5, dur: .3, from: [1100, 300], to: [700, 650], color: '#ffe9a0', d: .7 }), FX.bolt({ t0: 1.4, dur: .3, from: [1300, 300], to: [600, 700], color: '#ffe9a0', d: .7 })],
      cast: [{ c: C.kali, x: 620, y: 1000, s: 1.1, pose: 'rage', acts: [[.6, 'stagger', .5], [1.8, 'cower', .8]], glow: { r: 520, color: '#7aff5a', a: .2 } }, { c: C.kalki, x: 1380, y: 1000, s: 1.0, pose: 'strike', props: { R: 'sword' }, acts: [[D * .6, 'victory', 1]], glow: { r: 520, color: '#ffe9a0', a: .3 } }],
      cam: { keys: K(D, [0, 1000, 610, 1.0], [1, 960, 590, 1.12]), shake: 3 } })),

    S('लेकिन कल्कि पुराण के अनुसार कलि मारा नहीं जाता, बल्कि युद्धभूमि से भाग निकलता है।', D => ({ tone: 'dusk', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: D * .6, snd: 'sting', v: .7 }],
      layers: () => [...ember({ gx: 1200 }), FX.fog({ y: 950, a: .3, d: .56, color: '#3a6a2a', speed: 20 }), FX.rays({ x: 1500, y: -100, spread: 1, n: 6, a: .14, d: .3, color: '#ffe9a0' })],
      cast: [{ c: C.kali, x: [[0, 1000], [D, -300]], y: 1000, s: 1.0, flip: true, walk: 1, walkSpeed: 9, pose: 'cower', alpha: [[0, 1], [D * .8, .7], [D, 0]], shadow: false }, { c: C.kalki, x: 1450, y: 1000, s: 1.0, pose: 'calm', props: { R: 'sword' }, glow: { r: 520, color: '#ffe9a0', a: .25 } }],
      cam: pan(D, 1100, 590, 800, 590, 1.0) })),

    S('क्योंकि कलियुग का अंत केवल कलि की मृत्यु से नहीं, बल्कि लोगों के भीतर धर्म के लौटने से होता है।', D => ({ tone: 'dusk', mood: 'hope', energy: .5, tr: 'dip',
      cues: [{ at: D * .5, snd: 'chime', v: .6 }, { at: D * .8, snd: 'bell', n: 26, v: .7 }],
      layers: () => [FX.sky('dusk', { glow: sun(960, 600, '#ffb060', (.45), 1000) }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a4038', '#1a1110'], a: .8, speed: 6 }), FX.ground({ y: 960, c1: '#1c1512', c2: '#060303', d: .45 }), FX.motes({ n: 60, color: '#ffd9a0', size: 2.4, d: .66 })],
      cast: [C.villager1, C.sumati, C.villager3, C.villager2, C.rama].map((c, i) => ({ c, x: 360 + i * 300, y: 995, s: .8, pose: 'calm', props: { R: 'diya' }, glow: { r: 380, color: '#ffe29a', a: [[0, 0], [.8 + i * .75, 0], [1.8 + i * .75, .5]] } })),
      cam: push(D, 960, 620, 1.0, 1.12) })),

    S('आगे शशिध्वज और सुशांता की पुत्री रमा से भी कल्कि का विवाह बताया गया है,', D => ({ tone: 'dusk', mood: 'hope', energy: .45, tr: 'glow',
      layers: () => [...dawn({ gx: 960, gy: 520 }), FX.petals({ n: 40, d: .66, vx: 40 }), lbl('शशिध्वज · सुशांता', 960, 130, .6, { size: 42 })],
      cast: [{ c: C.kalki, x: 740, y: 1000, s: .96, pose: 'calm', glow: { r: 420, color: '#ffe9a0', a: .2 } }, { c: C.rama, x: 1180, y: 995, s: .9, pose: 'namaste', acts: [[2.5, 'calm', 1]] }],
      cam: push(D, 960, 610, 1.0, 1.12) })),

    S('जिससे उनके चार पुत्र होते हैं,', D => ({ tone: 'dawn', mood: 'hope', energy: .4, tr: 'fade',
      layers: () => dawn({ gx: 960 }),
      cast: [{ c: C.kalki, x: 500, y: 1000, s: .9, pose: 'calm' }, { c: C.rama, x: 1420, y: 995, s: .84, pose: 'calm' }, ...[760, 920, 1080, 1240].map((x, i) => ({ c: i % 2 ? C.bhai1 : C.kalki, x, y: 998, s: .4, pose: 'idle', alpha: fadeIn(.4 + i * .5, .9 + i * .5) }))],
      cam: push(D, 960, 640, 1.0, 1.12) })),

    S('और वे सुलोचा जैसी शापग्रस्त स्त्री का उद्धार करते हुए शंभल लौटते हैं।', D => ({ tone: 'dusk', mood: 'hope', energy: .5, tr: 'fade',
      cues: [{ at: D * .42, snd: 'chime', v: .8 }],
      layers: () => [...dawn({ gx: 1400 }), FX.petals({ n: 30, d: .68, vx: 100 }), Object.assign(FX.glow(1160, 600, 600, '#fff0c0', .6, .5), { fade: [D * .35, D * .55] })],
      cast: [{ c: C.kalki, x: 680, y: 1000, s: .96, pose: 'bless', acts: [[1, 'bless', 1]], glow: { r: 420, color: '#ffe9a0', a: .22 } }, { c: C.sulocha, x: 1160, y: 995, s: .88, pose: 'grief', alpha: fadeOut(D * .38, D * .55) }, { c: C.shakti3, x: 1160, y: 995, s: .88, pose: 'namaste', alpha: fadeIn(D * .38, D * .58), glow: { r: 360, color: '#fff0c0', a: .3 } }],
      cam: push(D, 960, 610, 1.0, 1.12) })),

    /* ───────────────────────────── 7. the new age, the numbers, the sources ───────────────────────────── */
    S('भागवत पुराण के अनुसार अधर्मी शासकों के अंत के बाद भगवान विष्णु की पवित्र सुगंध वाली वायु चलती है,', D => ({ tone: 'dawn', mood: 'divine', energy: .5, tr: 'glow',
      cues: [{ at: .4, snd: 'bell', n: 22, v: .7 }],
      layers: () => [...dawn({ gx: 1200, gy: 380 }), lbl('भागवत पुराण', 960, 130, .4, { size: 40 }), FX.rays({ x: 1300, y: -100, spread: 1.4, n: 8, a: .22, d: .3, color: '#fff0b0' }), FX.petals({ n: 110, d: .68, vx: 320, s: 1.3 }), FX.motes({ n: 80, color: '#fff0c0', size: 2.4, d: .7, wind: 220 })],
      cast: [], cam: pan(D, 800, 560, 1150, 540, 1.0) })),

    S('जिससे लोगों के मन स्वच्छ होते हैं, धर्म लौटता है और नए युग में शुद्ध गुणों वाली नई पीढ़ी का जन्म होता है,', D => ({ tone: 'dawn', mood: 'triumph', energy: .65, tr: 'fade',
      cues: [{ at: D * .5, snd: 'chime', v: .8 }],
      layers: () => [...dawn({ gx: 960, gy: 400 }), FX.village({ x: 140, y: 955, n: 7, span: 1600, s: 1, color: '#2a3430', d: .42, seed: 7 }), FX.petals({ n: 50, d: .68, vx: 80 }), FX.lotus({ x: 960, y: 1040, s: .6, d: .5 })],
      cast: [{ c: C.villager1, x: 500, y: 995, s: .82, pose: 'calm', acts: [[2, 'namaste', 1]] }, { c: C.sumati, x: 720, y: 992, s: .78, pose: 'calm' }, { c: C.krita, x: 1010, y: 995, s: .96, pose: 'bless', glow: { r: 520, color: '#ffe08a', a: .3 } }, ...[1280, 1410, 1540].map((x, i) => ({ c: i === 1 ? C.bhai2 : C.kalki, x, y: 996, s: .42, pose: 'victory', alpha: fadeIn(2 + i * .6, 2.6 + i * .6) }))],
      cam: push(D, 960, 610, 1.0, 1.14) })),

    S('साथ ही सूर्य, चंद्र, बृहस्पति और पुष्य के एक विशेष संयोग का उल्लेख आता है।', D => ({ tone: 'cosmos', mood: 'wonder', energy: .5, tr: 'dip',
      cues: [{ at: 1, snd: 'riser', dur: 2.5, v: .6 }, { at: D - 1.8, snd: 'chime', v: .9 }],
      layers: () => [FX.sky('cosmos', { stars: 220, glow: sun(960, 470, '#ffd77a', .3, 900) }), FX.mandala({ x: 960, y: 470, r: 560, d: .2, a: .3, speed: .04 }), FX.conj({ x: 960, y: 450, t0: 1, t1: D - .6, d: .5 }), FX.motes({ n: 50, color: '#fff0c0', size: 2, d: .66 })],
      cast: [], cam: push(D, 960, 540, 1.0, 1.1) })),

    S('पारंपरिक पौराणिक गणना के अनुसार कलियुग चार लाख बत्तीस हज़ार मानव वर्षों का माना गया है,', D => ({ tone: 'cosmos', mood: 'wonder', energy: .4, tr: 'fade',
      layers: () => [FX.sky('cosmos', { stars: 160, glow: sun(960, 540, '#ffd77a', .22, 1000) }), FX.motes({ n: 50, color: '#fff0c0', size: 2, d: .66 }), lbl('४,३२,००० वर्ष', 960, 300, 1.0, { size: 110, box: false, color: GOLDC }),
        FX.timebar({ at: .4, y: 640, marks: [{ u: 0, text: 'आरंभ', at: .6, below: true }, { u: 1, text: 'अंत', at: 1.4, below: true, color: GOLDC }], fill: [1, D - .5, 1] })],
      cast: [], cam: push(D, 960, 540, 1.0, 1.04) })),

    S('जिसकी शुरुआत ईसा पूर्व 3102 में श्रीकृष्ण के प्रस्थान के समय से मानी जाती है,', D => ({ tone: 'cosmos', mood: 'wonder', energy: .35, tr: 'cut',
      layers: () => [FX.sky('cosmos', { stars: 160, glow: sun(500, 540, '#ffd77a', .22, 900) }), FX.motes({ n: 40, color: '#fff0c0', size: 2, d: .66 }), lbl('ईसा पूर्व ३१०२', 520, 330, .8, { size: 100, box: false, color: GOLDC }), lbl('श्रीकृष्ण का प्रस्थान', 520, 440, 2.2, { size: 50, box: false }),
        FX.timebar({ at: 0, y: 700, marks: [{ u: 0, text: 'कलियुग का आरंभ', at: .6, below: true }], fill: [1, 3, .02] })],
      cast: [], cam: push(D, 960, 540, 1.0, 1.04) })),

    S('इसलिए अभी लंबा समय शेष है और ग्रंथों में आधुनिक कैलेंडर की कोई निश्चित तारीख़ नहीं दी गई है;', D => ({ tone: 'cosmos', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [FX.sky('cosmos', { stars: 160, glow: sun(960, 540, '#ffd77a', .2, 1000) }), FX.motes({ n: 40, color: '#fff0c0', size: 2, d: .66 }), lbl('अभी लंबा समय शेष है', 1100, 320, 1.0, { size: 74, box: false, color: GOLDC }), lbl('कोई निश्चित तारीख़ नहीं', 1100, 440, 3.2, { size: 54, box: false }),
        FX.timebar({ at: 0, y: 700, marks: [{ u: 0, text: 'आरंभ', at: 0, below: true }, { u: .012, text: 'आज', at: .6, color: '#fff3c4', size: 44 }, { u: .7, text: '?', at: 2.4, size: 90, color: GOLDC }], fill: [0, 1, .012] })],
      cast: [], cam: push(D, 960, 540, 1.0, 1.04) })),

    S('इसी तरह दस हज़ार वर्ष वाला उल्लेख भी भक्तों की उपस्थिति से जुड़ा बताया गया है।', D => ({ tone: 'dawn', mood: 'hope', energy: .4, tr: 'dip',
      layers: () => [...dawn({ gx: 960 }), lbl('१०,००० वर्ष', 960, 250, .8, { size: 96, box: false, color: GOLDC }), FX.motes({ n: 60, color: '#ffe29a', size: 2.4, d: .68 })],
      cast: [C.villager1, C.sumati, C.narada, C.villager3, C.rama, C.villager2].map((c, i) => ({ c, x: 380 + i * 230, y: 995, s: .66, pose: 'namaste', props: { R: 'diya' }, glow: { r: 300, color: '#ffe29a', a: .3 } })),
      cam: push(D, 960, 640, 1.0, 1.1) })),

    S('महाभारत के वनपर्व में ऋषि मार्कंडेय के प्रसंग में कल्कि विष्णुयशा और विचार मात्र से शस्त्र-वाहन प्रकट होने का वर्णन आता है,', D => ({ tone: 'night', mood: 'wonder', energy: .45, tr: 'fade',
      cues: [{ at: D * .5, snd: 'chime', v: .6 }, { at: D * .7, snd: 'chime', v: .6 }],
      layers: () => [...night({ moon: false, glow: sun(1300, 450, '#ffe3a0', .3, 800) }), lbl('महाभारत · वनपर्व', 960, 130, .4, { size: 42 }), FX.tree({ x: 260, y: 960, s: 1.1, d: .38, seed: 5 }), FX.mandala({ x: 1300, y: 520, r: 400, d: .3, a: .5, speed: .08 })],
      cast: [{ c: C.markandeya, x: 560, y: 990, s: .94, pose: 'bless', talk: true }, { c: C.kalki, x: 1260, y: 990, s: .9, pose: 'calm', alpha: fadeIn(D * .25, D * .4), glow: { r: 420, color: '#ffe9a0', a: .3 } },
        { c: C.kalkiHorse, x: 1650, y: 1000, s: .5, pose: 'idle', alpha: fadeIn(D * .6, D * .78), glow: { r: 300, color: '#fff0c0', a: .3 } }],
      cam: pan(D, 800, 580, 1150, 580, 1.0) })),

    S('जबकि कल्कि पुराण के अंत में मिशन पूरा होने पर वे राज्य पुत्रों को सौंपकर', D => ({ tone: 'divine', mood: 'triumph', energy: .55, tr: 'glow',
      layers: () => [...divine({ gx: 960, gy: 480 }), FX.petals({ n: 30, d: .66, vx: 30 })],
      cast: [{ c: C.kalki, x: 960, y: 995, s: .98, pose: 'bless', glow: { r: 520, color: '#ffe9a0', a: .3 } }, { c: C.kalki, x: 560, y: 998, s: .5, pose: 'bow', acts: [[2.5, 'namaste', 1]] }, { c: C.bhai1, x: 1360, y: 998, s: .5, pose: 'bow', acts: [[3, 'namaste', 1]] }],
      cam: push(D, 960, 590, 1.0, 1.14) })),

    S('वैकुंठ लौट जाते हैं।', D => ({ tone: 'divine', mood: 'divine', energy: .5, tr: 'cut',
      cues: [{ at: .2, snd: 'bell', n: 28, v: .9 }, { at: 1.2, snd: 'chime', v: .8 }],
      layers: () => [...divine({ gx: 960, gy: 380 }), FX.lotus({ x: 960, y: 1040, s: .7, d: .5 })],
      cast: [{ c: C.kalki, x: 960, y: [[0, 990], [D, 640]], s: [[0, .9], [D, .7]], pose: 'divine', alpha: fadeOut(.6, 1.8), glow: { r: 520, color: '#ffe9a0', a: .3 } }, { c: C.vishnu, x: 960, y: [[0, 990], [D, 600]], s: [[0, .9], [D, .72]], pose: 'divine', alpha: fadeIn(.6, 1.8), glow: { r: 600, color: '#ffe3a0', a: .35 } }],
      cam: pan(D, 960, 700, 960, 420, 1.0) })),

    S('वहीं कलिसंतरण उपनिषद में नारद जी के प्रश्न पर ब्रह्मा जी कलियुग के दौरान नारायण के नामस्मरण का उपाय बताते हैं,', D => ({ tone: 'divine', mood: 'hope', energy: .45, tr: 'fade',
      cues: [{ at: .3, snd: 'bell', n: 21, v: .7 }],
      layers: () => [...divine({ gx: 1200, gy: 470 }), lbl('कलिसंतरण उपनिषद', 960, 130, .4, { size: 42 }), FX.lotus({ x: 1260, y: 990, s: .7, d: .5 })],
      cast: [{ c: C.narada, x: 580, y: 990, s: .94, pose: 'plead', acts: [[D * .4, 'namaste', 1]], talk: [[.5, D * .35]] }, { c: C.brahma, x: 1260, y: 970, s: .9, pose: 'seat', acts: [[D * .4, 'bless', 1]], talk: [[D * .4, D * .95]], glow: { r: 500, color: '#fff0c0', a: .3 } }],
      cam: push(D, 960, 570, 1.0, 1.12) })),

    S('जो यह याद दिलाता है कि भविष्य की तारीख़ों की प्रतीक्षा के बजाय आज के समय में भक्ति और धर्म के मार्ग पर चलना ही सबसे महत्वपूर्ण है।', D => ({ tone: 'dawn', mood: 'triumph', energy: .6, tr: 'dip',
      cues: [{ at: D * .5, snd: 'chime', v: .8 }, { at: D * .75, snd: 'bell', n: 28, v: .9 }],
      layers: () => [...dawn({ gx: 960, gy: 420 }), FX.rays({ x: 960, y: 420, angle: Math.PI / 2, spread: 5, n: 14, a: .12, d: .3, color: '#fff0b0', len: 1500 }), FX.petals({ n: 30, d: .68, vx: 50 }), FX.lamp({ x: 960, y: 1010, s: 1.0, d: .75 })],
      cast: [C.villager1, C.sumati, C.villager2, C.rama].map((c, i) => ({ c, x: [[0, 420 + i * 340], [D, 520 + i * 300]], y: 985 + (i % 2) * 8, s: .66, walk: 1, walkSpeed: 3.2, pose: 'calm', props: { R: 'diya' }, glow: { r: 300, color: '#ffe29a', a: .3 } })),
      cam: push(D, 960, 640, 1.35, 1.0) })),
  ],
}));
