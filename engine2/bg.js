/* =====================================================================
   ENGINE 2 — BG.js
   Background scene builders. All return SVG strings.
   Design space: 540 × 960.

   Every scene has 4 depth layers, each with its own blur:
     sky   – gradient fill, moon/sun, distant haze       (blur 22)
     far   – mountains, distant trees, faint spires       (blur 14)
     mid   – closer trees, hills, architecture             (blur 6)
     art   – ground, props, near elements                  (blur 0)
   ===================================================================== */

/* ── UTILITY ─────────────────────────────────────────── */
const bg_rnd = (() => { let s = 42; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
function bgReset() { /* call before each scene build if you need determinism */ }

/* ── MOON ─────────────────────────────────────────────── */
function bgMoon(x, y, r, opts = {}) {
  const halo = opts.halo !== false;
  const phase = opts.phase || 'full'; // 'full' | 'crescent' | 'waning'
  let mask = '';
  if (phase === 'crescent') {
    mask = `<circle cx="${r1(x + r * 0.38)}" cy="${r1(y - r * 0.1)}" r="${r1(r * 0.88)}" fill="#000"/>`;
  } else if (phase === 'waning') {
    mask = `<circle cx="${r1(x + r * 0.5)}" cy="${r1(y)}" r="${r1(r * 0.84)}" fill="#000"/>`;
  }
  const id = `m${Math.round(x)}${Math.round(y)}`;
  return `${halo ? `<circle cx="${x}" cy="${y}" r="${r1(r * 3.4)}" fill="url(#e2MoonHalo)"/>` : ''}
<circle cx="${x}" cy="${y}" r="${r1(r * 1.6)}" fill="#d8d4b8" opacity=".18"/>
<defs><mask id="${id}"><rect width="540" height="960" fill="#fff"/>${mask}</mask></defs>
<circle cx="${x}" cy="${y}" r="${r}" fill="#f0eed8" mask="url(#${id})"/>
<circle cx="${r1(x + r * 0.28)}" cy="${r1(y - r * 0.22)}" r="${r1(r * 0.14)}" fill="#d8d4b4" opacity=".6"/>
<circle cx="${r1(x - r * 0.18)}" cy="${r1(y + r * 0.3)}" r="${r1(r * 0.09)}" fill="#d8d4b4" opacity=".5"/>`;
}

/* ── STARS ────────────────────────────────────────────── */
function bgStars(n, maxY, opts = {}) {
  const seed = opts.seed || 7;
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r1(rnd() * 540);
    const y = r1(rnd() * maxY);
    const big = rnd() < 0.08;
    const op = r1(0.3 + rnd() * 0.55);
    out += A(`flick:${r1(1.4 + rnd() * 2.2)}`,
      `<circle cx="${x}" cy="${y}" r="${big ? 1.6 : 0.9}" fill="#e8e4d0" opacity="${op}"/>`);
  }
  return out;
}

/* ── ATMOSPHERIC MIST (ground-level fog band) ─────────── */
function bgMist(y, opacity = 0.14, spread = 90) {
  return `<ellipse cx="270" cy="${y}" rx="310" ry="${spread}" fill="url(#e2Fog)" opacity="${opacity}"/>
<ellipse cx="180" cy="${r1(y + 20)}" rx="240" ry="${r1(spread * 0.7)}" fill="url(#e2Fog)" opacity="${r1(opacity * 0.6)}"/>
<ellipse cx="390" cy="${r1(y + 14)}" rx="200" ry="${r1(spread * 0.65)}" fill="url(#e2Fog)" opacity="${r1(opacity * 0.55)}"/>`;
}

/* ── MOUNTAIN RIDGE (far silhouette) ─────────────────── */
function bgMountains(y, col, seed = 11) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let d = `M-20 ${y + 10}`;
  for (let x = -20; x <= 580; x += 18) {
    const h = 30 + rnd() * 70 + Math.sin(x * 0.025 + seed) * 40;
    d += ` L${r1(x + 9)} ${r1(y - h)} L${r1(x + 18)} ${r1(y - rnd() * 8)}`;
  }
  d += ` L560 ${y + 10} Z`;
  return `<path d="${d}" fill="${col}"/>`;
}

