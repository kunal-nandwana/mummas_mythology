#!/usr/bin/env node
/* =====================================================================
   RENDER: turns <topic>/index.html (+ your voice recording) into a
   YouTube-ready MP4 (1080x1920 for Shorts, 1920x1080 for long videos, 30 fps, H.264 + AAC).

   Usage:  node tools/render.js <topic-folder> [--voice file] [--offset sec] [--fps 30] [--notext]
   Voice:  if --voice is not given, the first voice.* / *.m4a / *.mp3 / *.wav found in the topic folder is used.
   Sync:   the silence at the start of your recording (recorder start + 3-2-1 count) is detected
           and cut automatically, so your first word lands on shot 1. Use --offset to nudge
           (+0.3 = voice 0.3 s later, -0.3 = earlier).
   Tighten: ON by default. Every pause or gap INSIDE your recording is shortened to --maxgap 0.25 s (silence = quieter than --tightdb -35 dB; a noisy room raises that
           level automatically; a breath is kept; every cut is a 15 ms cross-fade, so no clicks). This happens BEFORE the picture sync, so shot changes, caption words and
           scene music follow the tightened voice and the video is shorter by the removed time. --notighten = use the recording as it is. Details: tools/tighten.js.
   Voice clean-up: ON by default (made for a Boya BY-M1 lapel mic): rumble cut, hiss/noise reduction, mouth-click removal,
           warmth + presence EQ, de-esser, compressor, loudness -14 LUFS (YouTube), peak limiter.
           --raw = no clean-up.  --denoise 12 = noise reduction in dB (default 12; try 18 for a noisy room, 0 = off).
   Cinema voice (trailer style, default for every video): deep chest, body, clarity, tighter compression and a dark hall reverb (about 1.6 s).
           --nocinema = off, --cinemawet 0.2 = more hall (default 0 = dry voice, no reverb since Nov 27 2026).
   Music:  two separate layers, each with its own volume: your external track (--musicvol, default 0.5) and the scene music of music:'scenes' / 'score'
           (--scenemusicvol, default 1, or 0.6 when your track is also playing; it also steps back under your track so they never clash).
           --noextmusic = no external track, --noscenemusic = no scene music, --nomusic = neither.
           YOUR track from the music/ folder (first file, or story.js music:'part-of-file-name'). music:false = none.
           'score' = music composed scene by scene (changes with each mood, own volume per scene); 'calm'|'dark'|'bright' = generated loops. --music name / --nomusic / --musicvol 0.5 (default; 0.8 = louder, 0.3 = softer).
           It fades in and out and gets quieter whenever you speak.
           'scenes' = music from the SCENE SOUND LIBRARY (music/scene-library/library.json): each shot's scene:'name' has its own saved
           sound, cross-faded smoothly; new scene names get a sound created and saved. Key moments (shot focus:{..}) get a dominant
           sound while the music steps back. Level is balanced for you: music sits about 10-12 dB under your voice and is
           tucked a little further whenever you speak (--musicvol 1.3 = louder, 0.7 = softer).
   SFX:    a soft beep / two-note tune at every scene change (no whoosh) plus dominant key-moment sounds (original, made by tools/sfx.js).
           --nosfx turns them off, --sfxvol 0.35 sets the loudness.
   Pace:   the shots follow YOUR speaking pace: pauses in the recording are found and every picture change is moved to
           the nearest pause (--nosync = use the planned pace instead). Music rises and falls with each scene's mood
           (--flatmusic = constant volume).
   Speed:  frames are drawn by several browsers side by side (--workers 3 default, 1-6; lower it if the Mac gets hot or slow).
           --blur [N] = motion blur for the final render: every frame is the average of N sub-frames (default 4, 2-8) taken across half a frame
           of time (180-degree shutter), so fast moves (whips, arrows, camera snaps, shakes) look smooth instead of steppy. Takes about N times longer,
           so use it only for the final MP4. --shutter 0.5 = how much of a frame the shutter stays open (0.25-1). Ignored with --draft.
           --draft = quick half-size preview (<topic>-draft.mp4), much faster. --gpu = try the Mac graphics chip (experimental).
   Output: <topic-folder>/<topic-folder>.mp4
   ===================================================================== */
