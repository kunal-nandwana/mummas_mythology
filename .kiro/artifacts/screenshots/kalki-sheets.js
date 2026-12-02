const fs=require('fs'),cp=require('child_process');
const rows=fs.readFileSync('kalki-avatar-long-form/script.md','utf8').split('\n').filter(l=>/^\| \d+ \|/.test(l)).map(l=>{const c=l.split('|').map(x=>x.trim());const [m,s]=c[2].split(':');return {n:+c[1],start:(+m)*60+parseFloat(s),dur:parseFloat(c[3])}});
const [from,to,frac='.5']=process.argv.slice(2);
const pick=rows.filter(r=>r.n>=+from&&r.n<=+to);
const times=pick.map(r=>(r.start+r.dur*(+frac)).toFixed(2));
console.log(pick.map(r=>r.n).join(','));
cp.execSync(`TW=${process.env.TW||640} node .kiro/artifacts/screenshots/shot3.js kalki-avatar-long-form .kiro/artifacts/screenshots/out/k_${from}_${to}.png ${times.join(',')} ${process.env.COLS||3}`,{stdio:'inherit'});
