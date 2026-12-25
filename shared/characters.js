import {W,H} from './config.js'
import {dist,angle,offset,valid,move,segment,overlaps,touches,clear} from './physics.js'
import {area,fx,hit,targets} from './combat.js'
function canBuild(g,b){
 return !g.blocks.some(c=>overlaps(c,b))&&!targets(g).some(q=>q.r&&touches(q,b))&&
 b[0]+75>=76&&b[0]+75<=W-76&&b[1]+10>=76&&b[1]+10<=H-76
}
export function cast(g,p,key,aim){
 const {id,h,a,team}=p,k=h.k,o=offset(p,a,Math.min(dist(p,aim),k.range||0))
 const add=(type,pos,life,props={})=>g.objects.push({...pos,type,life,team,owner:p,k,...props})
 if(key===1){
  if(id===0)p.charge=.001
  if(id===1){p.dash=k.time;p.dir=a;p.safe=k.safe;p.struck=new Set()}
  if(id===2){
   const t=offset(p,a,k.range),b=[t.x-k.w/2,t.y-k.h/2,k.w,k.h,a+Math.PI/2]
   if(!canBuild(g,b))return fx(g,p,'blocked')
   add('wall',t,k.life+k.delay,{plan:b,delay:k.delay})
  }
  if(id===3){
   const t=offset(p,a,k.range),cross=g.blocks.filter(b=>segment(p,t,b))
   if(!valid(g,{...t,r:p.r})||cross.length>1||cross.some(b=>Math.min(b[2],b[3])>k.thin))return fx(g,p,'blocked')
   fx(g,p,'dash',a,k.range);p.safe=k.time;Object.assign(p,t)
  }
  if(id===4){
   if(!valid(g,{...o,r:10})||!clear(g,p,o))return fx(g,p,'blocked')
   const mines=g.objects.filter(q=>q.type==='mine'&&q.owner===p)
   if(mines.length>=k.max)mines[0].life=0
   add('mine',o,k.life,{hp:k.hp,r:10})
  }
  if(id===5)for(let j=0;j<k.count;j++){
   const dir=a+(j-(k.count-1)/2)*k.spread
   g.shots.push({...offset(p,dir,p.r-5),owner:p,a:dir,r:5,left:k.range,h:{...h,dmg:k.hit,core:k.core}})
  }
  if(id===6)add('well',o,k.life)
  p.c1=h.cd
 }else{
  if(id<2)p.guard=k.guard
  if(id===2){area(g,p,p,k.radius,k.hit,0,360,k.push);fx(g,p,'pulse',a,k.radius)}
  if(id===3){
   add('smoke',{x:p.x,y:p.y},k.smoke)
   add('clone',{x:p.x,y:p.y},k.life,{hp:1,r:p.r,a:p.last??a,speed:h.speed})
   p.boost=k.duration
  }
  if(id===4)add('bomb',offset(p,a,Math.min(k.lob,dist(p,aim))),k.flight,{start:{x:p.x,y:p.y}})
  if(id===5){fx(g,p,'dash',a+Math.PI,k.jump);move(g,p,a+Math.PI,k.jump,false)}
  if(id===6)p.boost=k.duration
  p.c2=h.cd2
 }
 fx(g,p,'cast',a);g.events.at(-1).cue=id*2+key-1
}
export function active(g,p,dt,held){
 const k=p.h.k
 if(p.charge){
  p.charge+=dt
  if(p.charge>=k.charge||(!held&&p.charge>=.2)){
   const f=Math.min(1,p.charge/k.charge)
   area(g,p,p,k.radius,Math.round(k.hit*f),Math.round(k.core*f),360,k.push)
   fx(g,p,'slam',p.a,k.radius);p.charge=0
  }
 }
 if(p.dash){
  const d=Math.min(dt,p.dash)*k.range/k.time
  fx(g,p,'trail',p.dir)
  for(let i=0;i<Math.ceil(d/3);i++){
   if(!move(g,p,p.dir,d/Math.ceil(d/3),false)){p.dash=0;break}
   for(const q of targets(g))if(q.team!==p.team&&q.r&&!p.struck.has(q.gem?'gem':q)&&dist(p,q)<=q.r+k.width/2&&clear(g,p,q)){
    p.struck.add(q.gem?'gem':q);hit(g,p,q,q.gem?k.core:k.hit,p.dir)
   }
  }
  p.dash=Math.max(0,p.dash-dt)
 }
}
export function objects(g,dt){
 for(const q of g.objects){
  const {owner:p,k}=q
  q.life-=dt
  if(q.hp===0)continue
  if(q.type==='wall'&&!q.box&&(q.delay-=dt)<=0){
   if(canBuild(g,q.plan)){q.box=q.plan;q.hp=k.hp;g.blocks.push(q.box)}
   else{q.life=0;p.c1=0}
  }
  if(q.type==='well')for(const e of [g.p,g.d,...(g.extra||[])]){
   if(e.team!==q.team&&dist(q,e)<k.radius&&dist(q,e)>4&&clear(g,e,q))move(g,e,angle(e,q),dt*k.pull)
  }
  if(q.type==='clone')move(g,q,q.a,q.speed*dt)
  if(q.type==='bomb'&&q.life<=0){
   area(g,p,q,k.blast,k.bomb,k.core,360,0,k.wall);fx(g,q,'slam',angle(p,q),k.blast)
  }
  if(q.type==='mine'&&q.life<=k.life-k.arm&&q.life>0){
   for(const e of [g.p,g.d,...(g.extra||[])])if(e.hp&&e.team!==q.team&&dist(q,e)<=k.radius&&clear(g,q,e)){
    hit(g,p,e,k.hit,angle(q,e));e.slow=k.time;e.penalty=k.slow;q.life=0;fx(g,q,'pulse',0,k.radius)
   }
  }
 }
 g.objects=g.objects.filter(q=>q.life>0&&q.hp!==0)
}
