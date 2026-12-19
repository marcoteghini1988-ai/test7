import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {cardFrontLayout} from './cardFrontLayout.js';
import {FAN_FRAGMENT_CARD_IDS} from './fanFragmentSpec.js';
import {WEAPON_NEAR_FINAL_BY_ID as catalog,WEAPON_STRATEGIC_PRINT_BY_ID as print} from './fleetNext/weaponRarityEvolutions.js';
import {card,cardPreviewFacePath} from './fleetNext/rules.js';
import {localizedCardText} from './cardTextPresentation.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolveFleetNextTurn,resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {fleetWeaponProjectiles} from './maglioBattleVisuals.js';

const families=[
 ['weapon-confirmed-plasma-nucleo',[17,43,102,144],'','',['escort']],
 ['weapon-new-cryogenic-03',[11,28,66,93],'MADRE','MOTHER',['part'],true],
 ['weapon-confirmed-cryogenic-pistoni',[11,28,66,93],'PER TURNO','PER TURN',['escort']],
 ['weapon-confirmed-cryogenic-obice-polare',[7,18,44,61],'PER MACCHINA','PER MACHINE',['escort','escort','part']]
];
const suffixes=['','-rarity-r','-rarity-e','-rarity-l'];

const singleShots=['ionic-01','ionic-02','ionic-03','mineral-01','mineral-02',
 'aerial-01','aerial-02','radiant-01','radiant-02','radiant-03']
 .flatMap(key=>suffixes.map(suffix=>'weapon-base-'+key+suffix));

const terrainIds=[
 'weapon-base-void-01','weapon-base-void-02','weapon-base-void-03',
 'weapon-base-gravity-01','weapon-base-gravity-02','weapon-base-gravity-03',
 'weapon-confirmed-metallic-maglio','weapon-confirmed-metallic-slitta',
 'weapon-confirmed-refrigerant-compression','weapon-designed-cryogenic-ago-inverno-nero'
].flatMap(stem=>suffixes.map(s=>stem+s));

const fourthIds=[
 "weapon-designed-ionic-sonda-ionica",
 "weapon-designed-cryogenic-cannone-condensazione",
 "weapon-designed-cryogenic-batteria-dardi-polari",
 "weapon-transferred-mineral-sirio",
 "weapon-sequence-1",
 "weapon-designed-metallic-rivetti-magnetici",
 "weapon-designed-metallic-obice-pioggia-schegge"
].flatMap(stem=>suffixes.map(s=>stem+s));

