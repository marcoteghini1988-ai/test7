import {mkdir,readFile,open,rename,rm,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export async function restoreCounterHd(root=fileURLToPath(new URL('../',import.meta.url))){
 const source=path.join(root,'asset-sources/counter-hd');
 const manifest=JSON.parse(await readFile(path.join(source,'manifest.json'),'utf8'));
 if(manifest.version!==1||!Array.isArray(manifest.files)||!manifest.files.length)throw Error('Counter HD manifest missing');
 for(const entry of manifest.files){
  if(!/^public\/assets\/counter-cards\/(it|en)\/counter-[a-z0-9-]+\.webp$/.test(entry.path)||!/^([a-f0-9]{64})$/.test(entry.sha256)||!Array.isArray(entry.parts))throw Error('Invalid Counter HD entry');
  const target=path.join(root,entry.path);
  try{if((await stat(target)).size===entry.size&&hash(await readFile(target))===entry.sha256)continue;}catch(e){if(e.code!=='ENOENT')throw e;}
  await mkdir(path.dirname(target),{recursive:true});
  const temp=target+'.restore-tmp';
  let fd,offset=0;
  const digest=createHash('sha256');
  try{
   fd=await open(temp,'w');
   for(const part of entry.parts){
    if(!/^[a-f0-9]{64}$/.test(part.sha256)||!Number.isInteger(part.size)||part.size<=0)throw Error('Invalid Counter HD part');
    const bytes=await readFile(path.join(source,'chunks',part.sha256+'.part'));
    if(bytes.length!==part.size||hash(bytes)!==part.sha256)throw Error('Corrupt Counter HD part '+part.sha256);
    await fd.writeFile(bytes);digest.update(bytes);offset+=bytes.length;
   }
   await fd.close();fd=null;
   if(offset!==entry.size||digest.digest('hex')!==entry.sha256)throw Error('Counter HD restoration failed: '+entry.path);
   await rename(temp,target);
  }catch(e){if(fd)await fd.close();await rm(temp,{force:true});throw e;}
 }
 console.log('Counter HD: '+manifest.files.length+' original fronts verified byte for byte.');
}
