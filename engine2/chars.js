/* =====================================================================
   ENGINE 2 — CHARS.js
   Detailed path-based character illustrations.
   Design space: 540 × 960. Feet at y=0, character ~340 units tall.

   PHILOSOPHY:
   - Characters are drawn with proper anatomy: torso has muscle definition,
     limbs taper naturally, faces have brow ridge, jaw, nose.
   - Only two accent colours per character: skin tone + gold.
   - Each archetype has a rim-glow matched to its nature.
   - All geometry is deterministic SVG — no randomness.

   HOW TO USE IN story.js:
     cast:[ {c: CH_WARRIOR, x:270, y:860, s:1.1, expr:'calm', pose:'stand'} ]

   ARCHETYPES:
     CH_WARRIOR   — hero warrior (Lakshman, Arjuna type)
     CH_SAGE      — sitting sage (Valmiki, Kashyap type)
     CH_DEITY4    — 4-armed deity (Vishnu type)
     CH_DEMON     — demon warrior (Hiranyakashipu, Arunasura type)
     CH_GODDESS   — goddess (Durga/Devi type, can be 2 or 4 arms)
     CH_KING      — king (Ravan type, broad build)
     CH_RISHI     — wandering sage (standing, bearded)
   ===================================================================== */

/* ── SHARED DRAWING PRIMITIVES ───────────────────────── */

/* Crown types — mkCrown(type, skin) returns SVG, origin at base of crown */
function mkCrown(type, skin) {
  if (type === 'mukut') {
    // layered tiered mukut — 4 bands, pointed top, side wings
    return `<path d="M-28 0 L-24 -28 L-14 -18 L-6 -44 L0 -52 L6 -44 L14 -18 L24 -28 L28 0 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.2"/>
<path d="M-28 0 L28 0 L28 -6 L-28 -6 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width=".8"/>
<path d="M-22 -6 L22 -6 L20 -16 L-20 -16 Z" fill="#c8903a" stroke="#6a4010" stroke-width=".8"/>
<path d="M-16 -16 L16 -16 L14 -26 L-14 -26 Z" fill="#b87c2a" stroke="#6a4010" stroke-width=".8"/>
<circle cx="-24" cy="-5" r="3.2" fill="#f0eed0" stroke="#8a6018" stroke-width=".8"/>
<circle cx="0"   cy="-5" r="4.0" fill="#e04030" stroke="#8a6018" stroke-width=".8"/>
<circle cx="24"  cy="-5" r="3.2" fill="#f0eed0" stroke="#8a6018" stroke-width=".8"/>
<circle cx="-14" cy="-15" r="2.4" fill="#f0eed0" stroke="#8a6018" stroke-width=".7"/>
<circle cx="14"  cy="-15" r="2.4" fill="#f0eed0" stroke="#8a6018" stroke-width=".7"/>
<circle cx="0"   cy="-27" r="2.8" fill="#f8f4d8" stroke="#8a6018" stroke-width=".8"/>
<circle cx="0"   cy="-52" r="3.6" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<!-- side wings -->
<path d="M-28 -2 C-38 -4 -44 -10 -40 -18 C-36 -14 -32 -10 -28 -6 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width=".8"/>
<path d="M28 -2 C38 -4 44 -10 40 -18 C36 -14 32 -10 28 -6 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width=".8"/>`;
  }
  if (type === 'jata') {
    // matted hair topknot — sage/warrior
    return `<path d="M-14 0 C-18 -18 -16 -38 -8 -52 L0 -58 L8 -52 C16 -38 18 -18 14 0 Z" fill="#18140e"/>
<path d="M-10 -6 C-14 -22 -12 -36 -6 -46 M6 -6 C10 -22 12 -36 8 -48" stroke="#302820" stroke-width="2" fill="none"/>
<path d="M-14 -4 Q0 2 14 -4 M-13 -10 Q0 -4 13 -10" stroke="#c8973a" stroke-width="2.4" stroke-dasharray="2 4" stroke-linecap="round" fill="none"/>
<circle cx="0" cy="-58" r="5" fill="#c8973a" stroke="#6a4010" stroke-width="1"/>`;
  }
  if (type === 'demon') {
    // horned crown with gem
    return `<path d="M-26 0 L-22 -24 L-28 -40 L-16 -32 L-8 -48 L0 -56 L8 -48 L16 -32 L28 -40 L22 -24 L26 0 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.2"/>
<!-- horns -->
<path d="M-22 -18 C-32 -28 -36 -48 -28 -58 C-26 -48 -20 -36 -16 -26 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<path d="M22 -18 C32 -28 36 -48 28 -58 C26 -48 20 -36 16 -26 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<rect x="-28" y="-8" width="56" height="12" rx="4" fill="#c8903a" stroke="#6a4010" stroke-width=".8"/>
<circle cx="0" cy="-2" r="5.5" fill="#e04030" stroke="#6a4010" stroke-width="1"/>
<circle cx="-18" cy="-2" r="2.8" fill="#f0eed0" stroke="#6a4010" stroke-width=".7"/>
<circle cx="18" cy="-2" r="2.8" fill="#f0eed0" stroke="#6a4010" stroke-width=".7"/>`;
  }
  if (type === 'kirita') {
    // tall cone crown (Vishnu/deity)
    return `<path d="M-24 0 L-20 -20 L-10 -14 L0 -60 L10 -14 L20 -20 L24 0 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.2"/>
<rect x="-26" y="-8" width="52" height="12" rx="5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<path d="M-20 -8 L-14 -20 M-10 -8 L-6 -20 M6 -8 L10 -20 M14 -8 L20 -20" stroke="#8a6020" stroke-width=".8" opacity=".6"/>
${['-18','-8','0','8','18'].map(x => `<circle cx="${x}" cy="-4" r="2.2" fill="#f0eed0" stroke="#8a6020" stroke-width=".6"/>`).join('')}
<circle cx="0" cy="-60" r="4" fill="#f0eed0" stroke="#6a4010" stroke-width="1"/>`;
  }
  // default: simple band headband
  return `<rect x="-22" y="-8" width="44" height="10" rx="4" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<circle cx="0" cy="-3" r="4" fill="#e04030" stroke="#6a4010" stroke-width=".8"/>`;
}

