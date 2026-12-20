import {readFile,mkdir,copyFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const one=(body,from,to)=>{if(body.split(from).length!==2)throw Error('Centrali regionali, aggancio non univoco: '+from);return body.replace(from,to);};
const src=name=>fileURLToPath(new URL(name,import.meta.url));
export function patchHTML(body){
 return one(body,'</head>','<link rel="stylesheet" href="./centrali/scene.css"><script defer src="./centrali/scene.js"></script></head>');
}
export function patchTerritory(code){
 // Inject at the native controller's declaration, not into any adjacent
 // Arena/Market/Officina branch. The existing city code remains authoritative.
 const demoDisplay="text(money,status.unlimited?'∞':status.credits);text(supply,status.unlimited?'∞':status.energy+'/'+status.capacity);";
 const finiteDisplay="text(money,status.credits);text(supply,status.energy+'/'+status.capacity);";
 const actualDisplay="text(money,eco.crypt.balance());text(supply,eco.crypt.resource()+'/'+status.capacity);";
 code=one(code,code.includes(demoDisplay)?demoDisplay:finiteDisplay,actualDisplay);
 code=one(code,"text(q('#energia-produzione'),status.energy+'/'+status.capacity);","text(q('#energia-produzione'),eco.crypt.resource()+'/'+status.capacity);");
 return one(code,' function inspect(it){',` function inspect(it){
   if(it.role==='production'&&window.CampagnaCentrale?.open({
     slug,element:cfg.element,title:CityJade.name(slug,it.id,it.name),description:it.description,
     eco,onClose:()=>choose('building',it.id,true,false),onUpdate:()=>{refreshEconomy();updateMarkers();}
   }))return;`);
}
export async function integrate(out){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(out)!=='dist-staging')throw Error('Solo nel gioco di collaudo (dist-staging).');
 const campagna=join(out,'campagna'),dest=join(campagna,'centrali');
 const paths=[['territorio.html',patchHTML],['territorio.js',patchTerritory]];
 const outputs=await Promise.all(paths.map(async ([name,patch])=>[join(campagna,name),patch(await readFile(join(campagna,name),'utf8'))]));
 const files=new Set(await readdir(src('./arte/')));
 const expected=['acqua','fuoco','ghiaccio','gravita','luce','metallo','ombra','terra','vento'].flatMap(city=>['crediti','energia'].map(room=>city+'-'+room+'.webp'));
 if(!expected.every(name=>files.has(name)))throw Error('Manca una delle due sale di un territorio.');
 await mkdir(join(dest,'arte'),{recursive:true});
 for(const name of ['scene.js','scene.css'])await copyFile(src('./'+name),join(dest,name));
 for(const name of expected)await copyFile(src('./arte/'+name),join(dest,'arte',name));
 await Promise.all(outputs.map(([name,value])=>writeFile(name,value)));
 console.log('Centrali del collaudo: 9 territori, due depositi ciascuno, Voltèra invariata.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await integrate(resolve(process.argv[2]||'.'));
