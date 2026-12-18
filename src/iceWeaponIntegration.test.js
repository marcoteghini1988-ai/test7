import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath} from './fleetNext/rules.js';
import {ICE_WEAPON_CARD_IDS,ICE_KINDS,iceWeaponVariant} from './iceWeaponSpec.js';
import {iceFlightPoint} from './iceWeaponRenderer.js';
import {iceWeaponSoundPlan,synthesizeIceAudio} from './iceWeaponAudio.js';
import {fleetWeaponProjectiles,weaponEffectProfile} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {cardTextBasePath,cardTextFields,localizedCardText,cardTextSvgContents} from './cardTextPresentation.js';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};

function play(id,who='A',energy=0,withDefense=false){
 let battle=createMaglioReviewBattle({cardId:id,supports:id.includes('ago-inverno-nero'),withDefense});
 for(const side of Object.values(battle.sides))side.generatorReadyAtTurn=999;
 if(who==='B'){
  const pass=resolvePreparedFleetTurn(battle,'A',{cards:[],pass:true},battle.turnStartedAtMs+1000);
  assert.ok(pass.ok,pass.reason);battle=pass.battle;
 }
 battle.sides[who].energyPile=Array(energy).fill('energy-cryogenic');
 const before=structuredClone(battle.sides[who].energyPile);
 const result=resolvePreparedFleetTurn(battle,who,{cards:[0],pass:true,
  targetKind:'part',targetId:'weapons',partId:'weapons'},battle.turnStartedAtMs+1000);
 assert.ok(result.ok,result.reason);
 const shots=fleetWeaponProjectiles(result.events).filter(s=>s.cardId===id&&s.who===who);
 return {shots,energyBefore:before,energyAfter:result.battle.sides[who].energyPile};
}

test('The approved Ice faces are exact HD assets with independent English and Italian text',()=>{
 const ice=registry.cards.filter(row=>row.elementId==='cryogenic');
 assert.equal(ice.length,35);assert.equal(new Set(ice.map(row=>row.familyId)).size,10);
 assert.deepEqual(new Set(ice.map(row=>row.id)),new Set(ICE_WEAPON_CARD_IDS));
 for(const row of ice){
  const front=readFileSync(row.path),base=readFileSync(row.textBase);
  const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha(front),row.sha256,row.id);assert.equal(sha(base),row.textBaseSha256,row.id);
  assert.equal(card(row.id).category,'Robot Attack',row.id);
  assert.equal('public'+cardFacePath(row.id),row.path);
  assert.equal('public'+cardDisplayFacePath(row.id),row.textBase);
  assert.equal(row.robotAttack.frontSha256,sha(front));
  assert.equal(row.robotAttack.baseSha256,sha(base));
  const preview=readFileSync('public'+archivePreview(row.id));
  assert.equal(sha(preview),row.robotAttack.previewSha256,row.id);
  for(const image of [front,base]){
   assert.equal(image.toString('ascii',8,16),'WEBPVP8X');
   assert.deepEqual([image.readUIntLE(24,3)+1,image.readUIntLE(27,3)+1],[3072,4608]);
  }
  assert.equal(cardDisplayFacePath(row.id),cardTextBasePath(row.id));
  for(const locale of ['en','it']){
   const fields=cardTextFields(row.id,locale),name=localizedCardText(card(row.id),locale);
   assert.equal(fields.length,18);assert.ok(fields.every(f=>f.size>=44));
   assert.ok(name.name&&name.description);assert.match(cardTextSvgContents(row.id,locale),/<text /);
  }
 }
});

test('All ten Ice families have distinct effects on real battle hits from both sides',()=>{
 assert.equal(ICE_KINDS.length,10);assert.equal(new Set(ICE_KINDS).size,10);
 const motifs=new Set();
 for(const id of ICE_WEAPON_CARD_IDS){
  for(const who of ['A','B']){
   const {shots}=play(id,who),kind=iceWeaponVariant(id)[1];
   assert.ok(shots.length>0,id);assert.ok(shots.every(s=>s.fires&&s.actualDamage>0),id+' '+who);
   for(const shot of shots){
    const profile=weaponEffectProfile(id,shot),from=weaponLaunchOrigin(shot);
    assert.equal(profile.kind,kind);assert.ok(profile.approved&&!profile.visualReviewPending);
    assert.ok(who==='A'?from.y>800:from.y<0);
    assert.deepEqual(iceFlightPoint(from,{x:220,y:400},profile.flightMs,profile,shot),{x:220,y:400});
    assert.ok(Object.values(weaponImpactHullFrame(profile,shot,profile.impactMs+1)).every(n=>n===0));
    motifs.add(profile.sequence);
   }
  }
 }
 assert.equal(motifs.size,10);
});

test('The compression cannon merges available Ice charges into one defended hit without spending Energy',()=>{
 const id='weapon-designed-cryogenic-compressore-impulso';
 const results=[0,1,2].map(n=>play(id,'A',n));
 assert.deepEqual(results.map(r=>r.shots.length),[1,1,1]);
 assert.ok(results[0].shots[0].actualDamage<results[1].shots[0].actualDamage);
 assert.ok(results[1].shots[0].actualDamage<results[2].shots[0].actualDamage);
 for(const r of results)assert.deepEqual(r.energyAfter,r.energyBefore);
 const blocked=play(id,'A',2,true);assert.equal(blocked.shots.length,1);
 assert.equal(blocked.shots[0].actualDamage,0);assert.deepEqual(blocked.energyAfter,blocked.energyBefore);
});

test('Ice contact geometry draws finite frames and audio has nonzero samples for every family',()=>{
 let depth=0,commands=0;const gradient={addColorStop(){}};
 const ctx=new Proxy({globalAlpha:1,save(){depth++;},restore(){assert.ok(--depth>=0);},
  createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}},
 {get(o,key){return key in o?o[key]:(...args)=>{commands++;for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),String(key));};},
  set(o,key,value){o[key]=value;return true;}});
 for(const kind of ICE_KINDS){
  const id=ICE_WEAPON_CARD_IDS.find(c=>iceWeaponVariant(c)[1]===kind),shot=play(id).shots[0];
  const profile=weaponEffectProfile(id,shot),entry=prepareCinematicEntry({shot,profile,
   from:weaponLaunchOrigin(shot),to:{x:220,y:240,radius:28},start:0},createProjectileCamera());
  assert.ok(entry);
  for(const reduced of [false,true])for(const age of [-profile.chargeMs,0,profile.flightMs*.5,
   profile.flightMs+80,profile.flightMs+profile.impactMs+1]){
   drawCinematicWeapon(ctx,ctx,entry,age,{reduced});assert.equal(depth,0);
  }
  const audio=synthesizeIceAudio(iceWeaponSoundPlan(profile.sound.impact),{sampleRate:8000});
  assert.ok(audio.channels[0].some(v=>Math.abs(v)>0.001));
 }
 assert.ok(commands>500);
});

// Preserve coverage of the original preview files when the hand uses full-scene art.
import {hasTerrainFront} from './terrainRobotFronts.js';
function archivePreview(id){
 return hasTerrainFront(id)?'/assets/fleet-weapon-fronts/robot-attack/preview/'+id+'.webp':cardPreviewFacePath(id);
}
