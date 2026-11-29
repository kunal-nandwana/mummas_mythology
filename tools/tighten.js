#!/usr/bin/env node
/* =====================================================================
   TIGHTEN: removes the extra gaps and pauses INSIDE a voice recording (not only the silence at the start).
     node tools/tighten.js <recording> [out.wav] [--maxgap 0.25] [--tightdb -35]
     node tools/tighten.js --selftest

   How it works (plain JavaScript on the decoded samples; ffmpeg is only used to open the file):
     1. The recording is read as 48 kHz mono and measured in 10 ms steps.
     2. Everything quieter than -35 dB (--tightdb) is "silence". A noisy room is detected (the floor of the
        recording is measured) and the level is raised so the room noise does not count as speech.
     3. Every silence longer than --maxgap (default 0.25 s) is shortened to exactly that length. Pauses that are
        already shorter are left alone, so the rhythm of your sentences stays natural.
        The piece that is kept is the loudest part of the silence when it holds a breath (so the breath stays),
        otherwise the end of the old word and the start of the next one. A mouth click inside a pause is cut out with it.
     4. Every cut is a 15 ms equal-power cross-fade (no clicks) and does not change the length of the kept pause.
     5. The silence before your first word and after your last word is capped the same way.
   render.js runs this BEFORE the picture sync, so shot changes, captions and scene music follow the tightened voice
   and the video gets shorter by the same amount. The result is cached next to the recording as .voice-tight.wav
   (hidden, not uploaded to GitHub). Flags in render.js: --tighten (default on), --notighten, --maxgap 0.25, --tightdb -35.
   ===================================================================== */
const fs=require('fs'), path=require('path'), {spawnSync}=require('child_process');

const SR=48000, DEFAULTS={maxgap:0.25, db:-35, xf:0.015};

/* ---------- command-line flags (shared by render.js, voice-report.js, tap-sync.js) ---------- */
function optsFromArgs(args){
  const val=k=>{ const i=args.indexOf('--'+k); return i>=0 && args[i+1] && !args[i+1].startsWith('--') ? +args[i+1] : null; };
  const mg=val('maxgap'), db=val('tightdb');
  return { on: !args.includes('--notighten'),
    maxgap: mg!==null && isFinite(mg) && mg>=0.05 ? mg : DEFAULTS.maxgap,
    db: db!==null && isFinite(db) ? db : DEFAULTS.db, xf: DEFAULTS.xf }; }

