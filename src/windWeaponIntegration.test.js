import {hasSingleShotFront} from './singleShotFronts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {NEXT_BALANCED_ALL} from './fleetNext/nextBalancedWeapons.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {weaponEffectProfile,fleetWeaponProjectiles,weaponResolutionMs} from './maglioBattleVisuals.js';
import {windWeaponVariant,isWindWeaponKind} from './windWeaponSpec.js';
import {windWeaponSoundPlan,synthesizeWindAudio} from './windWeaponAudio.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {cinematicStyle} from './weaponCinematicStyle.js';
import {drawWindWeaponFlight,drawWindWeaponContact} from './windWeaponRenderer.js';
import {weaponImpactHullFrame,weaponHullImpactProfile} from './weaponHullImpacts.js';
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {cardTextBasePath,cardTextFields,cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';
import {WIND_APPROVED_CARD_IDS,windCardWords} from './windCardText.js';
import approved from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import windIntegration from './fleetNext/windFrontIntegration.json' with {type:'json'};

const next=(slug,rarity='Rara')=>NEXT_BALANCED_ALL.find(c=>c.effectSpec.weaponProfile.slug===slug&&c.rarita===rarity).id;
function game(){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,
  deckA:[],deckB:[],seed:22119,nowMs:0});
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(25).fill('gen-216');s.discard=[];s.ships[0].hp=5000;s.ships[0].maxHp=5000;}
 b.sides.A.energyPile=Array(8).fill('energy-aerial');b.sides.A.elementalCharges={aerial:8};return b;
}
function play(b,who,ids=[]){b.sides[who].hand=[...ids];const r=resolveFleetNextTurn(b,who,{pass:true,cards:ids.map((_,i)=>i)},b.turnStartedAtMs+1000);assert.equal(r.ok,true,r.reason);return r;}

test('thirty Wind fronts use exact HD art and independent English/Italian text in the live catalog',()=>{
 assert.deepEqual(windIntegration.cards.map(row=>row.id),WIND_APPROVED_CARD_IDS);
 assert.equal(windIntegration.cards.length,30);
 assert.equal(new Set(windIntegration.cards.map(row=>row.familyId)).size,10);
 assert.equal(approved.cards.filter(row=>row.elementId==='aerial').length,30);
 const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
 const publicBytes=path=>readFileSync(new URL('../public'+path,import.meta.url));
 for(const row of windIntegration.cards){
  const active=approved.cards.find(a=>a.id===row.id);
  assert.equal(active.robotAttack.frontSha256,row.sha256,row.id);
  assert.equal(active.robotAttack.baseSha256,row.textBaseSha256,row.id);
  assert.equal(cardFacePath(row.id),'/'+row.path.slice('public/'.length));
  assert.equal(cardDisplayFacePath(row.id),'/'+row.textBase.slice('public/'.length));
  assert.equal(cardDisplayFacePath(row.id),cardTextBasePath(row.id));
  // The original paired preview remains available for compatibility.
  const preview=hasSingleShotFront(row.id)?
   '/assets/fleet-weapon-fronts/robot-attack/preview/'+row.id+'.webp':cardPreviewFacePath(row.id);
  const images=[
   [cardFacePath(row.id),row.sha256,3072,4608],
   [cardDisplayFacePath(row.id),row.textBaseSha256,3072,4608],
   [preview,active.robotAttack.previewSha256,768,1152]
  ];
  for(const [path,hash,width,height] of images){
   const bytes=publicBytes(path);
   assert.equal(digest(bytes),hash,row.id);
   assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X');
   assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[width,height]);
  }
  assert.equal(digest(readFileSync(row.sourceArt)),row.sourceArtSha256,row.id);
  for(const locale of ['en','it']){
   const fields=cardTextFields(row.id,locale),words=windCardWords(row.id,locale);
   assert.equal(fields.length,14);assert.ok(fields.every(f=>f.size>=44));
   const localized=localizedCardText(card(row.id),locale);
   assert.equal(localized.name,words.title.join(' '));assert.equal(localized.category,'ROBOT ATTACK');
   const path=row.textLayers[locale].path.slice('public'.length);
   assert.ok(cardTextSvgContents(row.id,locale).includes('href="'+path+'"'));
   assert.equal(digest(publicBytes(path)),row.textLayers[locale].sha256);
  }
 }
});

