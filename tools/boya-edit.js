#!/usr/bin/env node
/* =====================================================================
   BOYA-EDIT: offline voice editor for Boya BY-M11 lavalier recordings (mp3 / wav in, wav / mp3 out).
     node tools/boya-edit.js <input.mp3|wav> [output] [options]

   Steps (in this order):
     1. SCAN + TIGHTEN  every pause longer than --gap is shortened to --gap seconds (tools/tighten.js),
                        each cut is an equal-power cross-fade of --fade seconds, so lines join smoothly (no clicks).
     2. High-pass       85 Hz, 12 dB/oct  (--hp 90, --hp-slope 24 for steeper)
     3. Noise           subtle noise reduction 8 dB (--nr 6..10), or --gate for a soft gate (-45 dB, 150 ms release)
     4. EQ              -2.5 dB @ 285 Hz (Q 1.5), +2 dB @ 4 kHz (Q 1.2), +2 dB high shelf @ 9 kHz
     5. De-esser        5.5-7.5 kHz band is compressed (about -3 to -4 dB on harsh S / Sh / Ch)
     6. Compressor      -17 dB threshold, 3:1, attack 12 ms, release 110 ms, +4 dB makeup
     7. Loudness        2-pass loudnorm to -14 LUFS integrated, true peak ceiling -1.0 dBTP
   Everything runs locally. Needs ffmpeg (brew install ffmpeg).

   Options:
     --gap <s>        longest pause kept between lines (default 0.35)
     --tightdb <dB>   level under which audio counts as silence (default -35; raised automatically for noisy rooms)
     --fade <s>       cross-fade length at every cut (default 0.020)
     --no-tighten     skip pause removal
     --hp <Hz>        high-pass frequency, 80..90 (default 85)      --hp-slope 12|24 (default 12)
     --nr <dB>        noise reduction 6..10 (default 8)             --gate  use soft gate instead of noise reduction
     --target <LUFS>  loudness target (default -14)                 --tp <dBTP> true peak ceiling (default -1.0)
     --dry-run        print the ffmpeg filter chain and exit
     --selftest       check the filter chain and the pause logic
   ===================================================================== */
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const T = require('./tighten.js');

const num = (v, name, lo, hi) => { const n = Number(v); if (!Number.isFinite(n) || n < lo || n > hi) die(`--${name} must be a number between ${lo} and ${hi}`); return n; };
function die(msg) { console.error('✗ ' + msg); process.exit(1); }

/* ---------- settings ---------- */
const DEFAULT = { gap: 0.35, tightdb: -35, fade: 0.02, tighten: true, hp: 85, slope: 12, nr: 8, gate: false, target: -14, tp: -1.0 };
function parseArgs(argv) {
  const o = { ...DEFAULT }, pos = [], flags = new Set(['no-tighten', 'gate', 'dry-run', 'selftest']);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { pos.push(a); continue; }
    const k = a.slice(2);
    if (flags.has(k)) { o[k] = true; continue; }
    const v = argv[++i]; if (v === undefined) die(`${a} needs a value`);
    switch (k) {
      case 'gap': o.gap = num(v, k, 0.05, 3); break;
      case 'tightdb': o.tightdb = num(v, k, -60, -15); break;
      case 'fade': o.fade = num(v, k, 0.005, 0.1); break;
      case 'hp': o.hp = num(v, k, 80, 90); break;
      case 'hp-slope': o.slope = [12, 24].includes(Number(v)) ? Number(v) : die('--hp-slope must be 12 or 24'); break;
      case 'nr': o.nr = num(v, k, 6, 10); break;
      case 'target': o.target = num(v, k, -30, -9); break;
      case 'tp': o.tp = num(v, k, -3, 0); break;
      default: die(`unknown option ${a}`);
    }
  }
  if (o['no-tighten']) o.tighten = false;
  return { o, pos };
}

/* ---------- ffmpeg filter chain (before loudness normalisation) ---------- */
const lin = db => Math.pow(10, db / 20);
function chain(o) {
  const f = [];
  f.push(`highpass=f=${o.hp}:poles=2`);                                   // 12 dB/oct
  if (o.slope === 24) f.push(`highpass=f=${o.hp}:poles=2`);               // two stages = 24 dB/oct
  if (o.gate) f.push(`agate=threshold=${lin(-45).toFixed(5)}:ratio=2:attack=10:release=150:range=${lin(-12).toFixed(3)}:knee=3`);
  else f.push(`afftdn=nr=${o.nr}:nf=-50:tn=1`);                           // subtle, avoids the robotic/underwater sound
  f.push('equalizer=f=285:t=q:w=1.5:g=-2.5');                             // boxy / muddy lavalier resonance
  f.push('equalizer=f=4000:t=q:w=1.2:g=2');                               // vocal presence
  f.push('highshelf=f=9000:g=2');                                         // air
  // de-esser: split into <5.5k | 5.5-7.5k | >7.5k, compress only the middle band, then sum (phase-aligned crossover)
  const head = f.join(',');
  const mid = `[mid]acompressor=threshold=${lin(-28).toFixed(5)}:ratio=2:attack=3:release=60:knee=3[midc]`;
  const tail = ['[lo][midc][hi]amix=inputs=3:normalize=0',
    `acompressor=threshold=${lin(-17).toFixed(5)}:ratio=3:attack=12:release=110:makeup=${lin(4).toFixed(4)}:knee=3`,
    'alimiter=limit=0.89:level=false'].join(',');                          // limiter catches peaks before loudnorm
  return `${head},acrossover=split='5500 7500':order=4th[lo][mid][hi];${mid};${tail}`;
}
const loud = (o, extra = '') => `loudnorm=I=${o.target}:TP=${o.tp}:LRA=11${extra}`;

