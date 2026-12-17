/* node cdpthumb.js <topic/thumbnail> <out.png> [t]  -> 1280x720 frame via CDP (no playwright) */
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const [dir,out,tArg='2']=process.argv.slice(2);const ROOT=path.resolve(__dirname,'../../..');
const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const port=9300+Math.floor(Math.random()*500);const ch=spawn(exe,['--no-sandbox','--disable-gpu',`--remote-debugging-port=${port}`,'--hide-scrollbars','--force-device-scale-factor=1','about:blank'],{stdio:'ignore'});
for(let i=0;i<50;i++){try{await fetch(`http://127.0.0.1:${port}/json/version`);break}catch(e){await sleep(200)}}
try{const t=await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json();const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const cb={},ev=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&cb[d.id]){cb[d.id](d);delete cb[d.id]}else if(d.method)ev.push(d)};
const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;cb[i]=d=>d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);ws.send(JSON.stringify({id:i,method,params}))});
await send('Page.enable');await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:'file://'+path.join(ROOT,dir,'index.html')+'?render=1'});
for(let i=0;i<100;i++){const r=await send('Runtime.evaluate',{expression:'!!window.__ENGINE'});if(r.result.value)break;await sleep(200)}
await send('Runtime.evaluate',{expression:'window.__ENGINE.ready',awaitPromise:true});await sleep(500);
const r=await send('Runtime.evaluate',{expression:`window.__ENGINE.seek(${tArg})`,awaitPromise:true});if(r.exceptionDetails)console.log('seek error',JSON.stringify(r.exceptionDetails).slice(0,500));await sleep(300);
const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out,Buffer.from(s.data,'base64'));
const errs=ev.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>(e.params.exceptionDetails.exception&&e.params.exceptionDetails.exception.description||e.params.exceptionDetails.text).split('\n')[0]);console.log('ok',errs.join(' | '));}catch(e){console.log('FAIL',e.message)}
ch.kill();process.exit(0)})();
