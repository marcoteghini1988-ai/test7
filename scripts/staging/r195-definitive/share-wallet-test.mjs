import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const script=fs.readFileSync(new URL('./share-wallet.js',import.meta.url),'utf8');
const storage=new Map(),local={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
const window={__eclissiStageStorage:true,dispatchEvent(){}};
vm.runInNewContext(script,{local,window,parent:window,Event});
const w=window.EclissiShareKeys;
assert.equal(w.snapshot().unlimited,true);
assert.equal(w.snapshot().spent,0);
for(const city of ['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','gravita','fuoco','terra'])
 for(let i=1;i<=3;i++){const id='letter:'+city+':'+i;assert.equal(w.spend(id,10).ok,true);assert.equal(w.claimed(id),true);assert.equal(w.spend(id,10).already,true)}
assert.equal(w.snapshot().spent,300);assert.equal(w.snapshot().balance,0);
assert.equal(w.spend('fake',10).ok,false);assert.equal(w.spend('letter:luce:1',1).ok,false);
window.__eclissiStageStorage=false;assert.equal(w.snapshot().unlimited,false);assert.equal(w.spend('letter:luce:1').already,true);
storage.clear();assert.equal(w.spend('letter:luce:1').reason,'keys');
storage.set('eclissi.campagna.chiavi-condivisione.v1',JSON.stringify({schema:1,balance:15,receipts:{}}));assert.equal(w.spend('letter:luce:1').ok,true);assert.equal(w.snapshot().balance,5);assert.equal(w.spend('letter:luce:2').reason,'keys');
console.log('PASS sharing keys: shared 10-city wallet, 300 consumed tracked once, unlimited trial, finite balance, insufficient, invalid receipts.');
