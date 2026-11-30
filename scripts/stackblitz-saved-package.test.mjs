import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readlink,writeFile,rm} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import os from 'node:os';
import path from 'node:path';
import {savedStackblitzPackage} from './stackblitz-saved-package.mjs';

const run=promisify(execFile);
const original=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const syncSource=await readFile(new URL('./sync-stackblitz.mjs',import.meta.url),'utf8');
const first='a'.repeat(40),second='b'.repeat(40);
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/';

async function workspace(ref){
 const cwd=await mkdtemp(path.join(os.tmpdir(),'test7-preview-check-'));
 const preview=await mkdtemp(path.join(os.tmpdir(),'test7-preview-external-'));
 const launcher=JSON.stringify(savedStackblitzPackage(original,ref,preview),null,2)+'\n';
 await writeFile(path.join(cwd,'package.json'),launcher);
 await writeFile(path.join(cwd,'.env.local'),'VITE_OTHER=keep-me\nVITE_ASSET_ROOT='+root+'old/public/assets\n');
 const mock=path.join(cwd,'mock-github.mjs');
 await writeFile(mock,`
import {readFile,appendFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const fixture=JSON.parse(await readFile(new URL('./fixture.json',import.meta.url),'utf8'));
const api='https://api.github.com/repos/marcoteghini1988-ai/test7';
const root=${JSON.stringify(root)};
const files={
 'package.json':${JSON.stringify(JSON.stringify(original))},
 'src/OfficialFleetBattle3D.jsx':'export default '+JSON.stringify(fixture.commit)+';',
 'scripts/review-maglio.mjs':'import{writeFile}from"node:fs/promises";await writeFile(".review-complete",'+JSON.stringify(fixture.commit)+');'
};
const tree=Object.entries(files).map(([name,text])=>{
 const data=Buffer.from(text);return {path:name,type:'blob',size:data.length,
 sha:createHash('sha1').update('blob '+data.length+'\\0').update(data).digest('hex')};
});
globalThis.fetch=async (url,options)=>{
 if(options?.cache)throw Error('WebContainer rejects explicit fetch cache overrides');
 await appendFile('requests.jsonl',JSON.stringify(url)+'\\n');
 if(new URL(url).pathname===new URL(api+'/branches/main').pathname)return Response.json({commit:{sha:fixture.commit}},{status:fixture.status||200});
 if(url===root+fixture.commit+'/scripts/sync-stackblitz.mjs')return new Response(${JSON.stringify(syncSource)});
 if(url===api+'/git/trees/'+fixture.commit+'?recursive=1')return Response.json({tree});
 const prefix=root+fixture.commit+'/';
 if(url.startsWith(prefix)&&Object.hasOwn(files,url.slice(prefix.length)))
  return new Response(fixture.corrupt?'corrupt':files[url.slice(prefix.length)]);
 throw Error('Unexpected GitHub request: '+url);
};
`);
 return {cwd,preview,launcher,
  async launch(fixture){
   await writeFile(path.join(cwd,'fixture.json'),JSON.stringify(fixture));
   return run('/bin/sh',['-c',JSON.parse(launcher).scripts.predev],{
    cwd,env:{...process.env,NODE_OPTIONS:'--import='+mock},timeout:15000,maxBuffer:1024*1024});
  },
  async clean(){
   try{const result=JSON.parse(await readFile(path.join(preview,'.stackblitz-sync.json'),'utf8'));
    await rm(result.backup,{recursive:true,force:true});}catch(error){if(error.code!=='ENOENT')throw error;}
   await rm(preview,{recursive:true,force:true});
   await rm(cwd,{recursive:true,force:true});
  }
 };
}