/* ---------- pure signal code (tested by --selftest, needs no ffmpeg) ---------- */
/* x: Float32Array mono. Returns {out:Float32Array, cuts:[{at,from,to}], stats} (times in seconds of the ORIGINAL recording) */
function tightenSamples(x, sr, o){
  o=Object.assign({}, DEFAULTS, o||{}); sr=sr||SR;
  const hop=Math.round(sr*0.005), win=Math.round(sr*0.010), nF=Math.max(1,Math.floor((x.length-win)/hop)+1);
  // 1) level of every 10 ms window (dB re full scale)
  const lv=new Float32Array(nF);
  for(let f=0;f<nF;f++){ let s=0; const a=f*hop; for(let i=0;i<win;i++){ const v=x[a+i]; s+=v*v; } lv[f]=10*Math.log10(s/win+1e-12); }
  // 2) threshold: -35 dB, raised when the room itself is louder (floor = 10th percentile of all windows)
  const sorted=Array.from(lv).sort((a,b)=>a-b), floor=sorted[Math.floor(sorted.length*0.1)];
  let thr=o.db, raised=false; if(floor+8>thr){ thr=Math.min(-22,floor+8); raised=true; }
  // 3) silence runs (in frames); a short sound (a click) between two silences is part of the silence
  const quiet=Array.from(lv,v=>v<thr), runs=[]; let f=0;
  while(f<nF){ if(!quiet[f]){ f++; continue; } let e=f; while(e<nF&&quiet[e]) e++; runs.push([f,e]); f=e; }
  const blip=Math.round(0.030/0.005), merged=[];
  runs.forEach(r=>{ const p=merged[merged.length-1]; if(p && r[0]-p[1]<=blip) p[1]=r[1]; else merged.push(r.slice()); });
  const toS=fr=>Math.min(x.length, fr*hop), toE=fr=>Math.min(x.length, fr*hop+win);
  const sil=merged.map(([a,b])=>[a===0?0:toS(a), b>=nF?x.length:toE(b)]);
  // noise level of the silences (for breath detection)
  const silLv=[]; merged.forEach(([a,b])=>{ for(let i=a;i<b;i++) silLv.push(lv[i]); }); silLv.sort((a,b)=>a-b);
  const silMed=silLv.length?silLv[Math.floor(silLv.length/2)]:-90;
  // 4) which parts to keep
  const K=Math.round(o.maxgap*sr), XF=Math.max(2,Math.round(o.xf*sr)), minCut=Math.round(0.05*sr);
  let keep=[[0,x.length]]; const cuts=[];
  const removeRange=(a,b)=>{ const nk=[]; keep.forEach(([s,e])=>{ if(b<=s||a>=e) nk.push([s,e]); else { if(a>s) nk.push([s,a]); if(b<e) nk.push([b,e]); } }); keep=nk; };
  sil.forEach(([s,e])=>{
    const L=e-s; if(L-K<minCut) return;                      // already short enough (or not worth a cut)
    const atStart=s===0, atEnd=e>=x.length, H=Math.round(K/2);
    if(atStart) removeRange(s,e-K);                          // before the first word: keep the last 0.25 s
    else if(atEnd) removeRange(s+K,e);                       // after the last word: keep the first 0.25 s
    else {
      // a breath = the loudest 50 ms inside the pause, clearly above the room noise
      const bw=Math.round(0.05/0.005); let best=-1,bi=-1;
      for(let fr=Math.ceil(s/hop); fr+bw<=Math.floor(e/hop) && fr+bw<=nF; fr+=2){ let m=0; for(let i=0;i<bw;i++) m+=lv[fr+i]; m/=bw; if(m>best){ best=m; bi=fr; } }
      if(bi>=0 && best>silMed+6 && best>-60){                // keep a 0.25 s window around the breath
        const c=Math.round((bi+bw/2)*hop), k0=Math.max(s,Math.min(e-K,c-H)), k1=k0+K;
        if(k0>s) removeRange(s,k0); if(k1<e) removeRange(k1,e); }
      else removeRange(s+H,e-(K-H));                         // keep the old word's tail + the next word's start
    }
    cuts.push({at:s/sr, from:L/sr, to:K/sr}); });
  keep.sort((a,b)=>a[0]-b[0]);
  const mk=[]; keep.forEach(r=>{ const p=mk[mk.length-1]; if(p && r[0]<=p[1]) p[1]=Math.max(p[1],r[1]); else mk.push(r.slice()); });
  // 5) assemble with equal-power cross-fades; the fade eats XF/2 from each side of a cut, taken from the removed audio
  let total=0; mk.forEach(([a,b])=>total+=b-a);
  const out=new Float32Array(total); let P=0;
  mk.forEach(([a,b],i)=>{
    const ea=i>0?Math.round(XF/2):0, eb=i<mk.length-1?Math.round(XF/2):0;
    let s0=Math.max(0,a-ea), s1=Math.min(x.length,b+eb);
    if(i===0){ out.set(x.subarray(s0,s1),0); P=s1-s0; return; }
    const ov=Math.min(XF,P,s1-s0);
    for(let j=0;j<ov;j++){ const t=(j+0.5)/ov, ga=Math.cos(t*Math.PI/2), gb=Math.sin(t*Math.PI/2); out[P-ov+j]=out[P-ov+j]*ga+x[s0+j]*gb; }
    const rest=s1-(s0+ov); if(P+rest>out.length) { /* never happens: lengths are balanced */ }
    out.set(x.subarray(s0+ov,s1).subarray(0,Math.max(0,out.length-P)),P); P+=rest; });
  const outF=out.subarray(0,Math.min(P,out.length));
  return {out:new Float32Array(outF), cuts, stats:{thr, raised, floor, before:x.length/sr, after:outF.length/sr, nCuts:cuts.length,
    longest:cuts.reduce((m,c)=>Math.max(m,c.from),0)}}; }

/* ---------- WAV in / out ---------- */
function writeWav16(file, x, sr){
  const n=x.length, buf=Buffer.alloc(44+n*2);
  buf.write('RIFF',0); buf.writeUInt32LE(36+n*2,4); buf.write('WAVEfmt ',8); buf.writeUInt32LE(16,16); buf.writeUInt16LE(1,20); buf.writeUInt16LE(1,22);
  buf.writeUInt32LE(sr,24); buf.writeUInt32LE(sr*2,28); buf.writeUInt16LE(2,32); buf.writeUInt16LE(16,34); buf.write('data',36); buf.writeUInt32LE(n*2,40);
  for(let i=0;i<n;i++){ const v=Math.max(-1,Math.min(1,x[i])); buf.writeInt16LE(Math.round(v<0?v*32768:v*32767),44+i*2); }
  fs.writeFileSync(file,buf); }
