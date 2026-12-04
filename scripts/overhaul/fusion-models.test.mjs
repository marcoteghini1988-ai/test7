import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {createSupportA} from '../../src/fleet3dSupportsA.js';
import {createSupportB} from '../../src/fleet3dSupportsB.js';
import {createRisanestroModel} from '../../src/risanestro3dModelOptimized.js';
import {createFusion3D,FUSION_3D_IDS,FUSION_3D_DESIGNS} from '../../src/overhaul/fusion3dModels.js';
function source(T,id,rarity){return id==='N00'?createRisanestroModel(T):createSupportA(T,id,rarity)||createSupportB(T,id,rarity);}
const signatures=new Set();
test('all 169 ordered and repeated pairs: real meshes, finite transforms, independent channels',()=>{
 for(const a of FUSION_3D_IDS)for(const b of FUSION_3D_IDS){
  const m=createFusion3D(T,a,b,source);
  assert(m);assert.equal(m.primaryId,a);assert.equal(m.secondaryId,b);assert.deepEqual(m.abilityChannels,[FUSION_3D_DESIGNS[a].ability,FUSION_3D_DESIGNS[b].ability]);
  let count=0,tris=0; m.group.traverse(o=>{if(o.isMesh){count++; assert(o.geometry.attributes.position.count>3); tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
  assert(count>10&&count<280,`${a}>${b} count ${count}`);assert(tris>700&&tris<280000,`${a}>${b} tris ${tris}`);
  const makeSig=()=>{
   const bb=new T.Box3().setFromObject(m.group),s=bb.getSize(new T.Vector3());assert(s.x>0&&s.y>0&&s.z>0); assert(s.toArray().every(Number.isFinite));assert(Math.max(s.x,s.y,s.z)<8);
   return [count,tris,...s.toArray().map(x=>x.toFixed(5))].join('-');
  };
  m.setTransformation(0);m.update(.1,0);makeSig();m.setTransformation(.55);m.update(.7,{primary:1,secondary:0});makeSig();
  m.setTransformation(1);m.setAbilityIntensity(0,1);m.update(1.2,0);const signature=makeSig();assert(!signatures.has(signature),`${a}>${b} geometry collision`);signatures.add(signature);
  m.setAbilityIntensity(1,0);m.update(2,0);m.dispose();
 }
 assert.equal(signatures.size,169);
});
test('unknown or unsupported model never invents a fusion',()=>{assert.equal(createFusion3D(T,'N00','INVALID',source),null);assert.equal(createFusion3D(T,'R04','C01',source),null);assert.equal(createFusion3D(T,'C01','C01',()=>null),null);});

import {createFleetNextBattle,fuseIndependentSupportWithShip} from '../../src/fleetNext/combat.js';
import {supportModelIdFor} from '../../src/fleetNext/supportCatalog.js';
import {SUPPORT_MAX_LEVEL} from '../../src/fleetNext/supportProgression.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
test('engine resultant fusionModelIds map directly to 169 renderers, with unchanged HP and primary element',()=>{
 for(const a of FUSION_3D_IDS)for(const b of FUSION_3D_IDS){
  const battle=createFleetNextBattle({shipA:'N00',shipB:'C01',levelA:1,levelB:1,deckA:[],deckB:[],supportRosterA:[{id:supportModelIdFor(a),instanceId:'qa-'+a,slot:0,level:SUPPORT_MAX_LEVEL,rarita:'Leggendaria'}],supportRosterB:[],ruleset:HP_SYNC_RULESET,mode:'pvp',seed:88,nowMs:0});
  const side=battle.sides.A,original=side.escorts[0]; original.hp=Math.max(1,original.hp-5);
  const h=original.hp,max=original.maxHp,element=original.element;
  const result=fuseIndependentSupportWithShip(side,b,0);
  assert.equal(result.ok,true,`${a}+${b}: ${result.reason}`);assert.deepEqual(result.fused.fusionModelIds,[a,b]);
  assert.equal(result.fused.hp,h);assert.equal(result.fused.maxHp,max);assert.equal(result.fused.element,element);
  assert.deepEqual(result.fused.supportSkillIds,[FUSION_3D_DESIGNS[a].ability,FUSION_3D_DESIGNS[b].ability]);
  if(a===b)assert.equal(result.fused.supportSkillIds.length,2);
  const model=createFusion3D(T,...result.fused.fusionModelIds,source);assert.equal(model.fusionKey,a+'>'+b);model.dispose();
 }
});
