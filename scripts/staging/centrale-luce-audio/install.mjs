import {readFile,mkdir,copyFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const src=n=>fileURLToPath(new URL(n,import.meta.url));
function one(s,a,b){
 if(s.split(a).length!==2)throw Error('Audio Centrale Luce: aggancio non univoco: '+a.slice(0,125));
 return s.replace(a,()=>b);
}
export function html(s){
 const script='<script defer src="./centrali/luce/luce.js"></script>';
 return one(s,script,'<script defer src="./centrali/luce/audio.js"></script>'+script);
}
export function room(s){
 s=one(s," dialog.dataset.city='luce';"," const machineAudio=window.CentraleTreLampadeAudio?.create(dialog);\n dialog.dataset.city='luce';");
 s=one(s,"dialog.showModal();opened=true;","dialog.showModal();opened=true;machineAudio?.arm();");
 s=one(s,"()=>{clearInterval(tick);","()=>{machineAudio?.close();clearInterval(tick);");
 const failed=s.includes("catch{releaseHud();dialog.remove();opened=false;")?"catch{releaseHud();dialog.remove();opened=false;":"catch{dialog.remove();opened=false;";
 s=one(s,failed,failed.replace("catch{","catch{machineAudio?.close();"));
 if(!s.includes("new Event('luce:deposito-migliorato')"))
  s=one(s,"set(notice,'Miglioramento completato · livello '+d.level+'.');onUpdate?.();","set(notice,'Miglioramento completato · livello '+d.level+'.');dialog.dispatchEvent(new Event('luce:deposito-migliorato'));onUpdate?.();");
 return s;
}
export async function integrate(pack){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(pack)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
 const city=join(pack,'campagna'),folder=join(city,'centrali','luce');
 const patches=[['territorio.html',html],['centrali/luce/luce.js',room]];
 const out=await Promise.all(patches.map(async([n,fn])=>{const f=join(city,n);return [f,fn(await readFile(f,'utf8'))];}));
 await mkdir(join(folder,'audio'),{recursive:true});
 for(const n of ['audio.js','audio/collettori.ogg','audio/innesco.ogg','audio/prisma.ogg'])await copyFile(src('./'+n),join(folder,n));
 await Promise.all(out.map(([p,s])=>writeFile(p,s)));
 console.log('Tre Lampade: collettori, accensione e completamento coerenti con Effetti sonori ufficiali, solo collaudo.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await integrate(resolve(process.argv[2]||'.'));
