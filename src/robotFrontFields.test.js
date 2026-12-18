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
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {fleetWeaponProjectiles} from './maglioBattleVisuals.js';

const families=[
 ['weapon-confirmed-plasma-nucleo',[17,43,102,144],'',''],
 ['weapon-new-cryogenic-03',[11,28,66,93],'MADRE','MOTHER'],
 ['weapon-confirmed-cryogenic-pistoni',[11,28,66,93],'PER TURNO','PER TURN'],
 ['weapon-confirmed-cryogenic-obice-polare',[7,18,44,61],'PER NAVE','PER SHIP']
];
const suffixes=['','-rarity-r','-rarity-e','-rarity-l'];

const singleShots=['ionic-01','ionic-02','ionic-03','mineral-01','mineral-02',
 'aerial-01','aerial-02','radiant-01','radiant-02','radiant-03']
 .flatMap(key=>suffixes.map(suffix=>'weapon-base-'+key+suffix));

test('La base comune accetta soltanto le sessanta varianti approvate',()=>{
 const ids=[...singleShots,...FAN_FRAGMENT_CARD_IDS.slice(0,4),...families.flatMap(([stem])=>suffixes.map(s=>stem+s))];
 assert.deepEqual(Object.keys(print).filter(fullBleedArt).sort(),ids.sort());
 assert.equal(new Set(ids.map(fullBleedArt)).size,60);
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
  const targets=en==='PER SHIP'?['escort','escort','part']:en==='MOTHER'?['part']:['escort'];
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
