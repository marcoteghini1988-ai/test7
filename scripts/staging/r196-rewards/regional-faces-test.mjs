import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const paths=['terra-interiors/locks.js','suggelli-ombra/scene.js','vento-interni/locks.js','cassaforte-gravita/scene.js','dischi-rame/scene.js','ghiaccio-interni/locks/scene.js','caveau-metallo/scene.js','conchiglia/conchiglia.js','prismi/scene.js'];
for(const p of paths){
 const s=fs.readFileSync('dist-stage/campagna/'+p,'utf8'),start=s.indexOf('function currentFace('),end=s.indexOf('\n }',start)+3;
 const f=s.slice(start,end),calls=[];
 const c=vm.createContext({window:{frameElement:{r197RewardFace:{canFace:id=>id==='official',mountFace:(h,id)=>{calls.push(id);h.dataset.r197NativeFace='true';h.dataset.r197CardId=id;return true;}}}},create:(tag,cls)=>({tag,cls,dataset:{},style:{},setAttribute(){}})});
 vm.runInContext(f+';globalThis.face=currentFace',c);
 const valid=c.face('f1-card-front','official');assert.equal(valid.dataset.r197NativeFace,'true');assert.equal(valid.dataset.r197CardId,'official');assert.equal(valid.style.position,'absolute');
 const inspect=c.face('f1-inspect-card','official');assert.equal(inspect.dataset.r197CardId,'official');assert.equal(inspect.style.aspectRatio,'2 / 3');
 const invalid=c.face('f1-card-front','unapproved');assert.equal(invalid.dataset.r197Unavailable,'true');assert.equal(invalid.textContent,'Carta non disponibile');assert.deepEqual(calls,['official','official']);
 assert.match(s,/card\.dataset\.cardId=id\|\|''/);assert.match(s,/currentFace\('f1-inspect-card',id\)/);assert.equal(/(?:img|im)\([^\n]*'f1-(?:card-front|inspect-card)'[^\n]*path|(?:Wallet|suggelliWallet)\?\.mountFace/.test(s),false);
 console.log('PASS',p);
}
