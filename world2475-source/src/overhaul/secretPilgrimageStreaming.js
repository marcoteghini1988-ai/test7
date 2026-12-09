// Future secret natural-environment streaming policy. Pure geography: every
// valid current position has visible terrain, adjacent environments prefetch
// before approach, and far scenery may be released without changing progress.
import {PILGRIMAGE_STAGES} from './secretPilgrimageLayout.js';
export const SECRET_ENVIRONMENT_SEGMENTS=Object.freeze(PILGRIMAGE_STAGES.slice(2).map(stage=>Object.freeze({shipId:stage.shipId,startZ:stage.center[0][1],endZ:stage.center.at(-1)[1]})));
export function segmentDistance(z,segment){return z>segment.startZ?z-segment.startZ:z<segment.endZ?segment.endZ-z:0;}
export function secretEnvironmentWindow(z,{preload=20,visible=18,retain=48,segments=SECRET_ENVIRONMENT_SEGMENTS}={}){
 return segments.map(segment=>{const distance=segmentDistance(z,segment);return {...segment,distance,prefetch:distance<=preload,visible:distance<=visible,retain:distance<=retain};});
}

// Runtime pool keeps a single world/canvas. Factories produce the exact
// existing environments; only their creation/visibility/lifetime changes.
// The eager fallback is retained for the previously verified composite.
export function createSecretEnvironmentPool(specs,{lazy=false,create,attach=()=>{},detach=()=>{}}={}){
 const loaded=new Map(),ensure=spec=>{
  if(!loaded.has(spec.shipId)){const world=create(spec);loaded.set(spec.shipId,{spec,world});attach(world,spec);}
  return loaded.get(spec.shipId);
 };
 if(!lazy)for(const spec of specs)ensure(spec);
 function select(z,{terrainVisible=true,cue=null,passed=[]}={}){
  const windows=secretEnvironmentWindow(z,{segments:specs});
  if(lazy&&terrainVisible)for(const q of windows)if(q.prefetch)ensure(specs.find(x=>x.shipId===q.shipId));
  const out=[];
  for(const q of windows){
   const e=loaded.get(q.shipId);if(!e)continue;
   if(lazy&&!q.retain&&passed.includes(q.shipId)&&cue!==q.shipId){loaded.delete(q.shipId);detach(e.world,e.spec);continue;}
   // Explicit scenery threshold preserves dark-cave entrance and avoids
   // showing neighboring environments before the camera can reach them.
   const before=e.spec.showBeforeZ??Infinity;
   const visible=terrainVisible&&z<before&&(!lazy||q.visible);
   const prefetch=terrainVisible&&(lazy?q.prefetch:visible);
   out.push({...e,visible,prefetch});
  }
  return out;
 }
 function dispose(){for(const e of loaded.values())detach(e.world,e.spec);loaded.clear();}
 return {select,dispose,get loadedCount(){return loaded.size;}};
}

// Exact connected terrain extent; visual-only standalone backdrops may be
// added explicitly without changing canonical physical seam coordinates.
export function secretTerrainSpan(startZ,endZ,{entryBackdrop=0,exitBackdrop=0}={}){
 const maxZ=startZ+entryBackdrop,minZ=endZ-exitBackdrop;
 return {minZ,maxZ,length:maxZ-minZ,centerZ:(maxZ+minZ)/2};
}
// When two distinct biomes meet, gradually settle the outgoing side terrain
// to the canonical -.14 m seam over the last meters. Incoming terrain
// already eases from that height. No abrupt cliff/mesh-edge discontinuity.
export function taperConnectedTerrainEnd(height,z,endZ,width=3.2){
 const t=Math.max(0,Math.min(1,(z-endZ)/width)),q=t*t*(3-2*t);
 return -.14+(height+.14)*q;
}
