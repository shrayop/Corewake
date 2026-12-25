import {prefs} from './settings.js'
let ctx,muted=false
export function unlock(){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();return ctx}
export function mute(){return muted=!muted}
export function sound(e){
 if(!ctx||!prefs.master||!prefs.sfx||prefs.mute||e.type==='trail')return
 const tone=(f,end,d,v,w='sine',delay=0)=>{
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  pan.pan.value=Math.max(-1,Math.min(1,e.x/800-1))
  o.type=w;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d)
  gain.gain.value=v*prefs.master*prefs.sfx/10000;gain.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(gain).connect(pan).connect(ctx.destination);o.start();o.stop(t+d)
 }
 switch(e.type){
  case 'break':for(let n=0;n<8;n++)tone(850+Math.random()*2700,400+n*190,.45,.045)
  case 'slam':tone(145,28,.42,.36,'triangle');break
  case 'parry':case 'clink':tone(1650,1450,.28,.09);tone(2630,2400,.19,.04);break
  case 'tick':tone(590,570,.15,.11);break
  case 'go':tone(1050,1380,.32,.15);tone(170,55,.3,.2);break
  case 'cast':{
   const [start,end,d,w,second,delay]=cues[e.cue]
   tone(start,end,d,.085,w)
   tone(second,second*.62,.19,.12,'triangle',delay)
   break
  }
  case 'dash':case 'slash':tone(600,45,.17,.065,'sawtooth');break
  default:tone(220,45,.11,.13,'triangle')
 }
}


const cues=[
 [55,290,.66,'triangle',100,.13],[340,800,.36,'sine',1050,.07],
 [1480,75,.19,'sawtooth',220,.045],[2200,1600,.31,'sine',3000,.015],
 [110,610,.16,'square',170,.15],[480,38,.4,'triangle',96,.06],
 [2200,120,.14,'sine',1620,.11],[890,160,.52,'triangle',790,.19],
 [760,520,.08,'square',1130,.55],[200,940,.43,'sine',180,.05],
 [490,82,.1,'sawtooth',190,.035],[140,46,.29,'sawtooth',490,.08],
 [360,39,.85,'sine',84,.21],[95,870,.46,'sawtooth',1350,.18]
]
export function verdict(won,draw){
 if(!ctx||!prefs.master||!prefs.sfx||prefs.mute)return
 const t=ctx.currentTime
 function sweep(start,end,delay,duration,gain,type){
  const source=ctx.createOscillator(),amp=ctx.createGain(),at=t+delay
  source.type=type;source.frequency.setValueAtTime(start,at)
  source.frequency.exponentialRampToValueAtTime(end,at+duration*.72)
  amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(gain*prefs.master*prefs.sfx/10000,at+.014)
  amp.gain.exponentialRampToValueAtTime(.0001,at+duration)
  source.connect(amp).connect(ctx.destination);source.start(at);source.stop(at+duration)
 }
 sweep(152,38,0,.74,.23,'sine')
 if(draw)return
 if(won){
  sweep(230,1450,.05,.46,.075,'triangle')
  for(const pitch of [650,978,1301,1952])sweep(pitch*.985,pitch,.29,1.45,.052,'sine')
 }else{
  sweep(320,68,.09,1.26,.13,'triangle')
  sweep(196,55,.17,1.45,.11,'sine')
 }
}
