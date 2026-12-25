import {el,prefs,guide,panel,pretty} from './settings.js'
import {glyph,keycap,vector} from './abilityIcons.js'
import {heroes,maps,diamondHP} from '../shared/config.js'
const briefs=[
 ['Crush the core at close range.','Charge a heavy area strike','Block frontal damage'],
 ['Close the gap and punish a missed shot.','Strike through opponents','Reflect a shot or stun a pilot'],
 ['Cut off lanes and hold the front line.','Build temporary cover','Push nearby pilots away'],
 ['Slip behind cover and flank the core.','Blink through thin cover','Escape in smoke with a decoy'],
 ['Lock down lanes with mines and bombs.','Plant a slowing mine','Lob a bomb over walls'],
 ['Pick off exposed targets from range.','Fire a five-shot spread','Jump away from your aim'],
 ['Group your rivals and open fire.','Pull rivals toward a point','Boost speed and fire rate']
]
export function pilotSheet(id){
 const h=heroes[id],text=briefs[id]
 el('#summary').innerHTML='<p>'+text[0]+'</p><div class="chips mono">'+[h.hp+' HP',h.v?'RANGED':'MELEE',h.reach+' RANGE'].map(v=>'<span>'+v+'</span>').join('')+'</div>'
 el('#guide').innerHTML=[1,2].map(j=>'<button>'+glyph(id,j)+'<b>'+(j===1?h.a:h.b)+' <kbd>'+keycap(j)+'</kbd></b><time>'+(j===1?h.cd:h.cd2).toFixed(1)+'s</time><small>'+text[j]+'</small></button>').join('')
 Array.from(el('#guide').children).forEach((b,j)=>b.onclick=()=>guide(id,j+1))
}
export function initTabs(){
 const paths=['M2 4h7l3 2 3-2h7v15h-7l-3 2-3-2H2zM12 6v15','M11 5v14M4 12h14','M3 6h18M3 12h18M3 18h18M9 4v4m7 2v4M7 16v4']
 ;['learn','invite','settings'].forEach((v,j)=>el('#'+v).insertAdjacentHTML('afterbegin',vector(paths[j])))
 el('#learn').onclick=()=>{
  const k=prefs.keys
  panel('Combat briefing','<section><b>One life. One core per team.</b><p>Eliminate every opponent or shatter their '+diamondHP+' HP core. Each diamond on the match strip represents one third of a core. Damage to cores rises at 60 seconds and doubles at 75.</p></section>'+
  '<section><b>Flight controls</b><p>Aim with the mouse. Your health sits above the three recharge bars.</p><div class="controls">'+
  [[['Up','Left','Down','Right'].map(v=>pretty(k[v])).join(' '),'Move'],[keycap(0),'Attack'],[keycap(1),'Ability 1'],[keycap(2),'Ability 2'],[pretty(k.Guide),'Pilot guide'],['Esc','Menu']].map(([v,n])=>'<span><kbd>'+v+'</kbd>'+n+'</span>').join('')+
  '</div></section>'+maps.map(m=>'<div class="row"><b>'+m.name+'</b><small>'+m.feature+'</small></div>').join(''))
 }
}
export function fadePilot(){
 const old=el('#scenery'),layer=document.createElement('canvas')
 layer.width=old.width;layer.height=old.height;layer.style.cssText='inset:0;width:100%;height:100%;pointer-events:none'
 layer.getContext('2d').drawImage(old,0,0);old.after(layer)
 layer.animate([{opacity:1},{opacity:0}],{duration:160}).onfinish=()=>layer.remove()
}
