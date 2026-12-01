/* =====================================================================
   ENGINE 2 — MUSIC2.js  (Node.js only — runs at render time)
   Story-aware music composer. Each story declares a `theme` block:

     theme: {
       world:    'forest'|'celestial'|'battle'|'interior'|'cosmic'|'temple',
       feeling:  'melancholy'|'devotion'|'tension'|'wonder'|'triumph'|'grief',
       tempo:    'slow'|'medium'|'fast',              // defaults to 'slow'
       keywords: ['exile','night','warrior','divine'], // from story keywords
     }

   The composer picks instrumentation from the world + feeling matrix,
   then generates a continuous WAV score with:
     1. A MAIN THEME  — loops under narration
     2. SCENE STINGS  — a distinct sound (not the main theme) at each cut
     3. KEY MOMENT HITS — synced to focus:{at} markers

   Usage (from tools/render2.js):
     const { composeScore } = require('./engine2/music2');
     const wav = composeScore(cfg, duration, outputPath);

   All synthesis uses the same primitives as the original audiolib.py but
   rewritten in JS (Node + Buffer). No external samples needed.
   ===================================================================== */

'use strict';
const fs = require('fs');
const path = require('path');

const SR = 44100;

/* ── MATH HELPERS ────────────────────────────────────── */
const pi2 = Math.PI * 2;
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* seeded rng (same as engine v1) */
function mkRng(seed = 7) {
  let s = ((Math.floor(Math.abs(seed)) % 2147483646) + 1) | 0;
  return () => { s = (Math.imul(s, 16807) + 0) % 2147483647; return s / 2147483647; };
}

/* generate n samples */
function buf(n) { return new Float32Array(n); }
function dur2n(d) { return Math.ceil(SR * d); }

/* ── DSP UTILITIES ───────────────────────────────────── */
function adsr(out, a, d, sl, r) {
  const n = out.length;
  const na = Math.min(dur2n(a), n);
  const nd = Math.min(dur2n(d), n - na);
  const nr = Math.min(dur2n(r), n);
  for (let i = 0; i < na; i++) out[i] *= i / na;
  for (let i = 0; i < nd; i++) out[na + i] *= lerp(1, sl, i / nd);
  for (let i = 0; i < nr; i++) out[n - nr + i] *= (nr - i) / nr;
  return out;
}

function lpf(src, cutHz, order = 2) {
  // simple 1-pole IIR (good enough for lo-cut warmth)
  const rc = 1 / (pi2 * cutHz);
  const dt = 1 / SR;
  const alpha = dt / (rc + dt);
  const out = new Float32Array(src.length);
  let prev = 0;
  for (let i = 0; i < src.length; i++) {
    prev = prev + alpha * (src[i] - prev);
    out[i] = prev;
  }
  return out;
}

function hpf(src, cutHz) {
  const rc = 1 / (pi2 * cutHz);
  const dt = 1 / SR;
  const alpha = rc / (rc + dt);
  const out = new Float32Array(src.length);
  let prevIn = 0, prevOut = 0;
  for (let i = 0; i < src.length; i++) {
    out[i] = alpha * (prevOut + src[i] - prevIn);
    prevIn = src[i]; prevOut = out[i];
  }
  return out;
}

/* mix src into dst at offset (in seconds), scaled by gain, L/R pan */
function mix(dst, src, tSec, gain = 0.5, pan = 0) {
  const off = Math.round(tSec * SR);
  const l = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2;
  const r = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
  for (let i = 0; i < src.length; i++) {
    const j = off + i;
    if (j < 0 || j >= dst.length / 2) continue;
    dst[j * 2]     += src[i] * gain * l;
    dst[j * 2 + 1] += src[i] * gain * r;
  }
}

/* ── INSTRUMENTS ─────────────────────────────────────── */

