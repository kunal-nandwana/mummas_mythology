/* अरुणासुर और भ्रामरी देवी — Short, about 54 s.
   Words come exactly from my-script.md.
   Build: node tools/build.js arunasura-bhramari-short-form

   STORY: Arunasura tricks Brahma for a boon (no 2- or 4-legged creature can kill him),
   conquers Svarga, the powerless Devas meditate for Devi, she transforms into Bhramari
   and destroys him with 6-legged bees.

   CHARACTERS (using engine presets with rich costume overrides):
   • BRAHMA          — 3 extra faces, halo, veda + mala arms, lotus seat (preset perfect)
   • ARUNASURA       — ASURA base, steel-blue skin, gold horned crown, gold X-belt, red cape, mace
   • INDRA / DEVA    — small gold crown, kneelPray for meditation scene
   • BHRAMARI DEVI   — DEVI + 4 extra arms, halo, gold aura
   • DEVA soldiers   — flee with shock poses

   MUSIC: scene library (music:'scenes'), scenes named bhr-*
*/

/* ── inline scene art helpers ── */

/* a row of detailed temple shikhara spires on the horizon */
const SHIKHARA=(x,y,h,w,col,lit)=>{
  const half=w/2;
  return `<rect x="${r1(x-half)}" y="${r1(y-h)}" width="${w}" height="${r1(h*.7)}" fill="${col}"/>
  <path d="M${r1(x-half-6)} ${r1(y-h)} Q${x} ${r1(y-h-h*.38)} ${r1(x+half+6)} ${r1(y-h)}Z" fill="${col}"/>
  <circle cx="${x}" cy="${r1(y-h-h*.4)}" r="${r1(h*.05+2)}" fill="${lit||col}"/>
  <line x1="${x}" y1="${r1(y-h-h*.4-3)}" x2="${x}" y2="${r1(y-h-h*.45)}" stroke="${lit||col}" stroke-width="2"/>
  <path d="M${x} ${r1(y-h-h*.45)} L${r1(x+9)} ${r1(y-h-h*.43)} L${x} ${r1(y-h-h*.38)}Z" fill="#c0202a"/>
  ${lit?A('flick:3',`<rect x="${r1(x-half*.4)}" y="${r1(y-7)}" width="${r1(w*.8)}" height="7" fill="${lit}" opacity=".6"/>`):''}`;
};

/* multiple spires spread across the horizon */
const SPIREROW=(y,col,n,lit)=>{
  const xs=[30,100,180,250,310,380,450,510];
  const hs=[130,80,160,110,170,90,140,75];
  const ws=[28,18,36,24,40,20,32,16];
  let o='';
  for(let i=0;i<Math.min(n,8);i++) o+=SHIKHARA(xs[i],y,hs[i],ws[i],col,lit);
  return o;
};

/* jagged dark mountain ridgeline */
const RIDGE=(y,col,seed)=>{
  let d=`M-20 ${y+30}`;
  for(let x=-20;x<=560;x+=22){
    const h=20+Math.abs(Math.sin(x*.031+seed)*55)+Math.abs(Math.sin(x*.017+seed*2)*35);
    d+=` L${r1(x+11)} ${r1(y-h)} L${r1(x+22)} ${y}`;
  }
  return `<path d="${d} L560 1000 L-20 1000Z" fill="${col}"/>`;
};

/* single peepal tree silhouette */
const TREE_SIL=(x,y,s,col)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-7" y="-180" width="14" height="180" fill="${col}"/>
  ${[-90,-60,-30,0,30,60,90].map((dx,i)=>`<ellipse cx="${dx}" cy="${r1(-155+(i%2)*25)}" rx="${r1(32-Math.abs(dx)*.18)}" ry="${r1(44-Math.abs(dx)*.1)}" fill="${col}"/>`).join('')}
  <ellipse cx="0" cy="-210" rx="52" ry="68" fill="${col}"/>
