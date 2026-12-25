import {maps,colors,terrain} from '../shared/config.js'
import {c,line,ring,glow,label,tau,white} from './art.js'
const cache=[]
function paint(map,id){
 const surface=document.createElement('canvas');surface.width=1600;surface.height=900
 const b=surface.getContext('2d')
 let seed=729
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 b.fillStyle=map.floor;b.fillRect(0,0,1600,900)
 for(let y=-50;y<900;y+=100)for(let x=0;x<1600;x+=100){
  b.fillStyle=rand()<.5?'#00000019':'#ffffff05';b.fillRect(x,y,99,99)
  b.strokeStyle='#8797aa13';b.strokeRect(x+3,y+3,94,94)
  b.fillStyle='#00000050';b.fillRect(x+6,y+6,4,4)
 }
 for(let j=0;j<13000;j++){
  b.fillStyle=rand()<.6?'#00000024':'#ffffff0d'
  b.fillRect(rand()*1600,rand()*900,rand()*4,rand()*2)
 }
 for(const x of [240,800,1360]){
  const col=x===800?map.color:colors[+(x>800)]
  b.save();b.translate(x,450)
  for(let j=0;j<96;j++){
   b.rotate(tau/96);b.fillStyle=col+'39';b.fillRect(152,0,j%4?5:16,2)
  }
  for(const r of [107,140,150]){
   b.beginPath();b.arc(0,0,r,0,tau);b.strokeStyle=col+'42';b.lineWidth=r===140?5:1;b.stroke()
  }
  b.restore()
 }
 for(const y of [112,788]){
  b.fillStyle='#00000065';b.fillRect(0,y-16,1600,32)
  for(let j=0;j<280;j++){
   b.fillStyle=map.color+(rand()<.5?'4a':'24');b.fillRect(j*6,y-9,4,18)
  }
 }
 for(let j=0;j<340;j++){
  const x=rand()*1600,y=rand()<.5?rand()*95:900-rand()*95
  b.save();b.translate(x,y);b.rotate(rand()*tau)
  b.fillStyle=['#120f15','#082425','#151632'][id]
  b.shadowColor=map.color;b.shadowBlur=rand()*11
  if(id===1){
   b.fillStyle=rand()<.5?'#22584b':'#153b38';b.beginPath();b.ellipse(0,0,12,35,0,0,tau);b.fill()
  }else{
   b.beginPath();b.moveTo(-21,-14);b.lineTo(0,-45);b.lineTo(26,9);b.lineTo(-9,23);b.fill()
  }
  b.restore()
 }
 return surface
}
function garden(x,y,n){
 c.save();c.translate(x,y);c.rotate(n)
 for(let j=0;j<7;j++){
  c.rotate(2.4)
  const d=12+9*Math.cos(j*3+n)
  line([[0,0],[4,-d*.6],[0,-d],[-5,-d*.6]],'#102e2a',1,['#30885b','#285941','#459163'][j%3])
  line([[0,0],[0,-d*.88]],'#89e4a660',1.3)
 }
 if(n%3===0){
  for(let j=0;j<5;j++){c.rotate(tau/5);line([[0,0],[3,-5],[0,-9],[-3,-5]],'#fd99ae',1,'#e86691')}
  ring(0,0,2,'#ffe7aa',3)
 }
 c.restore()
}
function spire(x,y,n){
 c.save();c.translate(x,y)
 for(let j=-1;j<=1;j++){
  c.save();c.rotate(j*.67+Math.sin(n)*.25)
  const h=j===0?32:18
  line([[-7,1],[-8,-h*.6],[0,-h],[8,-h*.65],[6,1]],'#c5abff',1,'#654ca6')
  line([[0,-h],[0,-3],[8,-h*.65]],'#ded5ff',1,'#9081f4')
  c.restore()
 }
 c.restore()
}
function barricade(b,col,id){
 const [x,y,w,h,a=0]=b
 c.save();c.translate(x+w/2,y+h/2);c.rotate(a)
 const u=-w/2,v=-h/2
 const panel=(dx,dy,p,fill)=>{
  c.fillStyle=fill;c.beginPath();c.roundRect(u+dx+p,v+dy+p,w-2*p,h-2*p,Math.max(1,Math.min(9,w/4,h/4)-p/2));c.fill()
 }
 panel(10,16,0,'#02040a92');panel(0,8,0,'#070b11');panel(0,4,0,col+'65')
 panel(0,0,0,col);panel(0,2,2,'#111b27');panel(0,1,5,['#504349','#28505a','#444563'][id])
 if(h>w)c.rotate(Math.PI/2)
 const l=Math.max(w,h),s=Math.min(w,h)
 for(let i=-l/2+13;i<l/2-7;i+=22){
  c.fillStyle='#09142099';c.fillRect(i,-s/2+7,3,s-14)
 }
 c.fillStyle=col;c.fillRect(-l*.24,-s/2+2,l*.48,3)
 if(s>38){
  c.fillStyle='#111922';c.fillRect(-l*.36,-8,l*.72,16)
  for(let i=-l*.3;i<l*.3;i+=10)line([[i,5],[i+5,-5]],col,4)
 }
 for(const j of [-1,1]){
  c.fillStyle='#a4bdc6';c.fillRect(j*(l/2-8)-1.5,-2,3,4)
 }
 if(id===1){
  for(let j=0;j<l/28;j++)garden(-l/2+j*28+6,-s/2+5,j+Math.round(x))
  garden(l/2-6,s/2-4,3)
 }
 if(id===2){spire(-l/2+15,5,x);if(l>100)spire(l/2-15,5,y)}
 c.restore()
}
export function world(g,t){
 const m=maps[g.map],col=m.color
 c.drawImage(cache[g.map]??=paint(m,g.map),-2,-2,1604,904)
 for(let i=0;i<74;i++){
  const x=(i*137.7+Math.sin(i+t)*12)%1600,y=900-((i*83+t*(12+i%24))%900)
  c.fillStyle=col+'65';c.fillRect(x,y,2,i%5+1)
 }
 if(g.map===1){
  for(const [x,y] of m.sites){
   for(let j=0;j<3;j++)ring(x,y,44+(j+t%1)*11,'#87ffd523',1,.72,t+j*4)
   for(let j=0;j<3;j++)garden(x-49+j*12,y+Math.sin(j)*28,j*5)
  }
 }
 if(g.map===2){
  for(const [x,y] of m.sites){
   glow(x,y,130,'#9955fe')
   for(let j=0;j<26;j++){
    const a=j*2.4+t,r=42+(j*13+t*19)%60
    c.fillStyle='#cdc3ff80';c.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r,2,2)
   }
  }
 }
 for(const [x,y] of m.sites){
  c.save();c.translate(x,y);glow(0,0,88,col)
  ring(0,0,terrain.radius+4,'#080e19',10)
  ring(0,0,terrain.radius+4,col,3,1-g.cd/terrain.cooldown)
  if(g.cd)label(Math.ceil(g.cd),0,8,24)
  else if(m.kind==='jet'){
   c.rotate(Math.atan2(450-y,800-x))
   for(let j=-1;j<=1;j++){
    const u=j*14+4*Math.sin(t*5)
    line([[u-7,-14],[u+3,0],[u-7,14]],col,5)
   }
  }else if(m.kind==='heal'){
   line([[-15,0],[15,0]],col,9);line([[0,-15],[0,15]],col,9)
   ring(0,0,23+10*(t%1),col+'77')
  }else for(let j=0;j<6;j++)ring(0,0,10+4*j,col,3,.62,t*3+j)
  c.restore()
 }
 for(const x of [240,1360])glow(x,450,260,colors[+(x>800)])
 g.blocks.forEach((b,j)=>barricade(b,b[4]!==undefined?colors[0]:j<6?colors[j%2]:m.edge,g.map))
}
export function hull(id,x,y,r,a,col,t){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/25,r/25)
 const shade=['#ffb455','#fe577b','#52abff','#caa1ff','#82d98b','#ffe987','#ef87cd'][id]
 for(const sign of [-1,1]){
  c.save();c.scale(1,sign)
  const plate=pts=>line(pts,'#070e1b',2,shade)
  line([[-10,8],[-30-5*Math.sin(t*16),12],[-10,16]],col,1,col+'8a')
  if(id===0)plate([[-20,14],[12,14],[21,21],[13,27],[-20,25]])
  if(id===1)plate([[25,5],[-29,32],[-16,12]])
  if(id===2)plate([[17,12],[6,26],[-16,25],[-23,15],[-12,10]])
  if(id===3)plate([[18,6],[-8,18],[-36,12],[-10,27]])
  if(id===4)plate([[5,16],[0,30],[-12,22],[-9,13]])
  if(id===5)plate([[12,6],[0,12],[-33,29],[-18,6]])
  if(id===6)ring(0,0,27,shade,5,.36,t*3)
  if(id===0||id===5||id===2){
   c.fillStyle='#08121e';c.fillRect(8,6,id===5?35:22,8)
   c.fillStyle=col;c.fillRect(9,8,id===5?32:19,3)
  }
  c.restore()
 }
 c.restore()
}
