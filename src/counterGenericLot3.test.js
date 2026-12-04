import test from 'node:test';
import assert from 'node:assert/strict';
import {card} from './fleetNext/rules.js';
import {createFleetNextBattle,resolveFleetNextTurn,validateFleetTurn,availableFleetTargets,protectingFleetUnits,effectUnavailableReason,fusionShipUnavailableReason} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {counterSuppresses,crossGuardTarget,counterCloneCandidate} from './fleetNext/counterElementalEffects.js';
import {livingSkillSupports} from './fleetNext/supportAbilities.js';
const support=(i,slot=0)=>({supportId:'support-model-'+i,instanceId:'test-'+i+'-'+slot,slot,rarita:'Leggendaria'});
const setup=(a=[support('n00'),support('c01',1)],b=[])=>createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Epica',raritaB:'Epica',supportRosterA:a,supportRosterB:b,deckA:[],deckB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,nowMs:0});
function play(b,ids=[],order={}){let who=b.turn;b.sides[who].hand=ids;b.sides[who].deck=Array(7).fill('strategy-01');b.scouting=null;const r=resolveFleetNextTurn(b,who,{cards:ids.map((_,i)=>i),pass:true,...order},100+b.ply*1000);assert.ok(r.ok,r.reason);return r;}
test('Cross Guard hides the weakest Support from direct selection but keeps its cover and passive',()=>{
 let b=setup(),a=b.sides.A;a.escorts[0].hp=10;const weak=a.escorts[0].id,strong=a.escorts[1].id;
 b=play(b,['counter-d03-e']).battle;a=b.sides.A;
 assert.equal(crossGuardTarget(a,b.ply).id,weak);assert.ok(!availableFleetTargets(a,b.ply).some(t=>t.id===weak));assert.ok(availableFleetTargets(a,b.ply).some(t=>t.id===strong));
 assert.equal(protectingFleetUnits(a,b.ply).length,2);assert.equal(livingSkillSupports(a,'regeneration',b.ply).length,1);
 b.sides.B.hand=['weapon-base-ionic-01'];assert.match(validateFleetTurn(b,'B',{cards:[0],pass:false,targetKind:'escort',targetId:weak,escortSlot:0})||'',/bersaglio/i);
 a.escorts[1].hp=0;assert.equal(crossGuardTarget(a,b.ply),null);assert.ok(availableFleetTargets(a,b.ply).some(t=>t.id===weak));
});
test('Physical duplicate fills only an empty/dead slot with full HP, no passive and cannot be re-cloned or fused',()=>{
 const b=setup([support('n00')]),a=b.sides.A;a.escorts[0].hp=5;const source=a.escorts[0];
 const r=play(b,['counter-d18-l']);const s=r.battle.sides.A,copy=s.escorts[1];
 assert.ok(copy.counterClone);assert.equal(copy.hp,source.maxHp);assert.equal(copy.element,source.element);assert.equal(copy.shipModelId,source.shipModelId);assert.equal(copy.supportSkillId,null);assert.equal(copy.slot,1);assert.equal(livingSkillSupports(s,'regeneration',r.battle.ply).length,1);
 assert.equal(protectingFleetUnits(s,r.battle.ply).length,2);assert.ok(fusionShipUnavailableReason(s,'R01',1,r.battle.ply));assert.equal(s.escorts[0].hp,5);
 s.escorts[0].hp=0;assert.equal(counterCloneCandidate(s,r.battle.ply),null);
 assert.match(effectUnavailableReason(card('counter-d18-l'),s,r.battle),/Supporto originale/);
});
test('Terrain Interdiction suppresses only the enemy side and expires without removing Terrain',()=>{
 let b=setup();b=play(b,['ET-PLASMA-ATT-C','counter-d19-e']).battle;
 assert.ok(b.terrain.cardId);const id=b.terrain.cardId;assert.equal(counterSuppresses(b,b.sides.B,'D19'),true);assert.equal(counterSuppresses(b,b.sides.A,'D19'),false);
 b=play(b).battle;b=play(b).battle;assert.equal(counterSuppresses(b,b.sides.B,'D19'),true);b=play(b).battle;
 assert.equal(counterSuppresses(b,b.sides.B,'D19'),false);assert.equal(b.terrain.cardId,id);
});
test('Fusion Interdiction steals one card from enemy discard once; enemy blocked while active',()=>{
 let b=setup([support('n00')],[support('c01')]);b.sides.B.discard=['fusion-ship-r01','fusion-ship-c01'];
 const r=play(b,['counter-d21-l']);b=r.battle;
 assert.equal(b.sides.B.discard.filter(id=>id.startsWith('fusion-ship-')).length,1);
 const borrowed=b.sides.A.strategyBorrowed[0];assert.ok(b.sides.A.hand.includes(borrowed.id));assert.equal(borrowed.owner,'B');assert.equal(r.events.filter(e=>e.action==='steal-fusion').length,1);
 assert.match(effectUnavailableReason(card('fusion-ship-r01'),b.sides.B,b),/Fusione bloccata/);assert.doesNotMatch(effectUnavailableReason(card(borrowed.id),b.sides.A,b)||'',/Fusione bloccata/);
 b=play(b).battle;assert.equal(b.sides.A.strategyBorrowed.length,1);
});

test('Actual area attacks still hit the weak support protected by Cross Guard',()=>{
 let b=setup(),a=b.sides.A;a.escorts[0].hp=40;const weak=a.escorts[0].id,strong=a.escorts[1].id;
 b=play(b,['counter-d03-e']).battle;
 const before=b.sides.A.escorts[0].hp;
 const r=play(b,['weapon-confirmed-cryogenic-obice-polare'],{pass:false,targetKind:'escort',targetId:strong,escortSlot:1});
 assert.ok(r.battle.sides.A.escorts.find(e=>e.id===weak).hp<before);
});
test('Terrain attack bonus disappears for opponent but remains for owner in actual damage events',()=>{
 const make=(guard)=>{let b=setup([],[]);b=play(b,guard?['ET-PLASMA-ATT-C','counter-d19-e']:['ET-PLASMA-ATT-C']).battle;return b;};
 const shots=b=>play(b,['weapon-confirmed-plasma-nucleo'],{pass:false,targetKind:'part',targetId:'weapons',partId:'weapons'});
 const normal=shots(make(false)),stopped=shots(make(true));
 assert.ok(normal.events.some(e=>e.terrainAttackPercent===10));assert.ok(!stopped.events.some(e=>e.terrainAttackPercent>0));
 const next=shots(stopped.battle);assert.ok(next.events.some(e=>e.terrainAttackPercent===10));
});
