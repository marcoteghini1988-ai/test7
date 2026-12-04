import {test} from 'node:test';
import assert from 'node:assert/strict';
import {card,cardFacePath,cardPreviewFacePath} from '../../src/fleetNext/rules.js';
import {existsSync} from 'node:fs';
import {ALL_COUNTER_CARDS} from '../../src/fleetNext/counterElementalCards.js';
import {ROBOT_CATALOG} from '../../src/overhaul/robotBalance.js';
import {stageRemainderEntry,comboSuppressed,synchronizeRemainderSuppressions} from '../../src/overhaul/counterRemainderRules.js';
import {createFleetNextBattle,resolveFleetNextTurn,validateFleetTurn} from '../../src/fleetNext/combat.js';
import {SUPPORT_CATALOG} from '../../src/fleetNext/supportCatalog.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
const other=w=>w==='A'?'B':'A';
const variants=k=>ROBOT_CATALOG.filter(c=>(c.effectSpec.weaponProfile?.slug||c.effectSpec.weaponProfile?.pattern||c.effectSpec.damageMode)===k);
const first=k=>variants(k)[0];
const supports=who=>SUPPORT_CATALOG.slice(0,2).map((s,i)=>({supportId:s.id,instanceId:'d25-'+who+i,slot:i,rarita:'Leggendaria'}));
function game(actor='A',guards=false){
 const b=createFleetNextBattle({shipA:'N00',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:guards?supports('A'):[],supportRosterB:guards?supports('B'):[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:4419,nowMs:0});
 b.turn=actor;
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(25).fill('gen-216');s.discard=[];s.ships[0].hp=s.ships[0].maxHp=100000;}
 return b;
}
function arm(b,actor,until=null){
 const owner=other(actor),entry=stageRemainderEntry('counter-d25-e','d25-fixture',owner,b.ply-1);
 if(until!=null)entry.untilPly=until;
 b.sides[owner].defenses.push(entry);
 b.sides[owner].defenseSlots=b.sides[owner].defenses.map(d=>d.id);
 synchronizeRemainderSuppressions(b);
 assert(comboSuppressed(b,actor));assert(!comboSuppressed(b,owner));return b;
}
function play(b,who,ids=[],opts={}){
 b.sides[who].hand=[...ids];
 const r=resolveFleetNextTurn(b,who,{pass:true,cards:ids.map((_,i)=>i),...(opts.pass===false?{targetKind:'part',targetId:'weapons',partId:'weapons'}:{}),...opts},b.turnStartedAtMs+1000);
 assert(r.ok,r.reason);return r;
}
function reject(b,who,ids){
 b.sides[who].hand=[...ids];
 const order={pass:true,cards:ids.map((_,i)=>i)};
 assert.match(validateFleetTurn(b,who,order)||'',/Combo Robot Attack bloccate/);
 const r=resolveFleetNextTurn(b,who,order,b.turnStartedAtMs+1000);assert(!r.ok);
 assert.deepEqual(b.sides[who].hand,ids);
}
const provisional=(r,id)=>r.events.find(e=>e.kind==='weapon-provisional-shot'&&e.cardId===id&&!e.jawCombo);
const shot=(r,id)=>r.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===id);
const nominal=(e)=>e?.impacts?.reduce((s,x)=>s+x.nominalDamage,0);
for(const who of ['A','B']){
 test(who+' probe/hammer: all 12 rarity pairs, first hit preserved and unconsumed mark',()=>{
  for(const probe of variants('ion-probe'))for(const hammer of variants('thunder-hammer')){
   const b=arm(game(who,true),who),r=play(b,who,[probe.id,hammer.id]);
   const a=provisional(r,probe.id),z=provisional(r,hammer.id);
   assert.equal(a.hitCount,1);assert.equal(z.hitCount,1);assert(z.actualDamage>0);
   assert.equal(z.probeMarkConsumed,false);
   assert.equal(r.battle.sides[who].provisionalWeaponStatus.ionProbe.sourceCardId,probe.id);
  }
 });
 test(who+' jaws: all 6 rarity pairs, both autonomous hits and no forced collision/bypass',()=>{
  for(const a of variants('magnetic-grapple'))for(const z of variants('alloy-collision')){
   let r=play(game(who,true),who,[a.id]);r=play(r.battle,other(who));
   r=play(arm(r.battle,who),who,[z.id]);
   assert(provisional(r,a.id)?.actualDamage>0);assert(provisional(r,z.id)?.actualDamage>0);
   assert(!r.events.some(e=>e.jawCombo));assert(!r.battle.sides[who].machines.some(m=>m.jawComboUsed));
  }
 });
 test(who+' Binary/Coupler: two rarities preserve costs, base hits and heal; remove only +30',()=>{
  const a=first('binary-overload');
  for(const z of variants('thermal-coupler')){
   let r=play(game(who),who,[a.id]);r=play(r.battle,other(who));r=play(r.battle,who);assert(r.events.some(e=>e.kind==='weapon-self-cost'));
   r=play(r.battle,other(who));r=play(r.battle,who);r=play(r.battle,other(who));
   r=play(arm(r.battle,who),who,[z.id]);assert(r.events.some(e=>e.kind==='weapon-self-cost'));
   r=play(r.battle,other(who));r=play(r.battle,who);
   const e=provisional(r,a.id);assert.equal(e.stage,5);
   assert.equal(e.impacts[0].nominalDamage,20000);
   assert(provisional(r,z.id)?.actualDamage>0);
  }
 });
 test(who+' Boulder/Collector: 3 same-rarity pairs keep recoil, Collector solo',()=>{
  for(const a of variants('macigni-tettonici'))for(const z of variants('collettore-frammenti').filter(c=>c.rarita===a.rarita)){
   const r=play(arm(game(who),who),who,[a.id,z.id]);
   assert.equal(nominal(shot(r,a.id)),card(a.id).effectSpec.weaponProfile.baseDamage);
   assert.equal(nominal(shot(r,z.id)),card(z.id).effectSpec.weaponProfile.baseDamage);
   assert(r.events.some(e=>e.kind==='next-weapon-recoil'&&e.cardId===a.id));
   assert(!r.events.some(e=>e.kind==='next-weapon-fragments-caught'));
  }
 });
 test(who+' Drone/Extractor: 3 same-rarity pairs keep both base attacks, no lost stored life',()=>{
  for(const a of variants('drone-parassita'))for(const z of variants('estrattore-materia-oscura').filter(c=>c.rarita===a.rarita)){
   const b=arm(game(who),who);b.sides[who].ships[0].hp-=200;
   const r=play(b,who,[a.id,z.id]);
   assert(shot(r,a.id).actualDamage>0);assert.equal(nominal(shot(r,z.id)),card(z.id).effectSpec.weaponProfile.baseDamage);
   assert(r.battle.sides[who].machines.find(m=>m.sourceCardId===a.id).nextDroneStored>0);
   assert(!r.events.some(e=>e.kind==='next-weapon-heal'&&e.cardId===z.id));
  }
 });
 test(who+' Roar/Converter: all 3 pairs retained token while combo-only selection rejected without consuming hand',()=>{
  for(const a of variants('boato-cosmico'))for(const z of variants('convertitore-cinetico').filter(c=>c.rarita===a.rarita)){
   const b=arm(game(who),who);reject(b,who,[a.id,z.id]);
   let r=play(b,who,[a.id]);assert(shot(r,a.id).actualDamage>0);assert(!r.battle.sides[who].nextBoato.used);r=play(r.battle,other(who));
   reject(r.battle,who,[z.id]);assert(!r.battle.sides[who].nextBoato.used);
  }
 });
 test(who+' Shadow/Tenebre: 2 pairs keep ordinary third-stage field damage and reject combo-only add',()=>{
  for(const a of variants('oscurita-gravitazionale')){
   const z=first('tenebre-infinite');
   let r=play(game(who),who,[a.id]);r=play(r.battle,other(who));r=play(r.battle,who);r=play(r.battle,other(who));
   const b=arm(r.battle,who);b.sides[who].discard=['gen-216','gen-216'];b.sides[other(who)].discard=['gen-216'];
   reject(b,who,[z.id]);r=play(b,who);
   const event=r.events.find(e=>e.kind==='next-weapon-shadow');assert.equal(event.coveragePercent,100);
   assert.equal(event.discardCards,0);assert.equal(event.partnerCardId,null);assert.equal(nominal(shot(r,a.id)),event.fieldCards*card(a.id).effectSpec.weaponProfile.baseDamage);
  }
 });
 test(who+' Holograms: all 4 cross-rarity pairs retain solo factors for attack and reactive counter',()=>{
  for(const a of variants('replicatore-olografico'))for(const z of variants('proiettore-olografico')){
   const foe=other(who),base='weapon-base-ionic-01';
   let r=play(game(foe,true),foe,[base]);r=play(arm(r.battle,who),who,[a.id,z.id]);
   assert.equal(r.events.find(e=>e.kind==='next-weapon-holo-copy').multiplier,card(a.id).effectSpec.weaponProfile.soloMultiplier);
   const decoy=r.battle.sides[who].nextHologram.decoy;
   r=play(r.battle,foe,[base],{targetKind:'escort',targetId:decoy.id});
   const counter=r.events.find(e=>e.kind==='next-weapon-holo-counter');assert(counter);
   assert.equal(counter.nominalDamage,Math.round(decoy.hp*card(z.id).effectSpec.weaponProfile.soloMultiplier));
  }
 });
 test(who+' Tide: 6 variant pairs keep Low Tide token, High Tide cannot be played',()=>{
  for(const a of variants('low-tide'))for(const z of variants('high-tide')){
   let r=play(game(who),who,[a.id]);assert(provisional(r,a.id).actualDamage>0);r=play(r.battle,other(who));
   const b=arm(r.battle,who),old={...b.sides[who].provisionalWeaponStatus.lowTide};reject(b,who,[z.id]);
   assert.deepEqual(b.sides[who].provisionalWeaponStatus.lowTide,old);
  }
 });
 test(who+' Singularity intrinsic and not suppressed',()=>{
  const a=first('implosore-singolarita'),z=first('concentrazione-solare');
  let r=play(arm(game(who),who),who,[a.id,z.id]);
  assert(r.events.some(e=>e.kind==='next-weapon-absorb'&&e.absorbedCardId===z.id));
  r=play(r.battle,other(who));r=play(r.battle,who);
  assert(shot(r,a.id)?.actualDamage>0);
 });
}
for(const who of ['A','B']){
 test(who+' polarity: 24 directional rarity pairs retain both hits, no consumed crystal',()=>{
  for(const a of variants('polarity-shot'))for(const z of variants('polarity-shot').filter(x=>x.effectSpec.crystalPolarity!==a.effectSpec.crystalPolarity)){
   const r=play(arm(game(who),who),who,[a.id,z.id]);
   const e=r.events.filter(e=>e.kind==='weapon-cryo-shot');assert.equal(e.length,2);
   assert(e.every(x=>x.actualDamage>0&&!x.comboTriggered&&x.comboNominalDamage===0));
   assert.equal(r.battle.sides[other(who)].cryoCrystal.polarity,a.effectSpec.crystalPolarity);
  }
 });
 test(who+' sequence: 18 adjacent rarity pairs keep both cards separate, solo damage, no forced replacement',()=>{
  const seq=variants('sequence'),ones=seq.filter(c=>c.effectSpec.sequenceStage===1),twos=seq.filter(c=>c.effectSpec.sequenceStage===2),threes=seq.filter(c=>c.effectSpec.sequenceStage===3);
  for(const [left,right] of [[ones,twos],[twos,threes]])for(const a of left)for(const z of right){
   let r;
   if(a.effectSpec.sequenceStage===2){
    r=play(game(who),who,[ones[0].id],{pass:false});r=play(r.battle,other(who));r=play(r.battle,who,[a.id],{pass:false});
   }else r=play(game(who),who,[a.id],{pass:false});
   r=play(r.battle,other(who));
   const b=arm(r.battle,who);r=play(b,who,[z.id],{pass:false});
   const e=r.events.find(e=>e.kind==='weapon-sequence'&&e.cardId===z.id);assert(e);
   assert.equal(e.chained,false);assert.equal(e.nominalDamage,card(z.id).effectSpec.soloDamage);
   assert(!r.events.some(e=>e.kind==='weapon-sequence-upgrade'));
   assert(r.battle.sides[who].machines.some(m=>m.sourceCardId===a.id));
   assert(r.battle.sides[who].machines.some(m=>m.sourceCardId===z.id));
  }
 });
 test(who+' D25 expires after two enemy turns, then same-rarity pair resumes',()=>{
  const probe=first('ion-probe'),hammer=first('thunder-hammer');
  let r=play(arm(game(who),who),who);r=play(r.battle,other(who));assert(comboSuppressed(r.battle,who));
  r=play(r.battle,who);r=play(r.battle,other(who));assert(!comboSuppressed(r.battle,who));
  r=play(r.battle,who,[probe.id,hammer.id]);assert.equal(provisional(r,hammer.id).hitCount,2);
 });
}
for(const who of ['A','B']){
 test(who+' D25 excludes energy and active character bonuses',()=>{
  const a=first('harmonic-pressure-harp'),storm=first('storm-capacitor');
  const b=arm(game(who),who),side=b.sides[who];
  side.commander={id:'gen-216',untilPly:100,source:'fixture'};
  let r=play(b,who,[a.id]);
  assert.equal(nominal(shot(r,a.id)),card(a.id).effectSpec.weaponProfile.baseDamage+card(a.id).effectSpec.weaponProfile.characterBonusDamage);
  r=play(arm(game(who),who),who,[storm.id,'energy-ionic']);
  const e=provisional(r,storm.id);assert(e.actualDamage>0);assert.equal(e.energySpent,1);
 });
}

