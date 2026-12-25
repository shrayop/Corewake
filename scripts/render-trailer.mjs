import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {read,teamPreview,audit} from './prepare.mjs'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const require=createRequire(import.meta.url),user=process.env.USERPROFILE||''
let chromium
try{chromium=require('playwright').chromium}catch{
 chromium=require(user+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright').chromium
}
const local=user+'/.cache/puppeteer/chrome/win64-157.0.8103.78/chrome-win64/chrome.exe'
const dir='trailer-frames',args=process.argv.slice(2),proof=args.includes('--proof')
fs.mkdirSync(dir,{recursive:true})
execFileSync(process.execPath,['build.js'])
const scenes=audit()
for(const [tag,what] of [['counter','parry'],['combo','slam'],['trapper','pulse'],['squad',4],['last','break'],['finish','break']]){
 const sc=scenes.find(s=>s.tag===tag)
 if(!sc.events.some(e=>e.type===what||e.cue===what))throw Error('Missed '+tag)
}
if(scenes.find(s=>s.tag==='finish').end!=='Cyan wins')throw Error('Check the clutch sequence')
fs.writeFileSync(dir+'/timeline.json',JSON.stringify(scenes))
const html=teamPreview(read('Corewake.html')).replace('home();requestAnimationFrame(frame)',()=>`
if(!location.search.includes('trailerScene='))throw Error('Preview only')
${read('scripts/scenes.js')}
${read('scripts/direction.js')}
`)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(fs.existsSync(local)?local:undefined),args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const queue=scenes.map((s,i)=>i).filter(i=>scenes[i].tag&&scenes[i].tag!=='end')
const frames=(j)=>Math.round((scenes[j+1]?.tag?scenes[j+1].start:58)*60)
const pad=n=>String(n).padStart(4,'0')
async function worker(){
 const p=await browser.newPage({viewport:{width:1920,height:1080}})
 p.on('pageerror',e=>console.error(e.message))
 await p.route('**/*',route=>route.fulfill({contentType:'text/html',body:html}))
 await p.goto('http://127.0.0.1:4173/?trailerScene=official')
 await p.waitForFunction(()=>window.filmReady,null,{timeout:8000})
 await p.evaluate(async()=>{await Promise.all(['italic 700 65px Chakra','600 20px Jet','700 16px Chakra'].map(s=>document.fonts.load(s)));await document.fonts.ready})
 const cdp=await p.context().newCDPSession(p)
 while(queue.length){
  const j=queue.shift(),s=scenes[j],start=Math.round(s.start*60),len=frames(j)-start
  if(args.includes('--resume')&&fs.existsSync(dir+'/'+pad(start+len-1)+'.jpg'))continue
  await p.evaluate(i=>window.loadFilm(i),j)
  const chosen=new Set([Math.floor(len*.25),Math.floor(len*.58),len-6])
  for(let k=0;k<len;k++){
   if(proof&&!chosen.has(k))continue
   await p.evaluate(k=>window.shotFrame(k),k)
   const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true})
   fs.writeFileSync(dir+'/'+(proof?'proof-':'')+pad(start+k)+'.jpg',Buffer.from(data,'base64'))
  }
  console.log(s.tag,len)
 }
}
try{await Promise.all(Array.from({length:Number(process.env.WORKERS||3)},worker))}finally{await browser.close()}
if(!proof){
 execFileSync(process.execPath,['scripts/mix.mjs'],{stdio:'inherit'})
 const output='Corewake-Trailer-Final.mp4'
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','60','-i',dir+'/%04d.jpg','-i',dir+'/sound.wav','-t','58','-c:v','libx264','-crf','16','-preset','veryfast','-threads','6','-pix_fmt','yuv420p','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',output],{stdio:'inherit'})
 execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt,channels,duration',output],{stdio:'inherit'})
 console.log(path.resolve(output))
}
