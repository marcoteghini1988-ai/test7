import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
const campaign=join(resolve(process.argv[2]||'dist-staging'),'campagna');
const water=join(campaign,'citta','acqua'), cfgFile=join(water,'city.json'), cssFile=join(campaign,'territorio.css');
const cfg=JSON.parse(await readFile(cfgFile,'utf8'));
const css=await readFile(cssFile,'utf8');
if(cfg.id!=='acqua'||!css.includes('Acqua: edifici ridisegnati')||css.includes('Acqua, infrastrutture portuali'))throw Error('Tavola Acqua non pronta per il porto.');
// Rettangoli registrati sul master 900×1200, esclusi i basamenti fissi.
const port={"arena":[477,151,411,151],
  "production":[115,219,344,225],
  "locks":[571,309,288,140],
  "shop":[82,480,339,169],
  "workshop":[494,437,354,209],
  "salvage":[87,731,334,189],
  "landmark":[495,673,375,213]};
if(!Object.keys(port).every(id=>cfg.landmarks.some(x=>x.id===id)))throw Error('Inventario porto incompleto.');
const target=join(water,'raccordi','porto');
await mkdir(target,{recursive:true});
const buildings=['salvage','shop','landmark','arena','production','locks','workshop'];
for(const name of ['valle','schiuma']){
  await copyFile(new URL('./alpe/'+name+'.webp',import.meta.url),join(target,name+'.webp'));
}
const volume=JSON.parse(await readFile(new URL('./sezioni/volumi.json',import.meta.url),'utf8'));
await mkdir(join(water,'art','strati'),{recursive:true});
await copyFile(new URL('./sezioni/sorgente.mp4',import.meta.url),join(target,'sorgente.mp4'));
for(const id of buildings){
  for(const parts of Object.values(volume[id].states)){
    for(const {src} of parts){
      await copyFile(new URL('./sezioni/'+src.split('/').pop(),import.meta.url),join(water,src));
    }
  }
}
const scenery=['fondazioni','alveo','pale','axle','shaft'];
await Promise.all([...scenery,...buildings.flatMap(id=>['rovina','restauro'].map(state=>id+'-'+state))].map(name=>
  copyFile(new URL((name==='fondazioni'||name.startsWith('arena-')||name.startsWith('landmark-')?'./sezioni/':'./ansa/')+name+'.webp',import.meta.url),join(target,name+'.webp'))));
cfg.background=cfg.wideBackground='raccordi/porto/valle.webp';
delete cfg.foreground;
cfg.landmarks=cfg.landmarks.map(x=>{
  const [left,top,width,height]=port[x.id];
  // I margini trasparenti delle tavole non intercettano i tocchi sulla strada.
  const pad=width*.14;
  const item={...x,x:(left+width/2)/9,y:(top+height)/12,w:(width-2*pad)/9,h:height/12};
  if(buildings.includes(x.id)){
    item.volume=volume[x.id];
    // Immagine di riserva per browser senza container units o in caso di errore di rete.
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
// I soli strati nuovi del collaudo Acqua non esistono nel catalogo ufficiale.
// Conserva i controlli di readVolume e il percorso di tutti gli altri territori.
const loader=join(campaign,'territorio.js');
const source=await readFile(loader,'utf8');
const marker='if(id===slug&&/^art';
if(source.split(marker).length!==2)throw Error('Risolutore delle immagini inatteso');
const local="if(id==='acqua'&&slug===id&&file.startsWith('art/strati/'))return u.href;";
await writeFile(loader,source.replace(marker,local+'\n     '+marker));
