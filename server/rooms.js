import {randomInt} from 'node:crypto'
import {startSeries,scores,maps,heroes,customRules,Hz} from '../shared/config.js'
import {round} from './match.js'
export const rooms=new Map()
const validIndex=(a,i)=>Number.isInteger(i)&&!!a[i]
const clean=name=>typeof name==='string'?name.replace(/[^a-z0-9 _-]/gi,'').trim().slice(0,14):''
export function send(s,m){
 if(s?.readyState!==1)return
 if(s.bufferedAmount>512000)return s.terminate()
 s.send(typeof m==='string'?m:JSON.stringify(m))
}
const size=(r,t)=>r.seats.filter(s=>s.team===t).length
const open=(r,t)=>[0,1,-1].includes(t)&&size(r,t)<(t<0?customRules.watchers:customRules.teamSize)
const canStart=r=>size(r,0)&&size(r,1)&&r.seats.every(s=>s.team<0||s.ready)
function reset(r){for(const s of r.seats)s.ready=s.bot}
export function notice(r,event){
 const seats=r.seats.map(({uid,id,name,team,bot,ready})=>({uid,id,name,team,bot,ready}))
 for(const s of r.seats)if(!s.bot)send(s.ws,{event,room:r.code,uid:s.uid,host:r.host,seats,map:r.map,
  best:r.bestOf,crystals:r.crystals,result:r.result,launch:!!canStart(r)})
}
export function join(ws,m){
 if(!validIndex(heroes,m.id))return
 let r=rooms.get(m.join)
 if(m.create===true){
  if(rooms.size>=500)return send(ws,{error:'Server full. Try again shortly.'})
  let code
  do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
  r={code,seats:[],serial:0,map:validIndex(maps,m.map)?m.map:0,bestOf:1,crystals:3}
  rooms.set(code,r)
 }
 if(!r||r.game)return send(ws,{error:r?'Match in progress. Join after the series.':'Room not found. Check the code.'})
 const team=(size(r,0)<=size(r,1)?[0,1,-1]:[1,0,-1]).find(t=>open(r,t))
 if(team===undefined)return send(ws,{error:'Room is full.'})
 clearTimeout(r.timer)
 const uid=++r.serial
 ws.seat={ws,uid,id:m.id,team,name:clean(m.name)||'Pilot '+uid,ready:false,bot:false}
 ws.room=r;r.seats.push(ws.seat);r.host??=uid
 notice(r)
}
export function detach(ws){
 const r=ws.room
 if(!r)return
 ws.room=null
 r.seats=r.seats.filter(s=>s!==ws.seat)
 const next=r.seats.find(s=>!s.bot)
 if(!next){
  r.game=null;r.host=null;r.seats=[];r.result=null
  r.timer=setTimeout(()=>rooms.delete(r.code),customRules.expiry).unref()
  return
 }
 if(ws.seat.uid===r.host)r.host=next.uid
 if(r.game){
  const p=r.game.actors.find(p=>p.uid===ws.seat.uid)
  if(p)p.hp=0
 }else notice(r)
}
export function command(ws,m){
 const r=ws.room,s=ws.seat
 if(!r)return join(ws,m)
 if(r.game){
  const g=r.game
  if(s.team<0||g.end||m.round!==r.roundNumber||!Number.isSafeInteger(m.seq)||m.seq<=s.input.seq||
   ![m.x,m.y,m.dx,m.dy].every(v=>Number.isFinite(v)&&Math.abs(v)<10000))return
  s.last=g.frame
  s.input={seq:m.seq,x:m.x,y:m.y,dx:Math.sign(m.dx),dy:Math.sign(m.dy),
   fire:!!m.fire,one:!!(m.one||s.input.one),two:!!(m.two||s.input.two),held:!!m.held}
  return
 }
 if(open(r,m.team)&&s.team!==m.team){s.team=m.team;s.ready=false}
 else if(validIndex(heroes,m.id)){s.id=m.id;s.ready=false}
 else if(clean(m.name))s.name=clean(m.name)
 else if(typeof m.ready==='boolean'&&s.team>=0)s.ready=m.ready
 else if(s.uid!==r.host)return
 else if(m.start&&canStart(r)){
  r.result=null;startSeries(r,r.bestOf);round(r);return
 }else if([0,1].includes(m.add)&&open(r,m.add)){
  const uid=++r.serial
  r.seats.push({uid,team:m.add,bot:true,ready:true,name:'Bot '+uid,id:[2,5,6,4][randomInt(4)]})
 }else if(m.kick&&m.kick!==s.uid){
  const q=r.seats.find(q=>q.uid===m.kick)
  if(!q)return
  if(q.bot)r.seats.splice(r.seats.indexOf(q),1)
  else{send(q.ws,{error:'Removed by host.'});detach(q.ws);q.ws.close();return}
 }else if(m.shuffle){
  const a=r.seats.filter(q=>q.team>=0)
  for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}
  a.forEach((q,i)=>q.team=i%2);reset(r)
 }else if(validIndex(maps,m.map)){r.map=m.map;reset(r)}
 else if([1,3,5].includes(m.best)){r.bestOf=m.best;reset(r)}
 else if([3,5].includes(m.crystals)){r.crystals=m.crystals;reset(r)}
 else return
 notice(r)
}
export function finishRound(r){
 const missing=[0,1].some(t=>!size(r,t))
 if(!missing&&r.game.phase!=='seriesEnd')return round(r)
 const score=scores(r)
 r.result={score,history:r.history,title:missing?'Team disconnected':score[0]>score[1]?'Cyan wins':'Coral wins'}
 r.game=null;reset(r);notice(r,'seriesEnd')
}
