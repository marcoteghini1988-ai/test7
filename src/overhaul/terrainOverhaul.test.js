import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ELEMENTAL_TERRAIN_CARDS} from '../fleetNext/elementalTerrainCards.js';
import {TERRAIN_OVERHAUL_PROFILES,TERRAIN_OVERHAUL_CARD_IDS,terrainOverhaulProfile,terrainOverhaulTier,terrainOverhaulText,terrainOverhaulFacePath,terrainOverhaulBasePath,terrainOverhaulArtworkPath} from './terrainOverhaul.js';
import {createTerrainScene} from './terrainScene.js';
import {terrainCueSpec,terrainTransitionCue} from './terrainCues.js';
test('30 visual families cover exactly the 120 official permanent Terrain cards without changing effects',()=>{
 assert.equal(TERRAIN_OVERHAUL_PROFILES.length,30);
 assert.equal(new Set(TERRAIN_OVERHAUL_CARD_IDS).size,120);
 assert.deepEqual(TERRAIN_OVERHAUL_CARD_IDS,ELEMENTAL_TERRAIN_CARDS.map(c=>c.id));
 for(const p of TERRAIN_OVERHAUL_PROFILES){
  assert.equal(TERRAIN_OVERHAUL_CARD_IDS.filter(id=>terrainOverhaulProfile(id)===p).length,4);
  assert.equal(p.name,ELEMENTAL_TERRAIN_CARDS.find(c=>c.id===p.key+'-C').name);
 }
 for(const c of ELEMENTAL_TERRAIN_CARDS)for(const locale of ['it','en']){
  const text=terrainOverhaulText(c.id,locale);
  assert.equal(text.attackPercent,c.attackPercent);assert.equal(text.defensePercent,c.defensePercent);
  assert.ok(text.permanent);assert.ok(text.name);assert.ok(text.description);
  assert.match(terrainOverhaulFacePath(c.id,locale),new RegExp('/fronts/'+locale+'/'));
  assert.match(terrainOverhaulFacePath(c.id,locale,true),new RegExp('/preview/'+locale+'/'));
  assert.ok(terrainOverhaulBasePath(c.id));assert.ok(terrainOverhaulArtworkPath(c.id));
 }
 assert.equal(terrainOverhaulProfile('T01'),null);assert.equal(terrainOverhaulText('bogus'),null);assert.equal(terrainOverhaulTier('ET-RADIANT-EQ-L'),3);
});
test('each environment is volumetric, geometrically distinct, bounded and animated',()=>{
 const fingerprints=[];
 for(const p of TERRAIN_OVERHAUL_PROFILES){
  const o=createTerrainScene(T,p.key+'-L');assert.ok(o.scene.isScene);assert.ok(o.camera.isOrthographicCamera);
  o.resize(540,960);o.update(.2);let m=0,vertices=0,indices=0;
  o.scene.traverse(x=>{
   if(x.geometry){m++;vertices+=x.geometry.getAttribute('position')?.count||0;indices+=x.geometry.index?.count||0;}
  });
  assert.ok(m>3);assert.ok(m<145,'bounded scene draw calls');
  assert.ok(vertices>1000);const box=new T.Box3().setFromObject(o.root);
  assert.ok(Number.isFinite(box.max.y)&&box.max.y>0.2);
  const points=o.root.children.find(x=>x.isPoints);assert.ok(points,'animated particles');
  const old=[...points.geometry.attributes.position.array];o.update(3.4);
  assert.notDeepEqual([...points.geometry.attributes.position.array],old);
  const sig=[p.elementId,m,vertices,indices].join(':');fingerprints.push(sig);
  o.dispose();assert.equal(o.scene.children.length,0);
 }
 assert.equal(new Set(fingerprints).size,30);
 assert.equal(createTerrainScene(T,'T01'),null);
});
test('distinct 30 cues are preference-gated and phase-specific',()=>{
 const specs=TERRAIN_OVERHAUL_PROFILES.map(p=>terrainCueSpec(p.key+'-C'));
 assert.equal(new Set(specs.map(s=>JSON.stringify(s))).size,30);
 for(const p of TERRAIN_OVERHAUL_PROFILES){
  const a=terrainCueSpec(p.key+'-C'),b=terrainCueSpec(p.key+'-L','exit');
  assert.notEqual(a.duration,b.duration);assert.ok(a.vibration.length);assert.ok(a.frequency>0);
  assert.deepEqual(terrainTransitionCue(p.key+'-C'),{audio:false,haptic:false});
 }
});