/* ── FOREST SILHOUETTE ────────────────────────────────── */
function bgForest(y, col, density = 9, seed = 23, opts = {}) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const minH = opts.minH || 160, maxH = opts.maxH || 320;
  const spread = 580 / density;
  let out = `<path d="M-20 ${y} L560 ${y} L560 970 L-20 970Z" fill="${col}"/>`;
  for (let i = 0; i < density; i++) {
    const x = r1(-20 + i * spread + rnd() * spread * 0.6);
    const h = r1(minH + rnd() * (maxH - minH));
    const w = r1(50 + rnd() * 60);
    // trunk
    out += `<rect x="${r1(x - 5)}" y="${r1(y - h * 0.55)}" width="10" height="${r1(h * 0.55)}" fill="${col}"/>`;
    // layered canopy — 3 overlapping circles for organic shape
    out += `<ellipse cx="${x}" cy="${r1(y - h * 0.72)}" rx="${r1(w * 1.1)}" ry="${r1(h * 0.42)}" fill="${col}"/>`;
    out += `<ellipse cx="${r1(x - w * 0.38)}" cy="${r1(y - h * 0.58)}" rx="${r1(w * 0.72)}" ry="${r1(h * 0.3)}" fill="${col}"/>`;
    out += `<ellipse cx="${r1(x + w * 0.35)}" cy="${r1(y - h * 0.56)}" rx="${r1(w * 0.68)}" ry="${r1(h * 0.28)}" fill="${col}"/>`;
  }
  return out;
}

/* ── SINGLE LARGE TREE (blurred mid background) ──────── */
function bgTree(x, y, h, col, opts = {}) {
  const w = opts.w || h * 0.42;
  const trunk = opts.trunk || col;
  return `<rect x="${r1(x - 7)}" y="${r1(y - h)}" width="14" height="${r1(h)}" fill="${trunk}"/>
<ellipse cx="${x}" cy="${r1(y - h * 1.05)}" rx="${r1(w)}" ry="${r1(h * 0.52)}" fill="${col}"/>
<ellipse cx="${r1(x - w * 0.44)}" cy="${r1(y - h * 0.82)}" rx="${r1(w * 0.62)}" ry="${r1(h * 0.36)}" fill="${col}"/>
<ellipse cx="${r1(x + w * 0.42)}" cy="${r1(y - h * 0.80)}" rx="${r1(w * 0.60)}" ry="${r1(h * 0.34)}" fill="${col}"/>`;
}

/* ── GROUND PLANE ─────────────────────────────────────── */
function bgGround(y, fill, opts = {}) {
  const line = opts.line || false;
  const curve = opts.curve !== false;
  const path = curve
    ? `M-20 ${y} Q270 ${r1(y - 22)} 560 ${r1(y - 6)} L560 970 L-20 970 Z`
    : `M-20 ${y} L560 ${y} L560 970 L-20 970 Z`;
  return `<path d="${path}" fill="${fill||'url(#e2Ground)'}"/>`
    + (line ? `<path d="M-20 ${y} Q270 ${r1(y - 22)} 560 ${r1(y - 6)}" stroke="${line}" stroke-width="1.5" fill="none" opacity=".5"/>` : '');
}

/* ── GRASS TUFTS (foreground detail) ─────────────────── */
function bgTufts(y, col, n = 24, seed = 55) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r1(rnd() * 540);
    const yy = r1(y + rnd() * 50);
    const h = r1(8 + rnd() * 14);
    out += `<line x1="${x}" y1="${yy}" x2="${r1(x - 3)}" y2="${r1(yy - h)}" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`;
    out += `<line x1="${x}" y1="${yy}" x2="${r1(x)}" y2="${r1(yy - h * 1.25)}" stroke="${col}" stroke-width="1.2" stroke-linecap="round"/>`;
    out += `<line x1="${x}" y1="${yy}" x2="${r1(x + 3)}" y2="${r1(yy - h)}" stroke="${col}" stroke-width="1.4" stroke-linecap="round"/>`;
  }
  return out;
}

