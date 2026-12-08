#!/usr/bin/env node
// Offline voice-clone voiceover in ENGLISH: your voice sample + an English script -> polished narration in your voice.
// One-time setup: double-click setup-qwen-voice.command. Uses Qwen3-TTS 12Hz 1.7B Base (Alibaba Qwen, Apache-2.0). No Hindi.
//
//   node tools/voiceover.js --voice my-voice.mp3 --ref-text "the words you say in the first 10 s" --script my-video-short-form/my-script.md
//   node tools/voiceover.js --voice my-voice.mp3 --ref-text-file ref.txt --script story.txt out.wav --retake 4,9
//
// Steps: voice clip(s) from --voice (and optional --voice-<style>) with light cleaning ->
//        speak the script in your voice, style tags choose the clip -> join with natural pauses ->
//        gentle polish (keeps dynamics, -16 LUFS) with tools/voice-polish.js.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const AI_DIR = path.join(__dirname, 'voice-ai');
const PY = path.join(AI_DIR, '.venv-qwen', 'bin', 'python');
const READY = path.join(AI_DIR, '.venv-qwen', '.ready');
const ENHANCER_READY = path.join(AI_DIR, '.venv', '.ready');
const REF_SECONDS = 10;   // the transcript must match the clip, so the clip is cut to 10 s
const STYLE_NAMES = ['narrate', 'calm', 'warm', 'sad', 'mystery', 'dramatic', 'excited', 'angry'];

