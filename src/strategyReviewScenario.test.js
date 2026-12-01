import test from 'node:test';
import assert from 'node:assert/strict';
import {strategyReviewBattle} from './strategyReviewScenario.js';
import {cardFacePath} from './fleetNext/rules.js';
import {existsSync} from 'node:fs';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {weaponNextEvolution} from './fleetNext/weaponRarityEvolutions.js';
import {strategyCardScene} from './strategyCardRoutes.js';
import {fleetResolutionFxMs} from './fleetNext/turnPresentation.js';

const WEAPON='weapon-base-ionic-01';
function play(number){
 const battle=strategyReviewBattle(number);
 const before=structuredClone(battle);
 const result=resolvePreparedFleetTurn(battle,'A',{
  cards:[0],targetKind:'part',targetId:'weapons',partId:'weapons',strategyChoices:{}},Date.now());
 assert.equal(result.ok,true,`Strategy ${number}: ${result.reason||''}`);
 const id=`strategy-${String(number).padStart(2,'0')}`;
 const events=result.events.filter(e=>e.kind==='strategy');
 assert.equal(events.length,1);
 assert.equal(events[0].cardId,id);
 return {before,after:result.battle,event:events[0]};
}

test('ten recorded turns produce their own real Strategy event and distinct card transfers',()=>{
 const outcomes=Array.from({length:10},(_,i)=>play(i+1));
 const [[a,b,c,d,e,f,g,h,i,j]]=[outcomes];
 assert.equal(a.after.sides.A.hand.length,8);
 assert.deepEqual(a.event.drawn,a.before.sides.A.deck.slice(0,2));
 assert.equal(b.after.sides.A.discard.includes(WEAPON),true);
 assert.equal(b.event.discardedId,WEAPON);
 assert.equal(b.event.drawn.length,3);
 assert.equal(c.after.sides.A.hand.length,7);
 assert.equal(c.event.seen.length,4);
 assert.equal(c.event.revealed.length,5);
 assert.equal(c.event.choiceIndex,0);
 assert.equal(d.event.selectedId,WEAPON);
 // La pescata automatica di fine turno prende subito l'Arma appena posta in cima.
 assert.equal(d.after.sides.A.deck[0],d.before.sides.A.deck[0]);
 assert.equal(d.after.sides.A.discard.includes(d.event.selectedId),false);
 assert.equal(e.event.seen.length,3);
 assert.equal(e.event.choiceIndex,2);
 assert.equal(e.after.sides.A.discard.includes(e.event.seen.at(-1)),true);
 assert.equal(f.after.sides.A.discard.includes(f.event.sacrificed),true);
 assert.equal(f.after.sides.A.hand.includes(f.event.searched),true);
 assert.equal(g.event.seen.length,3);
 assert.equal(g.after.sides.A.hand.includes(g.event.seen.at(-1)),true);
 assert.equal(h.after.sides.A.strategySupportBoost.machineId,'review:machine');
 assert.equal(h.after.sides.A.strategySupportBoost.amount,20);
 assert.equal(h.event.weaponCardId,WEAPON);
 assert.equal(i.event.evolvedTo,weaponNextEvolution(WEAPON).id);
 assert.equal(i.after.sides.A.hand.includes(i.event.evolvedTo),true);
 assert.equal(j.after.sides.B.hand.length,j.before.sides.B.hand.length-1);
 assert.equal(j.after.sides.B.deck.length,j.before.sides.B.deck.length+1);
 const expectedCardCount=[2,4,5,1,3,2,3,1,3,1];
 outcomes.forEach(({event},index)=>{
  const scene=strategyCardScene(event);
  assert.equal(scene.routes.length,expectedCardCount[index],`Strategy ${index+1}`);
  assert.ok(scene.routes.every(route=>route.id&&route.from&&route.via&&route.to));
 });
 assert.deepEqual(strategyCardScene(c.event).routes.map(r=>r.id),c.event.revealed);
 assert.deepEqual(strategyCardScene(e.event).routes.map(r=>r.id),e.event.seen);
 assert.equal(strategyCardScene(h.event).routes[0].id,h.event.weaponCardId);
 assert.equal(strategyCardScene(i.event).routes.at(-1).id,i.event.evolvedTo);
 assert.equal(strategyCardScene(j.event).routes[0].id,j.event.selectedId);
});

