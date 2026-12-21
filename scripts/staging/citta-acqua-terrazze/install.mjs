import {readFile,writeFile,mkdir,copyFile,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';

if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
const root=resolve(process.argv[2]||'dist-staging'), folder=join(root,'campagna');
const configPath=join(folder,'citta','acqua','city.json'), cssPath=join(folder,'territorio.css');
const stone=join(folder,'citta','acqua','raccordi'), facades=join(stone,'edifici');
const cfg=JSON.parse(await readFile(configPath,'utf8'));
if(cfg.id!=='acqua')throw Error('Configurazione Acqua non trovata.');
const sites={
 arena:      [24.9,23.8,36.4,17.4],
 locks:      [82.4,30.7,18.9,10.15],
 production: [20.1,40.5,35.6,17.5],
 workshop:   [77.8,49.3,31.9,16.3],
 shop:       [21,57.8,31.7,14.4],
 landmark:   [80.8,66.85,27.8,16.4],
 salvage:    [15.35,75.9,25.1,13.6],
};
if(cfg.landmarks.length!==Object.keys(sites).length||cfg.landmarks.some(x=>!Object.hasOwn(sites,x.id)))throw Error('Inventario Acqua inatteso.');
const docCss=await readFile(cssPath,'utf8');
if(docCss.includes('Acqua: edifici ridisegnati'))throw Error('Ridisegno Acqua già installato.');
const stageSheets=Object.keys(sites).flatMap(id=>['rovina','restauro'].map(state=>id+'-'+state+'.webp'));
const steps=['conchiglia','mercato','rimessa'].map(id=>'soglia-'+id+'.webp');
const available=new Set();
for(const name of stageSheets){
 await access(new URL('./art/'+name,import.meta.url));
 available.add(name);
}
const raccordi=await readFile(new URL('./terrazze.css',import.meta.url),'utf8');
const redesign=await readFile(new URL('./facciate.css',import.meta.url),'utf8');
await mkdir(facades,{recursive:true});
await Promise.all([
 ...steps.map(name=>copyFile(new URL('./art/'+name,import.meta.url),join(stone,name))),
 ...[...available].map(name=>copyFile(new URL('./art/'+name,import.meta.url),join(facades,name))),
]);
cfg.landmarks=cfg.landmarks.map(x=>{
 const [cx,y,w,h]=sites[x.id];
 if(!available.has(x.id+'-rovina.webp')||!available.has(x.id+'-restauro.webp'))return x;
 const {volume,...item}=x;
 return {...item,x:cx,y,w,h,art:'raccordi/edifici/'+x.id+'-rovina.webp',restoredArt:'raccordi/edifici/'+x.id+'-restauro.webp'};
});
await writeFile(configPath,JSON.stringify(cfg)+'\n');
await writeFile(cssPath,docCss+(docCss.includes('Acqua: sette appoggi')?'':'\n'+raccordi)+'\n'+redesign);
