import assert from 'node:assert/strict';
import * as T from 'three';
import {fleetIdleMotion,FLEET_IDLE_MOTION,fleetBattleCameraAngle,fleetIdleAltitude} from '../src/fleet3dMotion.js';
import {fleet3DMobility} from '../src/fleet3dMobility.js';
import {createMotherA} from '../src/fleet3dMothersA.js';
import {createMotherB} from '../src/fleet3dMothersB.js';
import {createSupportA} from '../src/fleet3dSupportsA.js';
import {createSupportB} from '../src/fleet3dSupportsB.js';
import {createRisanestroModel} from '../src/risanestro3dModelOptimized.js';
const native={mother:{N00:'Comune',C01:'Comune',C02:'Comune',C03:'Comune',R01:'Rara',R02:'Rara',R04:'Rara',E01:'Epica',E02:'Epica',L01:'Leggendaria',L03:'Leggendaria',L04:'Leggendaria'},support:{N00:'Comune',C01:'Comune',C02:'Comune',C03:'Comune',C04:'Comune',R01:'Rara',R02:'Rara',E01:'Epica',E03:'Epica',L01:'Leggendaria',L02:'Leggendaria',L03:'Leggendaria',L04:'Leggendaria'}};
function snapshot(g){const out=[];g.traverse(o=>{out.push([o.position.x,o.position.y,o.position.z,o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w,o.scale.x,o.scale.y,o.scale.z]);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.emissive)out.push([m.emissiveIntensity]);if(o.isInstancedMesh)out.push(Array.from(o.instanceMatrix.array.slice(0,64)));});return out.flat();}
const names=new Set();for(const [kind,ids] of Object.entries(native))for(const [id,rarity] of Object.entries(ids)){
 const p=fleetIdleMotion(kind,id);assert(!names.has(p.name));names.add(p.name);
 const model=kind==='mother'?(createMotherA(T,id,rarity)||createMotherB(T,id,rarity)):id==='N00'?createRisanestroModel(T):(createSupportA(T,id,rarity)||createSupportB(T,id,rarity));
 assert(model,kind+id);model.update(0,.1);const a=snapshot(model.group),yaw=model.group.rotation.y;model.update(1.73*p.rate,.1);const b=snapshot(model.group);
 assert.equal(a.length,b.length);assert(a.every(Number.isFinite)&&b.every(Number.isFinite));assert(a.some((v,i)=>Math.abs(v-b[i])>1e-5),kind+id+' has no articulated motion');assert(Math.abs(model.group.rotation.y-yaw)<1e-6,kind+id+' whole body yaw');
 if(fleet3DMobility(kind,id)==='grounded')assert.equal(p.hoverAmplitude,0);else assert(p.hoverRate>0&&p.hoverAmplitude>0);
 model.dispose();console.log(kind,id,p.name,'OK');
}
assert.equal(names.size,25);assert.equal(fleetBattleCameraAngle('enemy'),0);assert.equal(fleetBattleCameraAngle('player'),Math.PI);console.log('25 distinct profiles; fixed camera; articulated movement verified');
