import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {worldRegion,WORLD_REGIONS,worldWaypoints} from '../../../src/overhaul/worldCatalog.js';
import {createRegionWorld} from '../../../src/overhaul/worldGeometry.js';
import {createBossArenaWorld} from '../../../src/overhaul/worldBossArenas.js';
import {upgradeRegionVisuals,REGION_VISUAL_IDENTITIES} from '../../../src/overhaul/regionVisualUpgrade.js';
import {regionNavigation} from '../../../src/overhaul/worldNavigation.js';
import {createHash} from 'node:crypto';

const hash=(data)=>createHash('sha256').update(data).digest('hex');
function validate(world,id,arena){
 const detail=world.group.userData.regionVisualUpgrade;
 assert.equal(detail.biome,worldRegion(id).biome);assert.equal(detail.arena,arena);
 assert.ok(detail.groundSurfaces>0);assert.ok(detail.drawBatches>1);assert.ok(detail.landmarks>=8);assert.ok(detail.upgradedSilhouettes>0||['ionic','clock','solar','prismatic'].includes(detail.biome));
 let maps=[],meshCount=0,instanced=0,points=null;
 world.group.traverse(o=>{
  if(o.isMesh){meshCount++;assert.ok(o.geometry.attributes.position.count>0);if(o.isInstancedMesh){instanced+=o.count;assert.ok(o.boundingSphere||o.geometry.boundingSphere);}}
  if(o.isPoints&&o.name.startsWith('Volumetric'))points=o;
  if(o.material?.map?.isDataTexture&&o.material.map.image.width===512)maps.push(o.material.map);
 });
 assert.ok(meshCount>=10);assert.ok(instanced>=100);assert.ok(points);assert.equal(maps.length,1);
 const old=points.geometry.attributes.position.array.slice();world.update(4.25);
 assert.notDeepEqual(points.geometry.attributes.position.array,old);assert.ok(points.geometry.attributes.position.array.every(Number.isFinite));
 return hash(maps[0].image.data);
}
test('All 12 PBR environments have unique 512 px ground textures; distinct biome geometry and animation; preserve navigation',()=>{
 assert.equal(WORLD_REGIONS.length,12);assert.equal(Object.keys(REGION_VISUAL_IDENTITIES).length,12);
 const signatures=new Set();
 for(const p of WORLD_REGIONS){
  const path=JSON.stringify(worldWaypoints(p.id)),navigation=regionNavigation(p.id);
  const world=upgradeRegionVisuals(T,createRegionWorld(T,p.id),p.id);assert.equal(upgradeRegionVisuals(T,world,p.id),world);
  const signature=validate(world,p.id,false);assert.ok(!signatures.has(signature));signatures.add(signature);
  assert.equal(JSON.stringify(worldWaypoints(p.id)),path);
  for(const waypoint of worldWaypoints(p.id))assert.ok(navigation.walkable(waypoint.x,waypoint.z));
  world.dispose();world.dispose();
  const arena=createBossArenaWorld(T,p.id);assert.equal(validate(arena,p.id,true),signature);arena.dispose();arena.dispose();
 }
 assert.equal(signatures.size,12);
});
test('External official boss model and its PBR materials are untouched',()=>{
 const group=new T.Group(),external=new T.Group();external.userData.worldExternal=true;
 const m=new T.MeshStandardMaterial({color:'#486a71'}),g=new T.BoxGeometry(1,1,1);external.add(new T.Mesh(g,m));group.add(external);
 const world={group,update(){},dispose(){}};upgradeRegionVisuals(T,world,1);
 assert.equal(m.map,null);assert.equal(external.children[0].geometry,g);assert.equal(external.children[0].material,m);
 world.dispose();m.dispose();g.dispose();
});