</g>`;

/* flickering fire with glow */
const CAMPFIRE=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  ${A('pulse:2',`<circle cx="0" cy="-14" r="${r1(50*s)}" fill="url(#saf)" opacity=".8"/>`)}
  <path d="M-18 2 Q-8 -8 0 -28 Q8 -8 18 2Z" fill="#e88a20"/>
  ${A('flick:6',`<path d="M-9 0 Q0 -16 9 0Z" fill="#ffd070"/>
  <path d="M-5 -8 Q2 -22 6 -8Z" fill="#fff9c4"/>`)}
  <ellipse cx="0" cy="2" rx="22" ry="6" fill="#1a1012" opacity=".6"/>
</g>`;

/* stone altar / platform for Brahma */
const LOTUS_PLATFORM=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  ${A('pulse:2.4',`<ellipse cx="0" cy="-40" rx="200" ry="80" fill="url(#gw)" opacity=".5"/>`)}
  <ellipse cx="0" cy="4" rx="98" ry="24" fill="#e8b040"/>
  ${[-60,-30,0,30,60].map((dx,i)=>`<path d="M${dx} 0 Q${r1(dx-16)} -48 ${dx} -72 Q${r1(dx+16)} -48 ${dx} 0Z" fill="${i%2?'#f4ca60':'#f8d680'}"/>`).join('')}
  <ellipse cx="0" cy="-2" rx="90" ry="20" fill="#f8d898"/>
  <path d="M-72 -2 Q0 -16 72 -2" stroke="#d9a030" stroke-width="2" fill="none" opacity=".7"/>
</g>`;

/* divine light beam from sky — Brahma descending light */
const BEAM=(cx,at)=>A(`fadein:${at}:.5`,
  `<path d="M${r1(cx-14)} -20 L${r1(cx-120)} 960 L${r1(cx+120)} 960 L${r1(cx+14)} -20Z" fill="#fff9d8" opacity=".14"/>
   <path d="M${r1(cx-6)} -20 L${r1(cx-55)} 960 L${r1(cx+55)} 960 L${r1(cx+6)} -20Z" fill="#fff9d8" opacity=".1"/>
  `+A('pulse:1.8',`<circle cx="${cx}" cy="${r1(960*.38)}" r="90" fill="url(#gw)" opacity=".3"/>`)
  +A('pulse:1.8',`<circle cx="${cx}" cy="${r1(960*.38)}" r="44" fill="url(#gw)" opacity=".5"/>`));

/* animated bee — single bee for dense swarms */
const BEE=(x,y,r_x,r_y,per,at)=>A(`fadein:${at}:.4`,A(`orbit:${r_x}:${r_y}:${x}:${y}:${per}`,
  `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.5" fill="#e8b010"/>
   <ellipse cx="${x}" cy="${y}" rx="5" ry="5" fill="#1a1000" opacity=".6"/>
   <ellipse cx="${r1(x-7)}" cy="${r1(y-5)}" rx="8" ry="4" fill="#f0ecd0" opacity=".62"/>
   <ellipse cx="${r1(x+7)}" cy="${r1(y-5)}" rx="8" ry="4" fill="#f0ecd0" opacity=".62"/>`
));

/* large swarm of bees filling a wide area — drifting upward */
const BEE_SWARM=(n,at)=>{ let o=''; for(let i=0;i<n;i++){
  const x=r1(20+(i*97)%500), y=r1(160+(i*61)%660);
  const dx=r1(i%2?22:-22), dy=r1(-28-(i%4)*12), per=r1(2.4+i%5*.4);
  o+=A(`fadein:${r1(at+i*.028)}:.5`,A(`drift:${dx}:${dy}:${per}`,
    `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.5" fill="#e8b010"/>
     <ellipse cx="${x}" cy="${y}" rx="4.5" ry="4.5" fill="#1a0e00" opacity=".6"/>
     <ellipse cx="${r1(x-8)}" cy="${r1(y-5)}" rx="8" ry="3.5" fill="#f0edd4" opacity=".58"/>
     <ellipse cx="${r1(x+8)}" cy="${r1(y-5)}" rx="8" ry="3.5" fill="#f0edd4" opacity=".58"/>`));
} return o; };

/* divine halo ring behind a character — spinning spoked ring */
const HALO_RING=(cx,cy,r,at)=>A(`fadein:${at}:.5`,
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gw)" opacity=".45"/>
   <circle cx="${cx}" cy="${cy}" r="${r1(r*.62)}" fill="url(#gw)" opacity=".5"/>
  `+A(`spin:14:${cx}:${cy}`,
    [...Array(16)].map((_,i)=>{
      const a=i/16*Math.PI*2;
      return `<path d="M${cx} ${cy} L${r1(cx+Math.cos(a)*r*1.08)} ${r1(cy+Math.sin(a)*r*1.08)} L${r1(cx+Math.cos(a+.08)*r*1.08)} ${r1(cy+Math.sin(a+.08)*r*1.08)}Z" fill="#f8d060" opacity=".28"/>`;
    }).join('')));

