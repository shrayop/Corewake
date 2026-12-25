import {heroes,maps,customRules,Hz} from '../shared/config.js'
import {steer} from '../shared/simulation.js'
import {angle} from '../shared/physics.js'
let sequence=0,pending=[],buffer=[],clockOffset
export function predict(g,i,send){
 if(g.spectator||!g.p.hp||g.outcome)return
 const {x,y,dx,dy,one,two,held,fire}=i
 const cmd={x,y,dx,dy,one,two,held,fire,round:g.round,seq:++sequence}
 send(cmd)
 if(g.count)return
 pending.push(cmd)
 if(pending.length>24)pending.shift()
 steer(g,g.p,cmd,1/Hz)
 if(!g.p.stun)g.p.a=angle(g.p,cmd)
}
export function unpack(state,uid,first){
 const actors=state.actors
 for(const p of actors)p.h=heroes[p.id]
 const self=actors.find(p=>p.uid===uid),p=self||actors[0]
 const [d,...extra]=actors.filter(q=>q!==p)
 const g={...state,lobby:false,p:{...p},d:{...d},extra:extra.map(q=>({...q})),online:true,spectator:!self,
  blocks:maps[state.map].layout.concat(state.objects.filter(o=>o.box).map(o=>o.box))}
 const offsetMs=performance.now()-state.frame*1000/Hz
 if(first){sequence=0;pending=[];buffer=[];clockOffset=offsetMs}
 clockOffset=Math.min(clockOffset+.25,offsetMs)
 buffer.push(state)
 if(buffer.length>10)buffer.shift()
 pending=pending.filter(q=>q.seq>(p.ack||0))
 if(self&&!g.outcome)for(const cmd of pending){
  steer(g,g.p,cmd,1/Hz)
  if(!p.stun)g.p.a=angle(g.p,cmd)
 }
 return g
}
function blend(a,b,f){
 if(!b||Math.hypot(a.x-b.x,a.y-b.y)>115)return {...a}
 const delta=b.a-a.a
 return {...a,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:a.a+Math.atan2(Math.sin(delta),Math.cos(delta))*f}
}
export function interpolate(g){
 const t=(performance.now()-clockOffset-customRules.buffer)*Hz/1000
 while(buffer.length>2&&buffer[1].frame<=t)buffer.shift()
 const [a,b=a]=buffer,f=Math.min(1,Math.max(0,(t-a.frame)/(b.frame-a.frame||1)))
 for(const p of [g.p,g.d,...g.extra]){
  if(!g.spectator&&p===g.p)continue
  const q=blend(a.actors.find(v=>v.uid===p.uid),b.actors.find(v=>v.uid===p.uid),f)
  p.x=q.x;p.y=q.y;p.a=q.a
 }
 g.shots=a.shots.map(q=>blend(q,b.shots.find(v=>v.key===q.key),f))
}
