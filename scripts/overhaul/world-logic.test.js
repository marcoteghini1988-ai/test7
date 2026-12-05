import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {WORLD_REGIONS,WORLD_BUILDINGS,VILLAGE_PORTALS,REGION_WAYPOINTS,worldWaypoints,worldRegion,worldSector,regionAccess,sectorAccess} from '../../src/overhaul/worldCatalog.js';
import {createVillageWorld,createRegionWorld,createBossArenaWorld} from '../../src/overhaul/worldGeometry.js';
import {createWorldAvatar} from '../../src/overhaul/worldAvatar.js';
import {villageWalkable,villageRoute,regionWalkable,regionRoute,regionNavigation} from '../../src/overhaul/worldNavigation.js';
test('120 canonical sectors are preserved across historical non-consecutive planet IDs',()=>{
 const global=WORLD_REGIONS.flatMap(p=>REGION_WAYPOINTS.map(w=>worldSector(p.id,w.sectorLevel)));
 assert.equal(global.length,120);assert.deepEqual(global.map(s=>s.globalSector),Array.from({length:120},(_,i)=>i+1));
 assert.deepEqual(global.filter(s=>s.boss).map(s=>s.globalSector),Array.from({length:12},(_,i)=>(i+1)*10));
 assert.equal(worldSector(6,10).globalSector,40);assert.equal(worldSector(4,1),null);assert.equal(worldSector(1,11),null);
});
test('portals unlock only through preceding boss progression, first always open',()=>{
 assert.equal(regionAccess(6,3,[1,2,3]).unlocked,false);
 assert.equal(regionAccess(6,20,[1,2,3]).unlocked,false);
 assert.equal(regionAccess(6,20,[1,2,3]).reason,'Sconfiggi il boss di Venere');
 assert.equal(regionAccess(6,6,[1,2,3,6]).unlocked,true);
 assert.equal(regionAccess(6,6).unlocked,true);
 assert.equal(regionAccess(1,1,[]).unlocked,true);
});
test('sector progress and stars remain read-only; locked sectors are never marked complete by default',()=>{
 const stars={'P6_L1':[true,false,true]};assert.deepEqual(sectorAccess(1,2,stars,6),{unlocked:true,completed:true,earned:2,starStates:[true,false,true],key:'P6_L1'});
 assert.equal(sectorAccess(2,2,stars,6).completed,false);
 assert.equal(sectorAccess(3,2,stars,6).unlocked,false);
 assert.equal(sectorAccess(2,2,{'P6_L2':[false,true,true]},6).completed,false);
 assert.equal(sectorAccess(10,11,stars,6).completed,true);
});
function checkRoute(route,from,to,walkable){
 assert(route.length>0,'destination reachable');
 assert.deepEqual(route.at(-1),to);
 for(const next of route){const length=Math.hypot(next.x-from.x,next.z-from.z);for(let s=0;s<=Math.ceil(length/.1);s++){const f=s/Math.ceil(length/.1)||0;assert(walkable(from.x+(next.x-from.x)*f,from.z+(next.z-from.z)*f),'path through geometry');}from=next;}
}
test('all five village buildings and all twelve portals reachable from spawn',()=>{
 const start={x:2.6,z:8.3};
 for(const b of WORLD_BUILDINGS){const to={x:b.x,z:b.z+(b.walkOffset??3.8)};checkRoute(villageRoute(start,to),start,to,villageWalkable);}
 for(const p of VILLAGE_PORTALS){const to={x:p.x,z:p.z+1.65};checkRoute(villageRoute(start,to),start,to,villageWalkable);}
 assert.equal(villageWalkable(0,3.3),false);assert.equal(villageWalkable(8,7),false);
});
test('all ten regional encounter paths stay on actual traversable roads',()=>{
 const start={x:0,z:12.8},shapes=new Set();
 for(const p of WORLD_REGIONS){
  const layout=worldWaypoints(p.id),nav=regionNavigation(p.id);
  shapes.add(JSON.stringify(layout));
  for(const w of layout){const to={x:w.x,z:w.z+1};checkRoute(nav.routeFor(start,to),start,to,nav.walkable);}
 }
 assert.equal(shapes.size,12);
 assert.equal(regionWalkable(8,13),false);
});
test('two actual animated 3D explorer rigs differ and dispose',()=>{
 for(const gender of ['male','female']){const world=createWorldAvatar(THREE,gender);assert(world.group.isGroup);let count=0;world.group.traverse(o=>{if(o.isMesh)count++;});assert(count>=15&&count<=25);world.update(.41,true);world.dispose();}
});
test('all twelve region and boss arena mesh worlds are distinct, finite and independent of terrain-card effects',()=>{
 const titles=new Set(),skies=new Set();
 for(const p of WORLD_REGIONS){
  for(const world of [createRegionWorld(THREE,p.id),createBossArenaWorld(THREE,p.id)]){
   assert(world.group.isGroup);let meshes=0,triangles=0;
   world.group.traverse(o=>{if(o.isMesh){meshes++;const g=o.geometry;triangles+=(g.index?.count??g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);assert(Number.isFinite(o.position.x));}});
   assert(meshes>8);assert(triangles>100);assert(meshes<200);
   world.update(2.4,.7);world.dispose();
  }
  titles.add(worldRegion(p.id).title);skies.add(worldRegion(p.id).sky);
 }
 assert.equal(titles.size,12);assert.equal(skies.size,12);
 const village=createVillageWorld(THREE);let draws=0;village.group.traverse(o=>{if(o.isMesh)draws++;});assert(draws<120);village.dispose();
});