const fifthBatch=[
 ['weapon-designed-metallic-recuperatore-termobalistico',2,31,2],
 ['weapon-designed-metallic-recuperatore-termobalistico-rarity-l',3,43,2],
 ['weapon-designed-metallic-frantumatore-induzione',2,37,1],
 ['weapon-designed-metallic-frantumatore-induzione-rarity-l',3,54,1],
 ['weapon-designed-metallic-perforatore-cascata',2,65,3],
 ['weapon-designed-metallic-perforatore-cascata-rarity-l',3,91,3],
 ['weapon-designed-metallic-artiglieria-schegge',1,20,2],
 ['weapon-designed-metallic-artiglieria-schegge-rarity-e',2,48,2],
 ['weapon-designed-metallic-artiglieria-schegge-rarity-l',3,67,2],
 ['weapon-base-ionic-04',1,34,1],
 ['weapon-base-ionic-04-rarity-e',2,82,1],
 ['weapon-base-ionic-04-rarity-l',3,115,1],
 ['weapon-designed-metallic-ganasce-magnetiche',1,14,3],
 ['weapon-designed-metallic-ganasce-magnetiche-rarity-e',2,34,3],
 ['weapon-designed-metallic-ganasce-magnetiche-rarity-l',3,46,3],
 ['weapon-designed-metallic-collassatore-lega',2,41,3],
 ['weapon-designed-metallic-collassatore-lega-rarity-l',3,57,3],
 ['weapon-designed-ionic-nucleo-folgore',1,24,3],
 ['weapon-designed-ionic-nucleo-folgore-rarity-e',2,58,3],
 ['weapon-designed-ionic-nucleo-folgore-rarity-l',3,81,3],
 ['weapon-designed-ionic-martello-tuono',1,28,1],
 ['weapon-designed-ionic-martello-tuono-rarity-e',2,66,1],
 ['weapon-designed-ionic-martello-tuono-rarity-l',3,94,1],
 ['weapon-designed-ionic-lancia-comando-ionico',1,38,1],
 ['weapon-designed-ionic-lancia-comando-ionico-rarity-e',2,92,1],
 ['weapon-designed-ionic-lancia-comando-ionico-rarity-l',3,128,1]
];
const sixthIds=[
 'weapon-designed-ionic-condensatore-tempesta',
 'weapon-designed-ionic-condensatore-tempesta-rarity-l',
 'weapon-designed-ionic-giudizio-temporale',
 'weapon-designed-plasma-mortaio-magmatico',
 'weapon-designed-plasma-mortaio-magmatico-rarity-e',
 'weapon-designed-plasma-mortaio-magmatico-rarity-l',
 'weapon-designed-plasma-inceneritore-rotante',
 'weapon-designed-plasma-inceneritore-rotante-rarity-l',
 'weapon-designed-plasma-sistema-binario',
 'weapon-designed-plasma-accoppiatore-termofagico',
 'weapon-designed-plasma-accoppiatore-termofagico-rarity-l',
 'weapon-designed-plasma-obice-crogiolo',
 'weapon-designed-plasma-obice-crogiolo-rarity-e',
 'weapon-designed-plasma-obice-crogiolo-rarity-l',
 'weapon-designed-plasma-batteria-tre-ugelli',
 'weapon-designed-plasma-batteria-tre-ugelli-rarity-e',
 'weapon-designed-plasma-batteria-tre-ugelli-rarity-l',
 'weapon-designed-plasma-condensatore-pirobalistico',
 'weapon-designed-plasma-condensatore-pirobalistico-rarity-e',
 'weapon-designed-plasma-condensatore-pirobalistico-rarity-l',
 'weapon-memory-plasma',
 'weapon-memory-plasma-rarity-l'
];
const seventhIds=[
 'weapon-designed-plasma-torretta-piroclastica',
 'weapon-designed-plasma-torretta-piroclastica-rarity-e',
 'weapon-designed-plasma-torretta-piroclastica-rarity-l',
 'weapon-confirmed-refrigerant-gemellata',
 'weapon-confirmed-refrigerant-gemellata-rarity-e',
 'weapon-confirmed-refrigerant-gemellata-rarity-l',
 'weapon-designed-refrigerant-idrocannone-doppia-mandata',
 'weapon-designed-refrigerant-idrocannone-doppia-mandata-rarity-e',
 'weapon-designed-refrigerant-idrocannone-doppia-mandata-rarity-l',
 'weapon-designed-refrigerant-diffusore-marea',
 'weapon-designed-refrigerant-diffusore-marea-rarity-e',
 'weapon-designed-refrigerant-diffusore-marea-rarity-l',
 'weapon-designed-refrigerant-torretta-crioguidata',
 'weapon-designed-refrigerant-torretta-crioguidata-rarity-e',
 'weapon-designed-refrigerant-torretta-crioguidata-rarity-l',
 'weapon-designed-refrigerant-ariete-fosse',
 'weapon-designed-refrigerant-ariete-fosse-rarity-e',
 'weapon-designed-refrigerant-ariete-fosse-rarity-l',
 'weapon-new-cryogenic-05',
 'weapon-new-cryogenic-05-rarity-e',
 'weapon-new-cryogenic-05-rarity-l',
 'weapon-confirmed-cryogenic-scarica-brina',
 'weapon-confirmed-cryogenic-scarica-brina-rarity-l',
 'weapon-designed-cryogenic-acceleratore-boreale',
 'weapon-designed-cryogenic-acceleratore-boreale-rarity-e',
 'weapon-designed-cryogenic-acceleratore-boreale-rarity-l',
 'weapon-designed-cryogenic-compressore-impulso',
 'weapon-designed-cryogenic-compressore-impulso-rarity-e',
 'weapon-designed-cryogenic-compressore-impulso-rarity-l'
];
const eleventhIds=[
 'weapon-design-20261126-refrigerant-pressione-isobarica',
 'weapon-design-20261126-refrigerant-pressione-isobarica-rarity-e',
 'weapon-design-20261126-refrigerant-pressione-isobarica-rarity-l',
 'weapon-base-radiant-04',
 'weapon-base-radiant-04-rarity-e',
 'weapon-base-radiant-04-rarity-l',
 'weapon-design-20261126-radiant-concentrazione-solare',
 'weapon-design-20261126-radiant-concentrazione-solare-rarity-l',
 'weapon-design-20261126-radiant-fotoni-riflessi',
 'weapon-design-20261126-radiant-fotoni-riflessi-rarity-e',
 'weapon-design-20261126-radiant-fotoni-riflessi-rarity-l',
 'weapon-design-20261126-radiant-replicatore-olografico',
 'weapon-design-20261126-radiant-replicatore-olografico-rarity-l',
 'weapon-design-20261126-radiant-proiettore-olografico',
 'weapon-design-20261126-radiant-proiettore-olografico-rarity-l',
 'light-prism-deflector',
 'light-prism-deflector-rarity-e',
 'light-prism-deflector-rarity-l',
 'light-photon-weave',
 'light-photon-weave-rarity-e',
 'light-photon-weave-rarity-l',
 'weapon-designed-metallic-impatto-comandante',
 'weapon-designed-metallic-impatto-comandante-rarity-e',
 'weapon-designed-metallic-impatto-comandante-rarity-l'
];
const tenthIds=[
 "weapon-design-20261126-mineral-tempeste-silicee",
 "weapon-design-20261126-mineral-tempeste-silicee-rarity-e",
 "weapon-design-20261126-mineral-tempeste-silicee-rarity-l",
 "weapon-design-20261126-mineral-macigni-tettonici",
 "weapon-design-20261126-mineral-macigni-tettonici-rarity-e",
 "weapon-design-20261126-mineral-macigni-tettonici-rarity-l",
 "weapon-design-20261126-mineral-collettore-frammenti",
 "weapon-design-20261126-mineral-collettore-frammenti-rarity-e",
 "weapon-design-20261126-mineral-collettore-frammenti-rarity-l",
 "weapon-design-20261202-mineral-stratal-clamp",
 "weapon-design-20261202-mineral-stratal-clamp-rarity-e",
 "weapon-design-20261202-mineral-stratal-clamp-rarity-l",
 "weapon-design-20261202-mineral-quartz-fault-loom",
 "weapon-design-20261202-mineral-quartz-fault-loom-rarity-e",
 "weapon-design-20261202-mineral-quartz-fault-loom-rarity-l",
 "weapon-sequence-2",
 "weapon-sequence-2-rarity-e",
 "weapon-sequence-2-rarity-l",
 "weapon-sequence-3",
 "weapon-sequence-3-rarity-l",
 "weapon-designed-refrigerant-bassa-marea",
 "weapon-designed-refrigerant-bassa-marea-rarity-e",
 "weapon-designed-refrigerant-bassa-marea-rarity-l",
 "weapon-designed-refrigerant-alta-marea",
 "weapon-designed-refrigerant-alta-marea-rarity-l",
 "weapon-design-20261126-refrigerant-marea-laterale",
 "weapon-design-20261126-refrigerant-marea-laterale-rarity-e",
 "weapon-design-20261126-refrigerant-marea-laterale-rarity-l"
];
const ninthIds=[
 "weapon-design-20261126-void-inversione-vitale",
 "weapon-design-20261126-void-inversione-vitale-rarity-e",
 "weapon-design-20261126-void-inversione-vitale-rarity-l",
 "weapon-design-20261126-void-drone-parassita",
 "weapon-design-20261126-void-drone-parassita-rarity-e",
 "weapon-design-20261126-void-drone-parassita-rarity-l",
 "weapon-design-20261126-void-estrattore-materia-oscura",
 "weapon-design-20261126-void-estrattore-materia-oscura-rarity-e",
 "weapon-design-20261126-void-estrattore-materia-oscura-rarity-l",
 "weapon-base-gravity-04",
 "weapon-base-gravity-04-rarity-e",
 "weapon-base-gravity-04-rarity-l",
 "weapon-design-20261126-gravity-massa-inerziale",
 "weapon-design-20261126-gravity-massa-inerziale-rarity-l",
 "weapon-design-20261126-gravity-implosore-singolarita",
 "weapon-design-20261126-gravity-implosore-singolarita-rarity-l",
 "weapon-design-20261126-gravity-oscurita-gravitazionale",
 "weapon-design-20261126-gravity-oscurita-gravitazionale-rarity-l",
 "weapon-base-mineral-03",
 "weapon-base-mineral-03-rarity-e",
 "weapon-base-mineral-03-rarity-l",
 "weapon-design-20261126-mineral-sismico-tettonico",
 "weapon-design-20261126-mineral-sismico-tettonico-rarity-e",
 "weapon-design-20261126-mineral-sismico-tettonico-rarity-l"
];
const eighthIds=[
 "weapon-base-aerial-03",
 "weapon-base-aerial-03-rarity-e",
 "weapon-base-aerial-03-rarity-l",
 "weapon-transferred-aerial-cicloreattore",
 "weapon-transferred-aerial-cicloreattore-rarity-l",
 "weapon-design-20261126-aerial-vortici-ciclonici",
 "weapon-design-20261126-aerial-vortici-ciclonici-rarity-l",
 "weapon-design-20261126-aerial-spinta-eolica",
 "weapon-design-20261126-aerial-spinta-eolica-rarity-e",
 "weapon-design-20261126-aerial-spinta-eolica-rarity-l",
 "weapon-design-20261126-aerial-boato-cosmico",
 "weapon-design-20261126-aerial-boato-cosmico-rarity-e",
 "weapon-design-20261126-aerial-boato-cosmico-rarity-l",
 "weapon-design-20261126-aerial-convertitore-cinetico",
 "weapon-design-20261126-aerial-convertitore-cinetico-rarity-e",
 "weapon-design-20261126-aerial-convertitore-cinetico-rarity-l",
 "weapon-design-20261201-aerial-harmonic-pressure-harp",
 "weapon-design-20261201-aerial-harmonic-pressure-harp-rarity-e",
 "weapon-design-20261201-aerial-harmonic-pressure-harp-rarity-l",
 "weapon-design-20261201-aerial-venturi-wake-shear",
 "weapon-design-20261201-aerial-venturi-wake-shear-rarity-e",
 "weapon-design-20261201-aerial-venturi-wake-shear-rarity-l",
 "weapon-base-void-04",
 "weapon-base-void-04-rarity-e",
 "weapon-base-void-04-rarity-l",
 "weapon-design-20261126-void-eclissi-quantistica",
 "weapon-design-20261126-void-eclissi-quantistica-rarity-e",
 "weapon-design-20261126-void-eclissi-quantistica-rarity-l"
];
const fifthIds=fifthBatch.map(([id])=>id);

