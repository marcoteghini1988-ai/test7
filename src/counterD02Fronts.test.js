import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ALL_COUNTER_CARDS} from './fleetNext/counterElementalCards.js';
import {cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {OFFICIAL_CARD_CATALOG,approvedCardAcquisitionStatus} from './overhaul/progressionCatalog.js';
import {fullBleedArt,fullBleedFields} from './legendaryFronts.js';
import {hasD02Front} from './counterD02Fronts.js';

test('D02 uses exactly 40 existing editions and keeps all ten Legendary cards reserved',()=>{
 const cards=ALL_COUNTER_CARDS.filter(c=>c.counterFamily==='D02');
 assert.equal(cards.length,40);
 assert.equal(new Set(cards.map(c=>c.id)).size,40);
 assert.equal(ALL_COUNTER_CARDS.filter(c=>hasD02Front(c.id)).length,40);
 assert.equal(cards.filter(c=>!approvedCardAcquisitionStatus(c.id).available).length,10);
 for(const c of cards){
  const {id,effectSpec:{reduction,turns}}=c;
  assert.equal(OFFICIAL_CARD_CATALOG.filter(row=>row.id===id).length,1);
  assert.equal(approvedCardAcquisitionStatus(id).available,c.rarita!=='Leggendaria');
  const original='/assets/counter-cards/d02/'+id+'.webp';
  assert.ok(existsSync('public'+original));
  const path=c.rarita==='Leggendaria'?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/fb2bee6cbec6034261456d4681b5b4849c69886d/asset-sources/prisma64/'+id+'.webp':original;
  assert.equal(fullBleedArt(id),path);
  assert.equal(cardDisplayFacePath(id),path);
  assert.equal(cardPreviewFacePath(id),path);
  for(const lang of ['it','en']){
   const f=fullBleedFields(id,lang);
   assert.equal(f.name,lang==='it'?c.nome:c.name);
   assert.equal(f.accent,'#45CFE5');
   assert.equal(f.miniPrimary,'−'+reduction+'%');
   assert.equal(f.lines[1],lang==='it'?(turns===2?'per 2 turni avversari.':'per 1 turno avversario.'):(turns===2?'for 2 enemy turns.':'for 1 enemy turn.'));
   assert.equal(f.fixed,true);
  }
 }
 for(const invalid of ['counter-d02-plasma','counter-d02-unknown-l','counter-d02-gravity-e-x'])assert.equal(hasD02Front(invalid),false);
});
