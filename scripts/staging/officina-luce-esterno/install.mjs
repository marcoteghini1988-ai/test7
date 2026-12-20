import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const b=(state,part='')=>'art/officina-lenti-'+state+part+'.webp';
const parts=state=>[
 {src:b(state,'-tetto'),x:0,y:0,w:700,h:185,z:0},
 {src:b(state,'-corpo'),x:0,y:179,w:700,h:231,z:0}
];
const home=join(root,'campagna/citta/luce'),cityfile=join(home,'city.json');
const city=JSON.parse(await readFile(cityfile,'utf8'));
const workshop=city.landmarks.filter(x=>x.id==='workshop');
if(city.id!=='luce'||workshop.length!==1)throw Error('Officina delle Lenti non identificata.');
Object.assign(workshop[0],{art:b('ruin'),restoredArt:b('restored'),volume:{w:700,h:410,states:{ruin:parts('ruin'),1:parts('restored')}}});
await mkdir(join(home,'art'),{recursive:true});
await Promise.all([
 ...['ruin','restored'].flatMap(state=>['','-tetto','-corpo'].map(part=>{
  const path=b(state,part);return copyFile(new URL('./'+path,import.meta.url),join(home,path));
 })),
 writeFile(cityfile,JSON.stringify(city,null,2)+'\n')
]);
console.log('Nuova facciata nativa Officina delle Lenti (rovina e restaurata).');
