import {networkInterfaces} from 'node:os'
import {createServer} from 'node:http'
import {resolve,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {WebSocketServer} from 'ws'
import {Hz,customRules} from '../shared/config.js'
import {rooms,send,command,detach,finishRound} from './rooms.js'
import {advanceRoom,snapshot} from './match.js'
process.on('uncaughtExceptionMonitor',(err,source)=>console.error(source,err))
process.on('unhandledRejection',err=>console.error('Unhandled rejection',err))
const staticDir=resolve(dirname(fileURLToPath(import.meta.url)),'../dist')
const index=resolve(staticDir,'index.html')
console.log('Static directory:',staticDir,'| index.html exists:',existsSync(index))
if(!existsSync(index))throw Error('Missing '+index+' — run npm run build before npm start')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'}
const assets=new Map()
for(const name of ['index.html','main.js','game.css',...readdirSync(resolve(staticDir,'fonts')).map(f=>'fonts/'+f)]){
 const type=types[extname(name)]
 if(type)assets.set('/'+name,{type,data:readFileSync(resolve(staticDir,name))})
}
const server=createServer((req,res)=>{
 const path=req.url.split('?')[0]
 if(path==='/health')return res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify({ok:true}))
 const asset=assets.get(path==='/'?'/index.html':path)
 if(!asset)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}).end(asset.data)
})
function sameOrigin({origin,req}){
 const host=req.headers.host
 if(!host||!origin)return false
 if(origin==='https://'+host||origin==='http://'+host)return true
 // Only trust the configured public domain if the proxy rewrites Host.
 const domain=process.env.RENDER_EXTERNAL_HOSTNAME
 return !!domain&&origin==='https://'+domain
}
const hub=new WebSocketServer({server,path:'/',maxPayload:1024,verifyClient:sameOrigin})
hub.on('connection',ws=>{
 ws.alive=true
 const handshake=setTimeout(()=>{if(!ws.room)ws.terminate()},15000).unref()
 ws.on('pong',()=>ws.alive=true)
 ws.on('error',()=>ws.terminate())
 ws.on('close',()=>{clearTimeout(handshake);detach(ws)})
 let start=Date.now(),messages=0
 ws.on('message',(raw,binary)=>{
  if(binary||ws.readyState!==1)return
  if(Date.now()-start>=1000){messages=0;start=Date.now()}
  if(++messages>150)return ws.close(1008)
  let m
  try{m=JSON.parse(raw)}catch{return}
  if(!m||typeof m!=='object'||Array.isArray(m))return
  if(Number.isFinite(m.ping))return send(ws,{pong:m.ping})
  if(!ws.room?.game&&m.seq!==undefined)return
  command(ws,m)
 })
})
setInterval(()=>{
 for(const ws of hub.clients){
  if(ws.readyState!==1)continue
  if(!ws.alive){ws.terminate();continue}
  ws.alive=false;ws.ping()
 }
},customRules.heartbeat).unref()
let last=performance.now(),elapsed=0
setInterval(()=>{
 const now=performance.now()
 elapsed+=Math.min(100,now-last);last=now
 while(elapsed>=1000/Hz){
  elapsed-=1000/Hz
  for(const r of rooms.values()){
   if(!r.game)continue
   const action=advanceRoom(r)
   if(action==='next'){finishRound(r);continue}
   if(action!=='snapshot')continue
   const packet=snapshot(r)
   for(const s of r.seats)if(!s.bot)send(s.ws,packet)
  }
 }
},500/Hz)
server.listen(Number(process.env.PORT||4173),'0.0.0.0',()=>{
 const port=server.address().port
 console.log('Corewake listening on '+port)
 if(process.argv.includes('--lan')){
  for(const nic of Object.values(networkInterfaces()).flat())
   if(!nic.internal&&nic.family==='IPv4')console.log('Open http://'+nic.address+':'+port+'/')
 }
})