const fs=require('fs'), path=require('path'), {spawn, spawnSync}=require('child_process');
const ROOT=path.join(__dirname,'..');
const args=process.argv.slice(2), topic=(args.find(a=>!a.startsWith('--'))||'').replace(/\/$/,'');
const opt=k=>{ const i=args.indexOf('--'+k); return i>=0 ? (args[i+1]&&!args[i+1].startsWith('--')?args[i+1]:true) : null; };
if(!topic){ console.log('Usage: node tools/render.js <topic-folder> [--voice file] [--offset sec]'); process.exit(1); }
const DIR=path.join(ROOT,topic), HTML=path.join(DIR,'index.html');
if(!fs.existsSync(HTML)){ console.error(`✗ ${topic}/index.html not found. Run: node tools/build.js ${topic}`); process.exit(1); }
if(spawnSync('ffmpeg',['-version']).status!==0){ console.error('✗ ffmpeg is not installed. Run: brew install ffmpeg'); process.exit(1); }
let chromium; try{ ({chromium}=require('playwright')); }catch(e){ console.error('✗ Playwright missing. Run: npm install && npx playwright install chromium'); process.exit(1); }

const FPS=+opt('fps')||30, DRAFT=!!opt('draft'), SCALE=DRAFT?1:2;   // --draft = quick half-size preview render (about 4x faster)
// parallel renderers: every one is its own browser, so frames are made side by side (the picture drawing is what takes the time)
const os=require('os');
// motion blur: B sub-frames per output frame, averaged by ffmpeg (tmix). Off for drafts.
const BLUR=DRAFT||!opt('blur')?1:Math.max(2,Math.min(8,Math.round(opt('blur')===true?4:(+opt('blur')||4)))), SHUTTER=Math.max(0.25,Math.min(1,+opt('shutter')||0.5));
const WORKERS=Math.max(1,Math.min(6,+opt('workers')||Math.min(3,Math.max(1,os.cpus().length-4)))), JQ=DRAFT?80:92;
// 16:9 long videos (story.js format:'long') render 1920x1080; Shorts 1080x1920
const LONG=/format\s*:\s*['"]long['"]/.test(fs.readFileSync(path.join(DIR,'story.js'),'utf8')), VW=LONG?960:540, VH=LONG?540:960;
// cinematic "trailer" voice grade: ON for every video (--nocinema = off, --cinemawet 0.2 = more hall, default 0 = dry)
const CINEMA=!opt('nocinema');
// ---- find the voice file ----
const VS=require('./voicesync'), VR=require('./voice-report');
let voice=VR.findVoice(topic,opt('voice')), voiceOrig=voice, tight=null;
// TIGHTEN (default on): every pause inside the recording is capped at --maxgap (0.25 s) BEFORE anything else is measured, so the shot changes,
// captions and scene music below all follow the tightened voice and the video gets shorter by the same amount (tools/tighten.js). --notighten = off.
if(voice && fs.existsSync(voice)){ const prep=VR.prepareVoice(voice,args); if(prep.tightened){ voice=prep.file; tight=prep.stats; } }
let A=null;   // voice analysis: pauses, pace, loudness + the shot timing that follows the voice
if(voice && fs.existsSync(voice)){ A=VR.analyse(topic,voice);
  if(!A.ok){ console.error(`✗ ffmpeg cannot read your voice file: ${path.basename(voiceOrig)}\n  (${A.error})\n  Tip: in Voice Memos / your recorder, share or export it as .m4a or .wav, put it in the ${topic}/ folder as voice.m4a, and try again.`); process.exit(1); } }
// ---- where does speech start? (skip recorder start + countdown) ----
function leadSilence(file){ const r=spawnSync('ffmpeg',['-hide_banner','-i',file,'-af','silencedetect=noise=-38dB:d=0.35','-f','null','-'],{encoding:'utf8'});
  const m=/silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)/.exec(r.stderr||''); return (m && +m[1]<=0.05) ? +m[2] : 0; }