/* Tanpura drone — the bedrock of every piece */
function tanpura(d, rootMidi = 50, g = 0.9) {
  const freqs = [rootMidi - 24, rootMidi - 12, rootMidi - 12 + 7, rootMidi].map(mf);
  const n = dur2n(d);
  const out = buf(n);
  const rng = mkRng(13);
  for (let fi = 0; fi < freqs.length; fi++) {
    const f = freqs[fi], stagger = fi * 0.25;
    for (let i = 0; i < n; i++) {
      const t = (i / SR) - stagger;
      if (t < 0) continue;
      let s = 0;
      for (let k = 1; k <= 7; k++) {
        if (f * k > 9000) break;
        s += (0.7 / k) * Math.sin(pi2 * f * k * t) * Math.exp(-t * (0.3 + k * 0.28));
      }
      out[i] += s * g * 0.22;
    }
  }
  return out;
}

/* Bansuri flute — the story's melodic voice */
function bansuri(freq, d, opts = {}) {
  const vibRate = opts.vib || 5.0;
  const vibDepth = opts.vibDepth || 0.009;
  const n = dur2n(d);
  const out = buf(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const vibrato = 1 + vibDepth * Math.sin(pi2 * vibRate * t) * Math.min(1, t / 0.3);
    ph += pi2 * freq * vibrato / SR;
    const s = Math.sin(ph) + 0.28 * Math.sin(2 * ph) + 0.08 * Math.sin(3 * ph);
    out[i] = s;
  }
  const att = opts.att || 0.1, rel = opts.rel || Math.min(0.4, d * 0.4);
  adsr(out, att, 0.12, 0.85, rel);
  // subtle breath noise
  const rng = mkRng(freq | 0);
  for (let i = 0; i < n; i++) out[i] += (rng() - 0.5) * 0.025 * Math.exp(-i / SR * 3);
  return lpf(out, 3200);
}

/* Veena / sarangi pad — warm bowed strings */
function stringPad(notes, d, opts = {}) {
  const cut = opts.cut || 1800;
  const n = dur2n(d + 2.5);
  const out = buf(n);
  const rng = mkRng(notes[0] || 60);
  for (const midi of notes) {
    const f = mf(midi);
    for (let k = 1; k <= 5; k++) {
      if (f * k > cut * 2.5) break;
      const det = (rng() - 0.5) * 0.004;
      let ph = 0;
      for (let i = 0; i < n; i++) {
        ph += pi2 * f * (1 + det) * k / SR;
        out[i] += Math.sin(ph) / (k * 1.4);
      }
    }
  }
  adsr(out, opts.att || 1.5, 0.1, 1.0, opts.rel || 2.0);
  const scale = 1 / (notes.length * 3 + 1);
  for (let i = 0; i < n; i++) out[i] *= scale;
  return lpf(out, cut);
}

/* Temple bell — single strike, the scene-change sting */
function templeBell(freq = mf(79), d = 3.5) {
  const n = dur2n(d);
  const out = buf(n);
  const partials = [[1, 1, 1.0], [2.76, 0.5, 2.0], [5.4, 0.28, 3.5], [8.93, 0.14, 6.0]];
  for (const [ratio, amp, dec] of partials) {
    const f = freq * ratio;
    if (f > 15000) continue;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] += amp * Math.sin(pi2 * f * t) * Math.exp(-t * dec);
    }
  }
  // attack click
  for (let i = 0; i < 4; i++) out[i] *= i / 4;
  return out;
}

/* Low tanpura thump — pairs with bell for scene stings */
function lowThump(d = 0.9) {
  const n = dur2n(d);
  const out = buf(n);
  const f0 = mf(43);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = f0 * (1 + 1.1 * Math.exp(-t * 24));
    out[i] = Math.sin(pi2 * f * t) * Math.exp(-t * 5.5);
  }
  for (let i = 0; i < 6; i++) out[i] *= i / 6;
  return out;
}

