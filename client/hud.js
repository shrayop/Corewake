import {W,H,Hz,diamondHP} from '../shared/config.js'
import {combatGlyph,keycap,weapons} from './abilityIcons.js'
import {el,prefs} from './settings.js'
import {beep} from './uiAudio.js'
const ui=el('#combat')
let numbers=[],nextNumber=0
let cachedHp,cachedLag,cachedSec
let slots=[],sides=[],lastCount,lag=1,delay=0,strip,life,trail,healthText,callout,lastScale
const write=(node,value)=>{if(node.textContent!==value)node.textContent=value}
function animate(node,animation){
 node.animate(animation,{duration:170,easing:'cubic-bezier(.2,.9,.25,1)'})
}
function shell(top){
 const name=top?'crown':'keel',w=top?350:256,h=top?44:87
 const path=top?'M-4 -5H354L323 26H239L222 42H128L111 26H27Z':'M-4 92L23 65V19L40 2H216L233 19V65L260 92Z'
 const ribs=top?'M11 4h9l10 11h-9zM339 4h-9l-10 11h9z':'M7 85l14-14v10l-4 4zM249 85l-14-14v10l4 4z'
 return '<svg class="shell" aria-hidden="true" viewBox="0 0 '+w+' '+h+'"><defs><linearGradient id="'+name+'" x2="0" y2="1"><stop stop-color="#1d212a"/><stop offset="1" stop-color="#14171d"/></linearGradient></defs>'+
 '<path d="'+path+'" fill="url(#'+name+')" stroke="#07080b" stroke-width="2.5"/>'+
 '<path d="'+(top?'M2 0l24 24h86l17 16h92l17-16h86l24-24':'M25 64V20L41 4H215L231 20V64')+'" fill="none" stroke="rgba(255,255,255,.09)"/>'+
 '<path d="'+ribs+'" fill="#07080b"/></svg>'
}
let pips,watch,score
export function initHUD(g){
 slots=[]
 if(g.lobby)return
 const p=g.p,jewels='<i></i>'.repeat(g.online?g.gems.length/2:3)
 ui.innerHTML='<div id="strip">'+shell(true)+'<div class="side">'+(g.online?'': 'YOU')+jewels+'</div>'+
 '<div class="clock"><small>'+(g.bot||g.count!=null?'R1':'TRAIN')+'</small><time></time></div>'+
 '<div class="side">'+jewels+(g.online?'':g.extra?.length?'RIVALS':'RIVAL')+'</div></div>'+
 '<div id="callout"></div><div id="dock">'+shell(false)+
 '<div id="life"><div><i></i><b></b></div><output><strong></strong>/'+p.h.hp+'</output></div><div id="actions">'+
 [weapons[p.id],p.h.a,p.h.b].map((name,j)=>'<div class="slot" aria-label="'+name+'"><div class="symbol">'+combatGlyph(p.id,j)+'<time></time></div><kbd>'+keycap(j,true)+'</kbd><div class="reset"><b></b></div></div>').join('')+'</div></div>'
 if(g.online||g.series){
  el('#strip').classList.add('teamscore')
  el('#strip small').textContent='R'+g.round+'  ·  '+g.score.join(' – ')
  pips=[...ui.querySelectorAll('.side')].map((node,t)=>{
   const dots=document.createElement('span')
   node.insertAdjacentElement(t?'beforeend':'afterbegin',dots)
   return dots
  })
  ui.insertAdjacentHTML('beforeend','<div id="watching" hidden></div><div id="roundResult" hidden></div>')
  watch=el('#watching');score=el('#roundResult')
 }
 numbers=Array.from({length:12},()=>{
  const tag=document.createElement('span');tag.className='damage';ui.append(tag);return tag
 })
 slots=[...ui.querySelectorAll('.slot')].map(n=>({n,key:n.querySelector('kbd'),bar:n.querySelector('.reset b'),time:n.querySelector('time'),remaining:0}))
 sides=[...ui.querySelectorAll('.side')].map(n=>[...n.querySelectorAll('i')])
 strip=el('#strip time');life=el('#life b');trail=el('#life i');healthText=el('#life strong');callout=el('#callout')
 cachedHp=cachedLag=cachedSec=null;lag=1;delay=0;lastCount=undefined;lastScale=null
}
export function damageTags(g){
 if(!prefs.numbers||!numbers.length)return
 for(const e of g.events){
  if(!e.damage)continue
  const tag=numbers[nextNumber++%numbers.length]
  write(tag,Math.round(e.damage))
  tag.style.left=100*e.x/W+'%';tag.style.top=100*e.y/H+'%'
  tag.style.color=e.team===g.p.team?'var(--rival)':'var(--white)'
  tag.animate([{opacity:1,transform:'translate(-50%,-180%) scale(1.2)'},{opacity:0,transform:'translate(-50%,-350%)'}],{duration:560})
 }
}
export function refreshCaps(){slots.forEach((s,j)=>write(s.key,keycap(j,true)))}
export function denied(j){
 const s=slots[j]
 if(!s)return
 animate(s.key,[{backgroundColor:'#e6f2ff',color:'#090e15',transform:'translateY(1px)'},{backgroundColor:'#33e6ff',color:'#090e15',offset:.38},{backgroundColor:'#232936',color:'#e6f2ff',transform:'none'}])
 if(!s.remaining)return
 beep('error')
 animate(s.n,[{transform:'translateX(-5px)',backgroundColor:'#eef4fa'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'none'}])
}
export function updateHUD(g,dt){
 if(g.lobby||!slots.length)return
 const p=g.p,h=p.h
 if(lastScale!==prefs.scale){lastScale=prefs.scale;ui.style.setProperty('--scale',prefs.scale/100)}
 const hp=Math.max(0,p.hp/h.hp)
 if(hp<lag&&cachedHp!==hp)delay=.21
 if(hp>=lag)lag=hp
 else if((delay-=dt)<=0)lag=Math.max(hp,lag-dt*1.25)
 if(cachedHp!==hp){
  cachedHp=hp;life.style.transform='scaleX('+hp+')'
  healthText.parentElement.parentElement.classList.toggle('critical',hp<.3)
  write(healthText,String(Math.ceil(p.hp)))
 }
 if(cachedLag!==lag){cachedLag=lag;trail.style.transform='scaleX('+lag+')'}
 const sec=Math.floor(g.time)
 if(cachedSec!==sec){cachedSec=sec;write(strip,String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'))}
 for(let team=0;team<2;team++){
  if(g.online){
   const pilots=[p,g.d,...g.extra].filter(q=>q.team===team)
   write(pips[team],pilots.map(q=>q.hp?'●':'○').join(''))
   g.gems.filter(q=>q.team===team).forEach((q,j)=>{
    const state=!q.hp?'empty':q.hp<q.max?'cracked':'full'
    if(sides[team][j].className!==state)sides[team][j].className=state
   })
   continue
  }
  const core=g.gems[team?p.team^1:p.team]
  for(let j=0;j<3;j++){
   const part=core.hp*3/diamondHP-j,node=sides[team][team?2-j:j]
   const state=part<=0?'empty':part<1?'cracked':'full'
   if(node.className!==state){
    if(node.className&&state==='empty')animate(node,[{background:'white',transform:'scale(1.6)'},{background:'transparent'}])
    node.className=state
   }
  }
 }
 if(g.online||g.series){
  const viewing=g.spectator||!p.hp
  el('#dock').hidden=viewing
  watch.hidden=!viewing||!!g.outcome
  write(watch,g.spectator?'SPECTATING':'ELIMINATED  •  SPECTATING')
  score.hidden=!g.outcome
  if(g.outcome){
   write(el('#strip small'),'R'+g.round+'  ·  '+g.score.join(' – '))
   write(score,'Round '+g.round+' — '+g.outcome+'   ·   '+g.score.join(' – ')+'   ·   First to '+g.target)
  }
 }
 const times=[p.fire,p.c1,p.c2],durations=[h.rate,h.cd,h.cd2]
 for(let j=0;j<3;j++){
  const s=slots[j],left=times[j]
  if(left===s.remaining)continue
  if(left>s.remaining){
   s.total=j?durations[j]:left
   s.n.classList.add('cool')
  }
  if((!left||left>s.remaining)&&s.remaining){
   if(!left)s.n.classList.remove('cool')
   animate(s.n,[{backgroundColor:'#eef4fa',transform:'scale(1)'},{transform:'scale(1.06)',backgroundColor:'#33e6ff',boxShadow:'inset 0 0 0 3px #33e6ff'},{transform:'scale(1)'}])
   if(!g.spectator&&p.hp)beep('ready')
  }
  s.remaining=left
  const frac=left/(s.total||1)
  s.bar.style.transform='scaleX('+(1-frac)+')'
  write(s.time,left?(Math.ceil(left*10)/10).toFixed(1)+'s':'')
  const active=j===0?left>s.total-.09:j===1?p.charge||p.dash||p.safe||left>s.total-.15||g.objects.some(o=>(g.online?o.source===p.uid:o.team===p.team)&&['wall','well'].includes(o.type)):p.guard||p.boost||left>s.total-.18||g.objects.some(o=>(g.online?o.source===p.uid:o.team===p.team)&&['smoke','bomb'].includes(o.type))
  s.n.classList.toggle('active',!!active&&left>0)
 }
 const n=Math.ceil((g.count||0)/Hz)
 if(n!==lastCount){
  const show=n||lastCount>0
  callout.hidden=!show
  if(show){
   write(callout,n||'FIGHT!')
   callout.className=n?'counting':'fight'
   callout.animate([{opacity:0,transform:'scale(1.55)'},{opacity:1,transform:'scale(1)',offset:.24},{opacity:1,offset:.7},{opacity:0}],{duration:n?890:460,fill:'forwards'})
  }
  lastCount=n
 }
}
