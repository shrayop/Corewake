// Loaded only in the isolated trailer page. Times are 60 Hz game ticks.
const filmCuts=[
 [0,'counter',1,0,1,680,450,2,951,450],
 [2,'split',0,0,0,1172,450,2,1086,320],
 [4,'brand'],
 [6,'dodge',5,1,1,670,222,2,932,202],
 [9.5,'defend',2,0,0,364,530,0,477,431],
 [13,'break',0,2,0,1160,455,2,1134,350],
 [17,'sieger',0,0,0,678,450,2,925,450],
 [19,'razor',1,1,1,680,195,2,937,195],
 [21,'bastion',2,2,0,695,450,2,907,450],
 [23,'wisp',3,0,0,320,195,2,657,190],
 [25,'trapper',4,2,0,507,375,1,730,374],
 [27,'kestrel',5,1,1,325,99,2,815,96],
 [29,'vortex',6,0,0,662,451,2,947,450],
 [31,'vent',1,0,0,208,174,2,633,395],
 [33,'pool',5,1,1,309,200,2,781,185],
 [35,'rift',3,2,0,467,166,2,1235,610],
 [37,'hangar'],[38,'room'],
 [39,'squad',6,0,0,656,413,2,951,461],
 [42.5,'combo',6,0,0,664,468,2,935,418],
 [46,'last',6,0,0,1110,318,2,1185,552],
 [49,'finish',6,0,0,1100,320,2,1140,552],
 [54,'title'],[58,'end']]