/* Face — mkFace(skin, opts) returns SVG, origin at face centre */
function mkFace(skin, opts = {}) {
  const dark = '#18100c';
  const shadow = `${skin}88`;
  const expr = opts.expr || 'calm';
  const beard = opts.beard || false; // 'short' | 'long' | false
  const tilak = opts.tilak !== false;
  const eyeCol = opts.eyeCol || '#28200c';
  const browFurrow = expr === 'angry' || expr === 'fierce';
  const eyeOpen = expr !== 'closed' && expr !== 'sleep';
  const smile = expr === 'smile' || expr === 'serene';

  return `<!-- skull / jaw -->
<path d="M-28 -10 C-30 -32 -26 -52 0 -56 C26 -52 30 -32 28 -10 C26 4 18 12 0 14 C-18 12 -26 4 -28 -10 Z" fill="${skin}"/>
<!-- jaw shadow -->
<path d="M-20 4 Q0 16 20 4 Q14 20 0 22 Q-14 20 -20 4 Z" fill="${dark}" opacity=".12"/>
<!-- nose -->
<path d="M-5 -8 Q-8 2 -6 8 L6 8 Q8 2 5 -8 Q2 -12 0 -12 Q-2 -12 -5 -8 Z" fill="${skin}" stroke="${dark}" stroke-width=".6" stroke-opacity=".3"/>
<path d="M-7 7 Q0 10 7 7" stroke="${dark}" stroke-width="1.2" fill="none" opacity=".3"/>
<!-- eyes -->
${eyeOpen ? `
<ellipse cx="-13" cy="-20" rx="8.5" ry="6" fill="#f0eed0"/>
<ellipse cx="13" cy="-20" rx="8.5" ry="6" fill="#f0eed0"/>
<ellipse cx="-13" cy="${r1(-20 + (browFurrow ? 1.5 : 0))}" rx="5.8" ry="${browFurrow ? 4.5 : 5.2}" fill="${eyeCol}"/>
<ellipse cx="13" cy="${r1(-20 + (browFurrow ? 1.5 : 0))}" rx="5.8" ry="${browFurrow ? 4.5 : 5.2}" fill="${eyeCol}"/>
<ellipse cx="-12.4" cy="-20.8" rx="1.6" ry="1.6" fill="#f0eed0"/>
<ellipse cx="13.6" cy="-20.8" rx="1.6" ry="1.6" fill="#f0eed0"/>
<path d="M-21 -24 Q-13 ${browFurrow ? '-29' : '-27'} -5 -24" stroke="${dark}" stroke-width="${browFurrow ? '2.4' : '1.8'}" fill="none" stroke-linecap="round"/>
<path d="M5 -24 Q13 ${browFurrow ? '-29' : '-27'} 21 -24" stroke="${dark}" stroke-width="${browFurrow ? '2.4' : '1.8'}" fill="none" stroke-linecap="round"/>
` : `<!-- closed eyes -->
<path d="M-21 -20 Q-13 -16 -5 -20" stroke="${dark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M5 -20 Q13 -16 21 -20" stroke="${dark}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
`}
<!-- mouth -->
<path d="M-${smile ? '11' : '8'} 6 Q0 ${smile ? '13' : '8'} ${smile ? '11' : '8'} 6" stroke="${dark}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
${tilak ? `<path d="M-3 -38 L0 -44 L3 -38 Z" fill="#c84020" stroke="#8a2010" stroke-width=".6"/>
<path d="M-5 -36 L5 -36" stroke="#f0eed0" stroke-width="1.6" stroke-linecap="round"/>` : ''}
<!-- ear -->
<path d="M-29 -18 C-36 -20 -38 -10 -36 -4 C-34 2 -30 2 -28 -2" fill="${skin}" stroke="${dark}" stroke-width=".8" stroke-opacity=".4"/>
<path d="M29 -18 C36 -20 38 -10 36 -4 C34 2 30 2 28 -2" fill="${skin}" stroke="${dark}" stroke-width=".8" stroke-opacity=".4"/>
<!-- earring -->
<circle cx="-34" cy="-6" r="5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<circle cx="34" cy="-6" r="5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
${beard === 'long' ? `<path d="M-24 10 C-26 30 -18 70 0 80 C18 70 26 30 24 10 Q16 18 0 20 Q-16 18 -24 10 Z" fill="#f0eee0"/>
<path d="M-16 14 C-14 40 -6 65 0 78 M4 14 C6 44 8 65 0 78 M-8 12 C-10 36 -6 58 0 74" stroke="#d8d4c0" stroke-width="1.2" fill="none" opacity=".7"/>` : ''}
${beard === 'short' ? `<path d="M-20 8 C-18 20 -10 28 0 30 C10 28 18 20 20 8 Q12 14 0 16 Q-12 14 -20 8 Z" fill="#28201a"/>` : ''}`;
}

