import {readFile, writeFile, mkdir, copyFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';

if (process.env.ECLISSI_STAGE_ONLY !== '1') throw Error('Città Metallo: collaudo soltanto');
const campaign = join(resolve(process.argv[2] || 'dist-staging'),'campagna');
const city = join(campaign,'citta','metallo');
const cfgFile = join(city,'city.json');
const cfg = JSON.parse(await readFile(cfgFile,'utf8'));
const plan = JSON.parse(await readFile(new URL('./pianta.json',import.meta.url),'utf8'));
const keys = ['arena','locks','production','workshop','shop','landmark','salvage'];
if(cfg.id!=='metallo'||cfg.landmarks.length!==7||cfg.opponents.length!==9||!keys.every(id=>cfg.landmarks.some(x=>x.id===id))) throw Error('Inventario di Metallo inatteso');
const files=['valle.webp','cabina.webp',...keys.flatMap(key=>['rovina','restauro'].map(state=>key+'-'+state+'.webp'))];
const target=join(city,'acciaieria');
await mkdir(target,{recursive:true});
await Promise.all(files.map(name=>copyFile(new URL('./art/'+name,import.meta.url),join(target,name))));
await copyFile(new URL('./motion.js',import.meta.url),join(city,'motion.js'));
cfg.background='acciaieria/valle.webp';
cfg.wideBackground=cfg.background;
delete cfg.foreground;
const desc={
 arena:'Le costole d’acciaio portano il peso delle tribune. Il varco dà sulla piazza delle officine.',
 locks:'Il caveau custodisce le leghe più pregiate dietro una porta blindata.',
 production:'La Fonderia riceve il metallo dal raccordo merci e produce Crediti ed Energia Metallo.',
 workshop:'Sotto il carro di servizio si collocano le macchine madre e di supporto da migliorare.',
 shop:'Le vetrine espongono carte, mazzi e pacchetti Metallo, acquistabili con i crediti locali.',
 landmark:'Il carroponte scarica dalla chiatta le lamiere e le posa sui vagoni diretti alla Fonderia. Dalla cabina si controlla il passaggio fra il molo e i binari.',
 salvage:'Qui si separano i componenti recuperabili dai rottami e si raccolgono le scorte del territorio.'
};
cfg.landmarks=cfg.landmarks.map(item=>{
 const {volume,...kept}=item;
 const [x,y,w,h]=plan.buildings[item.id]||[];
 if(![x,y,w,h].every(Number.isFinite)||x-w/2<0||x+w/2>100||h>y||y>100)throw Error('Posizione non valida: '+item.id);
 const interior=item.id==='landmark'?{interior:'acciaieria/cabina.webp',restoredInterior:'acciaieria/cabina.webp'}:{};
 return {...kept,...interior,x,y,w,h,description:desc[item.id],art:'acciaieria/'+item.id+'-rovina.webp',restoredArt:'acciaieria/'+item.id+'-restauro.webp'};
});
if(plan.people.length!==9)throw Error('Attesi nove sfidanti');
cfg.opponents=cfg.opponents.map((v,i)=>({...v,x:plan.people[i][0],y:plan.people[i][1]}));
await writeFile(cfgFile,JSON.stringify(cfg,null,2)+'\n');
const cssFile=join(campaign,'territorio.css');
const css=await readFile(cssFile,'utf8');
if(css.includes('Metallo: fonderia di valle')) throw Error('Allestimento Metallo già presente');
await writeFile(cssFile,css+'\n'+await readFile(new URL('./acciaieria.css',import.meta.url),'utf8'));
