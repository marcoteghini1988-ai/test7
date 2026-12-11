import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,playImmediateFleetCard,resolveFleetNextTurn,validateFleetTurn} from './fleetNext/combat.js';
import {ROBOT_COMBO_PAIRS,ROBOT_COMBO_BY_ID} from './fleetNext/robotComboCards.js';
const target={targetKind:'part',targetId:'weapons'};
function fixture(p){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',levelA:1,levelB:1,mode:'robot-combo-review',ruleset:'hp-sync-v2',
 newGeneratorCombat:true,robotAttackOverhaul:true,supportRosterA:[],supportRosterB:[],nowMs:0});
 b.sides.A.hand=p.cards.map(c=>c.id);b.sides.A.deck=[];b.sides.B.escorts=[];
 return b;
}
for(const p of ROBOT_COMBO_PAIRS.filter(p=>p.mode==='synergy'))test(p.id+' solo immediate then same-turn combo',()=>{
 let b=fixture(p),r=playImmediateFleetCard(b,'A',0,target,1);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.turn,'A');assert.equal(r.battle.ply,0);
 assert.equal(r.events.filter(e=>e.type==='weapon-designed-shot'&&e.pairId===p.id&&e.combo).length,0);
 assert.equal(r.battle.sides.A.hand.length,1);
 r=playImmediateFleetCard(r.battle,'A',0,target,2);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.turn,'A');assert.equal(r.battle.ply,0);
 assert.ok(r.events.some(e=>e.pairId===p.id&&e.combo===true),'paired bonus emitted');
 assert.equal(r.battle.sides.A.hand.length,0);
});
for(const p of ROBOT_COMBO_PAIRS.filter(p=>p.mode==='symbiosis'&&p.effect!=='disableSupport'))test(p.id+' both cards required and one real combo',()=>{
 const b=fixture(p);
 assert.ok(validateFleetTurn(b,'A',{...target,cards:[0],pass:false}).includes('entrambe'));
 const r=resolveFleetNextTurn(b,'A',{...target,cards:[0,1],pass:false},1);
 assert.equal(r.ok,true,r.reason);
 assert.equal(r.events.filter(e=>e.pairId===p.id&&e.combo===true).length,1);
});
test('non-review battle rejects unfinished cards',()=>{
 const p=ROBOT_COMBO_PAIRS[0],b=fixture(p);b.mode='campaign';
 assert.notEqual(validateFleetTurn(b,'A',{...target,cards:[0],pass:false}),'');
 assert.equal(ROBOT_COMBO_BY_ID[p.cards[0].id].playable,false);
});
