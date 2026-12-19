import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw new Error('Voltera Centrale: aggancio non univoco: '+from.slice(0,120));
 return source.replace(from,to);
};
export async function revise(economy,scene,css,city){
 const engine=await readFile(new URL('./engine.part.js',import.meta.url),'utf8');
 const ui=await readFile(new URL('./ui.part.js',import.meta.url),'utf8');
 const style=await readFile(new URL('./ui.part.css',import.meta.url),'utf8');
 if(!economy.includes('root.__eclissiStageStorage!==true'))throw new Error('Solo economia collaudo.');
 if(!scene.includes('const levels=[0,0];')||!scene.includes('treasureTotals'))throw new Error('Schema Centrale Fulmine non riconosciuto');
 economy=one(economy,' function create(element,options={}){',engine+'\n function create(element,options={}){');
 economy=one(economy,"  const label=String(element).trim();","  const label=String(element).trim();\n  if(label==='Fulmine')return createVoltera(options);");
 if(scene.includes('const alive=()=>visible()&&effectsEnabled;'))scene=one(scene,'const alive=()=>visible()&&effectsEnabled;','const alive=()=>visible()&&effectsEnabled&&el.dataset.produzione===\'attiva\';');
 scene=one(scene,'const levels=[0,0];             // Visual proof only, never persisted to the economy.\n','');
 scene=one(scene,'function open({onClose,treasureTotals}={}){','function open({onClose,treasureTotals,plant}={}){');
 scene=one(scene,' if(session?.isConnected)return false;',' if(session?.isConnected||!plant?.status)return false;');
 scene=one(scene,"  command.textContent='Migliora il deposito';control.append(current,command);pane.append(control);plate.append(pane);\n  return {pane,props,effects,current,command};",`
  const quote=create('p','fc-quote'),speed=makeButton('fc-command jade-key up fc-speed','Accelera'),issue=create('p','fc-issue');
  issue.setAttribute('role','status');
  command.textContent='Migliora il deposito';control.append(current,quote,command,speed,issue);pane.append(control);plate.append(pane);
  return {pane,props,effects,current,command,quote,speed,issue};`);
 const start=scene.indexOf(' function render(){'),end=scene.indexOf(" el.addEventListener('pointerdown'",start);
 if(start<0||end<=start||!scene.slice(start,end).includes("Nessun credito o risorsa è stato modificato"))throw Error('Schema animazioni centrale non riconosciuto.');
 scene=scene.slice(0,start)+ui+scene.slice(end);
 scene=one(scene,'ended=true;clearTimeout(transition);','ended=true;clearTimeout(transition);clearInterval(poll);');
 scene=one(scene,' setStatus(render());session=el;', ' setStatus(render());const poll=setInterval(render,1000);session=el;');
 city=one(city,'window.FulmineCentrale.open({treasureTotals:()=>eco.status(),','window.FulmineCentrale.open({plant:eco.plant,treasureTotals:()=>eco.status(),');
 return [economy,scene,css+'\n'+style,city];
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'');
 if(!/stag|collaud/i.test(pack))throw new Error('Solo collaudo.');
 const rel=['campagna/economia.js','fulmine/centrale/scene.js','fulmine/centrale/scene.css','fulmine/prova.js'];
 const files=rel.map(path=>join(pack,path));
 const changed=await revise(...await Promise.all(files.map(file=>readFile(file,'utf8'))));
 await Promise.all(files.map((file,i)=>writeFile(file,changed[i])));
 console.log('Voltèra: economia interna di collaudo, due depositi, credito locale condiviso, energia condivisa e accelerazione Prismi.');
}