test('second lot animates the actual cards and private opponent draws stay face down',()=>{
 const numbers=[11,12,14,21,22,23,24,25,26,27];
 const expected=[1,2,1,1,7,4,1,2,1,1];
 const outcomes=numbers.map(play);
 outcomes.forEach(({event},index)=>{
  const scene=strategyCardScene(event);
  assert.equal(scene.routes.length,expected[index],`Strategy ${numbers[index]}`);
  assert.ok(scene.routes.every(route=>route.id&&route.from&&route.via&&route.to));
  assert.ok(fleetResolutionFxMs([event],[])>=4200);
 });
 const [character,exchange,terrain,weapon,seven,mutual,generic,swapped,borrowed,deployed]=outcomes;
 assert.equal(character.event.selectedId,'ex-c01-01');
 assert.equal(weapon.event.selectedId,WEAPON);
 assert.notEqual(exchange.event.ownCard,exchange.event.opponentCard);
 assert.deepEqual(strategyCardScene(exchange.event).routes.map(r=>r.id),
  [exchange.event.ownCard,exchange.event.opponentCard]);
 assert.equal(terrain.event.recovered[0],'ET-PLASMA-ATT-C');
 assert.equal(generic.event.recovered.length,1);
 assert.equal(seven.event.revealed.length,7);
 assert.equal(seven.event.selected.length,2);
 assert.deepEqual(strategyCardScene(seven.event).routes.map(r=>r.id),seven.event.revealed);
 assert.equal(strategyCardScene(seven.event).routes.filter(r=>r.selected).length,2);
 assert.deepEqual(strategyCardScene(mutual.event).routes.slice(0,2).map(r=>r.id),
  mutual.event.recovered);
 assert.deepEqual(strategyCardScene(mutual.event).routes.slice(2).map(r=>r.id),
  mutual.event.opponentDrawnIds);
 assert.ok(strategyCardScene(mutual.event).routes.slice(2).every(r=>r.hidden));
 assert.deepEqual(strategyCardScene(swapped.event).routes.map(r=>r.id),
  [swapped.event.ownWeaponId,swapped.event.opponentWeaponId]);
 assert.equal(borrowed.event.selectedId,'weapon-base-ionic-02');
 assert.equal(deployed.after.terrain.cardId,deployed.event.selectedId);
 assert.equal(strategyCardScene(deployed.event).terrainDeploy,deployed.event.selectedId);
 const opponentTurn=resolvePreparedFleetTurn(swapped.after,'B',{
  cards:[],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'
 },Date.now()+1000);
 assert.equal(opponentTurn.ok,true,opponentTurn.reason);
 const returned=opponentTurn.events.find(e=>e.kind==='strategy-return');
 assert.equal(returned.cardId,'strategy-25');
 assert.deepEqual(returned.returnCards.map(x=>x.cardId),
  [swapped.event.ownWeaponId,swapped.event.opponentWeaponId]);
 assert.equal(strategyCardScene(returned).routes.length,2);
 assert.equal(opponentTurn.battle.sides.A.machines[0].sourceCardId,swapped.event.ownWeaponId);
});

