#!/usr/bin/env node
// Voice polish: raw voice recording -> clean, warm, calm narration, ready for YouTube.
// Needs ffmpeg only (already installed by setup-mac.command).
//
//   node tools/voice-polish.js raw.m4a                      -> raw-polished.wav
//   node tools/voice-polish.js raw.wav out.wav --preset deep
//   node tools/voice-polish.js raw.mp3 --denoise 0.8 --deeper 0.5
//
// Chain: rumble cut -> noise reduction -> mud/harshness EQ + warmth -> de-ess
//        -> gentle compression (even, calm level) -> loudness normalise (-16 LUFS, 2 passes).
const { spawnSync } = require('child_process');
const path = require('path');

const PRESETS = {
  //          denoise  deeper(st)  warmth(dB @130Hz)  mud(dB @280Hz)  presence(dB @3.2k)  air cut(dB @7k)  comp ratio
  calm:    { denoise: 0.6, deeper: 0,   warmth: 2.5, mud: -2.5, presence: 1.0, air: -2.0, ratio: 3.0 },
  deep:    { denoise: 0.6, deeper: 0.7, warmth: 3.5, mud: -3.0, presence: 0.5, air: -3.0, ratio: 3.0 },
  natural: { denoise: 0.4, deeper: 0,   warmth: 1.0, mud: -1.5, presence: 1.5, air: -1.0, ratio: 2.0 },
};

function usage(msg) {
  if (msg) console.error('✗ ' + msg + '\n');
  console.error(`Usage: node tools/voice-polish.js <input> [output] [options]

  --preset calm|deep|natural   calm (default): warm, smooth. deep: lower, more mature. natural: lightest touch.
  --denoise 0..1               background-noise reduction strength (default from preset)
  --deeper <semitones>         lower the voice pitch slightly, 0..2 (default from preset)
  --target <LUFS>              loudness target (default -16, YouTube-friendly)
  --keep-stereo                do not mix to a centred mono voice
  --dry-run                    print the ffmpeg filter chain and exit`);
  process.exit(1);
}

// ---- args
const args = process.argv.slice(2);
const pos = [], opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--keep-stereo' || a === '--dry-run') opt[a.slice(2)] = true;
  else if (a.startsWith('--')) { opt[a.slice(2)] = args[++i]; if (opt[a.slice(2)] === undefined) usage(`${a} needs a value`); }
  else pos.push(a);
}
if (!pos.length) usage();
const input = pos[0];
const preset = PRESETS[opt.preset || 'calm'];
if (!preset) usage(`unknown preset "${opt.preset}"`);
const num = (name, def, lo, hi) => {
  if (opt[name] === undefined) return def;
  const v = Number(opt[name]);
  if (!Number.isFinite(v) || v < lo || v > hi) usage(`--${name} must be a number between ${lo} and ${hi}`);
  return v;
};
const p = { ...preset };
p.denoise = num('denoise', p.denoise, 0, 1);
p.deeper = num('deeper', p.deeper, 0, 2);
const target = num('target', -16, -30, -9);
const parsed = path.parse(input);
const output = pos[1] || path.join(parsed.dir, parsed.name + '-polished.wav');

// ---- filter chain
function chain() {
  const f = ['aresample=48000', 'aformat=channel_layouts=stereo']; // fixed rate + mono/stereo inputs both become stereo
  if (!opt['keep-stereo']) f.push('pan=stereo|c0=0.5*c0+0.5*c1|c1=0.5*c0+0.5*c1');
  f.push('highpass=f=80:poles=2');                                   // mic rumble, handling noise
  if (p.denoise > 0) f.push(`afftdn=nr=${(p.denoise * 20).toFixed(1)}:nf=-35:tn=1`); // hiss, fan, room hum
  if (p.deeper > 0) {                                                // lower pitch + formants, keep duration
    const r = Math.pow(2, -p.deeper / 12);
    f.push(`asetrate=48000*${r.toFixed(6)}`, 'aresample=48000', `atempo=${(1 / r).toFixed(6)}`);
  }
  f.push(`equalizer=f=130:t=q:w=0.9:g=${p.warmth}`);                 // chest warmth
  f.push(`equalizer=f=280:t=q:w=1.0:g=${p.mud}`);                    // boxy/muddy room tone
  f.push(`equalizer=f=3200:t=q:w=1.0:g=${p.presence}`);              // clarity without edge
  f.push(`equalizer=f=7000:t=q:w=0.8:g=${p.air}`);                   // soften harshness
  f.push('deesser=i=0.35:m=0.5:f=0.5');                              // tame sharp "s" / "sh"
  f.push(`acompressor=threshold=0.1:ratio=${p.ratio}:attack=20:release=250:makeup=1.8:knee=4`); // even, calm level
  f.push('alimiter=limit=0.89:level=false');                         // safety before loudness stage
  return f.join(',');
}
const base = chain();
const ln = (extra = '') => `loudnorm=I=${target}:TP=-1.5:LRA=7${extra}`;

if (opt['dry-run']) { console.log(base + ',' + ln()); process.exit(0); }

// ---- run
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('✗ ffmpeg missing. Run: brew install ffmpeg'); process.exit(1); }
if (require('fs').existsSync(input) === false) usage(`input not found: ${input}`);

console.log(`Voice polish (${opt.preset || 'calm'}): ${input}`);
console.log('  pass 1/2: measuring loudness...');
const m = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', input, '-vn', '-af', base + ',' + ln(':print_format=json'), '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 });
if (m.status !== 0) { console.error(m.stderr.split('\n').slice(-15).join('\n')); console.error('✗ ffmpeg failed in pass 1'); process.exit(1); }
const jm = m.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/);
let second = ln();
if (jm) {
  const s = JSON.parse(jm[0]);
  const ok = [s.input_i, s.input_tp, s.input_lra, s.input_thresh, s.target_offset].every(v => Number.isFinite(Number(v)));
  if (ok) second = ln(`:measured_I=${s.input_i}:measured_TP=${s.input_tp}:measured_LRA=${s.input_lra}:measured_thresh=${s.input_thresh}:offset=${s.target_offset}:linear=true`);
}
console.log('  pass 2/2: rendering...');
const codec = /\.(mp3)$/i.test(output) ? ['-c:a', 'libmp3lame', '-b:a', '256k']
  : /\.(m4a|aac)$/i.test(output) ? ['-c:a', 'aac', '-b:a', '256k']
  : ['-c:a', 'pcm_s24le'];
const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vn', '-af', base + ',' + second, '-ar', '48000', ...codec, output], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr); console.error('✗ ffmpeg failed in pass 2'); process.exit(1); }
console.log(`✓ ${output}  (target ${target} LUFS, peaks under -1.5 dBTP)`);
