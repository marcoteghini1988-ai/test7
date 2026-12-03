import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,chooseScoutingCard,timeoutFleetTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {cartasondaArt} from './fleetNext/cartasonda.js';
import {releaseFleetTurnAfterEffects} from './fleetNext/turnPresentation.js';

const rarities=['Comune','Rara','Epica','Leggendaria'];
const deck=['energy-plasma','energy-ionic','energy-aerial','energy-void','energy-refrigerant'];
function setup(rarities,who='A',interactive=true){
 const team=rarities.map((rarita,slot)=>({supportId:'support-model-c03',rarita,slot,instanceId:'c'+slot}));
 return createFleetNextBattle({shipA:'L04',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(18).fill('energy-ionic'),deckB:Array(18).fill('energy-ionic'),
  supportRosterA:who==='A'?team:[],supportRosterB:who==='B'?team:[],
  scoutingPlayer:interactive?who:null,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
}
function pass(b){
 const r=resolveFleetNextTurn(b,b.turn,{cards:[],pass:true},b.turnStartedAtMs+100);
 assert.ok(r.ok,r.reason);
 return r.battle;
}
test('Opening and subsequent turns: same clock, private choice, ordered bottom, no extra end draw',()=>{
 for(const who of ['A','B'])for(const [i,r] of rarities.entries()){
  for(const view of ['front','rear','base'])assert.ok(existsSync('public'+cartasondaArt(r,view)));
  let b=setup([r],who);
  assert.equal(b.sides[who].escorts[0].maxHp,[66,96,125,174][i]);
  b.sides[who].deck=[...deck];
  if(who==='B')b=pass(b);
  b=releaseFleetTurnAfterEffects(b,9000);
  assert.equal(b.scouting.count,i+1);
  assert.equal(b.sides[who].hand.length,7);
  assert.throws(()=>chooseScoutingCard(b,i+1,9001),RangeError);
  assert.equal(resolveFleetNextTurn(b,who,{pass:true},9100).ok,false);
  for(let j=0;j<=i;j++){
   const res=chooseScoutingCard(b,j,38999),s=res.sides[who];
   assert.equal(s.hand.length,8);
   assert.equal(s.hand[7],deck[j]);
   assert.deepEqual(s.deck,[...deck.slice(i+1),...deck.slice(0,i+1).filter((_,k)=>k!==j)]);
   assert.equal(res.turn,who);
   assert.equal(res.deadlineMs,39000);
   assert.equal(res.ply,b.ply);
   assert.ok(!JSON.stringify(res.lastEvents).includes(deck[j]));
   assert.throws(()=>chooseScoutingCard(res,0,38999),RangeError);
   const other=pass(res);
   assert.ok(!other.scouting);
   assert.equal(other.sides[who].hand.length,8);
   assert.equal(pass(other).scouting.who,who);
  }
 }
});
test('Two Corvi, including fusion, share the clock and resolve sequentially',()=>{
 const b=setup(['Rara','Comune'],'B');
 b.sides.B.deck=[...deck];
 Object.assign(b.sides.B.escorts[1],{fused:true,supportSkillIds:['last-shield','extra-draw']});
 const first=pass(b),second=chooseScoutingCard(first,1,11000);
 assert.equal(second.scouting.count,4);
 assert.equal(second.scouting.slot,1);
 const done=chooseScoutingCard(second,2,25100);
 assert.deepEqual(done.sides.B.hand.slice(-2),[deck[1],deck[4]]);
 assert.equal(done.sides.B.hand.length,9);
 assert.equal(done.deadlineMs,first.deadlineMs);
});
test('Timeout takes first card per unresolved choice and ends turn once',()=>{
 const b=setup(['Rara','Rara']);
 b.sides.A.deck=[...deck];
 assert.equal(timeoutFleetTurn(b,29999).ok,false);
 assert.equal(chooseScoutingCard(b,1,30000).sides.A.hand.at(-1),deck[0]);
 const r=timeoutFleetTurn(b,30000);
 assert.ok(r.ok);
 assert.equal(r.battle.turn,'B');
 assert.equal(r.battle.ply,1);
 assert.deepEqual(r.battle.sides.A.hand.slice(-2),[deck[0],deck[2]]);
});
test('Short deck, recycling, exhausted deck, disabled Corvo and automatic play',()=>{
 const b=setup(['Leggendaria'],'B'),s=b.sides.B;
 s.deck=deck.slice(0,2);
 assert.equal(pass(b).scouting.count,2);
 s.deck=[];s.discard=[deck[1]];
 assert.equal(pass(b).scouting.count,1);
 s.discard=[];
 assert.ok(!pass(b).scouting);
 s.deck=[...deck];s.escorts[0].silencedUntilPly=b.ply+3;
 assert.ok(!pass(b).scouting);
 const ai=setup(['Leggendaria'],'B',false);
 ai.sides.B.deck=[...deck];ai.sides.B.deck[3]='trap-fusion-denial';
 assert.equal(pass(ai).sides.B.hand.at(-1),'trap-fusion-denial');
});
