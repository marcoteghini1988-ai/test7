// Private staging route authority. No geometry guessing, broad nearest-road
// snapping, teleport, or inferred action completion. Coordinates [x,z,h].
import {findInterconnectRoute,interconnectEdgeOpen} from './region2475Interconnect.js';
import {validGroundStep} from './worldPhysicalCollision.js';

const p3=p=>Array.isArray(p)?p:[p?.x,p?.z,p?.y??p?.h];
const finite=p=>p.length===3&&p.every(Number.isFinite);
const dxz=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const equal=(a,b,eps=1e-7)=>dxz(a,b)<=eps&&Math.abs(a[2]-b[2])<=eps;
const polyLength=points=>points.slice(1).reduce((n,p,i)=>n+Math.hypot(dxz(points[i],p),p[2]-points[i][2]),0);
const unique=points=>points.filter((p,i)=>!i||!equal(p,points[i-1]));
const radius=.32,arrival=.06,tolerance=.25;

export function createRegion2475AssemblyNavigation({
 network,blueprints,cityAccess,interconnect,localSurfaceQuery,selectedRoomQuery,
 cityFreeQuery,cityFreeRoute,transportQuery,transportEnabled=()=>false,state={}
}){
 if(!network||!cityAccess?.querySurface||!interconnect?.querySurface||!interconnect?.projectPoint)throw Error('authoritative providers required');
 const edges=new Map(network.edges.map(e=>[e.id,e])),nodes=new Map(network.nodes.map(n=>[n.id,n])),newIds=new Set(network.newEdges.map(e=>e.id));
 let current=null, itinerary=null,legIndex=-1,currentState=state,driven=null,pendingMount=null,stepQueryScope=null;
 const activeTransport=e=>!!e&&e.mode!=='walk'&&typeof transportQuery==='function'&&transportEnabled(e,currentState)===true;
 const open=e=>!!e&&interconnectEdgeOpen(network,e,blueprints,currentState,{allowTransport:activeTransport(e)});
 function validate(q,p,{heightTolerance=tolerance}={}){
  if(!q||!Number.isFinite(q.height)||Math.abs(q.height-p[2])>heightTolerance)return null;
  if(q.point){const hit=p3(q.point);if(!finite(hit)||dxz(hit,p)>.0002||Math.abs(hit[2]-q.height)>.0002)return null;}
  return {...q,height:q.height,point:[p[0],p[1],q.height]};
 }
 function withinExactRibbon(e,p,r){
  for(let i=1;i<e.points.length;i++){
   const a=e.points[i-1],b=e.points[i],dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/den)):0;
   if(Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)<=e.width/2-r+.00001&&Math.abs(p[2]-(a[2]+(b[2]-a[2])*t))<=.35)return true;
  }
  return false;
 }
 function queryEdge(id,position,opts={}){
  const e=edges.get(id),p=p3(position);if(!finite(p)||!open(e))return null;
  const r=opts.avatarRadius??radius,ht=opts.heightTolerance??tolerance;
  if(!Number.isFinite(r)||r<0||r>.9||!Number.isFinite(ht)||ht<=0||ht>tolerance)return null;
  const options={avatarRadius:r,heightTolerance:ht,state:currentState};
  if((e.kind==='source-local'||e.mode!=='walk')&&!withinExactRibbon(e,p,r))return null;
  let result=null;
  if(e.mode!=='walk')result=activeTransport(e)?transportQuery?.(e,p,options):null;
  else if(newIds.has(id))result=interconnect.querySurface(id,p,options);
  else if(e.kind==='source-city-access'||e.kind==='source-city-connector')result=cityAccess.querySurface(id,p,options);
  else if(e.kind==='source-local')result=localSurfaceQuery?.(id,p,options);
  return validate(result,p,options);
 }
 function queryCity(position,opts={}){
  const p=p3(position);if(!finite(p))return null;
  return validate(cityFreeQuery?.(p,{avatarRadius:opts.avatarRadius??radius,heightTolerance:opts.heightTolerance??tolerance,state:currentState}),p,opts);
 }
 function drivenQuery(e,position,motherId){
  const p=p3(position);if(!finite(p)||!open(e)||!activeTransport(e)||!e.localEdge?.gate?.id?.endsWith(':'+motherId))return null;
  // Actual child CURRENT sample only. Unlike ordinary walking, no assumed
  // midpoint or graph grade: authored flight can rise above the flat graph.
  // Require canonical provider identity and exact actual world position.
  const hit=transportQuery(e,p,{avatarRadius:0,heightTolerance:.025,positionTolerance:.025,state:currentState});
  if(!hit||hit.motherId!==motherId||!hit.point)return null;
  const result=validate(hit,p,{heightTolerance:.025});
  if(!result||!equal(result.point,p,.0002))return null;
  return result;
 }
 // Exact results are shared only inside one synchronous physical substep. No results
 // survive a step, change of selected surface, state identity, or transport.
 function beginStepQueries(){const scope={current,state:currentState,cache:new Map()};stepQueryScope=scope;return scope;}
 function endStepQueries(scope){if(stepQueryScope===scope)stepQueryScope=null;}
 function querySelected(position,opts={}){
  const scope=stepQueryScope;
  if(!scope||!current||scope.current!==current||scope.state!==currentState||(current.mode!=='city'&&current.mode!=='edge'))return querySelectedUncached(position,opts);
  const p=p3(position);
  if(!finite(p)||Object.keys(opts).some(k=>k!=='avatarRadius'&&k!=='heightTolerance')||[opts.avatarRadius,opts.heightTolerance].some(v=>v!==undefined&&!Number.isFinite(v)))return querySelectedUncached(position,opts);
  const key=[p[0],p[1],p[2],opts.avatarRadius??'u',opts.heightTolerance??'u'].join('|');
  if(scope.cache.has(key))return scope.cache.get(key);
  const result=querySelectedUncached(position,opts);scope.cache.set(key,result);return result;
 }
 function querySelectedUncached(position,opts={}){
  if(current?.mode==='city')return queryCity(position,opts);
  if(current?.mode==='edge'){
   const road=queryEdge(current.edgeId,position,opts);
   if(road||!selectedRoomQuery||!open(edges.get(current.edgeId)))return road;
   const p=p3(position);if(!finite(p))return null;
   return validate(selectedRoomQuery(current.edgeId,p,opts),p,opts);
  }
  if(current?.mode==='transport'||current?.mode==='transport-dock'){
   const p=p3(position);if(!finite(p)||!equal(p,current.point,.0002))return null;
   if(current.mode==='transport'&&driven&&!driven.terminal)return drivenQuery(edges.get(driven.edgeId),p,driven.motherId);
   // Only stationary rendering of an already verified terminal sample.
   // No walking permission, route projection or arbitrary ground fallback.
   return {height:current.point[2],point:[...current.point],stationaryTransport:true};
  }
  return null;
 }
 function snapshot(){return current?{...current,point:[...current.point]}:null;}
 function initialize(spec){
  if(current||!spec||!finite(p3(spec.point)))return null;
  const mode=spec.mode,query=mode==='city'?queryCity(spec.point):mode==='edge'&&edges.get(spec.edgeId)?.mode==='walk'?queryEdge(spec.edgeId,spec.point):null;
  if(!query)return null;current={mode,edgeId:mode==='edge'?spec.edgeId:null,point:query.point};return snapshot();
 }
 function setState(next){currentState=next??{};return snapshot();}
 function authoritativeHeightAt(x,z,expectedY){
  if(!current||!Number.isFinite(x)||!Number.isFinite(z))return null;
  if(current.mode==='transport'||current.mode==='transport-dock')return dxz([x,z],current.point)<=.0002?querySelected(current.point)?.height??null:null;
  return querySelected([x,z,Number.isFinite(expectedY)?expectedY:current.point[2]])?.height??null;
 }
 function selectedSurfaceAt(position){return querySelected(position);}
 function canCommitStep(from,to){
  if(!current)return {ok:false,reason:'navigation-not-initialized'};
  if(current.mode==='transport'||current.mode==='transport-dock')return {ok:false,reason:'driven-transport-only'};
  const a=p3(from),b=p3(to);if(!Number.isFinite(a[0])||!Number.isFinite(a[1])||!Number.isFinite(b[0])||!Number.isFinite(b[1]))return {ok:false,reason:'bad-coordinates'};
  if(dxz(a,current.point)>.0002||Number.isFinite(a[2])&&Math.abs(a[2]-current.point[2])>arrival)return {ok:false,reason:'stale-origin'};
  if(dxz(a,b)>.100001)return {ok:false,reason:'movement-substep-too-large'};
  const before=querySelected(current.point),after=querySelected([b[0],b[1],Number.isFinite(b[2])?b[2]:current.point[2]]);
  if(!before||!after)return {ok:false,reason:'closed-off-selected-surface'};
  const ability=current.mode==='edge'&&activeTransport(edges.get(current.edgeId));
  if(dxz(a,b)>.001){const mid=querySelected([(a[0]+b[0])/2,(a[1]+b[1])/2,(before.height+after.height)/2]);if(!mid)return {ok:false,reason:'missing-midstep-support'};if(!validGroundStep(before.height,mid.height,{ability})||!validGroundStep(mid.height,after.height,{ability}))return {ok:false,reason:'height-step'};}
  if(!validGroundStep(before.height,after.height,{ability}))return {ok:false,reason:'height-step'};
  return {ok:true,point:after.point,edgeId:current.edgeId};
 }
 function commitStep(from,to){
  const result=canCommitStep(from,to);if(result.ok){if(!equal(current.point,result.point,.0002))pendingMount=null;current={...current,point:result.point};}return result;
 }
 function portFor(e,nodeId){return e.from===nodeId?e.ports?.from:e.to===nodeId?e.ports?.to:null;}
 function atNode(e,nodeId,canEnter){
  const n=nodes.get(nodeId),port=portFor(e,nodeId);
  if(!n||!port||!equal(n.point,port.world)||!e.bidirectional&&(canEnter?e.from!==nodeId:e.to!==nodeId))return null;
  return n;
 }
 function transitionReceipt(id,{nodeId}={}){
  if(!current||current.mode==='transport'||current.mode==='transport-dock')return null;
  if(current.mode==='edge'&&current.edgeId===id)return open(edges.get(id))&&querySelected(current.point)?{point:[...current.point],edgeId:id}:null;
  const next=edges.get(id);if(!open(next)||next.mode!=='walk'||!nodeId)return null;
  const node=atNode(next,nodeId,true);if(!node||dxz(current.point,node.point)>arrival)return null;
  const old=current.mode==='edge'?edges.get(current.edgeId):null;
  if(old){if(!open(old)||!atNode(old,nodeId,false))return null;}
  else if(next.kind!=='source-city-access'&&!(next.kind==='source-city-connector'&&node.kind==='city-mouth'))return null;
  // Actual current point must be at source node, not just geometrically near.
  // Rays at the exact port confirm both physical meshes; movement is a tiny
  // valid physical join only, never a chord across nearby roads.
  const currentRay=querySelected(current.point,{avatarRadius:0});
  const from=old?queryEdge(old.id,[node.point[0],node.point[1],current.point[2]],{avatarRadius:0}):queryCity([node.point[0],node.point[1],current.point[2]],{avatarRadius:0});
  const to=queryEdge(next.id,node.point,{avatarRadius:0});
  if(!currentRay||!from||!to||Math.abs(from.height-current.point[2])>arrival||!validGroundStep(from.height,to.height))return null;
  // Never change XZ during selection. If slightly off the common endpoint,
  // the new surface must support that exact real XZ as well.
  const samePosition=queryEdge(next.id,[current.point[0],current.point[1],to.height],{avatarRadius:0});
  if(!samePosition||!validGroundStep(currentRay.height,samePosition.height))return null;
  const receipt={nodeId,fromEdgeId:current.edgeId,toEdgeId:id,fromPoint:[...current.point],point:samePosition.point,graphPoint:[...node.point],physicalStep:samePosition.height-current.point[2]};
  return receipt;
 }
 function selectEdge(id,opts={}){
  const receipt=transitionReceipt(id,opts);if(receipt){if(current.edgeId!==id)pendingMount=null;current={mode:'edge',edgeId:id,point:[...receipt.point]};}return receipt;
 }
 function availableTransitions(){
  if(!current||current.mode==='transport'||current.mode==='transport-dock')return [];
  const incidentNodes=current.mode==='edge'?(()=>{const e=edges.get(current.edgeId);return e?[e.from,e.to]:[];})():[...nodes.values()].filter(n=>n.kind==='city'||n.kind==='city-mouth').map(n=>n.id);
  const result=[];for(const nodeId of incidentNodes){const node=nodes.get(nodeId);if(dxz(current.point,node.point)>arrival)continue;for(const e of edges.values()){
   if(e.id===current.edgeId||e.from!==nodeId&&e.to!==nodeId)continue;const receipt=transitionReceipt(e.id,{nodeId});if(receipt)result.push(receipt);
  }}return result;
 }
 function leaveGraphToCity(){
  if(current?.mode!=='edge'||edges.get(current.edgeId)?.kind!=='source-city-access')return null;
  const u=querySelected(current.point),v=queryCity(current.point);if(!u||!v||!validGroundStep(u.height,v.height))return null;
  current={mode:'city',edgeId:null,point:v.point};pendingMount=null;return snapshot();
 }

 // Authored machine transport is a separate movement authority. The
 // controller mounts at an actual incident node, consumes only child
 // emitted current samples, and never feeds these into normal walking.
 function prepareDrivenMount(edgeId,{nodeId,motherId}={}){
  pendingMount=null;
  if(!current||driven||typeof motherId!=='string')return null;
  const e=edges.get(edgeId),node=e&&atNode(e,nodeId,true),owned=currentState.acquiredMotherIds;
  if(!e||e.mode==='walk'||!node||e.localEdge?.gate?.domain!=='active'||!e.localEdge.gate.id.endsWith(':'+motherId)||!(owned instanceof Set?owned.has(motherId):Array.isArray(owned)&&owned.includes(motherId)))return null;
  if(dxz(current.point,node.point)>.06||Math.abs(current.point[2]-node.point[2])>.06)return null;
  if(current.mode==='transport-dock'){
   if(current.nodeId!==nodeId||!equal(current.point,node.point,.0002))return null;
  }else{
   if(current.mode!=='edge')return null;
   const old=edges.get(current.edgeId);if(!old||old.mode!=='walk'||!open(old)||!atNode(old,nodeId,false)||!querySelected(current.point,{avatarRadius:0})||!queryEdge(old.id,node.point,{avatarRadius:0}))return null;
  }
  // Some child worlds correctly hide pedestrian support immediately on
  // activation. Preserve an internal one-use departure proof BEFORE that
  // action; it is invalidated by any physical movement or edge selection.
  pendingMount={edgeId,motherId,nodeId,fromMode:current.mode,fromEdgeId:current.edgeId,fromPoint:[...current.point]};
  return {...pendingMount,fromPoint:[...pendingMount.fromPoint]};
 }
 function cancelDrivenMount(){pendingMount=null;}
 function mountDrivenTransport(edgeId,{nodeId,point,motherId}={}){
  if(!current||driven||typeof motherId!=='string')return null;
  const e=edges.get(edgeId),p=p3(point),node=e&&atNode(e,nodeId,true);
  if(!e||e.mode==='walk'||!node||!finite(p)||!open(e)||!activeTransport(e))return null;
  if(dxz(current.point,node.point)>.06||Math.abs(current.point[2]-node.point[2])>.06||dxz(p,node.point)>.06||Math.abs(p[2]-node.point[2])>.06)return null;
  if(Math.hypot(dxz(current.point,p),current.point[2]-p[2])>.100001)return null;
  const prepared=pendingMount&&pendingMount.edgeId===edgeId&&pendingMount.nodeId===nodeId&&pendingMount.motherId===motherId&&pendingMount.fromMode===current.mode&&pendingMount.fromEdgeId===current.edgeId&&equal(pendingMount.fromPoint,current.point,.0002);
  if(!prepared){
   if(current.mode==='transport-dock'){
    if(current.nodeId!==nodeId||!equal(current.point,node.point,.0002))return null;
   }else{
    if(current.mode!=='edge')return null;
    const old=edges.get(current.edgeId);if(!old||old.mode!=='walk'||!open(old)||!atNode(old,nodeId,false)||!querySelected(current.point,{avatarRadius:0})||!queryEdge(old.id,node.point,{avatarRadius:0}))return null;
   }
  }
  const hit=drivenQuery(e,p,motherId);if(!hit)return null;
  const toNodeId=e.from===nodeId?e.to:e.from,fromPoint=[...current.point];
  pendingMount=null;driven={edgeId:e.id,motherId,fromNodeId:nodeId,toNodeId,terminal:false,samples:0};
  itinerary=null;legIndex=-1;
  current={mode:'transport',edgeId:e.id,point:hit.point};
  return {edgeId:e.id,motherId,nodeId,toNodeId,fromPoint,point:[...hit.point]};
 }
 function commitDrivenSample(edgeId,point,{motherId}={}){
  if(!driven||current?.mode!=='transport'||edgeId!==driven.edgeId||motherId!==driven.motherId)return {ok:false,reason:'inactive-or-wrong-driven-transport'};
  const e=edges.get(edgeId),p=p3(point);if(!finite(p))return {ok:false,reason:'invalid-driven-sample'};
  // A physical sampler may reach the terminal just inside numeric tolerance
  // before emitting its exact final confirmation. Only that same native
  // terminal is idempotent; no movement, sample count or receipt is added.
  if(driven.terminal){
   const terminalPoint=nodes.get(driven.toNodeId).point;
   if(!equal(p,current.point,.0002)||!equal(p,terminalPoint,.0002))return {ok:false,reason:'inactive-or-wrong-driven-transport'};
   const hit=drivenQuery(e,p,motherId);
   if(!hit||!equal(hit.point,terminalPoint,.0002)||!equal(hit.point,current.point,.0002))return {ok:false,reason:'missing-actual-driven-sample'};
   return {ok:true,edgeId,motherId,point:[...current.point],terminal:true,step:0,duplicate:true};
  }
  const step=Math.hypot(dxz(current.point,p),current.point[2]-p[2]);if(step>.100001)return {ok:false,reason:'driven-sample-too-large'};
  const hit=drivenQuery(e,p,motherId);if(!hit)return {ok:false,reason:'missing-actual-driven-sample'};
  const terminal=equal(hit.point,nodes.get(driven.toNodeId).point,.0002);
  current={mode:'transport',edgeId,point:hit.point};driven.samples++;driven.terminal=terminal;
  return {ok:true,edgeId,motherId,point:[...hit.point],terminal,step};
 }
 function availableDismountEdges(){
  if(!driven?.terminal||current?.mode!=='transport')return [];
  const n=nodes.get(driven.toNodeId),out=[];
  for(const e of edges.values()){
   if(e.mode!=='walk'||!open(e)||!atNode(e,n.id,true))continue;
   const q=queryEdge(e.id,current.point,{avatarRadius:0});
   if(q&&validGroundStep(current.point[2],q.height))out.push({nodeId:n.id,edgeId:e.id,point:[...q.point],physicalStep:q.height-current.point[2]});
  }
  return out;
 }
 function finishDrivenTransport({nodeId,nextEdgeId=null}={}){
  if(!driven?.terminal||current?.mode!=='transport'||nodeId!==driven.toNodeId)return null;
  const n=nodes.get(nodeId);if(!equal(current.point,n.point,.0002))return null;
  const previous={...driven},fromPoint=[...current.point];
  if(nextEdgeId){
   const target=availableDismountEdges().find(r=>r.edgeId===nextEdgeId);if(!target)return null;
   current={mode:'edge',edgeId:nextEdgeId,point:target.point};driven=null;
   return {nodeId,fromEdgeId:previous.edgeId,toEdgeId:nextEdgeId,fromPoint,point:[...current.point],parked:false};
  }
  // A true terminal with no currently authorized pedestrian continuation
  // (e.g. the optional underwater chamber) is a stationary dock, not walk.
  // If a walk edge should be open but its physical mesh is missing, fail
  // closed and retry when its real surface arrives; do not invent a dock.
  if([...edges.values()].some(e=>e.mode==='walk'&&open(e)&&atNode(e,nodeId,true)))return null;
  current={mode:'transport-dock',edgeId:previous.edgeId,nodeId,point:fromPoint};driven=null;
  return {nodeId,fromEdgeId:previous.edgeId,toEdgeId:null,fromPoint,point:[...current.point],parked:true};
 }

 // A previously verified stationary transport dock may enter one newly
 // authorized adjacent walking edge at its exact unchanged physical point.
 function resumeDockToWalk(nextEdgeId){
  if(current?.mode!=='transport-dock'||driven||!nextEdgeId)return null;
  const n=nodes.get(current.nodeId),e=edges.get(nextEdgeId);
  if(!n||!e||e.mode!=='walk'||!open(e)||!atNode(e,n.id,true)||!equal(current.point,n.point,.0002))return null;
  // The exact named node is already within 0.2 mm of the verified terminal;
  // retry its native surface only to avoid floating-point boundary misses.
  const q=queryEdge(e.id,current.point,{avatarRadius:0})||queryEdge(e.id,n.point,{avatarRadius:0});
  if(!q||!validGroundStep(current.point[2],q.height)||dxz(q.point,current.point)>.0002)return null;
  const prior=current;current={mode:'edge',edgeId:e.id,point:q.point};
  return {nodeId:n.id,fromEdgeId:prior.edgeId,toEdgeId:e.id,fromPoint:[...prior.point],point:[...current.point]};
 }
 // Exact graph route and exact selected endpoint projection. All walking
 // geometry follows original polylines; the only projection is a real
 // multi-ray lateral walk inside the explicitly selected edge.
 function sourceSurfaceQuery(id,p,opts){return queryEdge(id,p,opts);}
 function project(spec,{allowTransport=false}={}){
  const e=edges.get(spec?.edgeId);if(!e)return null;
  if(e.mode==='walk')return interconnect.projectPoint(spec,currentState,{avatarRadius:radius,sourceSurfaceQuery});
  if(!allowTransport||!activeTransport(e))return null;
  const p=p3(spec.point),actual=queryEdge(e.id,p);if(!actual)return null;
  let best=null;for(let i=1;i<e.points.length;i++){
   const a=e.points[i-1],b=e.points[i],dx=b[0]-a[0],dz=b[1]-a[1],den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/den)):0,c=[a[0]+dx*t,a[1]+dz*t,a[2]+(b[2]-a[2])*t];
   const distance=dxz(c,p);if(Math.abs(c[2]-p[2])>tolerance||distance>e.width/2-radius||best&&distance>=best.distance)continue;best={center:c,segment:i-1,t,distance};
  }
  if(!best)return null;
  const approach=[actual.point],target=best.center,count=Math.max(1,Math.ceil(dxz(actual.point,target)/.1));
  for(let i=1;i<=count;i++){const t=i/count,p=actual.point.map((v,k)=>v+(target[k]-v)*t),q=queryEdge(e.id,p);if(!q)return null;approach.push(q.point);}
  return {edgeId:e.id,point:actual.point,center:approach.at(-1),segment:best.segment,t:best.t,location:best.segment+best.t,approach:unique(approach)};
 }
 function partial(e,a,b,start,end){
  if(a>b)return [...partial(e,b,a,end,start)].reverse();
  const result=[start];for(let i=Math.floor(a+1e-8)+1;i<b-1e-8;i++)if(i>=0&&i<e.points.length)result.push(e.points[i]);
  return unique([...result,end]);
 }
 function leg(e,from,to,points){return {edgeId:e.id,kind:e.kind,mode:e.mode,from,to,length:polyLength(points),points};}
 function route(from,to,{allowTransport=false}={}){
  const graph={...network,edges:network.edges.filter(e=>open(e)&&(e.mode==='walk'||allowTransport&&activeTransport(e)))};
  const fromNode=typeof from==='string',toNode=typeof to==='string';
  if(fromNode&&!nodes.has(from)||toNode&&!nodes.has(to))return null;
  const a=fromNode?null:project(from,{allowTransport}),b=toNode?null:project(to,{allowTransport});
  if(!fromNode&&!a||!toNode&&!b)return null;
  const starts=[],ends=[];
  if(fromNode)starts.push({id:from,leg:null});else{
   const e=edges.get(a.edgeId),last=e.points.length-1;
   for(const [loc,id,p] of [[0,e.from,e.points[0]],[last,e.to,e.points.at(-1)]]){
    if(!e.bidirectional&&loc<a.location-1e-8)continue;
    starts.push({id,leg:leg(e,null,id,unique([...a.approach,...partial(e,a.location,loc,a.center,p)]))});
   }
  }
  if(toNode)ends.push({id:to,leg:null});else{
   const e=edges.get(b.edgeId),last=e.points.length-1;
   for(const [loc,id,p] of [[0,e.from,e.points[0]],[last,e.to,e.points.at(-1)]]){
    if(!e.bidirectional&&loc>b.location+1e-8)continue;
    ends.push({id,leg:leg(e,id,null,unique([...partial(e,loc,b.location,p,b.center),...[...b.approach].reverse()]))});
   }
  }
  let best=null;
  function offer(legs){
   legs=legs.filter(Boolean);for(let i=1;i<legs.length;i++){const l=legs[i-1],r=legs[i];if(!l.to||l.to!==r.from||!equal(l.points.at(-1),r.points[0]))return;}
   const length=legs.reduce((n,l)=>n+l.length,0);if(!best||length<best.length-1e-8)best={from,to,legs,length};
  }
  if(a&&b&&a.edgeId===b.edgeId){const e=edges.get(a.edgeId);if(e.bidirectional||a.location<=b.location)offer([leg(e,null,null,unique([...a.approach,...partial(e,a.location,b.location,a.center,b.center),...[...b.approach].reverse()]))]);}
  for(const s of starts)for(const t of ends){const mid=findInterconnectRoute(graph,blueprints,s.id,t.id,currentState,{allowTransport});if(mid)offer([s.leg,...mid.legs,t.leg]);}
  return best;
 }
 function verifiedCityLeg(toPoint,toNode=null){
  if(current?.mode!=='city'||typeof cityFreeRoute!=='function')return null;
  const target=p3(toPoint);if(!finite(target))return null;
  const raw=cityFreeRoute(current.point,target,currentState);if(!Array.isArray(raw)||!raw.length)return null;
  const points=unique([current.point,...raw.map(p3)]);
  if(!points.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]))||dxz(points.at(-1),target)>arrival)return null;
  let prev=current.point,verified=[prev];
  for(const p of points.slice(1)){const k=Math.max(1,Math.ceil(dxz(prev,p)/.1)),start=prev;for(let i=1;i<=k;i++){const f=i/k,q=queryCity([start[0]+(p[0]-start[0])*f,start[1]+(p[1]-start[1])*f,prev[2]]);if(!q||!validGroundStep(prev[2],q.height))return null;prev=q.point;}verified.push(prev);}
  if(Math.abs(prev[2]-target[2])>tolerance)return null;
  return {kind:'city-free',mode:'walk',edgeId:null,from:null,to:toNode,points:verified,length:polyLength(verified)};
 }
 function routeCityFree(toPoint){const l=verifiedCityLeg(toPoint);return l?{from:'city-free',to:{mode:'city',point:p3(toPoint)},legs:[l],length:l.length}:null;}
 function routeFromCurrent(to,opts={}){
  if(!current||current.mode==='transport'||current.mode==='transport-dock')return null;
  if(to?.mode==='city')return routeCityFree(to.point);
  if(current.mode==='edge')return route({edgeId:current.edgeId,point:current.point},to,opts);
  // Free city route to the common urban graph origin, then exact graph
  // legs. No free-area route is used outside the city provider.
  const n=nodes.get('city');if(!n)return null;
  const cityLeg=verifiedCityLeg(n.point,'city');if(!cityLeg)return null;
  const remaining=route('city',to,opts);if(!remaining)return null;
  return {...remaining,from:'city-free',legs:[cityLeg,...remaining.legs],length:cityLeg.length+remaining.length};
 }
 function beginRoute(plan){
  if(!current||current.mode==='transport'||current.mode==='transport-dock'||!plan||!Array.isArray(plan.legs))return false;
  if(!plan.legs.length){itinerary=plan;legIndex=-1;return true;}
  const first=plan.legs[0];
  if(dxz(current.point,first.points[0])>arrival)return false;
  if(first.kind==='city-free'){if(current.mode!=='city')return false;}
  else if(current.edgeId!==first.edgeId){if(!first.from||!selectEdge(first.edgeId,{nodeId:first.from}))return false;}
  itinerary=plan;legIndex=0;return true;
 }
 function advanceLeg(){
  if(!itinerary||legIndex<0)return null;
  const old=itinerary.legs[legIndex],next=itinerary.legs[legIndex+1];
  if(dxz(current.point,old.points.at(-1))>arrival||!querySelected(current.point))return null;
  if(!next){legIndex=-1;return {done:true,point:[...current.point]};}
  if(!old.to||old.to!==next.from)return null;
  if(next.edgeId!==current.edgeId&&!selectEdge(next.edgeId,{nodeId:old.to}))return null;
  legIndex++;return {done:false,legIndex,leg:next,point:[...current.point]};
 }
 return {initialize,setState,snapshot,beginStepQueries,endStepQueries,queryEdge,queryCity,selectedSurfaceAt,authoritativeHeightAt,canCommitStep,commitStep,selectEdge,availableTransitions,prepareDrivenMount,cancelDrivenMount,mountDrivenTransport,commitDrivenSample,availableDismountEdges,finishDrivenTransport,resumeDockToWalk,leaveGraphToCity,route,routeFromCurrent,routeCityFree,beginRoute,advanceLeg,
  clearRoute(){itinerary=null;legIndex=-1;},get activeLeg(){return itinerary?.legs[legIndex]??null;},get state(){return currentState;},get drivenTransport(){return driven?{...driven}:null;}};
}
