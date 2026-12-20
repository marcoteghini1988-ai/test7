import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const here=fileURLToPath(new URL('.',import.meta.url));
const build=resolve(process.argv[2]||'dist-staging');
const camp=join(build,'campagna');
const room=(...x)=>join(build,...x);
// Keep inventory keys, reward state, and the ring hint lifecycle untouched.
for(const [id,file,name] of [
 ['luce',room('campagna','specchi','casa.js'),'Luce'],
 ['fulmine',room('fulmine','torre','scene.js'),'Fulmine']
]){
 const before=await readFile(file,'utf8');
 const old='Frammento di '+name;
 if(!before.includes(old))throw Error('Nome ricompensa mancante: '+name);
 const newText=before.replaceAll(old,'Gemma di '+name)
  .replaceAll('Raccogli il frammento di','Raccogli la gemma di')
  .replaceAll('Hai raccolto il frammento e','Hai raccolto la gemma e')
  .replaceAll('Frammento e indizio','Gemma e indizio');
 await copyFile(join(here,id+'.webp'),join(camp,'anello-cripta',id+'.webp'));
 await writeFile(file,newText);
}
const css=room('campagna','specchi','casa.css');
await writeFile(css,(await readFile(css,'utf8'))+`
.luce-specchi-2040 .specchi-indizio{height:14%;width:18%;object-fit:contain;filter:drop-shadow(0 3px 6px #52422e9c) drop-shadow(0 0 11px #fff3bd89)}
`);
