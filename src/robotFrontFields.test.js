import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fullBleedArt,fullBleedFields} from './fullBleedCard.js';
import {cardFrontLayout} from './cardFrontLayout.js';
import {FAN_FRAGMENT_CARD_IDS} from './fanFragmentSpec.js';
import {WEAPON_STRATEGIC_PRINT_BY_ID as print} from './fleetNext/weaponRarityEvolutions.js';
import {card,cardPreviewFacePath} from './fleetNext/rules.js';
import {localizedCardText} from './cardTextPresentation.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolveFleetNextTurn,resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {fleetWeaponProjectiles} from './maglioBattleVisuals.js';

const families=[
 ['weapon-confirmed-plasma-nucleo',[17,43,102,144],'',''],
 ['weapon-new-cryogenic-03',[11,28,66,93],'MADRE','MOTHER'],
 ['weapon-confirmed-cryogenic-pistoni',[11,28,66,93],'PER TURNO','PER TURN'],
 ['weapon-confirmed-cryogenic-obice-polare',[7,18,44,61],'PER MACCHINA','PER MACHINE']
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

test('La base comune accetta soltanto le 128 varianti approvate',()=>{
 const ids=[...fourthIds,...terrainIds,...singleShots,...FAN_FRAGMENT_CARD_IDS.slice(0,4),...families.flatMap(([stem])=>suffixes.map(s=>stem+s))];
 assert.deepEqual(Object.keys(print).filter(fullBleedArt).sort(),ids.sort());
 assert.equal(new Set(ids.map(fullBleedArt)).size,128);
 for(const [stem] of families)assert.equal(fullBleedArt(stem+'-rarity-x'),null);
 assert.equal(fullBleedArt('weapon-memory-plasma'),null);
});

for(const [stem,values,it,en] of families)for(const [tier,suffix] of suffixes.entries()){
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
   if(en==='MOTHER')assert.ok(f.lines[1].endsWith('+'+[16,24,34,44][tier]+' HP.'));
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
  const targets=en==='PER MACHINE'?['escort','escort','part']:en==='MOTHER'?['part']:['escort'];
  assert.deepEqual(shots.map(s=>s.targetKind),targets);
  if(en==='MOTHER')assert.equal(r.battle.sides.B.cryoCrystal?.polarity,'positive');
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
 const ids=Object.keys(print).filter(id=>fullBleedArt(id));
 assert.equal(ids.length,128);
 for(const id of ids){
  for(const text of [card(id).effectProposed,print[id].effectProposed,
    ...['it','en'].flatMap(locale=>{
     const face=localizedCardText(card(id),locale);
     return [face.name,face.unit,...face.lines,face.description];
    })])assert.doesNotMatch(text||'',/\b(?:nav[ei]|navicell[ae]|ships?)\b/i,id);
 }
});