test('third lot moves only the cards named in real battle events',()=>{
 const ids=[28,29,30,31,32,33,'34-c','34-r','34-e','34-l'];
 const expected=[4,1,1,2,7,6,2,2,2,2];
 const outcomes=ids.map(play);
 outcomes.forEach(({event},index)=>{
  const scene=strategyCardScene(event);
  assert.equal(scene.routes.length,expected[index],String(ids[index]));
  assert.ok(scene.routes.every(r=>r.id&&r.from&&r.via&&r.to));
  assert.ok(fleetResolutionFxMs([event],[])>=4900);
 });
 const [recycle,fusion,terrain,boost,ignition,tempest,...quakes]=outcomes;
 assert.deepEqual(recycle.event.recycledIds,recycle.before.sides.A.discard);
 assert.deepEqual(strategyCardScene(recycle.event).routes.slice(0,-1).map(r=>r.id),
  recycle.event.recycledIds);
 assert.equal(fusion.event.selectedId,'fusion-ship-n00');
 assert.ok(fusion.after.sides.A.hand.includes(fusion.event.selectedId));
 assert.equal(terrain.event.terrainOwner,'B');
 assert.ok(terrain.after.sides.B.discard.includes(terrain.event.terrainCardId));
 assert.deepEqual(strategyCardScene(boost.event).routes.map(r=>r.id),
  boost.event.activeWeapons.map(x=>x.cardId));
 assert.equal(ignition.event.seen.length,5);
 assert.equal(ignition.event.energy.length,1);
 assert.equal(ignition.event.Weapons.length,2);
 assert.deepEqual(strategyCardScene(ignition.event).routes.slice(0,5).map(r=>r.id),
  ignition.event.seen);
 assert.deepEqual(strategyCardScene(ignition.event).routes.slice(5).map(r=>r.id),
  ignition.event.Weapons);
 assert.ok(ignition.event.Weapons.every(id=>ignition.after.sides.A.discard.includes(id)));
 assert.equal(tempest.event.energyCards,6);
 assert.equal(tempest.event.seconds,30);
 assert.equal(tempest.event.affected.length,2);
 assert.deepEqual(strategyCardScene(tempest.event).routes.map(r=>r.id),
  [...tempest.event.discardedEnergyIds.A,...tempest.event.discardedEnergyIds.B]);
 quakes.forEach(({after,event},i)=>{
  assert.equal(event.count,2);
  assert.deepEqual(strategyCardScene(event).routes.map(r=>r.id),
   event.affectedCards.map(x=>x.cardId));
  assert.equal(after.sides.B.machines.length,0);
  assert.equal(after.sides.B.strategySuspensions.length,i===3?0:1);
  if(i===3)for(const card of event.affectedCards)
   assert.ok(after.sides.B.discard.includes(card.cardId));
 });
});

test('suspended Weapons return after 1, 2 and 3 opposing turns; legendary discards',()=>{
 for(const [tier,turns] of [['c',1],['r',2],['e',3],['l',0]]){
  let {after,event}=play('34-'+tier);
  for(let turn=1;turn<=Math.max(1,turns*2);turn++){
   const who=after.turn;
   const result=resolvePreparedFleetTurn(after,who,{
    cards:[],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'
   },Date.now()+turn*1000);
   assert.equal(result.ok,true,result.reason);
   const returned=result.events.filter(e=>e.kind==='strategy-return'&&e.cardId===event.cardId);
   assert.equal(returned.length,tier==='l'||turn!==turns*2-1?0:1,`${tier} turn ${turn}`);
   if(returned.length){
    assert.deepEqual(returned[0].returnCards.map(x=>x.cardId),
     event.affectedCards.map(x=>x.cardId));
    assert.equal(strategyCardScene(returned[0]).routes.length,2);
    assert.deepEqual(result.battle.sides.B.machines.map(x=>x.sourceCardId),
     event.affectedCards.map(x=>x.cardId));
   }
   after=result.battle;
  }
 }
});

test('approved third lot fronts are served by the official card asset path',()=>{
 for(const id of ['strategy-28','strategy-29','strategy-30','strategy-31',
  'strategy-32','strategy-33','strategy-34-c','strategy-34-r','strategy-34-e','strategy-34-l']){
  assert.equal(cardFacePath(id),`/assets/strategy-cards/${id}.jpg`);
  assert.equal(existsSync(new URL(`../public/assets/strategy-cards/${id}.jpg`,import.meta.url)),
   true,`${id} must have its approved front in the official catalog`);
 }
});
