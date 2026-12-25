import {advice,demonstrate,previewCue} from './demo.js'
import {heroes} from '../shared/config.js'
export const el=s=>document.querySelector(s),modal=el('dialog')
const initial={Up:'KeyW',Left:'KeyA',Down:'KeyS',Right:'KeyD',Attack:'Mouse0','Ability 1':'ShiftLeft','Alternate 1':'Mouse2','Ability 2':'Space','Alternate 2':'KeyE',Guide:'Tab',Settings:'KeyP',Restart:'KeyR','Dummy fire':'KeyT',Debug:'F3',Mute:'KeyM'}
export const prefs={keys:{...initial},mute:false,shake:true,master:85,sfx:85,ui:65,scale:100,numbers:true}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('corewake-v1')))}catch{}
export function save(){try{localStorage.setItem('corewake-v1',JSON.stringify(prefs))}catch{}}
export const roles=[
 ['Siege specialist','Break the core with hammer swings. Face incoming fire to survive the approach.','Hold for up to 0.65s to deal 40 damage or 85 to a core.','Block 85% of frontal damage for 1.6s. Attacking ends the shield.'],
 ['Blade runner','Close the gap with a dash and punish predictable attacks.','Slash through enemies for 32 damage. Solid cover stops the dash.','Reflect a frontal shot or stun a melee attacker within 0.32s. A successful parry refreshes your dash.'],
 ['Fortifier','Divide the arena with cover and push enemies away from your core.','Raise a 110 HP barrier for 5s. Both sides can use it as cover.','Knock nearby enemies back, deal 20 damage and briefly slow them.'],
 ['Infiltrator','Slip past cover and attack from a new angle.','Blink 185 units through one thin wall. Keep the landing zone clear.','Leave a moving decoy and smoke behind. Move 25% faster for 1.2s.'],
 ['Saboteur','Mine narrow routes and lob explosives over walls.','Place up to three mines. Each deals 24 damage and slows its target by 60%.','Lob a bomb that lands after 0.75s. It deals 42 damage and breaks hardlight walls.'],
 ['Sharpshooter','Pick off distant targets and use recoil to keep your distance.','Fire five pellets in a fan. Each deals 10 damage at close range.','Jump backward 155 units, away from your aim.'],
 ['Gravity pilot','Pull enemies into one spot and overwhelm them with sustained fire.','Create a field that drags nearby enemies inward for 2.1s.','Move 32% faster and fire more rapidly for 3s.']
]
let capture=''
export const pretty=k=>({Mouse0:'Left click',Mouse1:'Middle click',Mouse2:'Right click',ShiftLeft:'Left Shift',ShiftRight:'Right Shift'}[k]||k.replace(/^(Key|Digit)/,''))
export function panel(title,html){
 el('#close').onclick=()=>modal.close();modal.className=title==='Settings'?'preferences':'';capture='';el('dialog h2').textContent=title;el('article').innerHTML=html
 if(!modal.open)modal.showModal()
 el('#close').focus()
}
export function guide(id,j=0){
 const h=heroes[id],r=roles[id],key=prefs.keys
 const names=['Primary attack',h.a,h.b]
 const binds=j?[key['Ability '+j],key['Alternate '+j]]:[key.Attack]
 const effect=j?r[j+1]:h.dmg+' damage per hit against pilots and '+h.core+' against the core.'
 const timing=j?[0,h.cd,h.cd2][j]+'s cooldown':h.rate+'s between attacks'
 panel(h.name+' / '+r[0],'<div class="manual"><div class="tabs">'+names.map((n,k)=>'<button aria-pressed="'+(k===j)+'">'+n+'</button>').join('')+
  '</div><canvas id="demo" width="600" height="184"></canvas><div class="row"><strong class="keys">'+(j===0||id===0&&j===1?'Hold ':'Press ')+binds.map(k=>'<kbd>'+pretty(k)+'</kbd>').join(' or ')+'</strong><small>'+timing+'</small></div>'+
  '<p><b>'+advice[id][j]+'</b></p><p>'+effect+'</p><button id="hear">▷　Preview sound</button></div>')
 document.querySelectorAll('.tabs button').forEach((b,k)=>b.onclick=()=>guide(id,k))
 el('#hear').onclick=()=>previewCue(id,j)
 demonstrate(id,j)
}
export function settings(){
 const ranges=[['master','Master'],['sfx','Game SFX'],['ui','UI audio'],['scale','HUD scale']]
 panel('Settings',ranges.map(([id,title])=>'<label class="row">'+title+'<input type="range" min="'+(id==='scale'?70:0)+'" max="'+(id==='scale'?140:100)+'" data-range="'+id+'" value="'+prefs[id]+'"><output></output></label>').join('')+
 '<nav><button role="switch" aria-checked="'+!prefs.mute+'" id="sound">Audio</button><button role="switch" aria-checked="'+prefs.shake+'" id="shake">Shake</button><button role="switch" aria-checked="'+prefs.numbers+'" id="numbers">Damage text</button><button id="defaults">Reset keys</button></nav><p>Choose an action and press a new key or mouse button. Esc cancels.</p>'+Object.entries(prefs.keys).map(([k,v])=>'<div class="row">'+k+'<button data-bind="'+k+'">'+pretty(v)+'</button></div>').join(''))
 for(const r of document.querySelectorAll('[data-range]')){
  const display=()=>{r.style.setProperty('--v',100*(r.value-r.min)/(r.max-r.min)+'%');r.nextElementSibling.textContent=r.value+'%'}
  display();r.oninput=()=>{prefs[r.dataset.range]=Number(r.value);display();save()}
 }
 el('#sound').onclick=()=>{prefs.mute=!prefs.mute;save();settings()}
 el('#numbers').onclick=()=>{prefs.numbers=!prefs.numbers;save();settings()}
 el('#shake').onclick=()=>{prefs.shake=!prefs.shake;save();settings()}
 el('#defaults').onclick=()=>{prefs.keys={...initial};save();settings()}
 for(const b of document.querySelectorAll('[data-bind]'))b.onclick=()=>{capture=b.dataset.bind;b.textContent='Press a key…'}
}
export function binding(e,code){
 if(!capture||!modal.open)return false
 e.preventDefault()
 const old=Object.keys(prefs.keys).find(k=>prefs.keys[k]===code)
 if(code!=='Escape'){
  if(old)prefs.keys[old]=prefs.keys[capture]
  prefs.keys[capture]=code;save()
 }
 const y=modal.scrollTop;settings();modal.scrollTop=y
 return true
}
modal.addEventListener('close',()=>{capture=''})
el('#close').onclick=()=>modal.close()
el('#settings').onclick=settings