/* ── ARM ─────────────────────────────────────────────── */
function mkArm(isLeft, skin, opts = {}) {
  const gold = 'url(#e2Gold)';
  const shadeId = isLeft ? 'e2LimbL' : 'e2LimbR';
  const pad = opts.pad !== false;
  const sx = isLeft ? 1 : -1;
  // upper arm + forearm + hand
  return `<g>
<path d="M${r1(sx * -10)} -4 C${r1(sx * -14)} 20 ${r1(sx * -12)} 44 ${r1(sx * -9)} 68 L${r1(sx * 9)} 68 C${r1(sx * 12)} 44 ${r1(sx * 14)} 20 ${r1(sx * 10)} -4 Z" fill="${skin}"/>
<path d="M${r1(sx * -10)} -4 C${r1(sx * -14)} 20 ${r1(sx * -12)} 44 ${r1(sx * -9)} 68 L${r1(sx * 9)} 68 C${r1(sx * 12)} 44 ${r1(sx * 14)} 20 ${r1(sx * 10)} -4 Z" fill="url(#${shadeId})" opacity=".5"/>
${pad ? `<rect x="${r1(sx * -13)}" y="10" width="26" height="20" rx="5" fill="${gold}" stroke="#6a4010" stroke-width="1"/>
<circle cx="0" cy="20" r="3" fill="#e04030" stroke="#6a4010" stroke-width=".6"/>` : ''}
<!-- forearm -->
<path d="M${r1(sx * -8)} 64 C${r1(sx * -10)} 86 ${r1(sx * -9)} 108 ${r1(sx * -7)} 126 L${r1(sx * 7)} 126 C${r1(sx * 9)} 108 ${r1(sx * 10)} 86 ${r1(sx * 8)} 64 Z" fill="${skin}"/>
<path d="M${r1(sx * -8)} 64 C${r1(sx * -10)} 86 ${r1(sx * -9)} 108 ${r1(sx * -7)} 126 L${r1(sx * 7)} 126 C${r1(sx * 9)} 108 ${r1(sx * 10)} 86 ${r1(sx * 8)} 64 Z" fill="url(#${shadeId})" opacity=".4"/>
<!-- gold bracer -->
<rect x="-9" y="94" width="18" height="12" rx="4" fill="${gold}" stroke="#6a4010" stroke-width=".8"/>
<!-- fist/hand -->
<path d="M-10 122 C-11 130 -9 138 -6 142 Q0 145 6 142 C9 138 11 130 10 122 Z" fill="${skin}"/>
<path d="M-7 136 Q0 140 7 136 M-6 130 Q0 134 6 130" stroke="#18100c" stroke-width=".8" fill="none" opacity=".3"/>
</g>`;
}

/* ── LEG ─────────────────────────────────────────────── */
function mkLeg(isLeft, skin, bottomCol, opts = {}) {
  const shadeId = isLeft ? 'e2LimbL' : 'e2LimbR';
  const gold = 'url(#e2Gold)';
  const kilt = opts.kilt || false;
  return `<g>
<!-- thigh -->
<path d="M-16 -4 C-18 24 -16 54 -12 82 L12 82 C16 54 18 24 16 -4 Z" fill="${skin}"/>
<path d="M-16 -4 C-18 24 -16 54 -12 82 L12 82 C16 54 18 24 16 -4 Z" fill="url(#${shadeId})" opacity=".35"/>
<!-- shin — in dhoti/kilt colour -->
<path d="M-12 78 C-14 108 -12 136 -9 158 L9 158 C12 136 14 108 12 78 Z" fill="${bottomCol}"/>
<path d="M-12 78 C-14 108 -12 136 -9 158 L9 158 C12 136 14 108 12 78 Z" fill="url(#${shadeId})" opacity=".28"/>
<!-- ankle gold band -->
<rect x="-11" y="148" width="22" height="8" rx="3" fill="${gold}" stroke="#6a4010" stroke-width=".7"/>
<!-- foot -->
<path d="M-10 156 C-12 162 -14 168 -12 172 Q0 175 12 172 C14 168 12 162 10 156 Z" fill="${skin}"/>
</g>`;
}

