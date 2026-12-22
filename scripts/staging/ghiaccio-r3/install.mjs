import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

if (process.env.ECLISSI_STAGE_ONLY !== '1') throw Error('Ghiaccio R3: solo collaudo');
const camp=join(resolve(process.argv[2]||'dist-staging'),'campagna');
const city=join(camp,'citta','ghiaccio');
const path=join(city,'city.json');
const cfg=JSON.parse(await readFile(path,'utf8'));
if(cfg.id!=='ghiaccio'||cfg.landmarks.length!==7||cfg.opponents.length!==9)throw Error('Inventario ghiaccio inatteso');
const dir='art/volumi-ghiaccio-r3';
const plans=JSON.parse(await readFile(new URL('./pianta.json',import.meta.url),'utf8'));
// Anchors are measured at the footprint's front edge on newly illustrated
// level terraces; width increases with depth along the narrower walk.
const positions={
 arena:[45.8,29.9,45,10.8],production:[19.3,37.9,28.7,15.2],
 landmark:[78.2,40.5,30.8,17.2],locks:[17.9,49.5,29.7,14.4],
 shop:[71.2,53.8,32.4,16.3],workshop:[20.9,65.9,36.5,19],
 salvage:[65.2,78.0,41,20]
};
await mkdir(join(city,dir),{recursive:true});
for(const f of await readdir(new URL('./art/',import.meta.url))){
 if(f.endsWith('.webp'))await copyFile(new URL('./art/'+f,import.meta.url),join(city,dir,f));
}
for(const item of cfg.landmarks){
 const [x,y,w,h]=positions[item.id];
 Object.assign(item,{x,y,w,h});
 if(!plans[item.id])continue;
 Object.assign(item,plans[item.id],{art:dir+'/'+item.id+'-ruin.webp',restoredArt:dir+'/'+item.id+'-1.webp'});
}
cfg.background=dir+'/territorio.webp';
cfg.wideBackground=dir+'/largo.webp';
// Old foreground overlay was a series of rock stairs copied from the old terrain;
// do not let it cut through the new foundations.
delete cfg.foreground;
const npc=[[22.9,91],[39.8,55.4],[28.5,80.4],[37,74],[50.1,46.7],[47.4,66],[45.9,58.8],[44.2,36.2],[48.5,32.4]];
cfg.opponents.forEach((op,i)=>{[op.x,op.y]=npc[i]});
await writeFile(path,JSON.stringify(cfg,null,2)+'\n');
const css=join(camp,'territorio.css');
await writeFile(css,await readFile(css,'utf8')+'\n'+await readFile(new URL('./ghiaccio.css',import.meta.url),'utf8'));

// The Fold inner display uses the panorama at 4:5, as Luce already does.
const js=join(camp,'territorio.js');
let code=await readFile(js,'utf8');
if(!code.includes("slug==='luce'?luceWide.matches:wide.matches")) throw Error('Selettore panoramico inatteso');
code=code.replace("slug==='luce'?luceWide.matches:wide.matches","['luce','ghiaccio'].includes(slug)?luceWide.matches:wide.matches").replace("if(slug==='luce')updateAmbient()","if(['luce','ghiaccio'].includes(slug))updateAmbient()");
await writeFile(js,code);
