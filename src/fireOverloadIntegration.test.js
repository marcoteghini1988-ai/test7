import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FIRE_OVERLOAD_VARIANTS,FIRE_OVERLOAD_KINDS,fireOverloadVisualHit} from './fireOverloadSpec.js';
import {fireOverloadCases} from '../scripts/previews/lotto-binario-fuoco-20261128/sequence.mjs';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {fleetWeaponProjectiles,fleetWeaponTransfers,weaponEffectProfile,weaponResolutionMs,weaponShotStartMs,weaponVisualCards} from './maglioBattleVisuals.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {cardTextBasePath,cardTextFields,cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';
import {cardTextSvg} from './weaponBatchCardText.js';
import {fireOverloadSoundPlan,fireOverloadCue} from './fireOverloadAudio.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import {weaponSalvoAudioCue} from './weaponSalvoAudio.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {resolvePreparedFleetTurn,effectUnavailableReason} from './fleetNext/combat.js';
const BINARY='weapon-designed-plasma-sistema-binario';
const hash=b=>createHash('sha256').update(b).digest('hex');
test('Six approved English fronts and neutral bases are exact originals; EN/IT share one native image',()=>{
 const registry=JSON.parse(readFileSync('src/fleetNext/approvedWeaponIntegration.json'));
 assert.equal(registry.cards.length,135);assert.equal(registry.cards.filter(c=>c.elementId==='plasma').length,29);
 const m=JSON.parse(readFileSync('asset-sources/card-text/lotto-binario-fuoco/manifest.json'));
 assert.equal(m.cards.length,6);assert.equal(m.approvalQuote,'ok');assert.equal(m.artworkRegenerated,false);
 for(const c of m.cards){
  const base=readFileSync(c.path),front=readFileSync('public/assets/fleet-weapon-fronts/'+c.id+'.png');
  assert.equal(hash(base),c.sha256);assert.equal(hash(front),c.approvedFrontSha256);
  assert.deepEqual([base.readUInt32BE(16),base.readUInt32BE(20),base[25]],[3072,4608,6]);assert.equal(cardDisplayFacePath(c.id),cardTextBasePath(c.id));
  for(const lang of ['en','it']){assert.equal(cardTextFields(c.id,lang).length,18);assert.equal(cardTextSvg(FIRE_OVERLOAD_VARIANTS.find(v=>v.id===c.id),lang),readFileSync('asset-sources/card-text/lotto-binario-fuoco/'+lang+'/'+c.id+'.svg','utf8'));assert.match(cardTextSvgContents(c.id,lang,'native'),/card-text-native-material/);}
  const en=localizedCardText(card(c.id),'en');assert.equal(en.category,'ROBOT ATTACK');assert.ok(en.description.length>100);
 }
});
test('Actual firing, defense and expiry events use approved per-family visuals, sounds and haptics',()=>{
 for(const s of fireOverloadCases())for(const f of s.frames){
  for(const shot of fleetWeaponProjectiles(f.events).filter(h=>FIRE_OVERLOAD_VARIANTS.some(c=>c.id===h.cardId))){
   const p=weaponEffectProfile(shot.cardId,shot);assert.ok(p.approved);assert.ok(Object.values(FIRE_OVERLOAD_KINDS).includes(p.kind));
   const hit=fireOverloadVisualHit(p,shot,weaponLaunchOrigin(shot));assert.equal(hit.flightMs,p.flightMs);assert.equal(hit.actualDamage,shot.actualDamage);
   for(const phase of ['fire','impact','block','contact']){const plan=fireOverloadSoundPlan(p.sound[phase]);assert.ok(plan);assert.equal(plan.family,p.kind);assert.deepEqual(plan.layers,fireOverloadCue(hit.kind,phase,p.tier).voices);assert.deepEqual(weaponHapticPattern(p.kind,phase,p.tier),plan.cue.haptic);}
   if(shot.defenseBlocked){assert.equal(shot.actualDamage,0);assert.equal(weaponImpactHullFrame(p,shot,50).y,0);}
   assert.equal(weaponImpactHullFrame(p,shot,1001).y,0);assert.notEqual(weaponSalvoAudioCue(p,{...shot,destroyed:true},'impact').type,'weapon_hull_destroyed');
  }
 }
});
test('Cost-only turns have no projectile and keep the turn pending until the true HP flow completes',()=>{
 const s=fireOverloadCases().find(s=>s.kind==='binary'&&s.mode==='normal'&&s.who==='A'&&!s.withCoupler);
 for(const index of [1,3]){const f=s.frames[index],shots=fleetWeaponProjectiles(f.events),flows=fleetWeaponTransfers(f.events);
  assert.equal(shots.length,0);assert.equal(flows.length,1);assert.equal(flows[0].phase,'cost');assert.ok(flows[0].selfDamage>0);
  const cards=weaponVisualCards(shots,[],f.events);assert.ok(cards.some(c=>c.id===BINARY));
  assert.ok(weaponResolutionMs(f.events)>=weaponShotStartMs(cards.length)+flows[0].delayMs+flows[0].durationMs);
 }
});
test('Return ribbons require real damage; charge/heal and independent attacks finish in causal order',()=>{
 for(const s of fireOverloadCases())for(const f of s.frames){
  const shots=fleetWeaponProjectiles(f.events),flows=fleetWeaponTransfers(f.events);
  const returns=f.events.filter(e=>FIRE_OVERLOAD_VARIANTS.some(c=>c.id===e.cardId)&&((e.kind==='weapon-enemy-recharge'&&e.actualAbsorbed>0)||(e.kind==='weapon-heal'&&e.actualHealing>0)));
  assert.equal(flows.filter(t=>t.phase!=='cost').length,returns.length);
  for(const flow of flows){
   if(flow.phase==='cost')continue;
   const hit=shots.find(h=>h.machineId===flow.machineId&&h.cardId===flow.cardId);assert.ok(hit?.fires&&!hit.defenseBlocked);
   const p=weaponEffectProfile(hit.cardId,hit);assert.ok(flow.delayMs>=hit.delayMs+p.flightMs);
   assert.ok(flow.delayMs+flow.durationMs<=hit.delayMs+p.flightMs+p.impactMs);
  }
  const groups=[...new Set(shots.map(h=>h.visualGroupId))].map(id=>shots.filter(h=>h.visualGroupId===id));
  for(let i=1;i<groups.length;i++){const before=groups[i-1],after=groups[i];assert.ok(Math.min(...after.map(h=>h.delayMs))>=Math.max(...before.map(h=>h.delayMs+weaponEffectProfile(h.cardId,h).flightMs+weaponEffectProfile(h.cardId,h).impactMs)));}
 }
});
test('Shared live Canvas renders all rarities from both edges with bounded geometry and balanced state',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};
 const ctx=new Proxy({globalAlpha:1,save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return k in o?o[k]:(...args)=>{commands++;for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(k));};},set(o,k,v){o[k]=v;return true;}});
 for(const s of fireOverloadCases())for(const f of s.frames)for(const shot of fleetWeaponProjectiles(f.events)){
  const p=weaponEffectProfile(shot.cardId,shot);if(!Object.values(FIRE_OVERLOAD_KINDS).includes(p.kind)||(!shot.fires&&!shot.defenseBlocked))continue;
  const entry=prepareCinematicEntry({shot,profile:p,from:weaponLaunchOrigin(shot),to:{x:225,y:s.who==='A'?240:570},start:0},createProjectileCamera());assert.ok(entry);
  for(const age of [0,p.flightMs*.5,p.flightMs,p.flightMs+80,p.flightMs+900])drawCinematicWeapon(ctx,ctx,entry,age);
  drawCinematicWeapon(ctx,ctx,entry,p.flightMs+80,{reduced:true});assert.equal(depth,0);
 }
 assert.ok(commands>1000);
});
test('Official review fixture prepares the Binary combo through real turns and rejects a missing prerequisite',()=>{
 for(const c of FIRE_OVERLOAD_VARIANTS.filter(c=>c.kind==='coupler'))for(const slot of [0,1]){
  const b=createMaglioReviewBattle({cardId:c.id,fireReview:true,ownStage:2,slot});const coupler=b.sides.A.machines.find(m=>m.sourceCardId===c.id);assert.ok(coupler.enemyRechargeHp>0);assert.equal(coupler.slot,slot);
  const r=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);
  const final=r.events.find(e=>e.cardId===BINARY&&e.kind==='weapon-provisional-shot');assert.equal(final.impacts[0].nominalDamage,Math.round(b.sides.B.ships[0].maxHp*.2)+30);
  const full=createMaglioReviewBattle({cardId:c.id,fireReview:true,ownStage:2,fireMode:'full-hp',slot}),r2=resolvePreparedFleetTurn(full,'A',{cards:[],pass:true},full.turnStartedAtMs+1000);assert.ok(r2.ok);assert.equal(r2.events.filter(e=>e.cardId===c.id&&e.kind==='weapon-heal').length,0);
  const missing=createMaglioReviewBattle({cardId:c.id,fireReview:true,fireMode:'without-binary',slot:0});assert.match(effectUnavailableReason(card(c.id),missing.sides.A,missing),/Binario/);
  const bad=resolvePreparedFleetTurn(missing,'A',{cards:[0],pass:true},missing.turnStartedAtMs+1000);assert.ok(bad.battle.sides.A.machines.every(m=>m.sourceCardId!==c.id));assert.equal(fleetWeaponProjectiles(bad.events).filter(s=>s.cardId===c.id).length,0);
 }
});
