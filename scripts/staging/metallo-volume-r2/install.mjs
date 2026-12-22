import {mkdir,cp,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo collaudo.');
const slug='metallo',name='art/volumi-metallo-r2-22';
const camp=resolve(process.argv[2]||'dist-staging','campagna'),city=join(camp,'citta',slug),f=join(city,'city.json');
const cfg=JSON.parse(await readFile(f,'utf8')),m=JSON.parse(await readFile(new URL('./pianta.json',import.meta.url),'utf8'));
if(cfg.id!==slug||cfg.landmarks.length!==7||cfg.opponents.length!==9||!cfg.landmarks.every(x=>m[x.id]))throw Error('Inventario citta inatteso: '+slug);
const dir=join(city,name);await mkdir(dir,{recursive:true});await cp(new URL('./art/',import.meta.url),dir,{recursive:true});
for(const x of cfg.landmarks){const p=m[x.id];[x.x,x.y,x.w,x.h]=p.placement;x.art=name+'/'+x.id+'-ruin.webp';x.restoredArt=name+'/'+x.id+'-1.webp';x.volume=p.volume;}
await writeFile(f,JSON.stringify(cfg,null,2)+'\n');
const css=join(camp,'territorio.css');await writeFile(css,(await readFile(css,'utf8'))+`
/* Native 2.5D architecture: independently painted foundation/structure/facade/roof/cowling. */
#app[data-citta="metallo"][data-scena="citta"] .edificio[data-volume]::before{content:none}
#app[data-citta="metallo"] .edificio[data-volume][aria-pressed=true] .volume-corpo{transform:translateY(-3.1%) scale(1.025);filter:brightness(1.06) drop-shadow(0 3px 2px #141d2070);}
#app[data-citta="metallo"] .edificio[data-volume][aria-pressed=true] .volume-corpo img{transform:translate(calc(var(--quota) * -.5cqw),calc(var(--quota) * .3cqw));}
#app[data-citta="metallo"] .edificio[data-volume] .volume-corpo{transition:transform .28s ease,filter .28s ease;}
@media(prefers-reduced-motion:reduce){#app[data-citta="metallo"] .volume-corpo{transition:none!important}}
`);
