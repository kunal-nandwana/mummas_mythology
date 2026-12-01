/* अरुणासुर और भ्रामरी देवी — Engine 2, ~54 s
   Build: node tools/build2.js arunasura-bhramari-short-form
   ─────────────────────────────────────────────────────────────
   STORY: Demon Arunasura tricks Brahma for a boon (no 2- or
   4-legged creature can kill him), conquers Svarga, the powerless
   Devas meditate for Devi, she transforms into Bhramari and
   destroys him with 6-legged bees.

   DESIGN CHOICES:
   - Palette: deep charcoal-grey atmospheric backgrounds.
     The ONLY colour is gold on ornaments. No colour on skin.
     Character skin: cool grey-blue (warriors/devas), warm clay (sages/divine).
   - Each shot has a distinct background mood: Brahma = celestial pale,
     Demon shots = deep ember dark, Devi shots = cool midnight blue.
   - Bees: golden orbiting particles, dense in the reveal shots.
   - Camera: every shot starts slightly wide and slowly pushes in.
*/

/* ── SCENE HELPERS ───────────────────────────────────── */

/* Night sky — charcoal with stars */
const SKY_NIGHT    = () => `<rect width="540" height="960" fill="url(#e2SkyNight)"/>` + bgStars(55, 650, { seed: 7 });
/* Celestial — where Brahma lives */
const SKY_CELEST   = () => `<rect width="540" height="960" fill="url(#e2SkyDivine)"/>` + bgStars(40, 580, { seed: 11 }) + bgMotes(8, 100, 440, 100, 600, '#f0d070', 23);
/* Battle/demon sky — dark ember */
const SKY_DEMON    = () => `<rect width="540" height="960" fill="url(#e2SkyBattle)"/>` + bgStars(28, 520, { seed: 19 });
/* Deep midnight for Devi */
const SKY_DEVI     = () => `<rect width="540" height="960" fill="url(#e2SkyNight)"/>` + bgStars(70, 700, { seed: 31 }) + bgMotes(12, 60, 480, 80, 600, '#c8c0d0', 41);

/* Forest silhouette in dark charcoal */
const FAR_FOREST   = col => bgForest(720, col || '#121618', 10, 17) + bgMountains(720, col || '#0e1214', 29);
const MID_TREES    = col => bgForest(830, col || '#0c0e10', 6, 55, { minH: 100, maxH: 200 });
const GROUND       = col => bgGround(860, col || 'url(#e2Ground)') + bgTufts(862, '#181c1e', 20, 44) + bgMist(870, 0.16, 70);

/* Bee swarm — varies in density */
function beeSwarm(n, cx, cy, spread, at) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const dist = spread * (0.4 + (i * 0.618 % 1) * 0.6);
    const bx = r1(cx + Math.cos(angle) * dist);
    const by = r1(cy + Math.sin(angle) * dist * 0.6);
    const rx = r1(10 + i % 3 * 3);
    const ry = r1(6 + i % 3 * 2);
    const per = r1(0.12 + (i % 7) * 0.015);
    // body + wings
    out += A(`fadein:${r1(at + (i / n) * 0.6)}:.4`, A(`orbit:${rx}:${ry}:${bx}:${by}:${per}`,
      `<ellipse cx="${bx}" cy="${by}" rx="10" ry="6" fill="#c8a020"/>
       <ellipse cx="${bx}" cy="${by}" rx="5.5" ry="5.5" fill="#18140a" opacity=".65"/>
       <ellipse cx="${r1(bx - 9)}" cy="${r1(by - 5)}" rx="9" ry="4.5" fill="#e8e0c0" opacity=".55"/>
       <ellipse cx="${r1(bx + 9)}" cy="${r1(by - 5)}" rx="9" ry="4.5" fill="#e8e0c0" opacity=".55"/>`
    ));
  }
  return out;
}

