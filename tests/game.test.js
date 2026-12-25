import test from 'node:test'
import assert from 'node:assert/strict'
import {create,step} from '../shared/simulation.js'
import {valid,move} from '../shared/physics.js'
import {hit,fire} from '../shared/combat.js'
const tick=(g,n,i={})=>{for(let j=0;j<n;j++)step(g,{x:1300,y:450,dx:0,dy:0,...i})}
test('player and dummy spawn clear of geometry',()=>{
 for(const lobby of [true,false])for(let map=0;map<3;map++)for(let id=0;id<7;id++){
  const g=create(id,lobby,map)
  assert.ok(valid(g,g.p)&&valid(g,g.d))
 }
})
test('dash stops at pillar, blink passes thin wall only',()=>{
 const g=create(1,false);g.p.x=475
 tick(g,10,{one:true});assert.ok(g.p.x<=523)
 const b=create(3,false);Object.assign(b.p,{x:345,y:250})
 tick(b,1,{one:true,y:250});assert.equal(b.p.x,530)
 const c=create(3,false);c.p.x=485
 tick(c,1,{one:true});assert.equal(c.p.x,485)
})
test('all abilities activate and expire',()=>{
 for(let id=0;id<7;id++)for(const key of ['one','two']){
  const g=create(id,false);g.p.x=720
  tick(g,1,{[key]:true})
  assert.ok(g.p[key==='one'?'c1':'c2']>0)
  tick(g,1100);assert.equal(g.objects.length,0)
 }
})
test('shots stop at cover and damage unobstructed dummy',()=>{
 const g=create(3,false);g.p.x=480;g.d.x=680
 tick(g,30,{fire:true});assert.equal(g.d.hp,g.d.h.hp)
 g.p.x=730;g.d.x=920;tick(g,30,{fire:true});assert.ok(g.d.hp<g.d.h.hp)
})
test('destroying the enemy core wins',()=>{
 const g=create(0,false)
 for(const q of g.gems.filter(q=>q.team)){
  g.p.c1=g.p.c2=5;hit(g,g.p,q,450,0);assert.equal(g.p.c1+g.p.c2,0)
 }
 tick(g,1);assert.equal(g.end,'Core shattered')
})
test('parry returns incoming projectile',()=>{
 const g=create(1,false);g.p.x=820;g.d.a=Math.PI
 fire(g,g.d);tick(g,1,{two:true});tick(g,20)
 assert.equal(g.p.hp,g.p.h.hp);assert.equal(g.d.hp,g.d.h.hp-g.d.h.dmg)
})
test('bomb damages the exposed core',()=>{
 const g=create(4,false);g.p.x=1150
 tick(g,1,{two:true,x:1300,y:335});tick(g,50)
 assert.equal(g.gems.filter(q=>q.hp<450).length,1)
})

test('Core blocks blast centered inside solid cover',()=>{
 const g=create(4,false);g.p.x=1150
 tick(g,1,{two:true,x:1320,y:400});tick(g,50)
 assert.ok(g.gems.every(q=>q.hp===450))
})

test('terrain triggers correctly',()=>{
 for(let map=0;map<3;map++){
  const g=create(0,false,map)
  const [x,y]=maps[map].sites[0]
  Object.assign(g.p,{x,y,hp:100})
  tick(g,1);assert.ok(g.cd>0&&valid(g,g.p))
  if(map===0)assert.ok(g.p.x>x)
  if(map===1)assert.equal(g.p.hp,130)
  if(map===2)assert.equal(g.p.x,1075)
 }
})
import {maps} from '../shared/config.js'
test('rival finds a firing lane on every map',()=>{
 for(let map=0;map<3;map++){
  const g=create(0,false,map);g.bot=true;tick(g,600)
  assert.ok(g.p.hp<g.p.h.hp||g.gems[0].hp<450,'Unreachable on '+maps[map].name)
 }
})
import {duel} from '../shared/simulation.js'
import {roundTicks,margin,W,H} from '../shared/config.js'
test('countdown locks both players until start',()=>{
 const g=duel(1,5,0)
 g.peer.dx=-1
 tick(g,roundTicks,{dx:1,one:true})
 assert.equal(g.p.x,108);assert.equal(g.d.x,1492);assert.equal(g.time,0)
 tick(g,1,{dx:1});assert.ok(g.p.x>108&&g.d.x<1492)
})
test('all pilots stay within the arena during movement and casts',()=>{
 for(let id=0;id<7;id++)for(const sign of [1,-1]){
  const g=create(id,false)
  Object.assign(g.p,{x:sign>0?W-50:50,y:sign>0?H-50:50})
  tick(g,75,{dx:sign,dy:sign,x:sign*3000,y:sign*3000,one:true})
  tick(g,15,{two:true,x:800,y:450})
  assert.ok(g.p.x>=margin&&g.p.x<=W-margin&&g.p.y>=margin&&g.p.y<=H-margin)
 }
})
import {challenge} from '../shared/simulation.js'
test('every map has one 450 HP core per side and valid rival starts',()=>{
 for(const map of maps.keys())for(let n=1;n<=3;n++){
  const g=challenge(0,map,1,n)
  assert.deepEqual(g.gems.map(q=>[q.team,q.hp]),[[0,450],[1,450]])
  assert.equal(g.extra.length+1,n)
  for(const e of [g.d,...g.extra])assert.ok(valid(g,e))
 }
})
test('every rival must fall unless their shared core is broken',()=>{
 const g=challenge(1,1,0,3);g.count=0
 g.d.hp=0;g.extra[0].hp=0;tick(g,100)
 assert.equal(g.end,undefined);assert.equal(g.d.hp,0)
 g.extra[1].hp=0;tick(g,1);assert.equal(g.end,'Duel won')
 for(const team of [0,1]){
  const h=challenge(3,0,2,3);h.count=0;h.gems[team].hp=0
  tick(h,1);assert.equal(h.end,team?'Core shattered':'Core lost')
 }
})

test('HUD damage credit caps overkill and ignores obstacles',()=>{
 const g=create(0,false),c=g.gems[1]
 hit(g,g.p,c,30,0)
 assert.equal(g.events.at(-1).damage,30)
 hit(g,g.p,c,900,0)
 assert.equal(g.p.dealt,450)
 hit(g,g.p,{hp:30,team:1,x:800,y:400},15,0)
 assert.equal(g.p.dealt,450)
})
