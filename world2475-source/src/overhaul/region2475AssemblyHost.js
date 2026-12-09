// Staging-only composition host. External roads and city are owned by independent modules.
// This host keeps one group/canvas and lazy-mounts authored regions without resetting progress.
import {createAssemblyRegistry} from './region2475AssemblyRegistry.js';
import {regionFrame} from './region2475Placement.js';
import {chunkBoundsDistance} from './region2475Streaming.js';
export function regionAssemblyDescriptors(placements,{padding=12,blueprints=[]}={}){
 return placements.map(p=>{
  const frame=regionFrame(p.angle,p.radius),b=blueprints.find(b=>b.index===p.index);
  const points=p.world?.length?p.world:b?.edges?.flatMap(e=>e.points.map(v=>frame.world(v[0],v[1])));
  if(!points?.length)throw Error('Missing placed region points '+p.index);
  const xs=points.map(x=>x.x),zs=points.map(x=>x.z);
  return {index:p.index,frame,bounds:{minX:Math.min(...xs)-padding,maxX:Math.max(...xs)+padding,minZ:Math.min(...zs)-padding,maxZ:Math.max(...zs)+padding}};
 });
}
export function createAssemblyRegionHost(T,{descriptors,loadModule,controlFor,secretAllowed=()=>false,externalWalkable=()=>false,externalSurfaces=()=>[],prefetchDistance=70,retainDistance=110,visibleDistance=65,maxConcurrent=2}){
 const group=new T.Group();group.name='Persistent 2475 assembled authored-region host';
 const ds=new Map(descriptors.map(d=>[d.index,d]));let desired=new Set(),previous=null,dead=false;
 const allowed=i=>i!==13||secretAllowed()===true;
 const registry=createAssemblyRegistry({
  loadModule,controlFor,frameFor:i=>ds.get(i).frame,canEnter:allowed,isWanted:i=>desired.has(i),
  attach(i,r){group.add(r.group);r.group.visible=false;},
  detach(i,r){group.remove(r.group);}
 });
 function regionAt(x,z){return [...registry.loaded()].find(i=>registry.canWalk(i,x,z))??null;}
 function walkable(x,z){return externalWalkable(x,z)===true||regionAt(x,z)!==null;}
 function localRoute(a,b){
  const i=regionAt(a.x,a.z);if(i===null||i!==regionAt(b.x,b.z))return [];
  const r=registry.result(i);return typeof r.route==='function'?r.route(a,b)||[]:[];
 }
 group.userData.walkSurfaces=[];group.userData.physicalCollisionAt=walkable;
 function update(t,pos,view={}){
  if(dead||!pos)return;
  const dt=previous===null?0:Math.min(.12,Math.max(0,t-previous));previous=t;
  const distances=[...ds.values()].filter(d=>allowed(d.index)).map(d=>({index:d.index,d:chunkBoundsDistance(pos,d.bounds)})).sort((a,b)=>a.d-b.d);
  const loading=new Set(registry.pending()),loaded=new Set(registry.loaded());
  desired=new Set(distances.filter(r=>r.d<=(loaded.has(r.index)||loading.has(r.index)?retainDistance:prefetchDistance)).map(x=>x.index));
  for(const i of [...loaded,...loading])if(!desired.has(i))registry.release(i);
  // Start closest jobs only; deduplicated, and never more than maxConcurrent.
  let pending=registry.pending().length;
  for(const q of distances){if(pending>=maxConcurrent)break;if(!desired.has(q.index)||registry.state(q.index)!=='unloaded')continue;registry.ensure(T,q.index);pending++;}
  let surfaces=[...externalSurfaces()],visible=[],active=null;
  for(const i of registry.loaded()){
   const r=registry.result(i),d=distances.find(x=>x.index===i)?.d??Infinity;
   const nearby=d<=visibleDistance;r.group.visible=nearby;
   if(!nearby)continue;
   visible.push(i);if(registry.canWalk(i,pos.x,pos.z))active=i;
   // Region 11's current delivered API has explicit dt; all others expose time+world position.
   const childPosition={...pos};if(i===11)r.update(t,dt,childPosition,view);else r.update(t,childPosition,view);
   surfaces.push(...(r.walkSurfaces||r.group.userData.walkSurfaces||[]));
  }
  group.userData.walkSurfaces=surfaces;
  group.userData.regionAssembly={ready:registry.loaded(),loading:registry.pending(),visible,active,errors:descriptors.filter(d=>registry.error(d.index)).map(d=>({index:d.index,error:registry.error(d.index)}))};
 }
 return {group,registry,walkable,localRoute,update,dispose(){dead=true;registry.dispose();group.clear();}};
}
