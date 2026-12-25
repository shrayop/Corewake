const {spawn}=require('node:child_process')
const assert=require('node:assert/strict')
const {once}=require('events')
const {chromium}=require('playwright')
;(async()=>{
 const server=spawn(process.execPath,['server/server.js'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
  let port
  for await(const line of server.stdout){port=String(line).match(/listening on (\d+)/)?.[1];if(port)break}
  const url='http://127.0.0.1:'+port
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-gpu','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
  const pages=[await browser.newPage(),await browser.newPage()], [a,b]=pages
  for(const p of pages){
   p.on('pageerror',e=>console.error(e))
   p.setDefaultTimeout(30000)
   await p.addInitScript(attacker=>{
    window.seen=[]
    window.WebSocket=class extends WebSocket{
     constructor(...args){
      super(...args)
      this.addEventListener('message',e=>{
       const m=JSON.parse(e.data),g=m.state
       if(m.event)seen.push(m.event)
       if(!g)return
       if(!window.first)window.first=g
       if(g.round===2&&!window.second)window.second=g
       if(g.outcome||g.count||!attacker)return
       const p=g.actors[0],dy=p.y>88?-1:0,dx=!dy&&p.x<1480?1:0
       super.send(JSON.stringify({seq:g.frame+10000,x:1492,y:450,round:g.round,dx,dy,fire:!dx&&!dy}))
      })
     }
     send(m){if(!attacker||!JSON.parse(m).seq)super.send(m)}
    }
   },p===a)
  }
  await a.goto(url);await a.click('#invite');await a.click('#make')
  const code=await a.innerText('.bay strong')
  await a.selectOption('[data-rule=best]','3')
  await a.click('[data-id="5"]')
  await b.goto(url+'/?room='+code);await b.click('#join');await b.click('[data-id="3"]')
  await a.click('#arm');await b.click('#arm');await a.click('#launch')
  await Promise.all(pages.map(async p=>{
   await p.waitForSelector('#roundResult:not([hidden])')
   assert.match(await p.innerText('#roundResult'),/FIRST TO 2/i)
   assert.ok(!await p.isVisible('#invite'))
   await p.waitForFunction(()=>window.second)
   assert.ok(!await p.isVisible('#invite'),'Round 2 must not show the home screen')
   assert.ok(await p.isVisible('#dock'),'Round 2 combat HUD must be visible')
   assert.ok(await p.isVisible('#stage:not(.home) #field'))
   const {first,second}=await p.evaluate(()=>({first,second}))
   assert.deepEqual(second.actors,first.actors)
   assert.deepEqual(second.gems,first.gems)
   assert.deepEqual(second.score,[1,0])
   assert.ok(second.count>0&&!second.shots.length&&!second.objects.length)
   console.log('Round 2 reset OK')
   await p.waitForSelector('#returnRoom')
   console.log(await p.innerText('dialog h2'))
   assert.deepEqual(await p.evaluate(()=>seen),['roundEnd','seriesEnd'])
   await p.click(p===a?'#returnRoom':'#rematch')
   assert.equal(await p.innerText('.bay strong'),code)
   assert.equal(await p.locator('.seat img').count(),2)
  }))
  await a.click('#arm');await a.click('#launch')
  await Promise.all(pages.map(p=>p.waitForSelector('#dock')))
  console.log('Same-room rematch OK')
 }finally{await browser?.close();server.kill()}
})()
