import {pursue} from './rival.js'
import {aiLevels,rivalStarts,roundTicks,maps,terrain,heroes,pads,sockets,walls,diamondHP,diamondR,rules,Hz} from './config.js'
import {angle,dist,move,clear,valid} from './physics.js'
import {fire,bullets,fx} from './combat.js'
import {cast,active,objects} from './characters.js'
export function player(id,x,y,team){
 const h=heroes[id]
 return {x,y,id,team,h,hp:h.hp,r:h.r,a:team*Math.PI,c1:0,c2:0,fire:0,guard:0,slow:0,stun:0,boost:0,safe:0,buff:0,flash:0,dash:0,charge:0}
}
export function create(id=0,lobby=true,map=0){
 return {lobby,map,cd:0,time:0,p:player(id,lobby?769:108,lobby&&map===1?392:450,0),d:player(2,map===1?831:map===2?910:920,lobby&&map===1?502:450,1),
 gems:sockets.map(([x,y,team])=>({x,y,team,r:diamondR,hp:diamondHP,gem:true,flash:0})),
 blocks:[...maps[map].layout],objects:[],shots:[],events:[],armed:false}
}
export function beginTick(g){
 if(g.end)return
 if(g.count>0){
  if(g.count%Hz===0)g.events.push({type:'tick',x:800})
  if(!--g.count)g.events.push({type:'go',x:800})
  return
 }
 const dt=1/Hz
 g.time+=dt
 g.blocks=maps[g.map].layout.concat(g.objects.filter(q=>q.box&&q.hp).map(q=>q.box))
 for(const q of g.gems)q.flash=Math.max(0,q.flash-dt)
 for(const e of [g.p,g.d,...(g.extra||[])]){
  if(e.guard>0&&e.guard<=dt&&e.id===1)e.stun=e.h.k.recovery
  for(const key of ['fire','c1','c2','guard','slow','stun','boost','safe','buff','flash'])e[key]=e[key]<=dt+1e-9?0:e[key]-dt
 }
 return dt
}
export function step(g,i){
 const dt=beginTick(g)
 if(!dt)return
 const {p,d}=g
 control(g,p,i,dt)
 if(g.lobby&&i.walkPads&&p.y>740){
  const id=pads.findIndex(q=>dist(q,p)<=q.r)
  if(id>=0&&id!==p.id){
   g.p=player(id,p.x,p.y,0);g.objects=[];g.shots=[];fx(g,p,'pulse',0,90)
  }
 }
 g.cd=p.tile
 if(g.peer)control(g,d,g.peer,dt)
 else if(g.bot){
  const level=aiLevels[g.level??1],core=g.gems[0]
  for(const [index,e] of [d,...(g.extra||[])].entries()){
   if(!e.hp||e.stun)continue
   const hidden=g.objects.some(q=>q.type==='smoke'&&dist(q,p)<q.k.radius)
   const attackCore=dist(e,core)<e.h.reach&&clear(g,e,core)&&(hidden||dist(e,p)>250||index===2)
   const target=attackCore?core:p
   if(hidden&&!attackCore)continue
   e.a=angle(e,target)
   pursue(g,e,target,dt*level.speed)
   for(const other of [d,...(g.extra||[])])if(other!==e&&other.hp&&dist(other,e)<60)move(g,e,angle(other,e),dt*120)
   e.a=angle(e,target)+level.error*Math.sin(g.time*5+index*2)
   if(!e.fire&&dist(e,target)<e.h.reach&&clear(g,e,target)){
    fire(g,e);e.fire*=level.delay
   }
  }
 }
 else if(!d.hp){
  if((d.wait-=dt)<=0)g.d=player(2,g.map===1?831:g.map===2?910:920,450,1)
 }else{
  d.a=angle(d,p)
  const hidden=g.objects.some(q=>q.type==='smoke'&&dist(q,p)<q.k.radius)

  if(g.armed&&!hidden&&!d.fire&&!d.stun&&dist(d,p)<d.h.reach&&clear(g,d,p))fire(g,d)
 }
 objects(g,dt);bullets(g,dt)
 if(g.peer){
  const lost=e=>!e.hp||!g.gems.some(q=>q.team===e.team&&q.hp)
  if(lost(p)||lost(d))g.end=lost(p)&&lost(d)?'Draw':lost(p)?'Coral wins':'Cyan wins'
  return
 }
 if(!g.bot&&!d.hp&&d.wait===undefined)d.wait=1.5
 if(g.bot&&!d.hp&&!g.extra?.some(e=>e.hp))g.end='Duel won'
 if(!g.gems[0].hp)g.end='Core lost'
 if(!p.hp)g.end='Eliminated'
 if(!g.lobby&&!g.gems.some(q=>q.team&&q.hp))g.end='Core shattered'
}



export function control(g,p,i,dt){
 p.a=angle(p,i)
 if(!p.stun){
  if(!p.charge&&!p.dash&&!p.guard){
   if(i.one&&!p.c1)cast(g,p,1,i)
   else if(i.two&&!p.c2)cast(g,p,2,i)
  }
  if((i.dx||i.dy)&&!p.dash){
   steer(g,p,i,dt)
  }
  active(g,p,dt,i.held)
  if(i.fire&&!p.fire&&!p.dash&&!p.charge&&!(p.guard&&p.id===1))fire(g,p)
 }
 const map=maps[g.map]
 p.tile=Math.max(0,(p.tile||0)-dt)
 for(const [j,[x,y]] of map.sites.entries()){
  if(p.tile||dist(p,{x,y})>terrain.radius)continue
  if(map.kind==='heal'){
   if(p.hp>=p.h.hp)continue
   p.hp=Math.min(p.h.hp,p.hp+terrain.heal)
  }else if(map.kind==='jet')move(g,p,angle({x,y},{x:800,y:450}),terrain.jet,false)
  else{
   const [u,v]=map.sites[j^1]
   if(!valid(g,{x:u,y:v,r:p.r}))continue
   p.x=u;p.y=v
  }
  fx(g,p,'pulse',0,85);p.tile=terrain.cooldown
 }
}
export function duel(a,b,map){
 const g=create(a,false,map)
 g.d=player(b,1492,450,1)
 g.count=roundTicks;g.peer={x:0,y:450,dx:0,dy:0}
 return g
}


export function challenge(id,map,level,total){
 const g=create(id,false,map)
 g.bot=true;g.level=level;g.count=roundTicks
 const foes=rivalStarts.slice(0,total).map(([x,y])=>player(2,x,y,1))
 g.d=foes.shift();g.extra=foes
 return g
}
export function steer(g,p,i,dt){
 if(!p.hp||p.stun||p.dash||!(i.dx||i.dy))return
 p.last=Math.atan2(i.dy,i.dx)
 const speed=p.h.speed*(p.charge?.4:p.guard?.75:1)*(p.slow?1-p.penalty:1)*(p.buff?1+rules.boost:1)*(p.boost?1+p.h.k.boost:1)
 move(g,p,p.last,speed*dt)
}
