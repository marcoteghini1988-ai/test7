import test from 'node:test';import assert from 'node:assert/strict';
import {REMAINING_OPEN,REMAINING_COVERED,REMAINING_COUNTERS,counterRarityRank} from '../../src/overhaul/counterRemainderCatalog.js';
import * as R from '../../src/overhaul/counterRemainderRules.js';
import {REMAINDER_COUNTER_VFX} from '../../src/overhaul/counterRemainderVfx.js';
import {remainderCounterSoundPlan,requestRemainderCounterHaptic} from '../../src/overhaul/counterRemainderAudio.js';
import {synthesizeMachineCue} from '../../src/overhaul/machineAudio.js';
import {createFleetNextBattle,resolvePreparedFleetTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
const mk=(w='A',ids=[])=>{const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,seed:1717,nowMs:0});b.ply=1;b.sides[w].defenses=ids.map((id,i)=>R.stageRemainderEntry(id,'fixture-'+i,w,0));return b;};
const yes=()=>true,no=()=>false;
test('All 33 remaining mechanisms are staged, 110 variants uniquely identified, no release flags',()=>{
 assert.equal(REMAINING_OPEN.length,49);assert.equal(REMAINING_COVERED.length,61);assert.equal(REMAINING_COUNTERS.length,110);assert.equal(new Set(REMAINING_COUNTERS.map(c=>c.id)).size,110);
 assert.equal(new Set(REMAINING_OPEN.map(c=>c.counterFamily)).size,7);assert.equal(new Set(REMAINING_COVERED.map(c=>c.counterFamily)).size,26);assert.ok(REMAINING_COUNTERS.every(c=>!c.playable&&c.previewOnly&&c.description&&c.descriptionIt));
 assert.equal(Object.keys(REMAINDER_COUNTER_VFX).length,33);
});
test('D02 all element grades and durations; strongest duplicate only, no other element mitigation',()=>{
 for(let c of REMAINING_OPEN.filter(d=>d.counterFamily==='D02')){
  const b=mk('A',[c.id]);const s=c.effectSpec,raw=100;assert.equal(R.elementalProtectionPlan(b,'A',s.elementId,raw).damage,100-s.reduction);
  assert.equal(R.elementalProtectionPlan(b,'A','unknown',raw).damage,100);b.ply=s.turns*2;assert.equal(R.elementalProtectionPlan(b,'A',s.elementId,raw).damage,100);
 }
 const b=mk('A',['counter-d02-plasma-c','counter-d02-plasma-l']);assert.equal(R.elementalProtectionPlan(b,'A','plasma',100).damage,0);
});
test('Pure impact plans ingest a real Generator damage event on both sides; hidden trap seal respected',()=>{
 for(const w of ['A','B']){
  const b=mk(w==='A'?'B':'A'),actor=b.sides[w];b.turn=w;const el=actor.ships[0].element;actor.hand=['energy-'+el,'energy-'+el];b.ply=0;
  const res=resolvePreparedFleetTurn(b,w,{cards:[0,1],pass:false,activateElemental:true,targetKind:'part',targetId:'weapons',partId:'weapons'},1000);assert.ok(res.ok,res.reason);
  const impact=res.events.find(e=>e.kind==='impact'),h=impact.targets[0],defender=w==='A'?'B':'A';assert.ok(h.damage>0);
  const stage=mk(defender,['counter-t02-l']),opts={actor:w,damage:h.damage,kind:h.kind,unitId:h.id};
  assert.equal(R.coveredContactPlan(stage,opts,no).damage,h.damage);assert.equal(R.coveredContactPlan(stage,opts).damage,h.damage);
  const q=R.coveredContactPlan(stage,opts,yes);assert.equal(q.damage,0);assert.equal(q.consumed.owner,defender);assert.equal(q.consumed.event.amount,h.damage);
  stage.sides[defender].defenses=[];assert.equal(R.coveredContactPlan(stage,opts,yes).damage,h.damage);
 }
});
test('D01 strongest actual contact, deterministic tie, capped heal, blocked ignored',()=>{
 const e=R.stageRemainderEntry('counter-d01-l','x','A',0),contacts=[{id:'a',damage:120},{id:'b',damage:1000,blocked:true},{id:'c',damage:120},{id:'d',damage:15}];
 const p=R.peakAbsorptionPlan(e,contacts,[{id:'a',hp:35,maxHp:100},{id:'b',hp:0,maxHp:100},{id:'c',hp:90,maxHp:190}]);assert.equal(p.contactId,'a');assert.equal(p.damage,0);assert.equal(p.healTargetId,'a');assert.equal(p.healing,65);assert.equal(p.transactionalOnly,true);
});
test('D16/D20/D21/D24/D25 target opponent only and expiry',()=>{
 const checks=[['D16',R.energyLocked],['D20',R.characterSuppressed],['D21',R.fusionLocked],['D24',R.discardAbilityLocked],['D25',R.comboSuppressed]];
 for(const [f,fn] of checks){let def=REMAINING_OPEN.find(d=>d.counterFamily===f),b=mk('A',[def.id]);assert.equal(fn(b,'A'),false);assert.equal(fn(b,'B'),true);b.ply=4;assert.equal(fn(b,'B'),false);}
});
test('T03 after generator commitment; T12 only explicit bypass weapon, T14 exact delay, T24 exactly completed plays',()=>{
 const heavy=mk('A',['counter-t03-l']);assert.equal(R.coveredGeneratorPlan(heavy,'B',{tier:'quick'},yes),null);assert.ok(R.coveredGeneratorPlan(heavy,'B',{tier:'heavy'},yes));
 const bypass=mk('A',['counter-t12-e']);const h={actor:'B',damage:70,sourceCategory:'weapon',kind:'part',bypass:true};assert.equal(R.coveredContactPlan(bypass,h,yes).damage,0);assert.equal(R.coveredContactPlan(bypass,{...h,bypass:false},yes).damage,70);
 for(const [r,n] of [['c',1],['r',2],['e',3],['l',0]]){const b=mk('A',['counter-t14-'+r]),p=R.coveredRobotPlan(b,{actor:'B',newlyPlayed:true,slot:1,cardId:'ra'},yes);assert.equal(p.remove,r==='l');assert.equal(p.blockedUntilPly,n?b.ply+2*n:null);}
 const b=mk('A',['counter-t24-e']);assert.equal(R.coveredTacticalPlan(b,'B',2,yes),null);assert.equal(R.coveredTacticalPlan(b,'B',3,yes).nextOwnPly,2);
});
test('T21 anti-activation separate covered/open category; rarity upper limit, no setting event',()=>{
 for(const grade of ['c','r','e','l'])for(const cat of ['character','defense','trap','strategy','terrain','weapon']){
  const b=mk('A',['counter-t21-'+cat+'-'+grade]),kind=cat==='weapon'?'attack':cat,def={id:cat==='weapon'?'weapon-test':'test-'+cat,kind,rarita:'Comune',...(cat==='trap'?{counterMode:'covered'}:cat==='defense'?{counterMode:'open'}:{})};
  assert.ok(R.coveredActivationPlan(b,{actor:'B',def,legacyRole:cat},yes));assert.equal(R.coveredActivationPlan(b,{actor:'B',def,legacyRole:cat,isRealActivation:false},yes),null);
  def.rarita='Leggendaria';assert.equal(!!R.coveredActivationPlan(b,{actor:'B',def,legacyRole:cat},yes),grade==='l');
 }
});
test('T20 support revival does not repeat death passive and never revives a clone',()=>{
 const b=mk('A',['counter-t20-l']),u={id:'support',hp:0,maxHp:160,destroyed:true,slot:1,supportDeathResolved:false};
 const p=R.coveredRevivalPlan(b,{owner:'A',support:u,attacker:'B'},yes);assert.equal(p.hp,16);assert.equal(p.patch.supportDeathResolved,true);assert.equal(p.patch.linked,true);
 assert.equal(R.coveredRevivalPlan(b,{owner:'A',support:{...u,counterClone:true},attacker:'B'},yes),null);assert.equal(R.coveredRevivalPlan(b,{owner:'A',support:{...u,...p.patch},attacker:'B'},yes),null);
});
test('D21 borrows only genuine compatible fusion and T22 only registry-equivalent terrain',()=>{
 const b=mk('A',['counter-d21-l']);b.sides.B.discard=['f1','f2','s'];const p=R.fusionBorrowPlan(b,'A',b.sides.A.defenses[0],id=>({effectSpec:{type:id[0]==='f'?'shipFusion':'draw'},id}),(_b,_w,d)=>d.id==='f1');assert.equal(p.id,'f1');assert.equal(p.battleOnly,true);assert.equal(p.entryPatch.fusionBorrowed,true);
 const bm=mk('A',['counter-t22-l']),old={id:'old',rarita:'Rara',effectSpec:{elementId:'plasma',attackPercent:12,defensePercent:0,mode:'attack'}},next={...old,id:'new',effectSpec:{...old.effectSpec,elementId:bm.sides.A.ships[0].element}};
 assert.equal(R.terrainMutationPlan(bm,'B',old,[next],yes)?.id,'new');assert.equal(R.terrainMutationPlan(bm,'B',old,[],yes),null);
});
test('33 procedural sound profiles distinct, finite; haptic setting and activation gate',()=>{
 const signatures=new Set();for(const family of Object.keys(REMAINDER_COUNTER_VFX)){const type='counter-remainder-'+family+'-reveal',p=remainderCounterSoundPlan(type),pcm=synthesizeMachineCue(p,12000);let sum=0;for(const x of pcm.channels[0]){assert.ok(Number.isFinite(x));sum+=x*x;}assert.ok(sum>.0001);signatures.add(sum.toFixed(6));const h=requestRemainderCounterHaptic(type,{nav:{vibrate:()=>true,userActivation:{hasBeenActive:false}},doc:{visibilityState:'visible'},storage:{getItem:()=>null}});assert.equal(h.status,'needs-activation');assert.equal(h.physicalVerified,false);}
 assert.equal(signatures.size,33);
});
test('Complex intents require actual callbacks and preserve original card identity',()=>{
 const b=mk('A',['counter-t01-l']),p=R.swapRobotIntent(b,'B',{id:'enemy',slot:0,power:35,hp:1},[{id:'mine',slot:1,hp:1,power:30}],x=>x.power,yes);assert.deepEqual(p.swap.map(x=>x.unitId),['enemy','mine']);assert.equal(p.restoreAtPly,3);assert.equal(R.swapRobotIntent(b,'B',{id:'enemy',slot:0,power:25,hp:1},[{id:'mine',slot:1,hp:1,power:30}],x=>x.power,yes),null);
 const copy=mk('A',['counter-t26-e']),played={def:{id:'weapon-example',rarita:'Epica',kind:'attack'},legacyRole:'weapon'};
 assert.equal(R.counterCloneIntent(copy,'B',played,{isRecursive:true,isEligibleCopy:()=>({legal:true})},yes),null);
 assert.equal(R.counterCloneIntent(copy,'B',played,{isEligibleCopy:()=>({legal:false})},yes),null);
 const q=R.counterCloneIntent(copy,'B',played,{isEligibleCopy:()=>({legal:true,slot:1})},yes);assert.equal(q.damageBoost,30);assert.equal(q.originalStays,true);
 const response=mk('A',['counter-t23-l']);assert.equal(R.motherResponseIntent(response,'B',{tier:'heavy'},()=>({ready:true,tier:'heavy',physicalCardsCost:4}),yes),null);
 assert.ok(R.motherResponseIntent(response,'B',{tier:'heavy'},()=>({ready:true,tier:'quick',physicalCardsCost:2,physicalCards:2}),yes).normalEnergySpend);
});
test('18 existing Counter families route exactly to approved VFX/audio, all haptic with privacy gate',async()=>{
 const {COUNTER_FAMILIES}=await import('../../src/counterBattleVisuals.js');const {counterVisualRoute,unifiedCounterSoundType,requestUnifiedCounterHaptic}=await import('../../src/overhaul/counterUnifiedPresentation.js');
 assert.equal(Object.keys(COUNTER_FAMILIES).length,18);
 for(const f of Object.keys(COUNTER_FAMILIES)){assert.ok(counterVisualRoute(f).startsWith('official-'));const e={family:f,phase:'prevent'};assert.ok(unifiedCounterSoundType(e).startsWith('counter-vfx-'));assert.equal(requestUnifiedCounterHaptic({...e,privateTo:'A'}).status,'none');assert.equal(requestUnifiedCounterHaptic(e,{nav:{vibrate:()=>true},doc:{visibilityState:'visible'},storage:{getItem:()=>null}}).status,'requested');}
 assert.equal(unifiedCounterSoundType({family:'T02',phase:'reveal'}),null);assert.ok(unifiedCounterSoundType({family:'T02',phase:'reveal'},{allowStaged:true}).startsWith('counter-remainder-'));
});
