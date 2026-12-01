import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {WATER_WEAPON_VARIANTS,WATER_WEAPON_KINDS,WATER_TWIN_GAP_MS,waterWeaponVisualHit} from './waterWeaponSpec.js';
import {waterWeaponFlightPoint,drawWaterWeaponFlight} from './waterWeaponRenderer.js';
import {waterWeaponSoundPlan,synthesizeWaterAudio} from './waterWeaponAudio.js';
import {weaponEffectProfile,fleetWeaponProjectiles,weaponResolutionMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
import review from './fleetNext/abyssTwinIntegrationReview.json' with {type:'json'};
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
function run(c,options={},who='A'){
 let b=createMaglioReviewBattle({cardId:c.id,...options});
 if(who==='B'){const p=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+1000);assert.ok(p.ok);b=p.battle;}
 const target=b.sides[who==='A'?'B':'A'].escorts.find(e=>e.hp>0),before=structuredClone(b.sides[who]);
 const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:true,targetKind:target?'escort':'part',targetId:target?.id||'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
 assert.ok(r.ok,r.reason);return {...r,before,shots:fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===who)};
}
for(const c of WATER_WEAPON_VARIANTS.filter(c=>!c.batch20261201&&!c.batch20261201Tracking&&!c.batch20261201Completion))for(const who of ['A','B'])for(const slot of [0,1])for(const supportCount of [0,1,2])test(`${c.key} ${who} slot ${slot}, ${supportCount} supports: liquid identity and engine hit count`,()=>{
 const r=run(c,{slot,supports:supportCount>0,supportCount},who);assert.equal(r.shots.length,c.shotCount);
 for(const s of r.shots){const p=weaponEffectProfile(c.id,s),from=weaponLaunchOrigin(s),to={x:225,y:who==='A'?240:560};
  assert.ok(s.fires&&s.projectileEmitted&&s.actualDamage>0);assert.equal(s.machineSlot,slot);assert.equal(s.targetKind,supportCount?'escort':'part');
  assert.equal(p.kind,WATER_WEAPON_KINDS[c.kind]);assert.equal(p.elementNature,'liquid-water');assert.equal(p.effectRevision,2);assert.ok(p.approved&&!p.visualReviewPending);assert.equal(p.authorEffectApproval,'approved');assert.ok(who==='A'?from.y>800:from.y<0);
  const h=waterWeaponVisualHit(p,s,from);assert.deepEqual(waterWeaponFlightPoint(h,0,to),{x:from.x,y:from.y});assert.deepEqual(waterWeaponFlightPoint(h,p.flightMs,to),to);
  assert.deepEqual(r.battle.sides[who].energyPile,r.before.energyPile);
  const zero=weaponImpactHullFrame(p,s,p.impactMs+1);assert.ok(Object.values(zero).every(n=>n===0));
  for(const phase of ['charge','fire','impact','block','contact']){const a=waterWeaponSoundPlan(p.sound[phase]);assert.equal(a.family,p.kind);assert.deepEqual(a.cue.haptic,weaponHapticPattern(p.kind,phase,p.tier));}
 }
 if(c.kind==='twin')assert.equal(r.shots[1].delayMs-r.shots[0].delayMs,WATER_TWIN_GAP_MS);
 assert.ok(weaponResolutionMs(r.events)>3000);
});
for(const c of WATER_WEAPON_VARIANTS.filter(c=>!c.batch20261201&&!c.batch20261201Tracking&&!c.batch20261201Completion))for(const who of ['A','B'])test(`${c.key} ${who}: real Defense contact and suppressed fire stay distinct`,()=>{
 const shield=run(c,{supports:true,withDefense:true},who),blocked=shield.shots.find(s=>s.defenseBlocked);
 assert.ok(blocked?.fires&&blocked.projectileEmitted);assert.equal(blocked.actualDamage,0);
 assert.ok(Object.values(weaponImpactHullFrame(weaponEffectProfile(c.id,blocked),blocked,90)).every(n=>n===0));
 if(c.kind==='twin'){assert.equal(shield.shots.length,2);assert.ok(shield.shots[1].fires&&!shield.shots[1].defenseBlocked&&shield.shots[1].actualDamage>0);}
 const disabled=run(c,{supports:true,blocked:true},who);assert.equal(disabled.shots.filter(s=>s.fires||s.defenseBlocked).length,0);assert.deepEqual(disabled.battle.sides[who].energyPile,disabled.before.energyPile);
});
for(const who of ['A','B'])for(const supportCount of [1,2])test(`Twin ${who}: second wave follows the real target after the first support is destroyed (${supportCount})`,()=>{
 const c=WATER_WEAPON_VARIANTS.find(c=>c.kind==='twin'),r=run(c,{supports:true,supportCount,wounded:true},who);
 assert.equal(r.shots.length,2);assert.equal(r.shots[0].destroyed,true);assert.equal(r.shots[0].actualDamage,1);
 assert.notEqual(r.shots[0].targetId,r.shots[1].targetId);assert.equal(r.shots[1].targetKind,supportCount===1?'part':'escort');
});
test('Water actions and Fire complete their contacts before the next independent action',()=>{
 const abyss=WATER_WEAPON_VARIANTS[0],twin=WATER_WEAPON_VARIANTS.find(c=>c.kind==='twin'),b=createMaglioReviewBattle({cardId:abyss.id,supports:true});b.sides.A.hand=[twin.id,abyss.id];
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:true,targetKind:'escort',targetId:b.sides.B.escorts[0].id},b.turnStartedAtMs+1000);assert.ok(r.ok);
 const shots=fleetWeaponProjectiles(r.events).filter(s=>s.fires),groups=new Map();for(const s of shots){const p=weaponEffectProfile(s.cardId,s);const g=groups.get(s.cardId)||{start:Infinity,end:0};g.start=Math.min(g.start,s.delayMs-p.chargeMs);g.end=Math.max(g.end,s.delayMs+p.flightMs+p.impactMs);groups.set(s.cardId,g);}
 const g=[...groups.values()];assert.equal(g.length,2);assert.ok(g[1].start>=g[0].end);
});
test('Zero-HP emitted water makes a small armor contact while prevented water never appears',()=>{
 const c=WATER_WEAPON_VARIANTS[0],e={kind:'weapon-base-shot',who:'A',cardId:c.id,machineSlot:0,targetKind:'part',targetId:'weapons',actualDamage:0,blocked:true,projectileEmitted:true};
 const s=fleetWeaponProjectiles([e])[0];assert.ok(s.fires);assert.ok(Object.values(weaponImpactHullFrame(weaponEffectProfile(c.id,s),s,70)).every(n=>n===0));
 assert.equal(fleetWeaponProjectiles([{...e,projectileEmitted:false}])[0].fires,false);
});
test('Six exact approved fronts and textless bases are registered with independent EN/IT text',()=>{
 assert.ok(registry.cards.length>=135);assert.equal(review.cards.length,6);assert.equal(review.effectUserApproved,false);assert.equal(review.characterPairingPending,true);
 for(const row of review.cards){
  assert.ok(registry.cards.some(c=>c.id===row.id));for(const a of [row.front,row.textBase]){const b=readFileSync(a.path);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[3072,4608]);}
  assert.equal(cardDisplayFacePath(row.id),cardTextBasePath(row.id));
  for(const lang of ['en','it']){assert.equal(cardTextFields(row.id,lang).length,18);assert.ok(cardTextFields(row.id,lang).every(f=>f.size>=44));assert.match(cardTextSvgContents(row.id,lang),/<text/);}
  assert.equal(localizedCardText(card(row.id),'en').category,'WEAPON');
 }
});
test('All liquid geometries render finite positions and restore canvas state for both sides, reduced motion, shield and zero damage',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};const ctx=new Proxy({save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return k in o?o[k]:(...args)=>{commands++;args.filter(v=>typeof v==='number').forEach(v=>assert.ok(Number.isFinite(v),String(k)));};},set(o,k,v){o[k]=v;return true;}});
 for(const c of WATER_WEAPON_VARIANTS.filter(c=>!c.batch20261201&&!c.batch20261201Tracking&&!c.batch20261201Completion))for(const who of ['A','B'])for(const blocked of [false,true]){
  const r=run(c,{supports:true,withDefense:blocked},who);for(const original of r.shots)for(const zero of [false,true]){
   const s={...original,actualDamage:zero?0:original.actualDamage},p=weaponEffectProfile(c.id,s),e=prepareCinematicEntry({shot:s,profile:p,from:weaponLaunchOrigin(s),to:{x:220,y:who==='A'?240:560,radius:25},start:0},createProjectileCamera());assert.ok(e);
   for(const reduced of [false,true])for(const age of [-p.chargeMs,-20,0,p.flightMs*.4,p.flightMs,p.flightMs+90,p.flightMs+p.impactMs+1]){drawCinematicWeapon(ctx,ctx,e,age,{reduced});assert.equal(depth,0);}
  }
 }assert.ok(commands>2000);
});
test('Every liquid impact uses original non-silent finite audio, and different family/rareness fingerprints',()=>{
 const fingerprints=[];for(const c of WATER_WEAPON_VARIANTS.filter(c=>!c.batch20261201&&!c.batch20261201Tracking&&!c.batch20261201Completion)){const plan=waterWeaponSoundPlan(weaponEffectProfile(c.id).sound.impact),pcm=synthesizeWaterAudio(plan,{sampleRate:16000});let peak=0,power=0;
  for(const x of pcm.channels[0]){assert.ok(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));power+=x*x;}assert.ok(peak>0&&peak<=1&&power>0);fingerprints.push([pcm.channels[0].length,power]);
 }assert.equal(new Set(fingerprints.map(JSON.stringify)).size,5);
});

