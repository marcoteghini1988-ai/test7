const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const local=__dirname+'/storage-966-safe.js';
const script=fs.readFileSync(fs.existsSync(local)?local:__dirname+'/../dist-stage/__collaudo-storage.js','utf8');
const old='eclissi:collaudo-gioco:v1:', dest='eclissi:collaudo-gioco:robot-combo-966:base:v1:', marker='eclissi:robot-combo-966:imported:base:v1';
const key='eclissi_fleet_collection_v2', wallet=n=>JSON.stringify({schema:4,credits:n});
const map=new Map([[old+key,wallet(1234)],[old+'city-receipt','old-city'],[key,wallet(999)]]);
function run(failAt=0){
 let count=0;const native={get length(){return map.size},key:i=>[...map.keys()][i]??null,getItem:k=>map.get(k)??null,setItem:(k,v)=>{if(++count===failAt)throw Error('quota');map.set(k,String(v));},removeItem:k=>map.delete(k)};
 const document={createElement:()=>({}),head:{append(){}}};
 const g={document,location:{search:'?robotCombo966=1',pathname:'/robot-combo-966.html'},URLSearchParams,localStorage:native,sessionStorage:native,addEventListener(){}};g.window=g;g.parent=g;g.top=g;
 vm.createContext(g);vm.runInContext(script,g);return g;
}
let g=run(2);
assert.equal(g.__robotCombo966Storage.copyFailed,true);assert.equal(map.has(dest+key),false);assert.equal(map.has(dest+'city-receipt'),false);
g.localStorage.setItem(key,wallet(17));
g=run();assert.equal(g.__robotCombo966Storage.copyFailed,true);assert.equal(map.get(marker),'retained');assert.equal(JSON.parse(g.localStorage.getItem(key)).credits,17);assert.equal(g.localStorage.getItem('city-receipt'),null);
g=run();assert.equal(g.__robotCombo966Storage.copyFailed,true);assert.equal(JSON.parse(g.localStorage.getItem(key)).credits,17);g.localStorage.clear();g=run();assert.equal(g.localStorage.getItem('city-receipt'),null);assert.equal(g.__robotCombo966Storage.copyFailed,true);
assert.equal(map.get(old+key),wallet(1234));assert.equal(map.get(old+'city-receipt'),'old-city');assert.equal(map.get(key),wallet(999));
map.delete(marker);g=run(2);assert.equal(g.__robotCombo966Storage.copyFailed,true);g=run();assert.equal(g.__robotCombo966Storage.copyFailed,false);assert.equal(JSON.parse(g.localStorage.getItem(key)).credits,1234);assert.equal(g.localStorage.getItem('city-receipt'),'old-city');assert.equal(map.get(marker),'1');
console.log('PASS quota rollback, retry into blank, nonempty profile retained without mixing, repeated reload/reset, source and official untouched');
