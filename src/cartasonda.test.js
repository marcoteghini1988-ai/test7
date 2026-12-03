import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,chooseScoutingCard} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {cartasondaArt} from './fleetNext/cartasonda.js';
import {releaseFleetTurnAfterEffects} from './fleetNext/turnPresentation.js';

const rarities=['Comune','Rara','Epica','Leggendaria'];
const deck=['energy-plasma','energy-ionic','energy-aerial','energy-void','energy-refrigerant'];
function setup(rarities,who='A'){
 const team=rarities.map((rarita,slot)=>({supportId:'support-model-c03',rarita,slot,instanceId:'c'+slot}));
 const b=createFleetNextBattle({shipA:'L04',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:[],deckB:[],supportRosterA:team,supportRosterB:team,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
 b.turn=who;
 Object.assign(b.sides[who],{hand:Array(6).fill('energy-ionic'),deck:['energy-metallic',...deck],discard:[]});
 return b;
}
const play=(b,interactiveScouting=true)=>resolveFleetNextTurn(b,b.turn,{cards:[],pass:true,interactiveScouting},100);
test('Scouting after refill: every selection, ordered bottom, private offers and full next turn',()=>{
 for(const who of ['A','B'])for(const [i,r] of rarities.entries()){
  for(const view of ['front','rear','base'])assert.ok(existsSync('public'+cartasondaArt(r,view)));
  const b=setup([r],who);
  assert.equal(b.sides[who].escorts[0].maxHp,[66,96,125,174][i]);
  const pending=play(b);
  assert.equal(pending.scouting.count,i+1);
  assert.equal(pending.battle.sides[who].hand.length,7);
  assert.throws(()=>chooseScoutingCard(pending,i+1),RangeError);
  for(let j=0;j<=i;j++){
   const res=chooseScoutingCard(pending,j);
   const s=res.battle.sides[who];
   assert.equal(s.hand.length,8);
   assert.equal(s.hand[7],deck[j]);
   assert.deepEqual(s.deck,[...deck.slice(i+1),...deck.slice(0,i+1).filter((_,k)=>k!==j)]);
   assert.notEqual(res.battle.turn,who);
   assert.equal(releaseFleetTurnAfterEffects(res.battle,9000).deadlineMs,39000);
   assert.ok(!JSON.stringify(res.events).includes(deck[j]));
   assert.throws(()=>chooseScoutingCard(res,0),RangeError);
  }
 }
});
test('Two Corvi resolve sequentially, even above seven cards; fusion uses legendary range',()=>{
 const b=setup(['Rara','Comune']);
 Object.assign(b.sides.A.escorts[1],{fused:true,supportSkillIds:['last-shield','extra-draw']});
 const second=chooseScoutingCard(play(b),1);
 assert.equal(second.scouting.count,4);
 assert.equal(second.scouting.slot,1);
 assert.equal(second.battle.sides.A.hand.length,8);
 const done=chooseScoutingCard(second,2);
 assert.deepEqual(done.battle.sides.A.hand.slice(-2),[deck[1],deck[4]]);
 assert.equal(done.battle.sides.A.hand.length,9);
});
test('Short deck, recycling, exhausted deck, disabled Corvo and automatic play',()=>{
 const b=setup(['Leggendaria']);
 b.sides.A.deck=deck.slice(0,3);
 assert.equal(play(b).scouting.count,2);
 b.sides.A.deck=[deck[0]];b.sides.A.discard=[deck[1]];
 assert.equal(play(b).scouting.count,1);
 b.sides.A.discard=[];
 assert.ok(!play(b).scouting);
 b.sides.A.deck=[...deck];b.sides.A.escorts[0].silencedUntilPly=b.ply+3;
 assert.ok(!play(b).scouting);
 const ai=setup(['Leggendaria'],'B');ai.sides.B.deck[3]='trap-fusion-denial';
 assert.equal(play(ai,false).battle.sides.B.hand.at(-1),'trap-fusion-denial');
});
