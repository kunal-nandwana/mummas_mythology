#!/usr/bin/env node
/* RECORD YOUR VOICEOVER, line by line, in your real voice (no AI voice).
     node tools/record-script.js <script.txt|my-script.md>        (record-voice.command picks the script for you)
   Chrome opens a teleprompter: one line at a time, big text, with a delivery hint from the script's style tags
   ([calm] [sad] [dramatic] ...). Your mic is recorded raw (Chrome's echo/noise/auto-gain processing is OFF, it makes
   voices sound robotic). Redo any line as often as you like. "Build" joins your takes with the script's pauses and
   polishes them with tools/voice-polish.js -> <script>-recorded.wav + <script>-recorded-lines.txt (start times).
   Keys: SPACE = record / stop · P = play this take · LEFT/RIGHT = previous / next line.
   Takes are saved at once in <script>-takes/ (one file per line text), so you can stop and continue another day,
   and editing one line in the script only asks you to re-record that line. Everything stays on this Mac. */
const fs = require('fs'), path = require('path'), http = require('http'), crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');

const STYLES = {
  narrate:  ['#8fb3ff', 'सहज कहानी', 'Natural storytelling, as if telling a friend. Let the voice rise and fall.'],
  calm:     ['#7fd1b9', 'शांत, धीमे', 'Calm and slow. Soft voice, unhurried, relaxed breath.'],
  warm:     ['#ffc27a', 'प्यार से', 'Warm and gentle, a small smile in the voice.'],
  sad:      ['#9aa6c8', 'दुख के साथ', 'Slow and heavy. Let the voice drop at the end of the line. Pause before the key word.'],
  mystery:  ['#c59bff', 'रहस्य', 'Slower and lower, almost telling a secret. Stretch the important words.'],
  dramatic: ['#ff7a7a', 'ज़ोर और ठहराव', 'Strong and firm. Short pause before the key words, land the last word hard.'],
  excited:  ['#ffe15a', 'उत्साह', 'Faster and brighter, more energy, voice goes up.'],
  angry:    ['#ff5a3c', 'गुस्सा', 'Sharp and strong, but controlled. Bite the consonants.'],
};
const PARAGRAPH_PAUSE = 0.8, SENTENCE_GAP = 0.35, QUESTION_GAP = 0.45, MAX_LINE = 160;

/* Script -> recording units. One script line = one unit (natural to read); a line longer than MAX_LINE is split
   into sentences. Tags: [style] (applies onward; mid-line starts a new unit) and [pause s] (silence before). */
function parseScript(src) {
  const units = []; let style = 'narrate', pause = 0;
  const push = (text) => {
    text = text.replace(/\s+/g, ' ').trim(); if (!text) return;
    const parts = text.length > MAX_LINE ? text.split(/(?<=[।!?.])\s+/) : [text];
    for (const t of parts) if (t.trim()) {
      units.push({ text: t.trim(), style, pauseBefore: units.length ? pause : 0, id: crypto.createHash('sha1').update(t.trim()).digest('hex').slice(0, 12) });
      pause = 0;
    }
  };
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) { if (units.length) pause = Math.max(pause, PARAGRAPH_PAUSE); continue; }
    if (line.startsWith('#') || line.startsWith('|')) continue;
    let buf = '';
    for (const tok of line.split(/(\[[a-zA-Z]+(?:\s+[\d.]+)?\])/)) {
      const m = tok.match(/^\[([a-zA-Z]+)(?:\s+([\d.]+))?\]$/);
      if (!m) { buf += tok; continue; }
      const tag = m[1].toLowerCase();
      if (tag === 'pause') { push(buf); buf = ''; pause += Math.min(5, Number(m[2] || 1)); }
      else if (STYLES[tag]) { push(buf); buf = ''; style = tag; }
      else throw new Error(`unknown tag [${tag}] in the script. Use ${Object.keys(STYLES).join(', ')} or [pause 1.5]`);
    }
    push(buf);
  }
  units.forEach((u, i) => (u.n = i + 1));
  return units;
}
module.exports = { parseScript };
if (require.main !== module) return;

