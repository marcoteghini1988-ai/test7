const {test}=require('node:test'), assert=require('node:assert/strict');
const m={exports:{}}; require('node:vm').runInNewContext(require('node:fs').readFileSync('regole.js','utf8'),{module:m});const R=m.exports;
test('nove sfide distinte prima del boss, nessun restauro prima',()=>{
 const s=R.create();assert.equal(R.ripara(s,'torre'),false);assert.equal(R.sconfiggiBoss(s),false);
 assert.equal(R.vittoria(s,R.incontri[0]),true);assert.equal(R.vittoria(s,R.incontri[0]),false);assert.equal(R.arenaAperta(s),false);
 R.incontri.slice(1).forEach(i=>R.vittoria(s,i));assert.equal(R.arenaAperta(s),true);assert.equal(R.ripara(s,'arena'),false);
 assert.equal(R.sconfiggiBoss(s),true);assert.equal(R.sconfiggiBoss(s),false);
 assert.equal(s.crediti,R.premio+R.bonusCollaudo);for(const k of R.keys){assert.equal(R.ripara(s,k),true);assert.equal(R.ripara(s,k),false);}
 assert.equal(s.riparati.size,7);assert.equal(s.crediti,0);
});
test('tre chiavi di prova aprono tre botole distinte solo dopo il restauro',()=>{
 const s=R.create();assert.equal(R.apriBotola(s,1),false);R.incontri.forEach(i=>R.vittoria(s,i));R.sconfiggiBoss(s);R.ripara(s,'serrature');
 assert.equal(R.apriBotola(s,4),false);
 for(const k of [1,2,3]){assert.equal(R.apriBotola(s,k),true);assert.equal(R.apriBotola(s,k),false);}
 assert.equal(s.botole.size,3);assert.equal(s.crediti,300);
});

test('solo il restauro della Centrale accende il condotto, anche dopo gli altri sei',()=>{
 const s=R.create();
 assert.equal(R.condottoAcceso(s),false);
 assert.equal(R.ripara(s,'centrale'),false);
 R.incontri.forEach(i=>R.vittoria(s,i));R.sconfiggiBoss(s);
 R.keys.filter(k=>k!=='centrale').forEach(k=>assert.equal(R.ripara(s,k),true));
 assert.equal(R.condottoAcceso(s),false);
 assert.equal(s.crediti,R.costo);
 assert.equal(R.ripara(s,'centrale'),true);
 assert.equal(R.condottoAcceso(s),true);
 assert.equal(s.crediti,0);
 assert.equal(R.condottoAcceso(R.create()),false);
});
