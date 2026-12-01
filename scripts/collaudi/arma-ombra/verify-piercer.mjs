import assert from 'node:assert/strict';
import {makeShadowMatch} from './perforatore.js';
import {ANTILIGHT_VARIANTS as variants} from '../../../src/antilightPiercerSpec.js';
import {resolvePreparedFleetTurn,autoFleetTurn} from '../../../src/fleetNext/combat.js';
import {fleetWeaponProjectiles,weaponEffectProfile} from '../../../src/maglioBattleVisuals.js';
import {shadowCardText} from '../../../src/antilightCardText.js';
import {antilightHaptics,antilightWave} from '../../../src/antilightAudio.js';
let b=makeShadowMatch(3000),now=3000;
const audit=[];
for(const v of variants){
 for(const who of ['A','B']){
  const side=b.sides[who],enemy=who==='A'?'B':'A';
  const escort=b.sides[enemy].escorts[1];
  const choice=who==='A'?{cards:[side.hand.indexOf(v.id)],pass:true,targetKind:'escort',targetId:escort.id,partId:'weapons'}:autoFleetTurn(b,'B');
  const r=resolvePreparedFleetTurn(b,who,choice,now+=5000);
  assert.ok(r.ok,r.reason);
  const hits=fleetWeaponProjectiles(r.events);
  for(const hit of hits){
    const definition=shadowCardText(hit.cardId),profile=weaponEffectProfile(hit.cardId,hit);
    assert.ok(definition);assert.equal(profile.kind,'antilight-needle');
    assert.equal(hits.length,1);assert.equal(profile.approved,true);
    const before=b.sides[enemy].escorts.find(x=>x.id===hit.targetId);
    const after=r.battle.sides[enemy].escorts.find(x=>x.id===hit.targetId);
    assert.equal(before.hp-after.hp,hit.actualDamage);
    assert.equal(hit.actualDamage,hit.defenseBlocked?0:definition.damage);
    if(hit.defenseBlocked)assert.ok(r.events.some(x=>x.kind==='block'&&x.sourceWeaponCardId===hit.cardId));
    audit.push({who,id:hit.cardId,rarity:definition.rarity,damage:hit.actualDamage,blocked:hit.defenseBlocked,target:before.name,before:before.hp,after:after.hp});
  }
  b=r.battle;
 }
}
assert.deepEqual(audit.map(x=>x.damage),[11,0,28,66,93]);
assert.equal(audit.filter(x=>x.blocked).length,1);
for(const v of variants)for(const phase of ['charge','fire','impact','block']){
  const pcm=antilightWave(phase,v.tier,24000);
  assert.ok(pcm.some(x=>Math.abs(x)>.1));assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
  assert.ok(antilightHaptics(phase,v.tier).length);
}
// Mirrored sides, a prevented launch, an exposed mother and a live shield.
for(const v of variants)for(const who of ['A','B'])for(const mode of ['clear','shield','disabled']){
 let state=makeShadowMatch(3000);state.turn=who;
 const enemy=who==='A'?'B':'A',side=state.sides[who],target=state.sides[enemy];
 side.hand=[v.id];target.escorts=[];target.protections=[];target.defenses=[];
 if(mode==='shield'){
  const source='review-test-defense';target.defenses=[{id:'gen-227',source,hidden:false,untilPly:6}];
  target.protections=[{id:'gen-227',source,kind:'protect',target:'part',partId:'weapons',remaining:1,untilPly:6}];
 }
 if(mode==='disabled')side.fireDisabledUntil=state.ply+4;
 const r=resolvePreparedFleetTurn(state,who,{cards:[0],targetKind:'part',targetId:'weapons',partId:'weapons',pass:true},3500);
 assert.ok(r.ok,r.reason);
 const shots=fleetWeaponProjectiles(r.events);
 assert.equal(shots.length,1);const hit=shots[0];
 assert.equal(!!hit.defenseBlocked,mode==='shield');assert.equal(hit.fires,mode==='clear');
 if(mode!=='clear')assert.equal(hit.actualDamage,0);
}
console.log('Verified four Piercers, the shield block, mirrored sides and disabled launches.');
