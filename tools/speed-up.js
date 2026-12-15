#!/usr/bin/env node
// Speed up a slow, clear voice recording without changing the pitch.
//
//   node tools/speed-up.js recording.mp3                 -> recording-fast.mp3 (1.15x)
//   node tools/speed-up.js recording.mp3 --speed 1.25    -> 25% faster
//   node tools/speed-up.js recording.wav -o out.wav
//   node tools/speed-up.js a.mp3 b.mp3 --speed 1.1       -> several files at once
//
// Uses ffmpeg. If your ffmpeg has the "rubberband" filter it is used (best quality),
// otherwise ffmpeg's "atempo" filter (also keeps pitch, fine up to about 1.5x).
// Tip: run this on the raw recording first, then run voice-polish.js on the result.

const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const HELP = `Speed up audio without changing pitch.

Usage: node tools/speed-up.js <audio> [more files] [options]

Options:
  --speed <x>    speed factor, 0.5..3 (default 1.15 = 15% faster)
  -o <file>      output file (single input only; default <name>-fast.<ext>)
  --dry-run      print the ffmpeg command and exit`;

const args = process.argv.slice(2);
if (!args.length || args.includes('-h') || args.includes('--help')) { console.log(HELP); process.exit(args.length ? 0 : 1); }

let speed = 1.15, out = null, dry = false;
const files = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--speed') speed = parseFloat(args[++i]);
  else if (a === '-o') out = args[++i];
  else if (a === '--dry-run') dry = true;
  else if (a.startsWith('-')) { console.error('✗ unknown option ' + a); process.exit(1); }
  else files.push(a);
}
if (!(speed >= 0.5 && speed <= 3)) { console.error('✗ --speed must be a number between 0.5 and 3'); process.exit(1); }
if (!files.length) { console.error('✗ no input file'); process.exit(1); }
if (out && files.length > 1) { console.error('✗ -o works with a single input file only'); process.exit(1); }

if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('✗ ffmpeg missing. Run: brew install ffmpeg'); process.exit(1); }
const filters = spawnSync('ffmpeg', ['-hide_banner', '-filters'], { encoding: 'utf8' }).stdout || '';
const hasRubberband = /\brubberband\b/.test(filters);

// atempo accepts 0.5..2 per instance, so chain for larger values.
function atempoChain(x) {
  const parts = [];
  while (x > 2) { parts.push('atempo=2'); x /= 2; }
  parts.push('atempo=' + x.toFixed(5));
  return parts.join(',');
}
const filter = hasRubberband ? `rubberband=tempo=${speed}:pitch=1` : atempoChain(speed);

let failed = 0;
for (const input of files) {
  if (!fs.existsSync(input)) { console.error('✗ not found: ' + input); failed++; continue; }
  const p = path.parse(input);
  const output = out || path.join(p.dir, `${p.name}-fast${p.ext || '.wav'}`);
  if (path.resolve(output) === path.resolve(input)) { console.error('✗ output would overwrite the input'); failed++; continue; }
  const ffArgs = ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-vn', '-filter:a', filter];
  if (/\.mp3$/i.test(output)) ffArgs.push('-codec:a', 'libmp3lame', '-q:a', '2');
  ffArgs.push(output);
  if (dry) { console.log('ffmpeg ' + ffArgs.map((s) => (/\s/.test(s) ? JSON.stringify(s) : s)).join(' ')); continue; }
  const r = spawnSync('ffmpeg', ffArgs, { encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stderr); console.error('✗ ffmpeg failed for ' + input); failed++; continue; }
  console.log(`✓ ${input} -> ${output}  (${speed}x, ${hasRubberband ? 'rubberband' : 'atempo'})`);
}
process.exit(failed ? 1 : 0);
