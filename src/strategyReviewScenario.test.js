import test from 'node:test';
import assert from 'node:assert/strict';
import {strategyReviewBattle} from './strategyReviewScenario.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {weaponNextEvolution} from './fleetNext/weaponRarityEvolutions.js';
import {strategyCardScene} from './strategyCardRoutes.js';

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
