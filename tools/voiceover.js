#!/usr/bin/env node
// Offline voice-clone voiceover: your voice sample + a Hindi/English script -> polished narration.
// One-time setup: double-click setup-voiceover.command. Uses Chatterbox Multilingual V3 (MIT).
//
//   node tools/voiceover.js --voice my-voice.mp3 --script valmiki-ratnakar-short-form/my-script.md
//   node tools/voiceover.js --voice my-voice.mp3 --script story.txt out.wav --retake 4,9
//
// Steps: voice clip(s) from --voice (and optional --voice-<style>) with light cleaning ->
//        speak the script in your voice, style tags -> emotion settings, sentences of one style together ->
//        join with natural pauses -> gentle polish (keeps dynamics, -16 LUFS) with tools/voice-polish.js.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const AI_DIR = path.join(__dirname, 'voice-ai');

const ENGINE_DIRS = { chatterbox: '.venv-tts', qwen: '.venv-qwen' };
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
  --emotion <x>         scale all emotion: 1.3 = stronger ups and downs, 0.8 = softer (default 1.0)
  --voice-<style> <file>  optional clip of you speaking IN that emotion, e.g. --voice-sad sad.m4a
                        --voice-dramatic drama.m4a. Lines with that tag copy its delivery (biggest emotion boost)
  --ref-clean light|ai|none  how the voice clips are cleaned (default light: keeps your natural tone)
  --preset <name>       final polish preset from voice-polish.js (default voiceover: keeps dynamics)
  --device auto|cpu|mps
  --engine chatterbox|qwen  voice model (default chatterbox: Hindi + English). qwen = Qwen3-TTS 1.7B Base,
                        English (and 9 other languages, NOT Hindi). One-time setup: setup-qwen-voice.command
  --ref-text "words"    (qwen) the exact words you say in the first 10 s of --voice (from --ref-start). Needed for a good clone.
  --text-<style> "words"  (qwen) the exact words in that style's clip, e.g. --voice-sad sad.m4a --text-sad "..."
  --qwen-model <id>     (qwen) default Qwen/Qwen3-TTS-12Hz-1.7B-Base; on an 8 GB Mac use Qwen/Qwen3-TTS-12Hz-0.6B-Base if 1.7B runs out of memory`);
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
const engine = opt.engine || 'chatterbox';
if (!ENGINE_DIRS[engine]) usage('--engine must be chatterbox or qwen');
const PY = path.join(AI_DIR, ENGINE_DIRS[engine], 'bin', 'python');
const READY = path.join(AI_DIR, ENGINE_DIRS[engine], '.ready');
const styleTexts = {};
for (const k of Object.keys(opt).filter(k => k.startsWith('text-'))) styleTexts[k.slice(5)] = opt[k];
if (engine === 'qwen' && !opt['ref-text']) console.log('⚠ No --ref-text: Qwen will copy only the timbre of your voice (sounds less like you). Add --ref-text "the words you say in the first 10 s of the clip".');
const voice = path.resolve(opt.voice), script = path.resolve(opt.script);
if (!fs.existsSync(voice)) usage(`voice file not found: ${voice}`);
if (!fs.existsSync(script)) usage(`script not found: ${script}`);
const refStart = Number(opt['ref-start'] || 0);
if (!Number.isFinite(refStart) || refStart < 0) usage('--ref-start must be seconds, e.g. 5');
if (opt.lang && !['auto', 'hi', 'en'].includes(opt.lang)) usage('--lang must be auto, hi or en');
if (opt.retake && !/^\d+(,\d+)*$/.test(opt.retake)) usage('--retake must look like 4,9');
if (opt.seed && !/^\d+$/.test(opt.seed)) usage('--seed must be a whole number');
if (opt.device && !['auto', 'cpu', 'mps'].includes(opt.device)) usage('--device must be auto, cpu or mps');
if (opt.emotion !== undefined && !(Number(opt.emotion) >= 0.3 && Number(opt.emotion) <= 2)) usage('--emotion must be between 0.3 and 2');
const refClean = opt['ref-clean'] || 'light';
if (!['light', 'ai', 'none'].includes(refClean)) usage('--ref-clean must be light, ai or none');
const STYLE_NAMES = ['narrate', 'calm', 'warm', 'sad', 'mystery', 'dramatic', 'excited', 'angry'];
const styleVoices = {};
for (const k of Object.keys(opt).filter(k => k.startsWith('voice-') && k !== 'voice-text')) {
  const style = k.slice(6);
  if (!STYLE_NAMES.includes(style)) usage(`--${k}: unknown style. Use --voice-<${STYLE_NAMES.join('|')}>`);
  styleVoices[style] = path.resolve(opt[k]);
  if (!fs.existsSync(styleVoices[style])) usage(`voice file not found: ${styleVoices[style]}`);
}
const sp = path.parse(script);
const output = path.resolve(pos[0] || path.join(sp.dir, sp.name + '-voiceover.wav'));
const op = path.parse(output);
const work = path.join(op.dir, op.name + '-parts');

if (!fs.existsSync(READY)) {
  console.error(fs.existsSync(PY)
    ? `✗ Voiceover setup did not finish. Double-click ${engine === 'qwen' ? 'setup-qwen-voice.command' : 'setup-voiceover.command'} again (send me any error it shows).`
    : `✗ This voice engine is not installed. Double-click ${engine === 'qwen' ? 'setup-qwen-voice.command' : 'setup-voiceover.command'} once.`);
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

// 1. reference clips. The model only listens to the first ~10 s, so long gaps are squeezed out to fill
//    those seconds with speech. Cleaning is light by default: heavy processing makes the clone sound flat/robotic.
if (refClean === 'ai' && !fs.existsSync(ENHANCER_READY)) usage('--ref-clean ai needs setup-voice.command first');
function prepareRef(name, src, start) {
  const out = path.join(work, `reference-${name}.wav`), keyFile = out + '.key';
  const refSec = engine === 'qwen' ? 10 : 20;   // qwen: the transcript must match the clip, so it is cut to 10 s
  const key = JSON.stringify([2, src, fs.statSync(src).mtimeMs, start, refClean, refSec]);
  if (fs.existsSync(out) && fs.existsSync(keyFile) && fs.readFileSync(keyFile, 'utf8') === key) return out;
  console.log(`  step 1: preparing voice clip "${name}" from ${path.basename(src)} (${start} s on, cleaning: ${refClean})...`);
  const cut = path.join(tmp, `cut-${name}.wav`);
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(start), '-t', String(refSec), '-i', src, '-vn', '-ac', '1', '-ar', '44100', cut], 'cutting the voice clip');
  const clean = { light: ['--ai', 'off', '--denoise', '0.5'], ai: ['--ai', 'clean'], none: ['--ai', 'off', '--denoise', '0'] }[refClean];
  run('node', [path.join(__dirname, 'voice-polish.js'), cut, out, '--preset', 'voiceover', '--max-pause', '0.4', ...clean], 'cleaning the voice clip');
  fs.writeFileSync(keyFile, key);
  return out;
}
const ref = prepareRef('default', voice, refStart);
const styleRefs = Object.entries(styleVoices).map(([style, file]) => [style, prepareRef(style, file, 0)]);
console.log(`  step 1: voice clips ready (${['default', ...styleRefs.map(s => s[0])].join(', ')}). Check: ${ref}`);

// 2. generate the voice line by line
console.log('  step 2: speaking the script in your voice (changed lines only)...');
const raw = path.join(tmp, 'raw.wav');
const pyArgs = [path.join(AI_DIR, 'voiceover.py'), '--ref', ref, '--script', script, '--out', raw, '--work', work,
  '--lang', opt.lang || 'auto', '--seed', opt.seed || '7', '--device', opt.device || 'auto', '--emotion', opt.emotion || '1'];
for (const [style, file] of styleRefs) pyArgs.push('--ref-style', `${style}=${file}`);
if (opt.retake) pyArgs.push('--retake', opt.retake);
if (engine === 'qwen') {
  pyArgs.push('--engine', 'qwen', '--ref-text', opt['ref-text'] || '');
  if (opt['qwen-model']) pyArgs.push('--qwen-model', opt['qwen-model']);
  for (const [style, words] of Object.entries(styleTexts)) pyArgs.push('--ref-text-style', `${style}=${words}`);
}
run(PY, pyArgs, 'voice generation');

// 3. final polish: light EQ and compression, wide loudness range so the ups and downs survive.
//    No pause trimming: pauses come from the script.
console.log('  step 3: final polish...');
run('node', [path.join(__dirname, 'voice-polish.js'), raw, output, '--preset', opt.preset || 'voiceover',
  '--ai', 'off', '--denoise', '0', '--no-trim', '--deeper', '0'], 'final polish');
console.log(`✓ ${output}`);
console.log(`  line list with start times: ${path.join(work, 'lines.txt')}`);
console.log('  a line sounds wrong? re-run the same command with --retake <line numbers>');