test('La base comune accetta soltanto le 310 varianti approvate',()=>{
 const ids=['weapon-design-20261126-gravity-tenebre-infinite',...eleventhIds,...tenthIds,...ninthIds,...eighthIds,...seventhIds,...sixthIds,...fifthIds,...fourthIds,...terrainIds,...singleShots,...FAN_FRAGMENT_CARD_IDS.slice(0,4),...families.flatMap(([stem])=>suffixes.map(s=>stem+s))];
 assert.deepEqual(Object.keys(catalog).filter(fullBleedArt).sort(),ids.sort());
 assert.equal(new Set(ids.map(fullBleedArt)).size,310);
 for(const [stem] of families)assert.equal(fullBleedArt(stem+'-rarity-x'),null);
 assert.equal(fullBleedArt('weapon-memory-plasma-rarity-e'),null);
});

for(const [stem,values,it,en,targets,crystal=false] of families)for(const [tier,suffix] of suffixes.entries()){
 const id=stem+suffix;
 test(id+' · fronte, unità e regole IT/EN',()=>{
  assert.equal(cardPreviewFacePath(id),fullBleedArt(id));
  assert.equal(readFileSync('public'+fullBleedArt(id)).toString('ascii',8,12),'WEBP');
  const spec=print[id].effectSpec;
  assert.equal(values[tier],spec.baseDamage);
  for(const language of ['it','en']){
   const f=fullBleedFields(id,language);
   assert.equal(f.tier,tier);
   assert.equal(f.primary,'ATK '+values[tier]+' HP');
   assert.equal(f.unit,language==='it'?it:en);
   assert.equal(f.elementGlyph==='fire',spec.elementId==='plasma');
   assert.equal(f.duration[0],String(spec.durationTurns));
   assert.equal(f.cost[0],'0');
   assert.equal(localizedCardText(card(id),language).description,f.description);
   assert.equal(cardFrontLayout(f,true).find(s=>s.slot==='unit')?.value||'',f.unit);
   assert.equal(cardFrontLayout(f).filter(s=>s.slot==='unit').length,0);
   if(crystal)assert.ok(f.lines[1].endsWith('+'+[16,24,34,44][tier]+' HP.'));
   if(spec.durationTurns===2)assert.match(f.lines[1],/slot/);
  }
  assert.deepEqual(fullBleedFields(id,'de'),fullBleedFields(id,'en'));
 });
 test(id+' · bersagli effettivi con due Supporti',()=>{
  const b=createMaglioReviewBattle({cardId:id,supports:true});
  for(const side of Object.values(b.sides))side.generatorReadyAtTurn=999;
  const r=resolvePreparedFleetTurn(b,'A',{cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
  assert.ok(r.ok,r.reason);
  const shots=fleetWeaponProjectiles(r.events).filter(s=>s.cardId===id);
  assert.deepEqual(shots.map(s=>s.targetKind),targets);
  if(crystal)assert.equal(r.battle.sides.B.cryoCrystal?.polarity,'positive');
 });
}

for(const [tier,suffix] of suffixes.entries()){
 const id='weapon-new-cryogenic-03'+suffix;
 test(id+' · il bonus stampato coincide con il colpo di polarità opposta',()=>{
  const b=createMaglioReviewBattle({cardId:id,supports:true});
  for(const side of Object.values(b.sides))side.generatorReadyAtTurn=999;
  b.sides.B.cryoCrystal={owner:'A',polarity:'negative',expiresPly:b.ply+3};
  const result=resolvePreparedFleetTurn(b,'A',{cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
  assert.ok(result.ok,result.reason);
  const hit=result.events.find(e=>e.kind==='weapon-cryo-shot'&&e.cardId===id);
  assert.ok(hit.comboTriggered&&hit.comboActualDamage>0);
  assert.equal(hit.comboNominalDamage,[16,24,34,44][tier]);
  for(const lang of ['it','en']){
   const text=localizedCardText(card(id),lang);
   assert.ok(text.description.includes('+'+hit.comboNominalDamage+' HP.'));
  }
 });
}

for(const id of singleShots)test(id+' · fronte approvato e tiro reale',()=>{
 const {effectSpec:spec}=print[id];
 assert.equal(spec.damageMode,'base-shot');
 assert.equal(spec.durationTurns,1);
 assert.equal(cardPreviewFacePath(id),fullBleedArt(id));
 assert.equal(readFileSync('public'+fullBleedArt(id)).toString('ascii',8,12),'WEBP');
 const b=createMaglioReviewBattle({cardId:id,supports:true});
 for(const side of Object.values(b.sides))side.generatorReadyAtTurn=999;
 const result=resolvePreparedFleetTurn(b,'A',{cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
 assert.ok(result.ok,result.reason);
 const shots=fleetWeaponProjectiles(result.events).filter(s=>s.cardId===id);
 assert.equal(shots.length,1);
 assert.equal(shots[0].targetKind,'escort');
 assert.equal(shots[0].appliedPower,spec.baseDamage);
 for(const locale of ['it','en']){
  const f=fullBleedFields(id,locale);
  assert.equal(f.primary,'ATK '+shots[0].appliedPower+' HP');
  assert.equal(f.cost,locale==='it'?'0 Energia':'0 Energy');
  assert.equal(f.duration,locale==='it'?'1 turno':'1 turn');
  assert.equal(f.rarity,localizedCardText(card(id),locale).rarity);
  assert.equal(f.category,'ROBOT ATTACK');
  assert.equal(f.lines[1],locale==='it'?'su un bersaglio valido.':'at a valid target.');
 }
 assert.deepEqual(fullBleedFields(id,'fr'),fullBleedFields(id,'en'));
});

test('Le quaranta illustrazioni approvate conservano gli abbinamenti ID e SHA-256',()=>{
 const rows=singleShots.map(id=>id+' '+createHash('sha256').update(readFileSync('public'+fullBleedArt(id))).digest('hex'));
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),
  'cb926f51415b04653a3ffbc8452f16d858e4d90c94773937136b61e300a607cd');
});

function shotsOn(id,ice=false,supports=2){
 const battle=createMaglioReviewBattle({cardId:id,supports:true});
 battle.sides.B.escorts=battle.sides.B.escorts.slice(0,supports);
 if(ice)battle.terrain={id:'T01',untilPly:20};
 for(const side of Object.values(battle.sides))side.generatorReadyAtTurn=999;
 const result=resolvePreparedFleetTurn(battle,'A',{cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'},battle.turnStartedAtMs+1000);
 assert.ok(result.ok,result.reason);
 return fleetWeaponProjectiles(result.events).filter(x=>x.cardId===id);
}

for(const id of terrainIds)test('Fronte a tutta immagine e potenza effettiva · '+id,()=>{
 const shots=shotsOn(id),salvo=id.includes('maglio'),ice=id.includes('inverno-nero');
 assert.equal(cardPreviewFacePath(id),fullBleedArt(id));
 assert.equal(shots.length,ice?2:print[id].effectSpec.salvoCount||1);
 assert.equal(new Set(shots.map(x=>x.targetId)).size,ice?2:1);
 if(salvo)assert.equal(shots[0].salvo.damageScope,'total');
 for(const locale of ['it','en']){
  const f=fullBleedFields(id,locale),it=locale==='it';
  assert.equal(f.name,localizedCardText(card(id),locale).name);
  assert.equal(f.primary,'ATK '+shots[0].appliedPower+' HP');
  assert.equal(f.unit,ice?(it?'per Supporto':'per Support'):salvo?(it?'totale salva':'salvo total'):(it?'1 bersaglio':'1 target'));
  if(salvo)assert.ok(f.lines[0].startsWith(shots.length+' '));
  if(ice){
   const hits=shotsOn(id,true);
   assert.deepEqual(hits.map(x=>x.targetKind),['escort','escort','part']);
   assert.equal(shotsOn(id,true,1).length,1);
   assert.ok(f.lines[0].includes(hits[0].appliedPower+' HP'));
   assert.ok(f.lines[1].includes(hits[2].appliedPower+' '));
  }
 }
 assert.deepEqual(fullBleedFields(id,'de'),fullBleedFields(id,'en'));
});

test('Abbinamento dei quaranta fronti a tutta immagine approvati',()=>{
 const rows=terrainIds.map(id=>id+' '+createHash('sha256').update(readFileSync('public'+fullBleedArt(id))).digest('hex'));
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'ffc53a914a858a04d2706215d3904dc842ce0e3cf133e8b1c56b70213d4ea08e');
});

test('Quarto lotto · impronte dei 28 WebP approvati',()=>{
 const rows=fourthIds.map(id=>id+' '+createHash('sha256').update(readFileSync('public'+fullBleedArt(id))).digest('hex'));
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'1a484963a2390c45533541a849506a3163886ca14c18376aaee921006440df0e');
});

for(const id of fourthIds)test('Quarto lotto · '+id,()=>{
 const spec=print[id].effectSpec,profile=spec.weaponProfile,sequence=spec.damageMode==='sequence';
 const power=sequence?spec.soloDamage:profile.baseDamage;
 const b=createMaglioReviewBattle({cardId:id,supports:!sequence});
 for(const side of Object.values(b.sides))side.generatorReadyAtTurn=999;
 const order={targetKind:'part',targetId:'weapons',partId:'weapons',weaponFreezeSlot:1,pass:!sequence};
 let r=resolveFleetNextTurn(b,'A',{...order,cards:[0]},b.turnStartedAtMs+1000);
 assert.ok(r.ok,r.reason);
 assert.equal(cardPreviewFacePath(id),fullBleedArt(id));
 for(const l of ['it','en']){
  const f=fullBleedFields(id,l);
  assert.equal(f.name,localizedCardText(card(id),l).name);
  assert.equal(f.primary,'ATK '+power+' HP');
  assert.equal(parseInt(f.duration),spec.durationTurns);
  assert.equal(Boolean(f.unit),sequence||profile.pattern==='spread');
 }
 if(sequence){
  assert.equal(r.events.find(e=>e.kind==='weapon-sequence').appliedPower,power);
  for(const who of ['B','A']){
   r=resolveFleetNextTurn(r.battle,who,who==='B'?{pass:true}:order,r.battle.turnStartedAtMs+1000);
   assert.ok(r.ok,r.reason);
  }
  assert.equal(r.events.find(e=>e.kind==='weapon-sequence').appliedPower,power);
 }else{
  const shots=fleetWeaponProjectiles(r.events).filter(x=>x.cardId===id);
  assert.equal(shots.length,profile.shots||1);
  assert.ok(shots.every(s=>s.appliedPower===power));
  if(profile.pattern==='spread')assert.deepEqual(shots.map(s=>s.targetKind),['escort','escort','part']);
  if(profile.pattern==='weapon-slot-freeze')assert.ok(r.events.some(e=>e.kind==='weapon-slot-frozen'&&e.machineSlot===1));
  if(profile.pattern==='ion-probe')assert.ok(r.events.some(e=>e.probeMarkAfter));
 }
});

test('Robot Attack illustrati: terminologia delle Macchine su fronti e descrizioni IT/EN',()=>{
 const ids=Object.keys(catalog).filter(id=>fullBleedArt(id));
 assert.equal(ids.length,310);
 for(const id of ids){
  // The seventh batch replaces displayed text only. Keep the historical
  // source check for all 281 preceding editions and verify both UI locales for all 310.
  const original=[card(id).effectProposed,catalog[id].effectProposed,print[id]?.effectProposed];
  for(const text of [...(seventhIds.includes(id)?[]:original),
    ...['it','en'].flatMap(locale=>{
     const face=localizedCardText(card(id),locale);
     return [face.name,face.unit,...face.lines,face.description];
    })])assert.doesNotMatch(text||'',/\b(?:nav[ei]|navicell[ae]|ships?)\b/i,id);
 }
});

test('Quinto lotto · 26 illustrazioni approvate senza testi',()=>{
 const rows=fifthIds.map(id=>id+' '+createHash('sha256').update(readFileSync('public'+fullBleedArt(id))).digest('hex'));
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'d1e3bdc24ec71d050321f8580684d5489a90019f5ada24a5dd13c0b12d954200');
});

for(const [id,tier,power,turns] of fifthBatch)test(id+' · edizione reale, testo e durata del quinto lotto',()=>{
 assert.equal(cardPreviewFacePath(id),fullBleedArt(id));
 assert.equal(card(id).rarita,['Comune','Rara','Epica','Leggendaria'][tier]);
 assert.equal(print[id].effectSpec.durationTurns,turns);
 for(const language of ['it','en']){
  const f=fullBleedFields(id,language);
  assert.equal(f.tier,tier);
  assert.equal(f.primary,'ATK '+power+' HP');
  assert.equal(f.duration[0],String(turns));
  assert.equal(localizedCardText(card(id),language).description,f.description);
  assert.equal(cardFrontLayout(f,true).find(s=>s.slot==='unit')?.value||'',f.unit);
  if(id.startsWith('weapon-designed-metallic-collassatore-lega')){
   assert.equal(f.lines[1],language==='it'?'+'+power+' HP per macchina coinvolta, poi rilascio.':
    '+'+power+' HP per machine involved, then release.');
  }
 }
 assert.deepEqual(fullBleedFields(id,'fr'),fullBleedFields(id,'en'));
});

test('Sesto lotto · 22 WebP originali su percorso dedicato e testi locali',()=>{
 const rows=sixthIds.map(id=>{
  const path=fullBleedArt(id);
  assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/sixth/'+id+'.webp');
  assert.equal(cardPreviewFacePath(id),path);
  for(const locale of ['it','en']){
   const f=fullBleedFields(id,locale);
   assert.equal(f.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(card(id).rarita));
   assert.equal(localizedCardText(card(id),locale).description,f.description);
   assert.equal(cardFrontLayout(f,true).find(s=>s.slot==='unit').value,f.unit);
   assert.equal(Number(f.duration[0]),print[id].effectSpec.durationTurns);
  }
  assert.deepEqual(fullBleedFields(id,'de'),fullBleedFields(id,'en'));
  return id+' '+createHash('sha256').update(readFileSync('public'+path)).digest('hex');
 });
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'5c35dbb36c733cca421deae0d4b40aca668b762e1bbcd34f8ea82cd513c429d6');
});

test('Ottavo lotto · 28 fronti approvati, dati del catalogo e testi localizzati',()=>{
 const rows=eighthIds.map(id=>{
  const path=fullBleedArt(id);
  assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/eighth/'+id+'.webp');
  assert.equal(cardPreviewFacePath(id),path);
  const spec=catalog[id].effectSpec,p=spec.weaponProfile||spec;
  const value=p.damageStages?.join('/')??p.damagePerDiscard??p.baseDamage;
  for(const locale of ['it','en']){
   const f=fullBleedFields(id,locale);
   assert.equal(f.primary,p.conversionPercent?'ATK '+p.conversionPercent+'%':'ATK '+value+' HP');
   assert.equal(f.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(card(id).rarita));
   assert.equal(f.lines.length,2);
   assert.equal(f.description,localizedCardText(card(id),locale).description);
  }
  return id+' '+createHash('sha256').update(readFileSync('public'+path)).digest('hex');
 });
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'262556460c70cea4f1a8bad0a1b335835a826030dbba048efc05292565b36c05');
});

test('Ombriscarto · fronte esteso e miniatura IT/EN',()=>{
 const id='weapon-design-20261126-gravity-tenebre-infinite';
 const path=fullBleedArt(id);
 assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/ninth/'+id+'.webp');
 assert.equal(cardPreviewFacePath(id),path);
 assert.equal(createHash('sha256').update(readFileSync('public'+path)).digest('hex'),'9be4dc8d795c1d1f590c85210938f23c850f3e0fb3a7f1427955740eb65edbc4');
 for(const locale of ['it','en']){
  const f=fullBleedFields(id,locale);
  assert.equal(f.primary,'+3 / +4 HP');
  assert.equal(f.lines.length,5);
  assert.ok(f.lines.every(line=>localizedCardText(card(id),locale).description.includes(line)));
  assert.deepEqual(cardFrontLayout(f).filter(t=>f.lines.includes(t.value)).map(t=>t.y),[717,749,787,819,851]);
  assert.equal(cardFrontLayout(f,true).find(t=>t.slot==='primary').y,777);
 }
});
test('Nono lotto · le prime 24 edizioni restano invariate',()=>{
 assert.equal(ninthIds.length,24);
 const rows=ninthIds.map(id=>{
  const path=fullBleedArt(id);
  assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/ninth/'+id+'.webp');
  assert.equal(cardPreviewFacePath(id),path);
  const spec=catalog[id].effectSpec,p=spec.weaponProfile||spec;
  for(const locale of ['it','en']){
   const f=fullBleedFields(id,locale);
   assert.equal(f.primary,p.boostPercent?'ATK +'+p.boostPercent+'%':'ATK '+(p.perCardDamage??p.baseDamage)+' HP');
   assert.equal(Number(f.duration[0]),p.durationTurns);
   assert.equal(f.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(card(id).rarita));
   assert.equal(f.lines.length,2);
   assert.equal(f.description,localizedCardText(card(id),locale).description);
  }
  return id+' '+createHash('sha256').update(readFileSync('public'+path)).digest('hex');
 });
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'71026fe2a733a90f64f40c71f528975b2553abaea15817641eda60e8426ffb6b');
});

