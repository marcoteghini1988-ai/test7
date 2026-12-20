import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Architettura di Luce: '+a.slice(0,125));return s.replace(a,()=>b);};
const folder=join(root,'campagna','citta','luce'),json=join(folder,'city.json'), controller=join(root,'campagna/territorio.js'), css=join(root,'campagna/territorio.css');
const city=JSON.parse(await readFile(json,'utf8'));
if(city.id!=='luce'||!city.landmarks.find(x=>x.id==='workshop')?.art.startsWith('art/officina-lenti-'))throw Error('Serve la città con Officina approvata');
const schema=JSON.parse(await readFile(new URL('./dimensioni.json',import.meta.url),'utf8'));
const items=['shop','locks','salvage'];
for(const id of items){
 const b=city.landmarks.find(x=>x.id===id);if(!b)throw Error(id);
 const {w,h,split,geometry}=schema[id];
 const file=(state,slice='')=>'art/forgia-luce-'+id+'-'+state+slice+'.webp';
 const parts=state=>[
  {src:file(state,'-tetto'),x:0,y:0,w,h:split+6,z:0},
  {src:file(state,'-corpo'),x:0,y:split,w,h:h-split,z:0}
 ];
 Object.assign(b,{art:file('ruin'),restoredArt:file('restored'),volume:{w,h,states:{ruin:parts('ruin'),1:parts('restored')}}});
 await mkdir(join(folder,'art'),{recursive:true});
 for(const state of ['ruin','restored'])for(const slice of ['','-tetto','-corpo']){
  const name=file(state,slice);await copyFile(new URL('./'+name,import.meta.url),join(folder,name));
 }
}
let s=await readFile(controller,'utf8');
const anchor="     if(id===slug&&/^art\\/[a-zA-Z0-9_/-]+\\.webp$/.test(file))";
s=one(s,anchor,"     if(id==='luce'&&slug==='luce'&&/^art\\/forgia-luce-(?:shop|locks|salvage)-(?:ruin|restored)(?:-(?:tetto|corpo))?\\.webp$/.test(file))return u.href;\n".replace('\\n','\n')+anchor);
s=one(s,"         const setting=geometry[item.id];if(!setting)return item;",
 "         const rev="+JSON.stringify(Object.fromEntries(items.map(id=>[id,schema[id].geometry])))+";\n         const setting=rev[item.id]||geometry[item.id];if(!setting)return item;");
await copyFile(new URL('./luce-terreno-valle-finale.webp',import.meta.url),join(root,'campagna','luce-terreno-valle-finale.webp'));
s=one(s,"new URL('./luce-terreno-valle.webp',location.href)", "new URL('./luce-terreno-valle-finale.webp',location.href)");
const revere=`
/* Arena conserva la sagoma di mappa; il portale, non la sfera, deve attirare per primo. */
#app[data-citta=luce] [data-edificio=arena] img[src*="arena-sfera-"]{scale:.82;transform-origin:50% 82%;filter:saturate(.6) brightness(.88)}
`;
await Promise.all([writeFile(controller,s),writeFile(json,JSON.stringify(city,null,2)+'\n'),writeFile(css,(await readFile(css,'utf8'))+revere)]);
