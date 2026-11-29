#!/usr/bin/env node
/* =====================================================================
   AUDIO GRAPH: builds the ffmpeg -filter_complex that mixes your voice, your music track (external layer),
   the scene music (scene layer) and the sound effects. Used by tools/render.js.
     node tools/audiograph.js --selftest   checks every combination (voice on/off, cinema on/off, each music layer on/off, sfx on/off):
                                          every [label] is made exactly once and used exactly once, and the output is [a].
   (Nov 2026 fix: with voice + scene music but no external track, the voice copy was labelled [vsE] while the scene layer
    asked for [vsS] -> ffmpeg "Stream specifier 'vsS' matches no streams".)
   ===================================================================== */

/* o: {hasVoice, cinema, vChain, verb, extIn, sceneIn, sfxIn (input numbers or -1), extVol, envExpr, sceneVol, fadeEnds, sfxVol}
   -> array of filter strings ending in [a], or null when there is no audio at all */
function buildGraph(o){
  const fc=[], bed=[], hasExt=o.extIn>=0, hasScene=o.sceneIn>=0, hasSfx=o.sfxIn>=0;
  // one copy of the voice per music layer that ducks under it, each with its OWN label
  const vsL=[...(hasExt?['vsE']:[]), ...(hasScene?['vsS']:[])];
  if(o.hasVoice){
    const vs=vsL.map(l=>`[${l}]`).join('');
    if(o.cinema){ fc.push(`[1:a]${o.vChain},asplit=${2+vsL.length}[vd][vr]${vs}`, `[vr]${o.verb}[vw]`, `[vd][vw]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[v]`); }
    else fc.push(vsL.length?`[1:a]${o.vChain},asplit=${1+vsL.length}[v]${vs}`:`[1:a]${o.vChain}[v]`);
    bed.push('v'); }
  if(hasExt){
    fc.push(`[${o.extIn}:a]volume='${o.extVol}*(${o.envExpr||1})':eval=frame,${o.fadeEnds}${hasScene?',asplit=2[em][emk]':'[em]'}`);
    // your track tucks under the voice about 6 dB while you speak and swells back in the pauses
    if(o.hasVoice){ fc.push('[em][vsE]sidechaincompress=threshold=0.1:ratio=2.5:attack=40:release=900[emd]'); bed.push('emd'); } else bed.push('em'); }
  if(hasScene){
    fc.push(`[${o.sceneIn}:a]volume=${o.sceneVol},${o.fadeEnds}[sm]`);
    // scene music ducks under the voice, and under your own track so the two layers never clash
    let sl='sm';
    if(o.hasVoice){ fc.push('[sm][vsS]sidechaincompress=threshold=0.035:ratio=2.5:attack=30:release=700[smv]'); sl='smv'; }
    if(hasExt){ fc.push(`[${sl}][emk]sidechaincompress=threshold=0.03:ratio=2.2:attack=80:release=900[smd]`); sl='smd'; }
    bed.push(sl); }
  let bedL=null;
  if(bed.length>=2){ fc.push(`[${bed.join('][')}]amix=inputs=${bed.length}:duration=first:dropout_transition=0:normalize=0[bed]`); bedL='bed'; }
  else if(bed.length===1) bedL=bed[0];
  if(hasSfx) fc.push(`[${o.sfxIn}:a]aresample=48000,lowpass=f=6000,volume=${o.sfxVol}[s]`);
  if(bedL && hasSfx) fc.push(`[${bedL}][s]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.89[a]`);
  else if(bedL) fc.push(`[${bedL}]alimiter=limit=0.89[a]`);
  else if(hasSfx) fc.push('[s]anull[a]');
  else return null;
  return fc; }

/* every [label] that is not an input stream (N:a) must be produced exactly once and consumed exactly once; [a] is the output */
function checkGraph(fc){
  const made={}, used={}, errs=[];
  fc.forEach(f=>{ const m=/^((?:\[[^\]]+\])*)([^\[]*)((?:\[[^\]]+\])*)$/.exec(f.replace(/'[^']*'/g,"''"));
    if(!m){ errs.push('cannot read filter: '+f.slice(0,60)); return; }
    const ins=(m[1].match(/\[([^\]]+)\]/g)||[]).map(x=>x.slice(1,-1)), outs=(m[3].match(/\[([^\]]+)\]/g)||[]).map(x=>x.slice(1,-1));
    ins.forEach(l=>{ if(!/^\d+:a$/.test(l)) used[l]=(used[l]||0)+1; }); outs.forEach(l=>{ made[l]=(made[l]||0)+1; }); });
  Object.keys(used).forEach(l=>{ if(!made[l]) errs.push(`[${l}] is used but never made`); if(used[l]>1) errs.push(`[${l}] is used ${used[l]} times`); });
  Object.keys(made).forEach(l=>{ if(made[l]>1) errs.push(`[${l}] is made ${made[l]} times`); if(l!=='a' && !used[l]) errs.push(`[${l}] is made but never used`); });
  if(!made.a) errs.push('no [a] output');
  return errs; }

module.exports={buildGraph, checkGraph};

if(require.main===module && process.argv.includes('--selftest')){
  let bad=0, n=0;
  for(const hasVoice of [false,true]) for(const cinema of [false,true]) for(const ext of [false,true]) for(const scene of [false,true]) for(const sfx of [false,true]){
    if(cinema && !hasVoice) continue;
    let k=hasVoice?2:1; const extIn=ext?k++:-1, sceneIn=scene?k++:-1, sfxIn=sfx?k++:-1;
    const fc=buildGraph({hasVoice,cinema,vChain:'highpass=f=80',verb:'anull',extIn,sceneIn,sfxIn,extVol:.5,envExpr:'1',sceneVol:1,fadeEnds:'afade=t=in:d=1.5',sfxVol:.35});
    const name=`voice ${hasVoice?'on':'off'}, cinema ${cinema?'on':'off'}, your track ${ext?'on':'off'}, scene music ${scene?'on':'off'}, sfx ${sfx?'on':'off'}`;
    n++;
    if(!fc){ const ok=!hasVoice&&!ext&&!scene&&!sfx; console.log((ok?'✓ ':'✗ ')+name+': no audio'); if(!ok) bad++; continue; }
    const errs=checkGraph(fc); console.log((errs.length?'✗ ':'✓ ')+name+(errs.length?': '+errs.join('; '):''));
    if(errs.length) bad++; }
  // the exact case from the owner's Mac (voice + cinema + scene music + sfx, no external track) must use [vsS]
  const own=buildGraph({hasVoice:true,cinema:true,vChain:'x',verb:'anull',extIn:-1,sceneIn:2,sfxIn:3,extVol:.5,sceneVol:1,fadeEnds:'anull',sfxVol:.35}).join(';');
  if(!/asplit=3\[vd\]\[vr\]\[vsS\]/.test(own)){ console.log('✗ voice + scene music only does not split the voice into [vsS]'); bad++; } else console.log('✓ voice + scene music only: voice copy is [vsS] (the bug on the Mac)');
  console.log(bad?`\n${bad} of ${n} combinations broken`:`\nall ${n} combinations OK`); process.exit(bad?1:0); }
