import {mkdir,cp,readFile,writeFile,access} from 'node:fs/promises';
import {join,resolve} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo collaudo');
const root=resolve(process.argv[2]||'dist-staging'),camp=join(root,'campagna'),dir='art/citta-r3-22';
const from=new URL('./',import.meta.url),meta=JSON.parse(await readFile(new URL('layout.json',from),'utf8'));
for(const slug of ['metallo','vento']){
 const city=join(camp,'citta',slug),file=join(city,'city.json'),cfg=JSON.parse(await readFile(file,'utf8'));
 if(cfg.id!==slug||cfg.landmarks.length!==7||cfg.opponents.length!==9)throw Error('Inventario inatteso '+slug);
 await mkdir(join(city,dir),{recursive:true});await cp(new URL(`art/${slug}/`,from),join(city,dir),{recursive:true});
 const volume=JSON.parse(await readFile(new URL(`${slug}-arena.json`,from),'utf8'));
 for(const row of cfg.landmarks){
  if(!meta[slug][row.id])throw Error('Missing layout '+row.id);
  [row.x,row.y,row.w,row.h]=meta[slug][row.id];
  if(row.id==='arena')Object.assign(row,{art:dir+'/arena-ruin.webp',restoredArt:dir+'/arena-1.webp',volume});
  if(slug==='metallo'&&row.id==='landmark'){
   const terminal=JSON.parse(await readFile(new URL('metallo-terminal.json',from),'utf8'));
   Object.assign(row,{name:'Terminale Merci della Darsena',description:'Dalle banchine alla ferrovia: il terminale coordina il trasferimento delle leghe attraverso il proprio carroponte interno.',art:dir+'/terminal-ruin.webp',restoredArt:dir+'/terminal-1.webp',volume:terminal});
  }
 }
 if(slug==='vento'){cfg.background=dir+'/terrain.webp';cfg.wideBackground=cfg.background;const trail=[[15,91],[31,81],[20,72],[35,64],[53,59],[42,50],[59,41],[44,34],[65,35]];cfg.opponents.forEach((v,i)=>{[v.x,v.y]=trail[i];});}
 await writeFile(file,JSON.stringify(cfg,null,2)+'\n');
}
const css=join(camp,'territorio.css');await writeFile(css,(await readFile(css,'utf8'))+'\n'+await readFile(new URL('depth.css',from),'utf8'));
const arena=join(camp,'arene-elementali');await cp(new URL('arena/',from),arena,{recursive:true});
const names=join(camp,'edifici.js');let n=await readFile(names,'utf8');for(const [a,b] of Object.entries({'Canal Crane':'Dock Freight Terminal','Kanalkran':'Hafen-Frachtterminal','Grúa del Canal':'Terminal de Carga del Puerto','Pont roulant du canal':'Terminal de fret du port','运河起重机':'港口货运站'})){if(!n.includes(a))throw Error('Missing local name '+a);n=n.replace(a,b)}await writeFile(names,n);
