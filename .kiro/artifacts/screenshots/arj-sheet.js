/* node arj-sheet.js out.png t1 t2 ... : contact sheet of frames of arjuna-vanvas-short-form (270x480 each) */
const path=require('path'),fs=require('fs');const {chromium}=require('/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core');
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:540,height:960}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../../../arjuna-vanvas-short-form/index.html')+'?render=1');await p.waitForFunction(()=>window.__ENGINE);await p.evaluate(()=>window.__ENGINE.ready);await p.waitForTimeout(300);
const ts=process.argv.slice(3).map(Number),imgs=[];
for(const t of ts){await p.evaluate(t=>window.__ENGINE.seek(t),t);await p.waitForTimeout(120);imgs.push((await p.screenshot({type:'jpeg',quality:70})).toString('base64'));}
const n=ts.length,cols=Math.min(n,6),rows=Math.ceil(n/cols);
const pg=await b.newPage({viewport:{width:cols*270,height:rows*480}});
await pg.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},270px)">`+imgs.map((d,i)=>`<div style="position:relative"><img width=270 height=480 src="data:image/jpeg;base64,${d}"><span style="position:absolute;left:4px;top:4px;color:#0f0;font:12px sans-serif">${ts[i]}</span></div>`).join('')+'</body>');
await pg.waitForTimeout(300);await pg.screenshot({path:process.argv[2]});console.log('ok',errs.join('|'));await b.close()})();
