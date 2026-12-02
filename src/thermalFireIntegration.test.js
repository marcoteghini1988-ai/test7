import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import manifest from './fleetNext/thermalFireIntegrationReview.json' with {type:'json'};
import approvedIntegration from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {textFields} from './weaponBatchCardText.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {THERMAL_FIRE_VARIANTS,THERMAL_FIRE_KINDS,thermalFireVisualHit} from './thermalFireSpec.js';
import {fleetWeaponProjectiles,weaponEffectProfile,weaponResolutionMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {thermalFireFlightPoint} from './thermalFireRenderer.js';
import {thermalFireSoundPlan} from './thermalFireAudio.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import {cardTextBasePath,cardTextFields,cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';
const order={cards:[0],pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'};
function run(c,options={},who='A'){let b=createMaglioReviewBattle({cardId:c.id,...options});if(who==='B'){const a=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+500);assert.ok(a.ok,a.reason);b=a.battle;}const before=structuredClone(b.sides[who].energyPile),r=resolvePreparedFleetTurn(b,who,order,b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);return {...r,before,shots:fleetWeaponProjectiles(r.events).filter(s=>s.cardId===c.id&&s.who===who)};}
for(const c of THERMAL_FIRE_VARIANTS)for(const who of ['A','B'])for(const slot of [0,1])test(c.key+' '+who+' slot '+slot+': real events, dedicated renderer and exact attack count',()=>{
 const r=run(c,{slot,supports:true},who);assert.equal(r.shots.length,c.shots);assert.ok(r.shots.every(s=>s.machineSlot===slot&&s.targetKind==='escort'&&s.actualDamage>0));
 const origins=r.shots.map(weaponLaunchOrigin);assert.ok(origins.every(p=>who==='A'?p.y>800:p.y<0));if(c.kind==='battery')assert.equal(new Set(origins.map(p=>p.x)).size,3);
 for(const s of r.shots){const p=weaponEffectProfile(s.cardId,s);assert.equal(p.kind,THERMAL_FIRE_KINDS[c.kind]);assert.ok(p.approved);const h=thermalFireVisualHit(p,s,weaponLaunchOrigin(s)),to={x:180,y:who==='A'?220:580};assert.deepEqual(thermalFireFlightPoint(h,p.flightMs,to),to);for(const phase of ['fire','impact','block','contact']){const plan=thermalFireSoundPlan(p.sound[phase]);assert.equal(plan.family,p.kind);assert.deepEqual(weaponHapticPattern(p.kind,phase,p.tier),plan.cue.haptic);}assert.equal(weaponImpactHullFrame(p,s,p.impactMs+1).light,0);}
 assert.ok(weaponResolutionMs(r.events)>2000);
});
for(const c of THERMAL_FIRE_VARIANTS.filter(c=>c.kind==='capacitor'))for(const [fuel,spent,remaining,index]of [['none',0,0,0],['common',1,0,1],['rare',2,0,2],['epic',2,1,2],['legendary',2,2,2]])test(c.key+' real Fire payment '+fuel,()=>{
 const r=run(c,{capacitorFuel:fuel}),e=r.events.find(e=>e.cardId===c.id&&e.kind==='weapon-designed-shot');assert.equal(e.energySpent,spent);assert.equal(e.energyTier,index);assert.equal(e.impacts[0].nominalDamage,card(c.id).effectSpec.weaponProfile.damages[index]);const pile=r.battle.sides.A.energyPile;assert.equal(pile.reduce((n,e)=>n+(typeof e==='string'?1:e.remaining),0),remaining);assert.equal(pile.length,remaining?1:0);
});
for(const c of THERMAL_FIRE_VARIANTS)test(c.key+' Defense blocks real damage and firing-disabled emits no action',()=>{
 const r=run(c,{withDefense:true,supports:true});assert.equal(r.shots.length,c.shots);assert.ok(r.shots[0].defenseBlocked);assert.equal(r.shots[0].actualDamage,0);assert.equal(weaponImpactHullFrame(weaponEffectProfile(c.id,r.shots[0]),r.shots[0],60).y,0);if(c.kind==='battery')assert.ok(r.shots.slice(1).every(s=>s.fires&&!s.defenseBlocked));if(c.kind==='capacitor')assert.equal(r.shots[0].energySpent,2);
 const disabled=run(c,{blocked:true});assert.equal(disabled.shots.filter(s=>s.fires||s.defenseBlocked).length,0);assert.deepEqual(disabled.battle.sides.A.energyPile,disabled.before);
});
test('Independent Battery and Capacitor actions include the windup in the sequential queue',()=>{
 const [battery]=THERMAL_FIRE_VARIANTS.filter(c=>c.kind==='battery'),[capacitor]=THERMAL_FIRE_VARIANTS.filter(c=>c.kind==='capacitor');const b=createMaglioReviewBattle({cardId:capacitor.id,supports:true});b.sides.A.hand=[battery.id,capacitor.id];const r=resolvePreparedFleetTurn(b,'A',{...order,cards:[0,1]},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);const shots=fleetWeaponProjectiles(r.events),a=shots.filter(s=>s.cardId===battery.id),z=shots.find(s=>s.cardId===capacitor.id);assert.equal(a.length,3);assert.ok(z);const end=Math.max(...a.map(s=>s.delayMs+weaponEffectProfile(s.cardId,s).flightMs+weaponEffectProfile(s.cardId,s).impactMs));assert.ok(z.delayMs-weaponEffectProfile(z.cardId,z).chargeMs>=end);
});
test('Six native PNG fronts keep separate EN/IT overlays and physically different rarity artwork',()=>{
 for(const c of THERMAL_FIRE_VARIANTS){const p='public/assets/fleet-weapon-fronts/'+c.id;for(const path of [p+'.png',p+'-text-base.png']){const b=readFileSync(path);assert.deepEqual([b.readUInt32BE(16),b.readUInt32BE(20)],[3072,4608]);}assert.equal(cardDisplayFacePath(c.id),cardTextBasePath(c.id));for(const lang of ['en','it']){assert.equal(cardTextFields(c.id,lang).length,18);assert.match(cardTextSvgContents(c.id,lang),/<text/);}const en=localizedCardText(card(c.id),'en');assert.equal(en.category,'ROBOT ATTACK');assert.match(en.name,/Thermal Battery|Capacitor Cannon/);}
 assert.equal(new Set(THERMAL_FIRE_VARIANTS.map(c=>weaponEffectProfile(c.id).sequence)).size,6);
});
test('Every live renderer handles both edges, every phase, blocked contacts and reduced motion with finite geometry',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};const ctx=new Proxy({globalAlpha:1,save(){depth++;},restore(){assert.ok(--depth>=0);},createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},{get(o,k){return k in o?o[k]:(...args)=>{commands++;for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(k));};},set(o,k,v){o[k]=v;return true;}});
 for(const c of THERMAL_FIRE_VARIANTS)for(const who of ['A','B'])for(const blocked of [false,true]){const r=run(c,{withDefense:blocked,supports:true},who);for(const s of r.shots){const p=weaponEffectProfile(c.id,s),e=prepareCinematicEntry({shot:s,profile:p,from:weaponLaunchOrigin(s),to:{x:170,y:who==='A'?230:580,radius:27},start:0},createProjectileCamera());assert.ok(e);for(const age of [-250,0,p.flightMs*.4,p.flightMs,p.flightMs+90,p.flightMs+p.impactMs+1])drawCinematicWeapon(ctx,ctx,e,age);drawCinematicWeapon(ctx,ctx,e,p.flightMs+90,{reduced:true});assert.equal(depth,0);}}
 assert.ok(commands>1500);
});

test('Approved assets match the active registry, native PNG hashes and both locales fit the official sectors',()=>{
 assert.equal(manifest.visualApprovalReceived,true);assert.equal(manifest.mainIntegrationAuthorized,true);assert.equal(manifest.cards.length,6);assert.equal(approvedIntegration.cards.length,135);
 for(const row of manifest.cards){const active=approvedIntegration.cards.find(c=>c.id===row.id);assert.ok(active,row.id);assert.equal(active.path,row.front.path);assert.equal(active.sha256,row.front.sha256);assert.equal(active.bytes,row.front.bytes);assert.equal(weaponEffectProfile(row.id).visualReviewPending,false);}
 for(const row of manifest.cards){for(const a of [row.front,row.textBase]){const b=readFileSync(a.path);assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);}for(const lang of ['en','it'])for(const f of textFields(THERMAL_FIRE_VARIANTS.find(c=>c.id===row.id),lang)){assert.ok(f.size>=44,f.text);assert.ok(f.advance*f.size+f.spacing*(f.text.length-1)+f.stroke*2<=f.maxWidth+.01,f.text);}}
});
