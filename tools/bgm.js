/* Background-music helper for render3.js (engine3 videos).
   Takes YOUR track from music/ (or --music <part of file name>) and makes a ready-to-mix WAV exactly as long as the video:
     - loops the track as many times as needed; every join is a 3 s equal-power cross-fade (no click, no jump)
     - levels it (loudnorm to about -23 LUFS, i.e. well below your voice at -16 LUFS)
     - 2 s fade-in at the start, 4 s fade-out at the end
   Used by tools/render3.js. Can also be run alone:  node tools/bgm.js <seconds> [part-of-file-name]   (writes music/.bgm-test.wav) */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const MDIR = path.join(__dirname, '..', 'music'), AUDIO = /\.(mp3|m4a|wav|aac|ogg|opus|flac|aif|aiff)$/i;

function findTrack(want) {
  if (want === false) return null;
  let files = []; try { files = fs.readdirSync(MDIR).filter(f => AUDIO.test(f) && !f.startsWith('.')).sort(); } catch (e) { }
  if (want && want !== true) return files.find(f => f.toLowerCase().includes(String(want).toLowerCase())) || null;
  return files[0] || null;
}
function probe(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const d = parseFloat(String(r.stdout || '')); return d > 0 ? d : null;
}
/* returns { copies, xfade } or throws */
function make(track, dur, outWav, o = {}) {
  const L = probe(track); if (!L) throw new Error('cannot read the length of ' + track);
  const X = Math.max(0.5, Math.min(o.xfade || 3, L / 4)), LUFS = o.lufs || -23;
  const copies = L >= dur ? 1 : Math.ceil((dur - X) / (L - X));
  const inputs = []; for (let i = 0; i < copies; i++) inputs.push('-i', track);
  const prep = i => `[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[s${i}]`;
  let f = []; for (let i = 0; i < copies; i++) f.push(prep(i));
  let last = 's0';
  for (let i = 1; i < copies; i++) { f.push(`[${last}][s${i}]acrossfade=d=${X}:c1=qsin:c2=qsin[x${i}]`); last = 'x' + i; }
  const fin = Math.min(2, dur / 4), fout = Math.min(4, dur / 3);
  f.push(`[${last}]atrim=0:${dur.toFixed(3)},asetpts=PTS-STARTPTS,loudnorm=I=${LUFS}:TP=-3:LRA=7,afade=t=in:d=${fin},afade=t=out:st=${(dur - fout).toFixed(3)}:d=${fout},apad=whole_dur=${dur.toFixed(3)},atrim=0:${dur.toFixed(3)}[bgm]`);
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', f.join(';'), '-map', '[bgm]', '-ar', '48000', '-ac', '2', outWav], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + (r.stderr || '').slice(0, 400));
  return { copies, xfade: X, trackLen: L };
}
module.exports = { findTrack, make, probe, MDIR };

if (require.main === module) {
  const dur = parseFloat(process.argv[2]), want = process.argv[3] || null;
  if (!(dur > 0)) { console.log('Usage: node tools/bgm.js <seconds> [part-of-file-name]'); process.exit(1); }
  const name = findTrack(want); if (!name) { console.log('No track in music/'); process.exit(1); }
  const out = path.join(MDIR, '.bgm-test.wav'), r = make(path.join(MDIR, name), dur, out);
  console.log(`✓ ${out}  (${name}, ${r.trackLen.toFixed(1)} s x ${r.copies} copies, ${r.xfade}s cross-fades)`);
}