test('ten real families, thirty variants: different moving-air motifs and no metal body in presentation',()=>{
 const ids=['weapon-base-aerial-01','weapon-base-aerial-02','weapon-base-aerial-03','weapon-transferred-aerial-cicloreattore',
  ...['vortici-ciclonici','spinta-eolica','boato-cosmico','convertitore-cinetico'].map(slug=>next(slug,slug==='vortici-ciclonici'?'Epica':'Rara')),
  'weapon-design-20261201-aerial-harmonic-pressure-harp',
  'weapon-design-20261201-aerial-venturi-wake-shear'];
 const motifs=new Set();for(const id of ids){const profile=weaponEffectProfile(id),origin=weaponLaunchOrigin({cardId:id,who:'A'});
  assert.ok(isWindWeaponKind(profile.kind));assert.ok(cinematicStyle(profile));assert.equal(profile.elementNature,'moving-air');
  assert.equal(profile.authorEffectApproval,'approved');assert.equal(profile.visualReviewPending,false);
  motifs.add(cinematicStyle(profile).motif);
  assert.ok(origin.y>800);assert.ok(weaponLaunchOrigin({cardId:id,who:'B'}).y<0);
  assert.equal(windWeaponSoundPlan(profile.sound.fire).kind,profile.kind);
 }
 assert.equal(motifs.size,10);assert.equal(windWeaponVariant('weapon-base-metallic-01'),null);
});

test('the two new Wind families use active Character and actual legal targets',()=>{
 const supports=SUPPORT_CATALOG.slice(0,2).map((s,slot)=>({supportId:s.id,instanceId:'wind-special-'+slot,slot,rarita:'Leggendaria'}));
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:[],supportRosterB:supports,mode:'pvp',ruleset:HP_SYNC_RULESET,
  deckA:[],deckB:[],seed:251201,nowMs:0});
 for(const side of Object.values(b.sides)){side.ships[0].hp=5000;side.ships[0].maxHp=5000;side.deck=Array(20).fill('gen-216');}
 b.sides.A.commander={id:'gen-216',source:'gen-216',untilPly:100};
 const harp='weapon-design-20261201-aerial-harmonic-pressure-harp';
 const venturi='weapon-design-20261201-aerial-venturi-wake-shear';
 const r=play(b,'A',[harp,venturi]);
 const harpShot=r.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===harp);
 const venturiShot=r.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===venturi);
 assert.equal(harpShot.impacts.length,1);
 assert.equal(harpShot.impacts[0].nominalDamage,45);
 assert.equal(venturiShot.impacts.length,2);
 assert.deepEqual(venturiShot.impacts.map(x=>x.nominalDamage),[28,14]);
 assert.equal(new Set(venturiShot.impacts.map(x=>x.targetId)).size,2);
 assert.ok(r.events.filter(e=>e.kind==='next-weapon-character').every(e=>e.characterBonusActive));
 const noSupport=game();noSupport.sides.A.commander={id:'gen-216',source:'gen-216',untilPly:100};
 const lone=play(noSupport,'A',[venturi]);
 assert.equal(lone.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===venturi).impacts.length,1);
});

test('actual engine Wind hits drive the visible shot packet, without extra HP or targets',()=>{
 const b=game(),vortex=next('vortici-ciclonici','Epica'),thrust=next('spinta-eolica');
 b.sides.B.discard=['gen-216','gen-216','gen-216'];
 const r=play(b,'A',[vortex,thrust]);
 const source=r.events.filter(e=>e.kind==='next-weapon-shot'&&[vortex,thrust].includes(e.cardId));
 const rendered=fleetWeaponProjectiles(r.events).filter(e=>[vortex,thrust].includes(e.cardId));
 assert.equal(source.length,1); // No support exists: Thrust spends its charge but cannot invent a hit.
 assert.equal(rendered.length,source.reduce((n,e)=>n+e.impacts.length,0));
 assert.deepEqual(rendered.map(e=>e.actualDamage),source.flatMap(e=>e.impacts.map(h=>h.actualDamage)));
 assert.ok(rendered.every(s=>s.targetId&&s.fires&&s.discardCount===3));
 assert.ok(weaponResolutionMs(r.events)>Math.max(...rendered.map(s=>s.delayMs+weaponEffectProfile(s.cardId,s).flightMs)));
});

