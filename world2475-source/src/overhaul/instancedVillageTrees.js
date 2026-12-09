// Real authored GLTF tree meshes, with independently grounded transforms and
// distance LOD. Batching identical material sections reduces mobile draw calls.
export function createInstancedVillageTrees(T,root,lowRoot,placements,group){
 const coarse=window.matchMedia?.('(pointer: coarse)').matches;
 function createLevel(source){
  if(!source)return null;source.updateMatrixWorld(true);const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),meshes=[];
  source.traverse(o=>{if(!o.isMesh)return;const batch=new T.InstancedMesh(o.geometry,o.material,placements.length);batch.name='Batched '+source.name+' '+o.name;batch.castShadow=true;batch.receiveShadow=true;batch.frustumCulled=false;batch.count=0;group.add(batch);meshes.push({batch,local:o.matrixWorld.clone()});});return{meshes,box,size,center};
 }
 const high=createLevel(root),low=createLevel(lowRoot),rot=new T.Quaternion(),axis=new T.Vector3(0,1,0),scaleV=new T.Vector3(),position=new T.Vector3(),pivot=new T.Matrix4(),norm=new T.Matrix4();
 const records=placements.map(s=>{const yaw=Math.sin(s.x*3+s.z*1.7)*Math.PI;rot.setFromAxisAngle(axis,yaw);pivot.compose(position.set(s.x,-.139,s.z),rot,scaleV.setScalar(1));
  const matrices=level=>{if(!level)return [];const scale=s.height/Math.max(.01,level.size.y);norm.compose(position.set(-level.center.x*scale,-level.box.min.y*scale,-level.center.z*scale),rot.identity(),scaleV.setScalar(scale));return level.meshes.map(m=>new T.Matrix4().multiplyMatrices(pivot,norm).multiply(m.local));};return{x:s.x,z:s.z,high:matrices(high),low:matrices(low),state:-1};});
 let previous='';function update(p,overview=false){if(!p)return 0;let h=0,l=0;const states=records.map(r=>{const d=Math.hypot(r.x-p.x,r.z-p.z);return (overview||d<(low?44:22))?(low&&(overview||d>(coarse?11.5:16))?2:1):0;});const code=states.join('');if(code===previous)return states.filter(s=>s===2).length;previous=code;
  for(let i=0;i<records.length;i++){const r=records[i],s=states[i];if(s===1){for(let n=0;n<high.meshes.length;n++)high.meshes[n].batch.setMatrixAt(h,r.high[n]);h++;}else if(s===2&&low){for(let n=0;n<low.meshes.length;n++)low.meshes[n].batch.setMatrixAt(l,r.low[n]);l++;}}
  for(const {batch} of high.meshes){batch.count=h;batch.instanceMatrix.needsUpdate=true;}if(low)for(const {batch} of low.meshes){batch.count=l;batch.instanceMatrix.needsUpdate=true;}return l;
 }
 return {count:placements.length,update,dispose(){for(const level of [high,low])if(level)for(const {batch} of level.meshes){batch.removeFromParent();batch.dispose();}}};
}
