import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';

if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
const root=resolve(process.argv[2]||'dist-staging');
const folder=join(root,'campagna');
const configPath=join(folder,'citta','acqua','city.json');
const cssPath=join(folder,'territorio.css');
const stone=join(folder,'citta','acqua','raccordi');
const cfg=JSON.parse(await readFile(configPath,'utf8'));
if(cfg.id!=='acqua')throw Error('Configurazione Acqua non trovata.');

const sites={
 // Percentages are measured in the original valley, directly on the paved/reinforced terrace.
 // x, finished threshold y, silhouette width, hit-area height.
 arena:      [24.9,23.8,36.4,17.4],
 locks:      [82.4,30.7,18.9,10.15],
 production: [20.1,40.5,35.6,17.5],
 workshop:   [77.8,49.05,29.3,16.0],
 shop:       [21.0,57.8,31.7,14.4],
 landmark:   [80.8,66.85,27.8,16.4],
 salvage:    [14.85,75.9,23.3,13.6],
};
if(cfg.landmarks.length!==Object.keys(sites).length||cfg.landmarks.some(x=>!Object.hasOwn(sites,x.id)))throw Error('Geometria Acqua: inventario degli edifici cambiato.');
cfg.landmarks=cfg.landmarks.map(x=>{const [cx,y,w,h]=sites[x.id];return {...x,x:cx,y,w,h};});
await writeFile(configPath,JSON.stringify(cfg)+'\n');
const css=await readFile(new URL('./terrazze.css',import.meta.url),'utf8');
if((await readFile(cssPath,'utf8')).includes('Acqua: sette appoggi'))throw Error('Geometria Acqua già installata.');
await mkdir(stone,{recursive:true});
await Promise.all(['conchiglia','mercato','rimessa'].map(id=>{
  const name='soglia-'+id+'.webp';
  return copyFile(new URL('./art/'+name,import.meta.url),join(stone,name));
}));
await writeFile(cssPath,(await readFile(cssPath,'utf8'))+'\n'+css);
