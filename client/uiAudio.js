import {prefs} from './settings.js'
import {unlock} from './audio.js'
const notes={hover:[1850,1200,.045,.018],click:[750,160,.075,.055],lock:[1460,560,.12,.07],launch:[190,39,.35,.22],ready:[1620,2140,.14,.032],error:[129,48,.14,.13]}
export function beep(kind){
 if(prefs.mute||!prefs.master||!prefs.ui)return
 const context=unlock()
 if(context.state!=='running')return
 const [from,to,duration,volume]=notes[kind]
 const o=context.createOscillator(),gain=context.createGain(),t=context.currentTime
 o.type=kind==='ready'?'sine':'triangle'
 o.frequency.value=from;o.frequency.exponentialRampToValueAtTime(to,t+duration)
 gain.gain.value=volume*prefs.master*prefs.ui/10000
 gain.gain.exponentialRampToValueAtTime(.00001,t+duration)
 o.connect(gain).connect(context.destination);o.start();o.stop(t+duration)
}
document.addEventListener('pointerover',e=>{
 const b=e.target.closest('button:enabled')
 if(b&&!b.contains(e.relatedTarget)&&navigator.userActivation.hasBeenActive)beep('hover')
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button:enabled')
 if(b)beep(b.matches('#launch,#fight,#practice,#again,#ready')?'launch':b.matches('#roster button,#dots button,#back,#next,.choices button')?'lock':'click')
},true)
