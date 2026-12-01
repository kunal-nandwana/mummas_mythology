/* अरुणासुर और भ्रामरी देवी — Engine 2
   Build: node tools/build2.js arunasura-bhramari-short-form

   SCRIPT:
   एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान मांगा कि दो पैर या
   चार पैर वाला कोई भी जीव उसे कभी मार न सके। इस वरदान ने उसे लगभग अमर बना दिया।
   उसका नाम था—अरुणासुर।

   वरदान मिलने के बाद वह इतना शक्तिशाली हो गया कि उसने स्वर्ग पर आक्रमण कर दिया
   और सभी देवताओं को खदेड़ कर बाहर निकाल दिया।

   इसीलिए वे मदद के लिए मां दुर्गा के पास गए। उन्होंने भ्रामरी देवी का रूप धारण
   किया और लाखों मधुमक्खियां छोड़ दीं।

   मधुमक्खियों के छह पैर होते हैं — और इसी तरह मां दुर्गा ने अरुणासुर का वध किया।
*/

/* ── BEE helper ── */
function bee(x, y, rx, ry, per, at) {
  return A(`fadein:${at}:.4`, A(`orbit:${rx}:${ry}:${x}:${y}:${per}`,
    `<ellipse cx="${x}" cy="${y}" rx="11" ry="6.5" fill="#c8a018"/>
     <ellipse cx="${x}" cy="${y}" rx="5"  ry="5"   fill="#18120a" opacity=".7"/>
     <ellipse cx="${r1(x-11)}" cy="${r1(y-6)}" rx="10" ry="5" fill="#e8e0c0" opacity=".52"/>
     <ellipse cx="${r1(x+11)}" cy="${r1(y-6)}" rx="10" ry="5" fill="#e8e0c0" opacity=".52"/>`
  ));
}

function beeCloud(n, cx, cy, spread, at) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const d = spread * (0.3 + ((i * 0.618) % 1) * 0.7);
    const bx = r1(cx + Math.cos(a) * d);
    const by = r1(cy + Math.sin(a) * d * 0.55);
    const orx = r1(10 + (i % 4) * 4);
    const ory = r1(6 + (i % 3) * 3);
    const per = r1(0.10 + (i % 8) * 0.012);
    o += bee(bx, by, orx, ory, per, r1(at + (i / n) * 0.8));
  }
  return o;
}

/* ── SKIES ── */
const SKY_TAPASYA = () =>
  `<rect width="540" height="960" fill="#0c1018"/>` +
  bgStars(60, 680, {seed: 7}) +
  bgMoon(380, 160, 58, {phase: 'full', halo: true});

const SKY_DEMON = () =>
  `<rect width="540" height="960" fill="#100a08"/>` +
  bgStars(30, 500, {seed: 19}) +
  `<ellipse cx="270" cy="480" rx="300" ry="200" fill="#401010" opacity=".25"/>`;

const SKY_SVARGA = () =>
  `<rect width="540" height="960" fill="#08101a"/>` +
  bgStars(50, 600, {seed: 31}) +
  bgMoon(420, 200, 70, {phase: 'full', halo: true});

const SKY_PRAYER = () =>
  `<rect width="540" height="960" fill="#08100e"/>` +
  bgStars(80, 700, {seed: 43}) +
  bgMoon(360, 180, 62, {phase: 'waning', halo: true});

const SKY_DIVINE = () =>
  `<rect width="540" height="960" fill="#0a0818"/>` +
  bgStars(70, 650, {seed: 55});

const SKY_BATTLE = () =>
  `<rect width="540" height="960" fill="#0e0808"/>` +
  bgStars(25, 440, {seed: 67}) +
  `<ellipse cx="270" cy="400" rx="320" ry="240" fill="#601808" opacity=".2"/>`;

/* ── BACKGROUNDS ── */

/* Forest with large blurred trees */
const BG_FOREST_FAR = (col) =>
  bgForest(680, col || '#0e1416', 11, 23) +
  bgMountains(690, col || '#0a1012', 31);

const BG_FOREST_MID = (col) =>
  bgForest(800, col || '#0a0e10', 6, 61, {minH: 90, maxH: 180});

