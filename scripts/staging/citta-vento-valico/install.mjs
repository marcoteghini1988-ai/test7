import {readFile, writeFile, mkdir, cp, copyFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1') throw Error('Vento: solo collaudo');
const camp=resolve(process.argv[2]||'dist-staging','campagna');
const city=join(camp,'citta','vento');
const file=join(city,'city.json');
const cfg=JSON.parse(await readFile(file,'utf8'));
const map={
  arena:[69,34,41,15],
  production:[29,31.7,30,17],
  landmark:[83,47,24,16],
  shop:[27,46,34,15],
  locks:[22,61.5,31,16],
  workshop:[70,65,41,18],
  salvage:[66,78,40,18]
};
const people=[[33,82],[27,77],[19,70],[36,65],[52,60],[55,52],[41,45],[55,37],[60,29]];
if(cfg.id!=='vento'||cfg.landmarks.length!==7||cfg.opponents.length!==9||!cfg.landmarks.every(i=>map[i.id]))throw Error('Inventario Vento inatteso');
const dir=join(city,'valico');
await mkdir(dir,{recursive:true});
await cp(new URL('./art/',import.meta.url),dir,{recursive:true});
await copyFile(new URL('./motion.js',import.meta.url),join(city,'motion.js'));
cfg.background='valico/valico.webp';
cfg.wideBackground=cfg.background;
delete cfg.foreground;
cfg.landmarks=cfg.landmarks.map(item=>{
  const {volume,...kept}=item;
  const [x,y,w,h]=map[item.id];
  return {...kept,x,y,w,h,art:'valico/'+item.id+'-rovina.webp',restoredArt:'valico/'+item.id+'-restauro.webp'};
});
cfg.opponents=cfg.opponents.map((p,i)=>({...p,x:people[i][0],y:people[i][1]}));
await writeFile(file,JSON.stringify(cfg,null,2)+'\n');
