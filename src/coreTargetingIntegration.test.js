import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import review from './fleetNext/coreTargetingIntegrationReview.json' with {type:'json'};
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {CORE_TARGETING_VARIANTS,CORE_TARGETING_KINDS,coreTargetingVisualHit} from './coreTargetingSpec.js';
import {fleetWeaponProjectiles,weaponEffectProfile,weaponResolutionMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {coreTargetingFlightPoint} from './coreTargetingRenderer.js';
import {coreTargetingSoundPlan} from './coreTargetingAudio.js';
import {synthesizeCoreAudio} from './coreThunderAudio.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import identities from '../docs/CATALOGO_IDENTITA_EFFETTI_ARMI.json' with {type:'json'};
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
function run(c,options={},who='A'){
 let b=createMaglioReviewBattle({cardId:c.id,...options});
 if(who==='B'){const a=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+1000);assert.ok(a.ok);b=a.battle;}
 const enemy=b.sides[who==='A'?'B':'A'],target=enemy.escorts.find(e=>e.hp>0),before=structuredClone(b.sides[who]);
 const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:false,targetKind:target?'escort':'part',targetId:target?.id||'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
 assert.ok(r.ok,r.reason);assert.equal(r.invalidPrepared,undefined);
 return {...r,before,shots:fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===who)};
}
test('The identity catalog covers every created variant and separates the rejected effects from the new review',()=>{
 const ids=identities.families.flatMap(f=>f.cards.map(c=>c.id));assert.equal(ids.length,100);assert.equal(new Set(ids).size,100);
 assert.deepEqual(new Set(ids),new Set(registry.cards.map(c=>c.id)));
 for(const f of identities.families){assert.ok(f.identity.motionAndShape&&f.identity.contact&&f.identity.material);}
 assert.equal(new Set(identities.families.map(f=>f.identity.motionAndShape)).size,identities.families.length);
 for(const c of CORE_TARGETING_VARIANTS){const p=weaponEffectProfile(c.id);assert.equal(p.effectRevision,2);assert.equal(p.authorEffectApproval,c.effectUserApproved===false?'awaiting-review':'approved');assert.equal(p.elementNature,'fire-combustion');assert.equal(p.visualReviewPending,c.effectUserApproved===false);}
});
test('Pyroclastic steering is curved while the Core is direct, and both hit the exact engine target on A/B',()=>{
 for(const who of ['A','B'])for(const c of CORE_TARGETING_VARIANTS){
  const p=weaponEffectProfile(c.id),from={x:100,y:who==='A'?840:-40},to={x:215,y:who==='A'?210:590},h=coreTargetingVisualHit(p,{cardId:c.id,who},from);
  const a=coreTargetingFlightPoint(h,p.flightMs*.25,to),dx=to.x-from.x,dy=to.y-from.y,distance=Math.abs(dx*(a.y-from.y)-dy*(a.x-from.x))/Math.hypot(dx,dy);
  assert.ok(c.kind==='core'?distance<1e-8:distance>10);
  assert.deepEqual(coreTargetingFlightPoint(h,0,to),from);assert.deepEqual(coreTargetingFlightPoint(h,p.flightMs,to),to);
  assert.deepEqual(coreTargetingFlightPoint(h,p.flightMs*.25,to),a);
 }
});
for(const c of CORE_TARGETING_VARIANTS)for(const who of ['A','B'])for(const slot of [0,1])for(const supportCount of [0,1,2])test(c.key+' '+who+' slot '+slot+' / '+supportCount+' supports: one real projectile and dedicated effect',()=>{
 const r=run(c,{slot,supports:supportCount>0,supportCount},who);assert.equal(r.shots.length,1);const s=r.shots[0],p=weaponEffectProfile(c.id,s),from=weaponLaunchOrigin(s),to={x:210,y:who==='A'?230:570};
 assert.ok(s.fires&&s.projectileEmitted&&s.actualDamage>0);assert.equal(s.machineSlot,slot);assert.equal(s.targetKind,supportCount?'escort':'part');
 assert.equal(p.kind,CORE_TARGETING_KINDS[c.kind]);assert.ok(p.approved);assert.ok(who==='A'?from.y>800:from.y<0);
 assert.deepEqual(coreTargetingFlightPoint(coreTargetingVisualHit(p,s,from),p.flightMs,to),to);
 assert.deepEqual(r.battle.sides[who].energyPile,r.before.energyPile);
 for(const phase of ['charge','fire','impact','block','contact']){const a=coreTargetingSoundPlan(p.sound[phase]);assert.equal(a.family,p.kind);assert.deepEqual(a.cue.haptic,weaponHapticPattern(p.kind,phase,p.tier));}
 assert.equal(weaponImpactHullFrame(p,s,p.impactMs+1).light,0);assert.ok(weaponResolutionMs(r.events)>2000);
 if(c.kind==='turret'){assert.equal(s.characterBonusActive,false);assert.equal(s.characterCardId,null);assert.equal(p.boosted,false);}
});
for(const c of CORE_TARGETING_VARIANTS)for(const who of ['A','B'])test(c.key+' '+who+' Defense stops the emitted projectile without hull recoil',()=>{
 const r=run(c,{supports:true,withDefense:true},who),blocked=r.shots.find(s=>s.defenseBlocked);assert.ok(blocked);assert.ok(blocked.projectileEmitted);assert.equal(blocked.actualDamage,0);
 const pose=weaponImpactHullFrame(weaponEffectProfile(c.id,blocked),blocked,80);assert.equal(pose.y,0);assert.equal(pose.light,0);
 assert.ok(r.events.some(e=>e.kind==='block'));
});
for(const c of CORE_TARGETING_VARIANTS)for(const who of ['A','B'])test(c.key+' '+who+' disabled weapon emits no projectile or spurious energy cost',()=>{
 const r=run(c,{supports:true,blocked:true},who);assert.equal(r.shots.filter(s=>s.fires||s.defenseBlocked).length,0);assert.deepEqual(r.battle.sides[who].energyPile,r.before.energyPile);
});
test('Core and turret actions finish charge, flight and contact before the next independent action',()=>{
 const core=CORE_TARGETING_VARIANTS[0],turret=CORE_TARGETING_VARIANTS.find(c=>c.kind==='turret'),b=createMaglioReviewBattle({cardId:core.id,supports:true});b.sides.A.hand=[core.id,turret.id];
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:false,targetKind:'escort',targetId:b.sides.B.escorts[0].id},b.turnStartedAtMs+1000);assert.ok(r.ok);const shots=fleetWeaponProjectiles(r.events).filter(s=>s.fires);assert.equal(shots.length,2);assert.deepEqual(new Set(shots.map(s=>s.cardId)),new Set([core.id,turret.id]));const engineOrder=r.events.filter(e=>[core.id,turret.id].includes(e.cardId)&&['weapon-designed-shot','weapon-base-shot'].includes(e.kind)).map(e=>e.cardId);assert.deepEqual(shots.map(s=>s.cardId),engineOrder);
 const p=weaponEffectProfile(shots[0].cardId,shots[0]),q=weaponEffectProfile(shots[1].cardId,shots[1]);assert.ok(shots[1].delayMs-q.chargeMs>=shots[0].delayMs+p.flightMs+p.impactMs);
});
test('Two Core cards remain two independent combustion fronts, never an invented salvo or combined vortex',()=>{
 const c=CORE_TARGETING_VARIANTS[0],b=createMaglioReviewBattle({cardId:c.id,supports:true});b.sides.A.hand=[c.id,c.id];const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:false,targetKind:'escort',targetId:b.sides.B.escorts[0].id},b.turnStartedAtMs+1000);assert.ok(r.ok);const shots=fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id);assert.equal(shots.length,2);assert.ok(shots.every(s=>!s.projectileHits&&!s.salvoCount));
});
test('Real zero-HP rounds keep an armor contact; prevented fire remains suppressed',()=>{
 const c=CORE_TARGETING_VARIANTS[0],events=[{kind:'weapon-base-shot',who:'A',cardId:c.id,machineSlot:0,targetKind:'part',targetId:'weapons',actualDamage:0,blocked:true,projectileEmitted:true}];
 const s=fleetWeaponProjectiles(events)[0];assert.ok(s.fires);assert.equal(s.actualDamage,0);assert.equal(weaponImpactHullFrame(weaponEffectProfile(c.id,s),s,40).y,0);
 events[0].projectileEmitted=false;assert.equal(fleetWeaponProjectiles(events)[0].fires,false);
});
test('Strategy-emitted weapon events retain their dedicated family when emission metadata is absent',()=>{
 const c=CORE_TARGETING_VARIANTS[0],s=fleetWeaponProjectiles([{kind:'strategy-weapon-shot',who:'B',cardId:c.id,machineSlot:1,targetKind:'part',targetId:'weapons',actualDamage:4}])[0];assert.ok(s.fires);assert.equal(weaponEffectProfile(c.id,s).kind,CORE_TARGETING_KINDS.core);
});
test('Turret Legendary is integrated while the pending Artificer remains unplayable',()=>{
 assert.equal(weaponEffectProfile('weapon-designed-plasma-torretta-piroclastica-rarity-l').approved,true);
 assert.equal(CORE_TARGETING_VARIANTS.length,7);assert.equal(review.characterPairingPending,true);
 const c=CORE_TARGETING_VARIANTS.find(c=>c.kind==='turret');assert.equal(weaponEffectProfile(c.id,{characterBonusActive:true}).boosted,true);assert.equal(weaponEffectProfile(c.id,{characterBonusActive:false}).boosted,false);
});
test('The twelve exact approved PNGs, printed values and separate EN/IT layers are wired to six active IDs',()=>{
 assert.equal(registry.cards.length,135);assert.equal(review.cards.length,6);assert.equal(review.approvalQuote,'ok, gli effetti?');
 for(const row of review.cards){const c=CORE_TARGETING_VARIANTS.find(c=>c.id===row.id);assert.ok(registry.cards.some(a=>a.id===c.id));for(const a of [row.front,row.textBase]){const b=readFileSync(a.path);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[3072,4608]);}
  const spec=WEAPON_NEAR_FINAL_BY_ID[c.id].effectSpec;assert.equal(c.baseDamage,spec.baseDamage??spec.weaponProfile.baseDamage);assert.equal(cardDisplayFacePath(c.id),cardTextBasePath(c.id));assert.equal(localizedCardText(card(c.id),'en').category,'ROBOT ATTACK');
  for(const lang of ['en','it']){const fields=cardTextFields(c.id,lang);assert.equal(fields.length,18);assert.ok(fields.every(f=>f.size>=44));assert.equal(fields[10].text,String(c.baseDamage));assert.match(cardTextSvgContents(c.id,lang),/<text/);}
 }
});
test('Every family and rarity renders finite geometry, with shield, zero damage, reduced motion and restored context',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};const ctx=new Proxy({save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return k in o?o[k]:(...args)=>{commands++;args.filter(v=>typeof v==='number').forEach(v=>assert.ok(Number.isFinite(v),String(k)));};},set(o,k,v){o[k]=v;return true;}});
 for(const c of CORE_TARGETING_VARIANTS)for(const who of ['A','B'])for(const blocked of [false,true]){const r=run(c,{supports:true,withDefense:blocked},who);for(const s of r.shots){const p=weaponEffectProfile(c.id,s),e=prepareCinematicEntry({shot:s,profile:p,from:weaponLaunchOrigin(s),to:{x:210,y:who==='A'?230:570,radius:25},start:0},createProjectileCamera());assert.ok(e);for(const reduced of [false,true])for(const age of [-p.chargeMs,-20,0,p.flightMs*.4,p.flightMs,p.flightMs+90,p.flightMs+p.impactMs+1]){drawCinematicWeapon(ctx,ctx,e,age,{reduced});assert.equal(depth,0);}}}assert.ok(commands>1000);
});
test('Both sound families produce finite non-silent original PCM and keep distinct body and attack',()=>{
 const fingerprints=[];
 for(const c of CORE_TARGETING_VARIANTS){const p=weaponEffectProfile(c.id),plan=coreTargetingSoundPlan(p.sound.impact),duration=Math.max(...plan.layers.map(v=>v.duration+(v.delay||0))),pcm=synthesizeCoreAudio([{...plan.cue,at:0}],duration,{sampleRate:16000});let peak=0,power=0;for(const sample of pcm.channels[0]){assert.ok(Number.isFinite(sample));peak=Math.max(peak,Math.abs(sample));power+=sample*sample;}assert.ok(peak>0&&peak<=1);assert.ok(power>0);fingerprints.push([pcm.channels[0].length,power]);}
 assert.equal(new Set(fingerprints.map(v=>JSON.stringify(v))).size,7);
});
