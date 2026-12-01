import test from 'node:test';
import assert from 'node:assert/strict';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {WATER_REVIEW_CHARACTER_ID} from '../scripts/waterWeaponReviewBattle.js';
import {resolvePreparedFleetTurn,advanceFleetCombatTime} from './fleetNext/combat.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {card} from './fleetNext/rules.js';
import {WATER_COMPLETION_VARIANTS,WATER_WEAPON_KINDS,WATER_WEAPON_VARIANTS,waterWeaponVisualHit} from './waterWeaponSpec.js';
import {weaponEffectProfile,fleetWeaponProjectiles} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {waterWeaponFlightPoint,drawWaterWeaponFlight,drawWaterWeaponContact} from './waterWeaponRenderer.js';
import {waterWeaponSoundPlan,synthesizeWaterAudio} from './waterWeaponAudio.js';
import {weaponHapticPattern} from './weaponHaptics.js';

import {prepareCinematicEntry} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {weaponHullImpactProfile} from './weaponHullImpacts.js';

test('The official arena builds a liquid flight and hull contact for every Water front',()=>{
 const camera=createProjectileCamera();
 for(const c of WATER_WEAPON_VARIANTS){
  const profile=weaponEffectProfile(c.id);
  const shot={cardId:c.id,who:'A',fires:true,actualDamage:30,impactIndex:0};
  const from=weaponLaunchOrigin(shot),to={x:180,y:220};
  const entry=prepareCinematicEntry({profile,shot,from,to,start:1500},camera);
  assert.equal(entry?.style.motif,profile.sequence,c.key);
  const contact=weaponHullImpactProfile(profile,shot);
  assert.ok(contact?.damaging,c.key);
  assert.equal(contact.sparks,0);
  assert.equal(weaponHullImpactProfile(profile,{...shot,defenseBlocked:true}),null);
 }
 const motifs=WATER_COMPLETION_VARIANTS.map(c=>weaponEffectProfile(c.id).sequence);
 assert.equal(new Set(motifs).size,motifs.length);
});