test('Decimo lotto · 28 edizioni e combo, mano e dettaglio IT/EN',()=>{
 assert.equal(tenthIds.length,28);
 const rows=tenthIds.map(id=>{
  const path=fullBleedArt(id);
  assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/tenth/'+id+'.webp');
  assert.equal(cardPreviewFacePath(id),path);
  const spec=catalog[id].effectSpec,p=spec.weaponProfile||spec;
  for(const locale of ['it','en']){
   const f=fullBleedFields(id,locale);
   const power=p.soloDamage??p.baseDamage;
   if(p.pattern==='high-tide'){
    assert.equal(f.primary,'ATK ×'+p.comboMultiplier);
    assert.ok(f.lines.join(' ').includes(String(p.maxDamage)));
   }else assert.ok(f.primary.startsWith('ATK '+power));
   if(p.sequenceStage)assert.ok(f.lines.join(' ').includes(p.chainDamage+' HP'));
   if(p.sequenceStage===2)assert.equal(f.duration,locale==='it'?'1 o 2 turni':'1 or 2 turns');
   if(p.recoilDamage)assert.ok(f.lines.join(' ').includes(p.recoilDamage+' HP'));
   assert.equal(f.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(card(id).rarita));
   assert.ok(f.lines.every(line=>localizedCardText(card(id),locale).description.includes(line)));
   assert.ok(cardFrontLayout(f,true).some(t=>t.value===f.primary));
  }
  return id+' '+createHash('sha256').update(readFileSync('public'+path)).digest('hex');
 });
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'9b0f343866414888dc4fd89305201bf8e910c809d0439b379063224d3606da17');
});

