import {hasSingleShotFront} from './singleShotFronts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import {card, cardFacePath, cardPreviewFacePath, cardDisplayFacePath, weaponNextEvolution} from './fleetNext/rules.js';
import {NEXT_WEAPON_COLLECTION_CARDS} from './fleetNext/nextDeckLoadout.js';
import {localizedCardText, cardTextSvgContents} from './cardTextPresentation.js';
import {weaponEffectProfile} from './maglioBattleVisuals.js';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};

const cards = NEXT_WEAPON_COLLECTION_CARDS.filter(def => def.elementId === 'ionic');
const rows = new Map(registry.cards.filter(row => row.elementId === 'ionic').map(row => [row.id, row]));
const disk = path => new URL('../public' + path, import.meta.url);

test('the 40 collectible Lightning cards load the approved HD art, hand previews and both languages', () => {
  assert.equal(cards.length, 40);
  assert.equal(rows.size, 40);
  assert.equal(new Set(cards.map(def => def.weaponFamilyId || def.id)).size, 13);
  for (const def of cards) {
    const {id} = def;
    const entry = rows.get(id);
    assert.equal(entry.familyId, def.weaponFamilyId || id);
    assert.equal(card(id).category, 'Robot Attack');
    assert.equal(entry.rarity, def.rarita);
    // The original paired preview remains available for compatibility.
    const preview=hasSingleShotFront(id)?
     '/assets/fleet-weapon-fronts/robot-attack/preview/'+id+'.webp':cardPreviewFacePath(id);
    for (const [path, expected] of [
      [cardFacePath(id), entry.robotAttack.frontSha256],
      [cardDisplayFacePath(id), entry.robotAttack.baseSha256],
      [preview, entry.robotAttack.previewSha256]
    ]) {
      assert.ok(path.includes('/robot-attack/'), id);
      assert.equal(createHash('sha256').update(readFileSync(disk(path))).digest('hex'), expected, id);
    }
    for (const locale of ['en', 'it']) {
      const words = localizedCardText(def, locale);
      assert.equal(words.category, 'ROBOT ATTACK');
      const path = cardTextSvgContents(id, locale).match(/href="([^"]+)"/)[1];
      assert.ok(path.endsWith('/' + locale + '/' + id + '.svg'));
      const svg = readFileSync(disk(path), 'utf8');
      assert.ok(words.description && svg.includes('<title>' + words.name + '</title>'), id);
    }
    assert.equal(existsSync(disk('/assets/fleet-weapon-fronts/' + id + '.png')), false);
    assert.equal(existsSync(disk('/assets/fleet-weapon-fronts/' + id + '-text-base.png')), false);
    assert.equal(existsSync(disk('/assets/fleet-weapon-fronts-red/' + id + '.png')), false);
    const next = weaponNextEvolution(id);
    if (def.rarita === 'Leggendaria') assert.equal(next, null);
    else assert.equal(next.evolutionOf, id);
  }
});

test('all 40 Lightning variants use the battle effect approved in the catalog', () => {
  for (const {id} of cards) {
    const profile = weaponEffectProfile(id);
    assert.ok(profile?.approved, id);
    assert.equal(profile.kind, rows.get(id).kind, id);
  }
});
