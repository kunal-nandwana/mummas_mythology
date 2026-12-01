/* अरुणासुर और भ्रामरी देवी — Short Form, ~56 s
   Story: Demon Arunasura tricks Brahma into granting a boon that no two- or four-legged being can kill him.
   He conquers Svarga. The Devas seek Devi Durga, who transforms into Bhramari Devi and releases
   millions of bees (six-legged — outside the boon) to destroy him and his army.

   LOOK: Storybook style with a richer mythological palette — deep temple-gold, crimson, violet twilight
   skies, lush ashrama greens, and divine-light glows. Rich layered backgrounds: hills + forest + temple
   silhouettes in the far plane, mid-ground details, art floor, near vignette. Characters get slow zoom-in
   camera moves that keep the face readable. Scene-change transitions alternate between dissolve, dip-black,
   iris from the sun, and a quick dip-gold to signal divine moments.

   Characters:
     brahma     — four-headed, white-bearded, seated on lotus; tall saffron robes, golden crown
     arunasura  — demon warrior, dark crimson armour, horned helm, menacing; NOT ugly — powerful
     deva (Indra) — divine warrior, white & gold, thunderbolt, kingly
     durga/bhramari — radiant goddess; warm golden aura; eight-armed silhouette for bhramari form
   All characters use makeCharacter() with carefully chosen colors. No four-legged critters; bees are
   2-D SVG particles in the overlay layer.

   BG MUSIC (prompt at bottom of file for the AI music generator):
     Two distinct cues:
       A) SCENE CHANGE MUSIC: a single struck bronze bell + a low tanpura drone swell (0.8 s).
          Triggered at every scene cut. Must sound different from the main score.
       B) MAIN BG SCORE: slow, devotional, north-Indian classical flavour.
          Tabla, tanpura drone, bansuri melody (pentatonic), sarangi pad.
          Tempo ~60 bpm. Opens in a tense D minor, shifts to warm F major for Devi sections,
          ends with a bright G major resolution. Total ~56 s.
*/

import { THREE, toon, glowMat, mesh, group,
         skyGradient, sunlight, scatter, tree, rock, cloud, grass,
         makeCharacter, keys, seg, ease, lerp, clamp, wobble, title, rng,
         createStage, makeFilm, boot } from './kit.js';
import B from './beats.json';

