import fs from 'node:fs'
export const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'').replaceAll('\r','')
export function teamPreview(source){
 const marker='if(g.peer)control(g,d,g.peer,dt)'
 if(!source.includes(marker))throw Error('Update the team input hook for this build.')
 return source.replace(marker,marker.replace(')control','){control')+`
  for(const [i,e] of (g.extra||[]).entries())if(e.hp)control(g,e,g.commands[i],dt)
 }`).replace('const lost=e=>!e.hp||','const lost=e=>(!e.hp&&!g.extra?.some(q=>q.team===e.team&&q.hp))||')
}
export function audit(){
 const sim=['config','physics','combat','characters','rival','simulation'].map(n=>read('shared/'+n+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
 return new Function(teamPreview(sim)+`
 const enter=()=>{},particles=[];let freeze,shake;function impact(g){g.events=[]}
 `+read('scripts/scenes.js')+`
 return filmCuts.slice(0,-1).map(([start,tag,id],j)=>{
 if(id===undefined)return {tag,start,events:[]}
 loadCut(j);let g;for(let f=0;f<(filmCuts[j+1][0]-start)*60;f++)g=advance(f)
 const pilots=[g.p,g.d,...(g.extra||[])].map(q=>[Math.round(q.x),Math.round(q.y),q.hp])
 const log=eventsLog.filter(e=>['cast','parry','break','slam','pulse','blocked'].includes(e.type)).map(e=>e.frame+':'+(e.cue??e.type))
 return {start,tag,pilots,cores:g.gems.map(q=>q.hp),end:g.end,log,events:eventsLog}
 })`)()
}


