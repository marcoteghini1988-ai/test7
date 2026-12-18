import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {NEXT_WEAPON_COLLECTION_CARDS} from './fleetNext/nextDeckLoadout.js';
import {card, cardFacePath, cardPreviewFacePath, cardDisplayFacePath, weaponNextEvolution} from './fleetNext/rules.js';
import {cardTextFields, cardTextSvgContents, localizedCardText} from './cardTextPresentation.js';
import {waterWeaponVariant} from './waterWeaponSpec.js';
import {weaponEffectProfile} from './maglioBattleVisuals.js';

const asset = path => new URL('../public' + path, import.meta.url);
const water = NEXT_WEAPON_COLLECTION_CARDS.filter(c => c.elementId === 'refrigerant');
const entries = new Map(registry.cards.filter(c => c.elementId === 'refrigerant').map(c => [c.id, c]));

test('All thirty Water Robot Attack editions retain their collectible IDs, evolutions, artwork and both languages', () => {
  assert.equal(water.length, 30);
  assert.equal(entries.size, 30);
  assert.equal(new Set(water.map(c => c.weaponFamilyId || c.id)).size, 10);
  for (const definition of water) {
    const {id} = definition;
    const entry = entries.get(id);
    assert.equal(card(id).category, 'Robot Attack');
    assert.equal(entry.rarity, definition.rarita);
    assert.equal(entry.familyId, definition.weaponFamilyId || id);
    const next = weaponNextEvolution(id);
    if (definition.rarita === 'Leggendaria') assert.equal(next, null);
    else assert.equal(next.evolutionOf, id);
    const images = [
      [cardFacePath(id), entry.robotAttack.frontSha256],
      [cardDisplayFacePath(id), entry.robotAttack.baseSha256],
      [archivePreview(id), entry.robotAttack.previewSha256],
    ];
    for (const [path, expected] of images) {
      assert.ok(path.includes('/robot-attack/'), id);
      const bytes = readFileSync(asset(path));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert.equal(createHash('sha256').update(bytes).digest('hex'), expected, id);
    }
    const original = readFileSync(new URL('../' + entry.robotAttack.sourcePath, import.meta.url));
    assert.equal(createHash('sha256').update(original).digest('hex'), entry.robotAttack.sourceSha256);
    for (const suffix of ['.png', '-text-base.png']) {
      assert.equal(existsSync(asset('/assets/fleet-weapon-fronts/' + id + suffix)), false, id);
    }
    for (const lang of ['en', 'it']) {
      const words = localizedCardText(definition, lang);
      assert.equal(words.category, 'ROBOT ATTACK');
      const path = cardTextSvgContents(id, lang).match(/href="([^"]+)"/)[1];
      assert.ok(path.endsWith('/' + lang + '/' + id + '.svg'));
      const layer = readFileSync(asset(path), 'utf8');
      assert.ok(layer.includes('<title>' + words.name + '</title>'));
      assert.ok(words.description);
      assert.equal(cardTextFields(id, lang)[2].text, 'ROBOT ATTACK');
    }
    assert.ok(waterWeaponVariant(id), id);
    assert.equal(weaponEffectProfile(id).kind, entry.kind);
  }
});

// Preserve coverage of the original preview files when the hand uses full-scene art.
import {hasTerrainFront} from './terrainRobotFronts.js';
function archivePreview(id){
 return hasTerrainFront(id)?'/assets/fleet-weapon-fronts/robot-attack/preview/'+id+'.webp':cardPreviewFacePath(id);
}
