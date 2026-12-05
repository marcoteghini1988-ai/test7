import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createWorldAvatar} from '../../src/overhaul/worldAvatar.js';
for(const gender of ['male','female'])test(gender+' is an original anatomical GPU-skinned rig with bounded mobile budget',()=>{
 const a=createWorldAvatar(THREE,gender),meshes=[],bones=[],materials=new Set();
 a.group.traverse(o=>{if(o.isSkinnedMesh){meshes.push(o);materials.add(o.material);}if(o.isBone)bones.push(o);});
 assert(meshes.length>=15&&meshes.length<=22);assert(bones.length>=20);assert.equal(a.group.userData.avatarDetails.anatomy.length,10);
 const triangles=meshes.reduce((s,o)=>s+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0);
 assert(triangles>20000&&triangles<40000);
 for(const o of meshes){const p=o.geometry.attributes.position;assert.equal(o.geometry.attributes.skinIndex.count,p.count);assert.equal(o.geometry.attributes.skinWeight.count,p.count);assert.equal(o.geometry.attributes.uv.count,p.count);assert(o.material.isMeshStandardMaterial);}
 assert([...materials].filter(m=>m.bumpMap).length>=5);
 for(const name of ['head','tailored torso','pelvis','elbow -1','knee 1','ankle -1','wrist 1'])assert(bones.some(b=>b.name===name),name);
 const bbox=new THREE.Box3().setFromObject(a.group),size=bbox.getSize(new THREE.Vector3());assert(size.y>1.6&&size.y<1.9);
 assert(!a.group.children.some(o=>o.isSprite));a.dispose();
});
test('walking has independently articulated opposite legs and arms; external movement/yaw remains untouched',()=>{
 const a=createWorldAvatar(THREE,'female'),find=n=>a.group.getObjectByName(n);
 a.group.position.set(4,.18,8);a.group.rotation.y=1.25;
 const paths=[[],[]],angles=[];
 for(let i=0;i<=60;i++){
  a.update(i/60,true);a.group.updateMatrixWorld(true);
  for(let j=0;j<2;j++){const v=find('ankle '+(j===0?-1:1)).getWorldPosition(new THREE.Vector3());paths[j].push(v.toArray());}
  angles.push([find('thigh -1').rotation.x,find('thigh 1').rotation.x,find('upper arm -1').rotation.x,find('upper arm 1').rotation.x]);
 }
 assert(angles.some(q=>Math.abs(q[0]-q[1])>.2));assert(angles.some(q=>Math.abs(q[2]-q[3])>.2));
 for(const path of paths){const ys=path.map(p=>p[1]);assert(Math.max(...ys)-Math.min(...ys)>.035);}
 assert.equal(a.group.rotation.y,1.25);assert.deepEqual(a.group.position.toArray(),[4,.18,8]);
 a.dispose();
});
