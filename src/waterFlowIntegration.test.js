import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {WATER_FLOW_VARIANTS,WATER_WEAPON_KINDS,waterWeaponVisualHit} from './waterWeaponSpec.js';
import {waterWeaponFlightPoint} from './waterWeaponRenderer.js';
import {waterWeaponSoundPlan,synthesizeWaterAudio} from './waterWeaponAudio.js';
import {weaponEffectProfile,fleetWeaponProjectiles,weaponResolutionMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
import review from './fleetNext/waterFlowIntegrationReview.json' with {type:'json'};
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
function act(b,who,cards=[]){const enemy=b.sides[who==='A'?'B':'A'],target=enemy.escorts.find(e=>e.hp>0);const r=resolvePreparedFleetTurn(b,who,{cards,pass:true,targetKind:target?'escort':'part',targetId:target?.id||'weapons',partId:'weapons'},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);return r;}
function run(c,options={},who='A'){
 let b=createMaglioReviewBattle({cardId:c.id,supports:true,...options});
 if(who==='B')b=act(b,'A').battle;
 const before=structuredClone(b.sides[who]),r=act(b,who,options.ownStage===2?[]:[0]);return {...r,before,shots:fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===who)};
}
for(const c of WATER_FLOW_VARIANTS)for(const who of ['A','B'])for(const slot of [0,1])for(const supportCount of [0,1,2])test(`${c.key} ${who}, slot ${slot}, ${supportCount} supports: real Water emission and restoration`,()=>{
 const r=run(c,{slot,supports:supportCount>0,supportCount},who);assert.equal(r.shots.length,c.shotCount);
 for(const s of r.shots){assert.ok(s.fires&&s.projectileEmitted&&s.actualDamage>0);assert.equal(s.machineSlot,slot);const p=weaponEffectProfile(c.id,s);assert.equal(p.kind,WATER_WEAPON_KINDS[c.kind]);assert.ok(p.approved&&!p.visualReviewPending);assert.equal(p.authorEffectApproval,'approved');assert.equal(p.elementNature,'liquid-water');const from=weaponLaunchOrigin(s),h=waterWeaponVisualHit(p,s,from),to={x:225,y:who==='A'?240:560};assert.ok(who==='A'?from.y>800:from.y<0);assert.deepEqual(waterWeaponFlightPoint(h,0,to),{x:from.x,y:from.y});assert.deepEqual(waterWeaponFlightPoint(h,p.flightMs,to),to);assert.ok(Object.values(weaponImpactHullFrame(p,s,p.impactMs+1)).every(n=>n===0));}
 assert.deepEqual(r.before.energyPile,r.battle.sides[who].energyPile);assert.ok(weaponResolutionMs(r.events)>3000);
});
for(const c of WATER_FLOW_VARIANTS.filter(c=>c.kind==='dualfeed'))for(const who of ['A','B'])for(const slot of [0,1])test(`${c.key} ${who} slot ${slot}: exactly one shot per own turn, gone on turn three`,()=>{
 let b=createMaglioReviewBattle({cardId:c.id,supports:true,slot});let ownHits=0;
 for(let turn=1;turn<=3;turn++)for(const current of ['A','B']){const r=act(b,current,turn===1?[0]:[]),shots=fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===current);assert.equal(shots.length,turn<=2?1:0);if(current===who)ownHits+=shots.length;if(shots.length){assert.equal(shots[0].appliedPower,c.baseDamage);assert.equal(!!shots[0].repeatTurn,turn===2);}b=r.battle;}
 assert.equal(ownHits,2);
});
const fan=WATER_FLOW_VARIANTS.find(c=>c.kind==='fan');
for(const who of ['A','B'])for(const energyCards of [0,1,2])for(const waterEnergyRarity of ['common','rare'])test(`Fan ${who}: ${energyCards} physical ${waterEnergyRarity} cards, no charge spending`,()=>{
 const r=run(fan,{energyCards,waterEnergyRarity},who),event=r.events.find(e=>e.kind==='weapon-designed-shot'&&e.cardId===fan.id);assert.equal(r.shots.length,1+energyCards);assert.equal(event.energyCardsSeen,energyCards);assert.equal(event.energyChargesSeen,energyCards*(waterEnergyRarity==='rare'?2:1));assert.equal(event.energyConsumed,0);assert.equal(event.energyContributions.length,energyCards);assert.ok(event.energyContributions.every(c=>!c.consumed&&!c.discarded&&c.beforeCharges===c.afterCharges));assert.deepEqual(r.battle.sides[who].energyPile,r.before.energyPile);
 assert.ok(r.shots.every(s=>s.nominalDamage===[24,18,16][energyCards]));assert.equal(r.shots.filter(s=>s.targetKind==='part').length,energyCards===2?1:0);assert.equal(new Set(r.shots.map(s=>s.targetId)).size,r.shots.length);assert.equal(new Set(r.shots.map(s=>JSON.stringify(weaponLaunchOrigin(s)))).size,1);assert.equal(new Set(r.shots.map(s=>s.delayMs)).size,1);assert.equal(r.shots.filter(s=>s.sweepLead).length,1);
});
for(const c of WATER_FLOW_VARIANTS)for(const who of ['A','B'])test(`${c.key} ${who}: Defense is a real water shield contact, suppression emits nothing`,()=>{
 const r=run(c,{withDefense:true,energyCards:2},who),blocked=r.shots.find(s=>s.defenseBlocked);assert.ok(blocked?.fires&&blocked.projectileEmitted);assert.equal(blocked.actualDamage,0);assert.ok(Object.values(weaponImpactHullFrame(weaponEffectProfile(c.id,blocked),blocked,90)).every(n=>n===0));const off=run(c,{blocked:true,energyCards:2},who);assert.equal(off.shots.filter(s=>s.fires).length,0);assert.deepEqual(off.before.energyPile,off.battle.sides[who].energyPile);
});
for(const c of WATER_FLOW_VARIANTS.filter(c=>c.kind==='twin'))for(const who of ['A','B'])test(`${c.key} ${who}: second wave follows engine retarget after a real kill`,()=>{const r=run(c,{wounded:true,supportCount:1},who);assert.equal(r.shots.length,2);assert.equal(r.shots[0].actualDamage,1);assert.ok(r.shots[0].destroyed);assert.equal(r.shots[1].targetKind,'part');assert.notEqual(r.shots[0].targetId,r.shots[1].targetId);assert.equal(r.shots[1].delayMs-r.shots[0].delayMs,430);});
test('Six approved originals and text-free bases remain byte-identical with independent locale text',()=>{
 assert.equal(registry.cards.length,135);assert.equal(review.cards.length,6);assert.ok(review.frontsApproved&&review.mainIntegrationAuthorized);assert.equal(review.effectUserApproved,true);
 for(const row of review.cards){assert.ok(registry.cards.some(c=>c.id===row.id));for(const a of [row.front,row.textBase]){const bytes=readFileSync(a.path);assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256);assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[3072,4608]);}assert.equal(cardDisplayFacePath(row.id),cardTextBasePath(row.id));for(const lang of ['en','it']){assert.equal(cardTextFields(row.id,lang).length,18);assert.ok(cardTextFields(row.id,lang).every(f=>f.size>=44));assert.match(cardTextSvgContents(row.id,lang),/<text/);}assert.equal(localizedCardText(card(row.id),'en').category,'ROBOT ATTACK');}
});
test('New Water surfaces are finite and leave canvas balanced during flight/contact, on both sides and with reduced motion',()=>{
 let depth=0,commands=0;const g={addColorStop(){}};const ctx=new Proxy({save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return g;},createRadialGradient(){return g;}},{get:(o,k)=>k in o?o[k]:(...args)=>{commands++;for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),String(k));},set:(o,k,v)=>(o[k]=v,true)});
 for(const c of WATER_FLOW_VARIANTS)for(const who of ['A','B'])for(const blocked of [false,true])for(const reduced of [false,true]){const r=run(c,{energyCards:2,withDefense:blocked},who);for(const original of r.shots)for(const zero of [false,true]){const s={...original,actualDamage:zero?0:original.actualDamage},p=weaponEffectProfile(c.id,s),entry=prepareCinematicEntry({shot:s,profile:p,from:weaponLaunchOrigin(s),to:{x:220,y:who==='A'?240:560,radius:25},start:0},createProjectileCamera());assert.ok(entry);for(const age of [-p.chargeMs,0,p.flightMs*.4,p.flightMs,p.flightMs+90,p.flightMs+p.impactMs+1]){drawCinematicWeapon(ctx,ctx,entry,age,{reduced});assert.equal(depth,0);}}}assert.ok(commands>3000);
});
test('All six impacts have distinct original finite liquid PCM and matching phase plans',()=>{
 const fingerprints=[];for(const c of WATER_FLOW_VARIANTS){const p=weaponEffectProfile(c.id);for(const phase of ['charge','fire','impact','block','contact'])assert.equal(waterWeaponSoundPlan(p.sound[phase]).family,p.kind);const pcm=synthesizeWaterAudio(waterWeaponSoundPlan(p.sound.impact),{sampleRate:16000});let peak=0,power=0;for(const x of pcm.channels[0]){assert.ok(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));power+=x*x;}assert.ok(peak>0&&peak<1&&power>0);fingerprints.push([pcm.channels[0].length,power]);}assert.equal(new Set(fingerprints.map(JSON.stringify)).size,6);
});
