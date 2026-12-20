import {readFile,mkdir,copyFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const one=(body,from,to)=>{
 if(body.split(from).length!==2)throw Error('Centrale Contatto: aggancio non univoco '+from);
 return body.replace(from,to);
};
const src=name=>fileURLToPath(new URL(name,import.meta.url));
export async function integrate(out){
 if(!/stag|collaud/i.test(basename(out)))throw Error('Solo il collaudo.');
 const dest=join(out,'fulmine','residenti');
 const js=join(dest,'scene.js'),css=join(dest,'scene.css');
 let code=await readFile(js,'utf8');
 const style=await readFile(css,'utf8');
 if(!code.includes('function makeCentraleResident(dialog,pane,conf)')||code.includes("actor.dataset.contact='vero'"))throw Error('Prima installare i due tecnici.');
 code=one(code," const figures=[pose('lavoro-a','vt-resident-a'),pose('lavoro-b','vt-resident-b')];",
  await readFile(src('./contact.part.js'),'utf8')+" const figures=[quietPose,workPose,...between];");
 code=one(code,"root.append(...figures);actor.append(root);pane.append(actor);",
  "root.append(...figures);actor.append(root);pane.append(actor);transfer();");
 code=one(code,"Promise.all(figures.map(img=>img.decode()))","Promise.all([...figures,station,live,reply].map(img=>img.decode()))");
 code=one(code,"dead=true;clearTimeout(timer);actor.remove();bubble.remove();","dead=true;clearTimeout(timer);fitting.disconnect();actor.remove();bubble.remove();");
 code=one(code,"legge il contatore dei crediti","preme il comando di diagnosi del contatore");
 code=one(code,"calibra la cella di energia","innesta la sonda nella presa di taratura");
 code=one(code,"Controllo i contatori dei Crediti Fulmine. Quando fai un acquisto allo Shop, è da qui che partono.",
  "Premo il comando di diagnosi: le due spie confermano che il contatore dei Crediti risponde. Sono i crediti che spendi allo Shop.");
 code=one(code,"Allineo la sonda al condotto e misuro quanta Energia Fulmine entra nelle celle. Quando sono piene, la produzione si ferma.",
  "Inserisco la sonda nella presa di taratura. Vedi la corrente rispondere nel condotto? È così che controllo quanta Energia entra nelle celle.");
 const overrides=await readFile(src('./centrale-contact.css'),'utf8');
 await mkdir(join(dest,'arte'),{recursive:true});
 for(const name of await readdir(src('./arte/')))
  if(/^(?:mira|ennio)-(?:contatto|stazione|lettura|conferma|rig-[0-3])\.webp$/.test(name))await copyFile(src('./arte/'+name),join(dest,'arte',name));
 await writeFile(js,code);await writeFile(css,style+'\n'+overrides);
 console.log('Centrale Voltèra: contatto geometrico, strumenti e reazioni di due apparecchiature reali.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
 await integrate(resolve(process.argv[2]||'.'));
}
