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
  arena:[24,23.5,35,12], locks:[81,28.5,20,11],
  production:[21,40,35,13], workshop:[79,49,31,15],
  shop:[21.1,59.7,32.4,14.7], landmark:[78,66.5,31,12],
  salvage:[15.1,81.7,27.7,18]
};
if(!Object.keys(port).every(id=>cfg.landmarks.some(x=>x.id===id)))throw Error('Inventario porto incompleto.');
const target=join(water,'raccordi','porto');
await mkdir(target,{recursive:true});
const buildings=['salvage','shop','landmark','arena','production'];
const scenery=['lago','via','ponte','arco','molo','pontile','approdo','palo','barca','traghetto','ruota','schiuma','scia'];
await Promise.all([...scenery,...buildings.flatMap(id=>['rovina','restauro'].map(state=>id+'-'+state))].map(name=>
  copyFile(new URL('./art/'+name+'.webp',import.meta.url),join(target,name+'.webp'))));
cfg.background=cfg.wideBackground='raccordi/porto/lago.webp';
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
const street=[[52,89],[52,81],[51,73],[48,65],[46,57],[48,49],[52,41],[54,33],[50,25]];
cfg.opponents.forEach((person,i)=>{[person.x,person.y]=street[i]});
await writeFile(cfgFile,JSON.stringify(cfg)+'\n');
await writeFile(cssFile,css+'\n'+await readFile(new URL('./porto.css',import.meta.url),'utf8'));
await copyFile(new URL('./laguna.mjs',import.meta.url),join(water,'motion.js'));
