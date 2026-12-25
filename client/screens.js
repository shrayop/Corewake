import {diamondHP,aiLevels,maps} from '../shared/config.js'
import {el,modal,panel,prefs,save} from './settings.js'
import {verdict} from './audio.js'
const celebrated=new WeakSet()
export function setup(g,start){
 let best=prefs.best??1,level=prefs.level??1,total=prefs.total??1
 panel('Fight rivals','<div class="brief"><img alt=""><div><b>'+g.p.h.name+'</b><p>'+maps[g.map].name+' · Solo against AI</p></div></div>'+
 '<fieldset><legend>Difficulty</legend><div class="choices">'+aiLevels.map(q=>'<button>'+q.name+'</button>').join('')+'</div><p id="pace"></p></fieldset>'+
 '<fieldset><legend>Opponents</legend><div class="choices">'+[1,2,3].map(n=>'<button>'+n+(n===1?' rival':' rivals')+'</button>').join('')+'</div><p id="goal"></p></fieldset><fieldset><legend>Series</legend><div class="choices">'+[1,3,5].map(n=>'<button>Best of '+n+'</button>').join('')+'</div></fieldset><button class="primary wide" id="launch"></button>')
 el('.brief img').src=el('#roster').children[g.p.id].firstChild.src
 const groups=document.querySelectorAll('.choices')
 function refresh(){
  groups.forEach((group,j)=>[...group.children].forEach((b,k)=>{
   b.setAttribute('aria-pressed',k===(j===2?(best-1)/2:j?total-1:level))
   b.onclick=()=>{if(j===2)best=2*k+1;else if(j)total=k+1;else level=k;refresh()}
  }))
  el('#pace').textContent=aiLevels[level].tip
  el('#goal').textContent=total===1?'Destroy the coral core or defeat the rival.':'You fly alone. Defeat all '+total+' rivals or destroy their shared core.'
  el('#launch').textContent='Start 1v'+total
 }
 refresh()
 el('#launch').onclick=()=>{Object.assign(prefs,{level,total,best});save();start()}
}
export function results(g,exit,replay){
 const draw=g.end==='Draw'
 const won=['Core shattered','Duel won'].includes(g.end)
 const core=g.gems.find(q=>q.team===g.p.team),enemy=g.gems.find(q=>q.team!==g.p.team)
 const why=draw?'Both sides fell at once.':won?!enemy.hp?'Enemy core destroyed.':'All opponents eliminated.':!core.hp?'Your core was destroyed.':'Your pilot was eliminated.'
 const time=Math.floor(g.time/60)+':'+String(Math.floor(g.time%60)).padStart(2,'0')
 panel(g.series?(won?'Match victory':'Match defeat')+' · '+g.score.join(' – '):draw?'Draw':won?(!enemy.hp?'Core shattered':'Victory'):'Defeat','<div class="banner"><img alt=""><div><b>'+why+'</b><p>'+maps[g.map].name+' · '+g.p.h.name+'</p></div></div>'+
 '<div class="stats">'+[[time,'Duration'],[Math.round(g.p.dealt||0),'Damage dealt'],[Math.ceil((diamondHP-enemy.hp)*3/diamondHP)+' / 3','Core sections hit']].map(([n,s])=>'<div><b>'+n+'</b><small>'+s+'</small></div>').join('')+'</div>'+
 '<nav><button id="exit">Lobby</button><button id="switch">Switch pilot</button><button class="primary" id="again">Rematch</button></nav>')
 modal.className='outcome '+(won?'success':draw?'tie':'loss')
 el('.banner img').src=el('#roster').children[g.p.id].firstChild.src
 if(!celebrated.has(g)){celebrated.add(g);verdict(won,draw)}
 el('#again').onclick=replay
 el('#switch').onclick=()=>{
  exit()
  requestAnimationFrame(()=>el('#roster .on')?.focus())
 }
 el('#exit').onclick=exit
 el('#close').onclick=exit
}