// ---- setup
const scriptArg = process.argv[2];
if (!scriptArg || !fs.existsSync(scriptArg)) { console.error('Usage: node tools/record-script.js <script.txt|my-script.md>'); process.exit(1); }
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('✗ ffmpeg missing. Run: brew install ffmpeg'); process.exit(1); }
const SCRIPT = path.resolve(scriptArg), SP = path.parse(SCRIPT);
const TAKES = path.join(SP.dir, SP.name + '-takes');
const OUT = path.join(SP.dir, SP.name + '-recorded.wav');
const LINES = path.join(SP.dir, SP.name + '-recorded-lines.txt');
const SRT = path.join(SP.dir, SP.name + '-recorded.srt'), MP3 = path.join(SP.dir, SP.name + '-recorded.mp3');
const srtTime = (s) => { const ms = Math.round(s * 1000), p = (n, w = 2) => String(n).padStart(w, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.mkdirSync(TAKES, { recursive: true });
const AI_READY = fs.existsSync(path.join(__dirname, 'voice-ai', '.venv', '.ready'));
const units = () => parseScript(fs.readFileSync(SCRIPT, 'utf8'));   // re-read: edits to the script show up on reload
try { units(); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }

const takeWav = (id) => path.join(TAKES, id + '.wav');
const takeMeta = (id) => path.join(TAKES, id + '.json');
const meta = (id) => { try { return JSON.parse(fs.readFileSync(takeMeta(id), 'utf8')); } catch (e) { return null; } };

function ff(args) { return spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); }
function probeDur(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return Number((r.stdout || '').trim()) || 0;
}

/* Trim the silence before and after the speech. The threshold follows the file's own loudness (35 dB under the
   peak, kept between -50 and -32 dB). A fixed -50 dB never trimmed anything on a mic with room noise or hiss,
   so the wait before speaking and after finishing stayed in every take and made the gaps between lines too long. */
function trimFilter(file) {
  const pk = ff(['-i', file, '-af', 'highpass=f=80,volumedetect', '-f', 'null', '-']).stderr || '';
  const peak = Number((pk.match(/max_volume:\s*(-?[\d.]+)/) || [])[1]);
  const th = Math.round(Math.min(-32, Math.max(-50, (Number.isFinite(peak) ? peak : -10) - 35)));
  const t = (pad) => `silenceremove=start_periods=1:start_threshold=${th}dB:start_silence=${pad}:detection=rms`;
  return `highpass=f=80,${t(0.08)},areverse,${t(0.12)},areverse`;
}

// a new take: browser webm -> trimmed 48 kHz mono wav (+ level check). Older takes are kept as backups.
function saveTake(id, body) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const raw = path.join(TAKES, `${id}-${stamp}.webm`);
  fs.writeFileSync(raw, body);
  const r = ff(['-y', '-loglevel', 'error', '-i', raw, '-af', trimFilter(raw), '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', takeWav(id)]);
  if (r.status !== 0) throw new Error('could not convert the take: ' + (r.stderr || '').slice(-300));
  const v = ff(['-i', takeWav(id), '-af', 'volumedetect', '-f', 'null', '-']);
  const peak = Number(((v.stderr || '').match(/max_volume:\s*(-?[\d.]+)/) || [])[1]);
  const m = { dur: probeDur(takeWav(id)), peakDb: Number.isFinite(peak) ? peak : null, takes: ((meta(id) || {}).takes || 0) + 1, at: stamp };
  fs.writeFileSync(takeMeta(id), JSON.stringify(m));
  return m;
}

