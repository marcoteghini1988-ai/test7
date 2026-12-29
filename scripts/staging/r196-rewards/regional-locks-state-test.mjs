import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const paths=['terra-interiors/locks.js','suggelli-ombra/scene.js','vento-interni/locks.js','cassaforte-gravita/scene.js','dischi-rame/scene.js','ghiaccio-interni/locks/scene.js','caveau-metallo/scene.js','conchiglia/conchiglia.js'];
for(const p of paths){
 const s=fs.readFileSync('dist-stage/campagna/'+p,'utf8');
 const settled=s.match(/const settled=i=>[^\n]*;/)[0];
 const c=vm.createContext({receipts:[{ok:true,cards:[{id:'official-rare'}]},{ok:true,preview:true,cards:[{id:'reserved-L',reserved:true}]},{ok:true,normal:600,repairs:2},undefined]});
 vm.runInContext(settled+';globalThis.settled=settled;',c);assert.equal(c.settled(0),true);assert.equal(c.settled(1),false);assert.equal(c.settled(2),true);assert.equal(c.settled(3),false);
 assert.equal(s.includes('Rivedi premi'),false);assert.equal(s.includes('Rivedi ricompensa'),false);
 assert.match(s,/done\.dataset\.r80Manual='true'/);assert.match(s,/finishReceipt\?\.\(display,hide\)/);
 assert.match(s,/s\.(?:cart|shore)\.disabled=[^;]*settled\(i\)/);assert.match(s,/s\.foil\.hidden=[^;]*settled\(i\)/);
 assert.match(s,/if\(r\.already\)\{hide\(\);return;\}nativeCards\(r\)/);assert.match(s,/if\(!r\.already\)receipt\(r,i\)/);
 assert.match(s,/if\(mode\|\|busy\|\|st\[1\]<2\|\|settled\(1\)\)return/);
 console.log('PASS',p);
}
const p=fs.readFileSync('dist-stage/campagna/prismi/scene.js','utf8');
assert.equal(/Rivedi premi|Rivedi ricompensa|playReceiptAgain/.test(p),false);
assert.match(p,/done\.dataset\.r80Manual='true'/);assert.match(p,/finishReceipt\?\.\(display,close\)/);assert.match(p,/if\(result\.already\)\{world\.dataset\.r196Settled='true'/);assert.match(p,/if\(!ledger\(\)\?\.claimed\?\.\(spec.id\)\)/);
console.log('PASS Luce canonical receipt and pending exclusive');