for(const who of ['A','B']){
 test(who+' actual D25 play, visible activation, normal removal and full asset registry',()=>{
  const defender=other(who),d='counter-d25-e',p=first('ion-probe'),h=first('thunder-hammer');
  assert(card(d).playable);assert(ALL_COUNTER_CARDS.some(c=>c.id===d));
  for(const path of [cardFacePath(d),cardPreviewFacePath(d)])assert(existsSync(new URL('../../public'+path,import.meta.url)));
  for(const lang of ['en','it'])for(const pre of ['', 'preview/'])assert(existsSync(new URL('../../public/assets/counter-cards/'+pre+lang+'/'+d+'.webp',import.meta.url)));
  let r=play(game(defender),defender,[d]);assert(r.events.some(e=>e.kind==='counter-effect'&&e.family==='D25'&&e.phase==='activate'&&e.who===defender));
  assert(comboSuppressed(r.battle,who));assert(r.battle.sides[who].counterComboSuppressed);
  r=play(r.battle,who,[p.id,h.id]);assert.equal(provisional(r,h.id).hitCount,1);r=play(r.battle,defender);
  assert(comboSuppressed(r.battle,who));r=play(r.battle,who);r=play(r.battle,defender);
  assert(!comboSuppressed(r.battle,who));assert(!r.battle.sides[who].counterComboSuppressed);
  assert(!r.battle.sides[defender].defenses.some(x=>x.id===d));
  assert(r.battle.sides[defender].discard.includes(d));
 });
}