/* protection orb (the boon shield) — golden translucent sphere */
const BOON_SHIELD=(cx,cy,r,at)=>A(`fadein:${at}:.6`,A('pulse:2',
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f8d060" opacity=".18" stroke="#f8d060" stroke-width="4" stroke-opacity=".45"/>
   <circle cx="${cx}" cy="${cy}" r="${r1(r*.65)}" fill="#f8d060" opacity=".08"/>
  `+[...Array(12)].map((_,i)=>{
    const a=i/12*Math.PI*2;
    return `<path d="M${r1(cx+Math.cos(a)*r*.92)} ${r1(cy+Math.sin(a)*r*.92)} L${r1(cx+Math.cos(a+.12)*r*.97)} ${r1(cy+Math.sin(a+.12)*r*.97)}" stroke="#f8d060" stroke-width="2.5" opacity=".5"/>`;
  }).join('')));

/* Arunasura costume — blue demon warrior, gold horned crown, red cape, gold X belt */
const ARUNASURA_C = {
  skin:'#3c4e8a',           /* blue-grey warrior skin */
  top:'#3c4e8a',            /* bare chest (blue skin shows) */
  bottom:'#b01820',         /* deep red kilt/dhoti */
  shin:'#2e3a70',
  foot:'#1a1030',
  head:'big',               /* tall pointed gold crown — most regal */
  hair:'none',
  bare:true,
  tusks:true,               /* the slight underbite that marks a demon */
  eyeCol:'#f8d060',         /* glowing gold eyes */
  cape:'#901018',           /* red flowing cape behind */
  belt:'#d9b24a',           /* gold belt at waist with gem */
  pads:'#d9a73a',           /* gold shoulder pads */
  sash:'#c8a830',           /* gold diagonal strap (X cross-belt effect) */
  big:true,                 /* broad, imposing build */
  mus:true,                 /* moustache */
  aura:'gr',                /* red power aura */
  trim:null, jewel:false, earring:false, tilak:false,
  garland:null
};

/* Bhramari Devi costume — 4-armed goddess with halo and bees */
const BHRAMARI_C = {
  ...DEVI,                   /* base: red saree, skirt, jewel */
  head:'big',                /* taller crown */
  arms:4,                    /* 4 extra arms fanned behind */
  armItems:['trishul','sword','lotus','mala'],
  halo:[0,-282,56],          /* golden halo disc with spinning rays */
  aura:'saf',                /* warm saffron aura */
  pads:'#d9a73a',
  belt:'#d9b24a',
  mala:['#f8d060','#c8a020','#f8d060'],
  bindi:true,
  earring:true,
  tilak:true
};

/* ── sky helpers ── */
const SKY_BRAHMA_DAWN=()=>`<rect width="540" height="960" fill="url(#skyDawn)"/>`;
const SKY_DEMON      =()=>`<rect width="540" height="960" fill="url(#skyW)"/>`;
const SKY_BATTLE     =()=>`<rect width="540" height="960" fill="url(#skyRed)"/>`;
const SKY_NIGHT_DIV  =()=>`<rect width="540" height="960" fill="url(#skyDiv)"/>`;
const SKY_NIGHT      =()=>`<rect width="540" height="960" fill="url(#skyN)"/>`;

/* ════════════════════════════════════════════
   THE STORY
════════════════════════════════════════════ */

VIDEO({
  title:'अरुणासुर और भ्रामरी देवी', format:'short', target:54,
  handheld:.5, music:'scenes',
  keywords:['अरुणासुर','वरदान','ब्रह्मा','स्वर्ग','देवता','दुर्गा','भ्रामरी','मधुमक्खी','छह','पैर'],

  shots:[

    /* ── 1  HOOK WIDE: Brahma's celestial realm, Arunasura bows below ── */
    { line:'एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान माँगा—', scene:'bhr-brahma', mood:'calm', fx:'sparks', capTop:640,
      cam:{keys:[[0,270,620,1.0],[4.5,270,590,1.22]]},
      sky:SKY_BRAHMA_DAWN,
      far:()=>SPIREROW(760,'#4a2a60',8,'#f8d060')+hills(780,30,'#2a1848',80),
      mid:()=>BEAM(270,0)+LOTUS_PLATFORM(270,840,1.0)
              +TREE_SIL(44,870,.52,'#2a1848')+TREE_SIL(498,870,.48,'#2a1848'),
      art:()=>ground(878,'url(#gnd)','#4a3a5a')+CAMPFIRE(430,872,.8),
      near:()=>flowers(880,8)+fg(),
      cast:[
        {c:BRAHMA, x:270, y:752, s:1.1, expr:'serene',
          acts:[[0,'stand'],[1.5,'bless',.7]], life:.8},
        {c:ARUNASURA_C, x:200, y:900, s:.92, flip:true, expr:'calm',
          acts:[[0,'namaste'],[1.8,'stand',.5]], life:.7}
      ]},

    /* ── 2  MEDIUM: Brahma's hands rise in blessing light — the boon ── */
    { line:'कि दो पैर या चार पैर वाला कोई भी जीव उसे कभी मार न सके।', scene:'bhr-brahma', mood:'divine', fx:'sparks', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,580,1.4],[4,270,560,1.65]]},
      sky:SKY_BRAHMA_DAWN,
      far:()=>SPIREROW(760,'#4a2a60',6,'#f8d060'),
      mid:()=>LOTUS_PLATFORM(270,840,1.0)+BEAM(270,0),
      art:()=>ground(878,'url(#gnd)','#4a3a5a'),
      near:()=>A('pulse:1.8',`<circle cx="270" cy="860" r="260" fill="url(#gw)" opacity=".3"/>`),
      cast:[
        {c:BRAHMA, x:270, y:752, s:1.15, expr:'serene',
          acts:[[0,'bless'],[1.2,'armUp',.8],[3.2,'bless',.7]], life:.8}
      ]},

    /* ── 3  CLOSE: Arunasura stands proud — name reveal ── */
    { line:'इस वरदान ने उसे लगभग अमर बना दिया। उसका नाम था—अरुणासुर।', scene:'bhr-arunasura', mood:'anger', fx:'embers', tr:'dip', capTop:640,
      cam:{keys:[[0,270,700,1.0],[3.5,270,640,1.42,'spring']]},
      sky:SKY_DEMON,
      far:()=>clouds('#1a1030','#3a2050')+RIDGE(680,'#200c0c',2.1),
      mid:()=>RIDGE(780,'#160808',3.4)+A('pulse:2.2',`<circle cx="270" cy="750" r="260" fill="url(#gr)" opacity=".35"/>`),
      art:()=>ground(878,'url(#gndW)','#3a1810'),
      near:()=>tufts(900,'#2a1010',30)+fg(),
      cast:[
        {c:ARUNASURA_C, x:270, y:900, s:1.25, expr:'angry',
          props:{front:'mace'},
          acts:[[0,'heroic'],[2.5,'fistUp',.7]], life:.9}
      ],
      title:{text:'अरुणासुर', y:200, size:112, color:'#f8d060', delay:1.6}},

    /* ── 4  MEDIUM: He marches on Svarga — wide shot of the attack ── */
    { line:'वरदान पाते ही उसने स्वर्ग पर आक्रमण कर दिया।', scene:'bhr-attack', mood:'shock', fx:'embers', tr:'whip', capTop:640,
      cam:{keys:[[0,140,660,1.2],[3.4,370,650,1.2]]},
      sky:SKY_DEMON,
      far:()=>clouds('#1a0c24','#2a1540')+RIDGE(680,'#260a0a',1.8),
      mid:()=>SPIREROW(790,'#1a0a0a',5,'#f8d060')+RIDGE(820,'#140606',3.9),
      art:()=>ground(878,'url(#gndW)','#3a0a08'),
      near:()=>tufts(900,'#1a0808',24)+fg(),
      shake:[.5,2.4,3],
      cast:[
        {c:ARUNASURA_C, x:148, y:900, s:1.08, facing:'side',
          props:{front:'mace'},
          walk:{from:-360,dur:3.4}, acts:[[0,'heroic']]},
        {c:DEVA, x:390, y:900, s:.88, flip:true, expr:'surprise',
          acts:[[0,'shock'],[1.0,'recoil',.5]]},
        {c:SOLDIER, x:462, y:910, s:.72, flip:true, expr:'surprise',
          acts:[[0,'shock']]}
      ]},

    /* ── 5  MEDIUM: The golden protection orb — the boon makes him invincible ── */
    { line:'और हथियारों से मारना लगभग असंभव था।', scene:'bhr-boon', mood:'shock', fx:'embers', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,680,1.1],[4,270,640,1.35]]},
      sky:SKY_DEMON,
      far:()=>clouds('#1a0c24','#2a1540')+RIDGE(700,'#1e0a0a',2.5),
      mid:()=>BOON_SHIELD(270,780,210,0),
      art:()=>ground(878,'url(#gndW)','#2a0a08'),
      near:()=>fg(),
      cast:[
        {c:ARUNASURA_C, x:270, y:900, s:1.18,
          props:{front:'mace'},
          acts:[[0,'heroic'],[2.0,'fistUp',.6]], life:.9}
      ]},

    /* ── 6  WIDE: All the Devas thrown out of Svarga, walking sadly ── */
    { line:'और सभी देवताओं को खदेड़ कर बाहर निकाल दिया।', scene:'bhr-svarga', mood:'sad', fx:'dust', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,680,1.1],[4,350,660,1.1]]},
      sky:SKY_NIGHT,
      far:()=>stars(60,520)+SPIREROW(760,'#1a1a40',6,'#f8d060')+hills(780,28,'#121230',90),
      mid:()=>hills(840,22,'#0c0c24',70),
      art:()=>ground(878,'url(#gnd)','#3a3862'),
      near:()=>tufts(900,'#1a1838',28)+fg(),
      cast:[
        {c:INDRA,  x:100, y:900, s:.92, facing:'side', expr:'sad',
          walk:{from:-240,dur:4}, acts:[[0,'grief']]},
        {c:DEVA,   x:238, y:908, s:.80, facing:'side', expr:'sad',
          walk:{from:-300,dur:4.2}, acts:[[0,'grief']]},
        {c:DEVA,   x:358, y:916, s:.74, facing:'side', flip:true, expr:'sad',
          walk:{from:-260,dur:4.5}, acts:[[0,'stand']]}
      ]},

    /* ── 7  WIDE: Devas meditating around a sacred fire, beams of light ── */
    { line:'इसीलिए वे मदद के लिए माँ दुर्गा के पास गए।', scene:'bhr-deva-pray', mood:'hope', fx:'petals', tr:'iris', trAt:[270,480], capTop:640,
      cam:{keys:[[0,270,660,1.0],[3.5,270,600,1.28]]},
      sky:SKY_NIGHT,
      far:()=>stars(80,580)+hills(760,34,'#1a1a40',90)+TREE_SIL(44,790,.62,'#141430')+TREE_SIL(506,790,.56,'#141430'),
      mid:()=>hills(840,22,'#0e0e28',70)+BEAM(160,0)+BEAM(270,.2)+BEAM(380,.1),
      art:()=>ground(880,'url(#gnd)','#2a2850')+CAMPFIRE(270,874,1.1),
      near:()=>flowers(882,10)+fg(),
      cast:[
        {c:INDRA,  x:160, y:912, s:.88, expr:'serene',
          acts:[[0,'kneelPray']], life:.7},
        {c:DEVA,   x:270, y:900, s:.92, expr:'serene',
          acts:[[0,'kneelPray']], life:.7},
        {c:DEVA,   x:380, y:912, s:.84, flip:true, expr:'serene',
          acts:[[0,'kneelPray']], life:.7}
      ]},

    /* ── 8  MEDIUM: Devi's divine form appears in golden light ── */
    { line:'माँ दुर्गा को एक ऐसी कमज़ोरी मिल गई, जिसे अरुणासुर पूरी तरह नज़रअंदाज़ कर चुका था।', scene:'bhr-devi-shrine', mood:'divine', fx:'sparks', tr:'dissolve', capTop:580,
      cam:{keys:[[0,270,620,1.25],[5.5,270,580,1.55]]},
      sky:SKY_NIGHT_DIV,
      far:()=>stars(80,660)+SPIREROW(820,'#1a1030',5,'#f8d060'),
      mid:()=>HALO_RING(270,588,130,0)+A('pulse:1.6',`<circle cx="270" cy="600" r="300" fill="url(#gw)" opacity=".38"/>`),
      art:()=>ground(880,'url(#gnd)','#2a2050'),
      near:()=>A('drift:60:0:12',`<ellipse cx="140" cy="930" rx="200" ry="22" fill="#f8d060" opacity=".12"/>`),
      cast:[
        {c:BHRAMARI_C, x:270, y:860, s:1.18, expr:'serene',
          acts:[[0,'stand'],[1.8,'bless',.8],[4.0,'think',.7]], life:.9}
      ]},

    /* ── 9  CLOSE: Transformation into Bhramari — gold flash, arms wide ── */
    { line:'उन्होंने भ्रामरी देवी का रूप धारण किया—', scene:'bhr-transform', mood:'divine', fx:'sparks', tr:'glow', capTop:680,
      cam:{keys:[[0,270,580,1.5],[3.2,270,560,1.72,'spring']]},
      sky:SKY_NIGHT_DIV,
      far:()=>stars(60,660),
      mid:()=>HALO_RING(270,558,160,0)+A('pulse:1.1',`<circle cx="270" cy="560" r="320" fill="url(#saf)" opacity=".22"/>`),
      art:()=>ground(880,'url(#gnd)','#1a1030'),
      near:()=>A('pulse:1.2',`<circle cx="270" cy="860" r="230" fill="url(#saf)" opacity=".25"/>`),
      cast:[
        {c:BHRAMARI_C, x:270, y:860, s:1.28, expr:'serene',
          acts:[[0,'bless'],[1.6,'armUp',.8]], life:.9}
      ],
      title:{text:'भ्रामरी देवी', y:230, size:108, color:'#f8d060', delay:.9},
      focus:{at:1.4, sound:'arrive', dur:2, duck:.35}},

    /* ── 10  WIDE: Bees released — they fill the entire sky ── */
    { line:'और उस पर तथा उसकी सेना पर लाखों मधुमक्खियाँ छोड़ दीं।', scene:'bhr-bees', mood:'anger', fx:'embers', tr:'whip', capTop:640,
      cam:{keys:[[0,270,700,1.0],[4,270,640,1.3]]},
      sky:SKY_DEMON,
      far:()=>clouds('#1a1024','#2a1840')+RIDGE(720,'#200a0a',1.6),
      mid:()=>BEE_SWARM(42,0),
      art:()=>ground(878,'url(#gndW)','#2a0a08'),
      near:()=>BEE_SWARM(18,.2)+fg(),
      cast:[
        {c:BHRAMARI_C, x:390, y:850, s:.78, expr:'serene', flip:true,
          acts:[[0,'bless']], life:.7},
        {c:ARUNASURA_C, x:168, y:900, s:1.08,
          props:{front:'mace'},
          acts:[[0,'shock'],[1.5,'recoil',.7]], life:.9},
        {c:SOLDIER,     x:355, y:910, s:.70,
          with:{skin:'#3c4e8a',top:'#3c4e8a',bottom:'#b01820',head:'big'},
          flip:true, expr:'surprise',
          acts:[[0,'shock'],[1.6,'recoil',.6]]}
      ],
      shake:[.8,2.4,2],
      focus:{at:.8, sound:'hit', dur:2.2, duck:.3}},

    /* ── 11  MEDIUM: Arunasura staggers — the boon had a loophole ── */
    { line:'अरुणासुर ने खुद को दो या चार पैर वाले जीवों से सुरक्षित किया था—', scene:'bhr-reveal', mood:'calm', fx:'stars', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,680,1.1],[4.5,270,640,1.35]]},
      sky:SKY_NIGHT,
      far:()=>stars(60,640)+RIDGE(760,'#1a1430',2.4),
      mid:()=>BEE_SWARM(18,.4),
      art:()=>ground(878,'url(#gnd)','#2a2048'),
      near:()=>tufts(900,'#1a1428',20)+fg(),
      cast:[
        {c:ARUNASURA_C, x:270, y:900, s:1.18, expr:'angry',
          props:{front:'mace'},
          acts:[[0,'heroic'],[2.4,'shock',.8]], life:.8}
      ]},

    /* ── 12  CLOSE: He forgot one tiny thing — bees near his face ── */
    { line:'लेकिन वह एक बहुत छोटी-सी बात भूल गया था।', scene:'bhr-reveal', mood:'hope', fx:'sparks', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,620,1.4],[3,270,600,1.6]]},
      sky:SKY_NIGHT,
      far:()=>stars(50,640),
      mid:()=>BEE_SWARM(24,.2)+BEE(170,520,22,14,.18,.0)+BEE(360,490,18,12,.14,.1)+BEE(290,460,16,10,.16,.05),
      art:()=>ground(878,'url(#gnd)','#2a2048'),
      near:()=>BEE_SWARM(14,.4)+fg(),
      cast:[
        {c:ARUNASURA_C, x:270, y:900, s:1.15, expr:'surprise',
          acts:[[0,'shock'],[1.5,'plead',.7]], life:.8}
      ]},

    /* ── 13  SIX LEGS reveal — divine title card, bees everywhere ── */
    { line:'मधुमक्खियों के छह पैर होते हैं।', scene:'bhr-six-legs', mood:'divine', fx:'sparks', tr:'glow', capTop:680,
      cam:{keys:[[0,270,620,1.25],[2.8,270,580,1.55,'spring']]},
      sky:SKY_NIGHT_DIV,
      far:()=>stars(80,720),
      mid:()=>BEE_SWARM(50,.0)+A('pulse:1.4',`<circle cx="270" cy="560" r="260" fill="url(#gw)" opacity=".38"/>`),
      art:()=>ground(880,'url(#gnd)','#06080e'),
      near:()=>BEE_SWARM(24,.12)+HALO_RING(270,540,180,.0)+fg(),
      focus:{at:.5, sound:'shimmer', dur:2, duck:.35},
      title:{text:'छह पैर!', y:230, size:132, color:'#f8d060', delay:.5}},

    /* ── 14  VICTORY WIDE: Bhramari Devi triumphant, light floods scene ── */
    { line:'और इसी तरह माँ दुर्गा ने अरुणासुर का वध किया।', scene:'bhr-victory', mood:'hope', fx:'sparks', tr:'flash', capTop:640,
      cam:{keys:[[0,270,700,1.0],[4.5,270,640,1.22]]},
      sky:()=>skyBand([[0,'#060310'],[.3,'#1a1430'],[.6,'#4a2a60'],[.82,'#b05a20'],[1,'#f8b860']]),
      far:()=>SPIREROW(780,'#2a1a50',7,'#f8d060')+A('pulse:2',`<circle cx="270" cy="560" r="300" fill="url(#saf)" opacity=".3"/>`),
      mid:()=>HALO_RING(270,558,220,0)+BEE_SWARM(30,.5),
      art:()=>ground(880,'url(#gnd)','#18102a')+CAMPFIRE(430,872,.7),
      near:()=>flowers(882,8)+BEE_SWARM(12,.6)+fg(),
      focus:{at:.8, sound:'revive', dur:2.2, duck:.32},
      cast:[
        {c:BHRAMARI_C, x:270, y:855, s:1.22, expr:'serene',
          acts:[[0,'bless'],[2.0,'armUp',.8]], life:.9},
        {c:ARUNASURA_C, x:148, y:920, s:.74, expr:'sad',
          acts:[[0,'recoil'],[1.4,'grief',.6]],
          lie:{deg:62, at:1.8, dur:1.0}}
      ]},
  ],
});
