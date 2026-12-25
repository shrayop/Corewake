import {hull} from './world.js'
import {W,H,colors,diamondHP,heroes,pads} from '../shared/config.js'
export const canvas=document.querySelector('#field'),c=canvas.getContext('2d'),tau=2*Math.PI
export const white='#E6F5FF',dim='#91A9C1',gold='#bcadff'
export function label(s,x,y,size,color=white,weight=600,align='center'){
 c.fillStyle=color;c.font=weight+' '+size+'px Arial';c.textAlign=align;c.fillText(s,x,y)
}
export function line(points,col,w=2,fill=false){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
export function ring(x,y,r,col,w=2,f=1,start=-Math.PI/2){
 if(f<=0)return
 c.beginPath();c.arc(x,y,r,start,start+tau*f);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
export function glow(x,y,r,color){
 const v=c.createRadialGradient(x,y,0,x,y,r)
 v.addColorStop(0,color+'45');v.addColorStop(1,color+'00')
 c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2)
}
const poly=n=>Array.from({length:n},(_,i)=>[Math.cos(i*tau/n),Math.sin(i*tau/n)])
const shapes=[[[1,.68],[.68,1],[-.68,1],[-1,.68],[-1,-.68],[-.68,-1],[.68,-1],[1,-.68]],
 [[1.35,0],[-1,1],[-.45,0],[-1,-1]],poly(6),[[1.4,0],[-.85,.95],[-.34,.37],[-.21,0],[-.34,-.37],[-.85,-.95]],poly(4),[[1.25,0],[-1,1],[-.6,0],[-1,-1]],poly(8)]
export function icon(id,x,y,r,a,col,t,flash=false){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
 c.shadowColor=col;c.shadowBlur=13
 line(shapes[id],col,2.3/r,flash?white:'#112436')
 c.shadowBlur=0
 if(id===2){c.scale(.78,.78);line(poly(6),col,2/r,'#162D42')}
 if(id===4)for(let i=0;i<4;i++){c.rotate(Math.PI/2);line([[.93,-.24],[1.2+.07*Math.sin(t*4),0],[.93,.24]],col,2/r)}
 if(id===0)for(const y of [-.64,.64])line([[-.53,y],[.5,y]],col,2/r)
 c.save();c.scale(.42,.42);line(shapes[id],white,1/r,col);c.restore();c.restore();hull(id,x,y,r,a,col,t)
}
export function actor(p,t,self){
 if(!p.hp)return
 const {x,y,r,a,h}=p,col=colors[p.team]
 glow(x,y,65,col)
 icon(p.id,x,y,r,a,col,t,p.flash)
 for(let j=0;j<10;j++)ring(x,y,r+6,j<p.hp/h.hp*10?(p.hp/h.hp<=.25?gold:col):'#354358',3,.067,a+Math.PI/4+j*.075*tau)
 line([[x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5)],[x+Math.cos(a)*(r+14),y+Math.sin(a)*(r+14)]],white,3)
 if(self){
  ring(x,y,r+11,white,1.5,1-p.c1/h.cd)
  ring(x,y,r+15,col,1.5,1-p.c2/h.cd2)
 }
 if(p.boost)ring(x,y,r+20,gold,4,.7,t*7)
 if(p.guard)ring(x,y,r+23,white,6,h.k.angle/360,a-h.k.angle*Math.PI/360)
 if(p.charge){ring(x,y,h.k.radius,gold,1);ring(x,y,h.k.radius,gold,4,p.charge/h.k.charge)}
}
export function crystal(q,t){
 const {x,y,r,hp}=q,col=colors[q.team],f=hp/(q.max||diamondHP)
 ring(x,y,r+5,'#354358',5)
 if(!hp)return
 ring(x,y,r+5,col,3,f)
 glow(x,y,100,col)
 c.save();c.translate(x,y+3*Math.sin(t*2.86));c.scale(1.38,1.38);c.shadowColor=col;c.shadowBlur=18+6*Math.sin(t*5)
 if(f<=.25)c.globalAlpha=.7+.3*Math.sin(t*33)
 line([[0,-22],[16,0],[0,22],[-16,0]],white,1.5,q.flash?white:col)
 c.shadowBlur=0
 line([[0,-21],[0,0],[-15,0]],white,1,white)
 line([[0,21],[0,0],[15,0]],'#16264080',1,'#16264080')
 if(f<=.75)line([[-9,-9],[2,-4],[-3,3],[8,11]],'#112436')
 if(f<=.5)line([[-3,3],[-7,4],[-6,12]],'#112436')
 c.restore()
}