/* Tabla na / dha — rhythm element */
function tabla(kind = 'na', pitch = 130, g = 0.7) {
  const d = 0.4; const n = dur2n(d);
  const out = buf(n);
  const rng = mkRng(pitch | 0);
  if (kind === 'dha') {
    // bass skin
    const f0 = pitch * (1 + 0.9 * Math.exp(-0 * 28));
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      const f = pitch * (1 + 0.9 * Math.exp(-t * 28));
      out[i] = (Math.sin(pi2 * f * t) * Math.exp(-t * 5.5) + 0.3 * (rng() - 0.5) * Math.exp(-t * 40)) * g;
    }
  } else if (kind === 'ta') {
    const f1 = pitch * 2.6;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] = (Math.sin(pi2 * f1 * t) * Math.exp(-t * 22) + 0.4 * (rng() - 0.5) * Math.exp(-t * 55)) * g * 0.4;
    }
  } else {
    const f2 = pitch * 1.8;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      out[i] = (Math.sin(pi2 * f2 * t) * Math.exp(-t * 14) + 0.2 * (rng() - 0.5) * Math.exp(-t * 45)) * g * 0.5;
    }
  }
  return out;
}

/* Shimmer — divine hit sound */
function shimmer(d = 2.5, g = 0.5, lo = 84, hi = 100) {
  const rng = mkRng(42);
  const n = dur2n(d + 2.5);
  const out = buf(n);
  for (let k = 0; k < Math.round(d * 12); k++) {
    const midi = lo + Math.round(rng() * (hi - lo));
    const bell = templeBell(mf(midi), 2.0);
    const offset = Math.round(rng() * d * SR);
    const amp = 0.3 + rng() * 0.7;
    for (let i = 0; i < bell.length && offset + i < out.length; i++) {
      out[offset + i] += bell[i] * amp * g;
    }
  }
  return out;
}

/* ── SCALE / CHORD HELPERS ────────────────────────────── */
const SCALES = {
  pentatonic_minor: [0, 3, 5, 7, 10],
  pentatonic_major: [0, 2, 4, 7, 9],
  bhairavi:         [0, 1, 3, 5, 7, 8, 10],  // morning raga, devotion
  bhairav:          [0, 1, 4, 5, 7, 8, 11],  // dawn, gravity
  yaman:            [0, 2, 4, 6, 7, 9, 11],  // evening, wonder
  kafi:             [0, 2, 3, 5, 7, 9, 10],  // common, melancholy
};

function scaleNotes(root, scaleName, octaves = [4, 5], filter = n => n) {
  const intervals = SCALES[scaleName] || SCALES.pentatonic_minor;
  const notes = [];
  for (const oct of octaves) {
    for (const iv of intervals) {
      const midi = root + iv + oct * 12;
      if (midi >= 36 && midi <= 108) notes.push(midi);
    }
  }
  return notes.filter(filter);
}

/* ── THEME → INSTRUMENTATION MATRIX ─────────────────── */
const THEME_CONFIGS = {
  // world × feeling → {scale, root, tempo, instruments, padNotes}
  'forest-melancholy': {
    scale: 'kafi', root: 50, bpm: 48,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: true, description: 'bansuri + drone, minor, slow'
  },
  'forest-devotion': {
    scale: 'bhairavi', root: 50, bpm: 52,
    bansuriMelody: true, stringPad: true, tablaLight: true,
    bellSting: true, description: 'devotional, bansuri + tabla soft'
  },
  'celestial-devotion': {
    scale: 'yaman', root: 55, bpm: 50,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: true, shimmer: true, description: 'evening raga, celestial bells'
  },
  'celestial-wonder': {
    scale: 'yaman', root: 55, bpm: 46,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: true, shimmer: true, description: 'wonder, slow yaman'
  },
  'battle-tension': {
    scale: 'bhairav', root: 48, bpm: 72,
    bansuriMelody: false, stringPad: true, tablaLight: true, tablaHeavy: true,
    bellSting: false, lowDrone: true, description: 'dhol + bhairav, dark'
  },
  'battle-triumph': {
    scale: 'pentatonic_major', root: 48, bpm: 80,
    bansuriMelody: true, stringPad: true, tablaLight: false, tablaHeavy: true,
    bellSting: true, shimmer: true, description: 'triumphant, major, strong tabla'
  },
  'temple-devotion': {
    scale: 'bhairavi', root: 52, bpm: 54,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: true, shimmer: false, description: 'temple bells + bansuri'
  },
  'interior-grief': {
    scale: 'kafi', root: 50, bpm: 44,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: false, description: 'interior quiet grief, slow kafi'
  },
  'cosmic-wonder': {
    scale: 'yaman', root: 53, bpm: 46,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: true, shimmer: true, description: 'cosmic yaman, bells + shimmer'
  },
  'default': {
    scale: 'pentatonic_minor', root: 50, bpm: 50,
    bansuriMelody: true, stringPad: true, tablaLight: false,
    bellSting: true, description: 'default gentle'
  },
};