// join takes with the script's pauses, then polish
function build(preset, ai, opt = {}) {
  const gapS = opt.gap ?? SENTENCE_GAP, gapQ = Math.max(gapS, opt.gap === undefined ? QUESTION_GAP : gapS + .1), para = opt.para ?? PARAGRAPH_PAUSE;
  const list = units(), missing = list.filter(u => !fs.existsSync(takeWav(u.id)));
  if (missing.length) return { ok: false, error: `Lines not recorded yet: ${missing.map(u => u.n).join(', ')}` };
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'rec-'));
  try {
    const silence = (sec) => {
      const f = path.join(tmp, `sil-${sec.toFixed(2)}.wav`);
      if (!fs.existsSync(f)) ff(['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', sec.toFixed(3), '-c:a', 'pcm_s16le', f]);
      return f;
    };
    /* re-trim every saved take at build time, so takes recorded before the trim fix get short gaps too (originals untouched) */
    const tw = {};
    for (const u of list) {
      const f = path.join(tmp, `take-${u.id}.wav`);
      const r = ff(['-y', '-loglevel', 'error', '-i', takeWav(u.id), '-af', trimFilter(takeWav(u.id)), '-c:a', 'pcm_s16le', f]);
      tw[u.id] = r.status === 0 && probeDur(f) > 0.2 ? f : takeWav(u.id);
    }
    const files = [], report = []; let t = 0;
    list.forEach((u, i) => {
      if (u.pauseBefore > 0) { const pb = u.pauseBefore === PARAGRAPH_PAUSE ? para : u.pauseBefore; files.push(silence(pb)); t += pb; }
      report.push({ n: u.n, t, text: `[${u.style}] ${u.text}`, plain: u.text, dur: probeDur(tw[u.id]) });
      files.push(tw[u.id]); t += probeDur(tw[u.id]);
      if (i < list.length - 1) {
        /* Gap = the silence you actually hear between two lines. Each trimmed take already keeps ~0.2 s of padding
           (0.12 s after this line, 0.08 s before the next), so only add what is missing. Gap 0 = lines almost back to back. */
        const g = /[?？]$/.test(u.text) ? gapQ : gapS, add = Math.max(0, g - 0.2);
        if (add >= 0.01) files.push(silence(add));
        t += add;
      }
    });
    const listFile = path.join(tmp, 'list.txt');
    fs.writeFileSync(listFile, files.map(f => `file '${f.replace(/'/g, "'\\''")}'`).join('\n'));
    const joined = path.join(tmp, 'joined.wav');
    const c = ff(['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c:a', 'pcm_s16le', joined]);
    if (c.status !== 0) return { ok: false, error: 'joining failed: ' + (c.stderr || '').slice(-300) };
    const p = spawnSync('node', [path.join(__dirname, 'voice-polish.js'), joined, OUT, '--preset', preset, '--ai', ai, '--no-trim'], { encoding: 'utf8' });
    const log = (p.stdout || '') + (p.stderr || '');
    if (p.status !== 0) return { ok: false, error: 'polish failed:\n' + log.slice(-800) };
    const tempo = { story: 0.96 }[preset] || 1;   // presets that change speed shift the start times
    fs.writeFileSync(LINES, `line  start  text   (${path.basename(OUT)})\n` +
      report.map(r => `${String(r.n).padStart(3)}  ${(r.t / tempo).toFixed(1).padStart(6)}s  ${r.text}`).join('\n') + '\n');
    /* subtitles for editors (CapCut, Premiere, DaVinci...): one cue per line, times follow the polished audio */
    fs.writeFileSync(SRT, report.map((r, k) => `${k + 1}\n${srtTime(r.t / tempo)} --> ${srtTime((r.t + r.dur) / tempo)}\n${r.plain}\n`).join('\n'));
    let mp3 = null;
    if (opt.mp3) { const m = ff(['-y', '-loglevel', 'error', '-i', OUT, '-codec:a', 'libmp3lame', '-q:a', '2', MP3]); mp3 = m.status === 0 ? MP3 : null; }
    return { ok: true, output: OUT, lines: LINES, srt: SRT, mp3, seconds: Math.round(t / tempo), log };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// ---- web page
const PAGE = `<!doctype html><html><head><meta charset="utf-8"><title>Record voiceover</title><style>
body{margin:0;background:#14161c;color:#e8e8ee;font-family:-apple-system,"Noto Sans Devanagari",sans-serif}
.wrap{max-width:1000px;margin:0 auto;padding:24px}
.top{display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:14px;color:#aab}
select,button{font-size:15px;padding:7px 12px;border-radius:8px;border:1px solid #3a3f4d;background:#222633;color:#e8e8ee;cursor:pointer}
button.rec{background:#c0392b;border-color:#c0392b;font-weight:600;min-width:170px}
button.rec.on{background:#e74c3c;animation:p 1s infinite}@keyframes p{50%{opacity:.6}}
.prev,.next{font-size:22px;color:#667;min-height:34px;margin:10px 0}
.cur{font-size:44px;line-height:1.45;margin:18px 0;min-height:130px}
.tag{display:inline-block;padding:4px 12px;border-radius:20px;font-weight:600;color:#14161c;margin-right:10px}
.hint{font-size:18px;color:#ccd}
.meter{height:12px;background:#222633;border-radius:6px;overflow:hidden;margin:14px 0}.meter div{height:100%;width:0;background:#2ecc71}
.status{min-height:26px;font-size:16px}.warn{color:#ffb347}.ok{color:#2ecc71}.err{color:#ff6b6b}
.dots{display:flex;flex-wrap:wrap;gap:5px;margin:16px 0}.dots span{width:26px;height:26px;border-radius:5px;background:#2a2e3a;font-size:11px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.dots span.done{background:#1f6f43}.dots span.here{outline:2px solid #fff}
.keys{color:#778;font-size:13px;margin-top:14px}pre{white-space:pre-wrap;color:#9a9;font-size:12px}
.tips{background:#1c1f28;border-radius:10px;padding:10px 14px;color:#aab;font-size:14px;margin-top:16px}
</style></head><body><div class="wrap">
<div class="top">Mic <select id="mic"></select>
  <span style="flex:1"></span>Polish <select id="preset"><option>natural</option><option>calm</option><option>story</option><option>deep</option><option>voiceover</option></select>
  AI <select id="ai"><option value="off">off</option><option value="clean" ${AI_READY ? '' : 'disabled'}>clean</option><option value="full" ${AI_READY ? '' : 'disabled'}>full</option></select>
  Gap <input id="gap" type="number" step="0.05" min="0" max="1.5" value="0.25" style="width:60px" title="seconds of silence between lines"> Paragraph <input id="para" type="number" step="0.1" min="0.2" max="3" value="0.8" style="width:60px" title="seconds at a blank line">
  <label><input type="checkbox" id="mp3"> MP3</label>
  <button id="build">Build voiceover</button></div>
<div class="dots" id="dots"></div>
<div class="prev" id="prev"></div>
<div><span class="tag" id="tag"></span><span class="hint" id="hint"></span></div>
<div class="cur" id="cur"></div>
<div class="next" id="next"></div>
<div class="meter"><div id="lvl"></div></div>
<div style="display:flex;gap:10px;align-items:center"><button class="rec" id="rec">● Record (Space)</button><button id="play">▶ Play take (P)</button>
<button id="back">← Prev</button><button id="fwd">Next →</button><label style="color:#aab;font-size:14px"><input type="checkbox" id="auto" checked> go to next line after a good take</label></div>
<div class="status" id="st"></div>
<div class="keys">SPACE record / stop · P play · ← → move · Takes save automatically. Close this tab any time and continue later.</div>
<div class="tips">Tips: quiet room with soft things (curtains, bed, clothes). Mic a hand-span from your mouth, a little to the side.
Read the line once in your head, take a breath, then press Space. Smile on warm lines, slow down on sad ones.
Same mic distance and room for every line, so the takes match.</div>
<pre id="log"></pre></div><script>
const STYLES=${JSON.stringify(STYLES)};
let U=[],i=0,rec=null,chunks=[],stream=null,ctx=null,an=null,audio=null;
const $=id=>document.getElementById(id);
async function load(){ U=(await (await fetch('/api/units')).json()); const f=U.findIndex(u=>!u.take); i=f<0?0:f; show(); }
function show(){ const u=U[i]; if(!u) return; const s=STYLES[u.style];
  $('prev').textContent=i>0?U[i-1].text:''; $('next').textContent=U[i+1]?U[i+1].text:'— end —';
  $('cur').textContent=(u.pauseBefore?'⏸ ':'')+u.text; $('tag').textContent=u.n+'/'+U.length+' · '+u.style+' · '+s[1];
  $('tag').style.background=s[0]; $('hint').textContent=s[2];
  $('dots').innerHTML=U.map((x,k)=>'<span class="'+(x.take?'done ':'')+(k===i?'here':'')+'" data-k="'+k+'">'+x.n+'</span>').join('');
  $('play').disabled=!u.take; status(u.take?('Take '+u.take.takes+' saved, '+u.take.dur.toFixed(1)+' s. Space = record again.'):'Not recorded yet.', u.take?'ok':''); }
function status(t,c){ $('st').textContent=t; $('st').className='status '+(c||''); }
async function mics(){ const d=(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='audioinput');
  $('mic').innerHTML=d.map(x=>'<option value="'+x.deviceId+'">'+(x.label||'Microphone')+'</option>').join(''); }
async function openMic(){ if(stream) stream.getTracks().forEach(t=>t.stop());
  stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:$('mic').value?{exact:$('mic').value}:undefined,
    echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1,sampleRate:48000}});
  ctx=ctx||new AudioContext(); an=ctx.createAnalyser(); an.fftSize=1024; ctx.createMediaStreamSource(stream).connect(an); await mics(); }
function meter(){ if(an){ const b=new Float32Array(an.fftSize); an.getFloatTimeDomainData(b); let pk=0; for(const v of b) pk=Math.max(pk,Math.abs(v));
  $('lvl').style.width=Math.min(100,pk*100)+'%'; $('lvl').style.background=pk>0.95?'#e74c3c':pk>0.6?'#f1c40f':'#2ecc71'; } requestAnimationFrame(meter); }
async function toggle(){ if(rec&&rec.state==='recording'){ rec.stop(); return; }
  if(!stream) await openMic(); if(ctx.state!=='running') await ctx.resume(); if(audio) audio.pause();
  chunks=[]; rec=new MediaRecorder(stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:256000});
  rec.ondataavailable=e=>chunks.push(e.data); rec.onstop=upload; rec.start();
  $('rec').classList.add('on'); $('rec').textContent='■ Stop (Space)'; status('Recording... speak now. Space to stop.'); }
async function upload(){ $('rec').classList.remove('on'); $('rec').textContent='● Record (Space)'; status('Saving...');
  const u=U[i], r=await fetch('/api/take/'+u.id,{method:'POST',body:new Blob(chunks,{type:'audio/webm'})}); const j=await r.json();
  if(!j.ok){ status('✗ '+j.error,'err'); return; } u.take=j.take; let msg='Saved take '+j.take.takes+' ('+j.take.dur.toFixed(1)+' s). ', cls='ok', good=true;
  if(j.take.peakDb!==null&&j.take.peakDb>-0.5){ msg+='Too loud (clipping): move back a little and record again.'; cls='warn'; good=false; }
  else if(j.take.peakDb!==null&&j.take.peakDb<-20){ msg+='Very quiet: move closer or raise the mic level, then record again.'; cls='warn'; good=false; }
  else if(j.take.dur<0.4){ msg+='Almost nothing recorded. Record again.'; cls='warn'; good=false; }
  if(good&&$('auto').checked&&i<U.length-1){ i++; show(); status(msg+'Next line.','ok'); } else { show(); status(msg,cls); } }
function play(){ const u=U[i]; if(!u||!u.take) return; if(audio) audio.pause(); audio=new Audio('/api/take/'+u.id+'?t='+Date.now()); audio.play(); }
async function buildIt(){ status('Building the voiceover... (with AI this takes a few minutes)'); $('log').textContent='';
  const r=await fetch('/api/build',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({preset:$('preset').value,ai:$('ai').value,gap:+$('gap').value,para:+$('para').value,mp3:$('mp3').checked})});
  const j=await r.json(); if(!j.ok){ status('✗ '+j.error,'err'); return; }
  status('✓ Done: '+j.output+' ('+j.seconds+' s). Line start times: '+j.lines+'. Subtitles: '+j.srt+(j.mp3?'. MP3: '+j.mp3:''),'ok'); $('log').textContent=j.log||''; }
document.addEventListener('keydown',e=>{ if(e.target.tagName==='SELECT') return;
  if(e.code==='Space'){ e.preventDefault(); toggle(); } else if(e.key==='p'||e.key==='P') play();
  else if(e.key==='ArrowRight'&&i<U.length-1&&!(rec&&rec.state==='recording')){ i++; show(); }
  else if(e.key==='ArrowLeft'&&i>0&&!(rec&&rec.state==='recording')){ i--; show(); } });
$('rec').onclick=toggle; $('play').onclick=play; $('build').onclick=buildIt;
$('back').onclick=()=>{ if(i>0){ i--; show(); } }; $('fwd').onclick=()=>{ if(i<U.length-1){ i++; show(); } };
$('dots').onclick=e=>{ const k=e.target.dataset.k; if(k!==undefined&&!(rec&&rec.state==='recording')){ i=+k; show(); } };
$('mic').onchange=openMic;
['click','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ if(ctx&&ctx.state!=='running') ctx.resume(); }));
openMic().catch(e=>status('✗ Microphone blocked: allow it in Chrome (camera/mic icon in the address bar), then reload. '+e.message,'err'));
load(); meter();
</script></body></html>`;

const send = (res, code, type, body) => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); };
const json = (res, obj, code = 200) => send(res, code, 'application/json', JSON.stringify(obj));
function readBody(req, limit, cb) {
  const parts = []; let size = 0, done = false;
  req.on('data', d => { size += d.length; if (size > limit && !done) { done = true; cb(new Error('too large')); req.destroy(); } else parts.push(d); });
  req.on('end', () => { if (!done) { done = true; cb(null, Buffer.concat(parts)); } });
}

