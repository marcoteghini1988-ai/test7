import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const state = await readFile(new URL('../public/fulmine/officina/state.js', import.meta.url));
const {fresh,view,act} = await import('data:text/javascript;base64,'+state.toString('base64'));
test('due postazioni, spese distinte e ritiro unico anche dopo il rientro',()=>{
 let s=fresh();
 assert.equal(act(s,'support','start',1000),null);
 for(const key of ['support','mother']){
  assert.ok(act(s,key,'deposit',1000));
  assert.ok(act(s,key,'start',1000));
  assert.equal(act(s,key,'collect',5000),null);
  assert.equal(act(s,key,'start',5000),null);
  assert.equal(view(s,key,5000),'working');
 }
 assert.equal(s.balance,27);
 s=JSON.parse(JSON.stringify(s));
 for(const key of ['mother','support']){
  assert.equal(view(s,key,15000),'ready');
  assert.ok(act(s,key,'collect',15000));
  assert.equal(act(s,key,'collect',15000),null);
 }
 assert.equal(s.balance,27);
});
test('restauro persistente senza cambiare mercato o saldo della Centrale',async()=>{
 const src=await readFile(new URL('../public/campagna/economia.js',import.meta.url),'utf8');
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
 const root={};runInNewContext(src,root);
 const make=()=>root.CampagnaEconomia.create('Fulmine',{storage,now:()=>1000});
 const eco=make();
 assert.equal(eco.workshop.isRestored(),false);
 assert.ok(eco.workshop.restore());
 assert.equal(make().workshop.isRestored(),true);
 assert.equal(make().market.isRestored(),false);
 assert.equal(make().status().marketCredits,0);
});
