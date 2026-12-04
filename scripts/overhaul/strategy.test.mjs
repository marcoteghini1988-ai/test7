import assert from 'node:assert/strict';import {test} from 'node:test';import * as T from 'three';
import {OVERHAUL_STRATEGY_CARDS,STRATEGY_CORE_CARDS,STRATEGY_FUSION_CARDS,STRATEGY_SYSTEM_CARDS,STRATEGY_INHERITANCE_CANDIDATE,robotPrintedTurns,strategyDuplicateEvolution,strategyTurnInheritancePlan,applyStrategyTurnInheritance} from '../../src/overhaul/strategyCatalog.js';
import {strategyEffectProfile,strategyPresentationEvents,strategyPresentationPlan,strategyEventDuration} from '../../src/overhaul/strategyVfx.js';
import {strategySoundPlan} from '../../src/overhaul/strategyAudio.js';
import {createStrategyMeshCue} from '../../src/overhaul/strategyMeshes.js';
import {strategyReviewBattle,STRATEGY_REVIEW_CASES} from '../../src/strategyReviewScenario.js';
import {resolvePreparedFleetTurn,createFleetNextBattle,fuseIndependentSupportWithShip} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {card,weaponNextEvolution,FUSION_SHIP_CARDS} from '../../src/fleetNext/rules.js';
import {SUPPORT_MAX_LEVEL} from '../../src/fleetNext/supportProgression.js';
const W='weapon-base-ionic-01',W2='weapon-base-ionic-02',other=s=>s==='A'?'B':'A';
test('95 existing playable catalog entries including inheritance',()=>{
 assert.equal(STRATEGY_CORE_CARDS.length,49);assert.equal(new Set(STRATEGY_CORE_CARDS.map(c=>c.effectSpec.number)).size,34);
 assert.equal(STRATEGY_FUSION_CARDS.length,13);assert.equal(STRATEGY_SYSTEM_CARDS.length,33);
 assert.equal(OVERHAUL_STRATEGY_CARDS.length,95);assert.equal(new Set(OVERHAUL_STRATEGY_CARDS.map(c=>c.id)).size,95);
 for(const c of OVERHAUL_STRATEGY_CARDS){assert(c.playable);assert(strategyEffectProfile(c.id));assert(strategySoundPlan(c.id));assert(strategyEventDuration({cardId:c.id})>0);assert.equal(card(c.id).id,c.id);}
 assert.equal(card(STRATEGY_INHERITANCE_CANDIDATE.id).id,STRATEGY_INHERITANCE_CANDIDATE.id);assert.equal(STRATEGY_INHERITANCE_CANDIDATE.playable,true);
 assert.equal(strategyEffectProfile('atk-dismantle-c'),null);
});
test('all existing strategy visual scenes produce valid geometry, even empty/replaced effects',()=>{
 for(const def of OVERHAUL_STRATEGY_CARDS){
  const event={cardId:def.id,who:'A',kind:def.effectSpec.type==='shipFusion'?'fusion':def.effectSpec.type==='fieldReset'?'field-reset':'strategy'};
  const p=strategyPresentationPlan(event,'A');const fx=createStrategyMeshCue(T,p,{mother:who=>[225,who==='A'?480:240],escort:(who,i)=>[140+i*150,who==='A'?500:220],component:(s,k)=>[180,s==='A'?765:50]});
  for(const u of [.23,.55,.86]){fx.update(u);fx.group.updateMatrixWorld();fx.group.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),def.id));}fx.dispose();
 }
});
test('private routes from each side never carry a hidden card ID; trap return stays masked',()=>{
 for(const who of ['A','B']){
  const p=strategyPresentationPlan({kind:'strategy',cardId:'strategy-01',who,drawn:[W,W2]},other(who));assert.equal(p.routes.length,2);assert(p.routes.every(r=>r.id===null&&r.hidden));
  assert(strategyPresentationPlan({kind:'strategy',cardId:'strategy-01',who,drawn:[W]},who).routes.every(r=>r.id===W&&!r.hidden));
  const trap='trap-fusion-denial';for(const kind of ['strategy','strategy-return']){
   const event={kind,cardId:'strategy-36-c',who,affectedCards:[{cardId:trap}],returnCards:[{cardId:trap}]};
   const p=strategyPresentationPlan(event,other(who));assert(p.routes.every(r=>r.id===null&&r.hidden));assert(!JSON.stringify(p).includes(trap));
  }
  const b=strategyPresentationPlan({kind:'strategy',cardId:'strategy-08',who,machineSlot:0,weaponCardId:W},who);
  assert(b.routes[0].from[1]=== (who==='A'?583:217));
  const mutual=strategyPresentationPlan({kind:'strategy',cardId:'strategy-23',who,recovered:[W],opponentDrawnIds:[W2]},other(who));
  assert.equal(mutual.routes.at(-1).id,W2);assert(!mutual.routes.at(-1).hidden);
 }
});
test('existing real strategy scenarios produce event-driven profile and routes',()=>{
 let n=0;
 for(const k of STRATEGY_REVIEW_CASES){
  const b=strategyReviewBattle(k);
  const result=resolvePreparedFleetTurn(b,'A',{cards:[0],targetKind:'part',targetId:'weapons',partId:'weapons',strategyChoices:{}},Date.now());
  if(!result.ok){assert.fail(String(k)+': '+result.reason);}
  const events=strategyPresentationEvents(result.events);assert(events.length,String(k));for(const e of events){const p=strategyPresentationPlan(e,'A');assert(p.profile.family);for(const r of p.routes){assert(r.hidden||r.id);assert(r.from.every(Number.isFinite));}}n++;
 }assert.equal(n,30);
});
test('inheritance preview sums all physical own discarded RA, keeps other cards/duplicates and does not modify damage',()=>{
 const battle={ply:4,sides:{A:{discard:[W,W,'energy-plasma','strategy-09',W2],machines:[{id:'chosen',slot:1,sourceCardId:W,hp:9,maxHp:10,untilPly:8,baseDamage:50},{id:'other',slot:0,sourceCardId:W2,hp:9,untilPly:12}]},B:{discard:[W],machines:[]}}};
 const plan=strategyTurnInheritancePlan(battle,'A','chosen'),sum=2*robotPrintedTurns(W)+robotPrintedTurns(W2);
 assert(plan.ok);assert.equal(plan.totalTurns,sum);assert.equal(plan.sourceCards.length,3);assert.equal(plan.afterUntilPly,8+2*sum);
 const before=[...battle.sides.A.discard],applied=applyStrategyTurnInheritance(battle,'A','chosen');assert(applied.ok);
 assert.equal(battle.sides.A.machines[0].untilPly,8+2*sum);assert.equal(battle.sides.A.machines[0].baseDamage,50);assert.equal(battle.sides.A.machines[1].untilPly,12);assert.deepEqual(battle.sides.A.discard,before);
 assert.equal(strategyTurnInheritancePlan(battle,'B','chosen').ok,false);
 assert.equal(strategyDuplicateEvolution(W,[W,W]),weaponNextEvolution(W).id);assert.equal(strategyDuplicateEvolution(W,[W]),null);
});
test('fallback system event only reveals, authoritative event supersedes; field-reset and fusion included once',()=>{
 const e={kind:'card',who:'B',cardId:'sys-generator-plus-c'};
 assert.equal(strategyPresentationEvents([e])[0].revealOnly,true);
 const actual={...e,kind:'strategy',tier:1,operation:'amplify'};assert.deepEqual(strategyPresentationEvents([e,actual]),[actual]);
 for(const id of FUSION_SHIP_CARDS.map(c=>c.id)){
  const event={kind:'fusion',cardId:id,who:'A',escortSlot:0};
  assert.equal(strategyPresentationEvents([event]).length,1);assert.equal(strategyPresentationPlan(event).profile.motion,'fusion');
 }
});

