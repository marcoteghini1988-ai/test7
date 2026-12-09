import {buildRegionRoadRibbon,regionRoadHazardBlueprints} from './region2475RoadSurfaces.js';
import {interconnectEdgeOpen,findInterconnectRoute} from './region2475Interconnect.js';
import {validGroundStep} from './worldPhysicalCollision.js';

// Isolated physical road provider for the proposed interterritory network.
// It owns NEW roads only; all twelve city connectors and local plans remain
// separate providers. No runtime world, final terrain art, or public output
// is modified here. World coordinates are [x,z,h] -> Three (x,h,z).
const EPS=1e-7;
const dist2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const asPoint=p=>Array.isArray(p)?p:[p.x,p.z,p.y??p.h];
const key=(x,z)=>x+':'+z;
const boundsOf=ps=>({minX:Math.min(...ps.map(p=>p[0])),maxX:Math.max(...ps.map(p=>p[0])),minZ:Math.min(...ps.map(p=>p[1])),maxZ:Math.max(...ps.map(p=>p[1]))});
function distanceBounds(p,b){const dx=Math.max(b.minX-p[0],0,p[0]-b.maxX),dz=Math.max(b.minZ-p[1],0,p[1]-b.maxZ);return Math.hypot(dx,dz);}
function pointSegment(p,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/den)):0;
 const x=a[0]+dx*t,z=a[1]+dz*t;return {distance:Math.hypot(p[0]-x,p[1]-z),height:a[2]+(b[2]-a[2])*t,t,x,z};
}
function same(a,b){return a&&b&&Math.abs(a[0]-b[0])<EPS&&Math.abs(a[1]-b[1])<EPS&&Math.abs(a[2]-b[2])<EPS;}
function pointInPolygon(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function cross(a,b){return a[0]*b[1]-a[1]*b[0];}
function sub(a,b){return [a[0]-b[0],a[1]-b[1]];}
function segmentsIntersect(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(c,a),den=cross(u,v);if(Math.abs(den)<EPS)return false;const t=cross(w,v)/den,s=cross(w,u)/den;return t>=-EPS&&t<=1+EPS&&s>=-EPS&&s<=1+EPS;}
function polygonsIntersect(a,b){
 if(a.some(p=>pointInPolygon(p,b))||b.some(p=>pointInPolygon(p,a)))return true;
 for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)if(segmentsIntersect(a[i],a[(i+1)%a.length],b[j],b[(j+1)%b.length]))return true;
 return false;
}
function ribbonFootprint(a,b,width){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(!L)return null;const x=-dz/L*width/2,z=dx/L*width/2;
 return [[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]];
}
function spatialIndex(tileSize){
 const byTile=new Map(),items=[];
 return {
  add(item,bounds,pad=0){const n=items.length;items.push({...item,bounds});for(let x=Math.floor((bounds.minX-pad)/tileSize);x<=Math.floor((bounds.maxX+pad)/tileSize);x++)for(let z=Math.floor((bounds.minZ-pad)/tileSize);z<=Math.floor((bounds.maxZ+pad)/tileSize);z++){const k=key(x,z);if(!byTile.has(k))byTile.set(k,[]);byTile.get(k).push(n);}},
  at(x,z,neighbors=0){const found=new Set();for(let i=Math.floor(x/tileSize)-neighbors;i<=Math.floor(x/tileSize)+neighbors;i++)for(let j=Math.floor(z/tileSize)-neighbors;j<=Math.floor(z/tileSize)+neighbors;j++)for(const n of byTile.get(key(i,j))||[])found.add(n);return [...found].map(n=>items[n]);},
  items,byTile
 };
}
// Preserve the original descriptor order and exact Euclidean load radius.
// Index only spatial candidates; the original geometry, gates and load budget remain authoritative.
export function createInterconnectDescriptorIndex(descriptors,tileSize){
 const index=spatialIndex(tileSize);
 descriptors.forEach((descriptor,order)=>index.add({descriptor,order},descriptor.bounds));
 return function nearby(position,radius){
  const p=asPoint(position),neighbors=Math.ceil(radius/tileSize)+1;
  const candidates=index.at(p[0],p[1],neighbors),matches=[];
  for(const entry of candidates){const distance=distanceBounds(p,entry.descriptor.bounds);if(distance<=radius)matches.push({descriptor:entry.descriptor,order:entry.order,distance});}
  matches.sort((a,b)=>a.order-b.order);
  return {matches,examined:candidates.length};
 };
}
function meshBuffers(geometry){
 const a=geometry.attributes;return {positions:a.position.array,normals:a.normal?.array,uv:a.uv?.array,indices:geometry.index.array};
}
function descriptorFromGeometry(id,geometry,meta={}){
 const b=geometry.boundingBox;
 return {id,bounds:{minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z},...meshBuffers(geometry),...meta};
}
function partitionGeometry(T,edge,full,tileSize,kind='road'){
 // Build the SAME proven ribbon once, then assign each triangle to exactly
 // one proximity tile. Unlike re-building at chunk seams, this preserves
 // every original rounded corner and normal, with no gap or overlap.
 const a=full.attributes,indices=full.index.array,parts=new Map();
 for(let i=0;i<indices.length;i+=3){
  const tri=[indices[i],indices[i+1],indices[i+2]],x=tri.reduce((n,j)=>n+a.position.getX(j),0)/3,z=tri.reduce((n,j)=>n+a.position.getZ(j),0)/3;
  const tx=Math.floor(x/tileSize),tz=Math.floor(z/tileSize),k=key(tx,tz);
  if(!parts.has(k))parts.set(k,{tileX:tx,tileZ:tz,positions:[],normals:[],uv:[],indices:[],sourceVertexIndices:[],map:new Map()});
  const p=parts.get(k);for(const index of tri){
   if(!p.map.has(index)){
    p.map.set(index,p.positions.length/3);p.sourceVertexIndices.push(index);p.positions.push(a.position.getX(index),a.position.getY(index),a.position.getZ(index));p.normals.push(a.normal.getX(index),a.normal.getY(index),a.normal.getZ(index));p.uv.push(a.uv.getX(index),a.uv.getY(index));
   }
   p.indices.push(p.map.get(index));
  }
 }
 const descriptors=[];
 for(const [k,p] of parts){
  const positions=new Float32Array(p.positions),normals=new Float32Array(p.normals),uv=new Float32Array(p.uv),indices=p.positions.length/3>65535?new Uint32Array(p.indices):new Uint16Array(p.indices);
  const points=[];for(let i=0;i<positions.length;i+=3)points.push([positions[i],positions[i+2]]);
  descriptors.push({id:kind+':'+edge.id+'@'+k,kind,edgeId:edge.id,tileX:p.tileX,tileZ:p.tileZ,bounds:boundsOf(points),positions,normals,uv,indices,sourceVertexIndices:new Uint32Array(p.sourceVertexIndices),walkable:kind==='road',referenceOnly:kind==='foundation',fullEdgeTriangleCount:full.index.count/3});
 }
 const count=full.index.count/3;
 if(descriptors.reduce((s,p)=>s+p.indices.length/3,0)!==count)throw Error('road geometry lost triangles during partition '+edge.id);
 return descriptors;
}
export const INTERCONNECT_ROADBED_DEPTH=2.25;
function roadbedGeometry(T,ribbon,depth=INTERCONNECT_ROADBED_DEPTH){
 // Closed support below the exact footprint, never projecting horizontally
 // into a neighbouring path, water or closed cliff. Broad context terrain
 // intersects these sides rather than leaving the walk ribbon floating.
 const a=ribbon.attributes.position,index=ribbon.index.array,n=a.count,positions=[],uv=[],indices=[],edgeCounts=new Map();
 for(let i=0;i<n;i++){positions.push(a.getX(i),a.getY(i),a.getZ(i));uv.push(a.getX(i),a.getZ(i));}
 for(let i=0;i<n;i++){positions.push(a.getX(i),a.getY(i)-depth,a.getZ(i));uv.push(a.getX(i),a.getZ(i));}
 for(let i=0;i<index.length;i+=3){
  const [x,y,z]=[index[i],index[i+1],index[i+2]];
  indices.push(n+x,n+z,n+y); // bottom
  for(const [u,v] of [[x,y],[y,z],[z,x]]){const k=Math.min(u,v)+':'+Math.max(u,v),old=edgeCounts.get(k);if(old)old.count++;else edgeCounts.set(k,{u,v,count:1});}
 }
 for(const {u,v,count} of edgeCounts.values())if(count===1)indices.push(u,n+u,n+v,u,n+v,v);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.userData={referenceSupport:true,depth};return g;
}
function partitionRibbon(T,edge,tileSize){
 const ribbon=buildRegionRoadRibbon(T,edge),bed=roadbedGeometry(T,ribbon);
 try{return [...partitionGeometry(T,edge,ribbon,tileSize,'road'),...partitionGeometry(T,edge,bed,tileSize,'foundation')];}
 finally{ribbon.dispose();bed.dispose();}
}
function joinDescriptor(T,node,width,incidentIds){
 const radius=width/2,g=new T.CircleGeometry(radius,36);g.rotateX(-Math.PI/2);g.translate(node.point[0],node.point[2],node.point[1]);g.computeBoundingBox();
 const d=descriptorFromGeometry('join:'+node.id,g,{kind:'join',nodeId:node.id,incidentIds,radius,walkable:true});g.dispose();return d;
}
function descriptorGeometry(T,d){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(d.positions,3));
 if(d.normals)g.setAttribute('normal',new T.BufferAttribute(d.normals,3));
 if(d.uv)g.setAttribute('uv',new T.BufferAttribute(d.uv,2));
 g.setIndex(new T.BufferAttribute(d.indices,1));if(!d.normals)g.computeVertexNormals();
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function projectedWorldPoint(placement,p){
 const o=placement.origin,theta=placement.angle;return [o.x+Math.sin(theta)*p[0]+Math.cos(theta)*p[1],o.z+Math.cos(theta)*p[0]-Math.sin(theta)*p[1],p[2]??0];
}
function terrainDescriptors(T,network,blueprints,rawPlans,tileSize,margin,gridStep,region01CompositionC){
 // Broad, nonwalking reference landscape, not approved art or a source of
 // new walk permissions. Shared tiles use identical global height sampling.
 const roadSegments=spatialIndex(tileSize),obstructions=spatialIndex(tileSize),tiles=new Map();
 for(const e of network.newEdges)for(let i=1;i<e.points.length;i++){
  const a=e.points[i-1],b=e.points[i],bounds=boundsOf([a,b]);roadSegments.add({a,b},bounds,margin+tileSize);
  for(let x=Math.floor((bounds.minX-margin)/tileSize);x<=Math.floor((bounds.maxX+margin)/tileSize);x++)for(let z=Math.floor((bounds.minZ-margin)/tileSize);z<=Math.floor((bounds.maxZ+margin)/tileSize);z++){
   const k=key(x,z);if(!tiles.has(k))tiles.set(k,{x,z,edges:new Set()});tiles.get(k).edges.add(e.id);
  }
 }
 // Do not overlay any of the twelve existing regional ribbons, transport
 // voids, or known water/bed footprints with the new context terrain.
 for(const e of network.sourceEdges.filter(e=>e.kind!=='source-city-access'))for(let i=1;i<e.points.length;i++){
  const poly=ribbonFootprint(e.points[i-1],e.points[i],e.width+(e.kind==='source-local'?12:6)+(e.mode==='walk'?0:8));if(poly)obstructions.add({poly},boundsOf(poly));
 }
 for(const placement of network.placements){
  const bp=blueprints.find(b=>b.index===placement.index),hazards=regionRoadHazardBlueprints(bp,rawPlans[placement.index-1]||{}).hazards;
  const arena=region01CompositionC&&placement.index===1&&rawPlans[0]?.surfaces?.arena;
  if(arena){
   const [a,b]=arena.ellipse_center,[ra,rb]=arena.radii_ab;
   // A grid cell of clearance also covers the oblique view from the native deck.
   const poly=Array.from({length:48},(_,i)=>{const t=i*Math.PI/24;
    return projectedWorldPoint(placement,[a+(ra+gridStep)*Math.cos(t),b+(rb+gridStep)*Math.sin(t)]).slice(0,2);
   });
   obstructions.add({poly},boundsOf(poly));
  }
  for(const h of hazards){const poly=h.polygon.map(p=>projectedWorldPoint(placement,p).slice(0,2));obstructions.add({poly},boundsOf(poly));}
 }
 function nearest(p){
  const found=roadSegments.at(p[0],p[1],0);let best=null;
  for(const s of (found.length?found:roadSegments.items)){const q=pointSegment(p,s.a,s.b);if(!best||q.distance<best.distance)best=q;}
  if(!best)return null;
  // A nearby lower grade must remain visible even near a junction. This
  // context is deliberately below the lowest neighbouring physical road.
  const near=found.filter(s=>pointSegment(p,s.a,s.b).distance<=best.distance+gridStep*1.4);
  const lower=near.reduce((n,s)=>Math.min(n,pointSegment(p,s.a,s.b).height),best.height);
  return {...best,height:lower};
 }
 function buildTileGeometry(t){
  const count=Math.max(4,Math.ceil(tileSize/gridStep)),step=tileSize/count,positions=[],uv=[],indices=[],rows=[];
  for(let z=0;z<=count;z++){
   let row=[];for(let x=0;x<=count;x++){
    const a=t.x*tileSize+x*step,b=t.z*tileSize+z*step,nearestRoad=nearest([a,b]),h=(nearestRoad?.height??0)-.48;
    row.push({index:positions.length/3,point:[a,b],height:h,distance:nearestRoad?.distance??Infinity});positions.push(a,h,b);uv.push(a,b);
   }rows.push(row);
  }
  function triangle(a,b,c){
   const poly=[a.point,b.point,c.point],centroid=[(a.point[0]+b.point[0]+c.point[0])/3,(a.point[1]+b.point[1]+c.point[1])/3];
   // Broad corridor shoulders, not a flat world fill. Use all three
   // distances to avoid extending beyond the requested margin.
   if(Math.min(a.distance,b.distance,c.distance)>margin+gridStep)return;
   const bb=boundsOf(poly);
   if(obstructions.at(centroid[0],centroid[1],0).some(o=>bb.minX<=o.bounds.maxX&&bb.maxX>=o.bounds.minX&&bb.minZ<=o.bounds.maxZ&&bb.maxZ>=o.bounds.minZ&&polygonsIntersect(poly,o.poly)))return;
   indices.push(a.index,b.index,c.index);
  }
  for(let z=1;z<=count;z++)for(let x=1;x<=count;x++){const a=rows[z-1][x-1],b=rows[z-1][x],c=rows[z][x],d=rows[z][x-1];triangle(a,c,b);triangle(a,d,c);}
  if(!indices.length)return null;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();
  return g;
 }
 // Keep only lightweight tile descriptors until a player approaches; the
 // costly clipped terrain triangles are created on demand, never all at once.
 return [...tiles].map(([k,t])=>({id:'terrain:'+k,kind:'terrain',tileX:t.x,tileZ:t.z,bounds:{minX:t.x*tileSize,maxX:(t.x+1)*tileSize,minZ:t.z*tileSize,maxZ:(t.z+1)*tileSize},associatedEdges:[...t.edges],walkable:false,referenceOnly:true,buildGeometry:()=>buildTileGeometry(t)}));
}

