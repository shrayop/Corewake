import {angle,clear,dist,move,valid} from './physics.js'
import {W,H} from './config.js'
function route(g,d,p){
 const cell=32,dirs=[[1,0],[-1,0],[0,1],[0,-1]]
 const queue=[{x:d.x,y:d.y}],seen=new Set()
 let best=queue[0]
 for(let j=0;j<queue.length;j++){
  const u=queue[j]
  if(dist(u,p)<dist(best,p))best=u
  if(dist(u,p)<260&&clear(g,u,p)){best=u;break}
  for(const [dx,dy] of dirs){
   const v={x:u.x+dx*cell,y:u.y+dy*cell,r:d.r,prev:u}
   const key=Math.round(v.x)+Math.round(v.y)*W
   if(seen.has(key))continue
   seen.add(key)
   if(valid(g,v)&&valid(g,{x:u.x+dx*16,y:u.y+dy*16,r:d.r}))queue.push(v)
  }
 }
 const path=[]
 while(best.prev){path.push(best);best=best.prev}
 return path
}
export function pursue(g,d,p,dt){
 const range=dist(d,p),side=Math.sin(g.time*2)>0?1:-1
 let a=d.a+(range<135?2.25:1.57)*side
 if(range>290||!clear(g,d,p)){
  if(!d.path?.length||g.time>d.replan){
   d.path=route(g,d,p);d.replan=g.time+.55
  }
  if(d.path.length&&dist(d,d.path.at(-1))<5)d.path.pop()
  a=angle(d,d.path.at(-1)||p)
 }else d.path=null
 move(g,d,a,d.h.speed*dt*(d.slow?1-d.penalty:1))
}
