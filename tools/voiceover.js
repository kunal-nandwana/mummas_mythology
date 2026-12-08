#!/usr/bin/env node
// Offline voice-clone voiceover: your voice sample + a Hindi/English script -> polished narration.
// One-time setup: double-click setup-voiceover.command. Uses Chatterbox Multilingual V3 (MIT).
//
//   node tools/voiceover.js --voice my-voice.mp3 --script valmiki-ratnakar-short-form/my-script.md
//   node tools/voiceover.js --voice my-voice.mp3 --script story.txt out.wav --retake 4,9
//
// Steps: cut a 12 s clean reference from --voice -> clean it (AI enhancer if installed) ->
//        generate each sentence in your voice with the style tags -> join with natural pauses ->
//        polish (EQ, compression, -16 LUFS) with tools/voice-polish.js.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const AI_DIR = path.join(__dirname, 'voice-ai');
const PY = path.join(AI_DIR, '.venv-tts', 'bin', 'python');
const READY = path.join(AI_DIR, '.venv-tts', '.ready');
const ENHANCER_READY = path.join(AI_DIR, '.venv', '.ready');

function usage(msg) {
  if (msg) console.error('✗ ' + msg + '\n');
  console.error(`Usage: node tools/voiceover.js --voice <your-voice.mp3> --script <script.txt|.md> [output.wav] [options]

  --voice <file>        a recording of YOUR voice: calm, clear, no music, at least 12 s
  --ref-start <s>       where the best 12 s of --voice starts (default 0)
  --script <file>       Hindi and/or English text. Style tags, anywhere in the text:
                          [narrate] (default) [calm] [warm] [sad] [mystery] [dramatic] [excited] [angry]
                          [pause 1.5] = silence. Blank line = paragraph pause.
  --lang auto|hi|en     language (default auto: Devanagari = Hindi, else English)
  --retake 4,9          re-generate those line numbers differently (see <output>-parts/lines.txt)
  --seed <n>            a different seed gives a different take of every line (default 7)
  --preset <name>       final polish preset from voice-polish.js (default natural)
  --device auto|cpu|mps`);
  process.exit(1);
}

// ---- args
const args = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-h' || a === '--help') usage();
  if (a.startsWith('--')) { opt[a.slice(2)] = args[++i]; if (opt[a.slice(2)] === undefined) usage(`${a} needs a value`); }
  else pos.push(a);
}
if (!opt.voice || !opt.script) usage('--voice and --script are required');
const voice = path.resolve(opt.voice), script = path.resolve(opt.script);
if (!fs.existsSync(voice)) usage(`voice file not found: ${voice}`);
if (!fs.existsSync(script)) usage(`script not found: ${script}`);
const refStart = Number(opt['ref-start'] || 0);
if (!Number.isFinite(refStart) || refStart < 0) usage('--ref-start must be seconds, e.g. 5');
if (opt.lang && !['auto', 'hi', 'en'].includes(opt.lang)) usage('--lang must be auto, hi or en');
if (opt.retake && !/^\d+(,\d+)*$/.test(opt.retake)) usage('--retake must look like 4,9');
if (opt.seed && !/^\d+$/.test(opt.seed)) usage('--seed must be a whole number');
if (opt.device && !['auto', 'cpu', 'mps'].includes(opt.device)) usage('--device must be auto, cpu or mps');
const sp = path.parse(script);
const output = path.resolve(pos[0] || path.join(sp.dir, sp.name + '-voiceover.wav'));
const op = path.parse(output);
const work = path.join(op.dir, op.name + '-parts');

if (!fs.existsSync(READY)) {
  console.error(fs.existsSync(PY)
    ? '✗ Voiceover setup did not finish. Double-click setup-voiceover.command again (send me any error it shows).'
    : '✗ Voiceover tool is not installed. Double-click setup-voiceover.command once.');
  process.exit(1);
}
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('✗ ffmpeg missing. Run: brew install ffmpeg'); process.exit(1); }

const run = (cmd, a, what) => {
  const r = spawnSync(cmd, a, { stdio: 'inherit' });
  if (r.status !== 0) { console.error(`✗ ${what} failed (see above).`); process.exit(1); }
};
fs.mkdirSync(work, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voiceover-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));

console.log(`Voiceover: ${path.basename(script)} in the voice of ${path.basename(voice)}`);

// 1. reference clip: 12 s from --voice, cleaned. Kept in the parts folder so re-runs reuse it.
const ref = path.join(work, 'reference.wav');
const refKey = path.join(work, 'reference.key');
const key = JSON.stringify([voice, fs.statSync(voice).mtimeMs, refStart, fs.existsSync(ENHANCER_READY)]);
if (!fs.existsSync(ref) || !fs.existsSync(refKey) || fs.readFileSync(refKey, 'utf8') !== key) {
  console.log(`  step 1: preparing your voice reference (12 s from ${refStart} s)...`);
  const cut = path.join(tmp, 'cut.wav');
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(refStart), '-t', '12', '-i', voice, '-vn', '-ac', '1', '-ar', '44100', cut], 'cutting the reference');
  run('node', [path.join(__dirname, 'voice-polish.js'), cut, ref, '--preset', 'natural', '--no-trim',
    '--ai', fs.existsSync(ENHANCER_READY) ? 'full' : 'off'], 'cleaning the reference');
  fs.writeFileSync(refKey, key);
} else console.log('  step 1: voice reference ready (cached)');

// 2. generate the voice line by line
console.log('  step 2: speaking the script in your voice (changed lines only)...');
const raw = path.join(tmp, 'raw.wav');
const pyArgs = [path.join(AI_DIR, 'voiceover.py'), '--ref', ref, '--script', script, '--out', raw, '--work', work,
  '--lang', opt.lang || 'auto', '--seed', opt.seed || '7', '--device', opt.device || 'auto'];
if (opt.retake) pyArgs.push('--retake', opt.retake);
run(PY, pyArgs, 'voice generation');

// 3. final polish: tone, compression, loudness. No pause trimming: pauses are set by the script.
console.log('  step 3: final polish...');
run('node', [path.join(__dirname, 'voice-polish.js'), raw, output, '--preset', opt.preset || 'natural',
  '--ai', 'off', '--denoise', '0', '--no-trim', '--deeper', '0'], 'final polish');
console.log(`✓ ${output}`);
console.log(`  line list with start times: ${path.join(work, 'lines.txt')}`);
console.log('  a line sounds wrong? re-run the same command with --retake <line numbers>');
