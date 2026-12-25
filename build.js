import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const files=['shared/config','shared/physics','shared/combat','shared/characters','shared/rival','shared/simulation',
 'client/audio','client/art','client/effects','client/world','client/renderer','client/demo','client/settings','client/network','client/rooms','client/hangar','client/screens','client/abilityIcons','client/interface','client/uiAudio','client/hud','client/main']
const js=files.map(p=>read(p+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
new Function(js)
const css=['ui','style','hud','rooms'].map(n=>read('client/'+n+'.css')).join('\n').replace(/url\((fonts\/[^)]+)\)/g,(_,path)=>'url(data:font/woff2;base64,'+readFileSync('client/'+path).toString('base64')+')')
const html=read('client/index.html').replace(/(<link rel="stylesheet"[^>]*>)+/,()=>'<style>'+css+'</style>').replace('<script type="module" src="./main.js"></script>',()=>'<script type="module">\n'+js+'\n</script>')
for(const file of ['Fracture.html','Corewake.html'])writeFileSync(file,html)
