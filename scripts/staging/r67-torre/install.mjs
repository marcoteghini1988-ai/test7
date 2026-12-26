import {readFile, writeFile, copyFile} from 'node:fs/promises';
import {resolve, join, basename} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const pack=resolve(process.argv[2]||'.');
if(!/stag|collaud/i.test(basename(pack)))throw Error('R67 torre: destinazione non di collaudo.');
const room=join(pack,'fulmine','torre'),file=join(room,'scene.js'),style=join(room,'scene.css');
let js=await readFile(file,'utf8');
if(js.includes('custode-r67-'))throw Error('R67 Torre già applicato');
const one=(before,after)=>{if(js.split(before).length!==2)throw Error('R67 Torre: aggancio non univoco '+before.slice(0,120));js=js.replace(before,()=>after)};
one("art:'piano-terra',floor:'Piano terra'", "art:'piano-terra-r67',floor:'Piano terra'");
for(const [before,after] of [['ritratto-1','ritratto-r67-0'],['ritratto-2','ritratto-r67-1'],['ritratto-3','ritratto-r67-2'],['vetta-ritratto','ritratto-r67-3']]){
 one("portrait:'"+before+"'","portrait:'"+after+"'");
}
one("const poses=rooms.map((room,i)=>i===3?['vetta-riposo','vetta-lavoro']:['riposo-'+(i+1),'lavoro-'+(i+1)]);","const poses=rooms.map((room,i)=>['custode-r67-'+i,'custode-r67-'+i]);");
// R25 disabled the old animated gesture atlas. Use the finished civil custodians consistently,
// including on the upper floors, preserving the existing dialogue buttons and story.
one("const album=art('gesto-custode-'+i,'tf-presidio-atlante');","const album=art('custode-r67-'+i,'tf-presidio-atlante');");
one("  if(i!==0)album.decode().then(()=>actor.dataset.fluido='1',()=>{});","  // The R67 painted civilian is the visible resident on every floor; no old astronaut atlas.");
// The ground-floor stair continues across the supported gallery into the real first-floor hallway.
// Keep its interactive region on the physical ramp/stair and upper landing, not on the open left gallery.
one("{up:[[57,79],[57,66],[64,58],[71,49],[77,39],[74,33],[64,27],[47,24],[48,20],[72,27],[83,36],[94,39],[95,83]]}","{up:[[56,82],[56,73],[58,65],[65,57],[71,49],[75,41],[76,35],[74,30],[70,26],[69,22],[82,22],[92,28],[95,40],[95,85]]}");
await writeFile(file,js);
await writeFile(style,(await readFile(style,'utf8'))+`
/* R67 · Civilian custodians. Preserve the native floor buttons and painted footing. */
.tf-room button.tf-presenza img.tf-presidio-posa{display:block;object-position:center bottom;transform:none;animation:none}
.tf-room .tf-presenza:not([data-fluido]) .tf-fase{display:none!important}
.tf-room .tf-presenza img.tf-presidio-posa{filter:drop-shadow(.08rem .14rem .13rem #18161380)}
`);
const names=['piano-terra-r67',...[0,1,2,3].flatMap(i=>['custode-r67-'+i,'ritratto-r67-'+i])];
await Promise.all(names.map(n=>copyFile(new URL('./'+n+'.webp',import.meta.url),join(room,n+'.webp'))));
console.log('R67 Torre: supported first-floor gallery, four civil custodians and matching portraits; no gameplay change');
