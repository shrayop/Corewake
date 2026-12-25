import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import WebSocket from 'ws'
import {setTimeout as wait} from 'node:timers/promises'
import {round,advanceRoom} from '../server/match.js'
import {valid,dist} from '../shared/physics.js'
import {scores,startSeries,maps,heroes,customRules} from '../shared/config.js'
import {predict,unpack,interpolate} from '../client/network.js'
import {snapshot} from '../server/match.js'
import {detach,rooms,finishRound,command} from '../server/rooms.js'
import {fire,bullets,area} from '../shared/combat.js'
test('all formations clear cover, crystals and teammates',()=>{
 for(const map of maps.keys())for(const id of heroes.keys())for(const crystals of [3,5]){
  const seats=Array.from({length:6},(_,uid)=>({uid,id,team:uid%2}))
  const r={map,seats,crystals,round:0}
  startSeries(r,1);round(r)
  const g=r.game
  assert.equal(g.gems.length,crystals*2)
  for(const p of [...g.actors,...g.gems]){
   assert.ok(valid({...g,gems:g.gems.filter(q=>q!==p)},p))
   for(const other of g.actors)if(p!==other)assert.ok(dist(p,other)>p.r+other.r)
  }
 }
})
test('shots pass allies, area ignores allies and eliminated pilots stay down',()=>{
 const seats=Array.from({length:6},(_,uid)=>({uid,id:5,team:uid%2}))
 const r={map:0,seats,crystals:3,round:0,score:[0,0]}
 startSeries(r,1);round(r)
 const g=r.game,[p,q,a]=g.actors
 g.count=0
 for(const [j,v] of [p,a,q].entries())Object.assign(v,{x:600+j*100,y:90})
 fire(g,p);bullets(g,.2)
 assert.equal(a.hp,a.h.hp);assert.equal(q.hp,q.h.hp-p.h.dmg)
 area(g,p,p,250,200,0);assert.equal(a.hp,a.h.hp)
 for(let i=0;i<120;i++)advanceRoom(r)
 assert.equal(q.hp,0);assert.ok(!g.end)
})
test('empty rooms expire after 60 seconds',t=>{
 t.mock.timers.enable({apis:['setTimeout']})
 const ws={},r={seats:[{ws}],code:'000001'}
 ws.room=r;ws.seat=r.seats[0];rooms.set(r.code,r)
 detach(ws);t.mock.timers.tick(59999);assert.ok(rooms.has(r.code))
 t.mock.timers.tick(1);assert.ok(!rooms.has(r.code))
})
test('five WebSockets play 3v2 through a synced elimination and return to room',{timeout:42000},async t=>{
 const proc=spawn(process.execPath,['server/server.js'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']})
 const clients=[]
 t.after(()=>{for(const c of clients)c.ws.terminate();proc.kill()})
 let log=''
 while(!log.includes('listening on '))log+=String((await once(proc.stdout,'data'))[0])
 const port=Number(log.match(/listening on (\d+)/)[1])
 const host='127.0.0.1:'+port
 assert.equal((await fetch('http://'+host+'/health')).status,200)
 async function until(fn,msg,ms=3000){
  const limit=Date.now()+ms
  while(!fn()){if(Date.now()>limit)assert.fail(msg);await wait(12)}
 }
 for(let i=0;i<5;i++){
  const ws=new WebSocket('ws://'+host,{origin:'https://'+host})
  const c={ws,send:m=>ws.send(JSON.stringify(m)),frames:new Map()}
  clients.push(c)
  ws.on('message',raw=>{
   const m=JSON.parse(raw)
   if(m.state){c.g=m.state;c.frames.set(c.g.frame,raw.toString())}
   else c.room=m
  })
  await once(ws,'open')
  c.send({join:clients[0].room?.room,create:!i,id:3,name:'Pilot '+i})
  await until(()=>c.room?.seats,'join')
 }
 const [a,b,k]=clients
 const seat=()=>k.room.seats.find(q=>q.uid===k.room.uid)
 k.send({team:-1});await until(()=>seat().team===-1,'spectate')
 k.send({team:1});await until(()=>seat().team===1,'coral')
 k.send({team:0});k.send({id:5});await until(()=>seat().id===5&&seat().team===0,'pilot')
 b.send({best:5})
 for(const c of clients)c.send({ready:true})
 await until(()=>a.room.launch,'ready')
 assert.equal(a.room.best,1)
 a.send({start:true})
 await until(()=>clients.every(c=>c.g?.time>0),'launch',6000)
 assert.equal(a.g.actors.filter(q=>q.team===0).length,3)
 assert.equal(a.g.actors.length,5)
 let seq=0
 const timer=setInterval(()=>{
  const p=k.g.actors.find(q=>q.uid===k.room.uid)
  const dy=p.y>85?-1:0,dx=!dy&&p.x<1488?1:0
  k.send({seq:++seq,round:1,x:1492,y:450,dx,dy,fire:!dx&&!dy})
 },25)
 t.after(()=>clearInterval(timer))
 await until(()=>clients.every(c=>c.g.outcome==='Cyan wins'),'elimination',23000)
 clearInterval(timer)
 for(const c of clients){
  assert.ok(c.g.actors.find(q=>q.uid===k.room.uid).x>1460)
  assert.ok(c.g.actors.filter(q=>q.team===1).every(q=>!q.hp))
  for(const [n,frame] of a.frames)assert.equal(c.frames.get(n),frame)
 }
 await until(()=>clients.every(c=>c.room.result?.score[0]===1),'return')
 a.ws.close()
 await until(()=>b.room.host===b.room.uid&&b.room.seats.length===4,'transfer')
 b.send({add:0});await until(()=>b.room.seats.some(q=>q.bot),'add bot')
 b.send({kick:b.room.seats.find(q=>q.bot).uid});await until(()=>b.room.seats.length===4,'kick')
})
test('best of five resets each round, retains teams and supports rematch',()=>{
 const r={map:1,seats:[],crystals:5,bestOf:5,host:1}
 for(const uid of [1,2]){
  const ws={room:r}
  ws.seat={uid,id:uid,team:uid-1,ws,ready:true}
  r.seats.push(ws.seat)
 }
 const host=r.seats[0].ws
 command(host,{start:true})
 for(let i=1;i<=3;i++){
  const g=r.game
  assert.equal(r.roundNumber,i)
  assert.equal(g.gems.filter(q=>q.hp).length,10)
  g.count=0
  const targets=g.gems.filter(q=>q.team===1)
  for(const q of targets.slice(1))q.hp=0
  advanceRoom(r);assert.ok(!g.end)
  targets[0].hp=0
  advanceRoom(r);assert.equal(g.end,'Cyan wins')
  finishRound(r)
 }
 assert.deepEqual(r.result.score,[3,0])
 command(host,{start:true});assert.ok(!r.game)
 for(const q of r.seats)command(q.ws,{ready:true})
 command(host,{start:true})
 assert.deepEqual(scores(r),[0,0]);assert.equal(r.roundNumber,1)
})
test('movement replays unacknowledged inputs and interpolates remote pilots and shots',()=>{
 const r={map:2,seats:[{uid:1,id:5,team:0},{uid:2,id:5,team:1}],crystals:3,round:0,score:[0,0]}
 startSeries(r,1);round(r);r.game.count=0
 const state=()=>JSON.parse(snapshot(r)).state
 const a=state();a.shots=[{key:1,x:1210,y:460,a:0}]
 const g=unpack(a,1,true),x=g.p.x
 const cmd={x:800,y:450,dx:0,dy:1}
 for(let i=0;i<6;i++)predict(g,cmd,()=>{})
 assert.ok(Math.abs(g.p.y-476)<1e-6)
 const b=state();b.frame=8;b.actors[0].ack=3;b.actors[0].y=463;b.actors[1].y=414
 b.shots=[{key:1,x:1250,y:460,a:0}]
 const next=unpack(b,1,false)
 assert.equal(next.lobby,false)
 interpolate(next)
 assert.equal(next.p.x,x);assert.ok(Math.abs(next.p.y-476)<1e-6)
 assert.ok(next.d.y>414&&next.d.y<450)
 assert.ok(next.shots[0].x>1210&&next.shots[0].x<1250)
})