export function createRegion2475InterconnectWorld(T,network,blueprints,options={}){
 const {rawPlans=[],tileSize=64,loadRadius=100,unloadRadius=145,terrainMargin=26,terrainGridStep=8,maxTerrainBuildsPerUpdate=2,includeTerrain=true,roadMaterial=null,referenceMaterial=null,foundationMaterial=null}=options;
 if(!(tileSize>=16&&loadRadius>=tileSize/2&&unloadRadius>loadRadius&&terrainMargin>=16&&terrainGridStep>0))throw Error('invalid proximity / terrain contract');
 const group=new T.Group();group.name='2475 isolated physical interconnect roads';
 const roads=new T.Group(),foundations=new T.Group(),joins=new T.Group(),context=new T.Group();roads.name='Resident authorized road chunks';foundations.name='Nonwalker physical roadbed supports';joins.name='Resident exact-node joins';context.name='Nonwalker technical terrain context';
 group.add(context,foundations,roads,joins);
 const edges=new Map(network.edges.map(e=>[e.id,e])),nodes=new Map(network.nodes.map(n=>[n.id,n])),newIds=new Set(network.newEdges.map(e=>e.id)),descriptors=[];
 const ownedMaterials=[];
 const own=(p)=>{const material=new T.MeshStandardMaterial(p);ownedMaterials.push(material);return material;};
 const roadMat=roadMaterial||own({color:0x9c998f,roughness:.93,side:T.DoubleSide}),terrainMat=referenceMaterial||own({color:0x667260,roughness:1,side:T.DoubleSide}),foundationMat=foundationMaterial||own({color:0x786c55,roughness:1,side:T.DoubleSide});
 for(const e of network.newEdges)descriptors.push(...partitionRibbon(T,e,tileSize));
 for(const n of network.nodes){
  const incident=network.edges.filter(e=>e.from===n.id||e.to===n.id);
  if(incident.length<2||!incident.some(e=>newIds.has(e.id)))continue;
  // The 5.5m source junction blend is a reserved future transition area,
  // not a blanket walk permission. Only a small matching-width join is
  // created, and never if one of the incident gates/transport paths is shut.
  if(incident.some(e=>e.mode!=='walk'))continue;
  descriptors.push(joinDescriptor(T,n,Math.min(...incident.map(e=>e.width)),incident.map(e=>e.id)));
 }
 if(includeTerrain)descriptors.push(...terrainDescriptors(T,network,blueprints,rawPlans,tileSize,terrainMargin,terrainGridStep,options.region01CompositionC));
 const nearbyDescriptors=createInterconnectDescriptorIndex(descriptors,tileSize);
 const resident=new Map(),walkSurfaces=[],foundationSurfaces=[],junctionSurfaces=[],terrainSurfaces=[],byEdge=new Map(),stats={loads:0,unloads:0,terrainBuilds:0,emptyTerrainTiles:0,peakRoadChunks:0,peakFoundationChunks:0,peakTerrainChunks:0,totalDescriptors:descriptors.length,lastExaminedDescriptors:0};
 let currentState={},currentPosition=null,disposed=false;
 const isOpen=(e,state=currentState)=>!!e&&interconnectEdgeOpen(network,e,blueprints,state,{allowTransport:false});
 const descriptorOpen=d=>d.kind==='terrain'?!d.empty:['road','foundation'].includes(d.kind)?isOpen(edges.get(d.edgeId)):d.incidentIds.every(id=>isOpen(edges.get(id)));
 function attach(d){
  const geometry=d.kind==='terrain'?d.buildGeometry():descriptorGeometry(T,d);
  if(d.kind==='terrain'){stats.terrainBuilds++;if(!geometry){d.empty=true;stats.emptyTerrainTiles++;return;}}
  const m=new T.Mesh(geometry,d.kind==='terrain'?terrainMat:d.kind==='foundation'?foundationMat:roadMat);m.name=d.id;m.receiveShadow=true;
  m.userData={chunkId:d.id,kind:d.kind,edgeId:d.edgeId??null,nodeId:d.nodeId??null,walkable:d.walkable,referenceOnly:!!d.referenceOnly};
  if(d.kind==='road'){roads.add(m);walkSurfaces.push(m);if(!byEdge.has(d.edgeId))byEdge.set(d.edgeId,new Set());byEdge.get(d.edgeId).add(m);}
  else if(d.kind==='foundation'){foundations.add(m);foundationSurfaces.push(m);}else if(d.kind==='join'){joins.add(m);junctionSurfaces.push(m);}else{context.add(m);terrainSurfaces.push(m);}
  resident.set(d.id,{descriptor:d,mesh:m});stats.loads++;
 }
 function removeFrom(arr,item){const i=arr.indexOf(item);if(i>=0)arr.splice(i,1);}
 function detach(id){
  const x=resident.get(id);if(!x)return;const {descriptor:d,mesh:m}=x;m.removeFromParent();m.geometry.dispose();resident.delete(id);stats.unloads++;
  if(d.kind==='road'){removeFrom(walkSurfaces,m);byEdge.get(d.edgeId)?.delete(m);if(!byEdge.get(d.edgeId)?.size)byEdge.delete(d.edgeId);}
  else if(d.kind==='foundation')removeFrom(foundationSurfaces,m);else if(d.kind==='join')removeFrom(junctionSurfaces,m);else removeFrom(terrainSurfaces,m);
 }
 function update(position,state=currentState){
  if(disposed)return;const p=asPoint(position);if(!Number.isFinite(p[0])||!Number.isFinite(p[1]))return;
  currentPosition=[...p];currentState=state;
  for(const [id,x] of resident)if(!descriptorOpen(x.descriptor)||distanceBounds(p,x.descriptor.bounds)>unloadRadius)detach(id);
  // Pedestrian meshes attach synchronously before the movement raycast.
  // Nonwalking scenery is streamed nearest-first with a bounded per-update budget.
  const {matches,examined}=nearbyDescriptors(p,loadRadius);stats.lastExaminedDescriptors=examined;
  for(const {descriptor:d} of matches)if(d.kind!=='terrain'&&!resident.has(d.id)&&descriptorOpen(d))attach(d);
  const nearby=matches.filter(({descriptor:d})=>d.kind==='terrain'&&!resident.has(d.id)&&descriptorOpen(d)).sort((a,b)=>a.distance-b.distance||a.order-b.order);
  for(const {descriptor:d} of nearby.slice(0,maxTerrainBuildsPerUpdate))attach(d);
  stats.peakRoadChunks=Math.max(stats.peakRoadChunks,walkSurfaces.length);stats.peakFoundationChunks=Math.max(stats.peakFoundationChunks,foundationSurfaces.length);stats.peakTerrainChunks=Math.max(stats.peakTerrainChunks,terrainSurfaces.length);
  group.updateMatrixWorld(true);
 }
 const ray=new T.Raycaster(),origin=new T.Vector3(),down=new T.Vector3(0,-1,0);
 function closestCenter(edge,p,expectedHeight){
  let best=null;for(let i=1;i<edge.points.length;i++){
   const q=pointSegment(p,edge.points[i-1],edge.points[i]);
   // Height prevents an overlapping/elevated nearby ribbon from becoming a
   // shortcut. Within a single exact edge choose the closest valid grade.
   if(Number.isFinite(expectedHeight)&&Math.abs(q.height-expectedHeight)>.35)continue;
   if(!best||q.distance<best.distance)best={...q,segment:i-1};
  }return best;
 }
 function querySurface(edgeId,position,{avatarRadius=.32,heightTolerance=.25}={}){
  const edge=edges.get(edgeId),p=asPoint(position);
  if(!newIds.has(edgeId)||!isOpen(edge)||!Number.isFinite(p[0])||!Number.isFinite(p[1]))return null;
  const q=closestCenter(edge,p,p[2]);
  if(!q||q.distance>edge.width/2-avatarRadius+.00001)return null;
  const meshes=[...(byEdge.get(edgeId)||[])];if(!meshes.length)return null;
  const cast=(x,z)=>{origin.set(x,q.height+5,z);ray.set(origin,down);ray.near=0;ray.far=10;return ray.intersectObjects(meshes,false).filter(hit=>Math.abs(hit.point.y-q.height)<heightTolerance);};
  let hits=cast(p[0],p[1]),rayOffset=0;
  if(!hits.length){
   // The actual indexed Three vertex buffers are Float32. At an exact
   // shared endpoint a double-precision ray can otherwise miss both
   // triangles by <0.1mm; retry only its literally stored float position.
   const x=Math.fround(p[0]),z=Math.fround(p[1]);rayOffset=Math.hypot(x-p[0],z-p[1]);
   if(rayOffset>.0002)return null;hits=cast(x,z);
  }
  if(!hits.length)return null;
  const hit=hits.sort((a,b)=>Math.abs(a.point.y-q.height)-Math.abs(b.point.y-q.height))[0];
  if(Number.isFinite(p[2])&&Math.abs(hit.point.y-p[2])>heightTolerance)return null;
  return {edgeId,chunkId:hit.object.userData.chunkId,height:hit.point.y,segment:q.segment,lateral:q.distance,rayOffset,point:[p[0],p[1],hit.point.y]};
 }
 function canWalkSegment(edgeId,from,to,{avatarRadius=.32,maxSubstep=.1}={}){
  const a=asPoint(from),b=asPoint(to);if(!(maxSubstep>0&&maxSubstep<=.1))throw Error('walking requires collision-safe 10cm substeps');
  const n=Math.max(1,Math.ceil(dist2(a,b)/maxSubstep));let previous=null,last=null;
  for(let i=0;i<=n;i++){
   const f=i/n,p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Number.isFinite(a[2])&&Number.isFinite(b[2])?a[2]+(b[2]-a[2])*f:undefined];
   const q=querySurface(edgeId,p,{avatarRadius});if(!q||previous!==null&&!validGroundStep(previous,q.height))return {ok:false,reason:q?'height-step':'closed-off-road-or-unresident',last};
   previous=q.height;last=q.point;
  }
  return {ok:true,point:last};
 }
 function canStep(edgeId,from,to,opts={}){
  if(dist2(asPoint(from),asPoint(to))>.100001)return {ok:false,reason:'movement-substep-too-large'};
  return canWalkSegment(edgeId,from,to,opts);
 }
 function transitionAtNode(nodeId,fromEdgeId,toEdgeId,position,{arrivalTolerance=.06}={}){
  const node=nodes.get(nodeId),a=edges.get(fromEdgeId),b=edges.get(toEdgeId),p=asPoint(position);
  if(!node||!a||!b||a.id===b.id||!isOpen(a)||!isOpen(b)||!a.bidirectional&&nodeId!==a.to||!b.bidirectional&&nodeId!==b.from)return null;
  const aPort=a.from===nodeId?a.ports.from:a.to===nodeId?a.ports.to:null,bPort=b.from===nodeId?b.ports.from:b.to===nodeId?b.ports.to:null;
  if(!aPort||!bPort||!same(aPort.world,node.point)||!same(bPort.world,node.point))return null;
  if(!Number.isFinite(p[2])||dist2(p,node.point)>arrivalTolerance||Math.abs(p[2]-node.point[2])>arrivalTolerance)return null;
  // A current new-road side must actually have its physical mesh resident
  // before the transition. A source-local side is owned by its provider.
  if(newIds.has(a.id)&&!querySurface(a.id,node.point,{avatarRadius:0})||newIds.has(b.id)&&!querySurface(b.id,node.point,{avatarRadius:0}))return null;
  return {nodeId,point:[...node.point],fromPort:aPort.id,toPort:bPort.id,fromHeading:aPort.heading,toHeading:bPort.heading,fromWidth:aPort.width,toWidth:bPort.width,requiresSourceProvider:[a,b].filter(e=>!newIds.has(e.id)).map(e=>e.id)};
 }
 function projectPoint(spec,state=currentState,options={}){
  // Never choose a nearby road implicitly. The input is a raycast-selected
  // edge ID and an actual world point; an old source provider must supply
  // its own authoritative synchronous surface query.
  if(!spec||typeof spec.edgeId!=='string'||!spec.point)return null;
  const edge=edges.get(spec.edgeId),p=asPoint(spec.point),radius=options.avatarRadius??.32;
  if(!edge||edge.mode!=='walk'||!isOpen(edge,state)||!Number.isFinite(p[0])||!Number.isFinite(p[1])||!Number.isFinite(p[2]))return null;
  const surfaceAt=(point)=>{
   const center=closestCenter(edge,point,point[2]);
   if(!center||center.distance>edge.width/2-radius+.00001)return null;
   const result=newIds.has(edge.id)?querySurface(edge.id,point,{avatarRadius:radius}):options.sourceSurfaceQuery?.(edge.id,point,{avatarRadius:radius,heightTolerance:.25});
   if(!result||!Number.isFinite(result.height)||Number.isFinite(point[2])&&Math.abs(result.height-point[2])>.25||Math.abs(result.height-center.height)>.25)return null;
   return [point[0],point[1],result.height];
  };
  const actual=surfaceAt(p),q=closestCenter(edge,p,p[2]);if(!actual||!q)return null;
  const center=surfaceAt([q.x,q.z,q.height]);if(!center)return null;
  // A projection is itself a real WALK across the selected surface, not
  // permission to snap the avatar onto the centreline.
  const count=Math.max(1,Math.ceil(dist2(actual,center)/.1)),approach=[actual];
  for(let i=1;i<=count;i++){
   const f=i/count,point=[actual[0]+(center[0]-actual[0])*f,actual[1]+(center[1]-actual[1])*f,approach.at(-1)[2]],surface=surfaceAt(point);
   if(!surface||!validGroundStep(approach.at(-1)[2],surface[2]))return null;
   if(!same(approach.at(-1),surface))approach.push(surface);
  }
  if(!same(approach.at(-1),center))approach.push(center);
  const loc=q.segment+q.t,last=edge.points.length-1,nodeId=loc<1e-7?edge.from:Math.abs(loc-last)<1e-7?edge.to:null;
  return {edgeId:edge.id,point:actual,center,segment:q.segment,t:q.t,location:loc,nodeId,approach};
 }
 function partialPoints(edge,a,b,start,end){
  if(a>b)return [...partialPoints(edge,b,a,end,start)].reverse();
  const points=[start];
  for(let i=Math.floor(a+1e-8)+1;i<b-1e-8;i++)if(i>=0&&i<edge.points.length)points.push(edge.points[i]);
  if(!same(points.at(-1),end))points.push(end);
  return points;
 }
 function joinPoints(...groups){const out=[];for(const ps of groups)for(const p of ps)if(!out.length||!same(out.at(-1),p))out.push(p);return out;}
 const polyLength=ps=>ps.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-ps[i][0],p[1]-ps[i][1],p[2]-ps[i][2]),0);
 function partialLeg(edge,from,to,points){return {edgeId:edge.id,kind:edge.kind,mode:'walk',partial:true,from,to,points,length:polyLength(points)};}
 function routeBetweenPoints(from,to,state=currentState,options={}){
  if(typeof from==='string'&&typeof to==='string'){
   const direct=route(from,to,state,options);return direct?{...direct,startProjection:null,endProjection:null}:null;
  }
  const fromProjection=typeof from==='string'?null:projectPoint(from,state,options),toProjection=typeof to==='string'?null:projectPoint(to,state,options);
  if(typeof from!=='string'&&!fromProjection||typeof to!=='string'&&!toProjection)return null;
  const invalidNode=x=>typeof x==='string'&&!nodes.has(x);if(invalidNode(from)||invalidNode(to))return null;
  if(fromProjection&&toProjection&&fromProjection.edgeId===toProjection.edgeId&&same(fromProjection.point,toProjection.point))return {from:null,to:null,length:0,legs:[],startProjection:fromProjection,endProjection:toProjection};
  const startOptions=[],endOptions=[];
  if(!fromProjection)startOptions.push({nodeId:from,leg:null});
  else{
   const p=fromProjection,e=edges.get(p.edgeId),last=e.points.length-1;
   // Directed edges can only move toward their legal outgoing endpoint.
   for(const [location,nodeId,end] of [[0,e.from,e.points[0]],[last,e.to,e.points.at(-1)]]){
    if(!e.bidirectional&&location<p.location-1e-8)continue;
    const points=joinPoints(p.approach,partialPoints(e,p.location,location,p.center,end));
    startOptions.push({nodeId,leg:partialLeg(e,null,nodeId,points)});
   }
  }
  if(!toProjection)endOptions.push({nodeId:to,leg:null});
  else{
   const p=toProjection,e=edges.get(p.edgeId),last=e.points.length-1;
   for(const [location,nodeId,start] of [[0,e.from,e.points[0]],[last,e.to,e.points.at(-1)]]){
    if(!e.bidirectional&&location>p.location+1e-8)continue;
    const points=joinPoints(partialPoints(e,location,p.location,start,p.center),[...p.approach].reverse());
    endOptions.push({nodeId,leg:partialLeg(e,nodeId,null,points)});
   }
  }
  let best=null;
  function offer(legs){
   const list=legs.filter(Boolean),total=list.reduce((n,l)=>n+l.length,0);
   // Every consecutive physical leg meets the same world XZ/elevation,
   // including the original local-provider port. No chord across a corner.
   for(let i=1;i<list.length;i++)if(!same(list[i-1].points.at(-1),list[i].points[0]))return;
   if(!best||total<best.length-1e-8)best={from:typeof from==='string'?from:null,to:typeof to==='string'?to:null,length:total,legs:list,startProjection:fromProjection,endProjection:toProjection};
  }
  if(fromProjection&&toProjection&&fromProjection.edgeId===toProjection.edgeId){
   const a=fromProjection,b=toProjection,e=edges.get(a.edgeId);
   if(e.bidirectional||a.location<=b.location+1e-8)offer([partialLeg(e,null,null,joinPoints(a.approach,partialPoints(e,a.location,b.location,a.center,b.center),[...b.approach].reverse()))]);
  }
  for(const a of startOptions)for(const b of endOptions){
   const middle=route(a.nodeId,b.nodeId,state,options);if(!middle)continue;
   offer([a.leg,...middle.legs,b.leg]);
  }
  return best;
 }
 function route(from,to,state=currentState,opts={}){return findInterconnectRoute(network,blueprints,from,to,state,opts);}
 group.userData={walkSurfaces,foundationSurfaces,junctionSurfaces,terrainSurfaces,technicalInterconnect:true,walkabilityRequiresSelectedEdge:true};
 return {group,walkSurfaces,foundationSurfaces,junctionSurfaces,terrainSurfaces,descriptors,resident,stats,update,querySurface,canStep,canWalkSegment,transitionAtNode,projectPoint,routeBetweenPoints,route,
  get state(){return currentState;},get position(){return currentPosition;},
  dispose(){if(disposed)return;disposed=true;for(const id of [...resident.keys()])detach(id);ownedMaterials.forEach(m=>m.dispose());group.clear();}
 };
}
