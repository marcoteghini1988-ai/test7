import test from 'node:test';
import assert from 'node:assert/strict';
import {ALL_COUNTER_CARDS,card,cardCopyLimit} from './fleetNext/rules.js';
import {buyNextCommonCard,buildNextBaseDeck,counterNextRarity,evolveNextCounterWithDuplicates,NEXT_CARD_COSTS} from './fleetNext/nextDeckLoadout.js';
import {createFleetInventory,normalizeFleetInventory} from './fleetNext/collection.js';
import {livingSkillSupports,applyWindShear} from './fleetNext/supportAbilities.js';
import {applySystemCard,consumeCommandGuard} from './fleetNext/newCardEffects.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';

test('all approved cards can be bought, persisted and equipped with existing rarity prices and copies',()=>{
 for(const c of ALL_COUNTER_CARDS.filter(c=>!c.previewOnly)){
  let inventory={...createFleetInventory(),credits:100000};
  assert.equal(c.previewOnly,undefined);
  for(let i=0;i<cardCopyLimit(c.id);i++){
   const result=buyNextCommonCard(inventory,c.id);assert.ok(result.ok,result.reason);assert.equal(result.cost,NEXT_CARD_COSTS[c.rarita]);inventory=normalizeFleetInventory(result.inventory);
  }
  assert.equal(buyNextCommonCard(inventory,c.id).ok,false);
  assert.deepEqual(buildNextBaseDeck(inventory,'N00',1,[c.id]).baseDeck,[c.id]);
 }
});
test('only approved adjacent grades evolve; two duplicates consumed and original retained',()=>{
 for(const [a,b] of [['c','r'],['r','e'],['e','l']]){
  const id='counter-d06-'+a,dest='counter-d06-'+b;
  assert.equal(counterNextRarity(id).id,dest);
  const result=evolveNextCounterWithDuplicates({credits:0,owned:{[id]:3}},id);
  assert.ok(result.ok);assert.equal(result.inventory.owned[id],1);assert.equal(result.inventory.owned[dest],1);
 }
 for(const f of ['d17','d23'])for(const [a,b] of [['c','r'],['r','e'],['e','l']]){
 const id='counter-'+f+'-'+a,dest='counter-'+f+'-'+b;assert.equal(counterNextRarity(id).id,dest);const r=evolveNextCounterWithDuplicates({credits:0,owned:{[id]:3}},id);assert.ok(r.ok);assert.equal(r.inventory.owned[id],1);assert.equal(r.inventory.owned[dest],1);}
 assert.equal(counterNextRarity('counter-d05-e').id,'counter-d05-l');
 for(const id of ['counter-d04-e','counter-d22-e','counter-d14-c'])assert.equal(counterNextRarity(id),null);
 assert.equal(evolveNextCounterWithDuplicates({owned:{'counter-d14-c':3}},'counter-d14-c').ok,false);
});
const scythe={supportId:'support-model-c04',instanceId:'falce',rarita:'Leggendaria',slot:0};
const battle=()=>createFleetNextBattle({shipA:'N00',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[scythe],newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
test('Wind Shear remains own-turn only, while Lightning Counter separately subtracts from the attacking side',()=>{
 let b=battle();b.sides.A.hand=['counter-d09-l'];
 let r=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},100);assert.ok(r.ok,r.reason);
 assert.equal(r.events.filter(e=>e.kind==='support-wind-shear').length,1);assert.equal(r.battle.sides.A.nextCommandExtraSeconds,20);
 b=r.battle;b.sides.B.hand=['weapon-base-ionic-01'];
 r=resolveFleetNextTurn(b,'B',{cards:[0],pass:false,targetKind:'part',targetId:'weapons',partId:'weapons'},200);assert.ok(r.ok,r.reason);
 assert.equal(r.events.filter(e=>e.kind==='support-wind-shear').length,0);assert.ok(r.events.some(e=>e.kind==='counter-effect'&&e.family==='D09'&&e.action==='shock'));
 assert.ok(r.battle.sides.B.nextCommandExtraSeconds>=5);
});
test('Water and Command independently suppress support passive; guard cannot consume twice per cycle',()=>{
 const b=battle(),side=b.sides.B,e=side.escorts[0];
 assert.equal(livingSkillSupports(side,'terrain-half',1).length,1);
 side.defenses=[{counterFamily:'D08',targetId:e.id,untilPly:2}];assert.equal(livingSkillSupports(side,'terrain-half',1).length,0);
 side.defenses=[];side.commandSuspended={ply:1,slots:[e.slot]};assert.equal(livingSkillSupports(side,'terrain-half',1).length,0);
 assert.equal(livingSkillSupports(side,'terrain-half',2).length,1);
 applySystemCard(side,card('sys-command-plus-e'),1,'B');assert.equal(consumeCommandGuard(side,1),2);assert.equal(consumeCommandGuard(side,2),0);
});
