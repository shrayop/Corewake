import {create,player,control,beginTick} from '../shared/simulation.js'
import {crystalLife,award,scores,formations,roundTicks,customRules,diamondR,Hz,netHz} from '../shared/config.js'
import {dist,angle,move,segment} from '../shared/physics.js'
import {bullets} from '../shared/combat.js'
import {objects} from '../shared/characters.js'
import {pursue} from '../shared/rival.js'

export function round(r){
 const g=create(0,false,r.map),layout=formations[r.map]
 const life=crystalLife(Math.max(...[0,1].map(t=>r.seats.filter(s=>s.team===t).length)))
 g.count=roundTicks;g.gems=[]
 const rosters=layout.map(({starts,crystals},team)=>{
  for(const [x,y] of crystals.slice(0,r.crystals))
   g.gems.push({x,y,team,r:diamondR,hp:life,max:life,gem:true,flash:0})
  return r.seats.filter(s=>s.team===team).map((s,j)=>{
   s.input={x:800,y:450,seq:0};s.last=0
   return {...player(s.id,...starts[j],team),uid:s.uid,name:s.name,bot:s.bot}
  })
 })
 g.p=rosters[0].shift();g.d=rosters[1].shift();g.extra=rosters.flat()
 g.actors=[g.p,g.d,...g.extra];g.frame=0;g.serial=0
 r.game=g;r.roundNumber++
}
function botMove(g,p,dt){
 if(p.stun)return
 const options=[...g.actors,...g.gems].filter(q=>q.team!==p.team&&q.hp&&
  (q.gem||!g.objects.some(o=>o.type==='smoke'&&dist(o,q)<o.k.radius)))
 const lane=q=>!g.blocks.some(([x,y,w,h,a])=>segment(p,q,[x-6,y-6,w+12,h+12,a]))
 const cost=q=>dist(p,q)+(lane(q)?0:250)+(q.gem?90:0)
 const q=options.sort((a,b)=>cost(a)-cost(b))[0]
 if(!q)return
 p.a=angle(p,q)
 const range=dist(p,q)
 if(range>p.h.reach*.58||!lane(q))pursue(g,p,q,dt*.94)
 else move(g,p,p.a+Math.sign(Math.sin(g.time*2+p.uid))*1.55,dt*75)
 for(const ally of g.actors)if(ally!==p&&ally.team===p.team&&ally.hp&&dist(p,ally)<59)move(g,p,angle(ally,p),dt*110)
 p.a=angle(p,q)
 const shoot=dist(p,q)<p.h.reach&&lane(q)
 control(g,p,{x:q.x,y:q.y,fire:shoot,one:shoot&&[5,6].includes(p.id)&&range<p.h.k.range,
  two:shoot&&((p.id===2&&range<130)||(p.id===4&&range<360)||p.id===6)},dt)
}
export function advanceRoom(r){
 const g=r.game
 if(g.end){
  if(--g.rest>0)return
  return 'next'
 }
 g.frame++
 const dt=beginTick(g)
 if(dt){
  for(const p of g.actors){
   const s=r.seats.find(s=>s.uid===p.uid)
   if(!s){p.hp=0;continue}
   if(!p.hp)continue
   if(p.bot)botMove(g,p,dt)
   else{
    const i=s.input
    if(g.frame-s.last>Hz/3)i.dx=i.dy=i.fire=i.held=i.one=i.two=0
    control(g,p,i,dt)
    p.ack=i.seq
   }
  }
  objects(g,dt);bullets(g,dt)
  const lost=[0,1].map(t=>!g.actors.some(p=>p.hp&&p.team===t)||!g.gems.some(q=>q.hp&&q.team===t))
  if(lost.some(Boolean)){
   g.end=lost.every(Boolean)?'Draw':lost[0]?'Coral wins':'Cyan wins'
   const done=award(r,g.end==='Draw'?null:+lost[0],g)
   g.phase=done?'seriesEnd':'roundEnd'
   g.rest=done?1:Hz*3
  }
 }
 for(const s of r.seats)if(s.input)s.input.one=s.input.two=false
 if(g.frame%(Hz/netHz)&&!g.end)return
 return 'snapshot'
}
export function snapshot(r){
 const g=r.game
 const state={map:g.map,round:r.roundNumber,score:scores(r),target:r.roundsToWin,frame:g.frame,count:g.count,time:g.time,
  outcome:g.end,events:g.events,gems:g.gems,
  actors:g.actors.map(({h,struck,path,replan,...p})=>p),
  objects:g.objects.map(({owner,...o})=>({...o,source:owner.uid})),
  shots:g.shots.map(s=>({key:s.key??=++g.serial,x:s.x,y:s.y,a:s.a,r:s.r,owner:{team:s.owner.team}}))}
 g.events=[]
 return JSON.stringify({state,event:g.phase==='roundEnd'?'roundEnd':undefined})
}