test('The preview launcher preserves all canonical scripts, dependencies and settings',()=>{
 const before=structuredClone(original),launch=savedStackblitzPackage(original);
 assert.deepEqual(original,before);
 for(const [name,script] of Object.entries(original.scripts))if(name!=='predev'&&name!=='dev')assert.equal(launch.scripts[name],script,name);
 assert.equal(launch.scripts.dev,'vite /tmp/eclissi-preview');
 assert.equal(Object.keys(launch.scripts).length,Object.keys(original.scripts).length);
 assert.deepEqual({...launch,scripts:null},{...original,scripts:null});
 for(const ref of ['other','../main','A'.repeat(40),"main';exit 0;"])
  assert.throws(()=>savedStackblitzPackage(original,ref),/main oppure un commit/);
});

test('Two restarts follow GitHub main and pin source, assets and review to each resolved commit',async()=>{
 const w=await workspace();
 try{
  for(const commit of [first,second]){
   const result=await w.launch({commit});
   assert.match(result.stdout,new RegExp('Anteprima Test7 dal commit GitHub '+commit));
   assert.equal(await readFile(path.join(w.preview,'src/OfficialFleetBattle3D.jsx'),'utf8'),'export default '+JSON.stringify(commit)+';');
   assert.equal(await readFile(path.join(w.preview,'.env.local'),'utf8'),'VITE_OTHER=keep-me\nVITE_ASSET_ROOT='+root+commit+'/public/assets\n');
   assert.equal(await readFile(path.join(w.preview,'.review-complete'),'utf8'),commit);
   await assert.rejects(readFile(path.join(w.cwd,'src/OfficialFleetBattle3D.jsx')),error=>error.code==='ENOENT');
   assert.equal(await readlink(path.join(w.preview,'node_modules')),path.join(w.cwd,'node_modules'));
   assert.equal(await readFile(path.join(w.cwd,'package.json'),'utf8'),w.launcher);
   const record=JSON.parse(await readFile(path.join(w.preview,'.stackblitz-sync.json'),'utf8'));
   assert.equal(record.commit,commit);assert.equal(record.files,3);
   await rm(record.backup,{recursive:true,force:true});
  }
  const requests=(await readFile(path.join(w.cwd,'requests.jsonl'),'utf8')).trim().split('\n').map(JSON.parse);
  const mainRequests=requests.filter(url=>new URL(url).pathname.endsWith('/branches/main'));
  assert.equal(mainRequests.length,2);
  assert.ok(mainRequests.every(url=>/^\d+$/.test(new URL(url).searchParams.get('preview'))));
  assert.notEqual(mainRequests[0],mainRequests[1],'A fresh main lookup must not reuse the previous cached branch URL');
  assert.equal(requests.some(url=>url.startsWith(root+'main/')),false,'Every raw source must use the resolved immutable commit');
 }finally{await w.clean();}
});

test('A fixed commit remains available for reproducing an earlier validation',async()=>{
 const w=await workspace(first);
 try{
  await w.launch({commit:first});
  const requests=await readFile(path.join(w.cwd,'requests.jsonl'),'utf8');
  assert.doesNotMatch(requests,/branches\/main/);
  assert.equal(await readFile(path.join(w.preview,'.review-complete'),'utf8'),first);
 }finally{await w.clean();}
});

test('Invalid refs, unavailable GitHub and corrupt sources stop before opening a stale review',async()=>{
 for(const fixture of [{commit:'../main'},{commit:first,status:503},{commit:first,corrupt:true}]){
  const w=await workspace();
  try{
   await assert.rejects(w.launch(fixture));
   assert.equal(await readFile(path.join(w.cwd,'package.json'),'utf8'),w.launcher);
   await assert.rejects(readFile(path.join(w.preview,'.review-complete')),error=>error.code==='ENOENT');
   await assert.rejects(readFile(path.join(w.preview,'.stackblitz-sync.json')),error=>error.code==='ENOENT');
   assert.equal(await readFile(path.join(w.cwd,'.env.local'),'utf8'),'VITE_OTHER=keep-me\nVITE_ASSET_ROOT='+root+'old/public/assets\n');
  }finally{await w.clean();}
 }
});
