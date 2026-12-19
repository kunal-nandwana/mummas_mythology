/* node sheet16.js <topic> <out.png> <a-b> [fracs=.5] [cols=3] [thumbW=640]  : contact sheet of shots a..b (1-based) at given fractions of each shot */
const path=require('path'),fs=require('fs');
const {chromium}=require('/inner_container/opt/toolchains/.nvm/versions/node/v24.24.0/lib/node_modules/@playwright/mcp/node_modules/playwright-core');
const [topic,out,rng,fr='.5',colsArg='3',twArg='640']=process.argv.slice(2);const ROOT=path.resolve(__dirname,'../../..');
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.join(ROOT,topic,'index.html')+'?render=1');await p.waitForFunction(()=>window.__ENGINE);await p.evaluate(()=>window.__ENGINE.ready);await p.waitForTimeout(300);
const info=await p.evaluate(()=>window.__ENGINE.plan.shots.map(s=>({s:s.start,e:s.end})));
const [a,z]=rng.split('-').map(Number);const fs2=fr.split(',').map(Number);const items=[];
for(let i=a;i<=(z||a);i++)for(const f of fs2){const sh=info[i-1];if(!sh)continue;const t=+(sh.s+(sh.e-sh.s)*f).toFixed(2);await p.evaluate(t=>window.__ENGINE.seek(t),t);items.push({i,t,b:(await p.screenshot({type:'jpeg',quality:84})).toString('base64')});}
const cols=+colsArg,w=+twArg,h=Math.round(w*9/16),rows=Math.ceil(items.length/cols);const sh=await b.newPage({viewport:{width:cols*(w+4),height:rows*(h+4)}});
await sh.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px">`+items.map(x=>`<div style="position:relative"><img width="${w}" height="${h}" src="data:image/jpeg;base64,${x.b}"><b style="position:absolute;left:0;top:0;background:#c22;color:#fff;font:14px sans-serif;padding:2px 6px">#${x.i} ${x.t}s</b></div>`).join(''));
await sh.waitForTimeout(300);fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});await sh.screenshot({path:out});console.log('ok',items.length,'frames; total',info[info.length-1].e.toFixed(1),'s',errs.length?'ERRORS '+[...new Set(errs)].slice(0,4).join(' | '):'no errors');await b.close();})();
