import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel collaudo.');
const campaign=join(resolve(process.argv[2]||'dist-staging'),'campagna');
const water=join(campaign,'citta','acqua'), cfgFile=join(water,'city.json'), cssFile=join(campaign,'territorio.css');
const cfg=JSON.parse(await readFile(cfgFile,'utf8'));
const css=await readFile(cssFile,'utf8');
if(cfg.id!=='acqua'||!css.includes('Acqua: edifici ridisegnati')||css.includes('Acqua, infrastrutture portuali'))throw Error('Tavola Acqua non pronta per il porto.');
const port={salvage:[15.1,81.7,27.7,18],
            shop:[21.1,59.7,32.4,14.7],
            landmark:[81.9,68.05,26.8,16.9]};
if(!Object.keys(port).every(id=>cfg.landmarks.some(x=>x.id===id)))throw Error('Inventario porto incompleto.');
const target=join(water,'raccordi','porto');
await mkdir(target,{recursive:true});
await Promise.all(['riva.webp',...Object.keys(port).flatMap(id=>['rovina','restauro'].map(state=>id+'-'+state+'.webp'))].map(name=>
   copyFile(new URL('./art/'+name,import.meta.url),join(target,name))));
cfg.background='raccordi/porto/riva.webp';
cfg.landmarks=cfg.landmarks.map(x=>{
  if(!Object.hasOwn(port,x.id))return x;
  const [cx,y,w,h]=port[x.id];
  return {...x,x:cx,y,w,h,art:'raccordi/porto/'+x.id+'-rovina.webp',restoredArt:'raccordi/porto/'+x.id+'-restauro.webp'};
});
await writeFile(cfgFile,JSON.stringify(cfg)+'\n');
await writeFile(cssFile,css+'\n'+(await readFile(new URL('./porto.css',import.meta.url),'utf8')));
