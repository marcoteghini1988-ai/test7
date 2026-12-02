import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {WATER_REVIEW_CHARACTER_ID} from '../scripts/waterWeaponReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {WATER_TRACKING_VARIANTS,WATER_WEAPON_KINDS,waterWeaponVisualHit} from './waterWeaponSpec.js';
import {weaponEffectProfile,fleetWeaponProjectiles,weaponResolutionMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {waterWeaponFlightPoint} from './waterWeaponRenderer.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {waterWeaponSoundPlan,synthesizeWaterAudio} from './waterWeaponAudio.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
import review from './fleetNext/waterTrackingIntegrationReview.json' with {type:'json'};
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
function act(b,who,cards=[]){const enemy=b.sides[who==='A'?'B':'A'],target=enemy.escorts.find(e=>e.hp>0);const r=resolvePreparedFleetTurn(b,who,{cards,pass:true,targetKind:target?'escort':'part',targetId:target?.id||'weapons',partId:'weapons'},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);return r;}
function run(c,options={},who='A'){
 let b=createMaglioReviewBattle({cardId:c.id,supports:true,...options});if(who==='B')b=act(b,'A').battle;
 const before=structuredClone(b.sides[who]),r=act(b,who,[0]),shots=fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===who);
 return {...r,before,shots,event:r.events.find(e=>e.cardId===c.id&&Array.isArray(e.impacts))};
}
for(const c of WATER_TRACKING_VARIANTS)for(const who of ['A','B'])for(const slot of [0,1])for(const supportCount of [0,1,2])test(`${c.key} ${who}, slot ${slot}, ${supportCount} supports: real target, liquid profile and restored hull`,()=>{
 const r=run(c,{slot,supports:supportCount>0,supportCount},who);assert.equal(r.shots.length,1);
 const s=r.shots[0],p=weaponEffectProfile(c.id,s);assert.ok(s.fires&&s.projectileEmitted&&s.actualDamage>0);assert.equal(s.machineSlot,slot);assert.equal(p.kind,WATER_WEAPON_KINDS[c.kind]);assert.ok(p.approved&&!p.visualReviewPending);assert.equal(p.authorEffectApproval,'approved');assert.equal(p.elementNature,'liquid-water');assert.equal(s.appliedPower,c.baseDamage);
 const from=weaponLaunchOrigin(s),h=waterWeaponVisualHit(p,s,from),to={x:225,y:who==='A'?240:560};assert.ok(who==='A'?from.y>800:from.y<0);assert.deepEqual(waterWeaponFlightPoint(h,0,to),{x:from.x,y:from.y});assert.deepEqual(waterWeaponFlightPoint(h,p.flightMs,to),to);
 assert.ok(Object.values(weaponImpactHullFrame(p,s,p.impactMs+1)).every(n=>n===0));assert.ok(weaponImpactHullFrame(p,s,80).thrust>0);assert.equal(weaponImpactHullFrame(p,s,80,{reduced:true}).thrust,0);assert.deepEqual(r.before.energyPile,r.battle.sides[who].energyPile);assert.ok(weaponResolutionMs(r.events)>2800);
});
for(const c of WATER_TRACKING_VARIANTS.filter(c=>c.kind!=='tracking'))for(const who of ['A','B'])for(const energyCards of [0,1,2])for(const waterEnergyRarity of ['common','rare'])test(`${c.key} ${who}: ${energyCards} physical ${waterEnergyRarity} Energy cards, printed power and no spending`,()=>{
 const r=run(c,{energyCards,waterEnergyRarity},who),count=c.kind==='fan'?1+energyCards:1;
 assert.equal(r.shots.length,count);assert.equal(r.event.energyCardsSeen,energyCards);assert.equal(r.event.energyChargesSeen,energyCards*(waterEnergyRarity==='rare'?2:1));assert.ok(r.shots.every(s=>s.appliedPower===c.damageTiers[energyCards]));assert.equal(r.event.energyConsumed,0);assert.equal(r.event.energyContributions.length,energyCards);assert.deepEqual(r.before.energyPile,r.battle.sides[who].energyPile);
 assert.ok(r.event.energyContributions.every(e=>!e.consumed&&!e.discarded&&e.beforeCharges===e.afterCharges));
 if(c.kind==='fan'){assert.equal(new Set(r.shots.map(s=>s.targetId)).size,count);assert.equal(new Set(r.shots.map(s=>s.delayMs)).size,1);assert.equal(new Set(r.shots.map(s=>JSON.stringify(weaponLaunchOrigin(s)))).size,1);assert.equal(r.shots.filter(s=>s.sweepLead).length,1);}
});
for(const c of WATER_TRACKING_VARIANTS.filter(c=>c.kind==='tracking'))for(const who of ['A','B'])for(const waterCharacter of ['none','active','expired'])for(const supportCount of [0,1,2])test(`${c.key} ${who}: ${waterCharacter} Character and ${supportCount} supports gate the second real jet`,()=>{
 const r=run(c,{waterCharacter,supports:supportCount>0,supportCount},who),extra=waterCharacter==='active'&&supportCount>0;
 assert.equal(r.shots.length,extra?2:1);assert.equal(r.event.characterBonusActive,waterCharacter==='active');assert.equal(r.event.characterCardId,waterCharacter==='active'?WATER_REVIEW_CHARACTER_ID:null);assert.equal(r.shots[0].appliedPower,c.baseDamage);assert.equal(r.shots[0].characterBonus,false);
 if(extra){assert.equal(r.shots[1].appliedPower,c.extraDamage);assert.equal(r.shots[1].characterBonus,true);assert.notEqual(r.shots[1].targetId,r.shots[0].targetId);assert.equal(r.shots[1].delayMs-r.shots[0].delayMs,490);if(supportCount===1)assert.equal(r.shots[1].targetKind,'part');}
});
for(const c of WATER_TRACKING_VARIANTS)for(const who of ['A','B'])test(`${c.key} ${who}: a blocking Defense still receives water, suppression emits no jet`,()=>{
 const r=run(c,{withDefense:true,energyCards:2,waterCharacter:'active'},who),s=r.shots.find(s=>s.defenseBlocked);assert.ok(s?.fires&&s.projectileEmitted);assert.equal(s.actualDamage,0);assert.ok(Object.values(weaponImpactHullFrame(weaponEffectProfile(c.id,s),s,70)).every(n=>n===0));
 const off=run(c,{blocked:true,energyCards:2,waterCharacter:'active'},who);assert.equal(off.shots.filter(s=>s.fires).length,0);assert.ok(off.shots.every(s=>!s.projectileEmitted));assert.deepEqual(off.before.energyPile,off.battle.sides[who].energyPile);
});
test('Approved front/base PNGs are exact originals, with EN/IT layers and the real catalog Character',()=>{
 assert.equal(registry.cards.length,135);assert.equal(review.cards.length,6);assert.ok(review.frontsApproved&&review.mainIntegrationAuthorized);assert.equal(review.effectUserApproved,true);assert.deepEqual([...review.effectApproval.scope].sort(),WATER_TRACKING_VARIANTS.map(c=>c.id).sort());assert.equal(card(WATER_REVIEW_CHARACTER_ID).kind,'character');
 for(const c of review.cards){for(const a of [c.front,c.textBase]){const bytes=readFileSync(a.path);assert.equal(bytes.length,a.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[3072,4608]);}assert.equal(cardDisplayFacePath(c.id),cardTextBasePath(c.id));for(const lang of ['en','it']){assert.equal(cardTextFields(c.id,lang).length,18);assert.ok(cardTextFields(c.id,lang).every(f=>f.size>=44));assert.match(cardTextSvgContents(c.id,lang),/<text/);}assert.equal(localizedCardText(card(c.id),'en').category,'ROBOT ATTACK');}
});
test('All new Water paths and contacts stay finite and balanced for either side, shields, zero damage and reduced motion',()=>{
 let depth=0,commands=0;const g={addColorStop(){}};const ctx=new Proxy({save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return g;},createRadialGradient(){return g;}},{get:(o,k)=>k in o?o[k]:(...a)=>{commands++;for(const x of a)if(typeof x==='number')assert.ok(Number.isFinite(x),String(k));},set:(o,k,v)=>(o[k]=v,true)});
 for(const c of WATER_TRACKING_VARIANTS)for(const who of ['A','B'])for(const blocked of [false,true])for(const reduced of [false,true]){const r=run(c,{energyCards:2,waterCharacter:'active',withDefense:blocked},who);for(const original of r.shots)for(const zero of [false,true]){const s={...original,actualDamage:zero?0:original.actualDamage},p=weaponEffectProfile(c.id,s),entry=prepareCinematicEntry({shot:s,profile:p,from:weaponLaunchOrigin(s),to:{x:220,y:who==='A'?240:560,radius:25},start:0},createProjectileCamera());assert.ok(entry);for(const age of [-p.chargeMs,0,p.flightMs*.4,p.flightMs,p.flightMs+90,p.flightMs+p.impactMs+1]){drawCinematicWeapon(ctx,ctx,entry,age,{reduced});assert.equal(depth,0);}}}assert.ok(commands>3000);
});
test('Six new Water sound profiles are non-silent, distinct and share their actual haptic phase plans',()=>{
 const signatures=[];for(const c of WATER_TRACKING_VARIANTS){const p=weaponEffectProfile(c.id);for(const phase of ['charge','fire','impact','block','contact']){const plan=waterWeaponSoundPlan(p.sound[phase]);assert.equal(plan.family,p.kind);assert.deepEqual(weaponHapticPattern(p.kind,phase,p.tier),plan.cue.haptic);}const pcm=synthesizeWaterAudio(waterWeaponSoundPlan(p.sound.impact),{sampleRate:16000});let peak=0,power=0;for(const x of pcm.channels[0]){assert.ok(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));power+=x*x;}assert.ok(peak>0&&peak<1&&power>0);signatures.push([pcm.channels[0].length,power]);}assert.equal(new Set(signatures.map(JSON.stringify)).size,6);
});
