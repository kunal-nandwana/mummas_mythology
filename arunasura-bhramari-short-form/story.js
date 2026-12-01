/* अरुणासुर और भ्रामरी देवी — Short, about 54 s.
   Words come exactly from my-script.md (the owner's own script).
   Build: node tools/build.js arunasura-bhramari-short-form

   STORY:
   Arunasura tricks Brahma into granting a boon — no two- or four-legged creature can kill him.
   He conquers Svarga. The Devas seek Devi Durga. She transforms into Bhramari Devi and releases
   millions of bees (SIX legs — outside the boon's scope) to destroy him.

   LOOK: Lush mythological palette — temple gold, crimson, deep violet skies, forest greens.
   Every shot has layered sky/far/mid/art/near parallax for depth.
   Characters use slow push-in cameras. Bee swarm = animated golden dots.

   MUSIC: scene library (music:'scenes'), scenes named bhr-*
   Two scene-change textures: divine warmth for Devi shots, dark thunder for demon shots.

   CHARACTERS:
     BRAHMA   — 4-faced creator god (use existing preset)
     DEVI     — Goddess / Bhramari (use DEVI preset)
     INDRA / DEVA — divine warrior as Devas seeking help
     ASURA    — demon, with custom costume for Arunasura
*/

/* ─── local art helpers ─── */

/* a wide lotus pond in deep foreground */
const LOTUS_POND=(y,col)=>`<ellipse cx="270" cy="${y}" rx="310" ry="60" fill="${col||'#2a4a6a'}" opacity=".8"/>
  ${[0,1,2,3,4,5].map(i=>`<path d="M${120+i*54} ${y-24+(i%2)*12} Q${147+i*54} ${y-56+(i%3)*8} ${174+i*54} ${y-24+(i%2)*12}" stroke="${col||'#2a4a6a'}" stroke-width="3" fill="none"/>`).join('')}
  ${[0,1,2,3,4,5].map(i=>`<circle cx="${130+i*52}" cy="${y-30+(i%2)*8}" r="12" fill="#f8c0c8" opacity=".85"/>`).join('')}`;

/* brahma's golden lotus seat */
const BRAHMA_SEAT=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cx="0" cy="-14" rx="140" ry="34" fill="url(#gw)" opacity=".5"/>
  <ellipse cx="0" cy="0" rx="90" ry="22" fill="#f0c850"/>
  ${[-60,-30,0,30,60].map((dx,i)=>`<path d="M${dx} 0 Q${dx-14} -44 ${dx} -66 Q${dx+14} -44 ${dx} 0Z" fill="${i%2?'#f4d060':'#f8d890'}"/>`).join('')}
  <ellipse cx="0" cy="-2" rx="84" ry="18" fill="#f8d890"/>
</g>`;

/* stone temple spires on the far horizon */
const SPIRES=(y,col,n)=>[...Array(n||6)].map((_,i)=>{
  const x=-40+i*110, h=120+((i*47)%80), w=28+((i*31)%20);
  return `<rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" fill="${col}"/>
  <path d="M${x-w/2-8} ${y-h} L${x} ${y-h-60} L${x+w/2+8} ${y-h}Z" fill="${col}"/>
  <circle cx="${x}" cy="${y-h-66}" r="6" fill="${col}"/>`;}).join('');

/* god-ray shafts behind a character */
const GODRAYS=(x,col,op)=>A('pulse:1.8',[...Array(7)].map((_,i)=>{
  const a=-60+i*20;
  return `<path d="M${x+a} 300 L${x+a-80} 1000 L${x+a+80} 1000Z" fill="${col||'#ffe9a8'}" opacity="${op||.09}"/>`;}).join(''));

/* divine pillar with a lamp on top */
const PILLAR=(x,y,s,col)=>`<g transform="translate(${x} ${y}) scale(${s})">
  <rect x="-18" y="${-y+100}" width="36" height="${y-100}" fill="${col||'#c8a860'}"/>
  <rect x="-24" y="${-y+95}" width="48" height="12" rx="4" fill="${col||'#c8a860'}"/>
  <rect x="-24" y="-6" width="48" height="12" rx="4" fill="${col||'#c8a860'}"/>
  ${A('flick:4',`<circle cy="-14" r="26" fill="url(#saf)" opacity=".8"/>`)}
  <path d="M-9 0 Q0 11 9 0 L7 -6 L-7 -6Z" fill="#a8582a"/>
  ${A('flick:6',`<path d="M2 -6 Q8 -18 2 -26 Q-2 -16 2 -6Z" fill="#ffd27a"/>`)}
