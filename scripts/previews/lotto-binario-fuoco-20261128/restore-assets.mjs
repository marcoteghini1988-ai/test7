// Stesso formato del progetto: PNG nativi conservati in parti binarie, senza ricodifica.
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(import.meta.url),defaultRoot=path.resolve(path.dirname(here),'../../..');
const hash=b=>createHash('sha256').update(b).digest('hex');
function child(root,relative){
 const target=path.resolve(root,relative);
 if(!target.startsWith(path.resolve(root)+path.sep))throw Error('Percorso archivio non valido');
 return target;
}
export async function restoreFireOverloadReviewAssets({root=defaultRoot,sourceDir,targetDir}={}){
 const source=sourceDir||path.join(root,'asset-sources/weapon-previews/lotto-binario-fuoco-2026-11-28'),target=targetDir||source;
 const archive=JSON.parse(await readFile(path.join(source,'archive.json'),'utf8'));let restored=0;
 for(const entry of archive.files){
  const file=child(target,entry.path);
  try{const data=await readFile(file);if(data.length===entry.bytes&&hash(data)===entry.sha256)continue;}catch(e){if(e.code!=='ENOENT')throw e;}
  const parts=[];
  for(const p of entry.parts){const data=await readFile(child(source,p.name));if(data.length!==p.bytes||hash(data)!==p.sha256)throw Error('Parte PNG non integra: '+p.name);parts.push(data);}
  const data=Buffer.concat(parts);if(data.length!==entry.bytes||hash(data)!==entry.sha256)throw Error('PNG non integro: '+entry.path);
  await mkdir(path.dirname(file),{recursive:true});const temporary=file+'.restoring-'+process.pid;
  await writeFile(temporary,data);await rename(temporary,file);restored++;
 }
 return {images:archive.files.length,restored,byteExact:true};
}
if(path.resolve(process.argv[1]||'')===here)console.log(JSON.stringify(await restoreFireOverloadReviewAssets()));