let shotData,shotGame,eventsLog=[],filmTick,deathAt,crackAt
function loadCut(index){
 shotData=filmCuts[index]
 const [start,tag,id,zone,,x,y,foe,u,v]=shotData
 filmTick=-1;deathAt=crackAt=null;eventsLog=[];particles.length=0;freeze=shake=0
 let seed=501+index
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 if(id===undefined){
  home(1,0)
  if(tag==='room'){
   drawRoom({room:'684251',host:1,uid:1,seats:[{uid:1,id:1,name:'Razor',team:0}],map:0,best:1,crystals:3},()=>{})
  }
  return
 }
 const g=shotGame=duel(id,foe,zone)
 g.count=0;g.time=start<4?18:start
 Object.assign(g.p,{x,y});Object.assign(g.d,{x:u,y:v})
 const enemy=g.gems[1]
 if(tag==='split')enemy.hp=174
 if(tag==='break')enemy.hp=331
 if(tag==='pool')g.p.hp=35
 if(tag==='defend')g.gems[0].hp=360
 if(start>=39){
  const ally=player(0,671,488,0),rival=player(1,926,499,1)
  g.extra=[ally,rival]
  enemy.hp=146
  if(tag==='combo'){
   Object.assign(ally,{x:732,y:418})
   Object.assign(rival,{x:891,y:490})
  }
  if(tag==='last'||tag==='finish'){
   Object.assign(ally,{x:1168,y:438,hp:17})
   Object.assign(rival,{x:1294,y:600})
   g.p.hp=16;enemy.hp=98
   if(tag==='finish'){ally.hp=0;g.p.x=1210;g.p.y=311;g.d.x=1100;g.d.y=550;g.d.hp=73}
  }
 }
 enter(g)
}
function directions(g,tag,k){
 const {p,d}=g,[a,b]=g.extra||[]
 const aim=(q,opts={})=>({x:q.x,y:q.y,dx:0,dy:0,...opts})
 const fire=(q,t)=>aim(q,{fire:t})
 const l=aim(d),r=aim(p)
 let left,right
 switch(tag){
 case 'counter':case 'razor':
  r.fire=k<50;r.dx=k>56?-1:0
  l.two=k===7;l.one=k===30;l.fire=k>38;l.dx=k>61?1:0
  break
 case 'split':case 'break':
  Object.assign(l,aim(g.gems[1]),{fire:true,one:k===48,held:true,dx:k<9?1:0})
  r.fire=k>37;r.dy=k<35?-1:1
  break
 case 'dodge':
  r.fire=true;r.dy=k<22?1:k<54?-1:0
  l.dy=k<17?1:k<43?-1:k<69?1:0;l.dx=k<34?1:0;l.fire=k>22;l.one=k===48;l.two=k===81
  break
 case 'defend':
  Object.assign(r,aim(g.gems[0]),{dx:k<25?-1:0,fire:true,one:k===20,held:true})
  l.fire=true;l.dy=k<22?-1:0;l.two=k===35;l.dx=k>52&&k<80?1:0;l.one=k===90
  break
 case 'sieger':
  r.fire=true;r.dx=k<38?-1:0;l.two=k===1;l.dx=k<35?1:0;l.fire=k===36||k>82;l.one=k===43;l.held=true
  break
 case 'bastion':
  r.fire=true;l.one=k===4;l.dy=k>37&&k<66?-1:0;l.fire=k>47;l.two=k===86;r.dx=k>55?-1:0
  break
 case 'wisp':
  l.one=k===16;l.dx=k<55?1:0;l.fire=k>18;l.two=k===65;l.dy=k>65?1:0;r.fire=k>11
  break
 case 'trapper':
  l.one=k===1;l.two=k===54;l.fire=k>25;r.dx=k>13?-1:0;r.fire=k>82
  break
 case 'kestrel':
  r.dx=-1;r.fire=true;l.fire=true;l.dx=k<45?1:0;l.one=k===54;l.two=k===79
  break
 case 'vortex':
  l.one=k===7;l.two=k===29;l.fire=k>17;r.fire=true;r.dy=k<32?1:-1
  if(k===7)l.x=810
  break
 case 'vent':
  l.dx=1;l.dy=k<17?1:0;l.one=k===71;l.fire=k>60;r.fire=true
  break
 case 'pool':
  l.dx=k<51?1:0;l.fire=true;l.one=k===62;r.fire=true;r.dx=k<41?-1:0
  break
 case 'rift':
  l.dx=k<30?1:0;l.dy=k<23?1:0;l.fire=k>28;l.two=k===73;r.fire=k>28
  break
 case 'squad':
  left=aim(b,{dx:k<63?1:0,two:k===2,one:k===65,held:true,fire:k>112})
  right=aim(a,{one:k===64,fire:k>74&&k<112,dx:k>90?-1:0})
  Object.assign(l,{fire:k<119,one:k===55,two:k===84,dy:k>124&&k<147?1:0})
  if(l.one){l.x=885;l.y=450}
  Object.assign(r,{one:k===3,fire:k>24,two:k===137,dy:k>90&&k<112?1:0})
  break
 case 'combo':
  left=aim(d,{dx:k<35?1:0,one:k===28,held:true,fire:k>70&&k<100})
  right=aim(p,{one:k===42,two:k===89,fire:k>101&&k<110,dx:k>140?1:0})
  Object.assign(l,{fire:k<50,one:k===3,two:k===17,dy:k>45&&k<63?-1:0})
  if(l.one){l.x=824;l.y=450}
  Object.assign(r,{fire:k<58,dx:k<21?-1:0,two:k===112})
  break
 case 'last':
  left=aim(d,{fire:k<13,dx:k<26?1:0})
  right=aim(p,{dx:k<44?-1:0,dy:k>50&&k<77?-1:0,one:k===133,x:k===133?950:p.x,y:k===133?454:p.y})
  Object.assign(r,k<63?fire(a,k>=44):fire(p,k===80))
  l.dx=k>79&&k<104?-1:k>113&&k<161?1:0;l.dy=k>104&&k<119?-1:0;l.fire=k>75
  break
 case 'finish':
  left=aim(d);right=aim(p,{dx:k<58?-1:0,dy:k<42?-1:0})
  Object.assign(r,{fire:k===4,dx:k>22&&k<48?-1:0})
  Object.assign(l,aim(g.gems[1]),{dx:k<21?1:0,dy:k>24&&k<39?1:0,fire:k>=45,two:k===43})
  break
 }
 return [l,r,left,right]
}
function advance(frame){
 const g=shotGame,tag=shotData[1]
 const goal=tag==='finish'&&frame>90?90+Math.floor((frame-90)*.4):frame
 while(filmTick<goal){
  const k=++filmTick,cmd=directions(g,tag,k)
  g.peer=cmd[1];g.commands=cmd.slice(2)
  if(!g.end)step(g,cmd[0])
  for(const e of g.events){
   eventsLog.push({...e,frame})
   if(e.type==='break'&&e.r)crackAt=frame
   if(e.type==='break'&&!e.r&&e.team===0)deathAt=frame
  }
  impact(g)
 }
 return g
}
