// Visual anchors for fictional Mother Machine effects. A calibrated point is
// stored against a particular sculpted surface triangle, not a hull rectangle.
// Animated/skinned/morph geometry is sampled at render time.
import * as THREE from 'three';
export function anchorFromIntersection(hit, group){
 const mesh=hit?.object, face=hit?.face;
 if(!mesh?.isMesh||!face||!hit.point)return null;
 const meshes=[];group.traverse(o=>{if(o.isMesh)meshes.push(o)});
 const meshIndex=meshes.indexOf(mesh);if(meshIndex<0)return null;
 const a=mesh.getVertexPosition(face.a,new THREE.Vector3()),b=mesh.getVertexPosition(face.b,new THREE.Vector3()),c=mesh.getVertexPosition(face.c,new THREE.Vector3());
 const local=mesh.worldToLocal(hit.point.clone());
 const weights=new THREE.Triangle(a,b,c).getBarycoord(local,new THREE.Vector3());
 if(!weights||![weights.x,weights.y,weights.z].every(Number.isFinite))return null;
 return {meshIndex,vertex:[face.a,face.b,face.c],weights:weights.toArray()};
}
export function worldEmissionPoint(group,anchor){
 const meshes=[];group.traverse(o=>{if(o.isMesh)meshes.push(o)});
 const mesh=meshes[anchor?.meshIndex],v=anchor?.vertex,w=anchor?.weights;
 if(!mesh||!Array.isArray(v)||!Array.isArray(w)||v.length!==3||w.length!==3||!v.every(i=>Number.isInteger(i)&&i>=0&&i<mesh.geometry.attributes.position.count)||!w.every(Number.isFinite)||Math.abs(w.reduce((s,x)=>s+x,0)-1)>.001)return null;
 const point=new THREE.Vector3();
 for(let i=0;i<3;i++)point.addScaledVector(mesh.getVertexPosition(v[i],new THREE.Vector3()),w[i]);
 return mesh.localToWorld(point);
}
export function projectedEmissionPoint(group,camera,anchor){
 const point=worldEmissionPoint(group,anchor);if(!point)return null;
 point.project(camera);
 if(![point.x,point.y,point.z].every(Number.isFinite)||Math.abs(point.x)>1||Math.abs(point.y)>1||Math.abs(point.z)>1)return null;
 return [(point.x+1)/2,(1-point.y)/2];
}

// Determine whether a surface marker is hidden behind the visible sculpture.
export function emissionPointOccluded(group,camera,anchor){
 const world=worldEmissionPoint(group,anchor);if(!world)return false;
 const ndc=world.clone().project(camera);
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(ndc.x,ndc.y),camera);
 const distance=world.clone().sub(ray.ray.origin).dot(ray.ray.direction);
 const first=ray.intersectObject(group,true)[0];
 return !!first&&first.distance<distance-.015;
}
