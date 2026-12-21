import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
const campaign=join(resolve(process.argv[2]||'dist-staging'),'campagna');
const water=join(campaign,'citta','acqua'), cfgFile=join(water,'city.json'), cssFile=join(campaign,'territorio.css');
const cfg=JSON.parse(await readFile(cfgFile,'utf8'));
const css=await readFile(cssFile,'utf8');
if(cfg.id!=='acqua'||!css.includes('Acqua: edifici ridisegnati')||css.includes('Acqua, infrastrutture portuali'))throw Error('Tavola Acqua non pronta per il porto.');
// Centro x, soglia y, larghezza e altezza dei sette pulsanti, in % della scena.
const port={
  arena:[75,22.7,24,12], locks:[76,37.1,19.5,9],
  production:[23.8,34.6,29,11], workshop:[74,51.5,24.5,11],
  shop:[28.3,51.2,22.5,10], landmark:[73.5,69.6,26,12],
  salvage:[26,74.4,25.5,12]
};
if(!Object.keys(port).every(id=>cfg.landmarks.some(x=>x.id===id)))throw Error('Inventario porto incompleto.');
const target=join(water,'raccordi','porto');
await mkdir(target,{recursive:true});
const buildings=['salvage','shop','landmark','arena','production','locks','workshop'];
const scenery=['valle','scivolo','ruota','schiuma'];
await Promise.all([...scenery,...buildings.flatMap(id=>['rovina','restauro'].map(state=>id+'-'+state))].map(name=>
  copyFile(new URL('./alpe/'+name+'.webp',import.meta.url),join(target,name+'.webp'))));
cfg.background=cfg.wideBackground='raccordi/porto/valle.webp';
delete cfg.foreground;
cfg.landmarks=cfg.landmarks.map(x=>{
  const [cx,y,w,h]=port[x.id];
  const item={...x,x:cx,y,w,h};
  if(buildings.includes(x.id)){
    item.art='raccordi/porto/'+x.id+'-rovina.webp';
    item.restoredArt='raccordi/porto/'+x.id+'-restauro.webp';
  }
  return item;
});
// I nove incontri restano sulla via e non si sovrappongono alle porte.
const street=[[44,89],[47,81],[49,74],[47,65],[49,57],[49,49],[48,41],[52,33],[51,25]];
cfg.opponents.forEach((person,i)=>{[person.x,person.y]=street[i]});
await writeFile(cfgFile,JSON.stringify(cfg)+'\n');
await writeFile(cssFile,css+'\n'+await readFile(new URL('./porto.css',import.meta.url),'utf8'));
await copyFile(new URL('./fiume.mjs',import.meta.url),join(water,'motion.js'));
