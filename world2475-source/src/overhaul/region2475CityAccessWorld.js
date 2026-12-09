// Staging only: the city access graph names twelve routes through ONE existing
// city, not twelve additional parallel paved roads. Keep the authored city
// geometry authoritative and stream exact graph ribbon/support as nonrendered
// selection masks. Never add the masks to the host's general collision list.
import {createRegion2475InterconnectWorld} from './region2475InterconnectWorld.js';
import {interconnectEdgeOpen} from './region2475Interconnect.js';
import {cityWalkable} from './city2475Layout.js';
import {validGroundStep} from './worldPhysicalCollision.js';
const point=p=>Array.isArray(p)?p:[p.x,p.z,p.y??p.h];
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

export function createRegion2475CityAccessWorld(T,network,blueprints,{citySurfaces,region01CompositionC=false,cityCollision=cityWalkable,cityActive=()=>true,tileSize=32,loadRadius=48,unloadRadius=72}={}){
 if(typeof citySurfaces!=='function')throw Error('authoritative city outdoor walkSurfaces callback required');
 const access=network.sourceEdges.filter(e=>e.kind==='source-city-access');
 if(access.length!==12||new Set(access.map(e=>e.region)).size!==12||access.some(e=>e.mode!=='walk'||!e.bidirectional))throw Error('expected twelve exact city access edges');
 // Reuse unchanged proven triangle partitioner, not a second hand-drawn road.
 // The masks retain physical ribbon and support triangles, but cannot be drawn
 // over existing pavement or replace the city terrain/bridge raycast.
 const connectors=network.sourceEdges.filter(e=>e.kind==='source-city-connector');
 if(connectors.length!==24||new Set(connectors.map(e=>e.region)).size!==12)throw Error('expected 24 exact city connectors');
 const physical=createRegion2475InterconnectWorld(T,{...network,newEdges:connectors},blueprints,{includeTerrain:false,tileSize,loadRadius,unloadRadius});
 physical.group.name='2475 city mouths to regional entrances';
 // Interconnect owns all junction disks touching its new edges. Local/city
 // mouths already have ground. Keep only connector-only split-node joins
 // here and do not stack duplicate coplanar junction disks.
 const newNodeIds=new Set(network.newEdges.flatMap(e=>[e.from,e.to]));
 for(let i=physical.descriptors.length-1;i>=0;i--){const d=physical.descriptors[i];if(d.kind==='join'&&(newNodeIds.has(d.nodeId)||!d.nodeId.startsWith('spoke:')))physical.descriptors.splice(i,1);}

 const masks=createRegion2475InterconnectWorld(T,{...network,newEdges:access},blueprints,{includeTerrain:false,tileSize,loadRadius,unloadRadius});
 const group=new T.Group();group.name='2475 city access route selection (existing city support only)';
 masks.group.visible=false;group.add(masks.group,physical.group);
 group.userData={walkSurfaces:physical.walkSurfaces,cityAccess:true,selectionOnly:false};
 const connectorIds=new Set(connectors.map(e=>e.id));
 const ids=new Set(access.map(e=>e.id)),edgeById=new Map([...access,...connectors].map(e=>[e.id,e]));
 const ray=new T.Raycaster(),o=new T.Vector3(),down=new T.Vector3(0,-1,0);
 let active=false,currentState={};
 // Artwork is confined to the last metres of the outward Bastione connector.
 const mouth=region01CompositionC?connectors.find(e=>e.id==='city-spoke-out:01'):null;
 const end=mouth?.points.at(-1),variants=new Map();
 let earth;
 function dressBastione(){
  if(!mouth)return;
  for(const {descriptor:d,mesh} of physical.resident.values()){
   if(d.edgeId!==mouth.id||mesh.userData.bastioneVerge||end[0]<d.bounds.minX-9||end[0]>d.bounds.maxX+9||end[1]<d.bounds.minZ-9||end[1]>d.bounds.maxZ+9)continue;
   const base=mesh.material;
   if(!variants.has(base)){
    if(!earth){earth=new T.TextureLoader().load('/assets/regions2475/01/earth.png');earth.wrapS=earth.wrapT=T.RepeatWrapping;earth.colorSpace=T.SRGBColorSpace;}
    const mat=base.clone();mat.transparent=true;mat.depthWrite=false;
    mat.onBeforeCompile=shader=>{
     shader.uniforms.bastioneAxis={value:direction};
     shader.uniforms.bastioneEnd={value:new T.Vector2(end[0],end[1])};
     shader.uniforms.bastioneEarth={value:earth};
     shader.vertexShader='varying vec2 bastioneXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bastioneXZ=position.xz;');
     shader.fragmentShader='varying vec2 bastioneXZ; uniform vec2 bastioneEnd,bastioneAxis; uniform sampler2D bastioneEarth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 delta=bastioneXZ-bastioneEnd;
      float distanceToMouth=length(delta);
      float blend=1.-smoothstep(4.,9.,distanceToMouth);
      vec3 earthColor=texture2D(bastioneEarth,bastioneXZ*.45).rgb*vec3(.76,.69,.52);
      diffuseColor.rgb=mix(diffuseColor.rgb,earthColor,blend);
      float t=dot(delta,bastioneAxis);
      float side=dot(delta,vec2(-bastioneAxis.y,bastioneAxis.x));
      diffuseColor.a*=mix(1.,smoothstep(.08+.08*sin(side*2.3),2.25+.18*cos(side*1.6),t),blend);`);
    };
    const prev=mouth.points.at(-2),direction=new T.Vector2(prev[0]-end[0],prev[1]-end[1]).normalize();
    variants.set(base,mat);
   }
   mesh.material=variants.get(base);mesh.userData.bastioneVerge=true;
  }
 }
 function update(position,state={}){
  active=cityActive()===true;currentState=state;
  physical.update(position,state);dressBastione();
  // Never retain urban masks when an interior replaces the outside ground.
  masks.update(active?position:[1e8,1e8,0],state);
 }
 function querySurface(edgeId,position,{avatarRadius=.32,heightTolerance=.25}={}){
  if(!Number.isFinite(avatarRadius)||avatarRadius<0||avatarRadius>.825||!Number.isFinite(heightTolerance)||heightTolerance<=0||heightTolerance>.25)return null;
  if(connectorIds.has(edgeId)){const p=point(position);if(!p.every(Number.isFinite))return null;return physical.querySurface(edgeId,p,{avatarRadius,heightTolerance});}
  if(!active||!cityActive()||!ids.has(edgeId))return null;
  const p=point(position);
  if(!p.every(Number.isFinite)||!cityCollision(p[0],p[1],avatarRadius))return null;
  // Mask elevation is the technical graph datum, not the city's current
  // rendered height. Actual city ray is always required below.
  const mask=masks.querySurface(edgeId,[p[0],p[1],0],{avatarRadius,heightTolerance:.02});
  if(!mask)return null;
  const surfaces=citySurfaces();
  if(!Array.isArray(surfaces)||!surfaces.length)return null;
  const allowed=surfaces.filter(m=>{for(let a=m;a;a=a.parent)if(a.visible===false)return false;return m.isMesh&&m.geometry;});
  for(const m of allowed)m.updateWorldMatrix(true,false);
  o.set(p[0],2,p[1]);ray.set(o,down);ray.near=0;ray.far=4;
  const hit=ray.intersectObjects(allowed,false)[0];
  if(!hit||Math.abs(hit.point.y)> .25||Math.abs(hit.point.y-p[2])>heightTolerance)return null;
  return {...mask,height:hit.point.y,point:[p[0],p[1],hit.point.y],schematicHeight:0,actualMeshId:hit.object.uuid};
 }
 function canStep(edgeId,from,to,opts={}){
  const a=point(from),b=point(to);if(length(a,b)>.100001)return {ok:false,reason:'movement-substep-too-large'};
  const q=querySurface(edgeId,a,opts),r=querySurface(edgeId,b,opts);
  if(!q||!r||!validGroundStep(q.height,r.height))return {ok:false,reason:'closed-off-route-or-no-city-support'};
  return {ok:true,point:r.point};
 }
 function portReceipt(edgeId,nodeId,position,{arrivalTolerance=.06}={}){
  const e=edgeById.get(edgeId),port=e?.from===nodeId?e.ports.from:e?.to===nodeId?e.ports.to:null,p=point(position);
  if(!port||length(p,port.world)>arrivalTolerance)return null;
  const q=querySurface(edgeId,p,{avatarRadius:0});
  if(!q||Math.abs(q.height-p[2])>arrivalTolerance)return null;
  const elevationDelta=q.height-port.world[2];
  // Graph coordinates are unchanged. Host must physically verify adjoining
  // source connector step; never report schematic 0 as actual arrival.
  return {edgeId,nodeId,portId:port.id,point:q.point,graphPoint:[...port.world],elevationDelta,exactGraphHeight:Math.abs(elevationDelta)<=arrivalTolerance,requiresAdjoiningSurfaceVerification:true};
 }
 function transitionAtNode(nodeId,fromEdgeId,toEdgeId,position,{localSurfaceQuery,arrivalTolerance=.06}={}){
  const a=network.edges.find(e=>e.id===fromEdgeId),b=network.edges.find(e=>e.id===toEdgeId),n=network.nodes.find(n=>n.id===nodeId);
  if(!a||!b||!n||a.id===b.id||!interconnectEdgeOpen(network,a,blueprints,currentState,{allowTransport:false})||!interconnectEdgeOpen(network,b,blueprints,currentState,{allowTransport:false})||!a.bidirectional&&a.to!==nodeId||!b.bidirectional&&b.from!==nodeId||![a,b].some(e=>connectorIds.has(e.id))||![a,b].every(e=>e.mode==='walk'&&(e.from===nodeId||e.to===nodeId)))return null;
  const p=point(position);if(!p.every(Number.isFinite)||length(p,n.point)>arrivalTolerance)return null;
  const get=(e,h)=>{const q=[n.point[0],n.point[1],h];return (ids.has(e.id)||connectorIds.has(e.id)?querySurface(e.id,q,{avatarRadius:0}):localSurfaceQuery?.(e.id,q,{avatarRadius:0,heightTolerance:.25}));};
  const u=get(a,p[2]),v=get(b,n.point[2]);
  if(!u||!v||Math.abs(u.height-p[2])>arrivalTolerance||Math.abs(v.height-n.point[2])>.25||!validGroundStep(u.height,v.height))return null;
  return {nodeId,fromPort:(a.from===nodeId?a.ports.from:a.ports.to).id,toPort:(b.from===nodeId?b.ports.from:b.ports.to).id,fromPoint:[n.point[0],n.point[1],u.height],toPoint:[n.point[0],n.point[1],v.height],physicalStep:v.height-u.height,graphPoint:[...n.point]};
 }
 return {group,access,connectors,walkSurfaces:physical.walkSurfaces,foundationSurfaces:physical.foundationSurfaces,descriptors:physical.descriptors,urbanMaskDescriptors:masks.descriptors,stats:physical.stats,resident:physical.resident,update,querySurface,sourceSurfaceQuery:querySurface,canStep,portReceipt,transitionAtNode,dispose(){active=false;earth?.dispose();for(const mat of variants.values())mat.dispose();masks.dispose();physical.dispose();group.clear();}};
}
