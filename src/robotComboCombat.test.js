import {canSelectNewGeneric,buildNextBaseDeck,buyNextCommonCard} from './fleetNext/nextDeckLoadout.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {stageRemainderEntry} from './overhaul/counterRemainderRules.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,playImmediateFleetCard,playImmediateFleetComboPair,resolveFleetNextTurn,validateFleetTurn,timeoutFleetTurn,autoImmediateFleetAction} from './fleetNext/combat.js';
import {ROBOT_COMBO_PAIRS,ROBOT_COMBO_BY_ID} from './fleetNext/robotComboCards.js';
const target={targetKind:'part',targetId:'weapons'};
function fixture(p){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',levelA:1,levelB:1,mode:ROBOT_COMBO_BY_ID[p.cards[0].id].playable?'campaign':'robot-combo-review',ruleset:'hp-sync-v2',
 newGeneratorCombat:true,strategicNoDeterioration:true,raritaA:'Comune',raritaB:'Comune',robotAttackOverhaul:true,supportRosterA:[],supportRosterB:[],nowMs:0});
 b.sides.A.hand=p.cards.map(c=>c.id);
 if(p.cost){const energy="energy-"+p.costElement+(p.cost===2?"-r":"");assert.ok(chargeElementalEnergy(b.sides.A,p.costElement,energy,{allowAnyElement:true}));}b.sides.A.deck=[];b.sides.B.escorts=[];
 // Isolate combo sequencing from early low-HP tutorials: use a durable target.
 for(const side of Object.values(b.sides)){side.ships[0].maxHp=10000;side.ships[0].hp=10000;}
 return b;
}
for(const p of ROBOT_COMBO_PAIRS.filter(p=>p.mode==='synergy'))test(p.id+' solo immediate then same-turn combo',()=>{
 let b=fixture(p),r=playImmediateFleetCard(b,'A',0,target,1);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.turn,'A');assert.equal(r.battle.ply,0);
 assert.equal(r.events.filter(e=>e.kind==='weapon-designed-shot'&&e.pairId===p.id&&e.combo).length,0);
 assert.equal(r.battle.sides.A.hand.length,1);
 r=playImmediateFleetCard(r.battle,'A',0,target,2);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.turn,'A');assert.equal(r.battle.ply,0);
 assert.ok(r.events.some(e=>e.pairId===p.id&&e.combo===true),'paired bonus emitted');
 assert.equal(r.battle.sides.A.hand.length,0);
});
for(const p of ROBOT_COMBO_PAIRS.filter(p=>p.mode==='symbiosis'&&p.effect!=='disableSupport'))test(p.id+' both cards required and one real combo',()=>{
 const b=fixture(p);
 assert.ok(validateFleetTurn(b,'A',{...target,cards:[0],pass:false}).includes('entrambe'));
 const r=playImmediateFleetComboPair(b,'A',[0,1],target,1);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.turn,'A');assert.equal(r.battle.ply,0);assert.equal(r.battle.sides.A.hand.length,0);
 assert.equal(r.events.filter(e=>e.pairId===p.id&&e.combo===true).length,1);
});
test('normal campaign accepts the activated cards; deck requires ownership, acquisition stays reserved',()=>{
 const p=ROBOT_COMBO_PAIRS[0],b=fixture(p),id=p.cards[0].id,active=ROBOT_COMBO_BY_ID[id].playable;
 b.mode='campaign';
 const reason=validateFleetTurn(b,'A',{...target,cards:[0],pass:false});
 assert.equal(!reason,active,reason||'campaign validation');assert.equal(canSelectNewGeneric(id),active);
 assert.equal(buildNextBaseDeck({owned:{}},'N00',1,[id]).baseDeck.length,0);
 assert.equal(buildNextBaseDeck({owned:{[id]:1}},'N00',1,[id]).baseDeck.length,active?1:0);
 assert.equal(buyNextCommonCard({owned:{},credits:999999},id).ok,false);
 if(active){const r=playImmediateFleetCard(b,'A',0,target,1);assert.equal(r.ok,true,r.reason);}
});

