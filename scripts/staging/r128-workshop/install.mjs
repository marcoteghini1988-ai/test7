import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {resolve,join,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const stage=resolve(process.argv[2]||'dist-staging'),src=dirname(fileURLToPath(import.meta.url));
if(!/stag|collaud/i.test(basename(stage)))throw Error('Solo collaudo');
const home=join(stage,'collaudo/officine/crew-r55'),path=join(home,'crew.mjs');
let s=readFileSync(path,'utf8');
const a=`function atlas(model){
 if(!cache.has(model)){
  const img=new Image();img.src=new URL('./tecnico-'+model+'.webp',import.meta.url).href;
  cache.set(model,img.decode().then(()=>img).catch(err=>{cache.delete(model);console.warn('Tecnico non disponibile',model,err);return null;}));
 }
 return cache.get(model);
}`;
const b=`function atlas(model,city,side){
 const key=city+'-'+side;
 if(!cache.has(key)){
  const local=new Image();local.src=new URL('./r128/tecnico-'+key+'.webp',import.meta.url).href;
  const load=local.decode().then(()=>({img:local,refined:true})).catch(async err=>{
   // Only the appearance is revised. Preserve the existing rig even on failed asset download.
   const old=new Image();old.src=new URL('./tecnico-'+model+'.webp',import.meta.url).href;
   try{await old.decode();console.warn('Aspetto locale non disponibile',key,err);return {img:old,refined:false};}
   catch(error){cache.delete(key);console.warn('Tecnico non disponibile',key,error);return null;}
  });
  cache.set(key,load);
 }
 return cache.get(key);
}`;
const c=`atlas(s.model).then(img=>{if(!img||staff.get(cell)!==s)return;s.image=img;s.ready=true;paint(s);wake();});`;
const d=`atlas(s.model,s.node.dataset.city,s.node.dataset.side).then(result=>{if(!result||staff.get(cell)!==s)return;s.image=result.img;s.node.dataset.r128Atlas=result.refined?s.node.dataset.city+'-'+s.node.dataset.side:'fallback';s.ready=true;paint(s);wake();});`;
function replace(old,next){if(s.includes(next)){if(s.includes(old))throw Error('Entrata parziale R128');return;}if(s.split(old).length!==2)throw Error('Anchor mancante R128 '+old.slice(0,40));s=s.replace(old,next);}
replace(a,b);replace(c,d);writeFileSync(path,s);
const manifest=JSON.parse(readFileSync(join(src,'atlas-manifest.json'),'utf8'));
if(manifest.length!==20)throw Error('20 profili richiesti');
const out=join(home,'r128');mkdirSync(out,{recursive:true});
for(const p of manifest){
 const file=join(src,'atlas',p.path),sha=createHash('sha256').update(readFileSync(file)).digest('hex');
 if(sha!==p.sha256)throw Error('SHA incoerente '+p.path);
 copyFileSync(file,join(out,p.path));
}
const mapPath=join(stage,'asset-map.json');
if(existsSync(mapPath)){
 const map=JSON.parse(readFileSync(mapPath,'utf8'));for(const p of manifest){const f='collaudo/officine/crew-r55/r128/'+p.path;map.paths[f]='image/webp';delete map.shared[f];}writeFileSync(mapPath,JSON.stringify(map));
}
console.log('R128: 20 registered local crew appearance atlases. Animation and bay geometry unchanged.');
