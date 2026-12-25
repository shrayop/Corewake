import {el,panel,modal,prefs,save} from './settings.js'
import {heroes,maps,customRules} from '../shared/config.js'
import {unlock,verdict} from './audio.js'
import {unpack} from './network.js'
export const partyState={room:null,ping:null}
let sock,activeRound=0,retryTimer,wakeTimer
const roomView=el('#custom')
export function transmit(m){if(sock?.readyState===1)sock.send(JSON.stringify(m))}
export function leave(){
 clearTimeout(retryTimer);clearTimeout(wakeTimer)
 modal.oncancel=null
 if(sock){sock.onclose=sock.onmessage=sock.onopen=null;sock.close();sock=null}
 roomView.replaceChildren();activeRound=0;partyState.room=null;partyState.ping=null;roomView.hidden=true;el('#stage').inert=false
 if(location.search.includes('room='))history.replaceState(null,'',location.pathname)
}
const portrait=id=>el('#roster').children[id].firstChild.src
const names=['Cyan','Coral']
function drawRoom(m,refresh){
 const host=m.host===m.uid,me=m.seats.find(q=>q.uid===m.uid)
 const team=t=>m.seats.filter(q=>q.team===t)
 const kick=q=>host&&q.uid!==m.uid?'<button data-kick="'+q.uid+'" aria-label="Remove '+q.name+'">✕</button>':''
 const tag=q=>(q.uid===m.host?'<em title="Host">♛</em> ':'')+q.name+(q.uid===m.uid?' <small>YOU</small>':'')
 function row(q,t){
  if(!q)return '<div class="seat empty">'+(host?'<button data-add="'+t+'">+ Add AI bot</button>':'Open slot')+'</div>'
  return '<div class="seat"><img src="'+portrait(q.id)+'" alt=""><div>'+tag(q)+'<small>'+heroes[q.id].name+'</small></div>'+
   '<span class="'+(q.ready?'lit':'')+'">'+(q.bot?'AI · ':'')+(q.ready?'READY':'Picking')+'</span>'+kick(q)+'</div>'
 }
 const columns=names.map((name,t)=>{
  const a=team(t)
  return '<div class="squad"><div class="line"><h2>'+name+' <small>'+a.length+'/3</small></h2><button data-team="'+t+'" '+(me.team===t||a.length===3?'disabled':'')+'>'+(me.team===t?'Joined':'Join '+name)+'</button></div>'+
   [0,1,2].map(j=>row(a[j],t)).join('')+'</div>'
 }).join('')
 const select=(key,label,values)=>'<label>'+label+'<select data-rule="'+key+'" '+(host?'':'disabled')+'>'+
  values.map(([v,n])=>'<option value="'+v+'" '+(v===m[key]?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
 const focus=document.activeElement,editing=focus.id==='nickname',value=focus.value,pos=focus.selectionStart
 const need=m.seats.filter(q=>q.team>=0&&!q.ready).length
 const status=!team(0).length||!team(1).length?'Each team needs a pilot':need?need+' awaiting ready':host?'All pilots ready':'Waiting for host'
 roomView.innerHTML='<div class="bay"><div class="line"><h2>Custom room</h2><strong>'+m.room+'</strong><button id="copy">Copy invite</button><button id="quitRoom">Leave room</button></div>'+
  (m.result?'<div class="recap">'+m.result.title+' &nbsp; '+m.result.score.join(' — ')+'</div>':'')+
  '<div class="ruleset"><label>Callsign<input id="nickname" maxlength="14"></label>'+
  select('map','Arena',maps.map((a,j)=>[j,a.name]))+select('best','Series',[1,3,5].map(n=>[n,'Best of '+n]))+
  select('crystals','Crystals per side',[[3,3],[5,5]])+(host?'<button id="shuffle">Shuffle teams</button>':'')+'</div>'+
  '<div class="teams">'+columns+'</div><div class="watch"><small>SPECTATORS</small>'+
  team(-1).map(q=>'<span>'+tag(q)+kick(q)+'</span>').join('')+
  '<button data-team="-1" '+(me.team===-1?'disabled':'')+'>'+(me.team===-1?'Spectating':'Spectate')+'</button></div>'+
  '<div class="picks">'+heroes.map((h,id)=>'<button data-id="'+id+'" aria-pressed="'+(id===me.id)+'"><img alt="" src="'+portrait(id)+'">'+h.name+'</button>').join('')+'</div>'+
  '<div class="line"><p role="status">'+status+'</p>'+(me.team>=0?'<button id="arm">'+(me.ready?'Cancel ready':'Ready')+'</button>':'')+
  (host?'<button class="primary" id="launch" '+(m.launch?'':'disabled')+'>'+(m.result?'Rematch':'Start match')+'</button>':'')+'</div></div>'
 const nick=el('#nickname');nick.value=editing?value:me.name
 if(editing){nick.focus();nick.setSelectionRange(pos,pos)}
 nick.oninput=()=>{prefs.callsign=nick.value.replace(/[^a-z0-9 _-]/gi,'');save();if(prefs.callsign.trim())transmit({name:prefs.callsign})}
 nick.onblur=()=>nick.value=me.name
 nick.onkeydown=e=>{if(e.key==='Enter')nick.blur()}
 roomView.querySelectorAll('select').forEach(n=>n.onchange=()=>transmit({[n.dataset.rule]:+n.value}))
 roomView.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
  unlock()
  if(b.id==='quitRoom'){leave();refresh(me.id,m.map);return}
  if(b.id==='copy'){
   const link=window.location.origin+'/?room='+m.room
   try{await navigator.clipboard.writeText(link);b.textContent='Copied ✓'}catch{prompt('Copy invite',link)}
   return
  }
  if(b.id==='launch')return transmit({start:true})
  if(b.id==='shuffle')return transmit({shuffle:true})
  if(b.id==='arm')return transmit({ready:!me.ready})
  for(const key in b.dataset)transmit({[key]:Number(b.dataset[key])})
 })
 el('#stage').inert=true;roomView.hidden=false
}
export function invite(game,receive,refresh){
 if(location.protocol==='file:')return panel('Custom room','<p>Open the hosted game URL to play online. To host on your network, run Host.cmd from the game folder.</p>')
 panel('Custom match','<p>Play with friends or AI. Up to three pilots per side. Destroy every enemy crystal or eliminate all rivals to win the round.</p><label>Callsign <input id="callsign" maxlength="14" placeholder="Pilot"></label><nav><button class="primary" id="make">Create room</button></nav><nav><input id="code" inputmode="numeric" maxlength="6" placeholder="Room code" aria-label="Room code"><button id="join">Join room</button></nav><p id="error" role="status" aria-live="polite"></p>')
 el('#callsign').value=prefs.callsign||''
 el('#code').value=new URLSearchParams(location.search).get('room')||''
 function connect(create){
  const join=el('#code').value.trim()
  if(!create&&!/^\d{6}$/.test(join)){el('#error').textContent='Enter six digits.';return}
  unlock();leave()
  prefs.callsign=el('#callsign').value;save()
  el('#make').disabled=el('#join').disabled=true
  el('#close').onclick=()=>{leave();modal.close()}
  modal.oncancel=()=>{if(!partyState.room)leave()}
  const status=el('#error')
  const fail=msg=>{leave();refresh();panel('Room unavailable','<p></p>');el('article p').textContent=msg}
  const start=Date.now()
  let attempts=0
  function dial(){
   const protocol=window.location.protocol==='https:'?'wss://':'ws://'
   const connection=sock=new WebSocket(protocol+window.location.host)
   status.textContent=attempts?'Waking server… Reconnecting…':'Connecting…'
   wakeTimer=setTimeout(()=>status.textContent='Waking server… This can take about a minute.',1400)
   const timeout=setTimeout(()=>connection.close(),12000)
   connection.onopen=()=>transmit({create,join,id:game.p.id,map:game.map,name:prefs.callsign})
   connection.onclose=()=>{
    clearTimeout(timeout);clearTimeout(wakeTimer)
    if(partyState.room)return fail('Connection lost. Reopen the room from your invite.')
    if(Date.now()-start>90000)return fail('Server unavailable. Please try again shortly.')
    status.textContent='Waking server… Retrying connection…'
    retryTimer=setTimeout(dial,Math.min(5000,800*2**attempts++))
   }
   connection.onmessage=e=>{
    clearTimeout(timeout);clearTimeout(wakeTimer)
    handle(JSON.parse(e.data))
   }
  }
  dial()
  function handle(m){
   if(m.error)return fail(m.error)
   if(m.pong){partyState.ping=Date.now()-m.pong;return}
   if(m.state){
    const first=activeRound!==m.state.round
    activeRound=m.state.round;roomView.hidden=true;el('#stage').inert=false
    return receive(unpack(m.state,partyState.uid,first),first)
   }
   const me=m.seats.find(q=>q.uid===m.uid)
   const finished=m.event==='seriesEnd'&&activeRound
   if(activeRound||!partyState.room)refresh(me.id,m.map,true)
   modal.oncancel=null;activeRound=0;Object.assign(partyState,m)
   drawRoom(m,refresh)
   if(finished)seriesPanel(m,me)
  }
 }
 el('#make').onclick=()=>connect(true);el('#join').onclick=()=>connect(false)
}
setInterval(()=>{if(partyState.room)transmit({ping:Date.now()})},3000)
function seriesPanel(m,me){
 const {title,history,score}=m.result
 const won=title===names[me.team]+' wins',neutral=me.team<0||title==='Team disconnected'
 verdict(won,neutral)
 panel(neutral?title:won?'Match victory':'Match defeat',
  '<h2>Cyan '+score.join(' — ')+' Coral</h2>'+
  history.map(q=>'<div class="row"><b>Round '+q.round+'</b><span>'+(names[q.winner]||'Draw')+'</span><small>'+q.seconds+'s · '+q.crystals+' crystals broken</small></div>').join('')+
  '<nav><button id="returnRoom">Return to room</button>'+(me.team<0?'':'<button class="primary" id="rematch">Rematch</button>')+'</nav>')
 el('#returnRoom').onclick=()=>modal.close()
 if(me.team>=0)el('#rematch').onclick=()=>{transmit({ready:true});modal.close()}
}