function usage(msg) {
  if (msg) console.error('✗ ' + msg + '\n');
  console.error(`Usage: node tools/voiceover.js --voice <your-voice.mp3> --ref-text "<words>" --script <script.txt|.md> [output.wav] [options]

  --voice <file>        a recording of YOUR voice: calm, clear, no music. The first ${REF_SECONDS} s (from --ref-start) are used
  --ref-start <s>       where the ${REF_SECONDS} s start in --voice (default 0)
  --ref-text "words"    the EXACT words you say in those ${REF_SECONDS} s (or --ref-text-file <file>). Without it the clone copies
                        only the timbre of your voice and sounds less like you
  --script <file>       English text. Style tags, anywhere in the text:
                          [narrate] (default) [calm] [warm] [sad] [mystery] [dramatic] [excited] [angry]
                          [pause 1.5] = silence. Blank line = paragraph pause.
  --voice-<style> <file>  optional clip of you speaking IN that emotion, e.g. --voice-sad sad.m4a (first ${REF_SECONDS} s used)
  --text-<style> "words"  the exact words in that clip, e.g. --text-sad "..."  Lines with that tag copy its delivery
                        (the model has no emotion switch: emotion comes from your clips)
  --retake 4,9          re-generate those line numbers differently (see <output>-parts/lines.txt)
  --gap <s>             silence after every sentence (default 0.3-0.55 by style). Short videos: 0.2
  --para <s>            silence at a blank line (default 0.9). Short videos: 0.45
  --temperature <x>     livelier, more varied delivery: try 1.0 to 1.2 (needs a qwen-tts version that supports it)
  --seed <n>            a different seed gives a different take of every line (default 7)
  --ref-clean light|ai|none  how the voice clips are cleaned (default light: keeps your natural tone)
  --preset <name>       final polish preset from voice-polish.js (default voiceover: keeps dynamics)
  --model <id>          default Qwen/Qwen3-TTS-12Hz-1.7B-Base. On an 8 GB Mac that runs out of memory use Qwen/Qwen3-TTS-12Hz-0.6B-Base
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
if (opt.retake && !/^\d+(,\d+)*$/.test(opt.retake)) usage('--retake must look like 4,9');
if (opt.seed && !/^\d+$/.test(opt.seed)) usage('--seed must be a whole number');
if (opt.device && !['auto', 'cpu', 'mps'].includes(opt.device)) usage('--device must be auto, cpu or mps');
const refClean = opt['ref-clean'] || 'light';
if (!['light', 'ai', 'none'].includes(refClean)) usage('--ref-clean must be light, ai or none');
let refText = opt['ref-text'] || '';
if (opt['ref-text-file']) { if (!fs.existsSync(opt['ref-text-file'])) usage(`--ref-text-file not found: ${opt['ref-text-file']}`); refText = fs.readFileSync(opt['ref-text-file'], 'utf8').trim(); }
const styleVoices = {}, styleTexts = {};
for (const k of Object.keys(opt)) {
  if (k.startsWith('voice-') && k !== 'voice-text') {
    const style = k.slice(6);
    if (!STYLE_NAMES.includes(style)) usage(`--${k}: unknown style. Use --voice-<${STYLE_NAMES.join('|')}>`);
    styleVoices[style] = path.resolve(opt[k]);
    if (!fs.existsSync(styleVoices[style])) usage(`voice file not found: ${styleVoices[style]}`);
  } else if (k.startsWith('text-')) styleTexts[k.slice(5)] = opt[k];
}
if (!refText) console.log('⚠ No --ref-text: only the timbre of your voice is copied (sounds less like you). Add --ref-text "the words you say in the first 10 s of the clip".');
const sp = path.parse(script);
const output = path.resolve(pos[0] || path.join(sp.dir, sp.name + '-voiceover.wav'));
const op = path.parse(output);
const work = path.join(op.dir, op.name + '-parts');

if (!fs.existsSync(READY)) {
  console.error(fs.existsSync(PY)
    ? '✗ Voiceover setup did not finish. Double-click setup-qwen-voice.command again (send me any error it shows).'
    : '✗ The voice model is not installed. Double-click setup-qwen-voice.command once.');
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

// 1. reference clips: cut to REF_SECONDS, light cleaning (heavy processing makes the clone sound flat/robotic).
if (refClean === 'ai' && !fs.existsSync(ENHANCER_READY)) usage('--ref-clean ai needs setup-voice.command first');
function prepareRef(name, src, start) {
  const out = path.join(work, `reference-${name}.wav`), keyFile = out + '.key';
  const key = JSON.stringify([3, src, fs.statSync(src).mtimeMs, start, refClean, REF_SECONDS]);
  if (fs.existsSync(out) && fs.existsSync(keyFile) && fs.readFileSync(keyFile, 'utf8') === key) return out;
  console.log(`  step 1: preparing voice clip "${name}" from ${path.basename(src)} (${start} s on, cleaning: ${refClean})...`);
  const cut = path.join(tmp, `cut-${name}.wav`);
  run('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(start), '-t', String(REF_SECONDS), '-i', src, '-vn', '-ac', '1', '-ar', '44100', cut], 'cutting the voice clip');
  const clean = { light: ['--ai', 'off', '--denoise', '0.5'], ai: ['--ai', 'clean'], none: ['--ai', 'off', '--denoise', '0'] }[refClean];
  run('node', [path.join(__dirname, 'voice-polish.js'), cut, out, '--preset', 'voiceover', '--max-pause', '0.4', ...clean], 'cleaning the voice clip');
  fs.writeFileSync(keyFile, key);
  checkClip(name, src, out);
  return out;
}
// a silent or tiny clip makes the model crash with "Kernel size can't be greater than actual input size"
function checkClip(name, src, out) {
  const dur = Number((spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], { encoding: 'utf8' }).stdout || '').trim()) || 0;
  const vd = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-t', String(REF_SECONDS), '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  const peak = Number(((vd.stderr || '').match(/max_volume:\s*(-?[\d.]+)/) || [])[1]);
  if (dur < 3 || (Number.isFinite(peak) && peak < -45)) {
    fs.rmSync(out, { force: true }); fs.rmSync(out + '.key', { force: true });
    console.error(`✗ The voice clip "${name}" is ${dur < 3 ? `only ${dur.toFixed(1)} s long after cleaning` : 'silent'}${Number.isFinite(peak) ? ` (loudest point ${peak} dB)` : ''}. ` +
      'The microphone probably recorded nothing: record again and pick another microphone number (the MacBook one), or check System Settings > Privacy & Security > Microphone > Terminal. ' + `File: ${src}`);
    process.exit(1);
  }
}
const ref = prepareRef('default', voice, refStart);
const styleRefs = Object.entries(styleVoices).map(([style, file]) => [style, prepareRef(style, file, 0)]);
console.log(`  step 1: voice clips ready (${['default', ...styleRefs.map(s => s[0])].join(', ')}). Check: ${ref}`);

// 2. generate the voice line by line
console.log('  step 2: speaking the script in your voice (changed lines only)...');
const raw = path.join(tmp, 'raw.wav');
const pyArgs = [path.join(AI_DIR, 'voiceover.py'), '--ref', ref, '--ref-text', refText, '--script', script, '--out', raw, '--work', work,
  '--seed', opt.seed || '7', '--device', opt.device || 'auto'];
for (const k of ['gap', 'para', 'temperature']) if (opt[k] !== undefined) { if (!(Number(opt[k]) >= 0)) usage(`--${k} must be a number`); pyArgs.push('--' + k, opt[k]); }
if (opt.model) pyArgs.push('--model', opt.model);
for (const [style, file] of styleRefs) pyArgs.push('--ref-style', `${style}=${file}`);
for (const [style, words] of Object.entries(styleTexts)) pyArgs.push('--ref-text-style', `${style}=${words}`);
if (opt.retake) pyArgs.push('--retake', opt.retake);
run(PY, pyArgs, 'voice generation');

// 3. final polish: light EQ and compression, wide loudness range so the ups and downs survive.
//    No pause trimming: pauses come from the script.
console.log('  step 3: final polish...');
run('node', [path.join(__dirname, 'voice-polish.js'), raw, output, '--preset', opt.preset || 'voiceover',
  '--ai', 'off', '--denoise', '0', '--no-trim', '--deeper', '0'], 'final polish');
console.log(`✓ ${output}`);
console.log(`  line list with start times: ${path.join(work, 'lines.txt')}`);
console.log('  a line sounds wrong? re-run the same command with --retake <line numbers>');
