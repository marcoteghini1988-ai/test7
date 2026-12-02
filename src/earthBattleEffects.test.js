import test from 'node:test';
import assert from 'node:assert/strict';
import {NEXT_WEAPON_COLLECTION_CARDS} from './fleetNext/nextDeckLoadout.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles,weaponEffectProfile,weaponVisualCards,weaponShotStartMs} from './maglioBattleVisuals.js';
import {earthEffectProfile} from './earthBattleSpec.js';
import {projectilePainters} from './earthProjectiles.js';
import {fieldPainters} from './earthFields.js';

const cards=NEXT_WEAPON_COLLECTION_CARDS.filter(c=>c.elementId==='mineral');
const family=(kind,rarity='Rara')=>cards.find(c=>earthEffectProfile(c.id)?.kind===kind&&c.rarita===rarity).id;
const guards=SUPPORT_CATALOG.slice(0,2).map((s,slot)=>({supportId:s.id,slot,rarita:'Leggendaria',instanceId:'terra-vfx-'+slot}));
function battle(){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:guards,supportRosterB:guards,
  mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:251202,nowMs:0});
 for(const side of Object.values(b.sides)){side.deck=Array(40).fill('energy-mineral');side.energyPile=Array(6).fill('energy-mineral');side.elementalCharges={mineral:6};}
 return b;
}
function turn(b,ids=[],order={}){
 b.sides[b.turn].hand=[...ids];
 const selected=ids.map((id,index)=>({id,index,grade:1}));
 const r=resolveFleetNextTurn(b,b.turn,{pass:true,cards:selected.map(c=>c.index),...order},b.turnStartedAtMs+100);
 assert.equal(r.ok,true,r.reason);const flow=fleetResolutionSequence(r.events,selected,b,r);
 const shots=fleetWeaponProjectiles(flow.ordinaryEvents),reveals=weaponVisualCards(shots,flow.ordinaryCards,flow.ordinaryEvents,flow.extraRevealIds);
 return {shots,events:r.events,b:r.battle,flow,reveals};
}
test('all 33 Earth cards use a dedicated family painter after the official reveal and finish before the next turn',()=>{
 const painters={...projectilePainters,...fieldPainters};assert.equal(new Set(Object.values(painters)).size,10);assert.equal(cards.length,33);
 for(const c of cards){
  const profile=weaponEffectProfile(c.id),result=turn(battle(),[c.id]);
  assert.equal(typeof painters[profile.kind],'function',c.id);
  assert.equal(profile.tier,['Comune','Rara','Epica','Leggendaria'].indexOf(c.rarita));
  assert.deepEqual(result.reveals.map(c=>c.id),[c.id]);
  const active=result.shots.filter(s=>s.fires&&s.cardId===c.id);assert(active.length,c.id);
  assert(result.flow.durationMs>=weaponShotStartMs(1)+Math.max(...active.map(s=>s.delayMs))+profile.flightMs+profile.impactMs);
 }
});
test('boulder debris hits only damaged allies, and an equal-rarity collector intercepts it before redistribution',()=>{
 const rock=family('tectonic-boulder'),collect=family('fragment-collector');
 const solo=turn(battle(),[rock]).shots.find(s=>s.cardId===rock);
 assert.equal(solo.recoil.length,3);assert(solo.recoil.every(e=>e.damage>0));assert.equal(solo.collectorSlot,undefined);
 for(const ids of [[rock,collect],[collect,rock]]){
  const r=turn(battle(),ids),boulder=r.shots.find(s=>s.cardId===rock),collector=r.shots.filter(s=>s.cardId===collect&&s.fires);
  assert.equal(boulder.collectorSlot,ids.indexOf(collect));assert.equal(boulder.recoil,undefined);
  assert.equal(collector.length,3);assert(collector.every(s=>s.caught&&s.delayMs===collector[0].delayMs));
  assert(collector[0].delayMs>=boulder.delayMs+weaponEffectProfile(rock).flightMs+weaponEffectProfile(rock).impactMs);
 }
 const mixed=turn(battle(),[rock,family('fragment-collector','Epica')]);assert.equal(mixed.shots.find(s=>s.cardId===rock).recoil.length,3);
});
test('Sirio covers the slot actually locked; an unpaid quake produces no surface fracture',()=>{
 const sirio=family('sirio-crystals'),quake=family('seismic-fault');
 const result=turn(battle(),[sirio],{weaponFreezeSlot:1});assert.equal(result.shots.find(s=>s.cardId===sirio).frozenSlot,1);
 const dry=battle();dry.sides.A.elementalCharges={};dry.sides.A.energyPile=[];
 assert(!turn(dry,[quake]).shots.some(s=>s.fires&&s.cardId===quake));
});
test('silica follows paid stage across turns, the clamp keeps its target and shows no second impact if it was destroyed',()=>{
 const storm=family('silica-storm'),clamp=family('stratal-clamp');
 let r=turn(battle(),[storm]);
 for(let stage=1;stage<=3;stage++){
  const hits=r.shots.filter(s=>s.cardId===storm&&s.fires);assert.equal(hits.length,3);assert(hits.every(s=>s.paidStage===stage));
  if(stage<3)r=turn(turn(r.b).b);
 }
 for(const destroyed of [false,true]){const b=battle(),first=b.sides.B.escorts[0];if(destroyed)first.hp=1;
  const r=turn(b,[clamp],{targetKind:'escort',targetId:first.id});
  const follow=turn(turn(r.b).b).shots.filter(s=>s.cardId===clamp&&s.fires);
  assert.equal(follow.length,destroyed?0:1);if(!destroyed){assert.equal(follow[0].stage,2);assert.equal(follow[0].targetId,first.id);}
 }
});