// ---- voice clean-up chain (plain ffmpeg filters, nothing extra to install) ----
function voiceChain(){ const dn=opt('denoise')===null?12:+opt('denoise');
  return ['highpass=f=80',                                   // rumble, handling noise, AC hum
    ...(dn>0?[`afftdn=nr=${dn}:nf=-35:tn=1`]:[]),             // steady hiss / room noise
    'adeclick=w=55:o=75',                                    // mouth clicks
    'equalizer=f=250:t=q:w=1:g=-2',                          // lapel mics sound boxy: cut mud
    'equalizer=f=3500:t=q:w=1:g=3',                          // presence: clear words
    'highshelf=f=9000:g=2',                                  // air
    'deesser=i=0.4:m=0.5:f=0.5',                             // soften harsh "s" sounds
    'acompressor=threshold=-20dB:ratio=3:attack=10:release=150:makeup=3',   // even volume
    ...(CINEMA?['lowshelf=f=140:g=4',                        // trailer voice: deep chest (documentary / trailer narrator)
      'equalizer=f=200:t=q:w=1:g=1.5',                       //   body (the -2 dB cut at 250 Hz above keeps it from turning boxy)
      'equalizer=f=5200:t=q:w=1.2:g=1.2',                    //   a little more clarity
      'acompressor=threshold=-24dB:ratio=4:attack=15:release=250:makeup=2']:[])].join(','); }   //   second, closer compression: the voice sounds big and steady
// trailer reverb: a dark hall (about 1.6 s, 30 ms pre-delay) built from many jittered echo taps. It is a separate "wet" path (in_gain=0), mixed in under the dry voice.
function hallVerb(){ const wet=opt('cinemawet')===null?0:+opt('cinemawet'); let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const dl=[], dc=[]; for(let d=30; d<1700; d+=14+d*0.045){ const t=d+rnd()*10; dl.push(Math.round(t)); dc.push((0.55*Math.exp(-3.2*t/1600)*(0.6+0.8*rnd())).toFixed(3)); }
  const norm=1/Math.sqrt(dc.reduce((a,x)=>a+x*x,0));
  return `aecho=0:1:${dl.join('|')}:${dc.join('|')},lowpass=f=3800,highpass=f=180,volume=${(wet*norm).toFixed(3)}`; }
