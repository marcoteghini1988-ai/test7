import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ALL_COUNTER_CARDS} from './fleetNext/counterElementalCards.js';
import {cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {projectFleetSlots} from './fleetNext/battlePresentation.js';
import {OFFICIAL_CARD_CATALOG,approvedCardAcquisitionStatus} from './overhaul/progressionCatalog.js';
import {fullBleedArt,fullBleedFields} from './legendaryFronts.js';
import {hasCounter40Front} from './counter40Fronts.js';
import {cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';

const traps=['counter-t01-l','counter-t03-l','counter-t04-e'];
test('37 open defenses and 3 traps keep their original catalog entries and rules',()=>{
 const batch=ALL_COUNTER_CARDS.filter(c=>c.playable&&(c.counterMode==='open'&&c.counterFamily!=='D02'||traps.includes(c.id)));
 assert.equal(new Set(batch.map(c=>c.id)).size,40);
 assert.equal(ALL_COUNTER_CARDS.filter(c=>hasCounter40Front(c.id)).length,40);
 assert.equal(batch.filter(c=>!approvedCardAcquisitionStatus(c.id).available).length,19);
 for(const c of batch){
  const {id}=c;
  assert.equal(OFFICIAL_CARD_CATALOG.filter(x=>x.id===id).length,1);
  assert.equal(c.counterMode,traps.includes(id)?'covered':'open');
  const original='/assets/counter-cards/defenses40/'+id+'.webp';
  assert.ok(existsSync('public'+original));
  const path=c.rarita==='Leggendaria'?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/fb2bee6cbec6034261456d4681b5b4849c69886d/asset-sources/prisma64/'+id+'.webp':original;
  for(const resolve of [cardPreviewFacePath,cardDisplayFacePath,fullBleedArt])assert.equal(resolve(id),path);
  for(const lang of ['it','en']){
   const f=fullBleedFields(id,lang);
   assert.equal(f.name,lang==='it'?c.nome:c.name);
   assert.equal(localizedCardText(c,lang).description,lang==='it'?c.descriptionIt:c.description);
   assert.equal(cardTextSvgContents(id,lang),'');
   assert.equal(f.fixed,true);
   assert.equal(f.tier,'crel'.indexOf(id.at(-1)));
  }
 }
});
test('Hidden traps disclose no identity to the opponent until revealed',()=>{
 for(const id of traps){
  const entry={id,hidden:true},side={defenses:[entry]};
  assert.equal(projectFleetSlots(side,[],'B','A')[2].id,undefined);
  assert.equal(projectFleetSlots(side,[],'B','B')[2].id,id);
  entry.publicRevealed=true;
  assert.equal(projectFleetSlots(side,[],'B','A')[2].id,id);
  assert.equal(entry.hidden,true);
 }
});
