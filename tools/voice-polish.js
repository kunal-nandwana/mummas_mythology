#!/usr/bin/env node
// Voice polish: raw voice recording -> clean, rich, calm storytelling narration. Fully offline, free.
// Needs ffmpeg. For the AI step, double-click setup-voice.command once (installs tools/voice-ai/.venv).
//
//   node tools/voice-polish.js raw.mp3                      -> raw-polished.wav
//   node tools/voice-polish.js raw.mp3 out.wav --preset deep
//   node tools/voice-polish.js raw.mp3 --max-pause 0.8 --tempo 0.95
//
// Steps:
//   0. AI (if installed): Resemble Enhance rebuilds the voice studio-like: noise, echo, thin/muffled tone
//   1. Background noise: RNNoise neural denoiser (tools/models/rnnoise-std.rnnn) when the AI step is off
//   2. Voice tone: rumble cut, chest warmth, less mud, soft highs, de-ess, gentle compression
//   3. Pacing: optional slow-down (--tempo) without changing pitch
//   4. Loudness: 2-pass normalise to -16 LUFS (YouTube), peaks under -1.5 dBTP
//   5. Pauses: long gaps and dead air are shortened to --max-pause seconds (natural pauses stay)
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const MODEL_DIR = path.join(__dirname, 'models');
const MODEL = 'rnnoise-std.rnnn';

const PRESETS = {
  // denoise 0..1, deeper = semitones lower, EQ gains in dB, ratio = compressor, maxPause = s, tempo = speed
  calm:    { denoise: 0.85, deeper: 0,   warmth: 2.0, mud: -2.0, presence: 1.0, air: -1.5, ratio: 2.5, maxPause: 0.7, tempo: 1.0 },
  story:   { denoise: 0.85, deeper: 0.4, warmth: 2.5, mud: -2.5, presence: 1.0, air: -2.0, ratio: 2.5, maxPause: 0.8, tempo: 0.96 },
  deep:    { denoise: 0.85, deeper: 0.8, warmth: 3.0, mud: -2.5, presence: 0.5, air: -2.5, ratio: 2.5, maxPause: 0.7, tempo: 1.0 },
  natural: { denoise: 0.6,  deeper: 0,   warmth: 1.0, mud: -1.5, presence: 1.0, air: -0.5, ratio: 2.0, maxPause: 0.9, tempo: 1.0 },
  // for tools/voiceover.js output and voice references: light touch, keeps loud/soft moments (wide LRA)
  voiceover: { denoise: 0, deeper: 0,   warmth: 1.5, mud: -1.5, presence: 1.0, air: -0.5, ratio: 1.4, maxPause: 0.9, tempo: 1.0, lra: 15 },
};

function usage(msg) {
  if (msg) console.error('✗ ' + msg + '\n');
  console.error(`Usage: node tools/voice-polish.js <input> [output] [options]

Presets (--preset):
  calm      (default) clean, warm, smooth
  story     calm + slightly deeper, slightly slower, longer pauses: for storytelling
  deep      lower and more mature voice
  natural   lightest touch, closest to your raw voice
  voiceover gentle: no denoise, light compression, keeps loud/soft moments (used by voiceover.js)

AI (offline, needs setup-voice.command once; on by default when installed):
  --ai full             AI rebuilds a fuller, richer, studio-like voice (default)
  --ai clean            AI removes noise only, voice tone untouched
  --ai off              skip AI, use the plain filters only
  --ai-steps 8..128     AI quality steps (default 32; 64 = better, about 2x slower)

Settings (override the preset):
  --denoise 0..1        extra filter noise removal (default 0 with AI, preset value without)
  --deeper 0..2         lower the voice by this many semitones (0 = your real pitch)
  --tempo 0.85..1.15    speaking speed (0.95 = 5% slower, pitch unchanged)
  --max-pause <s>       longest pause kept, in seconds (e.g. 0.6). Longer gaps are shortened
  --no-trim             keep all pauses exactly as recorded
  --target <LUFS>       loudness target (default -16)
  --dry-run             print the ffmpeg filter chain and exit`);
  process.exit(1);
}

