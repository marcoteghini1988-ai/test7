// Separate staging composite, never registered with the official world until
// physical crossings and visual quality are accepted.
import {createCity2475World} from './city2475World.js';
import {createCivicDoorBridge,createCivicInteriorHost} from './city2475CivicHost.js';
import {createCivicAssemblyAuthority} from './city2475CivicAssemblyAuthority.js';
import {CITY_START, CITY_BOUNDS, cityWalkable, cityRoute} from './city2475Layout.js';
import {createAssemblyRegionHost,regionAssemblyDescriptors} from './region2475AssemblyHost.js';
import {loadAssemblyModule} from './region2475AssemblyModules.js';
import {createRegion2475InterconnectWorld} from './region2475InterconnectWorld.js';
import {createRegion2475CityAccessWorld} from './region2475CityAccessWorld.js';
import {interconnectEdgeOpen} from './region2475Interconnect.js';
import {validGroundStep} from './worldPhysicalCollision.js';
import {selectedEdgeEndpointProbe} from './region2475EndpointRay.js';
import {createAssemblyTransportBridge} from './region2475AssemblyTransport.js';
import {invokeAssemblyMainAction,invokeAssemblyContextAction,assemblyActionDestinations} from './region2475AssemblyActions.js';
import {recordMainGateReceipt} from './region2475InterconnectReceipts.js';
import {bindAssemblyRegionControl} from './region2475AssemblyControl.js';
import {regionalInteriorPresentation} from './region2475InteriorPresentation.js';
import {validateNativeEncounter} from './region2475NativeEncounter.js';
export function createRegion2475AssemblyWorld(T,{network,blueprints,rawPlans},{stateRef,controlFor,makeNavigation=null,cityFactory=createCity2475World,moduleLoader=loadAssemblyModule,cityPhaseRef={current:{phase:'outside'}},secretDescriptor=null,secretAllowed=()=>false,civicController=null,getHangarLoadout,regionalInteriorCandidates=false,region01CompositionC=false,finalRegionalArt=false}){
 const group=new T.Group();group.name='Persistent 2475 assembly staging';
 const bridge=civicController?createCivicDoorBridge(civicController.ref):null;
 const city=cityFactory(T,{phaseRef:cityPhaseRef,...(bridge?{civicRef:bridge.ref}:{})}),edges=new Map(network.edges.map(e=>[e.id,e])),newIds=new Set(network.newEdges.map(e=>e.id));
 const road=createRegion2475InterconnectWorld(T,network,blueprints,{rawPlans,region01CompositionC});
 const cityAccess=createRegion2475CityAccessWorld(T,network,blueprints,{
  region01CompositionC,citySurfaces:()=>city.group.userData.walkSurfaces||[],
  cityActive:()=>!city.group.userData.cityInterior,
  cityCollision:(x,z)=>cityWalkable(x,z)&&city.group.userData.physicalCollisionAt?.(x,z)!==false
 });
 const ds=regionAssemblyDescriptors(network.placements,{blueprints});if(secretDescriptor)ds.push(secretDescriptor);
 const drivenSamples=[];let drivenFailure=null,pendingEncounter=null;
 const host=createAssemblyRegionHost(T,{descriptors:ds,loadModule:moduleLoader,controlFor:(index,contract)=>{
  const own=controlFor(index,contract)||{},bound=bindAssemblyRegionControl(index,own,blueprints.find(b=>b.index===index),stateRef,{allowReceipt:id=>allowRegionalReceipt(index,id)});
  Object.defineProperty(bound,'onCampaignEncounter',{value:request=>{
   const pending=pendingEncounter;if(!pending||pending.index!==index||request?.anchorId!==pending.anchor.id||!canInvokeAtNode(pending.graphNodeId))return false;
   const descriptor=validateNativeEncounter(index,pending.anchor,request);if(!descriptor)return false;
   pendingEncounter=null;return own.onCampaignEncounter?.(descriptor,typeof request.onVictory==='function'?request.onVictory:null)===true;
  },enumerable:true});
  Object.defineProperty(bound,'onAvatarPosition',{value:(p,s)=>{acceptDrivenSample(index,p,s);own.onAvatarPosition?.(p,s);},enumerable:true});
  return bound;
 },secretAllowed});
 const civicHost=bridge?createCivicInteriorHost(T,{civicRef:civicController.ref,bridge,getHangarLoadout}):null;
 group.add(city.group,cityAccess.group,road.group,host.group);if(civicHost)group.add(civicHost.group);
 const ray=new T.Raycaster(),origin=new T.Vector3(),down=new T.Vector3(0,-1,0);
 function isVisible(o){for(let p=o;p;p=p.parent)if(p.visible===false)return false;return true;}
 function rayHeight(surfaces,x,z,expectedHeight,tolerance=.25){
  const expected=Number.isFinite(expectedHeight)?expectedHeight:0;
  origin.set(x,expected+25,z);ray.set(origin,down);ray.near=0;ray.far=50;
  const hits=ray.intersectObjects((surfaces||[]).filter(isVisible),false).filter(h=>Math.abs(h.point.y-expected)<=tolerance).sort((a,b)=>Math.abs(a.point.y-expected)-Math.abs(b.point.y-expected));
  return hits.length?{height:hits[0].point.y,mesh:hits[0].object}:null;
 }
 function cityFreeQuery(point,{heightTolerance=.25}={}){
  const [x,z,h]=Array.isArray(point)?point:[point.x,point.z,point.y];
  if(!cityWalkable(x,z)||city.group.userData.physicalCollisionAt?.(x,z)===false)return null;
  return rayHeight(city.group.userData.walkSurfaces,x,z,h,heightTolerance);
 }
 function edgeDistance(edge,x,z,h){
  let best=null;for(let i=1;i<edge.points.length;i++){
   const a=edge.points[i-1],b=edge.points[i],dx=b[0]-a[0],dz=b[1]-a[1],q=dx*dx+dz*dz,t=q?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/q)):0;
   const y=a[2]+(b[2]-a[2])*t,d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
   if(Number.isFinite(h)&&Math.abs(y-h)>.35)continue;if(!best||d<best.distance)best={distance:d,height:y};
  }return best;
 }
 function localSurfaceQuery(edgeId,point,{avatarRadius=.32,heightTolerance=.25}={}){
  const edge=edges.get(edgeId);if(!edge||edge.kind!=='source-local'||!interconnectEdgeOpen(network,edge,blueprints,stateRef.current,{allowTransport:false}))return null;
  const p=Array.isArray(point)?point:[point.x,point.z,point.y],q=edgeDistance(edge,p[0],p[1],p[2]);
  if(!q||q.distance>edge.width/2-avatarRadius+.00001)return null;
  const region=host.registry.result(edge.region);if(!region||!isVisible(region.group)||!host.registry.canWalk(edge.region,p[0],p[1]))return null;
  const localId=edge.localEdge?.id;
  if(!localId)return null;
  const ownQuery=region.localSurfaceQuery||region.group.userData.localSurfaceQuery;
  if(typeof ownQuery==='function'){
   const hit=ownQuery(localId,p,{avatarRadius,heightTolerance});return hit&&Number.isFinite(hit.height)&&Math.abs(hit.height-q.height)<=heightTolerance&&(!hit.mesh||isVisible(hit.mesh))?hit:null;
  }
  const matching=(region.walkSurfaces||region.group.userData.walkSurfaces||[]).filter(o=>o.userData?.edgeId===localId);
  if(!matching.length){const u=group.userData;u.unverifiedLocalEdges=[...new Set([...(u.unverifiedLocalEdges||[]),edgeId])];return null;}
  const direct=rayHeight(matching,p[0],p[1],q.height,heightTolerance);if(direct)return direct;
  const probe=selectedEdgeEndpointProbe(edge,p);if(!probe)return null;const hit=rayHeight(matching,probe.x,probe.z,q.height,heightTolerance);return hit&&Math.abs(hit.height-q.height)<=heightTolerance?hit:null;
 }
 function sourceSurfaceQuery(edgeId,point,options){const edge=edges.get(edgeId);if(!edge)return null;return edge.kind==='source-local'?localSurfaceQuery(edgeId,point,options):cityAccess.sourceSurfaceQuery(edgeId,point,options);}
 let navigation=null,initialized=false,disposed=false;
 const cityFreeRoute=(a,b)=>cityRoute({x:a[0],z:a[1]},{x:b[0],z:b[1]});
 const civicAuthority=civicHost?createCivicAssemblyAuthority(T,{host:civicHost,civicRef:civicController.ref,baseQuery:cityFreeQuery,baseRoute:cityFreeRoute,mode:()=>navigation?.snapshot()?.mode||'city',blocked:()=>!!city.group.userData.cityInterior&&!civicController.ref.current.id}):null;
 const transport=createAssemblyTransportBridge({network,regionFor:i=>host.registry.result(i),stateFor:()=>stateRef.current});
 function selectedRoomQuery(id,p,{heightTolerance=.25}={}){
  if(finalRegionalArt&&id?.startsWith('local-edge:06|'))return host.registry.result(6)?.selectedRoomQuery?.(id,p,{heightTolerance})??null;
  if(id!=='local-edge:01|01:corte_officina@11')return null;
  const region=host.registry.result(1),room=region?.group.userData.region01?.rooms[0];
  if(!room||!host.registry.canWalk(1,p[0],p[1]))return null;
  return rayHeight([room.floor],p[0],p[1],p[2],heightTolerance);
 }
 if(makeNavigation)navigation=makeNavigation({network,blueprints,cityAccess,interconnect:road,localSurfaceQuery,selectedRoomQuery:region01CompositionC?selectedRoomQuery:null,cityFreeQuery:civicAuthority?.query||cityFreeQuery,cityFreeRoute:civicAuthority?.route||cityFreeRoute,transportQuery:transport.transportQuery,transportEnabled:transport.transportEnabled,state:stateRef.current});
 function allowRegionalReceipt(index,id){
  if(index===12){
   const arrivals={'12:via:03:dive:complete':['12:via:03:dive','region:12|via-dive','C02'],'12:via:06:current:complete':['12:via:06:current','region:12|via-current','R02'],'12:via:09:flight:complete':['12:via:09:flight','region:12|via-flight','E02']};
   const expected=arrivals[id];if(expected){const ride=navigation?.drivenTransport;return !!ride&&ride.terminal===true&&ride.toNodeId===expected[1]&&ride.motherId===expected[2]&&ride.edgeId==='local-edge:12|'+expected[0]&&!drivenFailure;}
  }
  const targets={4:['04:C02-sifone-arrival','region:04|sbarco'],7:['07:R02-boat-arrival','region:07|molo_E'],10:['10:E02-flight-arrival','region:10|est']};
  const required=targets[index];if(!required||id!==required[0])return true;
  const ride=navigation?.drivenTransport;return !!ride&&ride.terminal===true&&ride.toNodeId===required[1]&&!drivenFailure;
 }
 function syncTransportFlags(){
  const actions=[...transport.activeFacts()];let stableDeck=null;
  for(const i of host.registry.loaded()){
   const r=host.registry.result(i),valid=new Set(blueprints.find(b=>b.index===i)?.edges?.filter(e=>e.mode==='walk'&&(e.gate?.domain==='active'||e.gate?.domain==='active-or-completed'&&e.gate.id==='12:via:10:light:complete')).map(e=>e.gate.domain==='active-or-completed'?e.gate.activeId:e.gate.id)||[]);
   for(const a of r.getActiveGateActions?.()||r.group.userData.getActiveGateActions?.()||[])if(valid.has(a))actions.push(a);
   if(i===5){const deck=r.getStableDeckAction?.()||r.group.userData.getStableDeckAction?.();if(['05:deck0','05:deck1','05:deck2'].includes(deck))stableDeck=deck;}
  }
  const uniq=[...new Set(actions)].sort();if(JSON.stringify(uniq)!==JSON.stringify(stateRef.current.activeActions||[])||stableDeck!==stateRef.current.stableDeck)stateRef.current={...stateRef.current,activeActions:uniq,stableDeck};
  navigation?.setState(stateRef.current);
  const dock=navigation?.snapshot?.();if(dock?.mode==='transport-dock'){
   const next={'region:12|via-dive':'12:via:04:reflection','region:12|via-current':'12:via:07:stone','region:12|via-flight':'12:via:10:light'}[dock.nodeId];
   if(next)navigation.resumeDockToWalk?.('local-edge:12|'+next);
  }
 }
 function activeRegionTransport(index){return network.edges.filter(e=>e.region===index&&e.mode!=='walk').map(e=>transport.activeState(e.id)).find(Boolean)||null;}
 function actualNodeAt(point,edge,tolerance=.04){
  return [edge.from,edge.to].map(id=>network.nodes.find(n=>n.id===id)).filter(Boolean).find(n=>Math.hypot(point[0]-n.point[0],point[1]-n.point[1])<=tolerance&&Math.abs(point[2]-n.point[2])<=.25)||null;
 }
 function mountTransport(index){
  if(!navigation?.mountDrivenTransport)return false;const active=activeRegionTransport(index),current=navigation.snapshot();if(!active||!current)return false;
  const edge=edges.get(active.edgeId),node=actualNodeAt(current.point,edge);
  if(!node||Math.hypot(current.point[0]-active.point[0],current.point[1]-active.point[1],current.point[2]-active.point[2])>.04)return false;
  syncTransportFlags();drivenFailure=null;
  return !!navigation.mountDrivenTransport(edge.id,{nodeId:node.id,point:active.point,motherId:active.transport.motherId});
 }
 function acceptDrivenSample(index,pos){
  const p=Array.isArray(pos)?pos:[pos?.x,pos?.z,pos?.y],a=activeRegionTransport(index);
  if(!a||!p.every(Number.isFinite)||!navigation?.commitDrivenSample)return false;
  syncTransportFlags();
  if(!navigation.drivenTransport&&!mountTransport(index)){drivenFailure='transport-mount';return false;}
  if(!transport.transportQuery(edges.get(a.edgeId),p,{positionTolerance:.0002,heightTolerance:.0002})){drivenFailure='transport-surface';return false;}
  const result=navigation.commitDrivenSample(a.edgeId,p,{motherId:a.transport.motherId});
  if(!result?.ok){drivenFailure=result?.reason||'transport-step';return false;}
  if(result.duplicate)return true;
  const q=result.point;drivenSamples.push({x:q[0],z:q[1],y:q[2]});return true;
 }
 function finishTransportIfEnded(){
  const ride=navigation?.drivenTransport;if(!ride)return;
  const edge=edges.get(ride.edgeId);if(!edge||transport.activeState(edge.id))return;
  const current=navigation.snapshot(),node=current&&actualNodeAt(current.point,edge,.06);
  const exitEdges=navigation.availableDismountEdges?.()||[];
  // Prefer authored main walking continuation, deterministic if multiple share
  // the exact dock; no relocation in XZ and every candidate is ray-verified.
  const gated=r=>!!edges.get(r.edgeId)?.localEdge?.gate;
  const chosen=exitEdges.sort((a,b)=>Number(gated(a))-Number(gated(b))||String(a.edgeId).localeCompare(String(b.edgeId)))[0];
  if(!node||!ride.terminal){drivenFailure='transport-dismount';return;}
  const finished=navigation.finishDrivenTransport?.({nodeId:node.id,nextEdgeId:chosen?.edgeId??null});
  if(!finished){drivenFailure='transport-dismount';return;}
  if(finished.point.some((v,i)=>v!==finished.fromPoint[i]))drivenSamples.push({x:finished.point[0],z:finished.point[1],y:finished.point[2],dismount:true});
  if(edge.region===4&&node.id==='region:04|sbarco'&&!drivenFailure){
   const r=recordMainGateReceipt(stateRef.current,{region:4,motherId:'C02',receiptId:'04:C02-sifone-arrival',physicalCompleted:true});if(r.ok){const prior=stateRef.current;stateRef.current=r.state;if(r.changed&&controlFor(4)?.onReceipt?.(r.state,'04:C02-sifone-arrival')===false)stateRef.current=prior;navigation.setState(stateRef.current);}
  }
 }
 const withinCity=(x,z)=>x>=CITY_BOUNDS.minX&&x<=CITY_BOUNDS.maxX&&z>=CITY_BOUNDS.minZ&&z<=CITY_BOUNDS.maxZ;
 function walkable(x,z){if(navigation)return navigation.authoritativeHeightAt(x,z)!==null;return withinCity(x,z)&&!!cityFreeQuery([x,z,0]);}
 function update(t,intensity,p,view){
  if(disposed||!p)return;
  const nearCity=withinCity(p.x,p.z)||Math.hypot(p.x,p.z)<85;city.group.visible=nearCity;
  if(nearCity)city.update(t,intensity,p,view);
  road.update(p,stateRef.current);cityAccess.update(p,stateRef.current);const tracked=navigation?.snapshot?.()?.point;const actualY=tracked&&Math.hypot(tracked[0]-p.x,tracked[1]-p.z)<=.0002?tracked[2]:navigation?.authoritativeHeightAt?.(p.x,p.z);host.update(t,Number.isFinite(actualY)?{...p,y:actualY}:p,view);
  syncTransportFlags();finishTransportIfEnded();
  group.userData.walkSurfaces=[...(nearCity?city.group.userData.walkSurfaces||[]:[]),...cityAccess.walkSurfaces,...road.walkSurfaces,...host.group.userData.walkSurfaces];
  group.userData.overworldZone=withinCity(p.x,p.z)?'city':'assembled';
  group.userData.physicalTrails=12;group.userData.continuousRoads=network.edges.length;
  group.userData.regionAssembly=host.group.userData.regionAssembly;
  group.userData.cityInterior=nearCity&&!!city.group.userData.cityInterior;
  group.userData.dedicatedInterior=group.userData.cityInterior;
  road.group.visible=true;cityAccess.group.visible=true;host.group.visible=true;
  if(civicAuthority){
   const viewState=civicAuthority.renderState({walkSurfaces:group.userData.walkSurfaces},{nearCity,time:t,position:p,doorOpen:city.group.userData.civicDoorOpening||0});
   if(viewState.visible){city.group.visible=false;road.group.visible=false;cityAccess.group.visible=false;host.group.visible=false;group.userData.walkSurfaces=viewState.walkSurfaces;Object.assign(group.userData,viewState.patch);}
   else if(nearCity){group.userData.cityStage=civicController.ref.current.phase;group.userData.cityDoorOpen=city.group.userData.civicDoorOpening||0;group.userData.civicInteriorId='';group.userData.interiorViewHeight=undefined;}
   else {delete group.userData.cityStage;group.userData.civicInteriorId='';}
  }
  group.updateMatrixWorld(true);
  if(navigation){navigation.setState(stateRef.current);if(!initialized&&withinCity(p.x,p.z)){const actual=cityFreeQuery([p.x,p.z,0]);if(actual){navigation.initialize({mode:'city',point:[p.x,p.z,actual.height]});initialized=true;}}}
 }
 group.userData.renderView=args=>regionalInteriorPresentation({enabled:regionalInteriorCandidates,region01CompositionC,finalRegionalArt,nearCity:group.userData.overworldZone==='city',civicVisible:!!group.userData.civicInteriorId,activeRegion:host.group.userData.regionAssembly?.active,registry:host.registry,args});
 group.userData.physicalCollisionAt=walkable;
 group.userData.explorationTraversalAt=()=>navigation?.drivenTransport?{mode:'ride',avatarVisible:false}:transport.presentation(navigation?.snapshot()?.edgeId);
 group.userData.drivenTransportActive=()=>!!navigation?.drivenTransport;
 group.userData.takeDrivenSamples=()=>drivenSamples.splice(0);
 group.userData.drivenTransportError=()=>drivenFailure;
 if(navigation){
  group.userData.beginPhysicalStepQueries=()=>navigation.beginStepQueries();
  group.userData.endPhysicalStepQueries=scope=>navigation.endStepQueries(scope);
  group.userData.authoritativeHeightAt=(x,z,h)=>navigation.authoritativeHeightAt(x,z,h);
  if(region01CompositionC)group.userData.waitingForDoor=(from,to)=>{
   if(navigation.snapshot()?.edgeId!=='local-edge:01|01:corte_officina@11')return false;
   return host.registry.result(1)?.group.userData.waitingForWorkshopDoor?.(from,to)===true;
  };
  group.userData.preparePhysicalStep=(a,b,{manual=false}={})=>{
   const currentOK=navigation.canCommitStep(a,b).ok;
   if(!manual)return currentOK;
   const current=navigation.snapshot();if(!current)return false;
   const dx=b.x-a.x,dz=b.z-a.z,magnitude=Math.hypot(dx,dz);if(magnitude<.00001)return currentOK;
   const choices=navigation.availableTransitions().flatMap(receipt=>{
    const e=edges.get(receipt.toEdgeId),riding=transport.transportEnabled(e,stateRef.current);if(e.mode!=='walk'&&!riding||current.mode==='city'&&e.kind!=='source-city-connector')return [];
    const target=navigation.queryEdge(e.id,[b.x,b.z,receipt.point[2]]),middle=navigation.queryEdge(e.id,[(a.x+b.x)/2,(a.z+b.z)/2,receipt.point[2]]);
    if(!target||!middle||!validGroundStep(receipt.point[2],middle.height,{ability:riding})||!validGroundStep(middle.height,target.height,{ability:riding}))return [];
    const p=e.from===receipt.nodeId?e.points[1]:e.points.at(-2),v=[p[0]-receipt.graphPoint[0],p[1]-receipt.graphPoint[1]],n=Math.hypot(...v);
    return n?[{receipt,score:(v[0]*dx+v[1]*dz)/(n*magnitude)}]:[];
   }).sort((a,b)=>b.score-a.score);
   // At an actual connected endpoint only, use the player's movement direction.
   // Ambiguous branches are not silently snapped to a nearby ribbon.
   if(!choices.length||choices[0].score<.2||choices.length>1&&choices[0].score-choices[1].score<.08)return currentOK;
   const r=choices[0].receipt;
   if(currentOK&&current.mode==='edge'){
    const e=edges.get(current.edgeId),p=e?.from===r.nodeId?e.points[1]:e?.to===r.nodeId?e.points.at(-2):null;
    if(p){const v=[p[0]-r.graphPoint[0],p[1]-r.graphPoint[1]],n=Math.hypot(...v),score=n?(v[0]*dx+v[1]*dz)/(n*magnitude):-1;if(score>=choices[0].score-.08)return true;}
   }
   if(!navigation.selectEdge(r.toEdgeId,{nodeId:r.nodeId}))return currentOK;
   navigation.clearRoute();return navigation.canCommitStep(a,b).ok;
  };
  group.userData.commitPhysicalStep=(a,b)=>navigation.commitStep(a,b).ok===true;
  group.userData.onPhysicalWaypoint=p=>{
   if(!p.legEnd)return true;const result=navigation.advanceLeg();
   if(result?.done&&navigation.snapshot()?.mode==='edge'&&edges.get(navigation.snapshot().edgeId)?.kind==='source-city-access')navigation.leaveGraphToCity();
   return !!result;
  };
 }
 function routeTo(target){
  if(!navigation)return [];
  const plan=navigation.routeFromCurrent(target,{allowTransport:false});
  if(!plan||!navigation.beginRoute(plan))return [];
  return plan.legs.flatMap((leg,i)=>(leg.points.length>1?leg.points.slice(1):leg.points).map((p,k,arr)=>({x:p[0],z:p[1],y:p[2],legEnd:k===arr.length-1,leg:i})));
 }
 function canEnterCivic(){const current=navigation?.snapshot();return !!current&&(current.mode==='city'||edges.get(current.edgeId)?.kind==='source-city-access')&&!city.group.userData.cityInterior;}
 function canInvokeAtNode(nodeId){const p=navigation?.snapshot()?.point,n=network.nodes.find(n=>n.id===nodeId);return !!p&&!!n&&Math.hypot(p[0]-n.point[0],p[1]-n.point[1])<=.04&&Math.abs(p[2]-n.point[2])<=.25;}
 function campaignEncounterDestinations(){
  const permitted=stateRef.current.unlockedRegionOrders,results=[];
  for(const index of host.registry.loaded()){
   if(Array.isArray(permitted)&&!permitted.includes(index))continue;
   const r=host.registry.result(index);if(!r?.requestEncounter||!Array.isArray(r.encounterAnchors))continue;
   for(const anchor of r.encounterAnchors){
    const descriptor=validateNativeEncounter(index,anchor,{anchorId:anchor.id,planetId:anchor.planetId,sectorLevel:anchor.sectorLevel,encounterId:anchor.encounterId});
    const graphNodeId='region:'+String(index).padStart(2,'0')+'|'+anchor.localNodeId,n=network.nodes.find(x=>x.id===graphNodeId);
    if(!descriptor||!n)continue;
    results.push({id:anchor.id,graphNodeId,region:index,label:descriptor.label,x:n.point[0],z:n.point[1],walkX:n.point[0],walkZ:n.point[1],arrivalRadius:.025,exploreCull:true,clampLabel:true});
   }
  }
  return results;
 }
 function requestCampaignEncounter(id){
  const target=campaignEncounterDestinations().find(x=>x.id===id),r=target&&host.registry.result(target.region),p=navigation?.snapshot()?.point;
  if(!target||!r||!p||navigation?.drivenTransport||!canInvokeAtNode(target.graphNodeId))return false;
  const anchor=r.encounterAnchors.find(x=>x.id===id);if(!anchor||pendingEncounter)return false;
  pendingEncounter={index:target.region,anchor,graphNodeId:target.graphNodeId};
  try{return r.requestEncounter(id,{x:p[0],z:p[1],y:p[2]})===true;}finally{pendingEncounter=null;}
 }
 function interactRegion(index,action=null){const r=host.registry.result(index),p=navigation?.snapshot()?.point;if(!p||!r||navigation?.drivenTransport)return false;
  if(action){action=assemblyActionDestinations(network).find(a=>a.id===action.id&&a.region===index);if(!action||!canInvokeAtNode(action.graphNodeId))return false;}
  if(index===12&&action?.method==='final-walk'){
   const e=edges.get(action.edgeId),n=e&&actualNodeAt(p,e);
   if(!e||e.mode!=='walk'||n?.id!==e.from)return false;
   return r.begin?.(action.mother,{reverse:false})===true;
  }
  if(index===12&&action?.method==='final-transport'){
   const e=edges.get(action.edgeId),n=e&&actualNodeAt(p,e),expected=action.reverse?e?.to:e?.from;
   if(!e||e.mode==='walk'||n?.id!==expected||!navigation.prepareDrivenMount?.(e.id,{nodeId:n.id,motherId:action.mother}))return false;
   syncTransportFlags();drivenFailure=null;
   const started=r.begin?.(action.mother,{reverse:action.reverse})===true;
   if(started&&activeRegionTransport(index)&&!navigation.drivenTransport&&!mountTransport(index)){drivenFailure='transport-mount';navigation.cancelDrivenMount?.();return false;}
   if(!started)navigation.cancelDrivenMount?.();return started;
  }
  const typedEdges=network.edges.filter(e=>e.region===index&&e.mode!=='walk');
  const candidates=typedEdges.flatMap(e=>{const n=actualNodeAt(p,e);return n&&(e.bidirectional||e.from===n.id)?[{e,n}]:[];});
  if(candidates.length>1)return false;
  if(candidates.length===1){
   // Only an exact directed physical departure can acquire a ride.
   const {e,n}=candidates[0],mother=e.localEdge?.gate?.id?.split(':').at(-1);
   syncTransportFlags();
   if(!mother||!navigation.prepareDrivenMount?.(e.id,{nodeId:n.id,motherId:mother}))return false;
   const result=invokeAssemblyMainAction(r,index,{x:p[0],z:p[1],y:p[2]});
   // The flight child emits its initial sample synchronously and may return
   // undefined despite successful activation; use live child state instead.
   if(activeRegionTransport(index)){
    if(!navigation.drivenTransport&&!mountTransport(index)){drivenFailure='transport-mount';navigation.cancelDrivenMount?.();return false;}
    return true;
   }
   navigation.cancelDrivenMount?.();return result;
  }
  // Children can attempt transport before other actions; near a typed dock
  // without an exact approved departure, do not invoke that generic action.
  if(typedEdges.some(e=>[e.from,e.to].some(id=>{const n=network.nodes.find(n=>n.id===id);return n&&Math.hypot(...n.point.map((v,i)=>v-p[i]))<3.2;})))return false;
  const pos={x:p[0],z:p[1],y:p[2]};
  if(action?.method)return invokeAssemblyContextAction(r,action,pos);
  return invokeAssemblyMainAction(r,index,pos);
 }
 function finalLightTargets(){
  const r=host.registry.result(12),p=navigation?.snapshot()?.point;
  if(!r||!p||navigation?.drivenTransport||!r.getActiveGateActions?.().includes('12:L01'))return [];
  return (r.getAimTargets?.()||[]).map((target,index)=>({...target,index})).filter(t=>t.visible&&!t.read&&Array.isArray(t.position)&&t.position.length===3&&t.position.every(Number.isFinite));
 }
 function aimFinalLight(id){
  const r=host.registry.result(12),target=finalLightTargets().find(t=>t.id===id);
  return !!target&&r.aim?.(target.position)===true;
 }
 function routeToNode(id){return routeTo(id);}
 function routeAtPoint(x,z,{cityFree=false}={}){
  if(cityFree&&navigation?.snapshot()?.mode==='edge'&&edges.get(navigation.snapshot().edgeId)?.kind==='source-city-access')navigation.leaveGraphToCity();
  const current=navigation?.snapshot(),h=navigation?.authoritativeHeightAt(x,z);
  if(!current||cityFree&&current.mode!=='city'||!Number.isFinite(h))return [];
  return routeTo(current.mode==='city'?{mode:'city',point:[x,z,h]}:{edgeId:current.edgeId,point:[x,z,h]});
 }
 return {group,city,cityAccess,road,host,civicHost,navigation,walkable,routeToNode,routeAtPoint,canEnterCivic,canInvokeAtNode,interactRegion,campaignEncounterDestinations,requestCampaignEncounter,finalLightTargets,aimFinalLight,update,sourceSurfaceQuery,localSurfaceQuery,cityFreeQuery,dispose(){disposed=true;civicHost?.dispose();host.dispose();road.dispose();cityAccess.dispose();city.dispose();group.clear();}};
}
