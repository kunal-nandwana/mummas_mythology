VIDEO3({
  title:'engine3 test', target:12, ending:1,
  music:{root:'D',bpm:52,seed:3},
  shots:[
    {line:'परीक्षण एक दो तीन चार', tone:'night', mood:'calm', energy:.5,
     layers:[FX.sky('night',{stars:90,moon:{x:1500,y:210,r:90}}),FX.ground({y:880,c1:'#101516',c2:'#050708'}),FX.fog({y:900,a:.25}),FX.motes({n:60})],
     cast:[
      {c:CAST.brahma,x:200,y:900,s:.62,pose:'seat'},
      {c:CAST.arunasura,x:560,y:900,s:.62,pose:'proud'},
      {c:CAST.indra,x:900,y:900,s:.62,pose:'proud'},
      {c:CAST.durga,x:1260,y:900,s:.62,pose:'divine'},
      {c:CAST.bhramari,x:1640,y:900,s:.62,pose:'divine'},
     ]},
    {line:'चेहरा पास से', tone:'night', mood:'dread', energy:.6,
     layers:[FX.sky('storm',{stars:0}),FX.ground({y:900,c1:'#101516',c2:'#050708'})],
     cast:[{c:CAST.arunasura,x:700,y:1000,s:1.3,pose:'smirk',talk:true},{c:CAST.bhramari,x:1400,y:1000,s:1.3,pose:'divine'}],
     cam:{keys:[[0,960,540,1]]}},
  ]});