/* ── NECKLACE / MALA ─────────────────────────────────── */
function mkNecklace(type = 'gold') {
  if (type === 'mala') {
    return `<path d="M-18 0 Q0 28 18 0" stroke="#c8973a" stroke-width="4" stroke-dasharray=".1 5.8" stroke-linecap="round" fill="none"/>
<path d="M-18 0 Q0 40 18 0" stroke="#c0a060" stroke-width="3.5" stroke-dasharray=".1 5.2" stroke-linecap="round" fill="none" opacity=".8"/>`;
  }
  return `<path d="M-18 0 Q0 20 18 0" stroke="url(#e2GoldH)" stroke-width="3.2" fill="none"/>
<path d="M-18 0 Q0 28 18 0" stroke="url(#e2GoldH)" stroke-width="2.4" fill="none" opacity=".8"/>
<circle cx="0" cy="22" r="4.5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width=".8"/>`;
}

/* ── DHOTI / KILT / LOWER GARMENT ───────────────────── */
function mkDhoti(w, col, opts = {}) {
  const gold = 'url(#e2Gold)';
  const h = opts.h || 160;
  // wide draped dhoti shape
  return `<path d="M${-w} -4 C${r1(-w * 1.1)} 40 ${r1(-w * 1.15)} 90 ${r1(-w * 0.9)} ${h} Q0 ${h + 10} ${r1(w * 0.9)} ${h} C${r1(w * 1.15)} 90 ${r1(w * 1.1)} 40 ${w} -4 Z" fill="${col}"/>
<!-- centre fold -->
<path d="M-10 -2 C-14 50 -12 110 -6 ${h + 2} Q0 ${h + 8} 0 ${h + 2} Q0 ${h + 8} 6 ${h + 2} C12 110 14 50 10 -2 Q6 6 0 8 Q-6 6 -10 -2 Z" fill="${col}" stroke="#000" stroke-width=".6" stroke-opacity=".15"/>
<!-- gold hem -->
${opts.hem !== false ? `<path d="M${r1(-w * 0.9)} ${h} Q0 ${h + 10} ${r1(w * 0.9)} ${h}" stroke="${gold}" stroke-width="3.5" fill="none"/>` : ''}
<!-- gold waistband -->
<rect x="${-w}" y="-8" width="${w * 2}" height="10" rx="4" fill="${gold}" stroke="#6a4010" stroke-width="1"/>`;
}

/* ── SASH (diagonal strap across chest) ─────────────── */
function mkSash(skin, col = 'url(#e2Gold)') {
  return `<path d="M${-26} ${-80} L${-14} ${-82} L${24} ${24} L${12} ${26} Z" fill="${col}" opacity=".9"/>`;
}

/* ── BOW (weapon) ────────────────────────────────────── */
function mkBow() {
  return `<path d="M-8 -120 Q52 0 -8 120" stroke="#5a3818" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M-8 -120 Q52 0 -8 120" stroke="#c8973a" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>
<line x1="-8" y1="-120" x2="-8" y2="120" stroke="#e8e0c0" stroke-width="1.4"/>
<!-- arrow nocked -->
<line x1="-8" y1="-30" x2="40" y2="-30" stroke="#c8b880" stroke-width="2.4"/>
<path d="M36 -34 L46 -30 L36 -26 Z" fill="#e8e0c0"/>
<path d="M-8 -30 L-20 -38 M-8 -30 L-20 -22" stroke="#c04020" stroke-width="2" stroke-linecap="round"/>`;
}

/* ── MACE / GADA ─────────────────────────────────────── */
function mkMace() {
  return `<line x1="0" y1="40" x2="0" y2="-110" stroke="#5a3818" stroke-width="8" stroke-linecap="round"/>
<rect x="-5" y="10" width="10" height="20" rx="3" fill="url(#e2Gold)"/>
<rect x="-5" y="-80" width="10" height="20" rx="3" fill="url(#e2Gold)"/>
<ellipse cx="0" cy="-136" rx="28" ry="34" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.5"/>
${[-16,-8,0,8,16].map(x => `<path d="M${x} -170 L${x} -102" stroke="#8a6020" stroke-width="1.6" opacity=".5"/>`).join('')}
<path d="M-28 -136 H28 M-26 -120 H26 M-26 -152 H26" stroke="#8a6020" stroke-width="1.5" opacity=".6"/>
<path d="M-4 -168 L0 -178 L4 -168 Z" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1"/>
<circle cx="0" cy="-136" r="6" fill="#e04030" stroke="#f0d060" stroke-width="1.2"/>`;
}

/* ── TRISHUL ─────────────────────────────────────────── */
function mkTrishul() {
  return `<line x1="0" y1="60" x2="0" y2="-120" stroke="#8080a0" stroke-width="6" stroke-linecap="round"/>
<path d="M-24 -152 Q-24 -128 0 -126 Q24 -128 24 -152 M0 -162 V-126" stroke="#c0c8d8" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M-28 -146 L-24 -166 L-20 -146 Z M-4 -154 L0 -178 L4 -154 Z M20 -146 L24 -166 L28 -146 Z" fill="#c0c8d8"/>
<rect x="-5" y="-80" width="10" height="8" rx="2" fill="url(#e2Gold)"/>
<rect x="-6" y="-40" width="12" height="10" rx="3" fill="url(#e2Gold)"/>`;
}

