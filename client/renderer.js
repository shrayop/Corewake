import {world} from './world.js'
import {maps} from '../shared/config.js'
import {W,H,heroes,pads,colors,Hz,rules} from '../shared/config.js'
import {c,canvas,white,dim,gold,label,line,glow,ring,icon,actor,crystal} from './art.js'
import {gadget,effects,camera} from './effects.js'
import {offset} from '../shared/physics.js'

const cyan=colors[0]
function debug(g,i){
 for(const q of [g.p,g.d,...(g.extra||[]),...g.gems,...g.shots,...g.objects])if(q.r)ring(q.x,q.y,q.r,'#99FF70',1)
 for(const [x,y,w,h,a=0] of g.blocks){
  c.save();c.translate(x+w/2,y+h/2);c.rotate(a);c.strokeStyle=gold;c.strokeRect(-w/2,-h/2,w,h);c.restore()
 }
 const p=g.p
 ring(p.x,p.y,p.h.reach,gold,1)
 if(p.id===3){const v=offset(p,p.a,p.h.k.range);ring(v.x,v.y,p.r,white)}
 c.fillStyle='#030811ed';c.fillRect(14,65,280,110)
 ;['FPS   '+i.fps+'      SIM   '+Hz+' Hz',i.ping==null?'Offline':'Ping   '+i.ping+' ms','X '+Math.round(p.x)+'   Y '+Math.round(p.y)+'     HP '+p.hp,'Projectiles   '+g.shots.length].forEach((s,n)=>label(s,28,90+n*23,16,white,500,'left'))
}
export function render(g,i,dt,alpha){
 c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 if(!camera(dt)){c.restore();return}
 const t=g.time,p=g.p,h=p.h

 world(g,t)
 g.gems.forEach(q=>crystal(q,t))
 if(g.lobby){c.restore();return}
 for(const q of g.objects)gadget(q,t)
 actor(g.d,t,false);for(const q of g.extra||[])actor(q,t,false)
 const prev=i.prev
 actor(prev&&Math.hypot(prev.x-p.x,prev.y-p.y)<50?{...p,x:prev.x+(p.x-prev.x)*alpha,y:prev.y+(p.y-prev.y)*alpha}:p,t,!g.spectator)
 if(g.online)for(const q of [p,g.d,...g.extra]){
  if(!q.hp)continue
  c.save()
  const col=colors[q.team]
  c.shadowColor=col;c.shadowBlur=9;ring(q.x,q.y,q.r+10,col,1.8)
  c.shadowColor='#000';c.shadowBlur=4;c.globalAlpha=.82
  label(q.name.toUpperCase(),Math.min(W-69,Math.max(69,q.x)),q.y<87?q.y+q.r+32:q.y-q.r-20,14,col,700)
  c.restore()
 }
 for(const q of g.shots){
  const v=offset(q,q.a,-18),col=colors[q.owner.team]
  line([[v.x,v.y],[q.x,q.y]],col,5);glow(q.x,q.y,22,col)
 }
 effects(dt)
 c.strokeStyle='#e1c99470';c.lineWidth=3;c.strokeRect(2,2,W-4,H-4)
 if(g.count>0&&!g.spectator)ring(p.x,p.y,55+8*Math.sin(g.count*.13),colors[p.team],4)
 if(i.debug)debug(g,i)

 c.restore()
}