/* Svarga architecture — golden spires */
function svargaSpires(y) {
  let o = '';
  const positions = [30, 90, 160, 220, 270, 320, 390, 460, 510];
  const heights   = [100, 160, 220, 180, 280, 190, 230, 150, 110];
  for (let i = 0; i < positions.length; i++) {
    o += bgSpire(positions[i], y, heights[i], '#1a1428');
  }
  return o;
}

function svargaSpiresFar(y) {
  let o = '';
  const positions = [20, 80, 150, 240, 310, 390, 470, 530];
  const heights   = [80, 130, 170, 140, 200, 160, 120, 90];
  for (let i = 0; i < positions.length; i++) {
    o += bgSpire(positions[i], y, heights[i], '#12101e');
  }
  return o;
}

/* campfire scene */
function campfireScene(groundY) {
  return bgDiya(270, groundY - 10, 1.4) +
    bgMotes(10, 100, 440, groundY - 200, groundY, '#f0d070', 71) +
    bgBeam(270, 0, 180, '#f0e8c0', 0.08, 0.5);
}

/* protection shield rings around Arunasura */
function shieldRings(cx, cy, at) {
  return bgCircles(cx, cy, [110, 165, 220], '#e0c040', 0.28, at) +
    bgRadialLines(cx, cy, 200, 20, '#e0c040', 0.14, r1(at + 0.3)) +
    A('pulse:1.6',
      `<circle cx="${cx}" cy="${cy}" r="220" fill="#c8a010" opacity=".1"/>` +
      `<circle cx="${cx}" cy="${cy}" r="165" fill="#c8a010" opacity=".1"/>`
    );
}

/* divine halo for Bhramari / Durga */
function divineHalo(cx, cy) {
  return bgCircles(cx, cy, [80, 120, 165], '#f0d060', 0.3, 0) +
    bgSunrays(cx, cy, 160, 20, '#f0d868', 0.1) +
    A('pulse:2',
      `<circle cx="${cx}" cy="${cy}" r="130" fill="#f0c840" opacity=".18"/>` +
      `<circle cx="${cx}" cy="${cy}" r="80"  fill="#f0d060" opacity=".2"/>`
    );
}

/* ground */
const GND = (col) => bgGround(820, col || 'url(#e2Ground)') + bgTufts(824, '#1a2020', 22, 44) + bgMist(828, 0.14, 65);
const GND_WARM = () => bgGround(820, 'url(#e2GroundWarm)') + bgTufts(824, '#1e1818', 18, 55) + bgMist(828, 0.12, 60);