test('Boato identifies actual paired hulls; Convertitore uses actual recoil from the same engine turn',()=>{
 const a=next('boato-cosmico'),c=next('convertitore-cinetico'),r=play(game(),'A',[c,a]);
 const boom=r.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===a),recoil=r.events.find(e=>e.kind==='next-weapon-recoil'&&e.cardId===a);
 const converter=r.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===c);
 assert.ok(boom&&recoil&&converter);assert.equal(recoil.selfDamage,r.battle.sides.A.nextBoato.value);
 assert.equal(converter.impacts[0].nominalDamage,recoil.selfDamage);
 const shots=fleetWeaponProjectiles(r.events).filter(e=>e.cardId===a||e.cardId===c);
 assert.equal(shots.length,boom.impacts.length+converter.impacts.length);
 assert.ok(shots.filter(s=>s.cardId===a).every(s=>s.allyShipId));
 assert.ok(shots.find(s=>s.cardId===c).delayMs>=Math.max(...shots.filter(s=>s.cardId===a).map(s=>s.delayMs+weaponEffectProfile(s.cardId,s).flightMs+weaponEffectProfile(s.cardId,s).impactMs)));
});
test('Boato recoil remains real even when an allied support has no opposite target',()=>{
 const b=game(),support=SUPPORT_CATALOG[0];
 b.sides.A.escorts=[{...b.sides.A.escorts[0],id:'wind-alone',slot:0,hp:100,maxHp:100,linked:true,destroyed:false,
  supportId:support.id,shipModelId:support.shipModelId}];
 const a=next('boato-cosmico'),r=play(b,'A',[a]);
 const shot=r.events.find(e=>e.kind==='next-weapon-shot'&&e.cardId===a),recoil=r.events.find(e=>e.kind==='next-weapon-recoil'&&e.cardId===a);
 assert.ok(recoil.loss.some(x=>x.id==='wind-alone'&&x.damage>0));
 assert.ok(shot.impacts.every(x=>x.allyShipId!=='wind-alone'));
 assert.ok(weaponResolutionMs(r.events)>0);
});

test('Wind flight and contact draw refractive pressure, blocked defenses do not shake the hull',()=>{
 const methods=['save','restore','translate','rotate','scale','beginPath','moveTo','lineTo','stroke','fill','fillRect','ellipse','createRadialGradient','createLinearGradient'];
 let drawn=0;const ctx=Object.fromEntries(methods.map(k=>[k,k.startsWith('create')?()=>({addColorStop(){}}):()=>{drawn++;}]));
 for(const id of ['weapon-base-aerial-01','weapon-base-aerial-02','weapon-base-aerial-03',next('vortici-ciclonici','Epica'),next('boato-cosmico')]){
  const p=weaponEffectProfile(id),shot={cardId:id,who:'A',targetKind:'part',targetId:'weapons',actualDamage:35,fires:true,stage:2};
  drawWindWeaponFlight(ctx,p,shot,p.flightMs*.5,{x:120,y:812},{x:240,y:190});
  drawWindWeaponContact(ctx,p,shot,120,{x:240,y:190});
  assert.equal(weaponHullImpactProfile(p,shot).sparks,0);
  const blocked={...shot,actualDamage:0,fires:false,defenseBlocked:true};
  assert.equal(weaponHullImpactProfile(p,blocked),null);
  assert.ok(Object.values(weaponImpactHullFrame(p,blocked,80)).every(value=>value===0));
 }
 assert.ok(drawn>200);
 const a=windWeaponSoundPlan('wind-air-shear_fire_0'),b=windWeaponSoundPlan('wind-counter-vortex_fire_0');
 assert.notEqual(a.duration,b.duration);assert.notDeepEqual(synthesizeWindAudio(a,{sampleRate:8000}).channels[0].slice(0,100),synthesizeWindAudio(b,{sampleRate:8000}).channels[0].slice(0,100));
});