/* ── FIREFLIES / MOTES ───────────────────────────────── */
function bgMotes(n, x1, x2, y1, y2, col, seed = 77) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r1(x1 + rnd() * (x2 - x1));
    const y = r1(y1 + rnd() * (y2 - y1));
    const r = r1(1.4 + rnd() * 1.4);
    const spd = r1(1.2 + rnd() * 1.8);
    const dx = r1((rnd() - 0.5) * 24);
    const dy = r1(-18 - rnd() * 20);
    out += A(`fadein:${r1(rnd() * 3)}:.8`, A(`drift:${dx}:${dy}:${r1(3 + rnd() * 3)}`,
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${col||'#d8e0c0'}" opacity="${r1(0.5 + rnd() * 0.4)}"/>` +
      A(`pulse:${spd}`, `<circle cx="${x}" cy="${y}" r="${r1(r * 2.8)}" fill="${col||'#d8e0c0'}" opacity=".12"/>`)
    ));
  }
  return out;
}

/* ── GEOMETRIC OVERLAY CIRCLES (mandala/cosmic feel) ─── */
function bgCircles(cx, cy, radii, col = '#c8ccd0', opacity = 0.18, at = 0) {
  return radii.map((r, i) =>
    A(`fadein:${r1(at + i * 0.3)}:.7`,
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="1" opacity="${r1(opacity * (1 - i * 0.15))}"/>`)
  ).join('');
}

/* ── RADIAL LINES (like a compass / yantra) ──────────── */
function bgRadialLines(cx, cy, r, n = 16, col = '#c0c4c8', opacity = 0.14, at = 0) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out += `<line x1="${cx}" y1="${cy}" x2="${r1(cx + Math.cos(a) * r)}" y2="${r1(cy + Math.sin(a) * r)}" stroke="${col}" stroke-width=".8" opacity="${opacity}"/>`;
  }
  return A(`fadein:${at}:.8`, out);
}

/* ── DIYA LAMP ────────────────────────────────────────── */
function bgDiya(x, y, s = 1) {
  const sc = `translate(${x} ${y}) scale(${s})`;
  return `<g transform="${sc}">
  ${A('pulse:2.2', `<circle cx="0" cy="-18" r="${r1(44 * s)}" fill="url(#e2DoorLight)" opacity=".8"/>`)}
  <path d="M-14 0 Q0 11 14 0 L10 -6 L-10 -6 Z" fill="#b06030"/>
  <path d="M-12 -1 Q0 8 12 -1" stroke="#8a4020" stroke-width="1" fill="none" opacity=".6"/>
  ${A('flick:6.5', `<path d="M-3 -6 Q0 -18 3 -6 Q5 -24 1 -30 Q-1 -24 -5 -30 Q-3 -24 -3 -6 Z" fill="#f0c040"/>`)}
  ${A('flick:8', `<path d="M0 -10 Q2 -20 0 -28 Q-2 -20 0 -10 Z" fill="#fff8d0" opacity=".9"/>`)}
  <ellipse cx="0" cy="2" rx="16" ry="5" fill="#6a2c10" opacity=".5"/>
</g>`;
}

/* ── TEMPLE DOORWAY (interior shots) ─────────────────── */
function bgDoorway(cx, bottomY, w, h, opts = {}) {
  const col = opts.col || '#2a1e14';
  const inner = opts.inner || '#e8c870';
  const x0 = cx - w / 2, x1 = cx + w / 2;
  const archH = h * 0.42;
  return `
${A('pulse:2', `<ellipse cx="${cx}" cy="${r1(bottomY - h * 0.7)}" rx="${r1(w * 1.4)}" ry="${r1(h * 0.9)}" fill="url(#e2DoorLight)" opacity=".55"/>`)}
<path d="M${r1(x0 - 14)} ${bottomY} L${r1(x0 - 14)} ${r1(bottomY - h * 0.6)} Q${cx} ${r1(bottomY - h - archH * 0.4)} ${r1(x1 + 14)} ${r1(bottomY - h * 0.6)} L${r1(x1 + 14)} ${bottomY} Z" fill="${col}"/>
<path d="M${x0} ${bottomY} L${x0} ${r1(bottomY - h * 0.58)} Q${cx} ${r1(bottomY - h - archH * 0.3)} ${x1} ${r1(bottomY - h * 0.58)} L${x1} ${bottomY} Z" fill="${inner}" opacity=".9"/>
${A('pulse:1.8', `<ellipse cx="${cx}" cy="${r1(bottomY - h * 0.5)}" rx="${r1(w * 0.7)}" ry="${r1(h * 0.65)}" fill="url(#e2DoorLight)" opacity=".45"/>`)}
<rect x="${r1(x0 - 16)}" y="${r1(bottomY - 8)}" width="${r1(w + 32)}" height="16" rx="4" fill="${col}"/>`;
}

/* ── TEMPLE SPIRE (shikhara silhouette) ──────────────── */
function bgSpire(x, y, h, col) {
  const w = h * 0.22;
  return `<rect x="${r1(x - w)}" y="${r1(y - h * 0.72)}" width="${r1(w * 2)}" height="${r1(h * 0.72)}" fill="${col}"/>
<path d="M${r1(x - w - 8)} ${r1(y - h * 0.72)} Q${x} ${r1(y - h * 1.2)} ${r1(x + w + 8)} ${r1(y - h * 0.72)} Z" fill="${col}"/>
<circle cx="${x}" cy="${r1(y - h * 1.26)}" r="${r1(h * 0.04 + 2)}" fill="${col}"/>
<line x1="${x}" y1="${r1(y - h * 1.3)}" x2="${x}" y2="${r1(y - h * 1.36)}" stroke="${col}" stroke-width="2.4"/>`;
}

/* ── WINDOW WITH BARS (interior, moonlight) ──────────── */
function bgWindow(x, y, w, h, moonX, moonY, moonR) {
  const bars = 3;
  const bSpacing = w / (bars + 1);
  let barSvg = '';
  for (let i = 1; i <= bars; i++) {
    barSvg += `<rect x="${r1(x - w / 2 + bSpacing * i - 2)}" y="${r1(y - h)}" width="4" height="${h}" fill="#1a1810"/>`;
  }
  const archTop = y - h - w * 0.42;
  return `
<rect x="${r1(x - w / 2 - 14)}" y="${r1(y - h - 10)}" width="${r1(w + 28)}" height="${r1(h + 16)}" rx="8" fill="#1a1810"/>
<path d="M${r1(x - w / 2)} ${r1(y - h)} Q${x} ${archTop} ${r1(x + w / 2)} ${r1(y - h)} L${r1(x + w / 2)} ${y} L${r1(x - w / 2)} ${y} Z" fill="#d8d4c0" opacity=".25"/>
${barSvg}
${bgMoon(moonX || x, moonY || (y - h * 0.55), moonR || w * 0.28, { halo: false })}`;
}

/* ── POTHI / PALM-LEAF SCROLL ────────────────────────── */
function bgPothi(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-110" y="-14" width="220" height="28" rx="14" fill="#d4b870" stroke="#8a6020" stroke-width="1.8"/>
  <rect x="-96" y="-8" width="192" height="16" rx="8" fill="#e8d090"/>
  <rect x="-106" y="-10" width="12" height="20" rx="4" fill="#8a6020"/>
  <rect x="94" y="-10" width="12" height="20" rx="4" fill="#8a6020"/>
  ${[-60,-30,0,30,60].map(dx => `<line x1="${dx}" y1="-6" x2="${r1(dx + 20)}" y2="-6" stroke="#8a6020" stroke-width="1" opacity=".5"/>`).join('')}
  ${[-60,-30,0,30,60].map(dx => `<line x1="${dx}" y1="2" x2="${r1(dx + 24)}" y2="2" stroke="#8a6020" stroke-width=".8" opacity=".4"/>`).join('')}
</g>`;
}

/* ── LIGHT BEAM (divine / doorway shaft) ─────────────── */
function bgBeam(cx, topY, bottomW, col = '#f0e8c0', opacity = 0.12, at = 0) {
  const hw = bottomW / 2;
  return A(`fadein:${at}:.6`,
    `<path d="M${r1(cx - 12)} ${topY} L${r1(cx + 12)} ${topY} L${r1(cx + hw)} 970 L${r1(cx - hw)} 970 Z" fill="${col}" opacity="${opacity}"/>` +
    A('pulse:2.4', `<path d="M${r1(cx - 6)} ${topY} L${r1(cx + 6)} ${topY} L${r1(cx + hw * 0.5)} 970 L${r1(cx - hw * 0.5)} 970 Z" fill="${col}" opacity="${r1(opacity * 0.7)}"/>`)
  );
}

/* ── MOON PHASE ARC ───────────────────────────────────── */
function bgMoonArc(cx, cy, arcR, n, at = 0) {
  const phases = ['full', 'full', 'waning', 'waning', 'crescent', 'crescent',
    'crescent', 'crescent', 'full', 'full', 'waning', 'full', 'full'];
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI + (i / (n - 1)) * Math.PI;
    const mx = r1(cx + Math.cos(a) * arcR);
    const my = r1(cy + Math.sin(a) * arcR * 0.4);
    const mr = r1(16 - i * 0.6);
    const phase = phases[i % phases.length];
    out += A(`fadein:${r1(at + i * 0.08)}:.4`, bgMoon(mx, my, mr, { halo: false, phase }));
  }
  // arc line
  let arcPath = `M${r1(cx - arcR)} ${cy}`;
  for (let i = 1; i <= 40; i++) {
    const a = -Math.PI + (i / 40) * Math.PI;
    arcPath += ` L${r1(cx + Math.cos(a) * arcR)} ${r1(cy + Math.sin(a) * arcR * 0.4)}`;
  }
  out += A(`fadein:${at}:.6`, `<path d="${arcPath}" fill="none" stroke="#c0bca0" stroke-width="1" opacity=".3"/>`);
  return out;
}

/* ── SUNRAYS (divine / temple, spinning) ─────────────── */
function bgSunrays(cx, cy, r, n = 18, col = '#f0e0a0', opacity = 0.08) {
  let rays = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const a2 = a + 0.08;
    rays += `<path d="M${cx} ${cy} L${r1(cx + Math.cos(a) * r * 1.6)} ${r1(cy + Math.sin(a) * r * 1.6)} L${r1(cx + Math.cos(a2) * r * 1.6)} ${r1(cy + Math.sin(a2) * r * 1.6)} Z" fill="${col}" opacity="${opacity}"/>`;
  }
  return A(`spin:60:${cx}:${cy}`, rays);
}

