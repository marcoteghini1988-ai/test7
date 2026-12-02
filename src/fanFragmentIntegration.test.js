import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import review from './fleetNext/fanFragmentIntegrationReview.json' with {type:'json'};
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {FAN_FRAGMENT_VARIANTS,FAN_FRAGMENT_KINDS,fanFragmentVisualHit} from './fanFragmentSpec.js';
import {fleetWeaponProjectiles,weaponEffectProfile,weaponResolutionMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {fanFragmentFlightPoint} from './fanFragmentRenderer.js';
import {fanFragmentSoundPlan} from './fanFragmentAudio.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
function run(c,options={},who='A'){
 let b=createMaglioReviewBattle({cardId:c.id,...options});
 if(who==='B'){const a=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+1000);assert.ok(a.ok);b=a.battle;}
 const enemy=b.sides[who==='A'?'B':'A'],target=enemy.escorts.find(e=>e.hp>0),before=structuredClone(b.sides[who]);
 const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:false,targetKind:target?'escort':'part',targetId:target?.id||'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
 assert.ok(r.ok,r.reason);assert.equal(r.invalidPrepared,undefined);
 return {...r,before,shots:fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===who)};
}
for(const c of FAN_FRAGMENT_VARIANTS)for(const who of ['A','B'])for(const slot of [0,1])for(const supportCount of [0,1,2])test(c.key+' '+who+' slot '+slot+' / '+supportCount+' supports: engine contacts and dedicated family',()=>{
 const r=run(c,{slot,supports:supportCount>0,supportCount},who),shots=r.shots;
 assert.equal(shots.length,c.kind==='fan'?supportCount+1:1);
 assert.ok(shots.every(s=>s.machineSlot===slot&&s.fires&&s.actualDamage>0));
 assert.deepEqual(r.battle.sides[who].energyPile,r.before.energyPile);
 for(const s of shots){const p=weaponEffectProfile(c.id,s),from=weaponLaunchOrigin(s),to={x:200,y:who==='A'?230:570};assert.equal(p.kind,FAN_FRAGMENT_KINDS[c.kind]);assert.ok(p.approved);assert.ok(who==='A'?from.y>800:from.y<0);assert.deepEqual(fanFragmentFlightPoint(fanFragmentVisualHit(p,s,from),p.flightMs,to),to);for(const phase of ['fire','impact','block']){const a=fanFragmentSoundPlan(p.sound[phase]);assert.equal(a.family,p.kind);assert.deepEqual(a.cue.haptic,weaponHapticPattern(p.kind,phase,p.tier));}assert.equal(weaponImpactHullFrame(p,s,p.impactMs+1).light,0);}
 if(c.kind==='fan'){assert.equal(new Set(shots.map(s=>s.delayMs)).size,1);assert.equal(new Set(shots.map(s=>weaponLaunchOrigin(s).x)).size,1);assert.equal(shots.filter(s=>s.sweepLead).length,1);assert.ok(shots.some(s=>s.targetKind==='part'));}
 assert.ok(weaponResolutionMs(r.events)>2000);
});
for(const c of FAN_FRAGMENT_VARIANTS.filter(c=>c.kind==='fragment'))for(const fuel of ['none','common','rare','epic','legendary'])test(c.key+' counts own Strategies and '+fuel+' Fire Energy without consuming discard',()=>{
 const r=run(c,{discardedStrategies:2,enemyDiscardedStrategies:15,discardFireEnergy:fuel}),s=r.shots[0];assert.equal(s.discardCharge.attackCards,2);assert.equal(s.discardCharge.multiplier,fuel==='none'?1:2);assert.equal(s.discardCharge.energyMatched,fuel!=='none');assert.ok(r.before.discard.every((id,i)=>r.battle.sides.A.discard[i]===id));assert.deepEqual(r.battle.sides.A.energyPile,r.before.energyPile);assert.equal(r.events.filter(e=>e.independentWeaponShot).length,1);assert.equal(r.shots.length,1);
 const cap=run(c,{discardedStrategies:40,discardFireEnergy:fuel}).shots[0];assert.ok(cap.nominalDamage<= (c.tier===2?204:289));assert.equal(cap.nominalDamage,c.tier===2?204:289);
});
for(const c of FAN_FRAGMENT_VARIANTS)test(c.key+' Defense contact has no damage recoil, disabled weapon has no emitted shot',()=>{
 const r=run(c,{supports:true,withDefense:true}),blocked=r.shots.find(s=>s.defenseBlocked);assert.ok(blocked);assert.equal(blocked.actualDamage,0);const pose=weaponImpactHullFrame(weaponEffectProfile(c.id,blocked),blocked,80);assert.equal(pose.y,0);assert.equal(pose.light,0);
 const disabled=run(c,{supports:true,blocked:true});assert.equal(disabled.shots.filter(s=>s.fires||s.defenseBlocked).length,0);
});
test('Fan curtain finishes before the independent Fragment charge and single vortex',()=>{
 const fan=FAN_FRAGMENT_VARIANTS[0],fragment=FAN_FRAGMENT_VARIANTS.find(c=>c.kind==='fragment'),b=createMaglioReviewBattle({cardId:fragment.id,supports:true});b.sides.A.hand=[fan.id,fragment.id];
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:false,targetKind:'escort',targetId:b.sides.B.escorts[0].id},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);
 const shots=fleetWeaponProjectiles(r.events),f=shots.filter(s=>s.cardId===fan.id),v=shots.find(s=>s.cardId===fragment.id);assert.equal(f.length,3);assert.ok(v);const end=Math.max(...f.map(s=>s.delayMs+weaponEffectProfile(s.cardId).flightMs+weaponEffectProfile(s.cardId).impactMs));assert.ok(v.delayMs-weaponEffectProfile(v.cardId).chargeMs>=end);
});
test('Two contributing Cannons remain one combined impact rather than duplicate vortex shots',()=>{
 const c=FAN_FRAGMENT_VARIANTS.find(c=>c.kind==='fragment'),b=createMaglioReviewBattle({cardId:c.id,supports:true});b.sides.A.hand=[c.id,c.id];const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:false,targetKind:'escort',targetId:b.sides.B.escorts[0].id},b.turnStartedAtMs+1000);assert.ok(r.ok);const impacts=r.events.filter(e=>e.independentWeaponShot);assert.equal(impacts.length,1);assert.equal(impacts[0].weaponChargeContributions.length,2);assert.equal(fleetWeaponProjectiles(r.events).length,1);
});
test('A zero-damage first target cannot suppress the curtain reaching the next real target',()=>{
 const c=FAN_FRAGMENT_VARIANTS[0],shots=fleetWeaponProjectiles([{kind:'weapon-designed-shot',who:'A',cardId:c.id,machineSlot:0,impacts:[{targetKind:'escort',targetId:'immune',actualDamage:0},{targetKind:'part',targetId:'weapons',actualDamage:7}]}]);
 assert.equal(shots.filter(s=>s.sweepLead).length,1);assert.equal(shots.find(s=>s.sweepLead).targetId,'weapons');assert.ok(shots.find(s=>s.sweepLead).fires);
});
test('The curtain also reserves its full duration before an unrelated combined weapon action',()=>{
 const fan=FAN_FRAGMENT_VARIANTS[0],events=[{kind:'weapon-designed-shot',who:'A',cardId:fan.id,machineSlot:0,impacts:[{targetKind:'part',targetId:'weapons',actualDamage:7}]},{kind:'impact',who:'A',independentWeaponShot:true,weaponContributors:['weapon-sequence-1'],targets:[{kind:'part',id:'weapons',damage:3}]}];

 const shots=fleetWeaponProjectiles(events),first=shots[0],next=shots[1],p=weaponEffectProfile(first.cardId);assert.ok(next.delayMs-(weaponEffectProfile(next.cardId).chargeMs||0)>=first.delayMs+p.flightMs+p.impactMs);
});
test('Six approved PNGs and text bases keep exact hashes, English defaults and fitting EN/IT layers',()=>{
 assert.equal(registry.cards.length,135);assert.equal(review.cards.length,6);assert.equal(review.approvalQuote,'ok');
 for(const row of review.cards){const c=FAN_FRAGMENT_VARIANTS.find(c=>c.id===row.id);assert.ok(registry.cards.some(a=>a.id===c.id));for(const a of [row.front,row.textBase]){const b=readFileSync(a.path);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[3072,4608]);}assert.equal(cardDisplayFacePath(c.id),cardTextBasePath(c.id));assert.equal(localizedCardText(card(c.id),'en').category,'ROBOT ATTACK');for(const lang of ['en','it']){const fields=cardTextFields(c.id,lang);assert.equal(fields.length,18);assert.ok(fields.every(f=>f.size>=44));assert.match(cardTextSvgContents(c.id,lang),/<text/);}}
});
test('Both family renderers handle every phase, side, actual contact and reduced motion with finite geometry',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};const ctx=new Proxy({save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return k in o?o[k]:(...args)=>{commands++;args.filter(v=>typeof v==='number').forEach(v=>assert.ok(Number.isFinite(v),String(k)));};},set(o,k,v){o[k]=v;return true;}});
 for(const c of FAN_FRAGMENT_VARIANTS)for(const who of ['A','B'])for(const blocked of [false,true]){const r=run(c,{supports:true,withDefense:blocked,discardedStrategies:2,discardFireEnergy:'rare'},who);for(const s of r.shots){const p=weaponEffectProfile(c.id,s),e=prepareCinematicEntry({shot:s,profile:p,from:weaponLaunchOrigin(s),to:{x:200,y:who==='A'?230:570,radius:25},start:0},createProjectileCamera());assert.ok(e);e.sweepTargets=[e.to,{x:330,y:e.to.y+30}];e.discardOrigin={x:420,y:750};for(const reduced of [false,true])for(const age of [-300,0,p.flightMs*.4,p.flightMs,p.flightMs+90,p.flightMs+p.impactMs+1]){drawCinematicWeapon(ctx,ctx,e,age,{reduced});assert.equal(depth,0);}}}assert.ok(commands>1000);
});