</g>`;

/* animated bee swarm: n small golden dots buzzing in circles */
const BEES=(n,cx,cy,r,at)=>{ let o=''; for(let i=0;i<n;i++){
  const ax=r1(cx+(i*73-n*36)), ay=r1(cy+(i*41)%120-60), per=r1(0.14+i*0.009);
  o+=A(`fadein:${at}:.4`,A(`orbit:${r1(14+i%5*4)}:${r1(8+i%4*3)}:${ax}:${ay}:${per}`,
    `<ellipse cx="${ax}" cy="${ay}" rx="7" ry="4" fill="#f0c010" opacity=".92"/>
     <ellipse cx="${r1(ax+5)}" cy="${r1(ay-5)}" rx="6" ry="3" fill="#fffbe0" opacity=".5"/>
     <ellipse cx="${r1(ax-6)}" cy="${r1(ay-5)}" rx="6" ry="3" fill="#fffbe0" opacity=".5"/>`));
} return o; };

/* dense buzzing horde: more bees filling the frame */
const BEE_CLOUD=(at)=>{ let o='';
  for(let i=0;i<40;i++){
    const x=(i*97)%520+10, y=200+(i*61)%560, per=r1(0.08+i*0.005);
    o+=A(`fadein:${at+i*.04}:.5`,A(`drift:${i%2?20:-20}:${-30-i%4*10}:${3+i%5}`,
      `<ellipse cx="${x}" cy="${y}" rx="8" ry="4.5" fill="#f4c010" opacity=".88"/>
       <ellipse cx="${r1(x+6)}" cy="${r1(y-5)}" rx="7" ry="3.5" fill="#fff8d0" opacity=".5"/>
       <ellipse cx="${r1(x-7)}" cy="${r1(y-5)}" rx="7" ry="3.5" fill="#fff8d0" opacity=".5"/>`));
  } return o; };

/* a glowing veil for Devi's transformation: ring expands */
const DEVI_AURA=(cx,cy,at)=>A(`pop:${at}`,A(`fadein:${at}:.3`,A('pulse:1.4',
  `<circle cx="${cx}" cy="${cy}" r="280" fill="url(#gw)" opacity=".45"/>
   <circle cx="${cx}" cy="${cy}" r="180" fill="url(#gw)" opacity=".5"/>
   <circle cx="${cx}" cy="${cy}" r="90" fill="url(#saf)" opacity=".3"/>`)));

/* dark storm sky for demon shots */
const STORM_SKY=()=>skyBand([[0,'#06030f'],[.3,'#180820'],[.6,'#380c14'],[.85,'#8a1a10'],[1,'#c8440c']]);

/* divine dawn sky for Brahma and Devi shots */
const BRAHMA_SKY=()=>skyBand([[0,'#1a0a30'],[.28,'#4a1860'],[.56,'#aa3a4a'],[.78,'#e08030'],[1,'#f8d090']]);

/* clear celestial deep blue for svarga */
const SVARGA_SKY=()=>skyBand([[0,'#060c24'],[.3,'#102050'],[.6,'#2a4880'],[.82,'#6888c0'],[1,'#c8d8f8']]);

/* Devi's shrine: night, stars, forest */
const SHRINE_SKY=()=>skyBand([[0,'#02050e'],[.4,'#0a1430'],[.75,'#182a50'],[1,'#304878']]);

/* ─── the story ─── */

VIDEO({
  title:'अरुणासुर और भ्रामरी देवी', format:'short', target:54,
  handheld:.5, music:'scenes',
  keywords:['अरुणासुर','वरदान','ब्रह्मा','स्वर्ग','देवता','दुर्गा','भ्रामरी','मधुमक्खी','छह','पैर'],

  shots:[

    /* ── 1  HOOK: the demon approaches Brahma with a cunning boon ── */
    { line:'एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान माँगा—', scene:'bhr-brahma', mood:'calm', fx:'sparks', capTop:640,
      cam:{keys:[[0,270,620,1.0],[4.5,270,590,1.2]]},
      sky:BRAHMA_SKY,
      far:()=>SPIRES(760,'#3a1a50',6)+LOTUS_POND(840,'#2a3a6a'),
      mid:()=>BRAHMA_SEAT(270,840,1.0)+PILLAR(60,860,1,'#c8a860')+PILLAR(480,860,1,'#c8a860'),
      art:()=>`<path d="M-20 850 Q270 826 560 850 L560 1000 L-20 1000Z" fill="#2a1a40"/>`,
      near:()=>A('drift:60:0:12',`<ellipse cx="130" cy="930" rx="200" ry="22" fill="#c8a860" opacity=".12"/><ellipse cx="420" cy="950" rx="180" ry="18" fill="#c8a860" opacity=".1"/>`),
      cast:[
        {c:BRAHMA, x:270, y:860, s:1.1, expr:'serene', acts:[[0,'stand'],[1.5,'bless',.7]], life:.8},
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon',cape:'#5a0808',sash:'#6a0808'}, x:160, y:900, s:.88, flip:true, expr:'calm', acts:[[0,'namaste'],[2.0,'stand',.5]], life:.7}
      ]},

    /* ── 2  The boon: no two- or four-legged creature can kill him ── */
    { line:'कि दो पैर या चार पैर वाला कोई भी जीव उसे कभी मार न सके।', scene:'bhr-brahma', mood:'divine', fx:'sparks', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,580,1.3],[4,270,560,1.55]]},
      sky:BRAHMA_SKY,
      far:()=>SPIRES(760,'#3a1a50',6),
      mid:()=>BRAHMA_SEAT(270,840,1.0)+GODRAYS(270,'#ffe9a8',.13),
      art:()=>`<path d="M-20 850 Q270 826 560 850 L560 1000 L-20 1000Z" fill="#2a1a40"/>`,
      near:()=>A('pulse:1.6',`<circle cx="270" cy="860" r="260" fill="url(#gw)" opacity=".28"/>`),
      cast:[
        {c:BRAHMA, x:270, y:860, s:1.1, expr:'serene', acts:[[0,'bless'],[1.2,'armUp',.8],[3.2,'bless',.7]], life:.8}
      ]},

    /* ── 3  "He became almost immortal. His name — Arunasura." ── */
    { line:'इस वरदान ने उसे लगभग अमर बना दिया। उसका नाम था—अरुणासुर।', scene:'bhr-arunasura', mood:'anger', fx:'embers', tr:'dip', capTop:640,
      cam:{keys:[[0,270,700,1.0],[3.5,270,640,1.35,'spring']]},
      sky:STORM_SKY,
      far:()=>SPIRES(780,'#2a0808',5)+`<circle cx="270" cy="560" r="180" fill="url(#gr)" opacity=".4"/>`,
      mid:()=>GODRAYS(270,'#ff6a2a',.12),
      art:()=>`<path d="M-20 870 Q270 848 560 868 L560 1000 L-20 1000Z" fill="#180808"/>`,
      near:()=>A('drift:-50:0:10',`<ellipse cx="380" cy="940" rx="220" ry="20" fill="#ff6a2a" opacity=".1"/>`),
      cast:[
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon',cape:'#5a0808',sash:'#6a0808',aura:'gr'}, x:270, y:900, s:1.2, expr:'angry', acts:[[0,'heroic'],[2.5,'fistUp',.7]], life:.9}
      ],
      title:{text:'अरुणासुर', y:200, size:110, color:'#ff9050', delay:1.8}},

    /* ── 4  He attacks Svarga right after getting the boon ── */
    { line:'वरदान पाते ही उसने स्वर्ग पर आक्रमण कर दिया।', scene:'bhr-attack', mood:'shock', fx:'embers', tr:'whip', capTop:640,
      cam:{keys:[[0,160,680,1.2],[3.4,320,660,1.2]]},
      sky:STORM_SKY,
      far:()=>SPIRES(760,'#4a1808',6)+`<path d="M-20 760 Q270 730 560 760 L560 800 L-20 800Z" fill="#300810" opacity=".8"/>`,
      mid:()=>`<path d="M-20 820 Q270 800 560 820 L560 870 L-20 870Z" fill="#200608"/>`,
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#100404"/>`,
      near:()=>A('pulse:1',`<rect width="540" height="960" fill="#ff3a10" opacity=".04"/>`),
      shake:[.5,2.5,3],
      cast:[
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon',cape:'#5a0808',sash:'#6a0808'}, x:150, y:900, s:1.0, expr:'angry', walk:{from:-360,dur:3.4}, acts:[[0,'heroic']]},
        {c:DEVA, x:390, y:900, s:.85, flip:true, expr:'surprise', acts:[[0,'shock'],[1.0,'recoil',.5]]},
        {c:SOLDIER, x:460, y:910, s:.7, flip:true, expr:'surprise', acts:[[0,'shock']]}
      ]},

    /* ── 5  He threw all the Devas out ── */
    { line:'और सभी देवताओं को खदेड़ कर बाहर निकाल दिया।', scene:'bhr-devas-flee', mood:'sad', fx:'dust', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,700,1.1],[4,350,680,1.1]]},
      sky:SVARGA_SKY,
      far:()=>SPIRES(760,'#2a3870',6)+`<ellipse cx="270" cy="680" rx="260" ry="80" fill="#6888c0" opacity=".1"/>`,
      mid:()=>`<path d="M-20 820 Q270 800 560 820 L560 870 L-20 870Z" fill="#182860"/>`,
      art:()=>`<path d="M-20 876 Q270 858 560 874 L560 1000 L-20 1000Z" fill="#0e1a40"/>`,
      cast:[
        {c:INDRA, x:120, y:900, s:.9, facing:'side', expr:'sad', walk:{from:-200,dur:4}, acts:[[0,'grief']]},
        {c:DEVA, x:260, y:908, s:.8, facing:'side', expr:'sad', walk:{from:-300,dur:4.2}, acts:[[0,'grief']]},
        {c:SOLDIER, x:380, y:916, s:.72, facing:'side', expr:'sad', walk:{from:-280,dur:4.5}, acts:[[0,'stand']]}
      ]},

    /* ── 6  The Devas could not defeat him because of the boon ── */
    { line:'देवता उसके वरदान की वजह से उसे हरा नहीं पा रहे थे।', scene:'bhr-devas-defeated', mood:'sad', fx:'dust', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,680,1.1],[3.8,270,640,1.35]]},
      sky:SVARGA_SKY,
      far:()=>SPIRES(760,'#2a3870',5),
      art:()=>`<path d="M-20 876 Q270 858 560 874 L560 1000 L-20 1000Z" fill="#0e1a40"/>`,
      cast:[
        {c:INDRA, x:160, y:900, s:.95, expr:'sad', acts:[[0,'plead'],[2.0,'grief',.7]], life:.7},
        {c:DEVA, x:360, y:905, s:.82, flip:true, expr:'sad', acts:[[0,'plead'],[2.2,'grief',.7]], life:.7}
      ]},

    /* ── 7  So they went to Devi Durga for help ── */
    { line:'इसीलिए वे मदद के लिए माँ दुर्गा के पास गए।', scene:'bhr-devi-shrine', mood:'hope', fx:'petals', tr:'iris', trAt:[270,480], capTop:640,
      cam:{keys:[[0,270,680,1.0],[3.5,270,620,1.25]]},
      sky:SHRINE_SKY,
      far:()=>stars(70,780)+SPIRES(820,'#1a2a50',5)+A('drift:40:0:15',`<ellipse cx="140" cy="740" rx="160" ry="22" fill="#c8d8f8" opacity=".1"/>`),
      mid:()=>`<circle cx="270" cy="600" r="260" fill="url(#gw)" opacity=".28"/>`,
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#0a1428"/>`,
      near:()=>A('drift:50:0:14',`<ellipse cx="380" cy="930" rx="200" ry="20" fill="#ffe9a8" opacity=".12"/>`),
      cast:[
        {c:DEVI, x:270, y:860, s:1.15, expr:'serene', acts:[[0,'bless'],[2.0,'stand',.8]], life:.8, with:{aura:'gw'}},
        {c:INDRA, x:120, y:910, s:.82, expr:'serene', acts:[[0,'namaste'],[1.5,'kneelPray',.6]]},
        {c:DEVA, x:390, y:916, s:.74, flip:true, expr:'serene', acts:[[0,'namaste'],[1.6,'kneelPray',.6]]}
      ]},

    /* ── 8  Devi found the weakness Arunasura had completely ignored ── */
    { line:'माँ दुर्गा को एक ऐसी कमज़ोरी मिल गई, जिसे अरुणासुर पूरी तरह नज़रअंदाज़ कर चुका था।', scene:'bhr-devi-shrine', mood:'divine', fx:'sparks', tr:'dissolve', capTop:580,
      cam:{keys:[[0,270,620,1.3],[5.5,270,580,1.6]]},
      sky:SHRINE_SKY,
      far:()=>stars(80,760),
      mid:()=>GODRAYS(270,'#ffe9a8',.18)+A('pulse:1.6',`<circle cx="270" cy="600" r="300" fill="url(#gw)" opacity=".38"/>`),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#0a1428"/>`,
      cast:[
        {c:DEVI, x:270, y:860, s:1.2, expr:'serene', acts:[[0,'think'],[2.5,'bless',.8],[4.5,'fistUp',.6]], life:.9, with:{aura:'gw'}}
      ]},

    /* ── 9  She took the form of Bhramari Devi ── */
    { line:'उन्होंने भ्रामरी देवी का रूप धारण किया—', scene:'bhr-transform', mood:'divine', fx:'sparks', tr:'glow', capTop:680,
      cam:{keys:[[0,270,580,1.4],[3.2,270,560,1.65,'spring']]},
      sky:SHRINE_SKY,
      far:()=>stars(60,700),
      mid:()=>DEVI_AURA(270,600,.3)+GODRAYS(270,'#f0c860',.2),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#0a0c18"/>`,
      near:()=>A('pulse:1.2',`<circle cx="270" cy="860" r="240" fill="url(#saf)" opacity=".22"/>`),
      cast:[
        {c:DEVI, x:270, y:860, s:1.25, expr:'serene', acts:[[0,'bless'],[1.8,'armUp',.7]], life:.9, with:{aura:'saf'}}
      ],
      title:{text:'भ्रामरी देवी', y:230, size:106, color:'#ffd090', delay:1.0},
      focus:{at:1.5, sound:'arrive', dur:2, duck:.35}},

    /* ── 10  She released millions of bees on him and his army ── */
    { line:'और उस पर तथा उसकी सेना पर लाखों मधुमक्खियाँ छोड़ दीं।', scene:'bhr-bees', mood:'anger', fx:'embers', tr:'whip', capTop:640,
      cam:{keys:[[0,270,700,1.0],[4,270,640,1.3]]},
      sky:STORM_SKY,
      far:()=>SPIRES(780,'#2a0808',5),
      mid:()=>BEE_CLOUD(0),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#100404"/>`,
      near:()=>BEES(16,270,500,160,0),
      cast:[
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon',cape:'#5a0808',sash:'#6a0808'}, x:200, y:900, s:1.0, expr:'surprise', acts:[[0,'shock'],[1.5,'recoil',.7]], life:.9},
        {c:SOLDIER, x:380, y:910, s:.72, with:{top:'#5a1010',bottom:'#380808',skin:'#7a3030',head:'demon'}, flip:true, expr:'surprise', acts:[[0,'shock'],[1.6,'recoil',.6]]},
        {c:DEVI, x:390, y:850, s:.7, expr:'serene', acts:[[0,'bless']], life:.7, with:{aura:'saf'}}
      ],
      shake:[1.0,2.5,2],
      focus:{at:.8, sound:'hit', dur:2.2, duck:.3}},

    /* ── 11  Arunasura had protected himself from two- or four-legged creatures ── */
    { line:'अरुणासुर ने खुद को दो या चार पैर वाले जीवों से सुरक्षित किया था—', scene:'bhr-reveal', mood:'calm', fx:'stars', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,680,1.1],[4.5,270,640,1.3]]},
      sky:SHRINE_SKY,
      far:()=>stars(60,760)+SPIRES(820,'#1a2a50',4),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#0a1428"/>`,
      cast:[
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon',cape:'#5a0808'}, x:270, y:900, s:1.0, expr:'angry', acts:[[0,'heroic'],[2.5,'shock',.8]], life:.8}
      ]},

    /* ── 12  But he had forgotten one tiny thing ── */
    { line:'लेकिन वह एक बहुत छोटी-सी बात भूल गया था।', scene:'bhr-reveal', mood:'hope', fx:'sparks', tr:'dissolve', capTop:640,
      cam:{keys:[[0,270,620,1.3],[3,270,600,1.5]]},
      sky:SHRINE_SKY,
      far:()=>stars(60,760),
      mid:()=>BEES(10,270,480,120,.5),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#0a1428"/>`,
      cast:[
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon'}, x:270, y:900, s:1.0, expr:'surprise', acts:[[0,'shock'],[1.5,'plead',.7]], life:.8}
      ]},

    /* ── 13  Bees have SIX legs! ── */
    { line:'मधुमक्खियों के छह पैर होते हैं।', scene:'bhr-six-legs', mood:'divine', fx:'sparks', tr:'glow', capTop:680,
      cam:{keys:[[0,270,620,1.2],[2.8,270,580,1.5,'spring']]},
      sky:SHRINE_SKY,
      far:()=>stars(80,760),
      mid:()=>BEE_CLOUD(.3)+A('pulse:1.4',`<circle cx="270" cy="560" r="260" fill="url(#gw)" opacity=".35"/>`),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#06080e"/>`,
      near:()=>BEES(20,270,520,180,.2),
      focus:{at:.5, sound:'shimmer', dur:2, duck:.35},
      title:{text:'छह पैर!', y:230, size:130, color:'#ffd700', delay:.6}},

    /* ── 14  Victory: Devi destroys Arunasura ── */
    { line:'और इसी तरह माँ दुर्गा ने अरुणासुर का वध किया।', scene:'bhr-victory', mood:'hope', fx:'sparks', tr:'flash', capTop:640,
      cam:{keys:[[0,270,700,1.0],[4.5,270,640,1.2]]},
      sky:()=>skyBand([[0,'#060310'],[.3,'#1a1430'],[.6,'#4a3060'],[.82,'#b05a20'],[1,'#f8b860']]),
      far:()=>SPIRES(780,'#2a1a50',6)+A('pulse:1.8',`<circle cx="270" cy="560" r="300" fill="url(#saf)" opacity=".3"/>`),
      mid:()=>GODRAYS(270,'#f0c860',.2)+BEE_CLOUD(.5),
      art:()=>`<path d="M-20 870 Q270 848 560 866 L560 1000 L-20 1000Z" fill="#18102a"/>`,
      near:()=>A('pulse:1.3',`<circle cx="270" cy="860" r="220" fill="url(#gw)" opacity=".25"/>`),
      focus:{at:.8, sound:'revive', dur:2.2, duck:.32},
      cast:[
        {c:DEVI, x:270, y:855, s:1.2, expr:'serene', acts:[[0,'bless'],[2.0,'armUp',.8]], life:.9, with:{aura:'gw'}},
        {c:ASURA, with:{top:'#8b1a1a',bottom:'#4a1010',skin:'#7a3030',head:'demon',cape:'#5a0808'}, x:160, y:920, s:.7, expr:'sad', acts:[[0,'recoil'],[1.5,'grief',.6]], lie:{deg:60, at:2.0, dur:1.0}}
      ]},
  ],
});
