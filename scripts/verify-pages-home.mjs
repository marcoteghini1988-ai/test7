import assert from 'node:assert/strict';
import {readdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const root = path.resolve('dist-release');
const base = '/test7/';
const limit = 1_000_000_000;
const expectedRoot = process.env.VITE_ASSET_ROOT;
assert.match(expectedRoot ?? '', /^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/[a-f0-9]{40}\/public\/assets\/$/);
let bytes = 0, files = 0;
async function count(dir) {
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await count(full);
    else {
      assert(entry.isFile(), 'File speciale: '+full);
      const info = await stat(full);
      assert.equal(info.nlink, 1, 'Hard link: '+full);
      bytes += info.size;
      files++;
    }
  }
}
await count(root);
assert(bytes < limit, 'Release oltre il limite: '+bytes);
const html = await readFile(path.join(root,'index.html'),'utf8');
assert(html.includes('Eclissi Stellare'));
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
assert(refs.some(p=>p.endsWith('.js')) && refs.some(p=>p.endsWith('.css')));
let pinned = false;
for (const ref of refs) {
  assert(ref.startsWith(base) && !ref.includes('..'), ref);
  const data = await readFile(path.join(root,ref.slice(base.length)));
  if(ref.endsWith('.js')) pinned ||= data.includes(expectedRoot.slice(0,-1));
}
assert(pinned, 'Commit degli asset assente dal bundle');
const {HOME_MODEL_FILES, HELIOS_FILES} = await import(pathToFileURL(path.resolve('scripts/copy-release-public.mjs')));
const {RELEASE_MACHINE_FILES,streamedMachineFile} = await import(pathToFileURL(path.resolve('src/overhaul/officialMachineModels.js')));
for (const file of [...HOME_MODEL_FILES,...RELEASE_MACHINE_FILES]) {
  const rel = path.join('world2475/assets',file);
  if(streamedMachineFile(file,process.env.ECLISSI_WEB_LIGHT==='1')){
    await assert.rejects(stat(path.join(root,rel)),{code:'ENOENT'});
    const glb=await readFile(path.join('public',rel));
    assert.equal(glb.toString('ascii',0,4),'glTF',rel);
    assert.equal(glb.readUInt32LE(8),glb.length,rel);
    continue;
  }
  const data = await readFile(path.join(root,rel));
  assert(data.equals(await readFile(path.join('public',rel))), rel);
  if(file.endsWith('.glb')) {
    assert.equal(data.toString('ascii',0,4),'glTF',rel);
    assert.equal(data.readUInt32LE(8),data.length,rel);
  }
}
for (const name of HELIOS_FILES) assert((await stat(path.join(root,'world2475/scripts/overhaul',name))).size>0,name);
for (const city of ['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']) {
  const rel=path.join('campagna/mercati/panorami',city+'.webp');
  const source=await readFile(path.join('public',rel));
  assert(source.length>10000&&source.toString('ascii',8,12)==='WEBP', 'Panorama mercato: '+city);
  await assert.rejects(stat(path.join(root,rel)),{code:'ENOENT'});
}
const marketChunk=(await readdir(path.join(root,'assets'))).find(file=>/^TerritoryMarketScreen-.+\.js$/.test(file));
assert(marketChunk,'Bundle dei mercati mancante');
const marketCode=await readFile(path.join(root,'assets',marketChunk),'utf8');
assert(marketCode.includes(expectedRoot.replace(/\/$/,''))&&marketCode.includes('campagna/mercati/panorami/'),'I panorami devono essere collegati al commit ufficiale');
assert((await stat(path.join(root,'campagna/mercati/ingresso.js'))).size>0);
const workshopRoot=path.join(root,'fulmine/officina');
for(const asset of ['index.html','app.js','state.js','fulmine-fx.css','audio-supporto.js','audio-madre.js','audio-stop.js','Hangar.css','style.css','territorio.css','officina.webp','mother-machine.png','support-machine.png']){
  assert((await stat(path.join(workshopRoot,asset))).size>0,'Risorsa Officina mancante: '+asset);
}
const room=await readFile(path.join(workshopRoot,'officina.webp'));
assert.equal(room.toString('ascii',8,12),'WEBP');
assert((await readFile(path.join(workshopRoot,'index.html'),'utf8')).includes('sound-toggle'),'Controllo audio mancante');
assert((await readFile(path.join(workshopRoot,'app.js'),'utf8')).includes('eclissi.officina.fulmine.collaudo.v1'),'Il salvataggio del collaudo deve rimanere compatibile');
assert((await readFile(path.join(root,'fulmine/prova.js'),'utf8')).includes("./officina/?incorporata=1"),'Manca il collegamento al cantiere di Fulmine');
const preview=await readFile(path.join(root,'collaudo/officine/index.html'),'utf8');
assert(preview.includes('content="'+expectedRoot.replace(/\/?$/,'/')+'officine-collaudo/"'),'Asset del collaudo non riferiti al commit di rilascio');
for(const id of ['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']){
  const file=path.join('assets/officine-collaudo',id+'.json');
  const data=await readFile(path.join('public',file),'utf8');
  assert(data.length>10000&&JSON.parse(data),'Dati del collaudo assenti: '+id);
  await assert.rejects(stat(path.join(root,file)),{code:'ENOENT'});
}
console.log(files+' file, '+bytes+' byte. Ingresso, commit degli asset e modelli verificati.');