/* Geometric circles overlay — divine / cosmic feel */
const MANDALA = (cx, cy, at) =>
  bgCircles(cx, cy, [60, 100, 148, 200], '#c8c0a8', 0.16, at) +
  bgRadialLines(cx, cy, 190, 16, '#c8c0a8', 0.12, at + 0.4);

/* Large glowing moon */
const BIG_MOON = (x, y, r) => bgMoon(x, y, r, { phase: 'full', halo: true });

/* Temple spires row */
const SPIRES = (y, col) => [60, 140, 240, 300, 360, 420, 480].map((x, i) =>
  bgSpire(x, y, 80 + i % 3 * 40, col)).join('');

/* Divine light beam from above */
const DIVINE_BEAM = (at = 0) => bgBeam(270, -20, 160, '#f0e8c0', 0.1, at);

/* ══════════════════════════════════════════════════════
   STORY
══════════════════════════════════════════════════════ */

VIDEO2({
  title:  'अरुणासुर और भ्रामरी देवी',
  format: 'short',
  target: 54,
  handheld: 0.45,

  theme: {
    world:   'celestial',
    feeling: 'tension',    // tension → wonder → triumph arc
    tempo:   'slow',
  },

  keywords: ['अरुणासुर', 'वरदान', 'ब्रह्मा', 'स्वर्ग', 'देवता', 'दुर्गा', 'भ्रामरी', 'मधुमक्खी', 'छह', 'पैर'],

  shots: [

    /* ── 1  BRAHMA & ARUNASURA — wide celestial realm ── */
    { line: 'एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान माँगा—',
      scene: 'bhr-brahma', mood: 'divine', capTop: 820,
      cam: { keys: [[0, 270, 580, 1.0], [4.5, 270, 560, 1.18]] },
      sky: SKY_CELEST,
      far: () => SPIRES(780, '#1e1a2a') + bgMountains(790, '#161424', 7),
      mid: () => DIVINE_BEAM(0) + bgDiya(130, 862, 0.9) + bgDiya(410, 862, 0.9),
      art: () => GROUND('#1e1a28') + bgMotes(10, 80, 460, 400, 820, '#f0d070', 13),
      cast: [
        { c: CH_BRAHMA_SIT, x: 270, y: 760, s: 1.0, expr: 'serene',
          opts: { skin: '#c09050', cloth: '#c03020', id: 'brahma-shot1' } },
        { c: CH_DEMON, x: 190, y: 862, s: 0.82, expr: 'calm',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot1' } },
      ],
    },

    /* ── 2  BOON GRANTED — Brahma's light pours down ── */
    { line: 'कि दो पैर या चार पैर वाला कोई भी जीव उसे कभी मार न सके।',
      scene: 'bhr-brahma', mood: 'divine', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 560, 1.22], [4, 270, 540, 1.45]] },
      sky: SKY_CELEST,
      far: () => SPIRES(780, '#1e1a2a'),
      mid: () => DIVINE_BEAM(0) + bgCircles(270, 400, [80, 130, 180], '#f0d060', 0.2, 0),
      art: () => GROUND('#1e1a28'),
      cast: [
        { c: CH_BRAHMA_SIT, x: 270, y: 760, s: 1.1, expr: 'serene',
          opts: { skin: '#c09050', cloth: '#c03020', id: 'brahma-shot2' } },
      ],
    },

    /* ── 3  ARUNASURA TRIUMPHANT — name reveal ── */
    { line: 'इस वरदान ने उसे लगभग अमर बना दिया। उसका नाम था—अरुणासुर।',
      scene: 'bhr-arunasura', mood: 'anger', tr: 'whip', capTop: 820,
      cam: { keys: [[0, 270, 680, 1.0], [3.5, 270, 620, 1.38, 'snap']] },
      sky: SKY_DEMON,
      far: () => FAR_FOREST('#0e0c0c'),
      mid: () => bgClouds(100, '#1a1010', 6, 7) + bgMountains(760, '#120c0c', 5),
      art: () => GROUND('#120c0c') + bgMotes(6, 100, 440, 500, 820, '#c03020', 51),
      cast: [
        { c: CH_DEMON, x: 270, y: 862, s: 1.22, expr: 'fierce',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot3' } },
      ],
      title: { text: 'अरुणासुर', y: 200, size: 108, color: '#f0d060', delay: 1.6 },
    },

    /* ── 4  ATTACK ON SVARGA — wide pan ── */
    { line: 'वरदान पाते ही उसने स्वर्ग पर आक्रमण कर दिया।',
      scene: 'bhr-attack', mood: 'shock', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 150, 660, 1.1], [3.4, 380, 650, 1.1]] },
      sky: SKY_DEMON,
      far: () => SPIRES(760, '#160c0c') + bgClouds(80, '#1a1010', 7, 11),
      mid: () => bgMountains(800, '#120808', 3),
      art: () => GROUND('#120808'),
      shake: [0.4, 2.2, 3],
      cast: [
        { c: CH_DEMON, x: 148, y: 862, s: 1.0, expr: 'fierce',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot4' } },
        { c: CH_DEVA, x: 380, y: 862, s: 0.84, expr: 'shock',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva-shot4' } },
        { c: CH_WARRIOR_DARK, x: 452, y: 868, s: 0.72, expr: 'shock',
          opts: { skin: '#6a7888', id: 'warrior-shot4' } },
      ],
    },

    /* ── 5  PROTECTION SHIELD — the boon visualised ── */
    { line: 'और हथियारों से मारना लगभग असंभव था।',
      scene: 'bhr-boon', mood: 'shock', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 660, 1.1], [3.8, 270, 620, 1.35]] },
      sky: SKY_DEMON,
      far: () => bgMountains(760, '#160c0c', 5) + bgClouds(80, '#1a1010', 5, 15),
      mid: () => bgCircles(270, 740, [140, 190, 240], '#c8a020', 0.22, 0) +
                 bgRadialLines(270, 740, 220, 24, '#c8a020', 0.14, 0.3),
      art: () => GROUND('#120808'),
      cast: [
        { c: CH_DEMON, x: 270, y: 862, s: 1.18, expr: 'fierce',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot5' } },
      ],
    },

    /* ── 6  DEVAS WALK OUT — sad, moonlit ── */
    { line: 'और सभी देवताओं को खदेड़ कर बाहर निकाल दिया।',
      scene: 'bhr-svarga', mood: 'sad', tr: 'fade', capTop: 820,
      cam: { keys: [[0, 270, 660, 1.08], [4, 360, 640, 1.08]] },
      sky: SKY_NIGHT,
      far: () => FAR_FOREST('#0e1012') + BIG_MOON(400, 280, 70),
      mid: () => MID_TREES('#0a0c0e'),
      art: () => GROUND() + bgMist(870, 0.22, 90),
      cast: [
        { c: CH_DEVA, x: 100, y: 862, s: 0.88, expr: 'sad',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva1-shot6' } },
        { c: CH_WARRIOR_DARK, x: 240, y: 870, s: 0.78, expr: 'sad',
          opts: { skin: '#6a7888', id: 'deva2-shot6' } },
        { c: CH_WARRIOR_DARK, x: 360, y: 868, s: 0.74, expr: 'sad',
          opts: { skin: '#6a7888', id: 'deva3-shot6' } },
      ],
    },

    /* ── 7  DEVAS MEDITATE — campfire, light beams ── */
    { line: 'इसीलिए वे मदद के लिए माँ दुर्गा के पास गए।',
      scene: 'bhr-deva-pray', mood: 'hope', tr: 'iris', trAt: [270, 450], capTop: 820,
      cam: { keys: [[0, 270, 640, 1.0], [3.5, 270, 590, 1.25]] },
      sky: SKY_NIGHT,
      far: () => FAR_FOREST('#0e1012'),
      mid: () => MID_TREES('#0a0c0e') + DIVINE_BEAM(0.4),
      art: () => GROUND() + bgDiya(270, 858, 1.2) + bgMist(866, 0.2, 80),
      cast: [
        { c: CH_DEVA,         x: 160, y: 870, s: 0.86, expr: 'serene',
          opts: { skin: '#7a8898', kilt: '#283048', id: 'deva1-pray' } },
        { c: CH_WARRIOR_DARK, x: 270, y: 862, s: 0.90, expr: 'serene',
          opts: { skin: '#7a8898', id: 'deva2-pray' } },
        { c: CH_WARRIOR_DARK, x: 380, y: 870, s: 0.84, expr: 'serene',
          opts: { skin: '#7a8898', id: 'deva3-pray' } },
      ],
    },

    /* ── 8  DEVI APPEARS — wide, divine light ── */
    { line: 'माँ दुर्गा को एक ऐसी कमज़ोरी मिल गई, जिसे अरुणासुर पूरी तरह नज़रअंदाज़ कर चुका था।',
      scene: 'bhr-devi-shrine', mood: 'divine', tr: 'dissolve', capTop: 740,
      cam: { keys: [[0, 270, 600, 1.15], [5.5, 270, 570, 1.45]] },
      sky: SKY_DEVI,
      far: () => FAR_FOREST('#0a0c10'),
      mid: () => MANDALA(270, 560, 0) + DIVINE_BEAM(0),
      art: () => GROUND('#0e1014') + bgMotes(14, 60, 480, 400, 820, '#c8c0d0', 61),
      cast: [
        { c: CH_GODDESS, x: 270, y: 858, s: 1.14, expr: 'serene',
          opts: { skin: '#b08060', saree: '#781818', id: 'bhramari-shot8' } },
      ],
    },

    /* ── 9  BHRAMARI TRANSFORMATION — gold flash ── */
    { line: 'उन्होंने भ्रामरी देवी का रूप धारण किया—',
      scene: 'bhr-transform', mood: 'divine', tr: 'flash', capTop: 820,
      cam: { keys: [[0, 270, 580, 1.4], [3.2, 270, 555, 1.65, 'snap']] },
      sky: SKY_DEVI,
      far: () => bgStars(90, 700, { seed: 33 }),
      mid: () => MANDALA(270, 540, 0) +
                 bgCircles(270, 540, [100, 150, 200, 250], '#f0d060', 0.3, 0) +
                 A('pulse:1.4', `<circle cx="270" cy="540" r="280" fill="url(#e2GlowGold)" opacity=".45"/>`),
      art: () => GROUND('#0a0c14'),
      cast: [
        { c: CH_GODDESS, x: 270, y: 858, s: 1.25, expr: 'serene',
          opts: { skin: '#b08060', saree: '#781818', id: 'bhramari-shot9' } },
      ],
      title: { text: 'भ्रामरी देवी', y: 240, size: 100, color: '#f0d060', delay: 0.8 },
      focus: { at: 1.3, sound: 'arrive', dur: 1.8, duck: 0.35 },
    },

    /* ── 10  BEE SWARM RELEASED ── */
    { line: 'और उस पर तथा उसकी सेना पर लाखों मधुमक्खियाँ छोड़ दीं।',
      scene: 'bhr-bees', mood: 'anger', tr: 'whip', capTop: 820,
      cam: { keys: [[0, 270, 680, 1.0], [4, 270, 630, 1.28]] },
      sky: SKY_DEMON,
      far: () => bgClouds(100, '#1a1010', 7, 19) + bgMountains(760, '#120808', 3),
      mid: () => beeSwarm(28, 270, 420, 240, 0),
      art: () => GROUND('#120808') + beeSwarm(18, 270, 760, 200, 0.4),
      shake: [0.6, 2, 2],
      cast: [
        { c: CH_GODDESS, x: 400, y: 858, s: 0.76, expr: 'serene',
          opts: { skin: '#b08060', saree: '#781818', id: 'bhramari-shot10' } },
        { c: CH_DEMON, x: 168, y: 862, s: 1.04, expr: 'shock',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot10' } },
      ],
      focus: { at: 0.8, sound: 'hit', dur: 2.2, duck: 0.3 },
    },

    /* ── 11  ARUNASURA WEAKENS ── */
    { line: 'अरुणासुर ने खुद को दो या चार पैर वाले जीवों से सुरक्षित किया था—',
      scene: 'bhr-reveal', mood: 'calm', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 660, 1.1], [4.5, 270, 620, 1.36]] },
      sky: SKY_NIGHT,
      far: () => FAR_FOREST('#0e0c0c'),
      mid: () => beeSwarm(16, 270, 480, 200, 0.5),
      art: () => GROUND('#120c0c'),
      cast: [
        { c: CH_DEMON, x: 270, y: 862, s: 1.15, expr: 'shock',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot11' } },
      ],
    },

    /* ── 12  CLOSE — realisation ── */
    { line: 'लेकिन वह एक बहुत छोटी-सी बात भूल गया था।',
      scene: 'bhr-reveal', mood: 'hope', tr: 'dissolve', capTop: 820,
      cam: { keys: [[0, 270, 610, 1.4], [3, 270, 592, 1.62]] },
      sky: SKY_NIGHT,
      far: () => bgStars(60, 640, { seed: 71 }),
      mid: () => beeSwarm(22, 270, 460, 190, 0.2) + MANDALA(270, 500, 0.3),
      art: () => GROUND('#120c0c'),
      cast: [
        { c: CH_DEMON, x: 270, y: 862, s: 1.12, expr: 'shock',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-shot12' } },
      ],
    },

    /* ── 13  SIX LEGS REVEAL ── */
    { line: 'मधुमक्खियों के छह पैर होते हैं।',
      scene: 'bhr-six-legs', mood: 'divine', tr: 'flash', capTop: 780,
      cam: { keys: [[0, 270, 610, 1.28], [2.8, 270, 585, 1.55, 'snap']] },
      sky: SKY_DEVI,
      far: () => bgStars(80, 720, { seed: 83 }),
      mid: () => beeSwarm(40, 270, 480, 260, 0) +
                 bgCircles(270, 480, [100, 160, 220, 280], '#f0d060', 0.3, 0),
      art: () => GROUND('#0a0c14') + beeSwarm(20, 270, 790, 180, 0.3),
      focus: { at: 0.4, sound: 'shimmer', dur: 2, duck: 0.35 },
      title: { text: 'छह पैर!', y: 240, size: 128, color: '#f0d060', delay: 0.4 },
    },

    /* ── 14  VICTORY ── */
    { line: 'और इसी तरह माँ दुर्गा ने अरुणासुर का वध किया।',
      scene: 'bhr-victory', mood: 'hope', tr: 'iris', trAt: [270, 480], capTop: 820,
      cam: { keys: [[0, 270, 680, 1.0], [4.5, 270, 630, 1.22]] },
      sky: () => `<rect width="540" height="960" fill="url(#e2SkyDivine)"/>` + bgStars(50, 600, { seed: 97 }),
      far: () => SPIRES(780, '#1a1428') + bgMountains(790, '#141020', 5),
      mid: () => DIVINE_BEAM(0) + beeSwarm(16, 270, 500, 180, 0.6) + MANDALA(270, 540, 0.3),
      art: () => GROUND('#141020') + bgMotes(12, 80, 460, 400, 820, '#f0d060', 101),
      focus: { at: 0.8, sound: 'revive', dur: 2.2, duck: 0.32 },
      cast: [
        { c: CH_GODDESS, x: 270, y: 858, s: 1.2, expr: 'serene',
          opts: { skin: '#b08060', saree: '#781818', id: 'bhramari-victory' } },
        { c: CH_DEMON,   x: 148, y: 898, s: 0.7, expr: 'sad',
          opts: { skin: '#4a5870', kilt: '#501818', id: 'asura-victory' } },
      ],
    },

  ],
});