// ---- args
const FLAGS = new Set(['no-trim', 'dry-run']);
const args = process.argv.slice(2);
const pos = [], opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-h' || a === '--help') usage();
  if (a.startsWith('--')) {
    const k = a.slice(2);
    if (FLAGS.has(k)) opt[k] = true;
    else { opt[k] = args[++i]; if (opt[k] === undefined) usage(`${a} needs a value`); }
  } else pos.push(a);
}
if (!pos.length) usage();
const presetName = opt.preset || 'calm';
if (!PRESETS[presetName]) usage(`unknown preset "${opt.preset}"`);
const p = { ...PRESETS[presetName] };
const num = (name, key, lo, hi) => {
  if (opt[name] === undefined) return;
  const v = Number(opt[name]);
  if (!Number.isFinite(v) || v < lo || v > hi) usage(`--${name} must be a number between ${lo} and ${hi}`);
  p[key] = v;
};
num('denoise', 'denoise', 0, 1);
num('deeper', 'deeper', 0, 2);
num('tempo', 'tempo', 0.85, 1.15);
num('max-pause', 'maxPause', 0.2, 3);
let target = -16;
if (opt.target !== undefined) { target = Number(opt.target); if (!Number.isFinite(target) || target < -30 || target > -9) usage('--target must be between -30 and -9'); }
const trim = !opt['no-trim'];

// ---- AI step: on by default when setup-voice.command has been run
const AI_DIR = path.join(__dirname, 'voice-ai');
const AI_PY = path.join(AI_DIR, '.venv', 'bin', 'python');
const aiInstalled = fs.existsSync(AI_PY) && fs.existsSync(path.join(AI_DIR, '.venv', '.ready')); // .ready = setup self-test passed
let aiMode = opt.ai || (aiInstalled ? 'full' : 'off');
if (!['full', 'clean', 'off'].includes(aiMode)) usage('--ai must be full, clean or off');
let aiSteps = 32;
if (opt['ai-steps'] !== undefined) { aiSteps = Number(opt['ai-steps']); if (!Number.isInteger(aiSteps) || aiSteps < 8 || aiSteps > 128) usage('--ai-steps must be a whole number between 8 and 128'); }
if (aiMode !== 'off' && !aiInstalled && !opt['dry-run']) {
  console.error(fs.existsSync(AI_PY)
    ? '✗ AI voice setup did not finish. Double-click setup-voice.command again (send me any error it shows), or use --ai off.'
    : '✗ AI voice enhancer is not installed. Double-click setup-voice.command once, or use --ai off.');
  process.exit(1);
}
if (aiMode !== 'off' && opt.denoise === undefined) p.denoise = 0;   // the AI already removed the noise

// ffmpeg runs inside tools/models so the model path needs no escaping; make file paths absolute.
const input = path.resolve(pos[0]);
const parsed = path.parse(input);
const output = path.resolve(pos[1] || path.join(parsed.dir, parsed.name + '-polished.wav'));

// ---- filter chain (everything before loudness normalisation)
function chain() {
  const f = ['aresample=48000', 'aformat=channel_layouts=mono'];        // one centred voice channel
  f.push('highpass=f=75:poles=2');                                      // rumble, desk bumps, AC hum
  if (p.denoise > 0) {
    f.push(`arnndn=m=${MODEL}:mix=${p.denoise.toFixed(2)}`);             // neural denoise (fans, traffic, room noise)
    f.push(`afftdn=nr=${(4 + p.denoise * 6).toFixed(1)}:nf=-50:tn=1`);   // leftover steady hiss, gentle
  }
  if (p.deeper > 0) {                                                   // lower pitch, keep duration
    const r = Math.pow(2, -p.deeper / 12);
    f.push(`asetrate=48000*${r.toFixed(6)}`, 'aresample=48000', `atempo=${(1 / r).toFixed(6)}`);
  }
  if (p.tempo !== 1) f.push(`atempo=${p.tempo}`);                        // calmer pace, pitch unchanged
  f.push(`equalizer=f=130:t=q:w=0.9:g=${p.warmth}`);                    // chest warmth
  f.push(`equalizer=f=300:t=q:w=1.0:g=${p.mud}`);                       // boxy/muddy room tone
  f.push(`equalizer=f=3200:t=q:w=1.0:g=${p.presence}`);                 // clarity
  f.push(`equalizer=f=7500:t=q:w=0.8:g=${p.air}`);                      // soften harshness
  f.push('deesser=i=0.3:m=0.5:f=0.5');                                  // sharp "s" / "sh"
  f.push(`acompressor=threshold=0.125:ratio=${p.ratio}:attack=15:release=200:makeup=1.5:knee=4`);
  f.push('alimiter=limit=0.89:level=false');
  return f.join(',');
}
const base = chain();
const ln = (extra = '') => `loudnorm=I=${target}:TP=-1.5:LRA=${p.lra || 9}${extra}`;
// After loudnorm the voice sits near -16 LUFS, so -45 dB is reliably "no speech" once noise is removed.
const trimF = trim
  ? `,aresample=48000,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.25:stop_periods=-1:stop_duration=${p.maxPause}:stop_threshold=-45dB:stop_silence=${p.maxPause}:detection=rms:window=0.05`
  : '';