function resolveTheme(cfg) {
  const th = cfg.theme || {};
  const world = th.world || 'forest';
  const feeling = th.feeling || 'devotion';
  const key = `${world}-${feeling}`;
  return THEME_CONFIGS[key] || THEME_CONFIGS.default;
}

/* ── MELODIC PHRASE GENERATOR ────────────────────────── */
function generatePhrase(notes, durationSec, bpm, rng) {
  const events = []; // {t, midi, dur}
  const beat = 60 / bpm;
  let t = 0;
  const notePool = notes.filter(n => n >= 55 && n <= 84);
  if (!notePool.length) return events;
  let lastIdx = Math.floor(rng() * notePool.length);
  while (t < durationSec - beat) {
    const stepChoices = [beat * 0.5, beat, beat * 1.5, beat * 2];
    const stepWeights = [0.2, 0.45, 0.2, 0.15];
    let r = rng(), stepI = 0, acc = 0;
    for (let i = 0; i < stepWeights.length; i++) { acc += stepWeights[i]; if (r < acc) { stepI = i; break; } }
    const step = stepChoices[stepI];
    // melodic movement: mostly stepwise
    const move = rng() < 0.6 ? (rng() < 0.5 ? 1 : -1) : (rng() < 0.5 ? 2 : -2);
    lastIdx = Math.max(0, Math.min(notePool.length - 1, lastIdx + move));
    // rest sometimes
    if (rng() < 0.18) { t += step; continue; }
    events.push({ t, midi: notePool[lastIdx], dur: step * 0.82 });
    t += step;
  }
  return events;
}

