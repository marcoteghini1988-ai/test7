import test from 'node:test';
import assert from 'node:assert/strict';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {CURRENT_WEAPON_CARDS} from './fleetNext/weaponRarityEvolutions.js';
import {weaponEffectProfile, fleetWeaponProjectiles, weaponResolutionMs, weaponShotStartMs} from './maglioBattleVisuals.js';
import {weaponLaunchOrigin, weaponFlightFrame} from './weaponKinematics.js';
import {cinematicStyle} from './weaponCinematicStyle.js';
import {weaponImpactHullFrame} from './weaponHullImpacts.js';
import {metalWeaponSoundPlan} from './metalWeaponSounds.js';
import {weaponHapticPattern} from './weaponHaptics.js';
import {createProjectileCamera, worldPointToBoard} from './maglioProjectile3D.js';
import {metalRobotKind, RIVET, IMPACTOR, SHELL} from './metalRobotSpec.js';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type: 'json'};

const cards = CURRENT_WEAPON_CARDS.filter(c => metalRobotKind(c.id));
const first = kind => cards.find(c => metalRobotKind(c.id) === kind).id;

function play(battle, who = 'A', indices = [0]) {
  battle.turn = who;
  const result = resolvePreparedFleetTurn(battle, who, {cards: indices, pass: true, partId: 'weapons'}, Date.now());
  assert.ok(result.ok, result.reason);
  return {events: result.events, hits: fleetWeaponProjectiles(result.events).filter(s => metalRobotKind(s.cardId))};
}

test('All eleven Metal variants render the real hits, from either edge and either slot', () => {
  assert.equal(cards.length, 11);
  const camera = createProjectileCamera();
  const motifs = new Set();
  for (const {id} of cards) for (const who of ['A','B']) for (const slot of [0,1]) {
    const kind = metalRobotKind(id);
    assert.equal(registry.cards.find(c => c.id === id).kind, kind);
    const {events, hits} = play(createMaglioReviewBattle({cardId: id, slot, supports: true}), who);
    const impacts = events.find(e => e.cardId === id && e.impacts).impacts;
    assert.equal(hits.length, kind === RIVET ? 3 : 1);
    assert.deepEqual(hits.map(h => [h.targetId,h.actualDamage]), impacts.map(h => [h.targetId,h.actualDamage]));
    for (const shot of hits) {
      const profile = weaponEffectProfile(id, shot);
      motifs.add(cinematicStyle(profile).motif);
      assert.equal(shot.machineSlot, slot);
      for (const phase of ['fire','impact','block']) {
        assert.ok(metalWeaponSoundPlan(profile.sound[phase]).layers.length);
        assert.ok(weaponHapticPattern(kind, phase, profile.tier).length);
      }
      const origin = weaponLaunchOrigin(shot);
      assert.ok(who === 'A' ? origin.y > 800 : origin.y < 0);
      const target = {x: 83, y: who === 'A' ? 115 : 475};
      const frame = weaponFlightFrame(origin, target, 1, camera, 0, {shot, kind});
      const point = worldPointToBoard(frame.nose, camera);
      assert.ok(Math.hypot(point.x - target.x, point.y - target.y) < .001);
      assert.ok(weaponResolutionMs(events, [id]) >= weaponShotStartMs(1) + shot.delayMs + profile.flightMs + profile.impactMs);
    }
  }
  assert.equal(motifs.size, 11);
});

test('Arqevrasto follows playable nominal damage, including old replays and both Commander thresholds', () => {
  for (const {id} of cards.filter(c => metalRobotKind(c.id) === IMPACTOR)) {
    for (const [hp, commander, expected] of [
      [760,'ex-c03-01',0], [750,'ex-c03-01',1], [510,'ex-c03-01',1],
      [500,'ex-c03-01',2], [490,null,0], [450,'ex-c02-01',0]
    ]) {
      const b = createMaglioReviewBattle({cardId: id, shipA: 'C03'});
      const side = b.sides.A;
      side.ships[0].maxHp = 1000;
      side.ships[0].hp = hp;
      if (commander) side.commander = {id: commander, untilPly: 4};
      const [hit] = play(b).hits;
      if (expected) assert.equal(hit.characterCardId, commander);
      assert.equal(weaponEffectProfile(id, hit).boost, expected);
      const replay = {pattern: hit.pattern, nominalDamage: hit.nominalDamage, actualDamage: 0};
      assert.equal(weaponEffectProfile(id, replay).boost, expected);
    }
  }
});

test('An inhibited launch, a shield intercept and a repeated target produce distinct outcomes', () => {
  for (const {id} of cards) {
    const suppressed = play(createMaglioReviewBattle({cardId: id, blocked: true}));
    assert.equal(suppressed.hits.length, 0);
    const {hits} = play(createMaglioReviewBattle({cardId: id, withDefense: true}));
    const [stopped, ...rest] = hits;
    assert.equal(stopped.actualDamage, 0);
    assert.ok(stopped.defenseBlocked);
    const profile = weaponEffectProfile(id, stopped);
    assert.equal(weaponImpactHullFrame(profile, stopped, 55).thrust, 0);
    assert.equal(rest.length, profile.kind === RIVET ? 2 : 0);
    assert.ok(rest.every(s => s.targetId === stopped.targetId && s.actualDamage > 0));
  }
  const battle = createMaglioReviewBattle({cardId: first(RIVET)});
  battle.sides.A.hand[1] = first(SHELL);
  const {hits} = play(battle, 'A', [0, 1]);
  assert.equal(hits.length, 4);
  const last = hits.at(-1), preceding = hits.filter(s => s.cardId !== last.cardId);
  const next = hits.find(s => s.cardId === last.cardId);
  const charging = next.delayMs - weaponEffectProfile(next.cardId, next).chargeMs;
  assert.ok(preceding.every(s => {
    const p = weaponEffectProfile(s.cardId, s);
    return s.delayMs + p.flightMs + p.impactMs <= charging;
  }));
});
