import {create,step} from '../shared/simulation.js'
import {Hz} from '../shared/config.js'
import {sound,unlock} from './audio.js'
export const advice=[
 ['Swing at a nearby target.','Stand beside a crystal and charge the slam.','Aim toward incoming fire while you advance.'],
 ['Stay close and aim the blade at your rival.','Line up your rival and dash through them.','Face the shooter just before the shot lands.'],
 ['Fire down a clear lane.','Aim across a narrow lane to block shots.','Wait until the enemy gets close, then push them away.'],
 ['Keep moving while you fire.','Aim through a thin wall to flank your rival.','Move away as the decoy draws fire.'],
 ['Keep a clear line between you and the target.','Aim at a choke point before an enemy crosses it.','Aim beyond cover to hit a hiding enemy.'],
 ['Lead moving targets from long range.','Get close so more pellets hit the same target.','Aim at the enemy to jump away from them.'],
 ['Hold your aim on the target for repeated hits.','Aim beside a rival to pull them out of cover.','Activate before chasing a low-health rival.']
]
export function demonstrate(id,j){
 const view=document.querySelector('#demo'),ctx=view.getContext('2d')
 const sprite=document.querySelectorAll('#roster img')[id]
 let g,frame,start=performance.now()
 function init(){
  g=create(id,false,0);frame=0
  g.p.x=680;g.d.x=j===2&&id===2?760:id===3&&j===1?935:id===6&&j===1?975:(!j&&id<2)||id===0&&j===1?765:875
  if(j===2&&[0,1].includes(id))g.armed=true
 }
 init()
 function draw(now){
  if(!view.isConnected||!view.closest('dialog').open)return
  const n=Math.floor((now-start)*Hz/1000)
  if(n>Hz*3){start=now;init();requestAnimationFrame(draw);return}
  while(frame<n){
   const castAt=id===1&&j===2?12:8
   step(g,{x:id===6&&j===1?850:g.d.x,y:450,one:j===1&&frame===castAt,two:j===2&&frame===castAt,
    held:true,fire:!j&&frame>=8&&frame<65||id===6&&j===2&&frame>12,dx:id===3&&j===2&&frame<55?-1:0,dy:0})
   if(id===4&&j===1&&frame>42&&g.d.x>835)g.d.x-=2
   frame++
  }
  const cyan='#59ddff',red='#ff765e',gold='#ffcb67'
  ctx.fillStyle='#071320';ctx.fillRect(0,0,600,184)
  function dot(x,y,r,col,width=0){
   ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=ctx.strokeStyle=col
   if(width){ctx.lineWidth=width;ctx.stroke()}else ctx.fill()
  }
  for(let x=0;x<600;x+=20)for(let y=12;y<184;y+=20)dot(x,y,1,'#344356')
  ctx.save();ctx.translate(300,92);ctx.scale(.7,.7);ctx.translate(-790,-450)
  for(const o of g.objects){
   if(o.box){ctx.fillStyle=cyan;ctx.fillRect(o.x-8,375,16,150)}
   else if(o.type==='clone')ctx.drawImage(sprite,o.x-27,o.y-27,54,54)
   else if(o.type==='bomb'){dot(o.x,o.y,85,gold,2);dot(o.x-195*o.life/.75,450-65*Math.sin(o.life/.75*Math.PI),8,gold)}
   else if(o.type==='mine')dot(o.x,o.y,10,gold)
   else {dot(o.x,o.y,92,'#6cabff38');dot(o.x,o.y,92,cyan,2)}
  }
  for(const e of g.events){
   if(e.type==='trail')dot(e.x,e.y,12,'#78deff44')
   if(['pulse','slam','slash','parry'].includes(e.type))dot(e.x,e.y,e.r||40,gold,3)
   if(e.type==='dash'){ctx.fillStyle='#7edfff77';ctx.fillRect(e.a>2?e.x-e.r:e.x,e.y-4,e.r,8)}
  }
  if(frame%13===0||g.events.length>24)g.events=[]
  for(const s of g.shots)dot(s.x,s.y,6,s.owner.team?red:cyan)
  const {p,d}=g
  if(p.guard||p.charge||p.boost)dot(p.x,p.y,p.charge?40+p.charge*80:37,gold,4)
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.PI/2);ctx.drawImage(sprite,-34,-34,68,68);ctx.restore()
  if(d.hp){dot(d.x,d.y,19,d.flash?'white':red);dot(d.x,d.y,10,'#462238')
   ctx.fillStyle=red;ctx.fillRect(d.x-26,d.y-33,52*d.hp/d.h.hp,4)}
  ctx.restore()
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
export function previewCue(id,j){
 unlock();sound({type:j?'cast':'fire',cue:id*2+j-1,x:800})
}