test('B08 genuine Support required and disabled when hit',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b08'),b=fixture(p);
 const support=createFleetNextBattle({shipA:'N00',shipB:'C01',mode:'robot-combo-review',ruleset:'hp-sync-v2',newGeneratorCombat:true,strategicNoDeterioration:true,raritaA:'Comune',raritaB:'Comune',
  supportRosterA:[],supportRosterB:[{supportId:'support-model-e03',instanceId:'combo-test',rarita:'Comune'}]}).sides.B.escorts[0];
 support.maxHp=10000;support.hp=10000;b.sides.B.escorts=[support];
 const r=playImmediateFleetComboPair(b,'A',[0,1],{targetKind:'escort',targetId:support.id},1);
 assert.equal(r.ok,true,r.reason);
 assert.ok(r.events.some(e=>e.pairId===p.id&&e.combo===true));
 assert.ok(r.battle.sides.B.escorts[0].silencedUntilPly>0);assert.ok(!r.battle.sides.B.escorts[0].disabledUntilPly);
});
test('D25 suppresses synergy bonus while preserving the two solo attacks',()=>{
 const p=ROBOT_COMBO_PAIRS[0],b=fixture(p);
 b.sides.B.defenses=[stageRemainderEntry('counter-d25-e','d25-test','B',0)];
 const first=playImmediateFleetCard(b,'A',0,target,1);assert.equal(first.ok,true,first.reason);
 const second=playImmediateFleetCard(first.battle,'A',0,target,2);assert.equal(second.ok,true,second.reason);
 assert.ok(second.events.some(e=>e.pairId===p.id&&e.combo===false));
 assert.ok(second.events.some(e=>e.pattern==='elemental-combo'&&e.actualDamage>0));
});
test('D25 suppresses the whole symbiotic attack, no solo damage',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b02'),b=fixture(p),hp=b.sides.B.ships[0].hp;
 b.sides.B.defenses=[stageRemainderEntry('counter-d25-e','d25-test','B',0)];
 const r=playImmediateFleetComboPair(b,'A',[0,1],target,1);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.sides.B.ships[0].hp,hp);
 assert.ok(!r.events.some(e=>e.pairId===p.id&&e.combo===true));
});
test('incomplete symbiotic pair cannot be consumed by timeout',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b02'),b=fixture(p);
 const r=timeoutFleetTurn(b,b.deadlineMs,{...target,cards:[0],pass:false});
 assert.equal(r.ok,true,r.reason);
 assert.ok(r.battle.sides.A.hand.includes(p.cards[0].id));
});

function synergy(id,setup=()=>{}){
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id===id),b=fixture(p);setup(b);
 const r1=playImmediateFleetCard(b,'A',0,target,1);assert.equal(r1.ok,true,r1.reason);
 const r2=playImmediateFleetCard(r1.battle,'A',0,target,2);assert.equal(r2.ok,true,r2.reason);
 return r2;
}
test('S02 and S07 apply timed burn only to actually damaged enemy',()=>{
 for(const id of ['s02','s07']){
  const r=synergy(id),b=r.battle;
  assert.equal(b.sides.B.robotComboBurns.length,1);
  const entry=b.sides.B.robotComboBurns[0];
  assert.equal(entry.kind,'part');assert.ok(entry.damage>0);
  const done=resolveFleetNextTurn(b,'A',{cards:[],pass:true},3);assert.equal(done.ok,true,done.reason);
  assert.ok(done.events.some(e=>e.kind==='robot-combo-burn'&&e.actualDamage>0),JSON.stringify({id,ply:done.battle.ply,turn:done.battle.turn,phase:done.battle.phase,burns:done.battle.sides.B.robotComboBurns,events:done.events.filter(e=>String(e.kind).includes('burn')),hp:done.battle.sides.B.ships[0].hp}));
 }
});
test('S03 freezes one actual Robot Attack slot; S04 grants shield',()=>{
 const r=synergy('s03');assert.equal(r.battle.sides.B.weaponSlotLocks[0],2);
 const shield=synergy('s04').battle.sides.A.ships[0].robotComboShield;
 assert.equal(shield.amount,40);assert.equal(shield.untilPly,2);
});
test('S10 temporary open Counter suppression, B06 restores after impact',()=>{
 const setup=b=>{b.sides.B.defenses=[stageRemainderEntry('counter-d24-e','test-d24','B',0)];};
 const r=synergy('s10',setup);assert.equal(r.battle.sides.B.defenses.length,0);
 assert.ok(r.battle.sides.B.strategySuspensions.some(s=>s.cards.some(c=>c.id==='counter-d24-e')));
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b06'),b=fixture(p);setup(b);
 const pair=playImmediateFleetComboPair(b,'A',[0,1],target,1);assert.equal(pair.ok,true,pair.reason);
 assert.ok(pair.battle.sides.B.defenses.some(c=>c.id==='counter-d24-e'));
});
test('B10 removes two physical Energy cards and exact remaining charges',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b10'),b=fixture(p),foe=b.sides.B;
 assert.equal(chargeElementalEnergy(foe,'plasma','energy-plasma-e',{allowAnyElement:true}),true);
 assert.equal(chargeElementalEnergy(foe,'ionic','energy-ionic-l',{allowAnyElement:true}),true);
 assert.equal(chargeElementalEnergy(foe,'ionic','energy-ionic',{allowAnyElement:true}),true);
 const r=playImmediateFleetComboPair(b,'A',[0,1],target,1);assert.equal(r.ok,true,r.reason);
 assert.deepEqual(r.battle.sides.B.energyPile,['energy-ionic']);
 assert.equal(r.battle.sides.B.elementalCharges.ionic,1);
 assert.equal(r.battle.sides.B.elementalCharges.plasma,undefined);
 assert.ok(r.battle.sides.B.discard.includes('energy-plasma-e'));
});
test('IA performs an immediate complete pair without ending its turn',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b02'),b=fixture(p);
 const r=autoImmediateFleetAction(b,'A',1);assert.ok(r?.ok);assert.equal(r.battle.turn,'A');
 assert.ok(r.events.some(e=>e.pairId===p.id&&e.combo));
});
test('synergies can run in reverse order without repeating first attack',()=>{
 for(const p of ROBOT_COMBO_PAIRS.filter(p=>p.mode==='synergy')){
  const b=fixture(p);b.sides.A.hand.reverse();
  const r1=playImmediateFleetCard(b,'A',0,target,1);assert.equal(r1.ok,true,r1.reason);
  const r2=playImmediateFleetCard(r1.battle,'A',0,target,2);assert.equal(r2.ok,true,r2.reason);
  const shots=r2.events.filter(e=>e.pattern==='elemental-combo'&&e.pairId===p.id);
  assert.equal(shots.length,1);assert.equal(shots[0].combo,true);
 }
});

