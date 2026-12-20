import {readFile,mkdir,copyFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const one=(body,from,to)=>{if(body.split(from).length!==2)throw Error('Centrale tecnici: '+from);return body.replace(from,to);};
const src=name=>fileURLToPath(new URL(name,import.meta.url));
export async function integrate(out){
 const dest=join(out,'fulmine','residenti');
 const js=join(dest,'scene.js'),css=join(dest,'scene.css');
 let code=await readFile(js,'utf8');
 const style=await readFile(css,'utf8');
 const plugin=await readFile(src('./centrale-motion.part.js'),'utf8');
 const overrides=await readFile(src('./centrale-motion.css'),'utf8');
 // Each station is a distinct, native view; never copy actors to other buildings.
 const start=code.indexOf(" ['centrale','.fc-room[open]'");
 const stop=code.indexOf(" ['serrature'",start);
 if(start<0||stop<0||code.includes('syncCentraleResidents'))throw Error('Base abitanti Voltèra non riconosciuta');
 code=code.slice(0,start)+code.slice(stop);
 code=one(code,'function sync(){',''+plugin+'\nfunction sync(){\n syncCentraleResidents();');
 code=one(code,"attributeFilter:['open','data-fase']","attributeFilter:['open','data-fase','aria-hidden']");
 code=one(code,"reset(){for(const [id] of rooms)","reset(){for(const [id] of [...rooms,...centralPeople])");
 if(!/stag/i.test(basename(out))&&!/collaud/i.test(basename(out)))throw Error('Solo il collaudo.');
 await mkdir(join(dest,'arte'),{recursive:true});
 for(const name of await readdir(src('./arte/')))
  if(/^(?:mira|ennio)-(?:passo-[123]|lavoro-[ab])\.webp$/.test(name))await copyFile(src('./arte/'+name),join(dest,'arte',name));
 await writeFile(js,code);await writeFile(css,style+'\n'+overrides);
 console.log('Centrale Voltèra: due residenti dedicati, movimenti/pose in due sale native.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
 await integrate(resolve(process.argv[2]||'.'));
}
