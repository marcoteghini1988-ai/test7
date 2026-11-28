import test from 'node:test';
import assert from 'node:assert/strict';
import {FIRE_OVERLOAD_VARIANTS,fireOverloadFramePlan,fireOverloadTimeline,fireOverloadDuration,fireOverloadHullPose} from './fireOverloadSpec.js';
import {fireOverloadSequence,fireOverloadCases} from '../scripts/previews/lotto-binario-fuoco-20261128/sequence.mjs';
import {drawOverloadFlight,drawOverloadContact,drawOverloadTransfer,overloadFlightPoint} from './fireOverloadRenderer.js';
import {fireOverloadAudioCues,synthesizeFireOverloadAudio} from './fireOverloadAudio.js';
import {cardWords,textFields} from './weaponBatchCardText.js';
import {card} from './fleetNext/rules.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {prepareHolographicReplica,restoreHolographicReplica} from './fleetNext/nextHolographicWeapons.js';
import {NEXT_BALANCED_ALL} from './fleetNext/nextBalancedWeapons.js';
const other=w=>w==='A'?'B':'A',BINARY='weapon-designed-plasma-sistema-binario';
const cshot=(frame,id)=>frame.events.find(e=>e.cardId===id&&e.kind==='weapon-provisional-shot');
test('Six existing variants retain their real rarities and unapproved fronts; EN/IT fields fit native font metrics',()=>{
 assert.equal(FIRE_OVERLOAD_VARIANTS.length,6);
 for(const c of FIRE_OVERLOAD_VARIANTS){
  assert.equal(card(c.id).rarita,c.rarity);assert.equal(c.frontApproved,false);
  if(c.kind==='coupler'){assert.doesNotMatch(WEAPON_NEAR_FINAL_BY_ID[c.id].effectProposed,/undefined|costa|HP massimi madre/);assert.match(WEAPON_NEAR_FINAL_BY_ID[c.id].effectProposed,/HP massimi nemici/);}
  for(const lang of ['en','it']){assert.equal(cardWords(c,lang).values.length,18);for(const f of textFields(c,lang)){assert.ok(f.size>=44,`${c.id}: ${f.text} ${f.size}`);assert.ok(f.advance*f.size+f.spacing*(f.text.length-1)+f.stroke*2<=f.maxWidth+.01);}}
 }
});
test('A fresh holographic Coupler cannot borrow enemy charge, but keeps charge earned by its own previous hit',()=>{
 const c=FIRE_OVERLOAD_VARIANTS.find(c=>c.kind==='coupler'),b=structuredClone(fireOverloadSequence({cardId:c.id}).frames[0].battle),source=b.sides.A.machines.find(m=>m.sourceCardId===c.id);
 assert.ok(source.enemyRechargeHp>0);
 b.sides.A.nextLastWeapon={machine:structuredClone(source),serial:source.id,balanceFactor:1.7};
 const replica=NEXT_BALANCED_ALL.find(c=>c.effectSpec.weaponProfile.slug==='replicatore-olografico'&&c.rarita==='Epica');
 b.sides.B.machines=[{...structuredClone(replica.effectSpec),id:'replica-test',sourceCardId:replica.id,name:replica.name,slot:0,hp:1,maxHp:1,deployedPly:b.ply,untilPly:b.ply+6},
  {id:'binary-test',slot:1,hp:1,maxHp:1,untilPly:b.ply+6,weaponProfile:{pattern:'binary-overload'}}];
 const ctx={who:'B'},events=[],h={unitEnabled:()=>true,unitSilenced:()=>false,weaponSlotLocked:()=>false,arsenalBonus:()=>1,emit:(b,who,kind,text,data)=>({who,kind,...data})};
 const copy=prepareHolographicReplica(b,ctx,events,h);assert.ok(copy);assert.equal(copy.enemyRechargeHp,undefined);assert.ok(source.enemyRechargeHp>0);
 copy.enemyRechargeHp=5;restoreHolographicReplica(b,ctx);b.ply+=2;
 const retained=prepareHolographicReplica(b,ctx,events,h);assert.equal(retained.enemyRechargeHp,5);
});
test('Coupler charges from actual enemy loss once, never takes own HP, and heals within damage and missing HP',()=>{
 for(const c of FIRE_OVERLOAD_VARIANTS.filter(c=>c.kind==='coupler'))for(const who of ['A','B'])for(const slot of [0,1])for(const supportCount of [0,2]){
  const s=fireOverloadSequence({cardId:c.id,who,slot,supportCount}),enemy=other(who);let charged=0;
  for(const f of s.frames){
   const hit=cshot(f,c.id);assert.equal(hit.impacts.length,1);
   assert.equal(f.events.some(e=>e.cardId===c.id&&e.kind==='weapon-self-cost'),false);
   const recharge=f.events.filter(e=>e.cardId===c.id&&e.kind==='weapon-enemy-recharge');charged+=recharge.length;
   for(const e of recharge){const donor=e.sourceTargetKind==='escort'?f.initial.sides[enemy].escorts.find(unit=>unit.id===e.sourceTargetId):f.initial.sides[enemy].ships[0];assert.ok(e.actualAbsorbed>0&&e.actualAbsorbed<=hit.actualDamage);assert.equal(e.sourceWho,enemy);assert.equal(e.sourceTargetId,hit.impacts[0].targetId);assert.equal(e.actualAbsorbed,Math.min(hit.actualDamage,Math.max(1,Math.round(donor.maxHp*.03))));}
   const heal=f.events.find(e=>e.kind==='weapon-heal'&&e.cardId===c.id)?.actualHealing||0;
   assert.ok(heal<=hit.actualDamage&&heal<=Math.max(1,Math.round(f.initial.sides[who].ships[0].maxHp*.02)));
   const ownCost=f.events.filter(e=>e.kind==='weapon-self-cost'&&e.who===who).flatMap(e=>e.loss).filter(e=>e.id===f.initial.sides[who].ships[0].id).reduce((n,e)=>n+e.damage,0);
   assert.equal(f.battle.sides[who].ships[0].hp,f.initial.sides[who].ships[0].hp-ownCost+heal);
   const allEnemyDamage=f.events.filter(e=>e.who===who&&['weapon-designed-shot','weapon-provisional-shot'].includes(e.kind)).flatMap(e=>e.impacts).filter(h=>h.targetKind==='part').reduce((n,h)=>n+h.actualDamage,0);
   assert.equal(f.initial.sides[enemy].ships[0].hp-f.battle.sides[enemy].ships[0].hp,allEnemyDamage,'Absorption must not remove a second packet of HP');
   assert.equal(f.battle.sides[who].machines.find(m=>m.sourceCardId===c.id).slot,slot);
  }
  assert.equal(charged,1);assert.equal(s.expiration.discarded,true);
 }
});
test('Blocked or disabled Coupler cannot charge or heal; a first successful second hit can charge',()=>{
 for(const c of FIRE_OVERLOAD_VARIANTS.filter(c=>c.kind==='coupler'))for(const mode of ['defense','disabled']){
  const s=fireOverloadSequence({cardId:c.id,mode});
  assert.equal(s.frames.flatMap(f=>f.events).filter(e=>e.cardId===c.id&&['weapon-enemy-recharge','weapon-heal'].includes(e.kind)).length,0);
  assert.ok(s.frames.every(f=>!(f.battle.sides.A.machines.find(m=>m.sourceCardId===c.id)?.enemyRechargeHp>0)));
 }
 const c=FIRE_OVERLOAD_VARIANTS.find(c=>c.kind==='coupler'),s=fireOverloadSequence({cardId:c.id,mode:'defense'}),b=structuredClone(s.frames[1].initial);
 b.sides.B.protections=[];b.sides.B.defenses=[];b.sides.A.hand=[];
 const legacy=b.sides.A.machines.find(m=>m.sourceCardId===c.id);delete legacy.weaponProfile.enemyRechargePercent;legacy.weaponProfile.motherCostPercent=3;
 const r=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);
 assert.equal(r.events.filter(e=>e.cardId===c.id&&e.kind==='weapon-enemy-recharge').length,1);
 assert.ok(Number.isFinite(r.events.find(e=>e.kind==='weapon-enemy-recharge').actualAbsorbed));
});
test('Binary final bonus requires a charged operational Coupler; self-costs and five-turn rhythm stay intact',()=>{
 for(const mode of ['normal','defense']){
  const c=FIRE_OVERLOAD_VARIANTS.find(c=>c.kind==='coupler'),s=fireOverloadSequence({cardId:c.id,mode}),f=s.frames[1],hit=cshot(f,BINARY),max=f.initial.sides.B.ships[0].maxHp;
  assert.equal(hit.impacts[0].nominalDamage,Math.round(max*.2)+(mode==='normal'?30:0));
 }
 const s=fireOverloadSequence({cardId:BINARY,supportCount:2});
 assert.deepEqual(s.frames.map(f=>cshot(f,BINARY).hitCount),[1,0,1,0,3]);
 assert.deepEqual(s.frames.flatMap(f=>f.events).filter(e=>e.kind==='weapon-self-cost').map(e=>e.stage),[2,4]);
 assert.equal(s.frames[3].events.find(e=>e.kind==='weapon-self-cost').loss.length,3);
 assert.equal(s.expiration.discarded,true);
});
test('An expired, disabled or destroyed charged Coupler cannot boost the Binary finale',()=>{
 const c=FIRE_OVERLOAD_VARIANTS.find(c=>c.kind==='coupler'),s=fireOverloadSequence({cardId:c.id});
 for(const change of [{hp:0,destroyed:true},{disabledUntilPly:99},{untilPly:s.frames[1].initial.ply}]){
  const b=structuredClone(s.frames[1].initial),m=b.sides.A.machines.find(m=>m.sourceCardId===c.id);assert.ok(m.enemyRechargeHp>0);Object.assign(m,change);b.sides.A.hand=[];
  const r=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);
  assert.equal(r.events.find(e=>e.cardId===BINARY&&e.kind==='weapon-provisional-shot').impacts[0].nominalDamage,Math.round(b.sides.B.ships[0].maxHp*.2));
 }
});
test('Howitzer has one real hit, preserves target-dependent candidate values, no Energy cost and no Burn',()=>{
 for(const c of FIRE_OVERLOAD_VARIANTS.filter(c=>c.kind==='howitzer'))for(const supportCount of [0,2]){
  const s=fireOverloadSequence({cardId:c.id,supportCount}),f=s.frames[0],e=f.events.find(e=>e.cardId===c.id&&e.kind==='weapon-designed-shot');
  assert.equal(e.impacts.length,1);assert.equal(e.energyConsumed,0);assert.equal(f.events.some(e=>e.kind==='weapon-burn'),false);
  const p=WEAPON_NEAR_FINAL_BY_ID[c.id].effectSpec.weaponProfile;assert.equal(c.supportDamage,p.supportDamage);assert.equal(c.motherDamage,p.motherDamage);
  assert.equal(e.impacts[0].targetKind,supportCount?'escort':'part');assert.deepEqual(f.initial.sides.A.energyPile,f.battle.sides.A.energyPile);
 }
});
test('Actual event plans serialize distinct actions, preserve final fan, and produce only real return and audio cues',()=>{
 for(const s of fireOverloadCases()){
  const cues=fireOverloadAudioCues(s);let previousEnd=0;
  for(const row of fireOverloadTimeline(s)){
   assert.equal(row.start,previousEnd);previousEnd=row.end;const {plan,frame}=row;
   assert.equal(plan.hits.length,frame.disabledBefore?0:frame.events.filter(e=>e.who===s.who&&['weapon-designed-shot','weapon-provisional-shot'].includes(e.kind)).reduce((n,e)=>n+e.impacts.length,0));
   for(const h of plan.hits){assert.ok(s.who==='A'?h.originY>800:h.originY<0);assert.ok(h.originX>0&&h.originX<450);assert.deepEqual(fireOverloadHullPose(h,1100),{dx:0,dy:0,roll:0,light:0});if(h.blocked)assert.equal(fireOverloadHullPose(h,50).dy,0);}
   for(const e of plan.returns)assert.ok((e.actualAbsorbed||e.actualHealing)>0);
  }
  assert.equal(previousEnd,fireOverloadDuration(s));
  assert.equal(cues.filter(c=>c.phase==='fire').length,fireOverloadTimeline(s).reduce((n,r)=>n+r.plan.hits.length,0));
  assert.ok(cues.every(c=>c.at>=0&&c.at<previousEnd/1000&&c.voices.length&&c.haptic.length));
 }
});
test('All six Canvas effects use finite geometry and balanced state; audio is finite stereo without clipping',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};
 const ctx=new Proxy({globalAlpha:1,save(){depth++;},restore(){depth--;assert.ok(depth>=0);},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return k in o?o[k]:(...args)=>{commands++;for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(k));};},set(o,k,v){o[k]=v;return true;}});
 for(const c of FIRE_OVERLOAD_VARIANTS){const s=fireOverloadSequence({cardId:c.id});for(const row of fireOverloadTimeline(s))for(const h of row.plan.hits){for(const age of [0,h.flightMs*.3,h.flightMs*.7,h.flightMs,h.flightMs+180]){drawOverloadFlight(ctx,h,age,{x:225,y:230});drawOverloadContact(ctx,h,age-h.flightMs,{x:225,y:230});}assert.deepEqual(overloadFlightPoint(h,h.flightMs,{x:225,y:230}),{x:225,y:230});assert.equal(depth,0);}
  drawOverloadTransfer(ctx,{x:225,y:230},{x:85,y:650},350,650);assert.equal(depth,0);
 }
 assert.ok(commands>2000);
 const s=fireOverloadSequence({cardId:'weapon-designed-plasma-obice-crogiolo-rarity-l'}),pcm=synthesizeFireOverloadAudio(fireOverloadAudioCues(s),fireOverloadDuration(s)/1000,{sampleRate:8000});
 assert.equal(pcm.channels.length,2);assert.ok(pcm.channels[0].length>8000);for(const channel of pcm.channels)for(const v of channel)assert.ok(Number.isFinite(v)&&Math.abs(v)<=1);
});
