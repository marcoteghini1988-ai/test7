import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {STARTER_MOTHERS,STARTER_MOTHER_IDS,STARTER_MOTHER_BY_ID,starterMotherDefinition,starterMotherStats,
 starterMotherGeneratorProfile,starterMotherStrategicTimers,starterMotherPotential,STARTER_MOTHER_REPAIR_MINUTES} from '../../src/overhaul/starterMotherData.js';
import {createStarterMotherModel} from '../../src/overhaul/starterMotherModels.js';
import {starterMotherBattleArt,starterMotherCardAsset,starterMotherCardBase,starterMotherIllustration} from '../../src/overhaul/starterMotherArt.js';
import {FLEET_ELEMENTS,elementalRelation} from '../../src/fleetNext/elementalAffinities.js';
import {OFFICIAL_BOSS_MOTHER_SHIPS} from '../../src/officialBossMotherShips.js';
test('three new Common starters are separate from all twelve bosses',()=>{
 assert.deepEqual(STARTER_MOTHER_IDS,['S01','S02','S03']);
 assert.equal(new Set(Object.values(OFFICIAL_BOSS_MOTHER_SHIPS)).size,12);
 for(const p of STARTER_MOTHERS){
  assert.equal(p.rarity,'Comune');assert.equal(p.boss,false);assert(!Object.values(OFFICIAL_BOSS_MOTHER_SHIPS).includes(p.id));
  assert.equal(starterMotherStats(p.id,1),null);assert.equal(starterMotherStats(p.id,'Leggendaria'),null);
  assert.equal(STARTER_MOTHER_BY_ID[p.id],p);assert(FLEET_ELEMENTS[p.elementId]);
 }
 assert.equal(starterMotherDefinition('N00'),null);
});
test('closed elemental starter triangle has one advantage and one disadvantage each',()=>{
 const ids=STARTER_MOTHERS.map(p=>p.elementId);
 for(const x of ids){const relations=ids.filter(y=>x!==y).map(y=>elementalRelation(x,y)).sort();assert.deepEqual(relations,[-1,1]);}
 assert.equal(elementalRelation('plasma','cryogenic'),1);
 assert.equal(elementalRelation('cryogenic','refrigerant'),1);
 assert.equal(elementalRelation('refrigerant','plasma'),1);
});
test('provisional base potentials balanced within 3%, distinct strategic roles and repair times',()=>{
 const values=STARTER_MOTHERS.map(starterMotherPotential);
 assert(Math.max(...values)/Math.min(...values)<1.03);
 assert.deepEqual(STARTER_MOTHER_REPAIR_MINUTES,{S01:3,S02:5,S03:4});
 assert(STARTER_MOTHERS[0].attackPower>STARTER_MOTHERS[2].attackPower);
 assert(STARTER_MOTHERS[1].maxHp>STARTER_MOTHERS[2].maxHp);
 assert(STARTER_MOTHERS[1].defensePercent>STARTER_MOTHERS[0].defensePercent);
});
test('energy costs and damage align with existing generator and component semantics',()=>{
 for(const p of STARTER_MOTHERS){
  const g=starterMotherGeneratorProfile(p.id),s=starterMotherStats(p.id),t=starterMotherStrategicTimers(p.id);
  assert.equal(g.quick.physicalCards,2);assert.equal(g.heavy.physicalCards,4);
  assert.equal(p.quickDamage,Math.round(s.maxHp*g.quick.maxHpPercent/100));
  assert.equal(p.heavyDamage,Math.round(s.maxHp*g.heavy.maxHpPercent/100));
  assert(g.heavy.coolingOwnTurns>=2);
  assert.equal(Math.max(...Object.values(t)),210);assert.equal(new Set(Object.values(t)).size,3);
  assert(p.heavyDamage>p.quickDamage);
 }
});
test('actual articulated PBR meshes have fixed world orientation and finite geometry',()=>{
 const dims=[];
 for(const id of STARTER_MOTHER_IDS){
  const m=createStarterMotherModel(THREE,id);assert(m.group.isGroup);
  let meshes=0,triangles=0;const parts=[];
  m.group.traverse(o=>{if(o.isMesh){meshes++;assert(o.material.isMeshPhysicalMaterial);triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;assert(!o.isSprite);}else if(o.isGroup)parts.push(o);});
  assert(meshes>=25&&meshes<=60);assert(triangles>8000&&triangles<40000);
  const b=new THREE.Box3().setFromObject(m.group),size=b.getSize(new THREE.Vector3());dims.push(size.toArray());
  assert(size.toArray().every(x=>Number.isFinite(x)&&x>1));
  const initial=m.group.quaternion.toArray(),before=parts.map(x=>x.rotation.toArray().slice(0,3));
  m.update(2.4,.85);assert.deepEqual(m.group.quaternion.toArray(),initial);
  assert(parts.some((x,i)=>x.rotation.toArray().slice(0,3).some((v,j)=>v!==before[i][j])));
  m.dispose();
 }
 assert.equal(new Set(dims.map(JSON.stringify)).size,3);
 assert.equal(createStarterMotherModel(THREE,'S01','Rara'),null);
});
test('locale-specific card and transparent battle fallback path API does not collide with boss assets',()=>{
 for(const id of STARTER_MOTHER_IDS){
  assert.equal(starterMotherBattleArt(id,'player'),'/assets/starter-mothers/'+id+'/rear.webp');
  assert.equal(starterMotherBattleArt(id,'enemy'),'/assets/starter-mothers/'+id+'/front.webp');
  assert.equal(starterMotherCardAsset(id,'it'),'/assets/starter-mothers/'+id+'/card-it.webp');
  assert.equal(starterMotherCardAsset(id,'en'),'/assets/starter-mothers/'+id+'/card-en.webp');
  assert.equal(starterMotherCardBase(id),'/assets/starter-mothers/'+id+'/card-text-base.webp');
  assert.equal(starterMotherIllustration(id),'/assets/starter-mothers/'+id+'/illustration.webp');
 }
 assert.equal(starterMotherCardAsset('L04'),null);
});