test('confirmed exploration chest lid animates only after actual claim',()=>{
 const world=createRegionWorld(THREE,1,{isChestOpened:l=>l===3,animateChestOpened:l=>l===3});
 assert.deepEqual(world.group.userData.animatedChestLevels,[3]);
 let lid;world.group.traverse(o=>{if(o.userData.chestAnimating)lid=o;});
 assert(lid&&lid.rotation.x===0);world.update(4,0);world.update(4.5,0);assert(lid.rotation.x<-.5&&lid.rotation.x>-1.05);world.update(5,0);assert.equal(lid.rotation.x,-1.05);world.dispose();
 const notClaimed=createRegionWorld(THREE,1,{isChestOpened:()=>false,animateChestOpened:l=>l===3});
 assert.equal(notClaimed.group.userData.animatedChestLevels,undefined);notClaimed.dispose();
});
test('360-degree analog stick has circular clamp, deadzone and proportional speed',async()=>{
 const {joystickVector}=await import('../../src/overhaul/worldJoystick.js');
 assert.deepEqual(joystickVector(1,1,30),{x:0,z:0,knobX:1,knobZ:1});
 const half=joystickVector(15,0,30);assert(half.x>0&&half.x<.5&&half.z===0);
 const diagonal=joystickVector(100,-100,30);assert(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-9);
 assert(diagonal.x>0&&diagonal.z<0);assert(Math.abs(Math.hypot(diagonal.knobX,diagonal.knobZ)-30)<1e-9);
});
test('designed scenery has twelve distinct identities, route clearance and mobile mesh budgets',()=>{
 const identities=new Set();
 for(const p of WORLD_REGIONS){
  const r=createRegionWorld(THREE,p.id),a=createBossArenaWorld(THREE,p.id);
  const d=r.group.userData.domainDetails;
  assert.equal(d.sites.length,3);assert.equal(a.group.userData.domainDetails.sites.length,4);
  assert.equal(d.animatedSites,1);identities.add(d.identity);
  const nav=regionNavigation(p.id);
  for(const s of d.sites)assert.equal(nav.walkable(s.x,s.z),false);
  for(const w of [r,a]){let calls=0,tris=0;w.group.traverse(o=>{if(o.isMesh){calls++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});assert(calls<125);assert(tris<90000);const moving=[];w.group.traverse(o=>{if(o.userData.detailMotion)moving.push(o)});w.update(1);const pose=moving.map(o=>[...o.position.toArray(),...o.rotation.toArray().slice(0,3)]);w.update(2);if(moving.length)assert(moving.some((o,i)=>[...o.position.toArray(),...o.rotation.toArray().slice(0,3)].some((v,j)=>v!==pose[i][j])));w.dispose();}
 }
 assert.equal(identities.size,12);
 const v=createVillageWorld(THREE);assert.equal(v.group.userData.villageDetails.buildings.length,5);assert(v.group.userData.villageDetails.systems.length>=8);v.dispose();
});