test('Liquid surfaces keep deforming when travel is held still, for both water families',()=>{
 // A stationary trajectory removes translation as an explanation for the change.
 // This catches an accidentally frozen water sprite/rigid mesh on a moving path.
 for(const c of [WATER_WEAPON_VARIANTS[0],WATER_WEAPON_VARIANTS.find(c=>c.kind==='twin'&&!c.batch20261201&&!c.batch20261201Tracking)]){
  const p=weaponEffectProfile(c.id),h={...p,family:c.kind,cardId:c.id,who:'A',originX:200,originY:300,impactIndex:0};
  const capture=age=>{const a=[],g={addColorStop(){}};const ctx=new Proxy({save(){},restore(){},createLinearGradient(){return g;}},{get:(o,k)=>k in o?o[k]:(...v)=>{if(['moveTo','lineTo','quadraticCurveTo','ellipse'].includes(k))a.push([k,...v]);},set:(o,k,v)=>(o[k]=v,true)});drawWaterWeaponFlight(ctx,h,age,{x:200,y:300});return a;};
  const first=capture(320),second=capture(480);assert.ok(first.length>100);assert.notDeepEqual(first,second);
  assert.ok(first.some((cmd,i)=>cmd[0]==='quadraticCurveTo'&&JSON.stringify(cmd)!==JSON.stringify(second[i])));
 }
});
