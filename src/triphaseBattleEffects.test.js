import test from 'node:test';
import assert from 'node:assert/strict';
import {createTriphaseReview, variants, chainCards} from '../scripts/previews/triphase/battle.js';
import {projectMachineBerths} from './fleetNext/battlePresentation.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {fleetWeaponProjectiles, weaponEffectProfile, weaponResolutionMs, weaponShotStartMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {triphaseSamples, TRIPHASE_SAMPLE_RATE} from './triphaseAudio.js';

function play(battle, who, id, pass = false) {
  const defender = battle.sides[who === 'A' ? 'B' : 'A'];
  const target = defender.escorts.find(e => e.hp > 0 && !e.destroyed);
  const index = battle.sides[who].hand.indexOf(id);
  const result = resolvePreparedFleetTurn(battle, who, {pass, cards: index < 0 ? [] : [index],
    targetKind: target ? 'escort' : 'part', targetId: target?.id || 'weapons', partId: 'weapons'}, Date.now());
  assert.equal(result.ok, true, result.reason);
  return result;
}

test('Nine unique presentations driven by one real contact each, from both edges', () => {
  const names = new Set();
  for (const id of variants) for (const who of ['A','B']) {
    let b = createTriphaseReview(id);
    if(who === 'B') { b = play(b, 'A', null, true).battle; b.sides.B.hand = [id]; }
    const r = play(b, who, id), shots = fleetWeaponProjectiles(r.events);
    const impact = r.events.find(e => e.kind === 'impact' && e.independentWeaponShot);
    assert.ok(impact);
    assert.equal(shots.length, impact.weaponContacts.length);
    assert.equal(shots.length, 1);
    const s = shots[0], hit = impact.weaponContacts[0];
    assert.deepEqual([s.cardId, s.targetId, s.actualDamage, s.triphaseChained], [id, hit.id, hit.damage, false]);
    assert.deepEqual([s.triphaseFeeds[0].machineSlot, s.triphaseFeeds[0].cardId], [s.machineSlot, id]);
    assert.equal(weaponLaunchOrigin(s).edge, who === 'A' ? 'player-launch-band' : 'opponent-launch-band');
    const p = weaponEffectProfile(id, s); names.add(p.sequence);
    assert.ok(weaponResolutionMs(r.events,[id]) >= weaponShotStartMs(1)+s.delayMs+p.flightMs+p.impactMs);
    assert.equal(triphaseSamples(p).length, Math.ceil((p.chargeMs/1000 + p.flightMs/1000 + p.impactMs/1000)*TRIPHASE_SAMPLE_RATE));
  }
  assert.equal(names.size, 9);
});

test('The actual upgrade event supplies the link, with a single impact and the same slot for three own turns', () => {
  let b = createTriphaseReview(chainCards[0], true), previous = null;
  for (const id of chainCards) {
    const r = play(b, 'A', id), [s] = fleetWeaponProjectiles(r.events);
    assert.equal(s.cardId, id); assert.equal(s.triphaseChained, !!previous);
    assert.equal(s.machineSlot, 0);
    const upgrade = r.events.find(e => e.kind === 'weapon-sequence-upgrade');
    assert.equal(upgrade?.previousCardId || null, previous);
    assert.equal(fleetWeaponProjectiles(r.events).length, 1);
    previous = id; b = play(r.battle, 'B', null, true).battle;
  }
  assert.equal(b.sides.A.machines.some(m => chainCards.includes(m.sourceCardId)), false);
});

test('A pass emits no shot, an unupgraded I repeats just once, a real defense absorbs contact', () => {
  const id = variants[0], start = createTriphaseReview(id);
  assert.equal(fleetWeaponProjectiles(play(start,'A',id,true).events).length,0);
  let b = play(play(start,'A',id).battle, 'B', null,true).battle;
  let r = play(b,'A',null);
  assert.equal(fleetWeaponProjectiles(r.events)[0].triphaseChained,false);
  b = play(r.battle, 'B', null,true).battle;
  assert.equal(fleetWeaponProjectiles(play(b,'A',null).events).length,0);
  const shield = createTriphaseReview(id), side = shield.sides.B, guard = side.escorts[0];
  side.defenses.push({id:'gen-227',source:'review-shield',hidden:false,untilPly:99});
  side.protections.push({id:'gen-227',source:'review-shield',kind:'protect',target:'escort',escortSlot:guard.slot,remaining:1,untilPly:99});
  r=play(shield,'A',id);
  const shot=fleetWeaponProjectiles(r.events)[0];
  assert.ok(shot.defenseBlocked); assert.equal(shot.fires,false); assert.equal(shot.actualDamage,0);
});

test('A shared shot retains both contributions without duplicating damage under either ordering', () => {
  for (const reverse of [false,true]) {
    const ids=[variants[0],variants[7]]; if(reverse)ids.reverse();
    const [s,...extra] = fleetWeaponProjectiles([{kind:'impact',who:'A',independentWeaponShot:true,
      weaponContributors:ids, weaponChargeContributions:ids.map((cardId,machineSlot)=>({cardId,machineSlot,charge:{chained:false}})),
      weaponContacts:[{kind:'part',id:'weapons',damage:42}],targets:[{kind:'part',id:'weapons',damage:42}]}]);
    assert.equal(extra.length,0); assert.equal(s.cardId,variants[7]);assert.equal(s.actualDamage,42);
    assert.deepEqual(s.triphaseFeeds.map(c=>c.cardId),ids);
  }
});

test('Saved replays can recover the card and slot from the charge event, and never infer a missing chain', () => {
  const id = variants[4], hit = {kind:'part',id:'weapons',damage:15};
  const impact = {kind:'impact',who:'A',independentWeaponShot:true,weaponContributors:[id],targets:[hit]};
  const charge = {kind:'weapon-sequence',who:'A',cardId:id,machineSlot:1,machineId:'saved',chained:true};
  const [chained] = fleetWeaponProjectiles([charge,impact]), [old] = fleetWeaponProjectiles([impact]);
  assert.equal(chained.triphaseChained,true);assert.equal(chained.machineSlot,1);assert.equal(chained.machineId,'saved');
  assert.equal(old.triphaseChained,false);assert.equal(old.actualDamage,15);
});

test('Preparing a chained card replaces its predecessor visually, including when both berths are occupied', () => {
  for (const slot of [0,1]) {
    const start=createTriphaseReview(chainCards[0],true);
    const spare={id:'spare',sourceCardId:'weapon-confirmed-metallic-slitta',name:'Spare',hp:1,maxHp:1,
      slot:1-slot,untilPly:99,deployedPly:-2,power:0};
    start.sides.A.machines=[spare];
    let b=play(start,'A',chainCards[0]).battle;
    for(const id of chainCards.slice(1)) {
      b=play(b,'B',null,true).battle;
      const berths=projectMachineBerths(b.sides.A,[id],b.ply), r=play(b,'A',id);
      assert.equal(berths[slot].id,id);assert.ok(berths[slot].pending);
      assert.equal(berths[1-slot].id,'spare');
      assert.equal(r.events.find(e=>e.kind==='weapon-sequence-upgrade').machineSlot,slot);
      b=r.battle;
    }
  }
});