/* ── POTHI / PALM LEAF BOOK ──────────────────────────── */
function mkPothiProp() {
  return `<rect x="-32" y="-10" width="64" height="20" rx="10" fill="#d4b870" stroke="#8a6020" stroke-width="1.5"/>
<rect x="-28" y="-6" width="56" height="12" rx="6" fill="#e8d090"/>
<rect x="-34" y="-7" width="8" height="14" rx="3" fill="#8a6020"/>
<rect x="26" y="-7" width="8" height="14" rx="3" fill="#8a6020"/>`;
}

/* ── CHAKRA (spinning disc) ──────────────────────────── */
function mkChakra(cx = 0, cy = 0, r = 28) {
  let spokes = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    spokes += `<line x1="${cx}" y1="${cy}" x2="${r1(cx + Math.cos(a) * r * 0.85)}" y2="${r1(cy + Math.sin(a) * r * 0.85)}" stroke="#c8a030" stroke-width="2"/>`;
  }
  return A(`spin:1.8:${cx}:${cy}`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#e2GoldH)" stroke-width="4"/>
<circle cx="${cx}" cy="${cy}" r="${r1(r * 0.55)}" fill="none" stroke="#c8a030" stroke-width="2"/>
${spokes}
<circle cx="${cx}" cy="${cy}" r="${r1(r * 0.2)}" fill="url(#e2Gold)"/>`
  );
}

/* ── RIM GLOW (behind a character, archetype-specific) ── */
function mkRimGlow(archetype, s = 1) {
  const glows = {
    warrior: 'e2GlowMoon',
    deity:   'e2GlowGold',
    demon:   'e2GlowEmber',
    sage:    'e2GlowSilver',
    goddess: 'e2GlowRose',
    king:    'e2GlowEmber',
  };
  const id = glows[archetype] || 'e2GlowMoon';
  const r = r1(190 * s);
  return A('pulse:2.4',
    `<ellipse cx="0" cy="${r1(-140 * s)}" rx="${r}" ry="${r1(r * 1.1)}" fill="url(#${id})" opacity=".75"/>`);
}

/* ══════════════════════════════════════════════════════
   FULL CHARACTER BUILDERS
   Each returns an SVG string. Origin at feet (0,0).
   Scale with: <g transform="translate(x,y) scale(s)">...</g>
   ══════════════════════════════════════════════════════ */

/* ── WARRIOR (Lakshman / Arjuna / hero type) ─────────── */
function drawWarrior(opts = {}) {
  const skin = opts.skin || '#7a8898';   // cool grey-blue
  const kiltCol = opts.kilt || '#2a2e38';
  const expr = opts.expr || 'calm';
  const weapon = opts.weapon || 'bow';
  const id = opts.id || 'w0';
  const dm = r1; // alias

  return `<g id="${id}">
${mkRimGlow('warrior', 1)}
<!-- LEGS -->
<g transform="translate(-19 -172)">${mkLeg(true, skin, kiltCol)}</g>
<g transform="translate(19 -172)">${mkLeg(false, skin, kiltCol)}</g>
<!-- LOWER BODY / DHOTI -->
<g transform="translate(0 -180)">${mkDhoti(44, kiltCol, { h: 155 })}</g>
<!-- BELT -->
<rect x="-46" y="-192" width="92" height="14" rx="5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.2"/>
<circle cx="0" cy="-185" r="6.5" fill="#e04030" stroke="#f0d060" stroke-width="1.2"/>
<!-- TORSO -->
<path d="M-38 -190 C-44 -230 -44 -268 -36 -300 Q-20 -314 0 -316 Q20 -314 36 -300 C44 -268 44 -230 38 -190 Z" fill="${skin}"/>
<path d="M-38 -190 C-44 -230 -44 -268 -36 -300 Q-20 -314 0 -316 Q20 -314 36 -300 C44 -268 44 -230 38 -190 Z" fill="url(#e2BodyShade)"/>
<!-- chest muscle lines -->
<path d="M-30 -240 Q-14 -228 -2 -236 M2 -236 Q14 -228 30 -240" stroke="#000" stroke-opacity=".14" stroke-width="2" fill="none"/>
<path d="M-24 -210 Q0 -200 24 -210 M-22 -226 Q0 -218 22 -226" stroke="#000" stroke-opacity=".1" stroke-width="1.5" fill="none"/>
<!-- navel -->
<ellipse cx="0" cy="-196" rx="2.4" ry="3" fill="#000" opacity=".18"/>
${mkSash(skin)}
${mkNecklace('gold')}
<!-- ARMS -->
<g transform="translate(-50 -300) rotate(-18 0 0)">${mkArm(true, skin)}</g>
<g transform="translate(50 -300) rotate(${weapon === 'bow' ? '12' : '8'} 0 0)">${mkArm(false, skin)}</g>
<!-- WEAPON -->
${weapon === 'bow' ? `<g transform="translate(-72 -310) rotate(-6)">${mkBow()}</g>` : ''}
${weapon === 'mace' ? `<g transform="translate(60 -300) rotate(14)">${mkMace()}</g>` : ''}
<!-- HAIR (long, dark — narrow strips directly behind head, NOT over arms) -->
<path d="M-16 -328 C-17 -312 -17 -290 -16 -268 L-10 -268 C-10 -290 -10 -312 -9 -328 Z" fill="#18140e"/>
<path d="M16 -328 C17 -312 17 -290 16 -268 L10 -268 C10 -290 10 -312 9 -328 Z" fill="#18140e"/>
<!-- HEAD -->
<g transform="translate(0 -356)">
  <g transform="translate(0 ${expr === 'calm' ? '0' : expr === 'angry' ? '-4' : '0'})">${mkFace(skin, { expr, tilak: true })}</g>
</g>
<!-- CROWN -->
<g transform="translate(0 -378)">${mkCrown('mukut', skin)}</g>
</g>`;
}

/* ── SITTING SAGE (Valmiki / Kashyap type) ───────────── */
function drawSage(opts = {}) {
  const skin = opts.skin || '#8a8880';
  const clothCol = opts.cloth || '#c8c0a8';
  const expr = opts.expr || 'calm';
  const id = opts.id || 's0';
  const withPothi = opts.pothi !== false;
  const withPen = opts.pen !== false;

  return `<g id="${id}">
${mkRimGlow('sage', 0.9)}
<!-- CROSSED LEGS (sitting pose) -->
<path d="M-70 -60 C-80 -30 -72 0 -60 10 L60 10 C72 0 80 -30 70 -60 Q40 -50 0 -48 Q-40 -50 -70 -60 Z" fill="${clothCol}"/>
<path d="M-60 10 Q0 20 60 10 Q50 30 0 32 Q-50 30 -60 10 Z" fill="${clothCol}" opacity=".8"/>
<!-- gold hem on cloth -->
<path d="M-70 -60 Q0 -46 70 -60" stroke="url(#e2GoldH)" stroke-width="2.5" fill="none"/>
<path d="M-60 10 Q0 22 60 10" stroke="url(#e2GoldH)" stroke-width="2" fill="none"/>
<!-- feet showing -->
<ellipse cx="-46" cy="12" rx="18" ry="8" fill="${skin}"/>
<ellipse cx="46" cy="12" rx="18" ry="8" fill="${skin}"/>
<!-- TORSO -->
<path d="M-34 -68 C-40 -108 -38 -148 -30 -180 Q-16 -194 0 -196 Q16 -194 30 -180 C38 -148 40 -108 34 -68 Z" fill="${skin}"/>
<path d="M-34 -68 C-40 -108 -38 -148 -30 -180 Q-16 -194 0 -196 Q16 -194 30 -180 C38 -148 40 -108 34 -68 Z" fill="url(#e2BodyShade)"/>
<!-- diagonal cloth across chest -->
<path d="M-34 -180 L-20 -186 L32 -74 L18 -68 Z" fill="${clothCol}" opacity=".9"/>
<path d="M-34 -180 L18 -68" stroke="url(#e2GoldH)" stroke-width="1.6" fill="none"/>
${mkNecklace('mala')}
<!-- LEFT ARM (holding pothi) -->
<g transform="translate(-50 -180) rotate(55 0 0)">${mkArm(true, skin, { pad: false })}</g>
${withPothi ? `<g transform="translate(-88 -120) rotate(-10)">${mkPothiProp()}</g>` : ''}
<!-- RIGHT ARM (holding pen/stylus) -->
<g transform="translate(50 -180) rotate(-40 0 0)">${mkArm(false, skin, { pad: false })}</g>
${withPen ? `<line x1="80" y1="-118" x2="66" y2="-154" stroke="#8a6020" stroke-width="4" stroke-linecap="round"/>
<circle cx="66" cy="-157" r="3" fill="url(#e2Gold)"/>` : ''}
<!-- HEAD -->
<g transform="translate(0 -226)">
  ${mkFace(skin, { expr, beard: 'long', tilak: true })}
</g>
<!-- HAIR TOPKNOT (jata) -->
<g transform="translate(0 -248)">${mkCrown('jata', skin)}</g>
<!-- gold headband -->
<path d="M-20 -258 Q0 -264 20 -258" stroke="url(#e2GoldH)" stroke-width="3" fill="none"/>
</g>`;
}

/* ── 4-ARMED DEITY (Vishnu / divine type) ────────────── */
function drawDeity4(opts = {}) {
  const skin = opts.skin || '#6a7898';  // blue-grey divine skin
  const kiltCol = opts.kilt || '#384028';
  const expr = opts.expr || 'serene';
  const id = opts.id || 'd0';

  return `<g id="${id}">
${mkRimGlow('deity', 1.1)}
<!-- halo behind head -->
${bgCircles(0, -330, [70, 90, 110], '#f0d070', 0.22, 0)}
${bgSunrays(0, -330, 90, 16, '#f0d060', 0.12)}
<!-- LEGS -->
<g transform="translate(-19 -172)">${mkLeg(true, skin, kiltCol)}</g>
<g transform="translate(19 -172)">${mkLeg(false, skin, kiltCol)}</g>
<!-- LOWER BODY -->
<g transform="translate(0 -180)">${mkDhoti(44, kiltCol)}</g>
<rect x="-46" y="-192" width="92" height="14" rx="5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.2"/>
<circle cx="0" cy="-185" r="6.5" fill="#f0eed0" stroke="#f0d060" stroke-width="1.2"/>
<!-- TORSO -->
<path d="M-38 -190 C-44 -230 -44 -268 -36 -300 Q-20 -314 0 -316 Q20 -314 36 -300 C44 -268 44 -230 38 -190 Z" fill="${skin}"/>
<path d="M-38 -190 C-44 -230 -44 -268 -36 -300 Q-20 -314 0 -316 Q20 -314 36 -300 C44 -268 44 -230 38 -190 Z" fill="url(#e2BodyShade)"/>
${mkSash(skin, 'url(#e2Gold)')}
${mkNecklace('gold')}
<!-- FRONT 2 ARMS (lower — normal position) -->
<g transform="translate(-50 -300) rotate(-10 0 0)">${mkArm(true, skin)}</g>
<g transform="translate(50 -300) rotate(10 0 0)">${mkArm(false, skin)}</g>
<!-- BACK 2 ARMS (upper — raised up, holding weapons) -->
<g transform="translate(-62 -320) rotate(-55 0 0)" opacity=".78">${mkArm(true, skin)}</g>
<g transform="translate(62 -320) rotate(55 0 0)" opacity=".78">${mkArm(false, skin)}</g>
<!-- weapons in raised hands -->
<g transform="translate(-96 -406) rotate(-10)">${mkChakra(-28, 0, 24)}</g>
<g transform="translate(96 -408) rotate(8)">
<ellipse cx="28" cy="0" rx="22" ry="22" fill="none" stroke="url(#e2GoldH)" stroke-width="2.5" opacity=".7"/>
<circle cx="28" cy="0" r="6" fill="url(#e2Gold)"/>
</g>
<!-- HEAD -->
<g transform="translate(0 -356)">${mkFace(skin, { expr, tilak: true, eyeCol: '#20180c' })}</g>
<!-- CROWN -->
<g transform="translate(0 -382)">${mkCrown('kirita', skin)}</g>
</g>`;
}

/* ── DEMON WARRIOR ───────────────────────────────────── */
function drawDemon(opts = {}) {
  const skin = opts.skin || '#5c6880';    // dark blue-grey
  const kiltCol = opts.kilt || '#401818';
  const expr = opts.expr || 'fierce';
  const id = opts.id || 'dm0';

  return `<g id="${id}">
${mkRimGlow('demon', 1.1)}
<!-- LEGS — broad, powerful -->
<g transform="translate(-24 -172) scale(1.1 1)">${mkLeg(true, skin, kiltCol)}</g>
<g transform="translate(24 -172) scale(1.1 1)">${mkLeg(false, skin, kiltCol)}</g>
<!-- LOWER BODY -->
<g transform="translate(0 -185)">${mkDhoti(52, kiltCol, { h: 158 })}</g>
<rect x="-54" y="-198" width="108" height="16" rx="5" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.4"/>
<!-- gold X-strap across chest -->
<path d="M-48 -210 L-30 -214 L44 -310 L28 -314 Z" fill="url(#e2Gold)" opacity=".9"/>
<path d="M48 -210 L30 -214 L-44 -310 L-28 -314 Z" fill="url(#e2Gold)" opacity=".9"/>
<circle cx="0" cy="-262" r="9" fill="#e04030" stroke="#f0d060" stroke-width="1.5"/>
<!-- TORSO (broader build) -->
<path d="M-46 -196 C-54 -236 -54 -276 -44 -308 Q-24 -324 0 -326 Q24 -324 44 -308 C54 -276 54 -236 46 -196 Z" fill="${skin}"/>
<path d="M-46 -196 C-54 -236 -54 -276 -44 -308 Q-24 -324 0 -326 Q24 -324 44 -308 C54 -276 54 -236 46 -196 Z" fill="url(#e2BodyShade)"/>
<!-- muscle definition — deeper shadows on a demon -->
<path d="M-36 -248 Q-18 -234 -2 -244 M2 -244 Q18 -234 36 -248" stroke="#000" stroke-opacity=".2" stroke-width="2.4" fill="none"/>
<path d="M-30 -220 Q0 -208 30 -220 M-28 -236 Q0 -226 28 -236" stroke="#000" stroke-opacity=".16" stroke-width="2" fill="none"/>
<!-- shoulder armour pads -->
<ellipse cx="-58" cy="-308" rx="20" ry="16" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.5"/>
<ellipse cx="58" cy="-308" rx="20" ry="16" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.5"/>
<!-- ARMS -->
<g transform="translate(-60 -306) rotate(-22 0 0) scale(1.08 1)">${mkArm(true, skin)}</g>
<g transform="translate(60 -306) rotate(16 0 0) scale(1.08 1)">${mkArm(false, skin)}</g>
<!-- MACE (raised in right arm) -->
<g transform="translate(74 -312) rotate(22)">${mkMace()}</g>
<!-- HEAD -->
<g transform="translate(0 -366)">${mkFace(skin, { expr, tilak: false, eyeCol: '#c03010', beard: 'short' })}</g>
<!-- DEMON CROWN -->
<g transform="translate(0 -388)">${mkCrown('demon', skin)}</g>
</g>`;
}

/* ── GODDESS (Durga / Devi type, 4-armed) ────────────── */
function drawGoddess(opts = {}) {
  const skin = opts.skin || '#c09070';   // warm golden-brown
  const sareeCol = opts.saree || '#8a2020';
  const expr = opts.expr || 'serene';
  const id = opts.id || 'g0';

  return `<g id="${id}">
${mkRimGlow('goddess', 1.1)}
<!-- halo -->
${bgCircles(0, -330, [80, 100, 125], '#d49050', 0.25, 0)}
<!-- LEGS / SAREE BASE -->
<path d="M-54 -192 C-62 -130 -66 -60 -68 0 Q0 14 68 0 C66 -60 62 -130 54 -192 Z" fill="${sareeCol}"/>
<path d="M-54 -192 C-62 -130 -66 -60 -68 0 Q0 14 68 0 C66 -60 62 -130 54 -192 Z" fill="url(#e2BodyShade)" opacity=".6"/>
<!-- saree drape lines -->
<path d="M-20 -190 C-26 -120 -30 -60 -32 2 M4 -190 C2 -118 2 -58 4 2 M28 -190 C34 -118 36 -58 34 2" stroke="${skin}" stroke-opacity=".3" stroke-width="1.5" fill="none"/>
<!-- gold hem -->
<path d="M-68 -2 Q0 12 68 -2" stroke="url(#e2GoldH)" stroke-width="4" fill="none"/>
<!-- gold waistband -->
<rect x="-56" y="-202" width="112" height="16" rx="6" fill="url(#e2Gold)" stroke="#6a4010" stroke-width="1.4"/>
<!-- TORSO -->
<path d="M-36 -200 C-42 -238 -40 -270 -32 -300 Q-18 -312 0 -314 Q18 -312 32 -300 C40 -270 42 -238 36 -200 Z" fill="${skin}"/>
<path d="M-36 -200 C-42 -238 -40 -270 -32 -300 Q-18 -312 0 -314 Q18 -312 32 -300 C40 -270 42 -238 36 -200 Z" fill="url(#e2BodyShade)"/>
<!-- pallu across chest -->
<path d="M-36 -300 L-22 -304 L34 -202 L20 -198 Z" fill="${sareeCol}" opacity=".85"/>
<path d="M-36 -300 L20 -198" stroke="url(#e2GoldH)" stroke-width="1.8" fill="none"/>
${mkNecklace('gold')}
<!-- FRONT ARMS (lower) -->
<g transform="translate(-48 -296) rotate(-8 0 0)">${mkArm(true, skin)}</g>
<g transform="translate(48 -296) rotate(8 0 0)">${mkArm(false, skin)}</g>
<!-- UPPER BACK ARMS (raised, holding divine weapons) -->
<g transform="translate(-66 -318) rotate(-62 0 0)" opacity=".82">${mkArm(true, skin)}</g>
<g transform="translate(66 -318) rotate(62 0 0)" opacity=".82">${mkArm(false, skin)}</g>
<!-- trishul in upper left hand -->
<g transform="translate(-106 -422) rotate(-8)">${mkTrishul()}</g>
<!-- lotus / chakra in upper right -->
<g transform="translate(96 -430) rotate(10)">${mkChakra(28, 0, 22)}</g>
<!-- HEAD -->
<g transform="translate(0 -350)">${mkFace(skin, { expr, tilak: true, eyeCol: '#28180a' })}</g>
<!-- CROWN -->
<g transform="translate(0 -374)">${mkCrown('kirita', skin)}</g>
</g>`;
}

/* ── CHARACTER REGISTRY ──────────────────────────────── */
const CH_WARRIOR = { draw: drawWarrior, archetype: 'warrior', defaultOpts: {} };
const CH_WARRIOR_DARK = { draw: drawWarrior, archetype: 'warrior', defaultOpts: { skin: '#5a6070', kilt: '#202430' } };
const CH_SAGE    = { draw: drawSage,    archetype: 'sage',    defaultOpts: {} };
const CH_DEITY4  = { draw: drawDeity4,  archetype: 'deity',   defaultOpts: {} };
const CH_DEMON   = { draw: drawDemon,   archetype: 'demon',   defaultOpts: {} };
const CH_GODDESS = { draw: drawGoddess, archetype: 'goddess', defaultOpts: {} };

/* Convenience: CH_ARUNASURA, CH_BHRAMARI, CH_BRAHMA used in story.js */
const CH_ARUNASURA = { draw: drawDemon, archetype: 'demon',
  defaultOpts: { skin: '#4a5870', kilt: '#501818', id: 'arunasura' } };

const CH_BHRAMARI = { draw: drawGoddess, archetype: 'goddess',
  defaultOpts: { skin: '#b08060', saree: '#781818', id: 'bhramari' } };

const CH_BRAHMA_SIT = { draw: drawSage, archetype: 'deity',
  defaultOpts: { skin: '#c09050', cloth: '#c03020', id: 'brahma' } };

const CH_DEVA = { draw: drawWarrior, archetype: 'warrior',
  defaultOpts: { skin: '#8898a8', kilt: '#283048', id: 'deva' } };

/* render: takes a cast entry and returns positioned SVG */
function renderChar(entry) {
  const { c, x, y, s = 1, expr, opts = {} } = entry;
  const drawFn = c.draw;
  const merged = Object.assign({}, c.defaultOpts, opts, expr ? { expr } : {});
  const svg = drawFn(merged);
  return `<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
}
