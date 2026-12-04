import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {eclipseArt,eclipseLines} from './fleetNext/sacrificialEclipse.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

test('L01 uses the approved Legendary Light card and matching views on either side and in fusion',()=>{
 const unit=supportDefinition('support-model-l01');
 assert.equal(unit.visualPlaceholder,false);
 assert.equal(unit.rarita,'Leggendaria');
 assert.equal(unit.elementId,'radiant');
 assert.equal(unit.visual,eclipseArt(unit.rarita,'front'));
 for(const view of ['base','rear','front'])assert.ok(existsSync('public'+eclipseArt(unit.rarita,view)));
 for(const [side,view] of [['player','rear'],['enemy','front']]){
  const art=eclipseArt(unit.rarita,view);
  assert.equal(escortArtwork(unit,side),art);
  assert.equal(fusedEscortArtwork({shipModelId:'E03',fused:true,fusionModelIds:['E03','L01']},side),art);
 }
 for(const it of [true,false])assert.match(eclipseLines(it).join(' '),/30.*80%.*25%/);
});
