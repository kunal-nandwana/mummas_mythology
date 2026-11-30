/* क्या लक्ष्मण जी 14 साल तक नहीं सोए थे? — Short, about 75 s. Words come exactly from my-script.md (long lines are split over several shots).
   Build: node tools/build.js lakshman-14-saal-short-form
   Tone: a calm "myth vs. what the text really says" narrator. Quiet wonder -> gentle surprise -> respect (bhakti).
   Look: near black-and-white grey-green night. ONE accent only = soft gold (the 14 moons on the arch, hut lamp light, crowns and jewellery,
         fireflies, Valmiki's ring-wheel, the verse). Huge cratered cream moon, thin white rim light on everyone, black banyans, mist.
   Captions: film-style serif (captionStyle:'film'), low on the picture. No hook text, no intro, no end card.
   Sound: NO scene music, NO beeps at scene changes, NO sound effects. Only the owner's own track from music/ (see music/README.md).
   Places: forest with banyans and a dome hut (full-moon night), Urmila's chamber, Valmiki's ashram, a courtyard of singing women. */

/* ---------- own pieces (new for this video) ---------- */
let _lkN=0;
/* soft radial light with its OWN gradient id (safe on every shot) */
const GLOW=(x,y,r,col,op)=>{ const id='lkg'+(_lkN++); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset=".45" stop-color="${col}" stop-opacity="${r1(op*.4)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; };
const GOLD='#e6c978', GOLD2='#f4e2a6', CREAM='#ece6cc';
const NIGHTSKY=()=>skyBand([[0,'#020504'],[.38,'#08110e'],[.7,'#121e19'],[1,'#1d2a25']]);
const STARS=(n,h,k)=>{ let o=''; for(let i=0;i<n;i++){ const x=(i*149+k*53)%520+10, y=(i*83+k*29)%h+6; o+=A('flick:'+r1(1.4+(i%5)*.5),`<circle cx="${x}" cy="${y}" r="${i%9?.9:1.5}" fill="#e8ecdf" opacity="${r1(.3+(i%4)*.1)}"/>`); } return o; };

/* a huge cratered full moon: soft halo, pale maria, craters with lit rims, thin white rim */
function CMOON(x,y,r,o){ o=o||{}; let s=GLOW(x,y,r*2.3,'#d8e4da',(o.halo||.26))+GLOW(x,y,r*1.45,'#f2eed8',.3);
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${CREAM}"/>`;
  [[-.28,-.2,.4,.3],[.3,.2,.34,.26],[.02,.52,.28,.2],[-.42,.34,.2,.16],[.4,-.42,.17,.16],[-.05,-.05,.2,.12]].forEach(([a,b,c,op])=>{ s+=`<ellipse cx="${r1(x+a*r)}" cy="${r1(y+b*r)}" rx="${r1(r*c)}" ry="${r1(r*c*.88)}" fill="#c3bd9f" opacity="${op}"/>`; });
  [[-.52,.1,.1],[.1,-.56,.12],[.56,.02,.09],[-.16,.22,.13],[.22,.58,.1],[-.58,-.36,.08],[.46,-.56,.07],[.0,.0,.05],[-.32,.64,.07],[.64,.4,.06],[.3,-.2,.08],[-.1,-.3,.06]].forEach(([a,b,c])=>{ const cx=r1(x+a*r), cy=r1(y+b*r), cr=r1(r*c);
    s+=`<circle cx="${cx}" cy="${cy}" r="${cr}" fill="#bdb79a" opacity=".7"/><path d="M${r1(cx-cr)} ${cy} A${cr} ${cr} 0 0 1 ${cx} ${r1(cy-cr)}" stroke="#fffbea" stroke-width="${r1(Math.max(.8,cr*.12))}" fill="none" opacity=".55"/>`; });
  s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".5"/>`;
  return s; }

/* the 14 moons on an arch (one for every year). o: delay/step (pop in one by one), pre (already there), gold (lit gold), dim:[times] (go out one by one) */
function ARCH14(cx,cy,R,o){ o=Object.assign({delay:.4,step:.2,r:16,pre:false,gold:false,dim:null,thread:true},o||{}); let s='';
  const arc=`M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy}`;
  if(o.thread) s+= o.pre ? `<path d="${arc}" fill="none" stroke="${GOLD}" stroke-width="1.4" opacity="${o.gold?.8:.45}"/>`
    : A(`draw:${o.delay}:${r1(o.step*13)}`,`<path d="${arc}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" fill="none" stroke="${GOLD}" stroke-width="1.4" opacity=".5"/>`);
  for(let i=0;i<14;i++){ const a=Math.PI*(1-i/13), x=r1(cx+R*Math.cos(a)), y=r1(cy-R*Math.sin(a)), r=o.r, fill=o.gold?GOLD2:CREAM;
    let m=`<g transform="translate(${x} ${y})"><circle r="${r*2.1}" fill="${GOLD}" opacity="${o.gold?.22:.1}"/><circle r="${r}" fill="${fill}"/><circle cx="${r1(-r*.3)}" cy="${r1(-r*.2)}" r="${r1(r*.26)}" fill="#bdb79a" opacity=".6"/><circle cx="${r1(r*.34)}" cy="${r1(r*.28)}" r="${r1(r*.2)}" fill="#bdb79a" opacity=".55"/><circle r="${r}" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/></g>`;
    if(!o.pre) m=A(`pop:${r1(o.delay+i*o.step)}`,m);
    if(o.dim) m=A(`fadeout:${o.dim[i]}:.9`,m);
    s+=m; }
  return s; }

const MIST=(y,n,op,col)=>{ let o=''; for(let i=0;i<n;i++) o+=A(`drift:${(i%2?-1:1)*(60+i*14)}:0:${12+i*3}`,`<ellipse cx="${(i*173)%560}" cy="${y+(i*37)%70}" rx="${190+(i%3)*60}" ry="${20+(i%2)*10}" fill="${col||'#a9bbb1'}" opacity="${op||.1}"/>`); return o; };
/* fireflies: soft gold, wandering */
const FLIES=(n,y0,y1,k)=>{ let o=''; for(let i=0;i<n;i++){ const x=(i*131+k*47)%500+20, y=y0+((i*71+k*19)%(y1-y0)); o+=A('flick:'+r1(1.2+(i%5)*.4),A(`bob:${6+(i%4)*3}:${r1(1.1+(i%3)*.45)}`,`<circle cx="${x}" cy="${y}" r="9" fill="${GOLD}" opacity=".16"/><circle cx="${x}" cy="${y}" r="2.1" fill="#fff0b8"/>`)); } return o; };
/* ground / hills with a faint moon-lit crest */
function RIDGE(y,amp,ph,col,rim,wave){ let d=`M-20 ${y}`, e=''; for(let x=-20;x<=560;x+=24){ const yy=r1(y-amp*(Math.sin(x*(wave||.012)+ph)*.6+Math.sin(x*.031+ph*2)*.4)); d+=` L${x} ${yy}`; e+=(e?' L':'M')+`${x} ${yy}`; }
  return `<path d="${d} L560 1000 L-20 1000Z" fill="${col}"/>`+(rim?`<path d="${e}" stroke="${rim}" stroke-width="1.6" fill="none" opacity=".45"/>`:''); }

/* banyan: heavy flat crown, thick trunk, hanging aerial roots (pure black shapes) */
function BAN(x,y,s,col){ const k=s; let o='';
  for(let i=0;i<9;i++){ const dx=(-170+i*42)*k, top=y-250*k+(Math.abs(i-4)*8)*k, sw=(i%3===0?9:3.2)*k, bend=((i*7)%5-2)*5*k;
    o+=`<path d="M${r1(x+dx)} ${r1(top)} C${r1(x+dx+bend)} ${r1(top+(y-top)*.35)} ${r1(x+dx-bend)} ${r1(top+(y-top)*.7)} ${r1(x+dx*1.02)} ${r1(y)}" stroke="${col}" stroke-width="${r1(sw)}" fill="none" stroke-linecap="round"/>`; }
  o+=`<path d="M${r1(x-46*k)} ${r1(y)} C${r1(x-20*k)} ${r1(y-60*k)} ${r1(x-22*k)} ${r1(y-170*k)} ${r1(x-26*k)} ${r1(y-290*k)} L${r1(x+26*k)} ${r1(y-290*k)} C${r1(x+24*k)} ${r1(y-170*k)} ${r1(x+22*k)} ${r1(y-60*k)} ${r1(x+52*k)} ${r1(y)}Z" fill="${col}"/>`;
  [[0,-318,200,70],[-130,-296,100,56],[130,-298,104,58],[-60,-352,110,50],[64,-356,112,52],[-190,-268,60,38],[192,-270,62,40],[0,-384,80,36]].forEach(([dx,dy,rx,ry])=>{ o+=`<ellipse cx="${r1(x+dx*k)}" cy="${r1(y+dy*k)}" rx="${r1(rx*k)}" ry="${r1(ry*k)}" fill="${col}"/>`; });
  return o; }
/* dark trunks + hanging roots at the picture edges (in front of everything) */
const FRAMEROOTS=(k)=>`<path d="M-40 1000 L-40 -30 L34 -30 C26 280 46 700 84 1000Z" fill="#010302"/><path d="M580 1000 L580 -30 L506 -30 C516 300 494 700 452 1000Z" fill="#010302"/>`+
  [[110,210],[150,150],[196,260],[352,180],[404,250],[446,140]].map(([x,l],i)=>A(`rock:${r1(1.2+i*.2)}:${r1(.4+i*.07)}:${x}:-20`,`<path d="M${x} -20 C${x+4*(i%2?1:-1)} ${l*.4} ${x-5*(i%2?1:-1)} ${l*.75} ${x} ${l}" stroke="#010302" stroke-width="${i%3?3:5}" fill="none" stroke-linecap="round"/>`)).join('')+MIST(780,2,.08);

/* dome hut (parnakuti). lit = soft gold lamp glow in the doorway */
function HUTD(x,y,s,lit){ let o=`<g transform="translate(${x} ${y}) scale(${s})">`;
  if(lit) o+=`<ellipse cx="0" cy="6" rx="120" ry="14" fill="${GOLD}" opacity=".12"/>`;
  o+=`<path d="M-86 0 C-90 -96 -44 -138 0 -138 C44 -138 90 -96 86 0Z" fill="#050a08"/>`;
  [[-28,84],[-56,74],[-84,56],[-110,32]].forEach(([b,w])=>{ o+=`<path d="M${-w} ${b} Q0 ${b-12} ${w} ${b}" stroke="#18241f" stroke-width="2.2" fill="none"/>`; });
  o+=`<path d="M-20 0 L-20 -46 Q0 -70 20 -46 L20 0Z" fill="${lit?'#3a3016':'#020403'}"/>`;
  if(lit) o+=A('flick:3.1',`<path d="M-20 0 L-20 -46 Q0 -70 20 -46 L20 0Z" fill="${GOLD}" opacity=".55"/>`)+GLOW(0,-26,70,GOLD,.28);
  o+=`<path d="M-4 -138 L0 -158 L4 -138Z" fill="#050a08"/><path d="M-86 0 C-90 -96 -44 -138 0 -138" stroke="#a6bbb0" stroke-width="1.6" fill="none" opacity=".4"/></g>`;
  return o; }

/* the whole forest night as layers. o.moon=[x,y,r], o.arch=[cx,cy,R,opts], o.hut=[x,y,s,lit] */
function FOREST(o){ o=Object.assign({moon:[300,300,130],arch:null,hut:null,flies:9,k:0,ground:690,ban:[[100,732,.82],[452,742,.88]],far:[[70,700,.5],[480,708,.55]]},o);
  return {
    sky:()=>NIGHTSKY()+STARS(30,380,o.k)+CMOON(o.moon[0],o.moon[1],o.moon[2])+(o.arch?ARCH14(o.arch[0],o.arch[1],o.arch[2],o.arch[3]):''),
    far:()=>RIDGE(610,34,.6+o.k,'#0c1613','#6d8479')+o.far.map(([x,y,s])=>BAN(x,y,s,'#08110e')).join('')+MIST(580,3,.1),
    mid:()=>(o.hut?HUTD(o.hut[0],o.hut[1],o.hut[2],o.hut[3]):'')+o.ban.map(([x,y,s])=>BAN(x,y,s,'#040907')).join('')+MIST(660,3,.12),
    art:()=>RIDGE(o.ground,10,1.1+o.k,'#060b09','#7c9488',.02)+(o.extra?o.extra():'')+FLIES(o.flies,430,700,o.k),
    near:()=>FRAMEROOTS()+FLIES(3,520,780,o.k+5) }; }

/* a mat of kusha grass the brothers rest on */
const MAT=(x,y,rx)=>{ let g=''; for(let i=0;i<22;i++){ const gx=x-rx+((i*47)%(rx*2)); g+=`<path d="M${gx} ${y+4} q${(i%3-1)*3} -14 ${(i%5-2)*4} -${12+(i%4)*4}" stroke="#2c3b34" stroke-width="1.6" fill="none"/>`; }
  return `<ellipse cx="${x}" cy="${y+6}" rx="${rx}" ry="16" fill="#14201b"/><ellipse cx="${x}" cy="${y+2}" rx="${rx-14}" ry="11" fill="#1b2a24"/>`+g; };

/* ---------- Urmila's chamber ---------- */
let _clN=0;
function CHAMBER(view){ const id='lkc'+(_clN++); const WIN='M170 470 L170 280 Q170 190 270 160 Q370 190 370 280 L370 470Z';
  let o=`<rect width="540" height="960" fill="#0b1210"/>`;
  for(let i=0;i<7;i++) o+=`<path d="M${40+i*80} 0 L${40+i*80} 700" stroke="#101a16" stroke-width="2"/>`;
  o+=`<path d="M0 720 L540 720 L540 960 L0 960Z" fill="#060b09"/><path d="M0 720 L540 720" stroke="#26342d" stroke-width="2"/>`;
  o+=`<clipPath id="${id}"><path d="${WIN}"/></clipPath><g clip-path="url(#${id})"><rect x="160" y="150" width="220" height="330" fill="#16231f"/>`+CMOON(270,320,92,{halo:.2});
  if(view==='forest'){ o+=`<path d="M160 470 L160 428 Q190 410 214 424 Q236 404 262 422 Q290 402 318 420 Q346 408 380 426 L380 470Z" fill="#030605"/>`+
      `<g transform="translate(330 424)"><circle cy="-30" r="4.6" fill="#030605"/><rect x="-5" y="-25" width="10" height="26" rx="3" fill="#030605"/><path d="M8 -30 Q18 -14 8 2" stroke="#030605" stroke-width="2" fill="none"/><circle cy="-34" r="1.2" fill="${GOLD2}"/></g>`; }
  o+=`</g><path d="${WIN}" fill="none" stroke="#26352e" stroke-width="12"/><path d="${WIN}" fill="none" stroke="#9db3a8" stroke-width="1.4" opacity=".35"/>`+
     `<path d="M270 162 L270 470 M170 330 L370 330" stroke="#0a110e" stroke-width="5"/><rect x="152" y="470" width="236" height="20" rx="4" fill="#1b2924"/><rect x="152" y="470" width="236" height="3" fill="#8fa89b" opacity=".4"/>`;
  o+=`<path d="M170 490 L370 490 L520 930 L60 930Z" fill="#dfe8dc" opacity=".055"/>`;
  return o; }
function URMILA(x,y){ return `<g transform="translate(${x} ${y})">`+
  `<rect x="-66" y="-30" width="128" height="32" rx="14" fill="#34413b"/><rect x="-60" y="-30" width="116" height="2" fill="#a9bdb2" opacity=".35"/>`+
  `<ellipse cx="-6" cy="-46" rx="42" ry="30" fill="#030605"/>`+
  `<ellipse cx="4" cy="-48" rx="27" ry="30" fill="#8d9b94"/><ellipse cx="16" cy="-42" rx="13" ry="22" fill="#6c7b74" opacity=".5"/>`+
  `<path d="M-28 -56 Q-24 -88 6 -86 Q36 -84 30 -52 Q12 -70 -28 -56Z" fill="#030605"/>`+
  `<path d="M-10 -47 q7 5 14 0 M10 -47 q7 5 13 0" stroke="#16201c" stroke-width="2.1" fill="none" stroke-linecap="round"/><path d="M-12 -55 q8 -4 16 -1 M10 -56 q8 -3 14 1" stroke="#16201c" stroke-width="1.4" fill="none"/>`+
  `<path d="M7 -44 l-2 10 l5 0" stroke="#5c6b64" stroke-width="1.5" fill="none"/><path d="M-3 -26 q8 4 15 -1" stroke="#46544d" stroke-width="2" fill="none" stroke-linecap="round"/>`+
  `<circle cx="5" cy="-67" r="2.6" fill="${GOLD2}"/><circle cx="-22" cy="-38" r="3" fill="${GOLD}"/>`+
  `<path d="M27 -64 Q36 -46 25 -24" stroke="#e8f0ea" stroke-width="1.4" fill="none" opacity=".6"/>`+
  `<ellipse cx="-8" cy="-14" rx="18" ry="9" fill="#7a8982"/>`+
  A('bob:1.4:2.1',`<path d="M-16 -2 C-2 -36 42 -40 86 -32 C146 -26 196 -32 252 -22 C300 -16 330 -12 342 0 L-16 0Z" fill="#303e37"/>`+
    `<path d="M-14 -4 C0 -32 42 -36 86 -28 C146 -22 196 -28 252 -18 C300 -12 330 -8 342 0" stroke="${GOLD}" stroke-width="3.2" fill="none" opacity=".85"/>`+
    `<path d="M-16 -2 C-2 -36 42 -40 86 -32" stroke="#c4d4ca" stroke-width="1.2" fill="none" opacity=".5"/>`+
    `<path d="M70 -26 C74 -14 72 -6 66 0 M150 -22 C154 -12 152 -6 148 0 M230 -18 C234 -10 232 -4 228 0" stroke="#222d28" stroke-width="2" fill="none"/>`)+
  `<path d="M-34 -30 C-44 -4 22 12 64 -8" stroke="#030605" stroke-width="9" fill="none" stroke-linecap="round"/></g>`; }
/* the bed: wooden charpai with a mattress; (x,y) = top of the mattress under the pillow */
const BED=(x0,x1,y)=>`<rect x="${x0}" y="${y}" width="${x1-x0}" height="22" rx="8" fill="#2a362f"/><rect x="${x0+4}" y="${y+22}" width="${x1-x0-8}" height="14" rx="5" fill="#222d28"/><rect x="${x0+12}" y="${y+36}" width="13" height="62" fill="#18211d"/><rect x="${x1-25}" y="${y+36}" width="13" height="62" fill="#18211d"/><rect x="${x0}" y="${y}" width="${x1-x0}" height="2.4" fill="#9db3a8" opacity=".35"/>`;
/* a faint gold thread of care: from Lakshman in the forest to Urmila asleep */
const THREAD=(delay)=>A(`draw:${delay}:2.6`,`<path d="M330 410 C420 460 330 560 118 586" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" fill="none" stroke="${GOLD}" stroke-width="2" stroke-linecap="round" opacity=".85"/>`)+A(`fadein:${delay+2.2}:.8`,GLOW(118,586,46,GOLD,.34));

/* ---------- Valmiki's ring-wheel: two thin gold rings with beads, turning slowly ---------- */
function RINGWHEEL(x,y,r,k){ let b='', t='';
  for(let i=0;i<24;i++){ const a=i/24*Math.PI*2; b+=`<circle cx="${r1(r*Math.cos(a))}" cy="${r1(r*Math.sin(a))}" r="${i%6?2.2:3.4}" fill="${GOLD2}"/>`; }
  for(let i=0;i<12;i++){ const a=(i+.5)/12*Math.PI*2; t+=`<path d="M${r1(r*.62*Math.cos(a))} ${r1(r*.62*Math.sin(a))} L${r1(r*.78*Math.cos(a))} ${r1(r*.78*Math.sin(a))}" stroke="${GOLD}" stroke-width="1.6" opacity=".8"/>`; }
  return `<g transform="translate(${x} ${y}) scale(${k||1})" opacity=".95">`+GLOW(0,0,r*1.9,GOLD,.24)+
    A('spin:30:0:0',`<circle r="${r}" fill="none" stroke="${GOLD}" stroke-width="2.4"/>${b}`)+
    A('spin:46:0:0',`<circle r="${r*.78}" fill="none" stroke="${GOLD}" stroke-width="1.2" stroke-dasharray="6 5" opacity=".85"/>${t}<circle r="${r*.62}" fill="none" stroke="${GOLD}" stroke-width="1.2" opacity=".7"/>`)+`</g>`; }

/* low stone slab: Valmiki stands behind it so he looks seated */
const SLAB=(x,y,w)=>`<path d="M${x-w/2} ${y} L${x+w/2} ${y} L${x+w/2+10} ${y+90} L${x-w/2-10} ${y+90}Z" fill="#101a16"/><rect x="${x-w/2}" y="${y}" width="${w}" height="3" fill="#9db3a8" opacity=".4"/>`;
/* the temple-less little wall of a courtyard + a palm */
const PALM=(x,y,s)=>{ let o=`<path d="M${x} ${y} C${x+8*s} ${y-90*s} ${x-6*s} ${y-170*s} ${x+4*s} ${y-250*s}" stroke="#030605" stroke-width="${7*s}" fill="none" stroke-linecap="round"/>`; for(let i=0;i<9;i++){ const a=-Math.PI*(.1+i*.1)-.1; o+=`<path d="M${x+4*s} ${y-250*s} Q${r1(x+4*s+Math.cos(a)*60*s)} ${r1(y-250*s+Math.sin(a)*40*s-14*s)} ${r1(x+4*s+Math.cos(a)*118*s)} ${r1(y-250*s+Math.sin(a)*20*s+40*s)}" stroke="#030605" stroke-width="${3.2*s}" fill="none" stroke-linecap="round"/>`; } return o; };
/* a clay lamp: the only warm thing in the courtyard */
const DIYA=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">`+GLOW(0,-14,70,GOLD,.34)+`<path d="M-16 0 Q0 12 16 0 Q10 -6 0 -6 Q-10 -6 -16 0Z" fill="#2c332e"/>`+A('flick:5.5',`<path d="M0 -6 Q-5 -16 0 -26 Q5 -16 0 -6Z" fill="${GOLD2}"/>`)+`</g>`;
/* Ram and Sita seated in the hut: two dark shapes in the warm doorway (no faces) */
const SEATED=(x,y,s,gold)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#030605"><circle cx="-12" cy="-52" r="9"/><path d="M-26 0 L-22 -42 Q-12 -46 -2 -42 L2 0Z"/><circle cx="14" cy="-46" r="8.4"/><path d="M2 0 L6 -36 Q14 -40 22 -36 L28 0Z"/>${gold?`<path d="M-19 -60 l7 -9 l7 9Z" fill="${GOLD}"/>`:''}</g>`;
/* a small silhouette gate of the palace Lakshman leaves behind */
const GATE=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#0e1915"><rect x="-120" y="-150" width="46" height="150"/><rect x="74" y="-150" width="46" height="150"/><path d="M-126 -150 Q-97 -200 -68 -150Z"/><path d="M68 -150 Q97 -200 126 -150Z"/><path d="M-74 -110 L74 -110 L74 0 L40 0 L40 -70 Q0 -104 -40 -70 L-40 0 L-74 0Z"/><rect x="-74" y="-124" width="148" height="14"/><path d="M-120 -150 L120 -150" stroke="#8aa095" stroke-width="1.4" opacity=".4"/></g>`;

const WALK=(n,per)=>{ const o=[]; for(let i=0;i<n;i++) o.push([i*per, i%2?{a:[-24,22],b:[26,26],lean:3}:{a:[26,26],b:[-24,22],lean:3}]); return o; };

/* near black-and-white grey-green costumes: gold jewellery and crowns keep the one accent */
const GS={skin:'#8c9a93', top:'#56655e', bottom:'#6b7a73', shin:'#8c9a93', foot:'#202925', sash:'#3d4a44', garland:'#c3cbc4', tilak:false, aura:null, cape:null};
const LAK_G=Object.assign({}, GS, {sash:'#36433d', pads:'#cdb26a', belt:'#cdb26a'});
const RAM_G=Object.assign({}, GS, {sash:'#46544d'});
const VAL_G=Object.assign({}, GS, {top:'#66756e', bottom:'#77857e', beard:'white'});
const WOM_G={skin:'#8c9a93', top:'#506058', bottom:'#43524b', shin:'#8c9a93', skirt:true, fem:true, head:'none', hair:'long', braid:'#030605', veil:'#66756e', pallu:'#5a6a62', bangles:['#cdb26a'], bindi:true, jewel:false, earring:false, aura:null, trim:null};

/* one grade for the whole video (no orange, no bright colour); neutral keeps the music level steady */
const NOIR={base:'neutral', sat:1, bri:1, con:1.08, tint:[110,140,126,.06], glow:[.5,.3,.75,232,240,226,.07], rim:[240,248,242,.95], vig:.3};
const CAP=722;

VIDEO({
  title:'क्या लक्ष्मण जी 14 साल तक नहीं सोए थे?', format:'short', target:72,
  captionStyle:'film', captionSize:33, captionTop:CAP, captionChars:24, handheld:0, minShot:2.2, ending:3.2,
  sfx:false, transitionSound:'none',                    // owner: no sound effects and no beep at scene changes; only his own music track
  look:{rim:1, bokeh:0, motes:0, warm:0, vig:.12},
  keywords:['वाल्मीकि','उर्मिला','श्लोक','तेलुगु','14','भक्ति'],
  shots:[
    /* 1 — the question: a huge cratered moon, the 14 moons of the years appear one by one along an arch above it */
    { line:'क्या लक्ष्मण जी 14 साल तक नहीं सोए थे?', mood:NOIR, fx:false, capTop:CAP,
      cam:{keys:[[0,270,480,1.0],[3.8,270,470,1.08]]},
      ...FOREST({moon:[270,400,176], arch:[270,440,246,{delay:.5,step:.22}], flies:7, k:1, ban:[[70,740,.8],[480,748,.85]], far:[[200,700,.5],[390,706,.46]]}) },

    /* 2 — "khair...": the same picture, the camera keeps moving in, and the 14 moons go out one by one (the myth fading) */
    { line:'खैर… ऐसा नहीं है।', mood:NOIR, tr:'cut', capTop:CAP,
      cam:{keys:[[0,270,470,1.08],[2.8,270,430,1.24]]},
      ...(()=>{ const f=FOREST({moon:[270,400,176], arch:[270,440,246,{pre:true,dim:[.2,.35,.5,.65,.8,.95,1.1,1.25,1.4,1.55,1.7,1.85,2.0,2.15]}], flies:7, k:1, ban:[[70,740,.8],[480,748,.85]], far:[[200,700,.5],[390,706,.46]]}); return f; })() },
    /* shot 2 text above uses the English "…" exactly as in the script */

    /* 3 — the story everyone has heard: Lakshman awake on guard at night beside the dome hut with its soft gold lamp */
    { line:'हम सबने यह कहानी सुनी है कि 14 साल के वनवास में लक्ष्मण जी जागते रहे', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,250,500,1.0],[5.0,225,520,1.2]]},
      ...FOREST({moon:[350,290,128], hut:[420,712,1.0,true], flies:10, k:2, ban:[[60,740,.8],[500,750,.8]], far:[[220,704,.5]]}),
      cast:[{c:LAKSHMAN, with:LAK_G, x:170, y:712, s:.86, expr:'serene', props:{front:'bow'}, acts:[[0,'stand'],[1.5,'lookL',.7],[3.4,'lookR',.7]]}] },

    /* 4 — "and his wife Urmila slept his share of sleep": her chamber, a moonlit window, her breathing under a blanket edged with gold */
    { line:'और उनकी पत्नी उर्मिला उनके हिस्से की नींद सोईं।', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,270,520,1.0],[4.2,250,590,1.28]]},
      art:()=>CHAMBER('sky')+BED(52,490,650)+URMILA(118,650),
      near:()=>A('drift:20:-60:9',`<circle cx="260" cy="620" r="1.8" fill="#eaf0e8" opacity=".7"/>`)+A('drift:-16:-70:11',`<circle cx="330" cy="660" r="1.4" fill="#eaf0e8" opacity=".6"/>`)+A('drift:10:-50:8',`<circle cx="210" cy="690" r="1.6" fill="#eaf0e8" opacity=".6"/>`) },

    /* 5 — Maharshi Valmiki at his ashram: a gold ring-wheel turns between his hands */
    { line:'लेकिन महर्षि वाल्मीकि ने वाल्मीकि रामायण के अयोध्याकांड, सर्ग 56, श्लोक 1 में कुछ और ही लिखा है।', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,270,520,1.0],[7.0,270,560,1.22]]},
      ...FOREST({moon:[420,250,92], hut:[110,700,.95,true], flies:11, k:3, ban:[[470,744,.86]], far:[[260,704,.5]], ground:700,
        extra:()=>MAT(300,716,170)}),
      front:()=>SLAB(285,640,230)+RINGWHEEL(285,548,66,1),
      cast:[{c:RISHI, with:VAL_G, x:285, y:742, s:.92, expr:'serene', acts:[[0,'offer'],[3.2,{lean:2,drop:1},1.2]]}] },

    /* 6 — "during the exile Shri Ram himself wakes Lakshman from sleep": wide, Lakshman lies on a grass mat, Ram sits beside him */
    { line:'वनवास के दौरान श्रीराम स्वयं लक्ष्मण जी को नींद से जगाते हैं।', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,300,500,1.0],[4.4,320,560,1.25]]},
      ...FOREST({moon:[330,280,140], hut:[96,712,.92,true], flies:9, k:4, ban:[[450,750,.9]], far:[[240,706,.5],[400,704,.46]], ground:700,
        extra:()=>MAT(290,706,200)}),
      front:()=>`<path d="M326 712 Q392 676 486 706 L510 800 L316 800Z" fill="#0f1915"/>`,
      cast:[
        {c:RAMA, with:RAM_G, x:404, y:776, s:.74, flip:true, expr:'serene', acts:[[0,'stand']]},
        {c:LAKSHMAN, with:LAK_G, x:176, y:700, s:.66, lie:{deg:88,at:0,dur:.01}, eyes:'closed', expr:'serene', acts:[[0,'stand']]}] },

    /* 7 — the verse, written in gold */
    { line:'श्लोक: "अथ रात्र्यां व्यतीतायाम् अवसुप्तमनन्तरम्। प्रबोधयामास शनैर् लक्ष्मणम् रघुनन्दनः॥"', nocap:true, mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,270,480,1.0],[8,270,480,1.06]]},
      sky:()=>NIGHTSKY()+STARS(40,600,5)+CMOON(270,250,120,{halo:.2})+`<rect width="540" height="960" fill="#000" opacity=".35"/>`,
      far:()=>A('fadein:.5:2',RINGWHEEL(270,560,250,1)),
      art:()=>FLIES(9,300,820,6)+MIST(700,3,.09),
      calli:{lines:['अथ रात्र्यां व्यतीतायाम्','अवसुप्तमनन्तरम्।','प्रबोधयामास शनैर्','लक्ष्मणम् रघुनन्दनः॥'], source:'वाल्मीकि रामायण · अयोध्याकांड 56 · श्लोक 1', y:470, size:36, col:'#ecd592', delay:.8, gap:1.5, write:1.2, glow:true, scrim:true} },

    /* 8 — THE MOMENT: Ram gently wakes the sleeping Lakshman; the camera pushes slowly in; a faint gold light at Ram's hand */
    { line:'यह श्लोक साफ़ बताता है कि लक्ष्मण जी सो रहे थे और श्रीराम उन्हें धीरे से उठा रहे हैं।', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,330,590,1.35],[7.0,326,600,1.95]]},
      ...FOREST({moon:[330,280,140], hut:[96,712,.92,true], flies:9, k:4, ban:[[450,750,.9]], far:[[240,706,.5],[400,704,.46]], ground:700,
        extra:()=>MAT(290,706,200)}),
      front:()=>`<path d="M326 712 Q392 676 486 706 L510 800 L316 800Z" fill="#0f1915"/>`+A('fadein:1.6:1.6',A('pulse:3.2',GLOW(318,640,40,GOLD,.34))),
      cast:[
        {c:RAMA, with:RAM_G, x:404, y:776, s:.74, flip:true, expr:'serene', acts:[[0,'stand'],[1.2,{a:[-52,-18],b:[8,12],lean:6,head:-4},1.2]]},
        {c:LAKSHMAN, with:LAK_G, x:176, y:700, s:.66, lie:{deg:88,at:0,dur:.01}, eyes:'closed', openAt:5.2, expr:'serene', acts:[[0,'stand']]}] },

    /* 9 — "then where did the 14-years-no-sleep story come from?": a quiet path in the moonlit forest, the 14 moons faint above */
    { line:'तो फिर 14 साल न सोने की यह कथा कहाँ से आई?', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,270,520,1.0],[4.2,270,500,1.2]]},
      ...(()=>{ const f=FOREST({moon:[270,300,118], arch:[270,330,236,{pre:true,thread:true}], flies:14, k:7, ban:[[40,744,.9],[500,748,.92]], far:[[160,706,.5],[380,704,.5]], ground:700,
        extra:()=>`<path d="M232 960 C246 880 262 800 262 706 L292 706 C292 800 318 880 360 960Z" fill="#101a16" opacity=".9"/>`+MIST(640,2,.1)}); return f; })() },

    /* 10 — it is kept in the oral Ramayana songs of Telugu women: a courtyard, a clay lamp, women singing low */
    { line:'यह तेलुगु महिलाओं की मौखिक रामायण परंपराओं में सुरक्षित है,', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,270,540,1.0],[4.4,270,590,1.26]]},
      sky:()=>NIGHTSKY()+STARS(26,320,8)+CMOON(400,250,96)+PALM(470,700,1.0),
      far:()=>RIDGE(620,30,2.2,'#0c1613','#6d8479')+PALM(60,690,.8)+MIST(590,3,.1),
      mid:()=>`<path d="M-20 700 L-20 520 L120 470 L260 520 L260 700Z" fill="#050a08"/><path d="M-20 520 L120 470 L260 520" stroke="#9db3a8" stroke-width="1.6" fill="none" opacity=".4"/><path d="M-6 500 L240 500 M10 520 L230 520" stroke="#18241f" stroke-width="2"/>`,
      art:()=>RIDGE(700,10,.4,'#060b09','#7c9488',.02)+FLIES(7,460,720,9),
      front:()=>`<path d="M40 704 Q270 664 500 704 L520 800 Q270 850 20 800Z" fill="#14201b"/><path d="M40 704 Q270 664 500 704" stroke="#8aa095" stroke-width="1.4" fill="none" opacity=".35"/>`+DIYA(270,722,1.2),
      near:()=>FRAMEROOTS(),
      cast:[
        {c:DEVOTEE_F, with:WOM_G, x:120, y:790, s:.62, expr:'serene', talk:true, acts:[[0,'relax']]},
        {c:DEVOTEE_F, with:WOM_G, x:205, y:796, s:.68, expr:'serene', acts:[[0,'relax']]},
        {c:DEVOTEE_F, with:WOM_G, x:338, y:796, s:.68, expr:'serene', talk:true, flip:true, acts:[[0,'relax']]},
        {c:DEVOTEE_F, with:WOM_G, x:424, y:790, s:.62, expr:'serene', flip:true, acts:[[0,'relax']]}] },

    /* 11 — "Urmila Devi Nidra": Urmila asleep; through the window Lakshman stands guard far away, a thin gold thread of care between them */
    { line:'जिसमें "उर्मिला देवी निद्रा" नाम की कथा आती है, जहाँ उर्मिला लक्ष्मण जी के बदले सोती हैं।', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,290,520,1.0],[6.8,220,590,1.32]]},
      art:()=>CHAMBER('forest')+BED(52,490,650)+URMILA(118,650)+THREAD(1.6),
      near:()=>A('drift:20:-60:9',`<circle cx="260" cy="620" r="1.8" fill="#eaf0e8" opacity=".7"/>`)+A('drift:-16:-70:11',`<circle cx="330" cy="660" r="1.4" fill="#eaf0e8" opacity=".6"/>`) },

    /* 12 — his devotion is not smaller: Lakshman walks away from the palace gate, leaving kingdom, wife and every comfort */
    { line:'लेकिन इससे लक्ष्मण जी की भक्ति किसी भी तरह कम नहीं होती—उन्होंने अपना राज्य, पत्नी और हर सुख छोड़कर', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,230,500,1.0],[6.6,300,520,1.18]]},
      ...FOREST({moon:[390,280,120], flies:10, k:9, ban:[[500,750,.86]], far:[[330,706,.5],[470,704,.46]], ground:700,
        extra:()=>GATE(96,706,1.05)+`<path d="M0 712 Q270 700 540 712" stroke="#26352e" stroke-width="2" fill="none" opacity=".5"/>`}),
      cast:[{c:LAKSHMAN, with:LAK_G, facing:'side', x:380, y:712, s:.82, expr:'serene', props:{front:'bow'}, walk:{from:-230, dur:6.6}, acts:WALK(10,.7)}] },

    /* 13 — "and served and protected Shri Ram and Mata Sita": Lakshman on guard before the lit hut; he bows; all 14 moons now shine gold */
    { line:'श्रीराम और माता सीता की सेवा व रक्षा की।', mood:NOIR, tr:'dissolve', capTop:CAP,
      cam:{keys:[[0,285,500,1.0],[5.2,280,540,1.22]]},
      ...FOREST({moon:[270,380,150], arch:[270,420,238,{pre:true,gold:true}], hut:[360,712,1.12,true], flies:12, k:10, ban:[[60,744,.84],[500,750,.84]], far:[[150,706,.5]], ground:700,
        extra:()=>SEATED(352,708,.9,true)}),
      cast:[{c:LAKSHMAN, with:LAK_G, x:176, y:714, s:.9, expr:'serene', props:{front:'bow'}, acts:[[0,'stand'],[2.6,'bowHead',1.2]]}] },
  ],
});