/* ── MASTER SCORE BUILDER ────────────────────────────── */
function composeScore(cfg, totalDuration, outPath) {
  const theme = resolveTheme(cfg);
  const rng = mkRng(13);
  const N = Math.ceil(SR * (totalDuration + 4)) * 2; // stereo interleaved
  const master = new Float32Array(N);

  const root = theme.root || 50;
  const bpm = theme.bpm || 50;
  const beat = 60 / bpm;

  /* 1. TANPURA DRONE — continuous bed */
  {
    const drone = tanpura(totalDuration + 3, root, 0.85);
    mix(master, drone, 0, 0.32, 0);
  }

  /* 2. STRING PAD — slow chords changing every 4 bars */
  if (theme.stringPad) {
    const notes = scaleNotes(root, theme.scale, [3, 4]);
    const chordDur = beat * 16; // 4 bars
    for (let t = 0; t < totalDuration; t += chordDur) {
      // pick 3-4 notes from scale for the chord
      const chord = [notes[0], notes[2], notes[4] || notes[3]].filter(Boolean);
      const d = Math.min(chordDur + 2.5, totalDuration - t + 2);
      const pad = stringPad(chord, d, { att: 1.8, rel: 2.5, cut: 1600 });
      mix(master, pad, t, 0.22, 0);
    }
  }

  /* 3. BANSURI MELODY — phrases every 8 bars */
  if (theme.bansuriMelody) {
    const notes = scaleNotes(root, theme.scale, [4, 5]);
    const phraseDur = beat * 16;
    for (let t = 1.5; t < totalDuration - 2; t += phraseDur + rng() * beat * 4) {
      const events = generatePhrase(notes, phraseDur * 0.85, bpm, mkRng(t | 0));
      for (const ev of events) {
        const f = mf(ev.midi);
        const flute = bansuri(f, ev.dur, { att: 0.06, rel: Math.min(0.3, ev.dur * 0.35) });
        mix(master, flute, t + ev.t, 0.38, (rng() - 0.5) * 0.2);
      }
    }
  }

  /* 4. TABLA — light pattern */
  if (theme.tablaLight) {
    const pattern = [
      [0, 'dha', 0.7], [beat, 'na', 0.5], [beat * 2, 'ta', 0.45],
      [beat * 3, 'na', 0.4], [beat * 3.5, 'dha', 0.65],
    ];
    for (let t = beat * 4; t < totalDuration - beat; t += beat * 4) {
      for (const [dt, kind, g] of pattern) {
        const tb = tabla(kind, 128 + rng() * 8, g);
        mix(master, tb, t + dt, 0.5, (kind === 'dha' ? -0.1 : 0.1));
      }
    }
  }

  /* 5. SHIMMER — sprinkled on divine-feeling sections */
  if (theme.shimmer) {
    const shm = shimmer(totalDuration, 0.4, 82, 96);
    mix(master, shm, 0.5, 0.45, 0);
  }

  /* 6. SCENE-CHANGE STINGS — at every shot boundary */
  if (theme.bellSting && cfg.shots) {
    let t = 0;
    for (let i = 1; i < cfg.shots.length; i++) {
      // estimate shot start from timing (rough)
      const shot = cfg.shots[i];
      const prevDur = cfg.shots[i - 1].dur || 4;
      t += prevDur;
      if (t >= totalDuration - 1) break;
      // scene-change sting: bell + low thump
      const bell = templeBell(mf(78 + (i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 4)), 2.5);
      const thump = lowThump(0.9);
      mix(master, bell, t, 0.44, 0);
      mix(master, thump, t, 0.38, 0);
    }
  }

  /* 7. FADE IN / OUT */
  const fadeIn = Math.round(SR * 1.5);
  const fadeOut = Math.round(SR * 2.5);
  for (let i = 0; i < fadeIn; i++) {
    master[i * 2] *= i / fadeIn;
    master[i * 2 + 1] *= i / fadeIn;
  }
  const endSample = Math.min(master.length / 2, Math.round(SR * totalDuration));
  for (let i = 0; i < fadeOut; i++) {
    const j = endSample - fadeOut + i;
    if (j < 0 || j * 2 + 1 >= master.length) continue;
    const k = (fadeOut - i) / fadeOut;
    master[j * 2] *= k;
    master[j * 2 + 1] *= k;
  }

  /* 8. PEAK LIMITER + NORMALIZE */
  let peak = 0;
  for (let i = 0; i < master.length; i++) peak = Math.max(peak, Math.abs(master[i]));
  const norm = peak > 0.001 ? (0.88 / peak) : 1;
  for (let i = 0; i < master.length; i++) {
    const v = master[i] * norm;
    master[i] = Math.tanh(v * 0.95 * 1.5) / Math.tanh(1.5); // soft limiter
  }

  /* 9. WRITE WAV */
  const samples = Math.round(SR * totalDuration) * 2;
  const dataLen = samples * 2; // 16-bit = 2 bytes per sample
  const wavBuf = Buffer.alloc(44 + dataLen);
  // RIFF header
  wavBuf.write('RIFF', 0); wavBuf.writeUInt32LE(36 + dataLen, 4);
  wavBuf.write('WAVE', 8); wavBuf.write('fmt ', 12);
  wavBuf.writeUInt32LE(16, 16); wavBuf.writeUInt16LE(1, 20); // PCM
  wavBuf.writeUInt16LE(2, 22); // stereo
  wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 4, 28);
  wavBuf.writeUInt16LE(4, 32); wavBuf.writeUInt16LE(16, 34);
  wavBuf.write('data', 36); wavBuf.writeUInt32LE(dataLen, 40);
  for (let i = 0; i < samples; i++) {
    const v = Math.max(-1, Math.min(1, master[i] || 0));
    wavBuf.writeInt16LE(Math.round(v * 32000), 44 + i * 2);
  }
  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, wavBuf);
  }
  return wavBuf;
}

module.exports = { composeScore, resolveTheme, THEME_CONFIGS };
