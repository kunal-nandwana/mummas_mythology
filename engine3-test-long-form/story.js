const bg=()=>[FX.sky('night',{stars:50,glow:{x:960,y:480,r:900,a:.35,color:'#ffe0a0'}}),FX.fog({y:900,a:.2}),FX.motes({n:30})];
const sh=(c,pose,extra={})=>({line:'परीक्षण',tone:'night',mood:'calm',energy:.4,dur:2,layers:bg,cast:[Object.assign({c,x:960,y:1060,s:1.15,pose},extra)],cam:{keys:[[0,960,480,2.0]]}});
VIDEO3({title:'engine3 character test',ending:0,shots:[sh(CAST.arunasura,'proud'),sh(CAST.durga,'divine'),sh(CAST.indra,'bless'),sh(CAST.bhramari,'unleash')]});
