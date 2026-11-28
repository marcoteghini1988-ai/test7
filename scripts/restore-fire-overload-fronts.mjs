// Materialize approved originals from their existing byte-exact review archive.
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const hash=b=>createHash('sha256').update(b).digest('hex');
export async function restoreFireOverloadFronts({root=fileURLToPath(new URL('../',import.meta.url))}={}){
 const manifest=JSON.parse(await readFile(path.join(root,'asset-sources/weapon-fronts/fire-overload-2026-11-28/manifest.json'),'utf8'));
 if(!manifest.approved||manifest.fronts!==6||manifest.cards.length!==12)throw Error('Archivio Fuoco approvato incompleto');
 let restored=0;
 for(const c of manifest.cards){
  if(!/^public\/assets\/fleet-weapon-fronts\/weapon-designed-plasma-(?:sistema-binario|accoppiatore-termofagico|obice-crogiolo)(?:-rarity-[el])?(?:-text-base)?\.png$/.test(c.destination))throw Error('Destinazione Fuoco non valida');
  const file=path.join(root,c.destination);let data;
  try{data=await readFile(file);}catch{}
  if(!data||data.length!==c.bytes||hash(data)!==c.sha256){
   const parts=[];for(const p of c.parts){
    if(!/^asset-sources\/weapon-previews\/lotto-binario-fuoco-2026-11-28\/chunks\/[a-f0-9]{64}\.part$/.test(p.name))throw Error('Percorso parte Fuoco non valido');
    const b=await readFile(path.join(root,p.name));if(b.length!==p.bytes||hash(b)!==p.sha256)throw Error('Parte Fuoco non integra');parts.push(b);
   }
   data=Buffer.concat(parts);if(data.length!==c.bytes||hash(data)!==c.sha256)throw Error('Originale Fuoco non integro');
   await mkdir(path.dirname(file),{recursive:true});const temp=file+'.restoring-'+process.pid;await writeFile(temp,data);await rename(temp,file);restored++;
  }
  if(data.readUInt32BE(16)!==3072||data.readUInt32BE(20)!==4608||data[25]!==6)throw Error('Formato nativo Fuoco non valido');
 }
 console.log('Fuoco approvato: 6 fronti EN e 6 basi native verificati; ricomposti: '+restored+'.');return {verified:12,restored};
}
