import {readFile,mkdir,copyFile,writeFile,readdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Camera della Conchiglia: solo nel collaudo.');
const out=resolve(process.argv[2]||'dist-staging'),camp=join(out,'campagna'), dest=join(camp,'conchiglia');
const local=name=>new URL('./'+name,import.meta.url);
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Conchiglia: aggancio non univoco '+a.slice(0,100));return s.replace(a,()=>b);};
const htmlPath=join(camp,'territorio.html'),jsPath=join(camp,'territorio.js'),econ=join(camp,'economia.js');
let html=await readFile(htmlPath,'utf8'),js=await readFile(jsPath,'utf8'),ledger=await readFile(econ,'utf8');
if(html.includes('./conchiglia/conchiglia.js'))throw Error('Camera della Conchiglia già installata');
html=one(html,'</head>','<link rel="stylesheet" href="./conchiglia/conchiglia.css"></head>');
const tag=html.match(/<script[^>]*src="\.\/territorio\.js(?:\?[^"]*)?"[^>]*><\/script>/)?.[0];
if(!tag)throw Error('Manca bootstrap nativo territori');
html=one(html,tag,'<script defer src="./conchiglia/preziosi.js"></script><script defer src="./conchiglia/conchiglia.js"></script>'+tag);
js=one(js,' function inspect(it){',` function inspect(it){
   if(slug==='acqua'&&it.id==='locks'&&window.CameraConchiglia?.open({
     eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},
     onUpdate:()=>{refreshEconomy();updateMarkers();},
     reward:async i=>window.ConchigliaPremi.open(i,eco)
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }`);
js=one(js,"||(slug==='luce'&&it.id==='locks'&&arenaStage())?","||(['luce','acqua'].includes(slug)&&it.id==='locks'&&arenaStage())?");
const anchor="  const market=Object.freeze({\n   prismiLuceClaimed";
ledger=one(ledger,anchor,`  const market=Object.freeze({
   creditAcquaCamera(id){
    if(label!=='Acqua'||!storage||!['carico','chiusa'].includes(id))return {ok:false,reason:'scope'};
    const s=read(), caps=ratesFor(s), prior=s.acquaCameraReceipts||{};
    if(id==='chiusa'&&!s.level)return {ok:false,reason:'centrale'};
    if(prior[id])return {ok:true,already:true,...prior[id]};
    const nominalCredits=id==='chiusa'?30:100, nominalEnergy=id==='chiusa'?30:0;
    const credits=Math.min(nominalCredits,Math.max(0,caps.creditCapacity-Math.floor(s.credits)));
    const energy=Math.min(nominalEnergy,Math.max(0,caps.capacity-Math.floor(s.energy)));
    if((nominalCredits>0&&!credits)||(nominalEnergy>0&&!energy))return {ok:false,reason:'capienza'};
    const got={credit:credits,energy,nominalCredits,nominalEnergy};
    const next={...s,revision:s.revision+1,credits:credits>0?Math.min(caps.creditCapacity,s.credits+credits):s.credits,
     energy:energy>0?Math.min(caps.capacity,s.energy+energy):s.energy,acquaCameraReceipts:{...prior,[id]:got}};
    return write(next)?{ok:true,...got}:{ok:false,reason:'salvataggio'};
   },
   prismiLuceClaimed`);
await mkdir(join(dest,'arte'),{recursive:true});
await Promise.all([writeFile(jsPath,js),writeFile(htmlPath,html),writeFile(econ,ledger),
 ...['conchiglia.css','conchiglia.js','preziosi.js'].map(name=>copyFile(local(name),join(dest,name))),
 ...(await readdir(local('arte/'))).filter(x=>x.endsWith('.webp')).map(f=>copyFile(local('arte/'+f),join(dest,'arte',f)))
]);
