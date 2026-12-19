import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const script=readFileSync(new URL('../public/campagna/economia.js',import.meta.url),'utf8');
const names=['Fulmine','Luce','Acqua','Ombra','Metallo','Ghiaccio','Vento','Fuoco','Gravità','Terra'];
function setup(){
 const files=new Map();
 let seconds=1000, locked=false;
 const storage={getItem:k=>files.get(k)??null,setItem:(k,v)=>{if(locked)throw Error('Storage unavailable');files.set(k,v);}};
 const open=name=>{
  const c=vm.createContext({localStorage:storage});
  vm.runInContext(script,c);
  return c.CampagnaEconomia.create(name,{now:()=>seconds});
 };
 return {open,move:s=>{seconds+=s;},failWrites:()=>{locked=true;}};
}
const receipt={inventory:{'official-card-id':1},pack:{cards:['a','b','c','d','e'],stage:'sealed'}};

test('all ten Shop balances start empty and only their own restored central can generate them',()=>{
 const {open,move}=setup();
 const cities=names.map(open);
 for(const [i,city] of cities.entries()){
  assert.equal(city.market.snapshot().credits,0,names[i]);
  city.credit(69);
  assert.equal(city.market.commit({cost:1,revision:0,receipt}),null);
 }
 for(const [i,city] of cities.entries()){
  assert.equal(city.activate().ok,true);
  move(60);
  assert.equal(city.market.snapshot().credits,8,names[i]);
  assert.equal(city.status().credits,69);
  if(i+1<cities.length)assert.equal(cities[i+1].market.snapshot().credits,0);
 }
});

test('buy from generated credits at zero energy; resume exact pack across reload with one debit',()=>{
 const {open,move}=setup();
 const a=open('Fulmine'), b=open('Fuoco');
 a.credit(42);b.credit(350);a.activate();
 move(120);assert.equal(a.consume(60).ok,true);assert.equal(a.status().energy,0);
 const rev=a.market.snapshot().revision;
 assert.equal(a.market.commit({cost:8,revision:rev,receipt}).credits,8);
 assert.equal(a.market.commit({cost:8,revision:rev,receipt}),null);
 assert.equal(a.status().credits,42);
 assert.equal(a.status().energy,0);
 const reloaded=open('Fulmine');
 assert.equal(reloaded.status().level,1);
 assert.equal(reloaded.market.snapshot().credits,8);
 assert.deepEqual(JSON.parse(JSON.stringify(reloaded.market.snapshot().receipt)),receipt);
 assert.equal(b.market.commit({cost:8,revision:0,receipt}),null);
 assert.equal(b.status().credits,350);
 move(86400);
 assert.equal(open('Fulmine').market.snapshot().credits,500);
});

test('failed save does not debit; upgrading uses the existing upgrade funds and changes rate',()=>{
 const {open,move,failWrites}=setup();
 const a=open('Terra');a.credit(50);a.activate();move(60);
 assert.equal(a.upgrade().ok,true);assert.equal(a.status().credits,25);
 const reloaded=open('Terra');assert.equal(reloaded.market.snapshot().rate,14);
 move(60);assert.equal(reloaded.market.snapshot().credits,22);
 failWrites();
 assert.equal(reloaded.market.commit({cost:10,revision:0,receipt}),null);
 assert.equal(reloaded.market.snapshot().credits,22);
 assert.equal(reloaded.market.snapshot().receipt,null);
});