const find=(kind,rarity)=>WATER_COMPLETION_VARIANTS.find(c=>c.kind===kind&&c.rarity===rarity);
function act(b,who,cards=[]){
 const other=b.sides[who==='A'?'B':'A'];const r=resolvePreparedFleetTurn(b,who,{cards,pass:true,
  targetKind:other.escorts[0]?.hp>0?'escort':'part',targetId:other.escorts[0]?.hp>0?other.escorts[0].id:'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
 assert.ok(r.ok,r.reason);return r;
}
test('Acqua completes ten families with exact catalog damage, rarities and separate liquid motifs',()=>{
 assert.equal(WATER_COMPLETION_VARIANTS.length,13);
 assert.equal(new Set(WATER_COMPLETION_VARIANTS.map(c=>c.id)).size,13);
 for(const c of WATER_COMPLETION_VARIANTS){
  const live=WEAPON_NEAR_FINAL_BY_ID[c.id],p=weaponEffectProfile(c.id);
  assert.equal(live.rarita,c.rarity);assert.equal(live.elementId,'refrigerant');
  assert.equal(live.effectSpec.weaponProfile.baseDamage,c.baseDamage);
  assert.deepEqual(card(c.id)?.effectSpec?.weaponProfile,live.effectSpec.weaponProfile,
   'Il colpo della partita deve usare i valori stampati su '+c.key);
  if(c.damageTiers)assert.deepEqual(card(c.id).effectSpec.weaponProfile.damages,c.damageTiers);
  assert.equal(p.kind,WATER_WEAPON_KINDS[c.kind]);assert.equal(p.elementNature,'liquid-water');
  assert.ok(p.visualReviewPending);assert.ok(p.flightMs>900&&p.impactMs>1100);
 }
 assert.equal(new Set(['low','high','lateral','isobar','ram'].map(k=>weaponEffectProfile(find(k,k==='high'?'Epica':k==='ram'?'Epica':'Rara').id).sequence)).size,5);
});
test('Four new effects and Ariete evolutions have finite fluid geometry and distinct original audio',()=>{
 let depth=0,commands=0;const ctx=new Proxy({save(){depth++;},restore(){depth--;assert.ok(depth>=0);}},{get(o,k){return k in o?o[k]:(...a)=>{commands++;for(const x of a)if(typeof x==='number')assert.ok(Number.isFinite(x),k);};},set(o,k,v){o[k]=v;return true;}});
 const signatures=[];
 for(const c of WATER_COMPLETION_VARIANTS){
  const p=weaponEffectProfile(c.id),plan=waterWeaponSoundPlan(p.sound.impact);
  assert.ok(plan);assert.equal(plan.family,p.kind);
  assert.deepEqual(weaponHapticPattern(p.kind,'impact',p.tier),plan.cue.haptic);
  const pcm=synthesizeWaterAudio(plan,{sampleRate:12000});const peak=Math.max(...pcm.channels[0].map(Math.abs));
  assert.ok(peak>0&&peak<1);signatures.push([pcm.duration,pcm.channels[0].slice(0,100).reduce((a,b)=>a+b*b,0)]);
  for(const who of ['A','B']){
   const from=weaponLaunchOrigin({who,cardId:c.id,impactIndex:0}),to={x:210,y:who==='A'?240:550,radius:24};
   const h=waterWeaponVisualHit(p,{who,cardId:c.id,actualDamage:31,fires:true,impactIndex:0,stage:2},from);
   assert.deepEqual(waterWeaponFlightPoint(h,p.flightMs,to),{x:to.x,y:to.y});
   for(const reduced of [true,false])for(const age of [0,p.flightMs*.4,p.flightMs*.8]){drawWaterWeaponFlight(ctx,h,age,to,{reduced});assert.equal(depth,0);}
   drawWaterWeaponContact(ctx,h,110,to,{reduced:false});assert.equal(depth,0);
  }
 }
 assert.equal(new Set(signatures.map(JSON.stringify)).size,13);assert.ok(commands>10000);
});
test('Bassa Marea stores discard power; Alta Marea follows on the next own turn',()=>{
 const low=find('low','Rara'),high=find('high','Epica');let b=createMaglioReviewBattle({cardId:low.id,supports:true});
 b.sides.A.discard=['sys-black-hole','sys-black-hole'];b.sides.B.discard=['sys-black-hole'];
 let r=act(b,'A',[0]);const base=low.baseDamage+3*low.damagePerDiscard;
 assert.equal(r.battle.sides.A.provisionalWeaponStatus.lowTide.power,base);
 b=act(r.battle,'B',[]).battle;b.sides.A.hand=[high.id];r=act(b,'A',[0]);
 const shot=r.events.find(e=>e.cardId===high.id&&Array.isArray(e.impacts));
 assert.ok(shot);assert.equal(shot.impacts[0].nominalDamage,Math.min(high.maxDamage,4*base));
 assert.equal(r.battle.sides.A.provisionalWeaponStatus.lowTide,null);
});
test('Next-weapon Water events reach both sides of the official arena with their actual targets',()=>{
 for(const c of WATER_COMPLETION_VARIANTS.filter(c=>c.kind==='isobar'||c.kind==='lateral')){
  for(const who of ['A','B']){
   let battle=createMaglioReviewBattle({cardId:c.id,supports:true,waterCharacter:'active'});
   if(who==='B')battle=act(battle,'A',[]).battle;
   const turn=act(battle,who,[0]);
   const event=turn.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===c.id);
   assert.ok(event,c.key);
   const shots=fleetWeaponProjectiles(turn.events).filter(hit=>hit.cardId===c.id);
   assert.equal(shots.length,c.kind==='isobar'?2:1,c.key);
   assert.deepEqual(shots.map(hit=>[hit.who,hit.targetId,hit.actualDamage]),
    event.impacts.map(hit=>[who,hit.targetId,hit.actualDamage]));
   assert.ok(shots.every(hit=>hit.fires&&hit.projectileEmitted));
   if(c.kind==='isobar')assert.equal(shots[1].characterCardId,WATER_REVIEW_CHARACTER_ID);
  }
 }
});
test('Isobaric Character synergy follows both actual targets into the second own turn',()=>{
 const c=find('isobar','Rara');let b=createMaglioReviewBattle({cardId:c.id,supports:true,waterCharacter:'active'});
 assert.equal(b.sides.A.commander?.id,WATER_REVIEW_CHARACTER_ID);
 let r=act(b,'A',[0]);let shot=r.events.find(e=>e.cardId===c.id&&e.kind==='next-weapon-shot');
 assert.equal(shot.impacts.length,2);assert.equal(new Set(shot.impacts.map(h=>h.targetId)).size,2);
 b=act(r.battle,'B',[]).battle;r=act(b,'A',[]);shot=r.events.find(e=>e.cardId===c.id&&e.kind==='next-weapon-shot');
 assert.equal(shot.impacts.length,2);assert.deepEqual(shot.impacts.map(h=>h.nominalDamage),[2*c.baseDamage,2*c.baseDamage]);
});
test('Lateral Tide accelerates the real enemy Command timer during its own seconds',()=>{
 const c=find('lateral','Epica');let b=createMaglioReviewBattle({cardId:c.id,supports:true});
 let r=act(b,'A',[0]);assert.ok(r.events.some(e=>e.kind==='next-weapon-command-acceleration'));
 b=r.battle;const before=b.sides.B.componentTimers.command.remainingSeconds;
 r=advanceFleetCombatTime(b,b.turnStartedAtMs+5000);
 assert.ok(r.changed);assert.equal(r.battle.sides.B.componentTimers.command.remainingSeconds,before-5);
 assert.equal(r.battle.sides.B.nextCommandAcceleration.remaining,10);
});
test('Isobaric lone survivor receives triple nominal damage; without Character one target repeats',()=>{
 const c=find('isobar','Epica');let b=createMaglioReviewBattle({cardId:c.id,supports:true,waterCharacter:'active'});
 let r=act(b,'A',[0]);const ids=r.events.find(e=>e.cardId===c.id&&e.kind==='next-weapon-shot').impacts.map(h=>h.targetId);
 b=act(r.battle,'B',[]).battle;const doomed=b.sides.B.escorts.find(e=>e.id===ids[1]);
 assert.ok(doomed);doomed.hp=0;doomed.destroyed=true;
 r=act(b,'A',[]);let shot=r.events.find(e=>e.cardId===c.id&&e.kind==='next-weapon-shot');
 assert.equal(shot.impacts.length,1);assert.equal(shot.impacts[0].nominalDamage,3*c.baseDamage);
 b=createMaglioReviewBattle({cardId:c.id,supports:true,waterCharacter:'none'});
 r=act(b,'A',[0]);shot=r.events.find(e=>e.cardId===c.id&&e.kind==='next-weapon-shot');assert.equal(shot.impacts.length,1);
 b=act(r.battle,'B',[]).battle;r=act(b,'A',[]);shot=r.events.find(e=>e.cardId===c.id&&e.kind==='next-weapon-shot');
 assert.equal(shot.impacts.length,1);assert.equal(shot.impacts[0].nominalDamage,2*c.baseDamage);
});
