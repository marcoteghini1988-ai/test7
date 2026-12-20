import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const p=join(resolve(process.argv[2]||'.'),'src','overhaul');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('HUD: '+a);return s.replace(a,b);};
const patch=async (name,fn)=>{const file=join(p,name);await writeFile(file,fn(await readFile(file,'utf8')));};
await Promise.all([
 patch('ApprovedVillageHome.jsx',s=>one(s,"['shop','arena','hangar','crypt'].includes(panel)?panel:undefined","['shop','arena','hangar','crypt','album'].includes(panel)?panel:undefined")),
 patch('StageCryptCurator.js',s=>one(s,'const height=3.62,width=height*275/768;','const height=4.18,width=height*275/768;')),
 patch('HomeMapPull.css',s=>s+`
/* The stage library, like the other immersive rooms, fills the viewport
   behind the native player indicator. Its real doorway is still used. */
.approved-village-home[data-home-scenica=album] .approved-village-panel:has(.gallery){inset:0;border:0;border-radius:0}
.approved-village-home[data-home-scenica=album] .gallery button.library-return.return-door.eclissi-room-return-corner:not([hidden]){
 top:calc(var(--thread-inset) + 7px)!important;
}
`)
]);
