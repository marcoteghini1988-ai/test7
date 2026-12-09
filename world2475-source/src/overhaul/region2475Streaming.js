// A design-stage streaming policy for the much larger 2475 map.
// Lightweight terrain/collision/paths are persistent. Detail chunks mount into
// the existing world group; never replace the canvas or persist gameplay state
// in an asset instance. The tiles are internal indexing only, not visible grid.
export function chunkBoundsDistance(p,b){const x=Math.max(b.minX,Math.min(b.maxX,p.x)),z=Math.max(b.minZ,Math.min(b.maxZ,p.z));return Math.hypot(x-p.x,z-p.z);}
export function planDetailChunks({position,descriptors,loaded=new Set(),loading=new Set(),pinned=new Set(),prefetchDistance=92,retainDistance=152,visibleDistance=58}){
 const request=[],keep=[],visible=[],release=[];
 for(const d of descriptors){
  const distance=chunkBoundsDistance(position,d.bounds),pin=pinned.has(d.id),isLoaded=loaded.has(d.id),isLoading=loading.has(d.id);
  if(pin||distance<=prefetchDistance){if(!isLoaded&&!isLoading)request.push({id:d.id,distance,pinned:pin});}
  if(isLoaded){
   if(pin||distance<=retainDistance){keep.push(d.id);if(pin||distance<=visibleDistance)visible.push(d.id);}
   else release.push(d.id);
  }
 }
 request.sort((a,b)=>Number(b.pinned)-Number(a.pinned)||a.distance-b.distance);
 return {request:request.map(x=>x.id),keep,visible,release};
}
export function buildRouteDetailIndex(regions,{tileSize=72,margin=12}={}){
 const m=new Map();
 for(const r of regions){for(const p of [...r.connector,...r.routes.flatMap(x=>x.points)]){
  const x=Math.floor(p.x/tileSize),z=Math.floor(p.z/tileSize),id=r.index+':'+x+':'+z;
  if(!m.has(id))m.set(id,{id,region:r.index,bounds:{minX:x*tileSize-margin,maxX:(x+1)*tileSize+margin,minZ:z*tileSize-margin,maxZ:(z+1)*tileSize+margin}});
 }}
 return [...m.values()];
}
// Runtime host adapter. Factory is responsible only for approved render assets;
// terrain and gate state stay in the persistent base. In-flight loads are
// deduplicated, disposal occurs only after the player leaves the retain radius.
export function createDetailStreamer(T,worldGroup,descriptors,loadDetail){
 const mounts=new Map(),pending=new Map();let disposed=false,wanted=new Set();
 function ensure(id){if(mounts.has(id)||pending.has(id))return;const d=descriptors.find(x=>x.id===id);
  const promise=Promise.resolve().then(()=>loadDetail(T,d)).then(detail=>{pending.delete(id);if(!detail)return;if(disposed||!wanted.has(id)){detail.dispose?.();return;}worldGroup.add(detail.group);detail.group.visible=false;mounts.set(id,detail);}).catch(()=>pending.delete(id));pending.set(id,promise);
 }
 return {update(position,pinned=[]){const loaded=new Set(mounts.keys()),loading=new Set(pending.keys()),p=new Set(pinned),plan=planDetailChunks({position,descriptors,loaded,loading,pinned:p});wanted=new Set([...plan.keep,...plan.request,...[...loading].filter(id=>{const d=descriptors.find(x=>x.id===id);return p.has(id)||chunkBoundsDistance(position,d.bounds)<=152;})]);
  for(const id of plan.request)ensure(id);const visible=new Set(plan.visible);for(const[id,d]of mounts){d.group.visible=visible.has(id);}
  for(const id of plan.release){const d=mounts.get(id);d.group.removeFromParent();d.dispose?.();mounts.delete(id);}
  return plan;},dispose(){disposed=true;for(const d of mounts.values()){d.group.removeFromParent();d.dispose?.();}mounts.clear();wanted.clear();}};
}