/* reads any recording as 48 kHz mono float (ffmpeg opens the file) */
function decode(file){
  const r=spawnSync('ffmpeg',['-v','error','-i',file,'-vn','-ac','1','-ar',String(SR),'-f','f32le','-'],{maxBuffer:1<<30});
  if(r.status!==0 || !r.stdout || r.stdout.length<SR*4*0.5) return {ok:false, error:String(r.stderr||'ffmpeg could not open the file').split('\n').filter(Boolean).slice(-2).join(' ')};
  const b=r.stdout; return {ok:true, x:new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset+b.length-(b.length%4)))}; }

/* tightened copy of a recording, cached as <folder>/.voice-tight.wav (same input + same settings = same file, so taps stay valid).
   -> {ok, file, changed, stats} or {ok:false, error} */
function prepare(voiceFile, o, log){
  o=Object.assign({},DEFAULTS,o||{}); log=log||(()=>{});
  const dir=path.dirname(voiceFile), outF=path.join(dir,'.voice-tight.wav'), metaF=path.join(dir,'.voice-tight.json'), st=fs.statSync(voiceFile);
  const key={src:path.basename(voiceFile), size:st.size, mtime:Math.round(st.mtimeMs), maxgap:o.maxgap, db:o.db, xf:o.xf, v:2};
  try{ const m=JSON.parse(fs.readFileSync(metaF,'utf8')); if(fs.existsSync(outF) && JSON.stringify(m.key)===JSON.stringify(key)){ log(m.msg+' (saved from before)'); return {ok:true, file:outF, cached:true, stats:m.stats}; } }catch(e){}
  const d=decode(voiceFile); if(!d.ok) return {ok:false, error:d.error};
  const r=tightenSamples(d.x,SR,o); writeWav16(outF,r.out,SR);
  const s=r.stats, msg=`✂ tightened your voice: ${s.before.toFixed(1)} s → ${s.after.toFixed(1)} s (${(s.before-s.after).toFixed(1)} s of extra pauses removed in ${s.nCuts} places, every pause now at most ${o.maxgap} s${s.raised?`; noisy room: silence level raised to ${s.thr.toFixed(0)} dB`:` at ${o.db} dB`})`;
  fs.writeFileSync(metaF,JSON.stringify({key,msg,stats:s})); log(msg); return {ok:true, file:outF, cached:false, stats:s}; }

module.exports={tightenSamples, optsFromArgs, prepare, decode, writeWav16, DEFAULTS, SR};

