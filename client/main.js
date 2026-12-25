import {startSeries,scores,award} from '../shared/config.js'
import {predict,interpolate} from './network.js'
import {initTabs,pilotSheet,fadePilot} from './interface.js'
import {initHUD,damageTags,refreshCaps,updateHUD,denied} from './hud.js'
import {showcase} from './hangar.js'
import {diamondHP,W,H,Hz,maps,heroes,colors} from '../shared/config.js'
import {setup,results} from './screens.js'
import {challenge,create,step} from '../shared/simulation.js'
import {canvas,c,icon} from './art.js'
import {render} from './renderer.js'
import {impact} from './effects.js'
import {unlock} from './audio.js'
import {prefs,save,roles,guide,settings,el,modal,panel,binding} from './settings.js'
import {invite,transmit,partyState,leave} from './rooms.js'
const keys=new Set(),input={x:800,y:450,fps:0}
let game=create(),last=performance.now(),acc=0,frames=0,stamp=last,shown=false
function release(){keys.clear();input.one=input.two=input.tap=false}
function resize(){
 const b=canvas.getBoundingClientRect(),s=Math.min(devicePixelRatio,2)
 canvas.width=Math.round(b.width*s);canvas.height=Math.round(b.height*s)
}
function enter(g){
 game=g;shown=false;release();input.prev=null
 el('#stage').classList.toggle('home',game.lobby===true)
 modal.close();resize();initHUD(game)
}
function home(id=game.p.id,map=game.map){
 enter(create(id,true,map))
 const h=heroes[id],m=maps[map]
 el('#mapName').textContent=m.name;el('#feature').textContent=m.feature
 el('#pilot').textContent=h.name
 el('#role').textContent=roles[id][0]
 pilotSheet(id)
 for(const [j,b] of [...el('#roster').children].entries())b.classList.toggle('on',j===id)
 for(const [j,b] of [...el('#dots').children].entries())b.classList.toggle('on',j===map)
}
function choose(id,map){
 if(id!==undefined&&id!==game.p.id)fadePilot()
 if(partyState.room){transmit({id,map});return}
 home(id,map)
}
canvas.width=canvas.height=144
heroes.forEach((h,id)=>{
 c.clearRect(0,0,144,144);icon(id,72,72,42,-Math.PI/2,colors[0],0)
 const b=document.createElement('button')
 b.innerHTML='<img alt="" src="'+canvas.toDataURL()+'">'+h.name
 b.onclick=()=>choose(id);el('#roster').append(b)
})
maps.forEach((m,j)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',m.name)
 b.onclick=()=>choose(undefined,j);el('#dots').append(b)
})
el('#next').onclick=()=>choose(undefined,(game.map+1)%maps.length)
el('#back').onclick=()=>choose(undefined,(game.map+maps.length-1)%maps.length)
function play(bot,series){
 unlock()
 if(!bot)return enter(create(game.p.id,false,game.map))
 if(!series){series={};startSeries(series,prefs.best??1)}
 const g=challenge(game.p.id,game.map,prefs.level??1,prefs.total??1)
 enter(Object.assign(g,{series,round:++series.roundNumber,target:series.roundsToWin,score:scores(series)}))
}
function aiRound(g){
 const winner=['Core shattered','Duel won'].includes(g.end)?0:1
 const done=award(g.series,winner,g)
 g.score=scores(g.series)
 if(!done){
  g.outcome=winner?'Coral wins':'Cyan wins'
  g.end=null;g.rest=Hz*3
 }
}
el('#fight').onclick=()=>setup(game,()=>play(true))
el('#practice').onclick=()=>play(false)
initTabs()
el('#invite').onclick=()=>invite(game,(g,first)=>{
 if(first)enter(g)
 game=g;damageTags(game);impact(game)
},(id,map,inRoom)=>inRoom?enter(create(id,true,map)):home(id,map))
function menu(){
 const online=partyState.room
 if(game.end){
  results(game,()=>{if(online)leave();home()},()=>play(game.bot))
  return
 }
 const mode=online?'Custom match':game.bot?'1v'+(game.extra.length+1)+' against AI':'Solo practice'
 panel(online?'Match in progress':'Paused','<div class="brief"><img alt="" src="'+el('#roster').children[game.p.id].firstChild.src+'"><div><b>'+game.p.h.name+' · '+maps[game.map].name+'</b><p>'+mode+'</p></div></div>'+
  (online?'<p>Other players can still move and attack.</p>':'')+
  '<div class="pause"><button class="primary wide" id="resume">Resume</button><nav><button id="info">Pilot abilities</button><button id="options">Settings</button></nav><nav>'+(online?'':'<button id="again">Restart</button>')+'<button id="exit">'+(online?'Leave room':'Back to lobby')+'</button></nav></div>')
 el('#exit').onclick=()=>{if(online&&!game.end)leave();game.end=null;home()}
 el('#info').onclick=()=>guide(game.p.id);el('#options').onclick=settings
 if(!online&&!game.bot&&!game.end){
  const toggle=document.createElement('button')
  toggle.textContent=game.armed?'Stop dummy fire':'Enable dummy fire'
  toggle.onclick=()=>{game.armed=!game.armed;modal.close()}
  el('.pause').append(toggle)
 }
 if(!online)el('#again').onclick=()=>play(game.bot)
 if(!game.end)el('#resume').onclick=()=>modal.close()
}
function press(e,code){
 if(!el('#custom').hidden||binding(e,code)||modal.open)return
 if(e.repeat){if(Object.values(prefs.keys).includes(code))e.preventDefault();return}
 const action=Object.keys(prefs.keys).find(k=>prefs.keys[k]===code)
 if(code==='Escape'&&!game.lobby){e.preventDefault();menu();return}
 if(!action||game.lobby&&!['Guide','Settings','Mute'].includes(action))return
 e.preventDefault();unlock();keys.add(action)
 if(action==='Guide')guide(game.p.id)
 if(action==='Settings')settings()
 if(action==='Mute'){prefs.mute=!prefs.mute;save()}
 if(action==='Restart'&&!partyState.room)play(game.bot)
 if(action==='Dummy fire'&&!partyState.room&&!game.bot)game.armed=!game.armed
 if(action==='Debug')input.debug=!input.debug
 if(!game.lobby&&['Attack','Ability 1','Ability 2','Alternate 1','Alternate 2'].includes(action))denied(action==='Attack'?0:Number(action.at(-1)))
 if(action.endsWith('1'))input.one=true
 if(action.endsWith('2'))input.two=true
 if(action==='Attack')input.tap=true
}
function lift(code){for(const k of keys)if(prefs.keys[k]===code)keys.delete(k)}
function aim(e){
 const r=canvas.getBoundingClientRect()
 input.x=(e.clientX-r.left)*W/r.width;input.y=(e.clientY-r.top)*H/r.height
}
canvas.onpointermove=aim
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('pointerdown',e=>{
 if(e.target===canvas)aim(e)
 if(modal.open||e.target===canvas)press(e,'Mouse'+e.button)
},true)
addEventListener('pointerup',e=>lift('Mouse'+e.button))
addEventListener('keydown',e=>press(e,e.code))
addEventListener('keyup',e=>lift(e.code))
addEventListener('blur',release);addEventListener('resize',resize)
modal.onclose=()=>{release();if(game.lobby)pilotSheet(game.p.id);else refreshCaps();if(game.end)setTimeout(()=>{if(game.end&&!modal.open)menu()},0)}
function frame(now){
 const dt=Math.min(.1,(now-last)/1000)
 last=now;acc+=dt;frames++
 if(now-stamp>=500){input.fps=Math.round(frames*1000/(now-stamp));frames=0;stamp=now}
 if(modal.open)release()
 input.dx=keys.has('Right')-keys.has('Left')
 input.dy=keys.has('Down')-keys.has('Up')
 input.held=keys.has('Ability 1')||keys.has('Alternate 1')
 input.fire=keys.has('Attack')||input.tap
 input.ping=partyState.ping
 while(acc>=1/Hz){
  if(game.lobby)game.time+=1/Hz
  else if(game.rest){if(!modal.open&&!--game.rest)play(true,game.series)}
  else if(!game.end){
   if(partyState.room)predict(game,input,transmit)
   else if(!modal.open){input.prev={x:game.p.x,y:game.p.y};step(game,input);if(game.series&&game.end)aiRound(game);damageTags(game);impact(game)}
  }
  input.tap=input.one=input.two=false;acc-=1/Hz
 }
 if(!el('#custom').hidden){requestAnimationFrame(frame);return}
 if(game.lobby)showcase(game.p.id,game.map,game.time)
 if(game.online)interpolate(game)
 render(game,input,dt,acc*Hz);updateHUD(game,dt)
 if(game.end&&!shown){shown=true;menu()}
 requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
if(location.search.includes('room='))el('#invite').click()