function measureLoud(file,chain){ const r=spawnSync('ffmpeg',['-hide_banner','-i',file,'-af',chain+',loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],{encoding:'utf8'});
  const m=/\{[^{}]*"input_i"[^{}]*\}/.exec(r.stderr||''); try{ return m?JSON.parse(m[0]):null; }catch(e){ return null; } }
function voiceFilter(file){ if(opt('raw')) return null; let chain=voiceChain(); let L=measureLoud(file,chain);
  const sane=x=>x && +x.input_i>-70 && +x.input_i<=-1 && isFinite(+x.input_tp) && isFinite(+x.input_lra) && isFinite(+x.input_thresh) && isFinite(+x.target_offset);
  if(!sane(L)){ // the full clean-up chain gave nonsense on this recording: use a minimal chain instead (never let it silence the voice)
    console.log('! voice clean-up measured '+(L?L.input_i:'nothing')+' LUFS (wrong): using the simple chain (rumble filter + loudness) instead');
    chain='highpass=f=80'; L=measureLoud(file,chain); if(!sane(L)) L=null; }
  const ln = L ? `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${L.input_i}:measured_TP=${L.input_tp}:measured_LRA=${L.input_lra}:measured_thresh=${L.input_thresh}:offset=${L.target_offset}:linear=true`
               : 'loudnorm=I=-14:TP=-1.5:LRA=11';
  console.log(L?`♪ voice clean-up on: loudness ${(+L.input_i).toFixed(1)} → -14 LUFS`:'♪ voice clean-up on (one-pass loudness)');
  return chain+','+ln+',alimiter=limit=0.89,aresample=48000'; }

(async()=>{
  // ---- follow the speaker's real pace: shot changes on the real pauses, caption words follow the real speech ----
  let syncStart=null, syncInit=null;
  if(A && A.sync && !opt('nosync')){ syncStart=A.sync.start; syncInit={durs:A.sync.durs, speech:A.sync.speech};
    const planned=A.nar.reduce((a,s)=>a+s.dur,0);
    console.log(`♪ follows your pace: you speak for ${(A.sync.end-A.sync.start).toFixed(1)}s (plan was ${planned.toFixed(1)}s); ${A.sync.snapped} of ${A.nar.length-1} shot changes on your pauses`); }
  else if(A && !A.sync) console.log('♪ could not find clear speech in the recording: using the planned pace');
  const errs=[], launchArgs=opt('gpu')?['--use-angle=metal','--enable-gpu-rasterization','--ignore-gpu-blocklist']:[];
  async function openWorker(){
    const browser=await chromium.launch({args:launchArgs});
    const page=await browser.newPage({viewport:{width:VW,height:VH}, deviceScaleFactor:SCALE});
    page.on('pageerror',e=>errs.push(e.message));
    if(syncInit) await page.addInitScript(sy=>{ window.__SYNC=sy; }, syncInit);
    await page.goto('file://'+HTML+'?render=1'+(opt('notext')?'&notext=1':''));
    await page.waitForFunction(()=>window.__ENGINE); await page.evaluate(()=>window.__ENGINE.ready); await page.waitForTimeout(250);
    return {browser,page}; }
  console.log(`▶ starting ${WORKERS} renderer${WORKERS>1?'s':''}${DRAFT?' (draft quality)':''} ...`);
  const pool=await Promise.all(Array.from({length:WORKERS},openWorker));
  if(errs.length){ console.error('✗ Page error:', errs[0]); process.exit(1); }
  const R0=await pool[0].page.evaluate(()=>({duration:window.__ENGINE.duration, shots:window.__ENGINE.shots, music:window.__ENGINE.music, voiceAt:window.__ENGINE.voiceAt, sfx:window.__ENGINE.sfx, levels:window.__ENGINE.musicLevels}));
  const {duration, shots, music, voiceAt, sfx, levels}=R0;
  const N=Math.ceil(duration*FPS), NT=N*BLUR, out=path.join(DIR,topic+(DRAFT?'-draft':'')+'.mp4');

  let shift=0, audioArgs=[], vf=null;
  if(A && A.ok){
    const lead=syncStart!==null?syncStart:(A&&A.info&&A.info.silences[0]&&A.info.silences[0].s<=0.08?A.info.silences[0].e:leadSilence(voice)), off=+(opt('offset')||0);
    const first = voiceAt || 0;   // the voice starts when the narration starts (after any opening montage)
    shift = lead - 0.15 - first - off;      // seconds to cut from the start of the recording (negative = add delay)
    console.log(`♪ voice: ${path.basename(voiceOrig)}${tight?' (tightened)':''}  (speech starts at ${lead.toFixed(2)}s → aligned to shot 1${first?`, after the ${first.toFixed(1)}s opening`:''}${off?`, offset ${off}s`:''})`);
    vf = voiceFilter(voice);
    audioArgs = shift>=0 ? ['-ss',shift.toFixed(3),'-i',voice] : ['-i',voice];
  } else console.log('♪ no voice file found: rendering a silent video (put voice.m4a in the topic folder to add it)');

  // ---- background music (original, made by tools/make-music.js): looped, faded, and ducked under your voice ----
  // Music: YOUR track from the music/ folder (e.g. from YouTube Audio Library). story.js music:'name' picks a file whose
  // name contains it; music:false = none; 'calm'|'dark'|'bright' = the generated tracks (tools/make-music.js).
  const MDIR=path.join(ROOT,'music'), GEN={calm:1,dark:1,bright:1};
  const userTracks=fs.existsSync(MDIR)?fs.readdirSync(MDIR).filter(n=>VS.AUDIO_EXT.test(n) && !/-v\d+\.wav$/.test(n) && !/^\./.test(n)).sort():[];
  // TWO separate music layers (each with its own volume):
  //   scene layer    = music:'scenes' (scene sound library) or 'score': different music for every scene.   --scenemusicvol  (--noscenemusic = off)
  //   external layer = YOUR track from music/ (first file, or --music name / music:'name'), 'calm'|'dark'|'bright' = generated.   --musicvol  (--noextmusic = off)
  // With both, the scene layer is lowered by default and tucked under the external track so they never fight; both duck under your voice.
  const SCENEKIND=v=>v==='scenes'||v==='score';
  const optMusic = opt('music') && opt('music')!==true ? opt('music') : null, storyMusic = music===undefined ? null : music;
  let sceneKind=null, extWant=null;     // extWant: false = none, null = the first track in music/, text = part of a file name
  if(opt('nomusic')) extWant=false;
  else if(SCENEKIND(optMusic)||SCENEKIND(storyMusic)){ sceneKind=SCENEKIND(optMusic)?optMusic:storyMusic; extWant=(optMusic&&!SCENEKIND(optMusic))?optMusic:null; if(opt('noextmusic')) extWant=false; }
  else extWant = optMusic ? optMusic : storyMusic;
  if(opt('noscenemusic')) sceneKind=null;
  let sceneFile=null, extFile=null, sceneName='', extName='';
  if(sceneKind==='scenes'){ // scene sound library: each shot's scene has its own saved sound (tools/scene-audio.js)
    sceneFile=path.join(DIR,'.score-temp.wav'); sceneName='scene sound library (changes with every scene)';
    const SA=require('./scene-audio'); SA.ensure(levels.map(l=>({scene:l.scene,mood:l.mood}))).forEach(m=>console.log(`   ✚ new scene sound saved to the library: ${m.name} (${m.mood})`));
    const sc=SA.makeSceneMusic(levels,duration,sceneFile);
    sc.plan.forEach((p,i)=>console.log(`   ♫ scene ${String(i+1).padStart(2)}  ${p.start.toFixed(1).padStart(5)}s  ${p.scene.padEnd(20)} ${p.mood.padEnd(7)} volume ${p.g0.toFixed(2)} → ${p.g1.toFixed(2)}${p.auto?'  (auto-made)':''}`));
    levels.forEach(l=>(l.focus||[]).forEach(f=>console.log(`   ★ ${f.t.toFixed(1).padStart(5)}s  dominant "${f.sound}": music steps back to ${Math.round(f.duck*100)}% for ${f.dur}s`))); }
  else if(sceneKind==='score'){ // a score composed scene by scene from the story's moods (tools/make-score.js)
    sceneFile=path.join(DIR,'.score-temp.wav'); sceneName='scene score (changes with every scene)';
    const plan=require('./make-score').makeScore(levels,duration,sceneFile);
    plan.forEach((p,i)=>console.log(`   ♫ scene ${String(i+1).padStart(2)}  ${p.start.toFixed(1).padStart(5)}s  ${p.mood.padEnd(7)} volume ${p.g0.toFixed(2)} → ${p.g1.toFixed(2)}`)); }
  if(extWant!==false){
    if(extWant && GEN[extWant]){ extFile=require('./make-music').fileOf(extWant); extName=extWant+' (generated)';
      if(!fs.existsSync(extFile)){ try{ require('./make-music').makeTrack(extWant); }catch(e){ extFile=null; } } }
    else { const pick = extWant ? userTracks.find(n=>n.toLowerCase().includes(String(extWant).toLowerCase())) : userTracks[0];
      if(pick){ extFile=path.join(MDIR,pick); extName=pick; }
      else if(extWant) console.log(`♫ no file in music/ matches "${extWant}": no external track`);
      else if(!sceneKind) console.log('♫ no music yet: put a calm track (mp3 / m4a) in the music/ folder. See music/README.md'); } }
  const hasVoice=audioArgs.length>0;
  const extVol=+(opt('musicvol')||0.5), svOpt=opt('scenemusicvol'), sceneBase=sceneKind==='score'?0.5:1;
  const sceneVol = (svOpt!==null&&svOpt!==true&&isFinite(+svOpt)) ? +svOpt : (extFile ? +(sceneBase*0.6).toFixed(2) : (opt('musicvol')&&opt('musicvol')!==true ? +opt('musicvol') : sceneBase));
  if(sceneFile) console.log(`♫ scene music: ${sceneName}, volume ${sceneVol}${extFile?' (lowered and tucked under your track so they do not clash)':''}${hasVoice?' (dips while you speak)':''}`);
  if(extFile) console.log(`♫ your music track: ${extName}, volume ${extVol}${hasVoice?' (dips gently while you speak)':''}`);
  // ---- sound effects (whoosh, boom, gong...): made from the story's transitions/hook by tools/sfx.js ----
  let sfxFile=null;
  const sfxVol=+(opt('sfxvol')||0.35);
  if(!opt('nosfx') && sfx && sfx.length){ const S=require('./sfx'); sfxFile=path.join(DIR,'.sfx-temp.wav');
    // dominant key-moment sounds ignore the quiet sfx level (they play at ~0.9) and start early so their main hit lands exactly on the picture
    const evs=sfx.map(e=>e.dom?Object.assign({},e,{t:Math.max(0,e.t-(S.IMPACT[e.name]||0)),vol:(e.vol===undefined?1:e.vol)*0.9/sfxVol}):e);
    S.writeWav(sfxFile,S.renderSfx(evs,duration+0.5)); console.log(`♫ sound effects: ${sfx.filter(e=>!e.dom).length} soft (beeps at scene changes ...) + ${sfx.filter(e=>e.dom).length} dominant`); }
  const D=duration.toFixed(2);
  let nIn=hasVoice?2:1; const eIn=extFile?nIn++:-1, mIn=sceneFile?nIn++:-1, sIn=sfxFile?nIn++:-1;
  const musicArgs = [...(extFile?['-stream_loop','-1','-i',extFile]:[]), ...(sceneFile?['-i',sceneFile]:[])], sfxArgs = sfxFile ? ['-i',sfxFile] : [];
  const vChain = hasVoice ? [vf, shift<0?`adelay=${Math.round(-shift*1000)}:all=1`:null, 'apad'].filter(Boolean).join(',') : null;
  const fc=[], bed=[], nDuck=(extFile?1:0)+(sceneFile?1:0), vsL=['vsE','vsS'].slice(0,nDuck);   // one copy of the voice per music layer: the music ducks under it
  if(hasVoice){
    const vs=vsL.map(l=>`[${l}]`).join('');
    if(CINEMA && !opt('raw')){ // dry voice (also drives the music ducking) + reverb tail mixed under it
      fc.push(`[1:a]${vChain},asplit=${2+nDuck}[vd][vr]${vs}`, `[vr]${hallVerb()}[vw]`, `[vd][vw]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[v]`);
    } else fc.push(nDuck?`[1:a]${vChain},asplit=${1+nDuck}[v]${vs}`:`[1:a]${vChain}[v]`);
    bed.push('v'); }
  const fadeEnds=`afade=t=in:d=1.5,afade=t=out:st=${Math.max(0,duration-3.4).toFixed(2)}:d=3.4`;
  let envExpr='1';
  if(extFile && levels && levels.length && !opt('flatmusic')){ const g0=levels[0].g; const terms=[];
    for(let k=1;k<levels.length;k++){ const dg=levels[k].g-levels[k-1].g; if(Math.abs(dg)<0.005) continue; const b=levels[k].start; terms.push(`${dg.toFixed(3)}*min(1,max(0,(t-${(b-0.6).toFixed(2)})/1.2))`); }
    envExpr=`${g0.toFixed(3)}${terms.length?'+'+terms.join('+'):''}`; }
  if(extFile){ fc.push(`[${eIn}:a]volume='${extVol}*(${envExpr})':eval=frame,${fadeEnds}${sceneFile?',asplit=2[em][emk]':'[em]'}`);
    // your track tucks under the voice about 6 dB while you speak and swells back in the pauses
    if(hasVoice){ fc.push('[em][vsE]sidechaincompress=threshold=0.1:ratio=2.5:attack=40:release=900[emd]'); bed.push('emd'); } else bed.push('em'); }
  if(sceneFile){ fc.push(`[${mIn}:a]volume=${sceneVol},${fadeEnds}[sm]`);
    // scene music is already levelled per scene: it ducks under the voice, and under your own track so the two layers never clash
    let sl='sm';
    if(hasVoice){ fc.push('[sm][vsS]sidechaincompress=threshold=0.035:ratio=2.5:attack=30:release=700[smv]'); sl='smv'; }
    if(extFile){ fc.push(`[${sl}][emk]sidechaincompress=threshold=0.03:ratio=2.2:attack=80:release=900[smd]`); sl='smd'; }
    bed.push(sl); }
  let bedL=null;
  if(bed.length>=2){ fc.push(`[${bed.join('][')}]amix=inputs=${bed.length}:duration=first:dropout_transition=0:normalize=0[bed]`); bedL='bed'; } else if(bed.length===1) bedL=bed[0];
  if(sfxFile) fc.push(`[${sIn}:a]aresample=48000,lowpass=f=6000,volume=${sfxVol}[s]`);
  let audioOut=['-map','0:v'];
  if(bedL && sfxFile){ fc.push(`[${bedL}][s]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.89[a]`); }
  else if(bedL){ fc.push(`[${bedL}]alimiter=limit=0.89[a]`); }
  else if(sfxFile){ fc.push('[s]anull[a]'); }
  if(bedL||sfxFile) audioOut=['-filter_complex',fc.join(';'),'-map','0:v','-map','[a]','-c:a','aac','-b:a','192k'];
  const ff=spawn('ffmpeg',['-y','-hide_banner','-loglevel','error',
    '-f','image2pipe','-framerate',String(FPS*BLUR),'-c:v','mjpeg','-i','-', ...audioArgs, ...musicArgs, ...sfxArgs, ...audioOut,
    ...(BLUR>1?['-vf',`tmix=frames=${BLUR},trim=start_frame=${BLUR-1},framestep=${BLUR},setpts=N/(${FPS}*TB)`]:[]),
    '-c:v','libx264','-preset',DRAFT?'ultrafast':'veryfast','-crf',DRAFT?'26':'18','-pix_fmt','yuv420p','-r',String(FPS),'-t',D,'-movflags','+faststart', out],{stdio:['pipe','inherit','inherit']});
  ff.stdin.on('error',()=>{});
  const ffDone=new Promise(r=>ff.on('close',code=>r(code)));
  const t0=Date.now();
  // time of sub-frame i: output frame f = floor(i/BLUR); sub-frames are spread evenly across the open shutter, centred on the frame time
  const subT=i=>{ if(BLUR===1) return i/FPS; const f=Math.floor(i/BLUR), j=i%BLUR; return Math.max(0,Math.min(duration-0.001,f/FPS+((j+0.5)/BLUR-0.5)*SHUTTER/FPS)); };
  if(BLUR>1) console.log(`▶ motion blur: ${BLUR} sub-frames per frame, shutter ${Math.round(SHUTTER*360)}° (about ${BLUR}x slower)`);
  // every renderer takes the next free frame; finished frames are handed to ffmpeg strictly in order
  let next=0, written=0, failure=null; const done=new Map(), AHEAD=WORKERS*4*BLUR;
  let chain=Promise.resolve();
  const flush=()=>chain=chain.then(async()=>{
    while(done.has(written)){ const buf=done.get(written); done.delete(written); const i=written++, fr=Math.floor(i/BLUR);
      if(!ff.stdin.write(buf)) await new Promise(r=>ff.stdin.once('drain',r));
      if(i%(FPS*BLUR)===0||i===NT-1){ const p=(i+1)/NT, el=(Date.now()-t0)/1000; process.stdout.write(`\r▶ frame ${fr+1}/${N}  ${(p*100).toFixed(0)}%  ~${Math.max(0,el/p-el).toFixed(0)}s left   `); } } });
  await Promise.all(pool.map(async w=>{
    try{ for(;;){ const i=next++; if(i>=NT||failure) break;
        while(i-written>=AHEAD && !failure) await new Promise(r=>setTimeout(r,4));   // do not run far ahead of ffmpeg (memory)
        await w.page.evaluate(t=>window.__ENGINE.seek(t), subT(i));
        done.set(i, await w.page.screenshot({type:'jpeg', quality:JQ}));
        await flush(); }
    }catch(e){ failure=failure||e; } }));
  if(failure){ ff.stdin.end(); await Promise.all(pool.map(w=>w.browser.close().catch(()=>{}))); throw failure; }
  await flush();
  ff.stdin.end(); await Promise.all(pool.map(w=>w.browser.close().catch(()=>{})));
  const code=await ffDone; if(sfxFile) try{ fs.unlinkSync(sfxFile); }catch(e){}
  if(sceneFile) try{ fs.unlinkSync(sceneFile); }catch(e){}
  if(code){ console.error(`\n✗ ffmpeg failed (code ${code}). Check that the voice file plays, or try again without it.`); process.exit(1); }
  if(A && A.ok){ const f=VR.writeReport(topic,A,(tight?`| Tightened | ${tight.before.toFixed(1)} s → ${tight.after.toFixed(1)} s: ${tight.nCuts} long pauses cut to at most ${(+opt('maxgap')||0.25)} s (the times below are in the tightened recording) |\n`:'')+`| Scene music | ${sceneFile?sceneName+', volume '+sceneVol:'none'} |\n| Your music track | ${extFile?extName+', volume '+extVol:'none (put a track in music/)'} |\n`); console.log(`\n✓ voice report: ${path.relative(ROOT,f)}`); }
  console.log(`\n✓ ${path.relative(ROOT,out)}  (${(duration).toFixed(1)}s, ${shots.length} shots, ${VW*SCALE}x${VH*SCALE}, rendered in ${((Date.now()-t0)/60000).toFixed(1)} min)`);
})().catch(e=>{ console.error('✗',e.message); process.exit(1); });