export function buildStory(stage, B) {
  const cue = B.cues;

  // ═══════════════════════════════════════════════════════════════════
  //  SHARED MATERIALS
  // ═══════════════════════════════════════════════════════════════════
  const r7 = rng(7), r11 = rng(11), r19 = rng(19), r23 = rng(23);

  // ═══════════════════════════════════════════════════════════════════
  //  CAST FACTORIES  — called once per use, not shared across scenes
  // ═══════════════════════════════════════════════════════════════════
  const cast = {
    brahma: () => makeCharacter({
      skin: '#d4a76a', shirt: '#ff9f1c', pants: '#f6e5b0',
      hair: '#e8e0c8', shoe: '#c89040', height: 1.7,
      outlineWidth: 0.022
    }),
    arunasura: () => makeCharacter({
      skin: '#7a3030', shirt: '#8b1a1a', pants: '#4a1010',
      hair: '#1a0808', shoe: '#3a0808', height: 1.75,
      outlineWidth: 0.024
    }),
    deva: () => makeCharacter({
      skin: '#e0c080', shirt: '#f6f0d4', pants: '#c8a832',
      hair: '#f0e8c0', shoe: '#8a6a20', height: 1.65,
      outlineWidth: 0.020
    }),
    durga: () => makeCharacter({
      skin: '#e8c56a', shirt: '#c0392b', pants: '#8e44ad',
      hair: '#1c0a0a', shoe: '#6a3010', height: 1.72,
      outlineWidth: 0.022
    }),
    bhramari: () => makeCharacter({
      skin: '#3a2a10', shirt: '#1a1a1a', pants: '#1a1a1a',
      hair: '#ffd700', shoe: '#1a1a1a', height: 1.72,
      outlineWidth: 0.020
    }),
    devaExtra: () => makeCharacter({
      skin: '#d8b870', shirt: '#e8d890', pants: '#b89030',
      hair: '#d8c880', shoe: '#806820', height: 1.60,
    }),
    soldier: () => makeCharacter({
      skin: '#7a3030', shirt: '#5a1010', pants: '#3a0808',
      hair: '#1a0808', shoe: '#3a0808', height: 1.60,
    }),
  };

  // ═══════════════════════════════════════════════════════════════════
  //  SCENE 1: BRAHMA'S REALM  (shots 1–3: hook, boon, name reveal)
  //  — Twilight lotus realm, gold/purple sky, Brahma on lotus throne
  // ═══════════════════════════════════════════════════════════════════
  const scene1 = new THREE.Scene();
  skyGradient(scene1, [
    [0,   '#1a0d2e'], [0.25, '#4a1e6a'], [0.55, '#9a4a30'],
    [0.78, '#d4820a'], [1,   '#f6d090']
  ]);
  scene1.fog = new THREE.Fog('#4a2a10', 20, 60);
  sunlight(scene1, { sun: '#ffe4b0', sky: '#6a3080', ground: '#5a3010',
    intensity: 2.4, ambient: 1.1, dir: [-4, 10, 5], area: 14 });

  // Ground: marble platform, pale stone
  const floor1 = mesh(new THREE.CircleGeometry(55, 64),
    toon('#e8d8b0', 3), { rot: [-Math.PI / 2, 0, 0] });
  scene1.add(floor1);

  // Lotus pond ring
  const pondGeo = new THREE.RingGeometry(3.5, 7, 48);
  const pond = mesh(pondGeo, toon('#2a4a6a', 2), { rot: [-Math.PI / 2, 0, 0], pos: [0, 0.01, 0] });
  scene1.add(pond);

  // Background pillars
  for (let i = -3; i <= 3; i++) {
    const h = 5.5 + Math.abs(i) * 0.3;
    const pillar = mesh(new THREE.CylinderGeometry(0.22, 0.28, h, 10),
      toon('#e0caa0', 3), { pos: [i * 2.6, h / 2, -6] });
    scene1.add(pillar);
    const cap = mesh(new THREE.BoxGeometry(0.6, 0.3, 0.6),
      toon('#c8b480', 3), { pos: [i * 2.6, h + 0.15, -6] });
    scene1.add(cap);
  }

  // Far temple spires
  for (let i = 0; i < 5; i++) {
    const h = 7 + i * 1.4;
    const x = [-12, -6, 0, 6, 12][i];
    const spire = mesh(new THREE.CylinderGeometry(0, 0.4, h, 8),
      toon('#8a6040', 3), { pos: [x, h / 2, -18] });
    scene1.add(spire);
  }

  // Lotus seat for Brahma
  const lotusBase = mesh(new THREE.CylinderGeometry(1.1, 0.8, 0.5, 16),
    toon('#f4c060', 3), { pos: [0, 0.25, 0] });
  scene1.add(lotusBase);
  // Lotus petals
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const petal = mesh(new THREE.SphereGeometry(0.5, 8, 6),
      toon('#f8b4c0', 2), {
        pos: [Math.cos(a) * 1.1, 0.3, Math.sin(a) * 1.1],
        scale: [0.6, 0.35, 1.2]
      });
    scene1.add(petal);
  }

  // Brahma character
  const brahmaChar = cast.brahma();
  brahmaChar.root.position.set(0, 0.5, 0);
  brahmaChar.root.rotation.y = Math.PI / 6;
  scene1.add(brahmaChar.root);

  // Arunasura (appearing in boon shot)
  const arunasura1 = cast.arunasura();
  arunasura1.root.position.set(2.8, 0, 1.0);
  arunasura1.root.rotation.y = -Math.PI / 4;
  scene1.add(arunasura1.root);

  // Divine glow sphere (above Brahma)
  const glowSph = mesh(new THREE.SphereGeometry(0.6, 20, 16),
    glowMat('#ffd090', 2.5), { pos: [0, 3.0, 0] });
  scene1.add(glowSph);

  // Scattered background clouds low
  const clouds1 = scatter(5, 4, r => cloud(r, { scale: lerp(1.0, 1.6, r()) }), [-25, 25], [-40, -30]);
  clouds1.position.y = 9; scene1.add(clouds1);

  function world1(t) {
    clouds1.position.x = t * 0.18;

    // glow pulse
    const glowK = 0.7 + 0.3 * Math.sin(t * 2.1);
    glowSph.scale.setScalar(glowK);
    glowSph.material.color.setHex(0xffd090).multiplyScalar(glowK * 2);

    // Brahma: seated pose (arms raised in blessing)
    const boonProgress = seg(t, cue['boon-flash'], cue['boon-flash'] + 1.5);
    brahmaChar.pose({
      blinkT: t,
      headYaw: lerp(0.15, -0.1, ease.io(boonProgress)),
      armsUp: lerp(0.0, 0.8, ease.out(boonProgress)),
      bounce: 0.012 * Math.sin(t * 1.1),
    });

    // Arunasura: bow deeply, then straighten proudly
    const bowProgress = seg(t, cue['boon-flash'] - 0.3, cue['boon-flash'] + 0.8);
    const proudProgress = seg(t, cue['boon-flash'] + 0.8, cue['boon-flash'] + 2.2);
    arunasura1.pose({
      yaw: -Math.PI / 4,
      blinkT: t,
      headTilt: lerp(0.3, -0.25, ease.io(bowProgress)),
      bounce: 0.015 * Math.sin(t * 1.4) + ease.arc(bowProgress) * 0.08,
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  SCENE 2: SVARGA (HEAVEN)  — shots 4–6: Arunasura attacks, Devas flee
  //  Bright golden sky, grand divine architecture, then chaos
  // ═══════════════════════════════════════════════════════════════════
  const scene2 = new THREE.Scene();
  skyGradient(scene2, [
    [0,   '#3a1a5e'], [0.3,  '#8a3060'], [0.6,  '#d4602a'],
    [0.82, '#f0a040'], [1,   '#fce8b0']
  ]);
  scene2.fog = new THREE.Fog('#9a5020', 22, 65);
  sunlight(scene2, { sun: '#ffe8c0', sky: '#8a5080', ground: '#6a3010',
    intensity: 2.8, ambient: 1.2, dir: [-5, 9, 4], area: 16 });

  const floor2 = mesh(new THREE.CircleGeometry(60, 64),
    toon('#d4c090', 3), { rot: [-Math.PI / 2, 0, 0] });
  scene2.add(floor2);

  // Grand staircase
  for (let i = 0; i < 4; i++) {
    const w = 24 - i * 2.5; const d = 1.2;
    const step = mesh(new THREE.BoxGeometry(w, 0.3, d),
      toon('#c8b888', 3), { pos: [0, i * 0.3, -3 + i * 1.2] });
    scene2.add(step);
  }

  // Heaven gate pillars
  for (const x of [-5, 5]) {
    const pilH = 9;
    const hpillar = mesh(new THREE.CylinderGeometry(0.35, 0.45, pilH, 12),
      toon('#f0d890', 3), { pos: [x, pilH / 2, -1] });
    scene2.add(hpillar);
    const hcap = mesh(new THREE.SphereGeometry(0.5, 12, 8),
      glowMat('#ffd860', 1.8), { pos: [x, pilH + 0.5, -1] });
    scene2.add(hcap);
  }

  // Far spires / amalakas
  for (let i = 0; i < 7; i++) {
    const h = 6 + (i % 3) * 3;
    const x = -18 + i * 6;
    const sp = mesh(new THREE.CylinderGeometry(0, 0.5, h, 8),
      toon('#c0942a', 3), { pos: [x, h / 2, -20] });
    scene2.add(sp);
    const disc = mesh(new THREE.SphereGeometry(0.6, 10, 6),
      toon('#e8b040', 2), { pos: [x, h + 0.2, -20], scale: [1, 0.4, 1] });
    scene2.add(disc);
  }

  // Grass + clouds
  const grass2 = grass(13, 3500, [-14, 14], [-8, 6]);
  scene2.add(grass2);
  const clouds2 = scatter(9, 5, r => cloud(r, { scale: lerp(0.9, 1.5, r()) }), [-28, 28], [-42, -32]);
  clouds2.position.y = 11; scene2.add(clouds2);

  // Deva characters (3)
  const deva1 = cast.deva();
  deva1.root.position.set(-2.4, 0, 1.0);
  scene2.add(deva1.root);
  const deva2 = cast.devaExtra();
  deva2.root.position.set(2.0, 0, 1.4);
  scene2.add(deva2.root);
  const deva3 = cast.devaExtra();
  deva3.root.position.set(0.2, 0, 2.0);
  scene2.add(deva3.root);

  // Arunasura attacking
  const arunasura2 = cast.arunasura();
  arunasura2.root.position.set(-6, 0, -1.5);
  scene2.add(arunasura2.root);

  function world2(t) {
    grass2.sway(t);
    clouds2.position.x = t * 0.14;

    // Attack phase: Arunasura strides forward
    const attackP = seg(t, cue['attack-start'], cue['attack-start'] + 3.0);
    const aX = lerp(-6, -1.5, ease.out(attackP));
    arunasura2.root.position.x = aX;
    arunasura2.root.rotation.y = Math.PI / 2;
    arunasura2.pose({
      blinkT: t, walk: attackP > 0 ? 1 : 0,
      phase: (aX + 6) / 0.9,
      bounce: 0.02 * Math.sin(t * 2.2),
    });

    // Devas scatter
    const fleeP = seg(t, cue['devas-scatter'], cue['devas-scatter'] + 2.5);
    const flee1X = lerp(-2.4, 4.5, ease.in(fleeP));
    const flee2X = lerp(2.0, 7.0, ease.in(fleeP));
    const flee3Z = lerp(2.0, 6.0, ease.in(fleeP));
    deva1.root.position.set(flee1X, 0, 1.0);
    deva1.root.rotation.y = fleeP > 0 ? Math.PI * 0.6 : Math.PI;
    deva1.pose({ blinkT: t, walk: fleeP > 0 ? 1 : 0, phase: flee1X / 0.9,
      headYaw: lerp(0, -0.6, fleeP), bounce: 0.018 * Math.sin(t * 1.9) });

    deva2.root.position.set(flee2X, 0, 1.4);
    deva2.root.rotation.y = Math.PI * 0.55;
    deva2.pose({ blinkT: t, walk: fleeP > 0 ? 1 : 0, phase: flee2X / 0.85 });

    deva3.root.position.set(0.2, 0, flee3Z);
    deva3.root.rotation.y = Math.PI;
    deva3.pose({ blinkT: t, walk: fleeP > 0 ? 1 : 0, phase: flee3Z / 0.9 });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  SCENE 3: DEVI'S SHRINE  — shots 7–9: Devas seek Durga, she transforms
  //  Lush forest + ancient stone shrine, divine aura, transformation flash
  // ═══════════════════════════════════════════════════════════════════
  const scene3 = new THREE.Scene();
  skyGradient(scene3, [
    [0,   '#12183e'], [0.35, '#3c4a92'], [0.65, '#8a9ad8'],
    [0.85, '#c8d4f8'], [1,   '#e8f0ff']
  ]);
  scene3.fog = new THREE.Fog('#4a5a90', 18, 52);
  sunlight(scene3, { sun: '#d8e0ff', sky: '#6070c0', ground: '#3a4870',
    intensity: 2.2, ambient: 1.4, dir: [4, 10, 5], area: 12 });

  const floor3 = mesh(new THREE.CircleGeometry(50, 64),
    toon('#5a6880', 3), { rot: [-Math.PI / 2, 0, 0] });
  scene3.add(floor3);

  // Stone altar platform
  const altar = mesh(new THREE.CylinderGeometry(2.2, 2.6, 0.5, 16),
    toon('#9090a0', 3), { pos: [0, 0.25, -1] });
  scene3.add(altar);
  const altarTop = mesh(new THREE.CylinderGeometry(2.0, 2.2, 0.15, 16),
    toon('#c0c0b0', 3), { pos: [0, 0.57, -1] });
  scene3.add(altarTop);

  // Sacred lamps on altar
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const lamp = mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 8),
      toon('#d4a040', 3), { pos: [Math.cos(a) * 1.4, 0.72, -1 + Math.sin(a) * 1.4] });
    scene3.add(lamp);
  }

  // Forest backdrop
  const forest3 = scatter(31, 24, r => tree(r, { h: 2.8 }), [-22, 22], [-22, -8]);
  scene3.add(forest3);
  const forest3b = scatter(37, 12, r => tree(r, { h: 2.2 }), [-22, 22], [6, 12], (x) => Math.abs(x) < 4);
  scene3.add(forest3b);

  // Grass
  const grass3 = grass(17, 4000, [-13, 13], [-7, 7]);
  scene3.add(grass3);

  // Clouds
  const clouds3 = scatter(21, 4, r => cloud(r, { scale: lerp(0.8, 1.4, r()) }), [-26, 26], [-40, -32]);
  clouds3.position.y = 10; scene3.add(clouds3);

  // Durga on altar
  const durgaChar = cast.durga();
  durgaChar.root.position.set(0, 0.65, -1);
  scene3.add(durgaChar.root);

  // Divine aura rings (expand on transform)
  const auraRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = mesh(new THREE.TorusGeometry(1.0 + i * 0.5, 0.04, 8, 32),
      glowMat('#ffd090', 1.6), { pos: [0, 1.2, -1], rot: [Math.PI / 2, 0, 0] });
    scene3.add(ring);
    auraRings.push(ring);
  }

  // Deva supplicants (3 on the ground before the altar)
  const devaSup1 = cast.deva();
  devaSup1.root.position.set(-2.0, 0, 1.4);
  devaSup1.root.rotation.y = Math.PI;
  scene3.add(devaSup1.root);

  const devaSup2 = cast.devaExtra();
  devaSup2.root.position.set(0, 0, 1.6);
  devaSup2.root.rotation.y = Math.PI;
  scene3.add(devaSup2.root);

  const devaSup3 = cast.devaExtra();
  devaSup3.root.position.set(2.0, 0, 1.4);
  devaSup3.root.rotation.y = Math.PI;
  scene3.add(devaSup3.root);

  // Bhramari form (shown after transformation)
  const bhramariChar = cast.bhramari();
  bhramariChar.root.position.set(0, 0.65, -1);
  bhramariChar.root.visible = false;
  scene3.add(bhramariChar.root);

  function world3(t) {
    grass3.sway(t);
    clouds3.position.x = t * 0.12;

    // Aura rings pulse
    const transformK = seg(t, cue['bhramari-transform'], cue['bhramari-transform'] + 1.2);
    auraRings.forEach((ring, i) => {
      const pulse = 0.9 + 0.1 * Math.sin(t * 2.8 + i * 1.2);
      const expandK = transformK > 0 ? 1 + ease.out(transformK) * (1.5 + i * 0.5) : pulse;
      ring.scale.setScalar(expandK);
      ring.material.color.setHex(0xffd090);
      if (transformK > 0) ring.material.color.multiplyScalar(2 - ease.out(transformK));
    });

    // Switch Durga ↔ Bhramari
    if (t < cue['bhramari-transform'] + 0.4) {
      durgaChar.root.visible = true;
      bhramariChar.root.visible = false;
    } else {
      durgaChar.root.visible = false;
      bhramariChar.root.visible = true;
    }

    // Durga pose: arms raised in blessing / power
    const weaknessP = seg(t, cue['weakness-found'], cue['weakness-found'] + 1.5);
    durgaChar.pose({
      blinkT: t,
      armsUp: lerp(0.4, 0.9, ease.io(weaknessP)),
      headYaw: lerp(0, 0.1, Math.sin(t * 0.7) * 0.5),
      bounce: 0.012 * Math.sin(t * 1.3),
    });

    // Bhramari pose: arms wide, commanding
    bhramariChar.pose({
      blinkT: t,
      armsUp: 0.95,
      bounce: 0.025 * Math.sin(t * 2.0),
      headYaw: 0.08 * Math.sin(t * 1.1),
    });

    // Devas bow
    const bowP = seg(t, cue['deva-plea'], cue['deva-plea'] + 1.0);
    [devaSup1, devaSup2, devaSup3].forEach((d, i) => {
      d.pose({
        blinkT: t,
        headTilt: lerp(0, 0.5, ease.io(seg(t, cue['deva-plea'] + i * 0.15, cue['deva-plea'] + 1.0 + i * 0.15))),
        armsUp: lerp(0, 0.4, ease.io(bowP)),
        bounce: 0.008 * Math.sin(t * 1.0 + i),
      });
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  SCENE 4: BATTLEFIELD  — shots 10–13: Bees swarm, six-legs reveal, victory
  //  Dark battlefield, Arunasura's army, bees descending, then golden light
  // ═══════════════════════════════════════════════════════════════════
  const scene4 = new THREE.Scene();
  skyGradient(scene4, [
    [0,   '#0a0612'], [0.3,  '#1e0a28'], [0.6,  '#5a1a30'],
    [0.82, '#c04a20'], [1,   '#e88040']
  ]);
  scene4.fog = new THREE.Fog('#3a1010', 15, 45);
  sunlight(scene4, { sun: '#ff9a60', sky: '#5a1030', ground: '#2a0808',
    intensity: 1.8, ambient: 0.9, dir: [-3, 7, 4], area: 12 });

  const floor4 = mesh(new THREE.CircleGeometry(50, 64),
    toon('#5a3020', 3), { rot: [-Math.PI / 2, 0, 0] });
  scene4.add(floor4);

  // Rocks scattered
  const rocks4 = scatter(43, 18, r => rock(r, { size: lerp(0.2, 0.6, r()) }), [-16, 16], [-8, 6]);
  scene4.add(rocks4);

  // Far hills silhouette (dark)
  for (let i = 0; i < 6; i++) {
    const h = 4 + i * 1.2;
    const x = -15 + i * 6;
    const hill = mesh(new THREE.SphereGeometry(h * 0.9, 10, 8),
      toon('#2a1018', 3), { pos: [x, -h * 0.4, -20], scale: [1, 0.4, 0.5] });
    scene4.add(hill);
  }

  // Arunasura (central, menacing)
  const arunasura4 = cast.arunasura();
  arunasura4.root.position.set(-0.5, 0, 0.5);
  arunasura4.root.rotation.y = Math.PI * 0.3;
  scene4.add(arunasura4.root);

  // Demon soldiers (3)
  const demons = [
    cast.soldier(), cast.soldier(), cast.soldier()
  ];
  const demonPositions = [[-3.0, 0, 1.2], [2.4, 0, 0.8], [-1.0, 0, 2.5]];
  demons.forEach((d, i) => {
    d.root.position.set(...demonPositions[i]);
    scene4.add(d.root);
  });

  // Bhramari looming above (distant, tall)
  const bhramari4 = cast.bhramari();
  bhramari4.root.position.set(-6, 0.5, -3);
  bhramari4.root.rotation.y = Math.PI / 2.5;
  bhramari4.root.scale.setScalar(1.4);
  scene4.add(bhramari4.root);

  // Victory glow point light
  const victoryLight = new THREE.PointLight('#ffd090', 0, 20);
  victoryLight.position.set(0, 4, 0);
  scene4.add(victoryLight);

  function world4(t) {
    // Arunasura: stands tall, then recoils
    const recoilP = seg(t, cue['bees-swarm'] + 1.5, cue['bees-swarm'] + 3.0);
    const defeatP = seg(t, cue['six-legs-title'] - 1, cue['six-legs-title'] + 1);
    arunasura4.pose({
      blinkT: t,
      headTilt: ease.arc(recoilP) * 0.4,
      bounce: lerp(0.02, -0.08, ease.in(recoilP)) * Math.sin(t * 2.2) + ease.arc(defeatP) * -0.12,
      armsUp: lerp(0, 0.5, ease.arc(recoilP)),
    });

    // Demons stagger
    demons.forEach((d, i) => {
      const dRecoil = seg(t, cue['bees-swarm'] + 1.0 + i * 0.4, cue['bees-swarm'] + 2.5 + i * 0.4);
      d.pose({
        blinkT: t,
        bounce: ease.arc(dRecoil) * -0.1,
        headTilt: ease.arc(dRecoil) * 0.5,
      });
    });

    // Bhramari strides forward
    const bhramariP = seg(t, cue['bhramari-transform'] + 1.0, cue['victory-flash']);
    const bhX = lerp(-6, -1.5, ease.io(bhramariP));
    bhramari4.root.position.x = bhX;
    bhramari4.pose({
      blinkT: t,
      armsUp: 0.9,
      walk: bhramariP > 0 && bhramariP < 1 ? 1 : 0,
      phase: (bhX + 6) / 0.9,
    });

    // Victory flash
    victoryLight.intensity = ease.arc(seg(t, cue['victory-flash'], cue['victory-flash'] + 2.0)) * 8;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  SETS
  // ═══════════════════════════════════════════════════════════════════
  const sets = {
    brahmaRealm: { scene: scene1, update: (t) => world1(t) },
    svarga:      { scene: scene2, update: (t) => world2(t), bloom: { strength: 0.5, radius: 0.4, threshold: 0.8 } },
    deviShrine:  { scene: scene3, update: (t) => world3(t), bloom: { strength: 0.6, radius: 0.4, threshold: 0.78 } },
    battlefield: { scene: scene4, update: (t) => world4(t), bloom: { strength: 0.8, radius: 0.5, threshold: 0.72 } },
  };

  // ═══════════════════════════════════════════════════════════════════
  //  CAMERA HELPERS
  // ═══════════════════════════════════════════════════════════════════
  const hand = (l, a = 0.038) => [wobble(l * 0.8, 1) * a, wobble(l * 0.65, 2) * a, 0];
  // Slow push-in: start wide, zoom toward the subject
  const pushIn = (from, to, fromFov, toFov) => (l, p) => {
    const h = hand(l);
    const pos = from.map((v, i) => lerp(v, to[i], ease.io(p)));
    return { pos: [pos[0] + h[0], pos[1] + h[1], pos[2]], look: [0, 1.1, 0], fov: lerp(fromFov, toFov, ease.io(p)) };
  };

  // ═══════════════════════════════════════════════════════════════════
  //  SHOTS
  // ═══════════════════════════════════════════════════════════════════
  const shots = [

    // ── SHOT 1: Hook wide — Brahma's golden realm, Arunasura bowing ──────────────────
    { set: 'brahmaRealm', dur: 5,
      cam: (l, p) => { const h = hand(l, 0.04);
        return { pos: [lerp(-0.5, 0.2, ease.io(p)) + h[0], lerp(2.8, 2.2, ease.io(p)) + h[1], lerp(10, 7.5, ease.io(p))],
                 look: [0, 1.2, 0], fov: lerp(34, 30, ease.io(p)) }; },
      bloom: { strength: 0.5, radius: 0.4, threshold: 0.82 },
      grade: 'saturate(1.15) contrast(1.04)' },

    // ── SHOT 2: Medium — Brahma raises hands; boon flash ─────────────────────────────
    { set: 'brahmaRealm', dur: 4, in: { type: 'dissolve', dur: 0.65 },
      cam: (l, p) => { const h = hand(l, 0.030);
        return { pos: [lerp(1.8, 0.8, ease.io(p)) + h[0], lerp(1.8, 1.4, ease.io(p)) + h[1], lerp(5.5, 4.0, ease.io(p))],
                 look: [0.4, 1.3, 0], fov: lerp(36, 32, ease.io(p)) }; },
      bloom: { strength: 0.65, radius: 0.45, threshold: 0.80 } },

    // ── SHOT 3: Close — Arunasura's triumphant face; name text ───────────────────────
    { set: 'brahmaRealm', dur: 5, in: { type: 'dip', dur: 0.5, color: '#ffd090' },
      cam: (l, p) => { const h = hand(l, 0.025);
        return { pos: [lerp(3.6, 2.8, ease.io(p)) + h[0], lerp(1.6, 1.4, ease.io(p)) + h[1], lerp(4.2, 3.0, ease.io(p))],
                 look: [2.8, 1.35, 1.0], fov: lerp(34, 30, ease.io(p)) }; } },

    // ── SHOT 4: Wide — Heaven gate, Arunasura marches in menacingly ──────────────────
    { set: 'svarga', dur: 4, in: { type: 'whip', dur: 0.32, dir: 1 },
      cam: (l, p) => { const h = hand(l, 0.04);
        return { pos: [lerp(-3.5, -1.0, ease.io(p)) + h[0], lerp(2.4, 2.0, ease.io(p)) + h[1], lerp(12, 9.0, ease.io(p))],
                 look: [-0.5, 1.0, 0], fov: lerp(36, 32, ease.io(p)) }; } },

    // ── SHOT 5: Medium — Devas scatter; fear on faces ─────────────────────────────────
    { set: 'svarga', dur: 5, in: { type: 'dissolve', dur: 0.6 },
      cam: (l, p) => { const h = hand(l, 0.035);
        return { pos: [lerp(1.5, 3.5, ease.io(p)) + h[0], lerp(1.5, 1.2, ease.io(p)) + h[1], lerp(7.0, 6.0, ease.io(p))],
                 look: [1.0, 0.95, 0], fov: lerp(38, 34, ease.io(p)) }; } },

    // ── SHOT 6: Wide — Devas outside heaven, defeated ─────────────────────────────────
    { set: 'svarga', dur: 5, in: { type: 'dissolve', dur: 0.6 },
      cam: (l, p) => { const h = hand(l, 0.04);
        return { pos: [lerp(2.5, 0.5, ease.io(p)) + h[0], lerp(2.2, 1.9, ease.io(p)) + h[1], lerp(10.5, 8.5, ease.io(p))],
                 look: [0.5, 1.0, 0], fov: lerp(34, 30, ease.io(p)) }; } },

    // ── SHOT 7: Medium — Devas bow before Durga's shrine ─────────────────────────────
    { set: 'deviShrine', dur: 4, in: { type: 'iris', dur: 0.7, x: 0.5, y: 0.35 },
      cam: (l, p) => { const h = hand(l, 0.030);
        return { pos: [lerp(-1.5, -0.5, ease.io(p)) + h[0], lerp(1.8, 1.5, ease.io(p)) + h[1], lerp(8.5, 6.5, ease.io(p))],
                 look: [0, 1.1, -1], fov: lerp(34, 30, ease.io(p)) }; },
      bloom: { strength: 0.55, radius: 0.42, threshold: 0.78 } },

    // ── SHOT 8: Medium — Durga's face; wisdom glow ────────────────────────────────────
    { set: 'deviShrine', dur: 6, in: { type: 'dissolve', dur: 0.65 },
      cam: (l, p) => { const h = hand(l, 0.022);
        return { pos: [lerp(0.8, 0.2, ease.io(p)) + h[0], lerp(1.6, 1.3, ease.io(p)) + h[1], lerp(4.5, 3.2, ease.io(p))],
                 look: [0.0, 1.35, -1], fov: lerp(33, 28, ease.io(p)) }; },
      bloom: { strength: 0.65, radius: 0.45, threshold: 0.76 } },

    // ── SHOT 9: Close — Transformation flash; Bhramari form emerges ──────────────────
    { set: 'deviShrine', dur: 4, in: { type: 'dip', dur: 0.6, color: '#ffd090' },
      cam: (l, p) => { const h = hand(l, 0.020);
        return { pos: [lerp(-0.4, 0.2, ease.io(p)) + h[0], lerp(1.5, 1.2, ease.io(p)) + h[1], lerp(3.8, 2.8, ease.io(p))],
                 look: [0, 1.3, -1], fov: lerp(32, 27, ease.io(p)) }; },
      bloom: { strength: 0.85, radius: 0.5, threshold: 0.72 } },

    // ── SHOT 10: Wide — Battlefield; Bhramari descends; bees fill the sky ────────────
    { set: 'battlefield', dur: 4, in: { type: 'whip', dur: 0.3, dir: -1 },
      cam: (l, p) => { const h = hand(l, 0.04);
        return { pos: [lerp(-4.5, -2.0, ease.io(p)) + h[0], lerp(2.8, 2.2, ease.io(p)) + h[1], lerp(11, 8.0, ease.io(p))],
                 look: [-0.5, 1.0, 0], fov: lerp(36, 32, ease.io(p)) }; },
      bloom: { strength: 0.75, radius: 0.5, threshold: 0.72 } },

    // ── SHOT 11: Medium — Arunasura recoils from bee swarms ──────────────────────────
    { set: 'battlefield', dur: 4, in: { type: 'dissolve', dur: 0.5 },
      cam: (l, p) => { const h = hand(l, 0.040);
        return { pos: [lerp(1.2, -0.2, ease.io(p)) + h[0], lerp(1.6, 1.3, ease.io(p)) + h[1], lerp(5.5, 4.2, ease.io(p))],
                 look: [-0.5, 1.1, 0.5], fov: lerp(36, 32, ease.io(p)) }; } },

    // ── SHOT 12: Title close — "छह पैर" reveal; bright text; slow zoom ───────────────
    { set: 'battlefield', dur: 3, in: { type: 'dip', dur: 0.5, color: '#000000' },
      cam: (l, p) => { const h = hand(l, 0.018);
        return { pos: [lerp(0.5, 0.0, ease.io(p)) + h[0], lerp(1.5, 1.2, ease.io(p)) + h[1], lerp(4.5, 3.5, ease.io(p))],
                 look: [-0.5, 1.15, 0.5], fov: lerp(32, 28, ease.io(p)) }; } },

    // ── SHOT 13: Victory wide — Golden divine light floods battlefield ─────────────────
    { set: 'battlefield', dur: 3, in: { type: 'iris', dur: 0.7, x: 0.5, y: 0.5 },
      cam: (l, p) => { const h = hand(l, 0.035);
        return { pos: [lerp(-2.0, 0.0, ease.io(p)) + h[0], lerp(2.5, 2.0, ease.io(p)) + h[1], lerp(10, 7.5, ease.io(p))],
                 look: [0, 1.0, 0], fov: lerp(34, 30, ease.io(p)) }; },
      bloom: { strength: 1.0, radius: 0.55, threshold: 0.68 },
      grade: 'saturate(1.2) brightness(1.08)' },
  ];

  // ═══════════════════════════════════════════════════════════════════
  //  OVERLAYS  (title cards + bee particles in 2D)
  // ═══════════════════════════════════════════════════════════════════
  function overlay(g, t) {
    const W = 1920, H = 1080;

    // ── Hook text: "एक असुर..." ────────────────────────────────────
    title(g, t, 'एक असुर… एक वरदान… एक भूल', {
      at: cue['hook-text'], dur: 4.5, in: 0.5, out: 0.6,
      y: 0.14, size: 88, color: '#fff8e0', shadow: true
    });

    // ── Arunasura name reveal ─────────────────────────────────────
    title(g, t, 'अरुणासुर', {
      at: cue['arunasura-name'], dur: 3.8, in: 0.5, out: 0.5,
      y: 0.80, size: 128, color: '#ff9050', shadow: true
    });

    // ── Attack caption ────────────────────────────────────────────
    title(g, t, 'स्वर्ग पर आक्रमण', {
      at: cue['attack-start'] - 0.2, dur: 3.5, in: 0.4, out: 0.5,
      y: 0.14, size: 76, color: '#fff0d0'
    });

    // ── Bhramari name ─────────────────────────────────────────────
    title(g, t, 'भ्रामरी देवी', {
      at: cue['bhramari-transform'], dur: 3.5, in: 0.5, out: 0.5,
      y: 0.82, size: 118, color: '#ffd090', shadow: true
    });

    // ── Six-legs key reveal ───────────────────────────────────────
    title(g, t, 'मधुमक्खियों के छह पैर होते हैं!', {
      at: cue['six-legs-title'], dur: 3.0, in: 0.4, out: 0.4,
      y: 0.50, size: 100, color: '#ffd700', shadow: true
    });

    // ── Victory ───────────────────────────────────────────────────
    title(g, t, 'माँ दुर्गा की जय', {
      at: cue['victory-flash'], dur: 2.5, in: 0.4, out: 0.6,
      y: 0.18, size: 96, color: '#fffae0'
    });

    // ── BEE SWARM particles (2D dots) ─────────────────────────────
    const beesStart = cue['bees-swarm'];
    const beesEnd   = cue['victory-flash'] + 1.5;
    if (t >= beesStart && t <= beesEnd) {
      const beeK = clamp((t - beesStart) / 2.5);
      const fadeK = 1 - clamp((t - (beesEnd - 1.5)) / 1.5);
      const alpha = ease.out(beeK) * fadeK;
      g.save();
      g.globalAlpha = alpha;
      // 60 bees, deterministic positions from seeded wobble
      const count = Math.floor(60 * ease.out(beeK));
      for (let i = 0; i < count; i++) {
        const wx = wobble(t * 0.9 + i * 0.37, i) * 0.5 + 0.5;
        const wy = wobble(t * 1.1 + i * 0.53, i + 50) * 0.5 + 0.5;
        // swirl toward center
        const angle = t * 3.5 + i * 0.42;
        const radius = lerp(0.48, 0.08, ease.io(beeK)) * Math.min(W, H) * wx;
        const cx = W / 2 + Math.cos(angle) * radius * (0.5 + 0.5 * wy);
        const cy = H * (0.3 + 0.4 * wy) + Math.sin(angle * 1.3) * radius * 0.4;
        const size = 3 + 4 * (i % 3 === 0 ? 1 : 0);
        // bee body: tiny yellow oval
        g.fillStyle = '#f0c010';
        g.beginPath();
        g.ellipse(cx, cy, size * 1.6, size * 0.9, angle * 0.5, 0, Math.PI * 2);
        g.fill();
        // bee stripe
        g.fillStyle = '#1a1000';
        g.beginPath();
        g.ellipse(cx, cy, size * 0.6, size * 0.8, angle * 0.5, 0, Math.PI * 2);
        g.fill();
        // wing glints
        g.fillStyle = 'rgba(255,255,255,0.6)';
        g.beginPath();
        g.ellipse(cx - size * 0.8, cy - size, size * 0.9, size * 0.5, angle - 0.4, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  DESIGN SHEET
  // ═══════════════════════════════════════════════════════════════════
  const design = [
    { name: 'ब्रह्मा', note: 'Creator god. Saffron & gold, white beard, lotus seat.',
      make: () => cast.brahma().root },
    { name: 'अरुणासुर', note: 'Powerful demon. Dark crimson armour, menacing but noble.',
      make: () => cast.arunasura().root },
    { name: 'देव (इंद्र)', note: 'Divine warrior. White & gold, kingly bearing.',
      make: () => cast.deva().root },
    { name: 'दुर्गा', note: 'Goddess. Crimson & violet, radiant gold aura.',
      make: () => { const d = cast.durga(); d.pose({ armsUp: 0.6 }); return d.root; } },
    { name: 'भ्रामरी देवी', note: 'Bhramari form. Dark as a bee, golden crown, arms wide.',
      make: () => { const b = cast.bhramari(); b.pose({ armsUp: 0.9 }); return b.root; } },
  ];

  return {
    sets,
    shots,
    overlay,
    design,
    designTitle: B.title + ': cast',
    finish: {
      grain: 0.065,
      vignette: 0.42,
      vignetteColor: '10,6,18',
      fadeIn: 0.6,
      fadeOut: 1.0,
      fadeColor: '#000000',
    }
  };
}
