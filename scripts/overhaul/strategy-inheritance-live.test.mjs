import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn,resolvePreparedFleetTurn,validateFleetTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath} from '../../src/fleetNext/rules.js';
import {ROBOT_CATALOG,robotPlan,extendRobotAttackTurns} from '../../src/overhaul/robotBalance.js';
import {OVERHAUL_STRATEGY_CARDS,robotPrintedTurns,strategyTurnInheritancePlan} from '../../src/overhaul/strategyCatalog.js';
const id='strategy-inherit-robot-turns',w='weapon-base-ionic-01',w2='weapon-base-ionic-02';
const other=who=>who==='A'?'B':'A';
function game(who='A'){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],
 mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:0,robotAttackOverhaul:true,newGeneratorCombat:true,strategicNoDeterioration:true});
 b.turn=who;
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(40).fill('gen-216');s.discard=[];s.ships[0].hp=s.ships[0].maxHp=100000;}
 return b;
}
function play(b,who,ids=[],opts={}){
 b.sides[who].hand=[...ids];
 const r=resolveFleetNextTurn(b,who,{pass:true,cards:ids.map((_,i)=>i),...opts},b.turnStartedAtMs+1000);
 assert.equal(r.ok,true,r.reason);return r;
}
const weaponShot=(r,cardId)=>r.events.find(e=>e.cardId===cardId&&['weapon-base-shot','weapon-multi-shot','weapon-provisional-shot','next-weapon-shot','weapon-designed-shot'].includes(e.kind)&&e.actualDamage>0);
for(const who of ['A','B']){
 test(who+': actual chosen active RA inherits source printed turns, duplicate physical copies count',()=>{
  let r=play(game(who),who,[w,w2]);r=play(r.battle,other(who));
  const side=r.battle.sides[who];const target=side.machines.find(x=>x.sourceCardId===w2);assert(target);
  const two=ROBOT_CATALOG.find(c=>robotPrintedTurns(c.id)===2).id;
  side.discard=[w,w,two];
  const p=strategyTurnInheritancePlan(r.battle,who,target.id);assert.equal(p.totalTurns,4);
  r=play(r.battle,who,[id],{strategyChoices:{[id]:{machine:target.id}}});
  const e=r.events.find(x=>x.kind==='strategy'&&x.cardId===id);assert.equal(e.totalTurns,4);assert.equal(e.targetMachineId,target.id);assert.equal(e.sourceCards.length,3);
  let num=0;
  for(let i=0;i<5;i++){r=play(r.battle,other(who));r=play(r.battle,who);if(weaponShot(r,w2))num++;}
  assert.equal(num,4);assert(!r.battle.sides[who].machines.some(m=>m.id===target.id));
 });
}
test('310 original durations and all 95 artwork paths are real',()=>{
 assert.equal(ROBOT_CATALOG.length,310);for(const c of ROBOT_CATALOG)assert(robotPrintedTurns(c.id)>0,c.id);
 assert.equal(OVERHAUL_STRATEGY_CARDS.length,95);
 for(const c of OVERHAUL_STRATEGY_CARDS){
  for(const path of [cardFacePath(c.id),cardDisplayFacePath(c.id),cardPreviewFacePath(c.id)])assert(path&&existsSync(new URL('../../public'+path,import.meta.url)),c.id+' '+path);
 }
});
test('invalid target is rejected by actual validator',()=>{
 let r=play(game(),'A',[w]);r=play(r.battle,'B');const b=r.battle;b.sides.A.hand=[id];b.sides.A.discard=[w];
 const opts={cards:[0],pass:true,strategyChoices:{[id]:{machine:'wrong'}}};
 assert(validateFleetTurn(b,'A',opts));
 const bad=resolveFleetNextTurn(b,'A',opts,b.turnStartedAtMs+1000);assert(!bad.ok);
});
for(const slug of ['pressione-isobarica','inceneritore-rotante','artiglieria-schegge']){
 test(slug+': actual special repeated after duration',()=>{
  const c=ROBOT_CATALOG.find(c=>c.id.includes(slug));
  let r=play(game(),'A',[c.id]);r=play(r.battle,'B');const b=r.battle,m=b.sides.A.machines.find(x=>x.sourceCardId===c.id);assert(m);
  b.sides.A.discard=[w];const end=m.untilPly;
  r=play(b,'A',[id],{strategyChoices:{[id]:{machine:m.id}}});
  while(r.battle.ply<=end){r=play(r.battle,r.battle.turn);if(r.battle.ply>end)break;}
  assert(weaponShot(r,c.id),'special extra shot not emitted');
 });
}
test('bonus turn on storm capacitor does not waive fresh energy cost',()=>{
 const weapon='weapon-designed-ionic-condensatore-tempesta';
 let r=play(game(),'A',[weapon,'energy-ionic']);r=play(r.battle,'B');
 const m=r.battle.sides.A.machines.find(x=>x.sourceCardId===weapon);assert(m);const end=m.untilPly;
 r.battle.sides.A.discard=[w];
 r=play(r.battle,'A',[id],{strategyChoices:{[id]:{machine:m.id}}});
 while(r.battle.ply<=end)r=play(r.battle,r.battle.turn);
 assert(!weaponShot(r,weapon));assert(r.events.some(e=>e.kind==='weapon-no-energy'&&e.cardId===weapon));
});
test('finite Low Tide phase does not restart on inherited turns',()=>{
 const weapon='weapon-designed-refrigerant-bassa-marea';
 let r=play(game(),'A',[weapon]);r=play(r.battle,'B');
 const m=r.battle.sides.A.machines.find(x=>x.sourceCardId===weapon);assert(m);const end=m.untilPly;
 r.battle.sides.A.discard=[w];
 r=play(r.battle,'A',[id],{strategyChoices:{[id]:{machine:m.id}}});
 while(r.battle.ply<=end)r=play(r.battle,r.battle.turn);
 assert(!weaponShot(r,weapon));assert(!r.events.some(e=>e.kind==='weapon-provisional-shot'&&e.cardId===weapon));
});
