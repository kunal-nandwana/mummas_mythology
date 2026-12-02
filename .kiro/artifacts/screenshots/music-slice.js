/* node music-slice.js <topic> <fromShot> <toShot> <out.wav>: build the score for only shots from..to (1-based) in headless Chrome, report timing + save wav */
const path=require('path'),fs=require('fs');
const PW='/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core';
const {chromium}=require(PW);const ROOT=path.resolve(__dirname,'../../..');const [topic,a,b,out]=process.argv.slice(2);
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const br=await chromium.launch({executablePath:exe,args:['--no-sandbox']});const p=await br.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.join(ROOT,topic,'index.html')+'?render=1');await p.waitForFunction(()=>window.__ENGINE,null,{timeout:20000});await p.evaluate(()=>window.__ENGINE.ready);
const t0=Date.now();
const r=await p.evaluate(async([a,b,mus])=>{const E=window.__ENGINE,P=E.plan,sl=P.shots.slice(a-1,b),off=sl[0].start;const plan={shots:sl.map(s=>Object.assign({},s,{start:s.start-off,end:s.end-off})),duration:sl[sl.length-1].end-off};const cfg=Object.assign({},E.cfg,{shots:E.cfg.shots.slice(a-1,b)});if(mus)cfg.music=Object.assign({},cfg.music,JSON.parse(mus));
 const buf=await E.buildMusic(cfg,plan);const d=buf.getChannelData(0),e=buf.getChannelData(1),n=d.length,o=new DataView(new ArrayBuffer(44+n*4));const w=(q,s)=>{for(let i=0;i<s.length;i++)o.setUint8(q+i,s.charCodeAt(i))};w(0,'RIFF');o.setUint32(4,36+n*4,true);w(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,2,true);o.setUint32(24,buf.sampleRate,true);o.setUint32(28,buf.sampleRate*4,true);o.setUint16(32,4,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,n*4,true);let q=44;for(let i=0;i<n;i++){o.setInt16(q,Math.max(-1,Math.min(1,d[i]))*32767,true);o.setInt16(q+2,Math.max(-1,Math.min(1,e[i]))*32767,true);q+=4}
 const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return {dur:buf.duration,b64:btoa(s)};},[+a,+b,process.env.MUS||'']);
console.log('slice',a,b,'audio s',r.dur.toFixed(1),'build s',((Date.now()-t0)/1000).toFixed(1),errs.length?'ERR '+errs.slice(0,3):'no errors');
fs.writeFileSync(out,Buffer.from(r.b64,'base64'));await br.close();})();
