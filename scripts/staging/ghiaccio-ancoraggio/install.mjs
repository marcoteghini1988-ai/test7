import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

if (process.env.ECLISSI_STAGE_ONLY !== '1') throw Error('Ghiaccio: solo collaudo');
const camp = join(resolve(process.argv[2] || 'dist-staging'), 'campagna');
const city = join(camp, 'citta', 'ghiaccio');
const cfgPath = join(city, 'city.json');
const cfg = JSON.parse(await readFile(cfgPath,'utf8'));
const plans = JSON.parse(await readFile(new URL('./pianta.json', import.meta.url), 'utf8'));
if (cfg.id !== 'ghiaccio' || cfg.landmarks.length !== 7 || cfg.opponents.length !== 9) throw Error('Inventario di Ghiaccio inatteso');
const dir = 'art/volumi-20261222';
await mkdir(join(city, dir), {recursive:true});
// Distances were measured from feet on the illustrated terraces, not roof tops.
// y is still the clickable object's ground contact; only the silhouette rises.
const dimensions = {production:[17.2,38,28,12.4],landmark:[78,39.9,27,13.3],workshop:[22,70.1,37.5,15],shop:[73.5,56,31,12.8],locks:[15.1,48.5,28.5,11.8],salvage:[66,83.8,36,14]};
for(const item of cfg.landmarks){
  const p = plans[item.id];
  if(!p){
    // Retain the actual arena model and both matching interiors; only its
    // floor-contact layer changes to sit into the existing rock shelf.
    if(item.id==='arena'&&item.volume){
      await copyFile(new URL('./art/arena-terreno.webp',import.meta.url),join(city,dir,'arena-terreno.webp'));
      for(const layers of Object.values(item.volume.states)){
        const ground=layers.find(layer=>layer.ground&&layer.w===746&&layer.h===98);
        if(ground) ground.src=dir+'/arena-terreno.webp';
      }
    }
    continue;
  }
  const [x,y,w,h] = dimensions[item.id];
  const states = item.id === 'production' ? ['ruin','1','2','3'] : ['ruin','1'];
  const part=(name,x,y,w,h,z,ground=false)=>({src:dir+'/'+name+'.webp',x,y,w,h,z, ...(ground?{ground:true}:{})});
  const ground=part(item.id+'-suolo',0,0,p.w,p.h,0,true);
  for(const name of ['suolo',...states]){
    const f=item.id+'-'+name+'.webp';
    await copyFile(new URL('./art/'+f,import.meta.url),join(city,dir,f));
  }
  Object.assign(item,{x,y,w,h,art:dir+'/'+item.id+'-ruin.webp',restoredArt:dir+'/'+item.id+'-1.webp',volume:{w:p.w,h:p.h,states:Object.fromEntries(states.map(state=>[state,[ground,part(item.id+'-'+state,p.left,p.top,p.width,p.height,.52)]]))}});
}
await writeFile(cfgPath,JSON.stringify(cfg,null,2)+'\n');
const css=join(camp,'territorio.css');
await writeFile(css,await readFile(css,'utf8')+'\n'+await readFile(new URL('./ghiaccio.css',import.meta.url),'utf8'));
