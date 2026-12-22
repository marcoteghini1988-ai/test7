import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial} from 'three';
import {vespaWear,createVespaWear} from './overhaul/vespaWear.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {officialMachineModelPath,guardianEchoModelPath,streamedMachineFile,RELEASE_MACHINE_FILES} from './overhaul/officialMachineModels.js';
const rarities=['Comune','Rara','Epica','Leggendaria'];
const hashes=['4b89a36ee5d7da8400fcb760453ae3c7dc8de928c739e0abaf9b6190bed8bcae','2fc2818ed58bf92b7fabead99c634f910e3ea656fd8ea6caf345ff58b41d3ec6','de5ac0ce6caf85a102d93f9d3b0fb6b8f54739d3788c106801dce20535677691','e71aca019cb040dd72a6171386c3f0142a01410b08b44ffde7009dc9252e803e'];
test('Vespa wear follows genuine battle HP of both fighters',()=>{
 for(const rarity of rarities){
  const battle=createFleetNextBattle({shipA:'C02',shipB:'C02',raritaA:rarity,raritaB:rarity,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
  for(const s of Object.values(battle.sides)){const m=s.ships[0];for(const hp of [100,75,50,25,0,100])assert.equal(vespaWear('mother',m.id,m.rarita,m.maxHp*hp/100,m.maxHp),1-hp/100)}
 }
 assert.equal(vespaWear('support','C02','Comune',0,100),null);
 assert.equal(vespaWear('mother','C01','Comune',0,100),null);
});
test('Vespa damage is independent and repair returns the exact surface',()=>{
 const base=new MeshStandardMaterial({roughness:.64,metalness:.12}),group=new Group();
 group.add(new Mesh(new BoxGeometry(),base));const other=group.clone(),a=createVespaWear(group),b=createVespaWear(other);
 for(const level of [.25,.5,.75,1]){a.update(level);assert.ok(group.children[0].material.color.r<base.color.r);assert.equal(other.children[0].material.color.r,1)}
 b.update(.75);a.update(0);assert.deepEqual(group.children[0].material.color,base.color);assert.equal(group.children[0].material.roughness,.64);assert.ok(other.children[0].material.color.r<1);
 a.dispose();b.dispose();
});
test('All four exact new meshes stream only in light release and Guardian/Support remain original',()=>{
 for(let i=0;i<rarities.length;i++){
  const rarity=rarities[i],file='vespa-to3d/C02-'+rarity+'.glb',bytes=readFileSync('public/world2475/assets/'+file);
  assert.equal(bytes.subarray(0,4).toString(),'glTF');assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[i]);
  assert.ok(officialMachineModelPath('mother','C02',rarity).endsWith('/'+file)); assert.ok(RELEASE_MACHINE_FILES.includes(file)); assert.ok(streamedMachineFile(file,true)); assert.ok(!streamedMachineFile(file,false));
  assert.ok(officialMachineModelPath('support','C02',rarity).includes('support-art-compact/'));
 }
 assert.equal(guardianEchoModelPath('C02'),'/world2475/assets/mother-art-compact/C02-Leggendaria.glb');
 assert.ok(RELEASE_MACHINE_FILES.includes('mother-art-compact/C02-Leggendaria.glb'));
});
test('Smoke at first frame tolerates negative RAF time and stops when fully destroyed',()=>{
 const group=new Group();group.add(new Mesh(new BoxGeometry(),new MeshStandardMaterial()));
 const wear=createVespaWear(group),ctx={canvas:{width:316,height:206},save(){},restore(){},translate(){},scale(){},fillRect(){},createRadialGradient(x,y,r0,x1,y1,r1){assert.ok(r1>=0);return {addColorStop(){}}}};
 const camera={matrixWorldInverse:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]},projectionMatrix:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}};
 wear.update(.75);wear.smoke(ctx,-1,100,false,camera);
 wear.update(1);ctx.createRadialGradient=()=>{throw new Error('smoke at zero HP')};wear.smoke(ctx,1,100,false,camera);wear.dispose();
});