for(const p of ROBOT_COMBO_PAIRS)test(p.id+' reverse order from side B uses fixed combined element',()=>{
 const b=fixture(p);
 b.turn='B';b.ply=1;if(p.cost){const energy='energy-'+p.costElement+(p.cost===2?'-r':'');assert.ok(chargeElementalEnergy(b.sides.B,p.costElement,energy,{allowAnyElement:true}));}b.sides.B.hand=[...p.cards].reverse().map(c=>c.id);
 b.sides.A.hand=[];b.sides.A.escorts=[];b.sides.B.escorts=[];
 let order=target;
 if(p.effect==='disableSupport'){
  const support=createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:'hp-sync-v2',newGeneratorCombat:true,
   strategicNoDeterioration:true,raritaA:'Comune',raritaB:'Comune',
   supportRosterA:[{supportId:'support-model-e03',instanceId:'combo-b-test',rarita:'Comune'}],supportRosterB:[]}).sides.A.escorts[0];
  support.maxHp=10000;support.hp=10000;b.sides.A.escorts=[support];
  order={targetKind:'escort',targetId:support.id};
 }
 let result;
 if(p.mode==='synergy'){
  const first=playImmediateFleetCard(b,'B',0,order,1);assert.equal(first.ok,true,first.reason);
  result=playImmediateFleetCard(first.battle,'B',0,order,2);
 }else result=playImmediateFleetComboPair(b,'B',[0,1],order,1);
 assert.equal(result.ok,true,result.reason);assert.equal(result.battle.turn,'B');
 const combo=result.events.find(e=>e.pairId===p.id&&e.combo===true);
 assert.ok(combo,'combined shot event');
 assert.equal(combo.comboElementId,p.comboElementId);
 assert.ok(combo.impacts.some(i=>i.phase==='combo'));
 assert.ok(combo.impacts.filter(i=>i.phase==='combo').every(i=>i.elementId===p.comboElementId));
});