if (opt['dry-run']) { console.log(base + ',' + ln() + trimF); process.exit(0); }

// ---- run
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('✗ ffmpeg missing. Run: brew install ffmpeg'); process.exit(1); }
if (!fs.existsSync(input)) usage(`input not found: ${input}`);
if (!fs.existsSync(path.join(MODEL_DIR, MODEL))) { console.error(`✗ noise model missing: tools/models/${MODEL}. Run git pull.`); process.exit(1); }
const ff = (a) => spawnSync('ffmpeg', a, { cwd: MODEL_DIR, encoding: 'utf8', maxBuffer: 1 << 26 });
const fail = (r, what) => { console.error((r.stderr || '').split('\n').slice(-15).join('\n')); console.error('✗ ffmpeg failed in ' + what); process.exit(1); };
const duration = (file) => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const d = Number((r.stdout || '').trim()); return Number.isFinite(d) ? d : null;
};
const mmss = (s) => s == null ? '?' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

console.log(`Voice polish (${presetName}): ${path.basename(input)}`);
console.log(`  AI ${aiMode}${aiMode !== 'off' ? ` (${aiSteps} steps)` : (aiInstalled || opt.ai) ? '' : fs.existsSync(AI_PY) ? ' (AI setup did not finish: double-click setup-voice.command again)' : ' (not installed: double-click setup-voice.command for the AI voice)'}, filter denoise ${p.denoise}, deeper ${p.deeper} st, tempo ${p.tempo}, ${trim ? 'pauses max ' + p.maxPause + ' s' : 'pauses kept'}`);

let source = input, tmp = null;
const cleanup = () => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); };
process.on('exit', cleanup);
if (aiMode !== 'off') {
  tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'voice-polish-'));
  const aiIn = path.join(tmp, 'in.wav'), aiOut = path.join(tmp, 'ai.wav');
  console.log('  step 0: AI voice enhancement (a few minutes per minute of audio on CPU)...');
  const c = ff(['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vn', '-af', 'highpass=f=60', '-ac', '1', '-ar', '44100', '-c:a', 'pcm_f32le', aiIn]);
  if (c.status !== 0) fail(c, 'AI input conversion');
  const py = spawnSync(AI_PY, [path.join(AI_DIR, 'enhance.py'), aiIn, aiOut, '--mode', aiMode, '--steps', String(aiSteps)], { stdio: 'inherit' });
  if (py.status !== 0 || !fs.existsSync(aiOut)) { console.error('✗ AI step failed (see above). Retry with --ai off, or re-run setup-voice.command.'); process.exit(1); }
  source = aiOut;
}

console.log('  pass 1/2: cleaning + measuring loudness...');
const m = ff(['-hide_banner', '-nostats', '-i', source, '-vn', '-af', base + ',' + ln(':print_format=json'), '-f', 'null', '-']);
if (m.status !== 0) fail(m, 'pass 1');
const jm = m.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/);
let second = ln();
if (jm) {
  const s = JSON.parse(jm[0]);
  if ([s.input_i, s.input_tp, s.input_lra, s.input_thresh, s.target_offset].every(v => Number.isFinite(Number(v))))
    second = ln(`:measured_I=${s.input_i}:measured_TP=${s.input_tp}:measured_LRA=${s.input_lra}:measured_thresh=${s.input_thresh}:offset=${s.target_offset}:linear=true`);
}
console.log('  pass 2/2: rendering' + (trim ? ' + shortening long pauses' : '') + '...');
const codec = /\.mp3$/i.test(output) ? ['-c:a', 'libmp3lame', '-b:a', '256k']
  : /\.(m4a|aac)$/i.test(output) ? ['-c:a', 'aac', '-b:a', '256k']
  : ['-c:a', 'pcm_s24le'];
const r = ff(['-y', '-hide_banner', '-loglevel', 'error', '-i', source, '-vn', '-af', base + ',' + second + trimF, '-ar', '48000', '-ac', '1', ...codec, output]);
if (r.status !== 0) fail(r, 'pass 2');
const d0 = duration(input), d1 = duration(output);
console.log(`✓ ${output}`);
console.log(`  length ${mmss(d0)} -> ${mmss(d1)}${d0 && d1 ? `  (${Math.round(d0 - d1)} s shorter)` : ''}, loudness ${target} LUFS`);
