import {readFile,mkdir,copyFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const out=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(out)))throw Error('Cartella ufficiale non ammessa');
const city=join(out,'fulmine'),dest=join(city,'residenti');
await mkdir(join(dest,'arte'),{recursive:true});
const src=url=>fileURLToPath(new URL(url,import.meta.url));
for(const file of ['scene.js','scene.css'])await copyFile(src('./'+file),join(dest,file));
for(const file of await readdir(src('./arte/'))){
 if(file==='stanza-senza-operatore.webp')await copyFile(src('./arte/'+file),join(city,'decisioni','stanza.webp'));
 else if(/^(?:centrale|serrature|decisioni|shop|officina|arena)-[ab]\.webp$/.test(file))
  await copyFile(src('./arte/'+file),join(dest,'arte',file));
}
const one=(body,from,to)=>{if(body.split(from).length!==2)throw Error('Abitanti di Voltèra: '+from);return body.replace(from,to);};
const htmlPath=join(city,'index.html'),dialogPath=join(city,'dialoghi','scene.js');
const html=await readFile(htmlPath,'utf8'), dialog=await readFile(dialogPath,'utf8');
await writeFile(htmlPath,one(html,'</body>','<script defer src="./residenti/scene.js"></script></body>'));
let d=one(dialog,'function enter(id,open){\n const opened=open();',
 'function enter(id,open){\n const opened=open();\n if(window.VolteraResidents&&[\'centrale\',\'serrature\',\'recupero\',\'shop\',\'hangar\',\'arena\'].includes(id))return opened;');
d=one(d,"{label:'Rivedi introduzioni',secondary:true,run:()=>{","{label:'Rivedi introduzioni',secondary:true,run:()=>{window.VolteraResidents?.reset();");
await writeFile(dialogPath,d);
console.log('Voltèra: sei abitanti in scena, due pose, voce coerente e riquadro Soreno.');
