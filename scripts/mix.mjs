import {read} from './prepare.mjs'
import {writeFileSync} from 'node:fs'
import {spawnSync,execFileSync} from 'node:child_process'
const folder='trailer-frames/',scenes=JSON.parse(read(folder+'timeline.json'))
const sr=48000,N=58*sr,pi=Math.PI,tau=pi*2,sin=Math.sin,exp=Math.exp
const left=new Float32Array(N),right=new Float32Array(N),fx=new Float32Array(N*2)
let seed=189111
const noise=()=>2*((seed=seed*16807%2147483647)/2147483647)-1
const freq=n=>440*2**((n-69)/12)
function layer(start,duration,pan,synth,isFx=false){
 const k=Math.round(start*sr),stop=Math.min(N-k,Math.floor(duration*sr))
 const l=Math.sqrt(1-pan),r=Math.sqrt(1+pan)
 for(let i=0;i<stop;i++){
  const j=k+i,t=i/sr,v=synth(t,i/duration/sr)*Math.min(i/55,1,(stop-i)/120)
  if(j<0)continue
  if(isFx){fx[j*2]+=v*l;fx[j*2+1]+=v*r}
  else{left[j]+=v*l;right[j]+=v*r}
 }
}
function drum(at,vol=1){
 layer(at,.47,0,t=>vol*(.76*sin(tau*(47*t+2.65*(1-exp(-48*t))))*exp(-9*t)+.16*noise()*exp(-240*t)))
}
function snare(at,vol){
 let prev=0
 layer(at,.32,.035,t=>{
  const x=noise(),n=x-prev*.52;prev=x
  return vol*(.27*n*exp(-14*t)+.36*sin(tau*(177*t+.72*(1-exp(-90*t))))*exp(-19*t))
 })
}
function hat(at,open,pan,vol){
 let prev=0
 layer(at,open?.24:.09,pan,t=>{const x=noise(),n=x-prev;prev=x;return vol*n*exp((open?-16:-63)*t)})
}
function sweep(at,len,volume){
 let sm=0
 layer(at-len,len,-.18,(t,x)=>{
  sm+=(noise()-sm)*(.02+x*x*.52)
  return x*x*volume*(sm+.26*sin(tau*len*(80*x+260*x*x*x)))
 })
}
function boom(at,scale){
 layer(at,1.6,0,t=>scale*(.61*sin(tau*(34*t+1.71*(1-exp(-35*t))))*exp(-3.6*t)+noise()*.16*exp(-7*t)))
}
function note(at,n,dur,v,pan,style){
 const hz=freq(n),saw=p=>2*(p-Math.floor(p+.5))
 let sm=0
 layer(at,dur,pan,(t,x)=>{
  const a=t*hz,ph=tau*a
  if(style===0)return v*Math.tanh(1.5*sin(ph)+.54*saw(a*2)+.26*sin(ph*3))*Math.min(1,12*(1-x))*exp(-.83*x)
  if(style===1)return v*(.6*sin(ph+.62*sin(2*ph)*exp(-14*t))+.28*saw(a*1.005)+.3*sin(ph*.995))*exp(-3*x)
  sm+=((saw(a*.992)+saw(a*1.008)+saw(a))/3-sm)*.088
  return v*sm*Math.min(1,t*6,(1-x)*6)
 })
}
// 120 BPM, half-second cuts. Original bass, suspended synth chords and octave replies.
const roots=[38,34,41,36,38,34,36,33]
for(let bar=0;bar<29;bar++){
 const start=bar*2,root=roots[bar%8]
 const minor=[38,33].includes(root),third=minor?3:4
 if(start>=56)break
 for(const [i,n] of [12,19,24+third,38].entries())note(start,root+n,2,.106,i%2?.6:-.6,2)
 for(let i=0;i<16;i++){
  const t=start+i*.125,hot=t>=39&&t<51,thin=t>=4&&t<6||t>=37&&t<39||t>=51&&t<54
  if(t>=54)continue
  if(thin){
   if(i%8===0){drum(t,.76);note(t,root,.66,.24,0,0)}
   if(t>=51&&i%4===0)layer(t,.3,0,s=>.15*sin(tau*freq(root+24)*s)*exp(-15*s))
   continue
  }
  if(i%4===0||hot&&[3,10,15].includes(i)||i===14&&bar%2===1)drum(t,i%4===0?1:.58)
  if(i===4||i===12)snare(t,1)
  if(i%2===0||hot)hat(t,i%4===2,i%4===2?-.33:.28,i%2?.035:.083)
  if([0,2,3,6,7,8,10,12,14].includes(i)||hot&&i===11)
   note(t,root+([3,7,14].includes(i)?12:i===10?7:0),[0,8].includes(i)?.219:.107,.26,0,0)
  const motif=[0,7,12,14,12,7,third,7]
  if((i%2===0&&t>=8)||hot){
   const n=motif[(Math.floor(i/2)+bar%2*3)%8]
   note(t,root+24+n+(i%2?12:0),.235,i%2?.053:.136,i%4===0?-.35:.35,1)
   note(t+.375,root+24+n,.2,.037,i%4===0?.55:-.55,1)
  }
 }
}
for(const t of [4,6,13,17,25,31,37,39,42.5,46,49,54]){
 sweep(t,t===39?1.9:.57,.45);boom(t,t===39||t===54?1.45:.72)
}
for(let j=0;j<12;j++)snare(38.25+j*.0625,.1+.04*j)
for(const t of [37,37.5,38,38.5])layer(t,.115,0,s=>.135*sin(tau*590*s)*exp(-22*s))
sweep(51.72,1.6,.5)
for(const n of [38,50,57,65,76])note(54,n,3.7,.15,0,2)
layer(54,3.5,0,t=>.35*sin(tau*73.416*t)*exp(-1.5*t))
// Reuse the live game's sound-event dispatcher and oscillator envelopes offline.
let eventTime=0,pan=0
function tone(a,b,d,gain,type='sine',delay=0){
 let phase=0
 layer(eventTime+delay,d,pan,(t,x)=>{
  phase+=a*Math.pow(b/a,x)/sr
  const f=phase%1
  const sample=type==='triangle'?1-4*Math.abs(f-.5):type==='sawtooth'?2*f-1:type==='square'?(f<.5?1:-1):sin(tau*f)
  return sample*gain*(.0001/gain)**x
 },true)
}
const audio=read('client/audio.js')
const dispatch=new Function('tone','random',audio.slice(audio.indexOf('const cues'),audio.indexOf('export function verdict'))+';return e=>{'+audio.slice(audio.indexOf('switch(e.type)'),audio.indexOf('const cues')).replaceAll('Math.random()', '((random()+1)/2)'))(tone,noise)
for(const scene of scenes)for(const e of scene.events){
 if(e.type==='trail')continue
 eventTime=scene.start+e.frame/60;pan=(e.x/800-1)*.63
 dispatch(e)
 if(e.type==='parry')tone(2900,2800,.78,.15)
 if(e.type==='dash'||[2,6,11,12].includes(e.cue))sweep(eventTime+.1,.21,.25)
 if(e.type==='break'||e.type==='slam')boom(eventTime,e.r===170?1.5:.62)
 if(e.type==='break'&&e.r===170){
  for(let i=0;i<26;i++)tone(2300+noise()*1700,1200+noise()*960,.61,.042,'sine',.008*i)
 }
}
const pcm=new Float32Array(2*N)
for(let i=0;i<N;i++){
 const t=i/sr,echo=i-18000,tail=Math.min(1,(58-t)*1.4)
 const duck=.72+.28*Math.min(1,(t%.5)*7)
 const a=left[i]+(echo>0?right[echo]*.12:0),b=right[i]+(echo>0?left[echo]*.12:0)
 pcm[i*2]=Math.tanh(duck*a+fx[i*2]*1.46)*tail
 pcm[i*2+1]=Math.tanh(duck*b+fx[i*2+1]*1.46)*tail
}
writeFileSync(folder+'stereo.f32',Buffer.from(pcm.buffer))
const input=['-hide_banner','-y','-f','f32le','-ar','48000','-ac','2','-i',folder+'stereo.f32']
const target='loudnorm=I=-14:TP=-1.7:LRA=9'
const scan=spawnSync('ffmpeg',[...input,'-af',target+':print_format=json','-f','null','-'],{stdio:['ignore','ignore','pipe']})


const log=scan.stderr.toString()
const m=JSON.parse(log.slice(log.lastIndexOf('{'),log.lastIndexOf('}')+1))
const params=target+':measured_I='+m.input_i+':measured_LRA='+m.input_lra+':measured_TP='+m.input_tp+':measured_thresh='+m.input_thresh+':offset='+m.target_offset+':linear=true'
execFileSync('ffmpeg',[...input,'-loglevel','error','-af',params,'-ar','48000','-c:a','pcm_s24le',folder+'sound.wav'],{stdio:'inherit'})

