import test from 'node:test';
import assert from 'node:assert/strict';
import {strategyReviewBattle} from './strategyReviewScenario.js';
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
