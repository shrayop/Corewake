// The renderer installs this module only for ?trailerScene=...
const cameraPlan={
 counter:[812,450,2.25],split:[1240,450,2.12],dodge:[805,287,1.48],defend:[386,447,1.85],break:[1200,452,1.79],
 sieger:[798,451,2.28],razor:[811,226,1.72],bastion:[811,425,2.06],wisp:[533,237,1.68],
 trapper:[610,380,2.1],kestrel:[554,120,1.44],vortex:[811,449,2.1],
 vent:[430,291,1.51],pool:[524,247,1.66],rift:[800,450,1],
 squad:[800,450,1.24],combo:[800,450,1.31],last:[1184,431,1.38],finish:[1220,410,1.76]
}
const cards={
 counter:['RAZOR','PERFECT PARRY'],split:['SIEGER','SEISMIC SLAM'],
 defend:['CORE DEFENSE','GUARD YOUR CORE.'],break:['WIN CONDITION','SHATTER THEIRS TO WIN.'],
 vent:['FOUNDRY','RIDE THE VENTS.'],pool:['TIDEGARDEN','HEAL IN THE POOLS.'],rift:['RIFT STATION','WARP BEHIND ENEMY LINES.'],
 squad:['2V2 PREVIEW','TEAM DUELS'],combo:['2V2 PREVIEW','PULL. BLOCK. SLAM.']
}
const overlay=document.createElement('canvas')
overlay.width=1920;overlay.height=1080;overlay.style.cssText='position:absolute;inset:0;z-index:20;pointer-events:none'
document.body.append(overlay)
const brush=overlay.getContext('2d'),ice='#33e6ff',paper='#eef4fa',sun='#f5bf38',night='#070a10'
function filmText(str,x,y,size,col=paper,align='left',mono=false){
 brush.textAlign=align;brush.fillStyle=col;brush.font=mono?'600 '+size+'px Jet':'italic 700 '+size+'px Chakra'
 brush.fillText(str,x,y)
 return brush.measureText(str).width
}
function filmPoly(col,pts){
 brush.beginPath();for(const [x,y] of pts)brush.lineTo(x,y)
 brush.closePath();brush.fillStyle=col;brush.fill()
}
function plate(k,heading,title,pilot=false){
 const b=brush
 b.save();b.translate(80-860*Math.pow(Math.max(0,1-k/13),3),pilot?839:807)
 const h=pilot?66:54
 b.font='italic 700 '+h+'px Chakra'
 const w=Math.max(b.measureText(title).width+94,heading.length*16+100)
 filmPoly('#070b13ef',[[14,0],[w,0],[w,105],[w-25,130],[-14,130]])
 filmPoly(pilot?sun:ice,[[14,0],[23,0],[-5,130],[-14,130]])
 filmText(heading,46,38,23,pilot?sun:ice,'left',true)
 filmText(title,36,103,h)
 b.restore()
}
function brand(k,final){
 const b=brush,delta=Math.max(0,1-k/18)
 b.fillStyle='#060912e8';b.fillRect(0,0,1920,1080)
 b.save();b.translate(960,520);b.scale(1+delta*.65,1+delta*.65)
 for(let i=0;i<58;i++){
  const x=(i*977-k*5+5000)%2500-240,y=(i*631)%1050-520
  filmPoly(i%3?'#33e6ff19':'#f5bf3826',[[x,y],[x+110,y-13],[x+20,y]])
 }
 filmPoly(ice,[[-114,-256],[-65,-256],[0,-152],[65,-256],[114,-256],[0,-91]])
 filmPoly(paper,[[-40,-256],[40,-256],[0,-196]])
 filmText('COREWAKE',0,105,215,paper,'center')
 if(k>16)filmText(final?'ONE LIFE. ONE CORE. ZERO MERCY.':'TACTICAL ARENA DUELS',0,220,48,sun,'center')
 if(final&&k>26)filmText('1V1  /  LOCAL NETWORK     +     2V2  /  PREVIEW',0,319,23,ice,'center',true)
 b.restore()
 if(final&&k>224){b.fillStyle='rgba(0,0,0,'+Math.min(1,(k-224)/14)+')';b.fillRect(0,0,1920,1080)}
}
function shotFrame(k){
 const [start,tag,id]=shotData,t=start+k/60,b=brush
 window.filmNow=t*1000+100
 b.clearRect(0,0,1920,1080)
 if(id==null){
  showcase(1,0,t);game.time=t;render(game,{},1/60,1)
  if(tag==='brand'||tag==='title')brand(k,tag==='title')
  else if(tag==='room')plate(k,'PLAY WITH FRIENDS','CUSTOM MATCH • INVITE CODE')
 }else{
  const g=advance(k),pilots=[g.p,g.d,...g.extra||[]]
  render(g,{},1/60,1);updateHUD(g,1/60)
  const [cx,cy,z]=cameraPlan[tag]
  const accent=eventsLog.filter(e=>['slam','break','parry'].includes(e.type)).at(-1)
  const bump=accent?Math.max(0,1-(k-accent.frame)/21):0
  const big=tag==='squad'||tag==='combo'
  const zoom=z+(tag==='rift'?0:big?.00022*k:.00062*k)+bump*(big?.028:.085)+(tag==='finish'?Math.min(.52,k*.0027):0)
  const tx=clamp(800-cx*zoom,1600*(1-zoom),0),ty=clamp(450-cy*zoom,900*(1-zoom),0)
  canvas.style.transformOrigin='0 0'
  canvas.style.transform='translate('+tx*1.2+'px,'+ty*1.2+'px) scale('+zoom+')'
  if(start>=39){
   b.save();b.scale(1.2,1.2);b.translate(tx,ty);b.scale(zoom,zoom)
   for(const p of pilots)if(p.hp){
    b.strokeStyle=colors[p.team];b.lineWidth=2;b.shadowColor=b.strokeStyle;b.shadowBlur=6
    for(let j=0;j<3;j++){
     b.beginPath();const a=j*2*Math.PI/3+t*1.8
     b.arc(p.x,p.y,p.r+19,a,a+1.25);b.stroke()
    }
   }
   b.restore()
  }
  if(tag==='dodge')plate(k%70,'DUEL RULES',['NO SHOPS.','NO RESPAWNS.','ONE LIFE.'][Math.floor(k/70)])
  else if(start>=17&&start<31)plate(k,roles[id][0].toUpperCase(),heroes[id].name.toUpperCase(),true)
  else if(cards[tag])plate(k,...cards[tag])
  else if(tag==='last')plate(k,'2V2 PREVIEW',deathAt===null?'COVER YOUR ALLY.':'ONE LEFT. TWO RIVALS.')
  else if(tag==='finish'){
   if(crackAt===null)plate(k,'2V2 PREVIEW   /   1V2','LAST CHANCE.')
   else{
    b.fillStyle='rgba(2,6,12,'+Math.min(.65,(k-crackAt)/60)+')';b.fillRect(0,0,1920,1080)
    if(k-crackAt>22){
     filmText('2V2 PREVIEW',960,397,26,ice,'center',true)
     filmText('CORE SHATTERED',960,590,142,paper,'center')
     filmText('VICTORY',960,685,48,sun,'center')
    }
   }
  }
  if(bump>.7){b.fillStyle='rgba(224,248,255,'+(bump-.7)*.65+')';b.fillRect(0,0,1920,1080)}
 }
 if(k<10&&start!==0){
  const x=k*265-195
  filmPoly('#070a10',[[x-210,0],[x+230,0],[x-110,1080],[x-550,1080]])
  filmPoly(ice,[[x+236,0],[x+252,0],[x-88,1080],[x-104,1080]])
 }
 for(const anim of document.getAnimations()){
  anim.pause();anim.base??=k;anim.currentTime=(k-anim.base)*1000/60
 }
}
window.filmNow=0;performance.now=()=>window.filmNow
prefs.scale=150;prefs.mute=true
document.querySelector('#stage').style.overflow='hidden'
window.loadFilm=i=>{roomView.hidden=true;el('#stage').inert=false;canvas.style.transform='';loadCut(i)}
window.shotFrame=shotFrame
window.filmReady=true
