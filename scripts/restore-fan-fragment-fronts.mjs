import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const defaultRoot=fileURLToPath(new URL('../',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
export async function restoreFanFragmentFronts({root=defaultRoot,remoteAssets=''}={}){
 const source=path.join(root,'asset-sources/weapon-fronts/fan-fragment-2026-11-30');
 let manifest;try{manifest=JSON.parse(await readFile(path.join(source,'manifest.json'),'utf8'));}catch(e){if(e.code==='ENOENT'&&remoteAssets)return {remote:true};throw e;}
 for(const card of manifest.cards){
  const target=path.join(root,card.path);let current;try{current=await readFile(target);}catch{}
  if(current?.length===card.bytes&&hash(current)===card.sha256)continue;
  const parts=[];for(const part of card.parts){const b=await readFile(path.join(source,part.name));if(b.length!==part.bytes||hash(b)!==part.sha256)throw Error('Invalid approved PNG part '+part.name);parts.push(b);}
  const png=Buffer.concat(parts);if(png.length!==card.bytes||hash(png)!==card.sha256)throw Error('Invalid approved PNG '+card.id);
  await mkdir(path.dirname(target),{recursive:true});await writeFile(target,png);
 }
 return {verified:manifest.cards.length};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(await restoreFanFragmentFronts());
