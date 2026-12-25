import {prefs} from './settings.js'
import {c,tau,ring,line,glow,icon,white,gold} from './art.js'
import {colors} from '../shared/config.js'
import {sound} from './audio.js'
const particles=[]
let freeze=0,shake=0,dir=0
export function impact(g){
 for(const e of g.events.splice(0)){
  sound(e)
  if(!Number.isFinite(e.y))continue
  const big=['slam','break','parry'].includes(e.type)
  if(big){freeze=performance.now()+(e.type==='break'?45:35);shake=e.type==='break'?9:4;dir=e.a}
  const count=e.type==='break'?46:big?24:6
  if(e.r||e.type==='trail')particles.push({...e,age:0,life:e.type==='trail'?.16:.27})
  for(let i=0;i<count;i++)particles.push({...e,type:'spark',age:0,life:big?.2+Math.random()*.55:.15,
   a:e.a+(Math.random()-.5)*(big?tau:2),v:80+Math.random()*300})
 }
}
export function camera(dt){
 if(performance.now()<freeze)return false
 shake*=Math.exp(-dt*18)
 const d=shake*Math.sin(performance.now()*.22)
 if(prefs.shake)c.translate(Math.cos(dir)*d,Math.sin(dir)*d)
 return true
}
export function effects(dt){
 c.save();c.globalCompositeOperation='lighter'
 for(let i=particles.length-1;i>=0;i--){
  const e=particles[i],f=(e.age+=dt)/e.life
  if(f>=1){particles.splice(i,1);continue}
  const col=colors[e.team]||white
  c.save();c.globalAlpha=1-f;c.translate(e.x,e.y);c.rotate(e.a)
  if(e.type==='spark'){
   c.translate(e.v*e.age*(1-f*.5),0)
   line([[0,-2],[8,0],[0,2]],col,1,col)
  }else if(e.type==='slash')ring(0,0,e.r*(.65+.35*f),col,5,.24,-.75)
  else if(e.type==='trail')icon(1,0,0,16,0,col,0)
  else if(e.type==='dash')line([[0,0],[e.r,0]],col,6)
  else ring(0,0,e.r*Math.sqrt(f),col,4)
  c.restore()
 }
 c.restore()
}
export function gadget(q,t){
 const {x,y,k,life}=q,col=colors[q.team]
 if(q.type==='well'){
  glow(x,y,k.radius,'#bb77ff')
  for(let j=0;j<7;j++)ring(x,y,k.radius*(1-(t+j/7)%1),'#d5aaffaa',2,.65,t*5+j)
 }
 if(q.type==='mine'){
  ring(x,y,10,col,3);ring(x,y,k.radius,col+'55',1)
  if(life<=k.life-k.arm)glow(x,y,28,col)
 }
 if(q.type==='wall'&&!q.box)ring(x,y,30,col)
 if(q.type==='clone')icon(3,x,y,q.r,q.a,col,t)
 if(q.type==='smoke'){
  c.save();c.globalAlpha=Math.min(1,life*4)
  for(let i=0;i<25;i++){
   c.fillStyle='#53678380';c.beginPath()
   c.arc(x+Math.sin(i*7+t)*65,y+Math.cos(i*3+t)*65,39,0,tau);c.fill()
  }
  c.restore()
 }
 if(q.type==='bomb'){
  const f=life/k.flight
  ring(x,y,k.blast,gold,1);ring(x,y,k.blast*f,gold,3)
  const u=x+(q.start.x-x)*f,v=y+(q.start.y-y)*f-100*Math.sin(f*Math.PI)
  glow(u,v,34,gold);ring(u,v,6,white,5)
 }
}

