import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
const campaign=join(resolve(process.argv[2]||'dist-staging'),'campagna');
const water=join(campaign,'citta','acqua'), cfgFile=join(water,'city.json'), cssFile=join(campaign,'territorio.css');
const cfg=JSON.parse(await readFile(cfgFile,'utf8'));
const css=await readFile(cssFile,'utf8');
if(cfg.id!=='acqua'||!css.includes('Acqua: edifici ridisegnati')||css.includes('Acqua, infrastrutture portuali'))throw Error('Tavola Acqua non pronta per il porto.');
// Rettangoli registrati sul master 900×1200, esclusi i basamenti fissi.
const port={
  arena:[491,158,388,133], production:[133,243,276,177],
  locks:[586,326,241,113], shop:[116,479,296,162],
  workshop:[496,438,354,215], salvage:[99,726,314,173],
  landmark:[519,640,375,207]
};
if(!Object.keys(port).every(id=>cfg.landmarks.some(x=>x.id===id)))throw Error('Inventario porto incompleto.');
const target=join(water,'raccordi','porto');
await mkdir(target,{recursive:true});
const buildings=['salvage','shop','landmark','arena','production','locks','workshop'];
for(const name of ['valle','ruota','schiuma']){
  await copyFile(new URL('./alpe/'+name+'.webp',import.meta.url),join(target,name+'.webp'));
}
const scenery=['fondazioni','alveo','corrente'];
await Promise.all([...scenery,...buildings.flatMap(id=>['rovina','restauro'].map(state=>id+'-'+state))].map(name=>
  copyFile(new URL('./borgo/'+name+'.webp',import.meta.url),join(target,name+'.webp'))));
cfg.background=cfg.wideBackground='raccordi/porto/valle.webp';
delete cfg.foreground;
cfg.landmarks=cfg.landmarks.map(x=>{
  const [left,top,width,height]=port[x.id];
  // I margini trasparenti delle tavole non intercettano i tocchi sulla strada.
  const pad=width*.105;
  const item={...x,x:(left+width/2)/9,y:(top+height)/12,w:(width-2*pad)/9,h:height/12};
  if(buildings.includes(x.id)){
    item.art='raccordi/porto/'+x.id+'-rovina.webp';
    item.restoredArt='raccordi/porto/'+x.id+'-restauro.webp';
  }
  return item;
});
// I nove incontri restano sulla via e non si sovrappongono alle porte.
const street=[[44,89],[47,81],[49,74],[49,65],[49,57],[49,49],[49,41],[52,33],[51,25]];
cfg.opponents.forEach((person,i)=>{[person.x,person.y]=street[i]});
await writeFile(cfgFile,JSON.stringify(cfg)+'\n');
await writeFile(cssFile,css+'\n'+await readFile(new URL('./porto.css',import.meta.url),'utf8'));
await copyFile(new URL('./fiume.mjs',import.meta.url),join(water,'motion.js'));
