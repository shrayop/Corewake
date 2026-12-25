export const W=1600,H=900,Hz=60,netHz=30,diamondHP=450,diamondR=31
export const colors=['#39E7FF','#FF715B']
export const walls=[[190,400,100,100],[267,339,18,61],[267,500,18,61],
 [415,170,20,160],[415,570,20,160],[540,390,72,120]]
 .flatMap(([x,y,w,h])=>[[x,y,w,h],[W-x-w,y,w,h]])
 .concat([[650,210,300,32],[650,658,300,32],[735,320,130,42],[735,538,130,42]])
export const sockets=[[325,450]].flatMap(([x,y])=>[[x,y,0],[W-x,y,1]])
export const pads=Array.from({length:7},(_,i)=>({x:350+150*i,y:776,r:32}))
export const heroes=[
 ['Sieger',290,200,23,23,38,115,.6,0,100,'Seismic slam',6.5,'Bulwark',8,
 {charge:.8,radius:125,hit:40,core:72,push:65,guard:1.6,angle:120,reduction:.85}],
 ['Razor',200,285,17,17,8,135,.3,0,65,'Razor dash',4,'Perfect parry',7,
 {range:215,time:.14,hit:36,core:9,width:46,safe:.06,guard:.32,angle:160,stun:.45,recovery:.45}],
 ['Bastion',275,220,22,16,15,360,.45,820,0,'Hardlight wall',8,'Pulse',7,
 {range:110,w:150,h:20,life:5,hp:110,delay:.15,radius:165,hit:20,push:145,slow:.25,time:.6}],
 ['Wisp',180,310,16,12,11,290,.25,1050,0,'Phase blink',4.5,'Afterimage',9,
 {range:185,time:.1,thin:32,life:2.2,smoke:1.4,radius:105,boost:.25,duration:1.2}],
 ['Trapper',225,225,19,16,17,400,.4,730,0,'Snare mine',4.5,'Arc bomb',8,
 {range:130,life:18,max:3,arm:.6,radius:55,hit:30,slow:.6,time:1.2,hp:15,lob:380,flight:.75,blast:105,bomb:42,core:45,wall:120}],
 ['Kestrel',190,260,17,34,19,620,.8,1330,0,'Scatter shot',5,'Recoil jump',7,
 {spread:.115,count:5,hit:8,core:6,range:340,jump:155}],
 ['Vortex',230,237,21,14,13,320,.35,870,0,'Gravity well',8.5,'Overdrive',10,
 {radius:146,range:310,life:2.1,pull:192,boost:.32,duration:3,rate:.72}]
].map(([name,hp,speed,r,dmg,core,reach,rate,v,arc,a,cd,b,cd2,k])=>
 ({name,hp,speed,r,dmg,core,reach,rate,v,arc,a,cd,b,cd2,k}))
export const rules={overtime:60,late:75,end:90,shock:170,push:85,boost:.15,duration:1.5}

const mirror=layout=>walls.slice(0,6).concat(layout.flatMap(([x,y,w,h])=>[[x,y,w,h],[W-x-w,y,w,h]]))
export const maps=[
 {name:'Foundry',color:'#ff9b49',floor:'#30282a',edge:'#966752',feature:'Vent jets launch you toward mid',layout:walls,
 sites:[[350,255],[1250,255],[350,645],[1250,645]],kind:'jet'},
 {name:'Tidegarden',color:'#76e6ac',floor:'#133539',edge:'#51877a',feature:'Lily pools restore health',kind:'heal',
 layout:mirror([[355,270,188,38],[355,592,188,38],[603,150,46,158],[603,574,46,158],[690,382,52,136],[449,415,70,70]]),
 sites:[[495,215],[1105,215],[495,685],[1105,685]]},
 {name:'Rift Station',color:'#bc9aff',floor:'#242541',edge:'#766caf',feature:'Rifts warp you across the arena',kind:'warp',
 layout:mirror([[390,210,52,170],[390,520,52,170],[535,300,142,32],[535,568,142,32],[605,408,54,84],[734,185,30,143],[734,572,30,143]]),
 sites:[[525,241],[1075,659],[525,659],[1075,241]]}
]
export const terrain={radius:39,jet:165,heal:30,cooldown:4}

export const roundTicks=Hz*3,margin=44

export const aiLevels=[
 {name:'Rookie',speed:.67,error:.21,delay:1.9,tip:'Slower pursuit and long pauses between shots.'},
 {name:'Standard',speed:.91,error:.085,delay:1.23,tip:'Rivals strafe, follow and fire in rhythm.'},
 {name:'Veteran',speed:1.06,error:.018,delay:1,tip:'Fast pursuit and accurate fire. Use cover often.'}
]
export const rivalStarts=[[1492,450],[1440,255],[1440,645]]
export const customRules={life:180,buffer:70,heartbeat:25000,expiry:60000,teamSize:3,watchers:12}
export const formations=maps.map(()=>[0,1].map(team=>{
 const side=([x,y])=>[team?W-x:x,y]
 return {starts:[[108,450],[108,290],[108,610]].map(side),
 crystals:[[325,450],[225,270],[225,630],[155,145],[155,755]].map(side)}
}))
export const crystalLife=n=>customRules.life+10*(n-1)
export function startSeries(r,bestOf){
 Object.assign(r,{bestOf,roundsToWin:Math.ceil(bestOf/2),roundNumber:0,seriesScore:{cyan:0,coral:0},history:[]})
}
export const scores=r=>[r.seriesScore.cyan,r.seriesScore.coral]
export function award(r,winner,g){
 if(winner!==null)r.seriesScore[winner?'coral':'cyan']++
 r.history.push({round:r.roundNumber,winner,seconds:Math.round(g.time),crystals:g.gems.filter(q=>!q.hp).length})
 return Math.max(...scores(r))>=r.roundsToWin
}
