import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const module={exports:{}};
vm.runInNewContext(readFileSync(new URL('./fulmine/voltera-economia.js',import.meta.url),'utf8'),{module,structuredClone});
const factory=module.exports,key='eclissi.collaudo.fulmine.frammento-quarto.v1';
for(const central of [false,true])test(`Special fragment: Central ${central?'restored':'offline'}, only reserves depend on it`,()=>{
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 const api=factory({storage});
 if(central){const offer=api.start('centrale');assert.equal(api.start('centrale',offer.prisms).ok,true);assert.equal(api.finish('centrale',api.quote('centrale').cost).ok,true)}
 assert.equal(api.openLock('quarta','speciale').reason,'speciale');storage.setItem(key,'trovato');
 assert.equal(api.openLock('quarta','comune').reason,'chiave-diversa');
 assert.equal(api.openLock('quarta','speciale').ok,true);assert.equal(api.lockOpen('quarta'),true);assert.equal(api.openLock('quarta','speciale').already,true);
 assert.equal(api.commonFragments(),0);api.simulate(1,3);assert.equal(api.commonFragments(),1);
 const reserve=api.openLock('destra','comune');assert.equal(reserve.ok,central);if(!central)assert.equal(reserve.reason,'centrale');assert.equal(api.commonFragments(),central?0:1);assert.equal(api.lockOpen('destra'),central);
});
