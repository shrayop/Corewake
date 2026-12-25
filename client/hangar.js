const sky=document.querySelector('#scenery'),pen=sky.getContext('2d')
sky.width=1920;sky.height=1080
const backdrop=document.createElement('canvas')
backdrop.width=1920;backdrop.height=1080
const ink=backdrop.getContext('2d')
let scene=-1
function shape(ctx,col,points,outline){
 ctx.beginPath()
 points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y))
 ctx.closePath();ctx.fillStyle=col;ctx.fill()
 if(outline){ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.stroke()}
}
function landscape(map){
 scene=map
 let seed=17
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const tint=['#ffae68','#83dcbe','#bf9afa'][map]
 const grad=ink.createLinearGradient(0,0,0,820)
 for(const [k,v] of [[0,'#101c30'],[.39,'#505a75'],[.68,tint],[1,'#121c27']])grad.addColorStop(k,v)
 ink.fillStyle=grad;ink.fillRect(0,0,1920,1080)
 ink.fillStyle='#fff2c6';ink.beginPath();ink.arc(1100,446,181,0,7);ink.fill()
 for(let i=0;i<58;i++){
  const x=rand()*1700,y=180+rand()*420
  shape(ink,'#ffebcc40',[[x,y],[x+rand()*340,y-4],[x+60,y+rand()*10]])
 }
 for(let j=0;j<4;j++){
  const pts=[[0,910]]
  for(let x=0;x<=2000;x+=40)pts.push([x,525+j*57+Math.sin(x/120)*65-rand()*95])
  shape(ink,['#73576d66','#3d435b8a','#242d45','#111b2b'][j],[...pts,[2000,920]])
 }
 for(let i=0;i<70;i++){
  const x=rand()*1800,y=580+rand()*180,w=12+rand()*46
  ink.fillStyle='#162335';ink.fillRect(x,y,w,320);ink.fillRect(x+w/2,y-rand()*60,2,130)
  ink.fillStyle=tint;ink.fillRect(x+3,y+6,rand()*10,2)
 }
 for(const x of [538,1260]){
  shape(ink,'#111a27',[[x,820],[x+25,355],[x+48,344],[x+86,820]])
  ink.fillStyle='#141f30';ink.fillRect(x+37,228,4,184)
  ink.fillStyle=tint;ink.fillRect(x+36,227,6,6);ink.fillRect(x+30,384,14,4)
 }
 for(let i=0;i<4;i++){
  ink.beginPath();ink.moveTo(0,70+i*30);ink.quadraticCurveTo(380,560+i*30,575,336+i*10)
  ink.strokeStyle='#0f1725';ink.lineWidth=3;ink.stroke()
 }
 const shade=ink.createLinearGradient(0,0,1920,0)
 for(const [k,v] of [[0,'#080f1b'],[.24,'#0a1220ed'],[.46,'#08142411'],[.6,'#111a2900'],[.85,'#080f1ae8'],[1,'#09121f']])shade.addColorStop(k,v)
 ink.fillStyle=shade;ink.fillRect(0,0,1920,1080)
 const floor=ink.createLinearGradient(0,570,0,1020)
 floor.addColorStop(0,'#070e1900');floor.addColorStop(.58,'#0b1421f0');floor.addColorStop(1,'#060d18')
 ink.fillStyle=floor;ink.fillRect(0,570,1920,510)
 for(let j=0;j<22000;j++){
  ink.fillStyle=rand()<.5?'#fff2d00a':'#00000015';ink.fillRect(rand()*1920,rand()*1080,2,2)
 }
}
const wings=[
 [[-122,44],[76,44],[94,123],[48,158],[-118,145],[-146,104]],
 [[137,12],[-143,213],[-93,83],[-100,41]],
 [[-125,35],[70,46],[104,106],[-12,169],[-142,110]],
 [[118,19],[-34,139],[-207,110],[-80,72]],
 [[60,48],[5,175],[-85,128],[-92,48]],
 [[115,8],[-193,187],[-114,61],[-68,31]],
 [[62,18],[112,89],[0,165],[-120,99],[-93,39]]
]
export function showcase(id,map,t){
 if(scene!==map)landscape(map)
 const a=pen
 a.drawImage(backdrop,0,0)
 const paint=['#ff9d34','#fb4563','#508fea','#ad76f6','#77d78a','#ffce4b','#fa60bb'][id]
 const poly=(color,pts,border)=>shape(a,color,pts,border)
 a.save();a.translate(946,464+Math.sin(t*1.6)*7);a.rotate(-.61);a.scale(1.32,1.07)
 const dark='#101b2a',edge='#070e19',hot='#8cfaff',frost='#edf6ff'
 for(const sign of [-1,1]){
  a.save();a.scale(1,sign)
  const tail=-249-11*Math.sin(t*23)
  const fire=a.createLinearGradient(tail,0,-110,0)
  fire.addColorStop(0,'#05cfff00');fire.addColorStop(1,hot)
  poly(fire,[[tail,66],[-108,36],[-108,95]])
  const w=wings[id]
  poly(dark,w.map(([x,y])=>[x-9,y+6]),edge)
  poly(paint,w,edge)
  const hub=[-35,91]
  w.forEach((v,j)=>poly(['#ffffff70','#ffffff18','#142a4870','#04112599','#0003','#fff4'][j],[v,w[(j+1)%w.length],hub]))
  poly(dark,[[-112,52],[15,52],[-49,106],[-121,86]],edge)
  poly('#536079',[[-107,58],[-3,58],[-47,81],[-104,77]])
  for(let j=0;j<5;j++)poly(edge,[[-101+j*12,60],[-94+j*12,60],[-101+j*12,74],[-108+j*12,74]])
  if([0,2,5].includes(id)){
   const length=id===5?229:id===2?140:123
   poly(dark,[[4,66],[length,66],[length,90],[0,90]],edge)
   poly('#8794a2',[[50,69],[length-7,69],[length-7,76],[50,76]])
   poly(hot,[[length-18,69],[length-12,69],[length-12,88],[length-18,88]])
  }
  poly(edge,[[-140,33],[-76,30],[-92,79],[-146,79]])
  poly(hot,[[-142,42],[-134,42],[-138,73],[-146,73]])
  poly(dark,[[-123,0],[-82,58],[32,61],[id===0?113:194,0]],edge)
  poly('#687689',[[-100,0],[-64,48],[28,51],[id===0?105:180,0]])
  poly(sign===1?'#acb9c8':frost,[[-93,0],[-52,35],[26,38],[id===0?100:174,0]])
  poly(paint,[[-77,0],[-47,28],[28,33],[id===0?92:150,0]])
  poly(edge,[[-50,0],[-24,29],[35,25],[82,0]])
  poly(sign===1?'#156488':'#26acc6',[[-34,0],[-16,20],[29,17],[65,0]])
  poly(hot,[[0,0],[24,13],[60,0]])
  a.restore()
 }
 a.restore()
}

