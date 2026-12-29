import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const tests={
 fulmine:'fulmine/decisioni/scene.js',luce:'campagna/scelte-luce/scene.js',ombra:'campagna/custode-ombra/custode.js',metallo:'campagna/cantiere-metallo/cantiere.js',ghiaccio:'campagna/ghiaccio-interni/salvage/scene.js',vento:'campagna/vento-interni/salvage.js',fuoco:'campagna/cantiere-fuoco/cantiere.js',gravita:'campagna/cantiere-masse-erranti/scene.js',terra:'campagna/terra-interiors/other.js',acqua:'campagna/rimessa-acqua/rimessa.mjs'};
for(const [city,file] of Object.entries(tests)){
 const s=fs.readFileSync('sharing/'+file,'utf8'),m=s.match(/function shareLetterSpend\(city,i\)\{[\s\S]*?\n\s*\}/);assert(m,city);
 assert(s.includes("shareLetterSpend('"+city+"',i)"));
 assert(s.includes('shareLetterBadge('));
 const receipts=new Set(),calls=[];let balance=10,unlimited=false;
 const ctx={window:{EclissiShareKeys:{spend(id,cost){calls.push([id,cost]);if(receipts.has(id))return{ok:true,already:true};if(!unlimited&&balance<cost)return{ok:false,reason:'keys'};receipts.add(id);if(!unlimited)balance-=cost;return{ok:true,already:false}}}}};
 vm.createContext(ctx);vm.runInContext(m[0],ctx);
 const fn=ctx.shareLetterSpend;
 let r=fn(city,0);assert(r.ok&&!r.already);assert.equal(balance,0);assert.equal(fn(city,0).already,true);assert.equal(fn(city,1).ok,false);
 unlimited=true;assert.equal(fn(city,1).ok,true);assert.equal(fn(city,2).ok,true);assert.equal(receipts.size,3);assert.deepEqual([...receipts],['letter:'+city+':1','letter:'+city+':2','letter:'+city+':3']);assert(calls.every(c=>c[1]===10));
 delete ctx.window.EclissiShareKeys;assert.equal(fn(city,0).ok,false);
 console.log('PASS',city,'10-key stable receipt + finite insufficient + unlimited + missing wallet fail closed');
}
