/* =====================================================================
   ENGINE 2 — DEFS.js
   All SVG gradients, filters and shared definitions.
   Design space: 540 × 960 (9:16 portrait, same as engine v1).

   Colour philosophy:
   - Sky tones are muted, atmospheric, never saturated.
   - Gold is the ONLY warm accent (#c8973a – #f0c060 range).
   - Character archetypes have a rim-glow colour:
       divine / god  → warm gold   #f0c060
       demon / asura → ember red   #c84020
       sage / rishi  → cool silver #c0c8d0
       human hero    → moonwhite   #d8dce0
       goddess       → rose gold   #d4a070
   ===================================================================== */

const E2_DEFS = `<defs>

  <!-- ── SKY GRADIENTS ─────────────────────────────────── -->
  <!-- deep night: near-black to charcoal -->
  <linearGradient id="e2SkyNight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#0a0c10"/>
    <stop offset=".5"  stop-color="#141820"/>
    <stop offset=".85" stop-color="#1e2228"/>
    <stop offset="1"   stop-color="#262830"/>
  </linearGradient>

  <!-- moonlit forest night: dark teal-grey -->
  <linearGradient id="e2SkyForest" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#08100e"/>
    <stop offset=".45" stop-color="#101c18"/>
    <stop offset=".78" stop-color="#1a2420"/>
    <stop offset="1"   stop-color="#222a26"/>
  </linearGradient>

  <!-- divine dusk: warm gold horizon, deep violet top -->
  <linearGradient id="e2SkyDivine" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#100818"/>
    <stop offset=".35" stop-color="#1e1428"/>
    <stop offset=".65" stop-color="#2e2030"/>
    <stop offset=".85" stop-color="#3a2820"/>
    <stop offset="1"   stop-color="#4a3018"/>
  </linearGradient>

  <!-- battle/demon: dark ember red -->
  <linearGradient id="e2SkyBattle" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#0c0608"/>
    <stop offset=".4"  stop-color="#180a0a"/>
    <stop offset=".75" stop-color="#281010"/>
    <stop offset="1"   stop-color="#301408"/>
  </linearGradient>

  <!-- interior / chamber: deep warm brown -->
  <linearGradient id="e2SkyInterior" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#100c08"/>
    <stop offset=".5"  stop-color="#1c1610"/>
    <stop offset="1"   stop-color="#281e14"/>
  </linearGradient>

  <!-- dawn: pearl grey to warm horizon -->
  <linearGradient id="e2SkyDawn" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#141618"/>
    <stop offset=".4"  stop-color="#202428"/>
    <stop offset=".75" stop-color="#2e2e2e"/>
    <stop offset="1"   stop-color="#383228"/>
  </linearGradient>

  <!-- ── GROUND / FOG ──────────────────────────────────── -->
  <linearGradient id="e2Ground" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"  stop-color="#1a1c1e"/>
    <stop offset="1"  stop-color="#0c0c0e"/>
  </linearGradient>

  <linearGradient id="e2GroundWarm" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"  stop-color="#1e1810"/>
    <stop offset="1"  stop-color="#0e0c08"/>
  </linearGradient>

  <!-- rising fog at ground level -->
  <linearGradient id="e2Fog" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#c8ccd0" stop-opacity="0"/>
    <stop offset=".5"  stop-color="#c8ccd0" stop-opacity=".12"/>
    <stop offset="1"   stop-color="#c8ccd0" stop-opacity="0"/>
  </linearGradient>

  <linearGradient id="e2FogWarm" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#d0c0a0" stop-opacity="0"/>
    <stop offset=".5"  stop-color="#d0c0a0" stop-opacity=".15"/>
    <stop offset="1"   stop-color="#d0c0a0" stop-opacity="0"/>
  </linearGradient>

  <!-- ── GOLD (weapons, jewellery, crowns) ─────────────── -->
  <linearGradient id="e2Gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"  stop-color="#f0d070"/>
    <stop offset=".5" stop-color="#c8973a"/>
    <stop offset="1"  stop-color="#a07028"/>
  </linearGradient>

  <linearGradient id="e2GoldH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0"  stop-color="#f0d070"/>
    <stop offset=".5" stop-color="#c8973a"/>
    <stop offset="1"  stop-color="#a07028"/>
  </linearGradient>

  <!-- ── GLOW RADIALS ──────────────────────────────────── -->
  <!-- divine / god rim glow -->
  <radialGradient id="e2GlowGold">
    <stop offset="0"   stop-color="#f0c060" stop-opacity=".9"/>
    <stop offset=".35" stop-color="#c89030" stop-opacity=".35"/>
    <stop offset="1"   stop-color="#c89030" stop-opacity="0"/>
  </radialGradient>

  <!-- demon / asura rim glow -->
  <radialGradient id="e2GlowEmber">
    <stop offset="0"   stop-color="#e05020" stop-opacity=".85"/>
    <stop offset=".4"  stop-color="#a03010" stop-opacity=".3"/>
    <stop offset="1"   stop-color="#a03010" stop-opacity="0"/>
  </radialGradient>

  <!-- sage / rishi rim glow -->
  <radialGradient id="e2GlowSilver">
    <stop offset="0"   stop-color="#d0d8e0" stop-opacity=".8"/>
    <stop offset=".4"  stop-color="#9098a8" stop-opacity=".3"/>
    <stop offset="1"   stop-color="#9098a8" stop-opacity="0"/>
  </radialGradient>

  <!-- human hero / warrior rim glow -->
  <radialGradient id="e2GlowMoon">
    <stop offset="0"   stop-color="#e0e8f0" stop-opacity=".75"/>
    <stop offset=".4"  stop-color="#a0b0c0" stop-opacity=".28"/>
    <stop offset="1"   stop-color="#a0b0c0" stop-opacity="0"/>
  </radialGradient>

  <!-- goddess rim glow -->
  <radialGradient id="e2GlowRose">
    <stop offset="0"   stop-color="#e0a870" stop-opacity=".85"/>
    <stop offset=".4"  stop-color="#b07840" stop-opacity=".3"/>
    <stop offset="1"   stop-color="#b07840" stop-opacity="0"/>
  </radialGradient>

  <!-- moon halo -->
  <radialGradient id="e2MoonHalo">
    <stop offset="0"   stop-color="#f0eed8" stop-opacity=".9"/>
    <stop offset=".3"  stop-color="#d8d4b8" stop-opacity=".4"/>
    <stop offset=".7"  stop-color="#c0bca0" stop-opacity=".1"/>
    <stop offset="1"   stop-color="#c0bca0" stop-opacity="0"/>
  </radialGradient>

  <!-- doorway warm light -->
  <radialGradient id="e2DoorLight">
    <stop offset="0"   stop-color="#e8c880" stop-opacity=".95"/>
    <stop offset=".45" stop-color="#c09040" stop-opacity=".5"/>
    <stop offset="1"   stop-color="#c09040" stop-opacity="0"/>
  </radialGradient>

  <!-- ── VIGNETTE ───────────────────────────────────────── -->
  <radialGradient id="e2Vignette" cx="50%" cy="46%" r="68%">
    <stop offset=".45" stop-color="#000" stop-opacity="0"/>
    <stop offset="1"   stop-color="#000" stop-opacity=".72"/>
  </radialGradient>

  <!-- ── FILM GRAIN OVERLAY ────────────────────────────── -->
  <filter id="e2Grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="4" seed="8"/>
    <feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .52  0 0 0 0 .48  0 0 0 .28 -.18"/>
  </filter>

  <!-- ── BACKGROUND BLUR FILTERS (depth layers) ─────── -->
  <filter id="e2Blur2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="e2Blur4"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="e2Blur8"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="e2Blur14"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="e2Blur22"><feGaussianBlur stdDeviation="22"/></filter>

  <!-- ── RIM LIGHT FILTER (soft glow on character edge) ── -->
  <filter id="e2Rim" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="6" result="blur"/>
    <feComposite in="SourceGraphic" in2="blur" operator="over"/>
  </filter>

  <!-- ── DROP SHADOW (props, objects) ─────────────────── -->
  <filter id="e2Shadow" x="-20%" y="-20%" width="140%" height="140%">
    <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity=".45"/>
  </filter>

  <!-- inner glow on gems / tilak -->
  <filter id="e2InnerGlow" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur stdDeviation="2.5" result="blur"/>
    <feComposite in="SourceGraphic" in2="blur" operator="over"/>
  </filter>

  <!-- ── PAPER / PARCHMENT TEXTURE ────────────────────── -->
  <filter id="e2Paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/>
    <feColorMatrix type="matrix" values="0 0 0 0 .6  0 0 0 0 .52  0 0 0 0 .4  0 0 0 .4 -.1"/>
  </filter>

  <!-- ── LIMB SHADING (3D roundness on character limbs) ── -->
  <!-- left arm/leg: dark on left, light on right -->
  <linearGradient id="e2LimbL" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0"    stop-color="#000" stop-opacity=".28"/>
    <stop offset=".42"  stop-color="#000" stop-opacity="0"/>
    <stop offset="1"    stop-color="#fff" stop-opacity=".10"/>
  </linearGradient>
  <!-- right arm/leg: reverse -->
  <linearGradient id="e2LimbR" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0"    stop-color="#fff" stop-opacity=".10"/>
    <stop offset=".58"  stop-color="#000" stop-opacity="0"/>
    <stop offset="1"    stop-color="#000" stop-opacity=".28"/>
  </linearGradient>
  <!-- vertical body shading -->
  <linearGradient id="e2BodyShade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0"   stop-color="#fff" stop-opacity=".06"/>
    <stop offset=".5"  stop-color="#000" stop-opacity="0"/>
    <stop offset="1"   stop-color="#000" stop-opacity=".20"/>
  </linearGradient>

</defs>`;

/* quick round-to-1dp helper used throughout the engine */
const r1 = n => Math.round(n * 10) / 10;

/* animated wrapper — same spec as engine v1 so story.js helpers still work */
const A = (spec, inner) => `<g data-a="${spec}">${inner}</g>`;

/* linear interpolation */
const lerp = (a, b, t) => a + (b - a) * t;