import {STRATEGY_OVERHAUL_ART_IDS,strategyOverhaulFacePath,strategyOverhaulBasePath,strategyOverhaulTextlessArtPath,strategyOverhaulText} from '../../src/overhaul/strategyCardArt.js';
import {readFileSync} from 'node:fs';
test('38 new preview fronts have their own art, EN/IT faces and textless base, independent of original cards',()=>{
 assert.equal(STRATEGY_OVERHAUL_ART_IDS.length,39);
 for(const id of STRATEGY_OVERHAUL_ART_IDS){
  for(const p of [strategyOverhaulFacePath(id,'en'),strategyOverhaulFacePath(id,'it'),strategyOverhaulBasePath(id),strategyOverhaulTextlessArtPath(id)]){
   const file=readFileSync(new URL('../../public'+p,import.meta.url));assert.equal(file.toString('ascii',0,4),'RIFF',p);assert.equal(file.toString('ascii',8,12),'WEBP');assert(file.length>10000);
  }for(const lang of ['en','it']){const text=strategyOverhaulText(id,lang);assert(text?.description.length>20);assert.equal(text.category,lang==='en'?'STRATEGY':'STRATEGIA');}
 }
 assert.equal(strategyOverhaulFacePath('strategy-09'),null);assert.equal(strategyEffectProfile('strategy-01-l'),null);
});
