import {heroes,rules} from './config.js'
import {dist,angle,offset,faces,move,clear,touches,nearest} from './physics.js'
export function fx(g,p,type,a=0,r=0,team=p.team){
 g.events.push({x:p.x,y:p.y,type,a,r,team})
}
export const targets=g=>[g.p,g.d,...(g.extra||[]),...g.gems,...g.objects].filter(q=>q.hp>0)
export function hit(g,p,q,n,a,shot){
 if(p.team===q.team||!q.hp||q.safe>0)return false
 if(q.guard>0&&faces(q,offset(q,a+Math.PI,50),q.h.k.angle)){
  if(q.id===1){
   fx(g,q,'parry',a,75);q.guard=q.c1=0
   if(shot){shot.a=a+Math.PI;shot.owner=q;shot.left=q.h.reach+400;shot.reflected=true}
   else p.stun=q.h.k.stun
   return false
  }
  n=Math.ceil(n*(1-q.h.k.reduction))
 }
 if(q.gem)n*=g.time>=rules.late?2:g.time>=rules.overtime?1.5:1
 const dealt=Math.min(q.hp,n)
 if(q.h||q.gem)p.dealt=(p.dealt||0)+dealt
 q.hp=Math.max(0,q.hp-n);q.flash=.08
 fx(g,q,q.hp?(q.gem?'clink':'hit'):'break',a,q.gem&&!q.hp?rules.shock:0)
 if(q.h||q.gem)g.events.at(-1).damage=dealt
 if(!q.hp&&q.gem){
  p.c1=p.c2=0;p.buff=rules.duration
  for(const e of [g.p,g.d,...(g.extra||[])])if(e.team!==p.team&&dist(e,q)<rules.shock)move(g,e,angle(q,e),rules.push)
 }
 return true
}
export function area(g,p,o,r,dmg,core,arc=360,push=0,wallDamage=dmg){
 let gem=false
 for(const q of targets(g).sort((u,v)=>dist(o,u)-dist(o,v))){
  const t=q.box?nearest(o,q.box):q
  if(q.team===p.team||dist(o,t)>r+(q.r||0)||(arc<360&&!faces(o,t,arc))||(!q.box&&!clear(g,o,t)))continue
  if(q.gem){if(gem||!core)continue;gem=true}
  if(hit(g,p,q,q.gem?core:q.box?wallDamage:dmg,angle(o,t))&&push&&q.h){
   move(g,q,angle(o,q),push)
   if(p.id===2){q.slow=p.h.k.time;q.penalty=p.h.k.slow}
  }
 }
}
export function fire(g,p){
 const h=p.h
 p.fire=h.rate*(p.id===6&&p.boost?h.k.rate:1);p.guard=0
 if(!h.v){
  fx(g,p,'slash',p.a,h.reach)
  area(g,p,p,h.reach,h.dmg,h.core,h.arc)
 }else{
  g.shots.push({...offset(p,p.a,p.r-5),owner:p,a:p.a,r:5,left:h.reach-p.r+5,h})
  fx(g,p,'fire',p.a)
 }
}
export function bullets(g,dt){
 for(const s of g.shots){
  const d=Math.min(s.left,s.h.v*dt),n=Math.ceil(d/3)
  for(let i=0;i<n;i++){
   Object.assign(s,offset(s,s.a,d/n));s.left-=d/n
   const b=g.blocks.find(b=>touches(s,b))
   const q=b?g.objects.find(q=>q.box===b&&q.team!==s.owner.team):
    targets(g).find(q=>!q.box&&q.team!==s.owner.team&&dist(q,s)<q.r+s.r)
   if(!q&&!b)continue
   s.reflected=false
   if(q)hit(g,s.owner,q,q.gem?s.h.core:s.h.dmg,s.a,s)
   else fx(g,s,'hit',s.a,0,s.owner.team)
   if(!s.reflected)s.left=0
   break
  }
 }
 g.shots=g.shots.filter(s=>s.left>.001)
}
