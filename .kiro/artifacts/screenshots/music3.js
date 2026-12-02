/* node music3.js <topic> [out.wav]: builds the composed music in headless Chrome, prints loudness per shot and saves wav */
const path=require('path'),fs=require('fs');
const PW='/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core';
const {chromium}=require(PW);const ROOT=path.resolve(__dirname,'../../..');const [topic,out]=process.argv.slice(2);
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.join(ROOT,topic,'index.html')+'?clean=1');const t0=Date.now();
await p.waitForFunction(()=>window.__ENGINE,null,{timeout:20000});await p.evaluate(()=>window.__ENGINE.ready);
const r=await p.evaluate(()=>{const b=window.__ENGINE.musicBuffer();if(!b)return null;const d=b.getChannelData(0),sr=b.sampleRate,plan=window.__ENGINE.plan,o=[];let pk=0;for(const s of plan.shots){let sum=0,n=0;for(let i=Math.floor(s.start*sr);i<Math.min(d.length,Math.floor(s.end*sr));i++){sum+=d[i]*d[i];n++;}o.push(+(20*Math.log10(Math.sqrt(sum/n)+1e-9)).toFixed(1));}for(let i=0;i<d.length;i+=7)pk=Math.max(pk,Math.abs(d[i]));return {dur:b.duration,sr,ch:b.numberOfChannels,rmsDb:o,peak:pk};});
console.log('music build ms',Date.now()-t0,JSON.stringify(r),errs.length?'ERR '+errs.slice(0,3):'no errors');
if(out&&r){const w=await p.evaluate(async()=>Array.from(await window.__ENGINE.musicWav()));fs.writeFileSync(out,Buffer.from(w));console.log('saved',out,fs.statSync(out).size);}
await b.close();})();