test('Undicesimo lotto · 24 fronti, immagini approvate e Cannone Solare IT/EN',()=>{
 assert.equal(eleventhIds.length,24);
 const rows=eleventhIds.map(id=>{
  const path=fullBleedArt(id);
  assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/eleventh/'+id+'.webp');
  assert.equal(cardPreviewFacePath(id),path);
  const spec=catalog[id].effectSpec;
  for(const locale of ['it','en']){
   const f=fullBleedFields(id,locale),mini=cardFrontLayout(f,true),full=cardFrontLayout(f);
   assert.equal(f.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(card(id).rarita));
   assert.ok(f.lines.every(line=>localizedCardText(card(id),locale).description.includes(line)));
   assert.ok(mini.some(t=>t.value===f.unit));
   if(id.includes('concentrazione-solare')){
    const [low,mid,high]=spec.weaponProfile.damages;
    assert.equal(f.primary,(locale==='it'?'DA SOLO':'ALONE')+' · '+high+' HP');
    assert.equal(f.context,locale==='it'?'NEL TUO TURNO · UN SOLO COLPO':'ON YOUR TURN · ONE SHOT');
    assert.ok(full.some(t=>t.value===f.context));
    assert.deepEqual(f.lines,locale==='it'?['CON 1 ALTRA CARTA · '+mid+' HP','CON 2 O PIÙ ALTRE CARTE · '+low+' HP']:
     ['WITH 1 OTHER CARD · '+mid+' HP','WITH 2 OR MORE OTHER CARDS · '+low+' HP']);
    assert.ok(mini.some(t=>t.value==='ATK '+high+' HP'));
   }else assert.ok(mini.some(t=>t.value===f.primary));
  }
  return id+' '+createHash('sha256').update(readFileSync('public'+path)).digest('hex');
 });
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'079d681fee3ec8791e0cabe9330823c784e2155ef0613671b76d2767c27f3f1a');
});

test('Settimo lotto: 29 edizioni approvate, immagini originali e testi IT/EN',()=>{
 assert.equal(seventhIds.length,29);
 const rows=seventhIds.map(id=>{
  const path=fullBleedArt(id);
  assert.equal(path,'/assets/fleet-weapon-fronts/full-bleed/seventh/'+id+'.webp');
  assert.equal(cardPreviewFacePath(id),path);
  for(const lang of ['it','en']){
   const f=fullBleedFields(id,lang);
   assert.equal(f.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(card(id).rarita));
   assert.ok(cardFrontLayout(f,true).some(s=>s.value===f.unit));
   assert.ok(f.lines.every(line=>localizedCardText(card(id),lang).description.includes(line)));
  }
  return id+' '+createHash('sha256').update(readFileSync('public'+path)).digest('hex');
 });
 assert.equal(createHash('sha256').update(rows.join('\n')).digest('hex'),'d7836ebc19114b57f14071705d02052c8c6a7aee4929043d7336ec0cf9d26d5a');
});