/* ═══════════════════════════════════════
   VIDEO
═══════════════════════════════════════ */
VIDEO2({
  title:  'अरुणासुर और भ्रामरी देवी',
  format: 'short',
  target: 56,
  handheld: 0.4,

  theme: {
    world:   'celestial',
    feeling: 'tension',
    tempo:   'slow',
  },

  keywords: ['अरुणासुर', 'वरदान', 'ब्रह्मा', 'मार', 'स्वर्ग', 'देवता', 'दुर्गा', 'भ्रामरी', 'मधुमक्खी', 'छह', 'पैर'],

  shots: [

    /* ── SHOT 1: Arunasura doing tapasya, Brahma appears above ── */
    {
      line: 'एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान मांगा—',
      scene: 'bhr-tapasya', mood: 'calm', capTop: 820,
      cam: { keys: [[0, 270, 580, 1.0], [5, 270, 555, 1.22]] },
      sky: SKY_TAPASYA,
      far: () => BG_FOREST_FAR('#0e1416') + svargaSpiresFar(760),
      mid: () => bgBeam(270, -20, 140, '#f0e8c0', 0.1, 0.8) +
                 bgCircles(270, 320, [60, 100, 140], '#f0d060', 0.18, 1.0),
      art: () => GND() + bgDiya(170, 816, 0.9) + bgDiya(370, 816, 0.9) +
                 bgMotes(8, 120, 420, 440, 780, '#f0d070', 13),
      cast: [
        {
          c: CH_BRAHMA_SIT, x: 270, y: 420, s: 0.85,
          expr: 'serene',
          opts: { skin: '#c09050', cloth: '#c03020', id: 'brahma-s1' }
        },
        {
          c: CH_DEMON, x: 270, y: 862, s: 1.0,
          expr: 'calm',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s1' }
        },
      ],
    },

    /* ── SHOT 2: Boon granted — Arunasura receives power ── */
    {
      line: 'कि दो पैर या चार पैर वाला कोई भी जीव उसे कभी मार न सके। इस वरदान ने उसे लगभग अमर बना दिया।',
      scene: 'bhr-boon', mood: 'divine', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 580, 1.15], [5.5, 270, 550, 1.42]] },
      sky: SKY_TAPASYA,
      far: () => BG_FOREST_FAR('#0e1416'),
      mid: () => bgBeam(270, -20, 200, '#f0e8d0', 0.14, 0) +
                 bgCircles(270, 460, [80, 130, 180, 230], '#f0d060', 0.22, 0) +
                 A('pulse:1.8', `<circle cx="270" cy="460" r="220" fill="#f0d060" opacity=".1"/>`),
      art: () => GND() + bgMotes(14, 80, 460, 400, 800, '#f0d070', 23),
      cast: [
        {
          c: CH_BRAHMA_SIT, x: 270, y: 400, s: 0.9,
          expr: 'serene',
          opts: { skin: '#c09050', cloth: '#c03020', id: 'brahma-s2' }
        },
        {
          c: CH_DEMON, x: 270, y: 862, s: 1.1,
          expr: 'calm',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s2' }
        },
      ],
    },

    /* ── SHOT 3: Arunasura triumphant — name reveal ── */
    {
      line: 'उसका नाम था—अरुणासुर।',
      dur: 3.5,
      scene: 'bhr-arunasura', mood: 'anger', tr: 'whip', capTop: 820,
      cam: { keys: [[0, 270, 680, 1.0], [3.5, 270, 610, 1.45, 'snap']] },
      sky: SKY_DEMON,
      far: () => BG_FOREST_FAR('#0e0a08') + bgClouds(80, '#1a1010', 7, 7),
      mid: () => bgCircles(270, 740, [140, 200, 260], '#c82818', 0.2, 0) +
                 A('pulse:2', `<circle cx="270" cy="740" r="260" fill="#c03010" opacity=".15"/>`),
      art: () => GND_WARM() + bgMotes(6, 100, 440, 500, 800, '#c03010', 51),
      cast: [
        {
          c: CH_DEMON, x: 270, y: 862, s: 1.28,
          expr: 'fierce',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s3' }
        },
      ],
      title: { text: 'अरुणासुर', y: 200, size: 112, color: '#f0d060', delay: 0.6 },
    },

    /* ── SHOT 4: Arunasura attacks Svarga ── */
    {
      line: 'वरदान मिलने के बाद वह इतना शक्तिशाली हो गया कि उसने स्वर्ग पर आक्रमण कर दिया।',
      scene: 'bhr-attack', mood: 'shock', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 150, 660, 1.1], [4.5, 390, 640, 1.1]] },
      sky: SKY_DEMON,
      far: () => svargaSpiresFar(720) + bgClouds(60, '#1e1010', 6, 11),
      mid: () => svargaSpires(800),
      art: () => GND_WARM(),
      shake: [0.5, 2.5, 4],
      cast: [
        {
          c: CH_DEMON, x: 148, y: 862, s: 1.08,
          expr: 'fierce',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s4' }
        },
        {
          c: CH_WARRIOR, x: 390, y: 862, s: 0.88,
          expr: 'shock',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-s4a' }
        },
        {
          c: CH_WARRIOR, x: 464, y: 870, s: 0.74,
          expr: 'shock',
          opts: { skin: '#6a7888', kilt: '#202838', id: 'deva-s4b' }
        },
      ],
    },

    /* ── SHOT 5: Devas defeated and fleeing ── */
    {
      line: 'और सभी देवताओं को खदेड़ कर बाहर निकाल दिया। देवता उसके वरदान की वजह से उसे हरा नहीं पा रहे थे।',
      scene: 'bhr-devas-flee', mood: 'sad', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 660, 1.08], [5, 350, 640, 1.08]] },
      sky: SKY_SVARGA,
      far: () => svargaSpiresFar(740) + BG_FOREST_FAR('#0a0e14'),
      mid: () => BG_FOREST_MID('#080c10'),
      art: () => GND() + bgMist(828, 0.2, 90),
      cast: [
        {
          c: CH_WARRIOR, x: 100, y: 862, s: 0.92,
          expr: 'sad',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-s5a' }
        },
        {
          c: CH_WARRIOR, x: 240, y: 870, s: 0.80,
          expr: 'sad',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-s5b' }
        },
        {
          c: CH_WARRIOR, x: 358, y: 868, s: 0.74,
          expr: 'sad',
          opts: { skin: '#6a7888', kilt: '#202838', id: 'deva-s5c' }
        },
      ],
    },

    /* ── SHOT 6: Devas pray to Maa Durga ── */
    {
      line: 'इसीलिए वे मदद के लिए मां दुर्गा के पास गए।',
      scene: 'bhr-prayer', mood: 'hope', tr: 'iris', trAt: [270, 440], capTop: 820,
      cam: { keys: [[0, 270, 630, 1.0], [4, 270, 580, 1.28]] },
      sky: SKY_PRAYER,
      far: () => BG_FOREST_FAR('#0e1414'),
      mid: () => BG_FOREST_MID('#0a0e0e') + campfireScene(820),
      art: () => GND() + bgMotes(10, 80, 460, 400, 800, '#f0d070', 73),
      cast: [
        {
          c: CH_WARRIOR, x: 148, y: 870, s: 0.86,
          expr: 'serene',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-s6a' }
        },
        {
          c: CH_WARRIOR, x: 270, y: 862, s: 0.90,
          expr: 'serene',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-s6b' }
        },
        {
          c: CH_WARRIOR, x: 390, y: 870, s: 0.84,
          expr: 'serene',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-s6c' }
        },
      ],
    },

    /* ── SHOT 7: Maa Durga finds the weakness ── */
    {
      line: 'और मां दुर्गा को एक ऐसी कमजोरी मिल गई, जिसे अरुणासुर पूरी तरह नजरअंदाज कर चुका था।',
      scene: 'bhr-durga', mood: 'divine', tr: 'dissolve', capTop: 740,
      cam: { keys: [[0, 270, 580, 1.18], [5.5, 270, 548, 1.5]] },
      sky: SKY_DIVINE,
      far: () => BG_FOREST_FAR('#0a0c12'),
      mid: () => divineHalo(270, 540) + bgPetals(14, '#d8d4b8', 41),
      art: () => GND() + bgMotes(16, 60, 480, 380, 800, '#c8c0d0', 83),
      cast: [
        {
          c: CH_GODDESS, x: 270, y: 862, s: 1.18,
          expr: 'serene',
          opts: { skin: '#c09070', saree: '#8a1818', id: 'durga-s7' }
        },
      ],
    },

    /* ── SHOT 8: Bhramari transformation — divine flash ── */
    {
      line: 'उन्होंने भ्रामरी देवी का रूप धारण किया—',
      dur: 3.5,
      scene: 'bhr-transform', mood: 'divine', tr: 'flash', capTop: 820,
      cam: { keys: [[0, 270, 560, 1.4], [3.5, 270, 530, 1.7, 'snap']] },
      sky: SKY_DIVINE,
      far: () => bgStars(90, 720, {seed: 97}),
      mid: () => divineHalo(270, 500) +
                 bgCircles(270, 500, [100, 160, 220, 290], '#f0d060', 0.32, 0) +
                 A('pulse:1.3', `<circle cx="270" cy="500" r="300" fill="#f0c840" opacity=".2"/>`),
      art: () => GND() + bgMotes(20, 60, 480, 350, 800, '#f0d070', 103),
      cast: [
        {
          c: CH_GODDESS, x: 270, y: 862, s: 1.3,
          expr: 'serene',
          opts: { skin: '#c09070', saree: '#8a1818', id: 'bhramari-s8' }
        },
      ],
      title: { text: 'भ्रामरी देवी', y: 230, size: 100, color: '#f0d060', delay: 0.7 },
      focus: { at: 1.2, sound: 'arrive', dur: 2, duck: 0.35 },
    },

    /* ── SHOT 9: Bees released on Arunasura ── */
    {
      line: 'और उस पर तथा उसकी सेना पर लाखों मधुमक्खियां छोड़ दीं।',
      scene: 'bhr-bees', mood: 'anger', tr: 'whip', capTop: 820,
      cam: { keys: [[0, 270, 680, 1.0], [4.5, 270, 630, 1.3]] },
      sky: SKY_BATTLE,
      far: () => BG_FOREST_FAR('#0e0808') + bgClouds(80, '#1a1010', 7, 19),
      mid: () => beeCloud(28, 270, 400, 240, 0),
      art: () => GND_WARM() + beeCloud(18, 270, 740, 200, 0.4),
      shake: [0.6, 2.5, 3],
      cast: [
        {
          c: CH_GODDESS, x: 400, y: 862, s: 0.78,
          expr: 'serene',
          opts: { skin: '#c09070', saree: '#8a1818', id: 'bhramari-s9' }
        },
        {
          c: CH_DEMON, x: 162, y: 862, s: 1.1,
          expr: 'shock',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s9' }
        },
      ],
      focus: { at: 0.7, sound: 'hit', dur: 2.2, duck: 0.3 },
    },

    /* ── SHOT 10: The loophole — bees have 6 legs ── */
    {
      line: 'अरुणासुर ने खुद को हथियारों और दो या चार पैर वाले जीवों से ही सुरक्षित कर लिया था, लेकिन वह एक बहुत छोटी सी बात भूल गया था—',
      scene: 'bhr-reveal', mood: 'calm', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 660, 1.1], [5, 270, 618, 1.4]] },
      sky: SKY_BATTLE,
      far: () => BG_FOREST_FAR('#0e0808'),
      mid: () => beeCloud(20, 270, 460, 210, 0.3) + shieldRings(270, 740, 0),
      art: () => GND_WARM(),
      cast: [
        {
          c: CH_DEMON, x: 270, y: 862, s: 1.2,
          expr: 'shock',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s10' }
        },
      ],
    },

    /* ── SHOT 11: Six legs reveal ── */
    {
      line: 'मधुमक्खियों के छह पैर होते हैं।',
      dur: 3,
      scene: 'bhr-six-legs', mood: 'divine', tr: 'flash', capTop: 780,
      cam: { keys: [[0, 270, 600, 1.3], [3, 270, 568, 1.65, 'snap']] },
      sky: SKY_DIVINE,
      far: () => bgStars(90, 740, {seed: 113}),
      mid: () => beeCloud(44, 270, 460, 270, 0) +
                 bgCircles(270, 460, [110, 170, 230, 290], '#f0d060', 0.35, 0),
      art: () => GND() + beeCloud(22, 270, 790, 190, 0.3),
      focus: { at: 0.3, sound: 'shimmer', dur: 2, duck: 0.35 },
      title: { text: 'छह पैर!', y: 220, size: 136, color: '#f0d060', delay: 0.3 },
    },

    /* ── SHOT 12: Victory — Arunasura falls ── */
    {
      line: 'और इसी तरह मां दुर्गा ने अरुणासुर का वध किया।',
      scene: 'bhr-victory', mood: 'hope', tr: 'iris', trAt: [270, 460], capTop: 820,
      cam: { keys: [[0, 270, 680, 1.0], [5, 270, 630, 1.25]] },
      sky: () =>
        `<rect width="540" height="960" fill="#0e0c18"/>` +
        bgStars(55, 620, {seed: 127}) +
        `<ellipse cx="270" cy="380" rx="280" ry="200" fill="#281e40" opacity=".35"/>`,
      far: () => svargaSpiresFar(760) + BG_FOREST_FAR('#0e0c14'),
      mid: () => divineHalo(270, 540) +
                 beeCloud(14, 270, 500, 180, 0.6) +
                 bgBeam(270, -20, 160, '#f0e8c0', 0.1, 0),
      art: () => GND() + bgMotes(14, 80, 460, 400, 800, '#f0d060', 131),
      cast: [
        {
          c: CH_GODDESS, x: 270, y: 862, s: 1.22,
          expr: 'serene',
          opts: { skin: '#c09070', saree: '#8a1818', id: 'bhramari-s12' }
        },
        {
          c: CH_DEMON, x: 148, y: 896, s: 0.72,
          expr: 'sad',
          opts: { skin: '#4a5870', kilt: '#501a1a', id: 'asura-s12' }
        },
      ],
      focus: { at: 0.8, sound: 'revive', dur: 2.2, duck: 0.32 },
    },

  ],
});