const srv = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && url.pathname === '/') return send(res, 200, 'text/html; charset=utf-8', PAGE);
    if (req.method === 'GET' && url.pathname === '/api/units')
      return json(res, units().map(u => ({ ...u, take: fs.existsSync(takeWav(u.id)) ? meta(u.id) || { dur: 0, takes: 1 } : null })));
    const m = url.pathname.match(/^\/api\/take\/([0-9a-f]{12})$/);
    if (m && req.method === 'GET') {
      if (!fs.existsSync(takeWav(m[1]))) return send(res, 404, 'text/plain', 'no take');
      return send(res, 200, 'audio/wav', fs.readFileSync(takeWav(m[1])));
    }
    if (m && req.method === 'POST') {
      if (!units().some(u => u.id === m[1])) return json(res, { ok: false, error: 'this line is no longer in the script, reload the page' });
      return readBody(req, 80 << 20, (err, body) => {
        if (err) return json(res, { ok: false, error: 'take too large' });
        try { json(res, { ok: true, take: saveTake(m[1], body) }); } catch (e) { json(res, { ok: false, error: e.message }); }
      });
    }
    if (req.method === 'POST' && url.pathname === '/api/build') {
      return readBody(req, 1 << 16, (err, body) => {
        let o = {}; try { o = JSON.parse(body || '{}'); } catch (e) {}
        const preset = ['voiceover', 'natural', 'calm', 'story', 'deep'].includes(o.preset) ? o.preset : 'natural';
        const ai = ['off', 'clean', 'full'].includes(o.ai) && (o.ai === 'off' || AI_READY) ? o.ai : 'off';
        console.log(`Building (${preset}, AI ${ai})...`);
        const num = (v, lo, hi) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : undefined;
        const r = build(preset, ai, { gap: num(o.gap, 0, 1.5), para: num(o.para, .2, 3), mp3: !!o.mp3 }); console.log(r.ok ? `✓ ${r.output}` : `✗ ${r.error}`); json(res, r);
      });
    }
    send(res, 404, 'text/plain', 'not found');
  } catch (e) { json(res, { ok: false, error: e.message }, 500); }
});
srv.listen(0, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const n = units().length, done = units().filter(u => fs.existsSync(takeWav(u.id))).length;
  console.log(`Recording ${path.basename(SCRIPT)}: ${n} lines, ${done} already recorded. Takes folder: ${TAKES}`);
  console.log(`Open ${url} in Chrome (opening now). Press Ctrl+C here when you are finished.`);
  if (process.platform === 'darwin' && !process.env.NO_OPEN) {
    const chrome = '/Applications/Google Chrome.app';
    spawn('open', fs.existsSync(chrome) ? ['-a', 'Google Chrome', url] : [url], { stdio: 'ignore', detached: true }).unref();
  }
});