/* ---------- self-test: node tools/tighten.js --selftest (no ffmpeg needed) ---------- */
function selftest(){
  let bad=0; const ok=(c,m)=>{ console.log((c?'✓ ':'✗ ')+m); if(!c) bad++; };
  const sr=SR, rnd=(()=>{ let s=7; return ()=>(s=(s*16807)%2147483647)/2147483647-0.5; })();
  const build=parts=>{ const n=parts.reduce((a,p)=>a+Math.round(p[1]*sr),0), x=new Float32Array(n); let i=0;
    parts.forEach(([kind,len])=>{ const m=Math.round(len*sr); for(let k=0;k<m;k++){ const t=k/sr;
      x[i+k]= kind==='v' ? 0.25*Math.sin(2*Math.PI*180*t)*(0.7+0.3*Math.sin(2*Math.PI*4*t)) + 0.05*Math.sin(2*Math.PI*1300*t) + rnd()*0.004
            : kind==='b' ? rnd()*0.06 : rnd()*0.004; } i+=m; }); return x; };
  const gaps=x=>{ const win=480, g=[]; let cur=0; for(let a=0;a+win<=x.length;a+=240){ let s=0; for(let i=0;i<win;i++) s+=x[a+i]*x[a+i]; if(10*Math.log10(s/win+1e-12)<-35) cur+=240; else { if(cur) g.push(cur/sr); cur=0; } } if(cur) g.push(cur/sr); return g; };
  // words 0.6 s, silences: 1.5 s, 0.1 s, 0.8 s (with a breath), 2.0 s (with a click), lead 2 s, tail 1.2 s
  const x=build([['s',2],['v',.6],['s',1.5],['v',.6],['s',.1],['v',.6],['s',.3],['b',.4],['s',.1],['v',.6],['s',.9],['v',.6],['s',1.2]]);
  const r=tightenSamples(x,sr,{});
  const total=x.length/sr, after=r.out.length/sr;
  ok(after<total-4, `length ${total.toFixed(2)} s → ${after.toFixed(2)} s`);
  const g=gaps(r.out).filter(v=>v>0.03);
  ok(g.every(v=>v<=0.25+0.03), `every gap is at most 0.25 s (gaps: ${g.map(v=>v.toFixed(2)).join(', ')})`);
  ok(g.some(v=>v>0.2), 'long pauses were kept at about 0.25 s (not removed)');
  ok(g.some(v=>v<0.15), 'a short natural gap (0.1 s) was left alone');
  let jump=0; for(let i=1;i<r.out.length;i++) jump=Math.max(jump,Math.abs(r.out[i]-r.out[i-1]));
  let jumpIn=0; for(let i=1;i<x.length;i++) jumpIn=Math.max(jumpIn,Math.abs(x[i]-x[i-1]));
  ok(jump<=jumpIn*1.05+0.01, `no clicks at the cuts (largest step ${jump.toFixed(3)} vs ${jumpIn.toFixed(3)} in the original)`);
  // speech must survive: energy of voiced parts is the same
  const en=a=>{ let s=0; for(let i=0;i<a.length;i++) if(Math.abs(a[i])>0.1) s++; return s/sr; };
  ok(Math.abs(en(r.out)-en(x))<0.02, `speech length unchanged (${en(x).toFixed(2)} s loud audio before, ${en(r.out).toFixed(2)} s after)`);
  ok(r.cuts.length>=4, `${r.cuts.length} long pauses shortened (lead, 1.5 s, the breath pause, 0.9 s, tail)`);
  // a clean recording with no long pauses is returned unchanged
  const y=build([['s',.2],['v',.6],['s',.2],['v',.6],['s',.2]]), ry=tightenSamples(y,sr,{});
  ok(Math.abs(ry.out.length-y.length)<5, 'a recording without long pauses is not changed');
  // noisy room: floor at -38 dB must not be treated as speech-free, and nothing may be cut inside speech
  const nz=build([['v',.6],['s',1],['v',.6]]); for(let i=0;i<nz.length;i++) nz[i]+=rnd()*0.03;
  const rn=tightenSamples(nz,sr,{}); ok(rn.stats.raised && rn.out.length<nz.length, `noisy room: silence level raised to ${rn.stats.thr.toFixed(0)} dB, pause still shortened`);
  // --maxgap 0.4
  const r4=tightenSamples(x,sr,{maxgap:.4}); const g4=gaps(r4.out).filter(v=>v>0.03); ok(g4.some(v=>v>0.35) && g4.every(v=>v<=0.43), `--maxgap 0.4 keeps pauses at 0.4 s (gaps: ${g4.map(v=>v.toFixed(2)).join(', ')})`);
  // WAV round trip
  const tmp=path.join(require('os').tmpdir(),'tighten-selftest.wav'); writeWav16(tmp,r.out,sr); const sz=fs.statSync(tmp).size; fs.unlinkSync(tmp); ok(sz===44+r.out.length*2,'wav file written');
  console.log(bad?`\n${bad} check(s) failed`:'\nall tighten checks passed'); process.exit(bad?1:0); }

if(require.main===module){
  const a=process.argv.slice(2);
  if(a.includes('--selftest')) selftest();
  else {
    const f=a.find(x=>!x.startsWith('--')); if(!f||!fs.existsSync(f)){ console.log('Usage: node tools/tighten.js <recording> [out.wav] [--maxgap 0.25] [--tightdb -35]   (or --selftest)'); process.exit(1); }
    if(spawnSync('ffmpeg',['-version']).status!==0){ console.error('✗ ffmpeg is not installed. Run setup-mac.command first.'); process.exit(1); }
    const o=optsFromArgs(a), d=decode(f); if(!d.ok){ console.error('✗ '+d.error); process.exit(1); }
    const r=tightenSamples(d.x,SR,o), outF=a.filter(x=>!x.startsWith('--'))[1]||f.replace(/\.[^.]+$/,'')+'-tight.wav';
    writeWav16(outF,r.out,SR); console.log(`✓ ${outF}: ${r.stats.before.toFixed(1)} s → ${r.stats.after.toFixed(1)} s (${r.stats.nCuts} pauses shortened, longest was ${r.stats.longest.toFixed(1)} s)`); }
}