test('all ten paid pair bonuses use the approved physical charge once, in either half order',()=>{
 for(const p of ROBOT_COMBO_PAIRS.filter(p=>p.cost))for(const reverse of [false,true]){
  let b=fixture(p);if(reverse)b.sides.A.hand.reverse();
  const ledger=b.sides.A.energyPile.length;assert.equal(ledger,1);
  let r;
  if(p.mode==='synergy'){
   const first=playImmediateFleetCard(b,'A',0,target,1);assert.ok(first.ok,first.reason);
   assert.equal(first.battle.sides.A.energyPile.length,1);assert.ok(!first.events.some(e=>e.kind==='robot-combo-cost'));
   r=playImmediateFleetCard(first.battle,'A',0,target,2);
  }else{
   if(p.effect==='disableSupport'){
    const support=createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:'hp-sync-v2',newGeneratorCombat:true,supportRosterA:[],supportRosterB:[{supportId:'support-model-e03',instanceId:'cost-test',rarita:'Comune'}]}).sides.B.escorts[0];
    support.hp=support.maxHp=10000;b.sides.B.escorts=[support];
    r=playImmediateFleetComboPair(b,'A',[0,1],{targetKind:'escort',targetId:support.id},1);
   }else r=playImmediateFleetComboPair(b,'A',[0,1],target,1);
  }
  assert.ok(r.ok,p.id+' '+r.reason);const costs=r.events.filter(e=>e.kind==='robot-combo-cost');assert.equal(costs.length,1,p.id);
  assert.equal(costs[0].energyContributions.reduce((a,x)=>a+x.consumed,0),p.cost);
  assert.equal(r.battle.sides.A.energyPile.length,0,p.id);assert.equal(r.battle.sides.A.sequentialPlayed.length,2);
 }
});
test('paid synergy is free alone, both solo hits still resolve without physical Energy, never invents bonus',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='s06'),b=fixture(p);b.sides.A.energyPile=[];b.sides.A.elementalCharges={[p.costElement]:99};
 const first=playImmediateFleetCard(b,'A',0,target,1);assert.ok(first.ok,first.reason);
 const r=playImmediateFleetCard(first.battle,'A',0,target,2);assert.ok(r.ok,r.reason);
 const shots=r.events.filter(e=>e.pattern==='elemental-combo');assert.ok(shots.some(e=>e.actualDamage>0&&!e.combo));assert.ok(!r.events.some(e=>e.kind==='robot-combo-cost'));
 assert.equal(r.battle.sides.A.elementalCharges[p.costElement],99);
});
test('paid symbiosis rejects absent or virtual-only Energy before consuming either physical card',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b07'),b=fixture(p);b.sides.A.energyPile=[];b.sides.A.elementalCharges={[p.costElement]:100};
 const r=playImmediateFleetComboPair(b,'A',[0,1],target,1);assert.equal(r.ok,false);assert.match(r.reason,/Energia/);
 assert.deepEqual(r.battle.sides.A.hand,b.sides.A.hand);assert.equal(r.battle.sides.A.elementalCharges[p.costElement],100);
});
test('D25 cancels paid bonus or paid indivisible combo without debiting Energy',()=>{
 for(const id of ['s06','b06']){
  const p=ROBOT_COMBO_PAIRS.find(p=>p.id===id),b=fixture(p);b.sides.B.defenses=[stageRemainderEntry('counter-d25-e','d25-test','B',0)];
  let r;if(p.mode==='synergy'){const first=playImmediateFleetCard(b,'A',0,target,1);assert.ok(first.ok);r=playImmediateFleetCard(first.battle,'A',0,target,2);}else r=playImmediateFleetComboPair(b,'A',[0,1],target,1);
  assert.ok(r.ok,r.reason);assert.equal(r.battle.sides.A.energyPile.length,1);assert.ok(!r.events.some(e=>e.kind==='robot-combo-cost'));assert.ok(!r.events.some(e=>e.pairId===id&&e.combo===true));
 }
});
test('B06 temporary Counter restore retains original open-counter priority',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b06'),b=fixture(p);
 b.sides.B.defenses=[stageRemainderEntry('counter-d24-e','original-first','B',0),stageRemainderEntry('counter-d24-e','original-second','B',0)];
 const r=playImmediateFleetComboPair(b,'A',[0,1],target,1);assert.ok(r.ok,r.reason);
 assert.deepEqual(r.battle.sides.B.defenses.map(d=>d.source),['original-first','original-second']);
});
test('B10 drains two physical cards with all their mixed and neutral remaining charges, not virtual balances',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='b10'),b=fixture(p),f=b.sides.B;
 f.energyPile=[{id:'energy-plasma-r',types:['ionic','neutral'],elementId:'ionic',remaining:2},{id:'energy-plasma-e',types:['plasma','neutral'],elementId:'plasma',remaining:2},'energy-ionic'];
 f.elementalCharges={ionic:3,neutral:2,plasma:2};
 const r=playImmediateFleetComboPair(b,'A',[0,1],target,1);assert.ok(r.ok,r.reason);
 assert.deepEqual(r.battle.sides.B.energyPile,['energy-ionic']);assert.deepEqual(r.battle.sides.B.elementalCharges,{ionic:2,plasma:1});
});
test('Gabbia di Brina freezes the first actually unoccupied slot, with Ice provenance',()=>{
 const p=ROBOT_COMBO_PAIRS.find(p=>p.id==='s03'),b=fixture(p);b.sides.B.machines=[{id:'occupied-ra',sourceCardId:'some-active-card',hp:50,maxHp:50,slot:0,deployedPly:-1,durationTurns:3}];
 const first=playImmediateFleetCard(b,'A',0,target,1);assert.ok(first.ok,first.reason);
 const r=playImmediateFleetCard(first.battle,'A',0,target,2);assert.ok(r.ok,r.reason);
 assert.equal(r.battle.sides.B.weaponSlotLocks?.[0],undefined);assert.equal(r.battle.sides.B.weaponSlotLocks[1],2);
 assert.equal(r.battle.sides.B.comboFrozenSlots[1],2);assert.ok(r.events.some(e=>e.kind==='robot-combo-slot-frozen'&&e.machineSlot===1));
});
