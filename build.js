import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8').replace(/^\uFEFF/,'')
const files=['shared/config','shared/physics','shared/combat','shared/characters','shared/rival','shared/simulation',
 'client/audio','client/art','client/effects','client/world','client/renderer','client/demo','client/settings','client/network','client/rooms','client/hangar','client/screens','client/abilityIcons','client/interface','client/uiAudio','client/hud','client/main']
const js=files.map(p=>read(p+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
new Function(js)
const styles=['ui','style','hud','rooms'].map(n=>read('client/'+n+'.css')).join('\n')
const css=styles.replace(/url\((fonts\/[^)]+)\)/g,(_,path)=>'url(data:font/woff2;base64,'+readFileSync('client/'+path).toString('base64')+')')
const html=read('client/index.html').replace(/(<link rel="stylesheet"[^>]*>)+/,()=>'<style>'+css+'</style>').replace('<script type="module" src="./main.js"></script>',()=>'<script type="module">\n'+js+'\n</script>')
for(const file of ['Fracture.html','Corewake.html'])writeFileSync(file,html)
mkdirSync('dist',{recursive:true})
cpSync('client/fonts','dist/fonts',{recursive:true})
writeFileSync('dist/main.js',js)
writeFileSync('dist/game.css',styles)
writeFileSync('dist/index.html',read('client/index.html').replace(/(<link rel="stylesheet"[^>]*>)+/,'<link rel="stylesheet" href="/game.css">'))
console.log('Built dist/index.html, main.js, game.css and fonts')
