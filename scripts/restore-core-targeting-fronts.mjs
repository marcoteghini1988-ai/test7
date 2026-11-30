import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const defaultRoot=fileURLToPath(new URL('../',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
async function valid(file,row){try{const b=await readFile(file);return b.length===row.bytes&&hash(b)===row.sha256;}catch{return false;}}
export async function restoreCoreTargetingFronts({root=defaultRoot,remoteAssets='',build=false}={}){
 let manifest;try{manifest=JSON.parse(await readFile(path.join(root,'asset-sources/weapon-fronts/core-targeting-2026-11-30/manifest.json'),'utf8'));}catch(e){if(e.code==='ENOENT'&&remoteAssets)return {remote:true};throw e;}
 const missing=[];for(const row of manifest.cards)if(!await valid(path.join(root,row.path),row))missing.push(row);
 if(!missing.length)return {verified:manifest.cards.length};
 if(remoteAssets&&!build)return {remote:true,verified:manifest.cards.length-missing.length};
 if(!build)throw Error('Approved Core/Targeting PNGs missing; materialize them using the verified review recipe.');
 const recipe=path.join(root,manifest.recipe);
 for(const script of ['prepare.mjs','compose.mjs']){
  const result=spawnSync(process.execPath,[script],{cwd:recipe,env:{...process.env,REUSE_CREATED:''},encoding:'utf8',maxBuffer:4*1024*1024});
  if(result.status!==0)throw Error('Card recipe failed: '+script+'\n'+result.stdout+'\n'+result.stderr);
 }
 for(const row of missing){
  const generated=path.join(recipe,row.recipePath);
  if(!await valid(generated,row))throw Error('Rebuilt PNG differs from approved bytes: '+row.id);
  await mkdir(path.dirname(path.join(root,row.path)),{recursive:true});await writeFile(path.join(root,row.path),await readFile(generated));
 }
 return {verified:manifest.cards.length,materialized:missing.length};
}
if(process.argv[1]===fileURLToPath(import.meta.url))console.log(await restoreCoreTargetingFronts({build:process.argv.includes('--build')}));
