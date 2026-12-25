import {W,H,margin} from './config.js'
export const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
export const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
export const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x)
export const offset=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d})
export const faces=(p,q,degrees)=>Math.cos(angle(p,q)-p.a)>=Math.cos(degrees*Math.PI/360)
export function nearest(p,[x,y,w,h,a=0]){
 const o={x:x+w/2,y:y+h/2},t=angle(o,p)-a,d=dist(o,p)
 const u=clamp(d*Math.cos(t),-w/2,w/2),v=clamp(d*Math.sin(t),-h/2,h/2)
 return offset(o,a+Math.atan2(v,u),Math.hypot(u,v))
}
export const touches=(p,b)=>dist(p,nearest(p,b))<p.r-1e-6
export const valid=(g,p)=>p.x>=margin&&p.x<=W-margin&&p.y>=margin&&p.y<=H-margin&&
 !g.blocks.some(b=>touches(p,b))&&!g.gems.some(q=>q.hp&&dist(p,q)<p.r+q.r)
export function move(g,p,a,d,slide=true){
 const n=Math.ceil(d/3)
 for(let i=0;i<n;i++){
  const q={...offset(p,a,d/n),r:p.r}
  if(valid(g,q)){p.x=q.x;p.y=q.y}
  else if(!slide)return false
  else{
   if(valid(g,{...q,y:p.y}))p.x=q.x
   if(valid(g,{...q,x:p.x}))p.y=q.y
  }
 }
 return true
}
export function segment(p,q,b){
 const [x,y,w,h,a=0]=b,o={x:x+w/2,y:y+h/2}
 let lo=0,hi=1
 for(const [t,r] of [[a,w/2],[a+Math.PI/2,h/2]]){
  const u=(p.x-o.x)*Math.cos(t)+(p.y-o.y)*Math.sin(t)
  const v=(q.x-p.x)*Math.cos(t)+(q.y-p.y)*Math.sin(t)
  if(Math.abs(v)<1e-9){if(Math.abs(u)>r)return false;continue}
  const l=(-r-u)/v,m=(r-u)/v
  lo=Math.max(lo,Math.min(l,m));hi=Math.min(hi,Math.max(l,m))
 }
 return hi>=lo
}
export const clear=(g,p,q)=>!g.blocks.some(b=>segment(p,q,b))
export function overlaps(b,c){
 return [b,c].every(([x,y,w,h,a=0],i)=>{
  const [X,Y,U,V,t=0]=i?b:c
  return [a,a+Math.PI/2].every((r,j)=>Math.abs((X+U/2-x-w/2)*Math.cos(r)+(Y+V/2-y-h/2)*Math.sin(r))
   <=((j?h:w)+U*Math.abs(Math.cos(t-r))+V*Math.abs(Math.sin(t-r)))/2)
 })
}
