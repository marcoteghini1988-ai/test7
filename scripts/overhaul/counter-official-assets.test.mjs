import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import {ALL_COUNTER_CARDS} from '../../src/fleetNext/counterElementalCards.js';
import {cardFacePath,cardPreviewFacePath} from '../../src/fleetNext/rules.js';
import {setCardTextLocale} from '../../src/cardTextLocale.js';
import {restoreCounterHd} from '../restore-counter-hd.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(await readFile(new URL('../../docs/COUNTER_138_ASSET_SHA256_2026-12-10.json',import.meta.url)));
const hd=JSON.parse(await readFile(new URL('../../asset-sources/counter-hd/manifest.json',import.meta.url)));
test('138 official Counter, 552 localized face/preview routes and 633 original resources',()=>{
 assert.equal(ALL_COUNTER_CARDS.length,138);
 const routes=new Set();
 for(const lang of ['en','it']){setCardTextLocale(lang);for(const c of ALL_COUNTER_CARDS){
  assert.equal(c.playable,true);assert.notEqual(c.previewOnly,true);
  for(const url of [cardFacePath(c.id),cardPreviewFacePath(c.id)]){const p=url.slice(1);assert.ok(manifest[p],p);routes.add(p);}
 }}
 assert.equal(routes.size,552);assert.equal(Object.keys(manifest).length,633);
 assert.equal(hd.files.length,56);
 for(const file of hd.files){assert.equal(manifest[file.path.replace(/^public\//,'')],file.sha256);assert.equal(file.parts.reduce((a,p)=>a+p.size,0),file.size);}
});
test('HD reconstruction is byte exact and rejects corrupt input without leaving a partial front',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'counter-hd-test-'));
 try{
  const src=path.join(root,'asset-sources/counter-hd'),chunks=path.join(src,'chunks');await mkdir(chunks,{recursive:true});
  const a=Buffer.from('original image part A'),b=Buffer.from('original image part B'),full=Buffer.concat([a,b]);
  const rel='public/assets/counter-cards/it/counter-d06-c.webp',target=path.join(root,rel);
  const parts=[a,b].map(p=>({sha256:hash(p),size:p.length}));
  await writeFile(path.join(src,'manifest.json'),JSON.stringify({version:1,files:[{path:rel,sha256:hash(full),size:full.length,parts}]}));
  for(const [i,p] of [a,b].entries())await writeFile(path.join(chunks,parts[i].sha256+'.part'),p);
  await restoreCounterHd(root);assert.deepEqual(await readFile(target),full);
  await rm(target);await writeFile(path.join(chunks,parts[1].sha256+'.part'),Buffer.from('bad'));
  await assert.rejects(restoreCounterHd(root),/Corrupt Counter HD part/);
  await assert.rejects(readFile(target),{code:'ENOENT'});
  await assert.rejects(readFile(target+'.restore-tmp'),{code:'ENOENT'});
 }finally{await rm(root,{recursive:true,force:true});}
});
