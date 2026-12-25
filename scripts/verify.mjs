import {execFileSync,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const file='Corewake-Trailer-Final.mp4'
const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file]))
const v=streams.find(x=>x.codec_type==='video'),a=streams.find(x=>x.codec_type==='audio')
assert.deepEqual([v.width,v.height,v.codec_name,v.pix_fmt,v.r_frame_rate,+v.nb_frames,+v.duration],[1920,1080,'h264','yuv420p','60/1',3480,58])
assert.equal(a.codec_name,'aac');assert.equal(a.channels,2);assert.ok(Math.abs(+a.duration-58)<.03)
const dir='trailer-frames'
fs.mkdirSync(dir,{recursive:true})
const frames=[.3,3.5,5,7.6,10.4,16.2,17.6,19.6,21.6,23.6,25.6,27.6,29.6,31.6,33.6,35.6,37.6,38.6,39.6,40.3,42.9,43.6,46.5,47.4,50,51.8,52.85,53.6,55.5,57.99]
const select=frames.map(x=>'eq(n\\,'+Math.floor(x*60)+')').join('+')
execFileSync('ffmpeg',['-v','error','-xerror','-y','-i',file,'-vf','select='+select+',scale=384:216,tile=5x6','-frames:v','1',dir+'/proof.jpg'],{stdio:'inherit'})
const report=spawnSync('ffmpeg',['-hide_banner','-nostats','-xerror','-i',file,'-af','ebur128=peak=true:framelog=verbose','-f','null','-'],{stdio:['ignore','ignore','pipe']})
assert.equal(report.status,0)
const summary=report.stderr.toString().split('Summary:').pop()
console.log('58 seconds / 1080p60 / H.264 + AAC stereo',summary)
const peak=summary.match(/Peak:\s+([-0-9.]+) dBFS/)
if(peak)assert.ok(Number(peak[1])<0)

