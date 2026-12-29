import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const r='dist-stage/campagna/';
const p=['ghiaccio-interni/locks/scene.js','caveau-metallo/scene.js','suggelli-ombra/scene.js','vento-interni/locks.js','terra-interiors/locks.js','dischi-rame/scene.js','cassaforte-gravita/scene.js'];
for(const f of p){
 const s=fs.readFileSync(r+f,'utf8');
 const insert=s.match(/ function insert\(i\)\{[^\n]*\}/)[0];
 const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 const c=vm.createContext({localStorage:storage,Key:'key',central:()=>c.online,specialAvailable:()=>storage.getItem('key')==='trovato',save:()=>storage.setItem('phase',JSON.stringify(c.st)),sound:()=>{},refresh:()=>{},d:{},window:{},st:[0,0,0,0],index:0,busy:false,armed:false,online:false});
 vm.runInContext(insert,c);
 const fire=(i)=>{c.index=i;vm.runInContext('insert('+i+')',c)};
 fire(0);assert.equal(c.st[0],1);const first=store.get('phase');fire(0);assert.equal(store.get('phase'),first);
 fire(1);assert.equal(c.st[1],0);storage.setItem('key','trovato');fire(1);assert.equal(c.st[1],1);assert.equal(storage.getItem('key'),'usato');fire(1);assert.equal(storage.getItem('key'),'usato');
 fire(2);assert.equal(c.st[2],1);fire(3);assert.equal(c.st[3],0);c.online=true;fire(3);assert.equal(c.st[3],1);
 assert.deepEqual(JSON.parse(store.get('phase')),[1,1,1,1]);
 assert.equal(s.includes("previewPack?.()"),false);
 console.log('PASS',f);
}
const territory=fs.readFileSync(r+'territorio.js','utf8'),wallet=territory.slice(territory.indexOf("const lucePrismiLocks="),territory.indexOf(" function enterTerra("));
const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};let online=false;
const c=vm.createContext({localStorage:storage,eco:{lucePlant:{snapshot:()=>({active:online})}}});vm.runInContext(wallet+';globalThis.wallet=lucePrismiWallet',c);
const w=c.wallet;assert.equal(w.commonFragments(),3);assert.equal(w.openLock('sinistra','comune').ok,true);assert.equal(w.commonFragments(),2);assert.equal(w.openLock('sinistra','comune').already,true);assert.equal(w.commonFragments(),2);assert.equal(w.openLock('centro','comune').ok,true);assert.equal(w.commonFragments(),1);assert.equal(w.openLock('destra','comune').ok,false);
assert.equal(w.openLock('quarta','speciale').ok,false);storage.setItem('eclissi.collaudo.luce.frammento-quarto.v1','trovato');assert.equal(w.openLock('quarta','speciale').ok,true);assert.equal(w.commonFragments(),1);online=true;assert.equal(w.openLock('destra','comune').ok,true);assert.equal(w.commonFragments(),0);
console.log('PASS Luce wallet exact source');
const aq=fs.readFileSync(r+'conchiglia/conchiglia.js','utf8');assert.match(aq,/st\[which\]\|\|which===1&&!boat\|\|which===3&&!eco\?\.plantDeposits\?\.snapshot\(\)\?\.active/);assert.match(aq,/s.key.hidden=phase!==0\|\|\(i===1&&!boat\)/);assert.equal(/frammento di prova/i.test(aq),false);console.log('PASS Acqua static physical gates');