/* ── CLOUDS (blurred, atmospheric) ──────────────────── */
function bgClouds(y, col = '#282828', n = 5, seed = 99) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r1(rnd() * 540);
    const r = r1(50 + rnd() * 80);
    const dy = r1((rnd() - 0.5) * 30);
    out += `<circle cx="${x}" cy="${r1(y + dy)}" r="${r}" fill="${col}"/>`;
  }
  // fill left and right so clouds look like a band
  out += `<rect x="-20" y="${r1(y - 100)}" width="560" height="110" fill="${col}"/>`;
  return out;
}

/* ── PARTICLES / PETALS (floating) ──────────────────── */
function bgPetals(n, col = '#d8d4b8', seed = 33) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r1(rnd() * 540);
    const y = r1(100 + rnd() * 700);
    const size = r1(3 + rnd() * 5);
    const rot = r1(rnd() * 360);
    const per = r1(5 + rnd() * 7);
    const dx = r1((rnd() - 0.5) * 30);
    out += A(`drift:${dx}:-${r1(80 + rnd() * 60)}:${per}`,
      `<ellipse cx="${x}" cy="${y}" rx="${size}" ry="${r1(size * 0.44)}" fill="${col}" opacity="${r1(0.3 + rnd() * 0.4)}" transform="rotate(${rot} ${x} ${y})"/>`);
  }
  return out;
}
