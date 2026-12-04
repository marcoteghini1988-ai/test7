import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {STARTER_MOTHERS} from './starterMotherData.js';
test('three starting commons have exact printed HP and Generator nominal on both tiers',()=>{
 for(const m of STARTER_MOTHERS)for(const tier of ['quick','heavy']){
  const b=createFleetNextBattle({shipA:m.id,shipB:'C01',raritaA:'Comune',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],mode:'pvp'});
  for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];}
  assert.equal(b.sides.A.ships[0].maxHp,m.maxHp);assert.equal(b.sides.A.ships[0].hp,m.maxHp);
  const cards=tier==='quick'?2:4;b.sides.A.energyPile=Array(cards).fill('energy-'+m.elementId);b.sides.A.elementalCharges={[m.elementId]:cards};
  const r=resolveFleetNextTurn(b,'A',{cards:[],activateElemental:true,pass:false,targetKind:'part',targetId:'weapons'},1000);
  assert.equal(r.ok,true,r.reason);const e=r.events.find(x=>x.kind==='generator-shot');assert.ok(e,m.id);
  assert.equal(e.generatorTier,tier);assert.equal(e.nominalDamage,m[tier+'Damage']);
 }
});
