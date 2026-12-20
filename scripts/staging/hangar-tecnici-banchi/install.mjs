import {readFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const src=join(resolve(process.argv[2]||'.'),'src','overhaul');
const jsx=join(src,'HangarTecniciLocali.jsx');
if(!(await readFile(jsx,'utf8')).includes('Controlla sulla console'))throw Error('Addetti originali mancanti');
const art=join(src,'hangar-tecnici');await mkdir(art,{recursive:true});
await Promise.all([
 copyFile(new URL('./actor.jsx',import.meta.url),jsx),
 copyFile(new URL('./actor.css',import.meta.url),join(src,'HangarTecniciLocali.css')),
 ...['tessa','rafi','nora'].map(k=>copyFile(new URL('./'+k+'-banco.webp',import.meta.url),join(art,k+'-banco.webp')))
]);