/* ---------- run ---------- */
function ffmpeg(args) { return spawnSync('ffmpeg', args, { encoding: 'utf8', maxBuffer: 1 << 26 }); }
const secs = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

function main() {
  const { o, pos } = parseArgs(process.argv.slice(2));
  if (o.selftest) return selftest();
  if (o['dry-run']) { console.log(chain(o) + ',' + loud(o)); return; }
  if (!pos.length) { console.log('Usage: node tools/boya-edit.js <input.mp3|wav> [output.wav|mp3] [options]   (see top of tools/boya-edit.js)'); process.exit(1); }
  const input = path.resolve(pos[0]);
  if (!fs.existsSync(input)) die('input not found: ' + input);
  if (spawnSync('ffmpeg', ['-version']).status !== 0) die('ffmpeg is not installed. Run: brew install ffmpeg');
  const pr = path.parse(input), output = path.resolve(pos[1] || path.join(pr.dir, pr.name + '-edited.wav'));
  if (output === input) die('output must be a different file than the input');
  const codec = /\.mp3$/i.test(output) ? ['-c:a', 'libmp3lame', '-b:a', '256k'] : ['-c:a', 'pcm_s24le'];

  console.log(`Boya edit: ${path.basename(input)}`);
  const d = T.decode(input); if (!d.ok) die(d.error);
  let x = d.x;
  const before = x.length / T.SR;
  if (o.tighten) {
    console.log(`  step 1: scanning pauses (keep at most ${o.gap} s, ${o.fade * 1000} ms cross-fades)...`);
    const r = T.tightenSamples(x, T.SR, { maxgap: o.gap, db: o.tightdb, xf: o.fade });
    x = r.out;
    console.log(`          ${r.stats.nCuts} pauses shortened, ${(r.stats.before - r.stats.after).toFixed(1)} s removed (longest was ${r.stats.longest.toFixed(1)} s)`);
    r.cuts.slice(0, 40).forEach(c => console.log(`            at ${c.at.toFixed(2)} s: ${c.from.toFixed(2)} s -> ${c.to.toFixed(2)} s`));
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'boya-edit-')), raw = path.join(tmp, 'in.f32');
  process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
  fs.writeFileSync(raw, Buffer.from(x.buffer, x.byteOffset, x.byteLength));
  const src = ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', String(T.SR), '-ac', '1', '-i', raw];
  const graph = (ln) => chain(o) + ',' + ln;

  console.log('  step 2: cleaning + EQ + de-ess + compression, measuring loudness (pass 1/2)...');
  const m = ffmpeg([...src, '-af', graph(loud(o, ':print_format=json')), '-f', 'null', '-']);
  if (m.status !== 0) { console.error((m.stderr || '').split('\n').slice(-15).join('\n')); die('ffmpeg failed in pass 1'); }
  const jm = (m.stderr || '').match(/\{[^{}]*"input_i"[^{}]*\}/);
  let second = loud(o);
  if (jm) {
    const s = JSON.parse(jm[0]);
    if ([s.input_i, s.input_tp, s.input_lra, s.input_thresh, s.target_offset].every(v => Number.isFinite(Number(v))))
      second = loud(o, `:measured_I=${s.input_i}:measured_TP=${s.input_tp}:measured_LRA=${s.input_lra}:measured_thresh=${s.input_thresh}:offset=${s.target_offset}:linear=true`);
  }
  console.log(`  step 3: loudness ${o.target} LUFS, true peak ${o.tp} dBTP (pass 2/2)...`);
  const r2 = ffmpeg(['-y', '-hide_banner', '-loglevel', 'error', '-f', 'f32le', '-ar', String(T.SR), '-ac', '1', '-i', raw, '-af', graph(second), '-ar', '48000', ...codec, output]);
  if (r2.status !== 0) { console.error((r2.stderr || '').split('\n').slice(-15).join('\n')); die('ffmpeg failed in pass 2'); }
  console.log(`✓ ${output}\n  length ${secs(before)} -> ${secs(x.length / T.SR)}`);
}

/* ---------- self-test: no ffmpeg needed ---------- */
function selftest() {
  let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
  const c = chain(DEFAULT);
  ok(/highpass=f=85/.test(c), 'high-pass 85 Hz');
  ok(/afftdn=nr=8/.test(c), 'noise reduction 8 dB');
  ok(/equalizer=f=285:t=q:w=1.5:g=-2.5/.test(c) && /equalizer=f=4000:t=q:w=1.2:g=2/.test(c) && /highshelf=f=9000:g=2/.test(c), 'EQ bands');
  ok(/acrossover=split='5500 7500'/.test(c), 'de-esser band 5.5-7.5 kHz');
  ok(/ratio=3:attack=12:release=110:makeup=1\.5849/.test(c), 'compressor 3:1, 12 ms, 110 ms, +4 dB');
  ok(/loudnorm=I=-14:TP=-1/.test(chain(DEFAULT) + ',' + loud(DEFAULT)), 'loudnorm -14 LUFS, -1 dBTP');
  ok(/agate=threshold=0\.00562:.*release=150/.test(chain({ ...DEFAULT, gate: true })), 'gate option: -45 dB, 150 ms');
  console.log(c);
  console.log(bad ? `\n${bad} check(s) failed` : '\nall boya-edit checks passed'); process.exit(bad ? 1 : 0);
}

main();
