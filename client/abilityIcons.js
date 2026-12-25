import {prefs} from './settings.js'
const glyphs=[
 ['M6 4h15v8H6zM10 12v9h4v-9M3 6v4','M6 3h12v6H6zM12 9v7m-4-4 4 5 4-5M2 15l4 4 6 2 6-2 4-4','M12 2 3 6v6l3 5 6 5 6-5 3-5V6zM12 6v11M7 8l5-2 5 2'],
 ['M3 21 18 2l3 1-7 13-6 2zM4 12l8 8','M3 3l10 9L3 21M12 3l10 9-10 9M2 12h5','M4 18 18 4M5 5l14 14M13 3l5 1 1 5M5 14l-1 4 5 1M16 13l6-2'],
 ['M2 8h12v8H2zM14 10h7v4h-7M5 6v12','M2 5l6-2v16l-6 2zM8 3l8 2v16l-8-2M16 5l6-2v16l-6 2','M9 12l3-3 3 3-3 3zM6 6q-6 6 0 12M18 6q6 6 0 12M9 3l3-2 3 2M9 21l3 2 3-2'],
 ['M2 19 22 2 10 18zM3 22l8-1','M10 2v7m0 6v7M2 12h19l-5-5m5 5-5 5M5 7l-3 5 3 5','M3 17l5-11 5 11-5-3zM12 6l5 11M16 6l5 11'],
 ['M3 19l7-7 3 3-7 7zM10 8l2-4 6-2 4 4-2 6-4 2z','M4 16l4-6h8l4 6v4H4zM9 15h6M12 2v5M3 5l4 3M21 5l-4 3','M2 17Q10-8 20 12M13 17a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 20h5'],
 ['M2 12h20M12 2v20M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0','M2 12l16-9M2 12h20M2 12l16 9M2 12l17-5M2 12l17 5','M12 6l-8 6 8 6M4 12h12M18 5l4 7-4 7'],
 ['M3 12q5-12 10 0t9 0M3 16q5-12 10 0t9 0','M21 11a9 9 0 1 1-8-8c9 1 8 14 0 14-7 0-7-9-1-9 4 0 4 5 1 5','M14 2 4 14h7l-1 8 10-13h-7z']
]
export const weapons=['Hammer','Blade','Cannon','Needle','Launcher','Rail shot','Pulse gun']
export function vector(d){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="bevel" stroke-linecap="square"><path d="'+d+'"/></svg>'
}
export const glyph=(id,j)=>vector(glyphs[id][j])
export function keycap(j,primaryOnly=false){
 const k=prefs.keys
 const name=v=>({Mouse0:'LMB',Mouse1:'MMB',Mouse2:'RMB',ShiftLeft:'SHIFT',ShiftRight:'R SHIFT',ControlLeft:'CTRL',ControlRight:'R CTRL'}[v]||v.replace(/^(Key|Digit)/,'').toUpperCase())
 if(primaryOnly){
  const code=j?k['Ability '+j]:k.Attack
  return ({Backspace:'BKSP',CapsLock:'CAPS',ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',ShiftRight:'RSHFT',ControlRight:'RCTRL',AltLeft:'ALT',AltRight:'RALT',PageDown:'PGDN',PageUp:'PGUP',Mouse3:'M4',Mouse4:'M5'}[code]||name(code).replace('NUMPAD','N').slice(0,6))
 }
 return j?[k['Ability '+j],k['Alternate '+j]].map(name).join(' / '):name(k.Attack)
}

// Closed silhouettes for the combat console. The lobby keeps its line artwork.
const solids=[
 ['M2 3h16l4 4v5h-9v10H9V12H2zM5 6v3h2V6z',
 'M5 1h14v6h-5v4h4l-6 6-6-6h4V7H5zM0 12l8 5-5 1zM24 12l-8 5 5 1zM3 22l5-4 4 2 4-2 5 4z',
 'M12 1 22 5v6q0 7-10 12Q2 18 2 11V5zM12 5v14q7-5 7-9V7z'],
 ['M7 13 16 3l7-2-2 7-10 9zM4 11l9 9-2 2-4-4-4 5-2-2 5-5-4-3z',
 'M1 3h6l9 9-9 9H1l9-9zM11 3h5l8 9-8 9h-5l8-9zM0 10h6v4H0z',
 'M2 2l6 2 11 14-2 2L3 7zM22 2l-1 6-6 5-3-4 5-6zM1 18l6-5 3 3-6 6zM17 1l-5 6-2-6zM22 12l-1 5-5-3z'],
 ['M1 7h12v10H1zM14 9h9v6h-9zM4 3h7v3H4zM4 18h6v4H4z',
 'M1 6l6-3v16l-6 3zM9 3l6 2v17l-6-2zM17 5l6-3v17l-6 3z',
 'M12 6l6 6-6 6-6-6zM6 2Q-5 12 6 22l2-3Q1 12 8 5zM18 2l-2 3q7 7 0 14l2 3Q29 12 18 2z'],
 ['M1 18 23 1 11 20l-1-6zM2 22l6-5 1 5z',
 'M9 1h4v7H9zM9 16h4v7H9zM2 10h13V6l8 6-8 6v-4H2zM1 3l6 5H1z',
 'M0 19 7 4l7 15-7-3zM11 4h4l6 15h-4zM18 4h3l3 12z'],
 ['M2 17l6-6 5 5-6 7zM9 9l3-5 7-3 4 4-3 7-5 3z',
 'M1 17l5-7h12l5 7v4H1zM8 14v3h8v-3zM10 1h4v6h-4zM1 5l2-2 5 4-3 2zM23 5l-2-2-5 4 3 2z',
 'M1 16Q6-6 20 6l-2 3Q8 0 4 17zM17 10a6 6 0 1 0 .01 0zM1 20h8v2H1z'],
 ['M1 10h5V5h4V1h4v4h4v5h5v4h-5v5h-4v4h-4v-4H6v-5H1zM9 9v6h6V9z',
 'M1 12 18 1l3 4zM1 12l22-3v6zM1 12l20 7-3 4z',
 'M0 12 11 2v7h7v6h-7v7zM16 2h4l4 10-4 10h-4l4-10z'],
 ['M0 10h5l4-9 5 14 3-8 3 3h4v4h-6l-4 9-5-13-2 4H0z',
 'M23 11C22-3 2-2 1 12c0 14 20 15 20 2 0-9-12-10-13-2 0 5 7 6 8 1-3 2-5-2-2-3 6 0 4 10-3 9C1 18 4 4 13 5q6 0 10 6z',
 'M13 1h8l-7 9h7L8 24l3-10H4z']
]
export function combatGlyph(id,j){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="'+solids[id][j]+'"/></svg>'
}
