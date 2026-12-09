// Isolated alternative factory for the city host. One city owns the museum
// and its boulder; one pilgrimage wrapper owns all twelve environments.
import {createCity2475World,cityGroundY} from '../../city2475World.js';
import {CITY_RING_ORIGIN,cityRingWalkable,cityRingRoute,cityToRing} from '../../city2475RingAdapter.js';
import {SECRET_CRYPT_TRANSLATION,COURT_SECRET_APPROACH,cryptToSecret,secretSeamWalkable} from '../../secret2475Seam.js';
import {crypt2475SecretRampAt} from '../../crypt2475SecretGeometry.js';
import {hiddenVillageAccess} from '../../explorationJournal.js';
import {createSecretTrailWithHiddenVillage,surfaceHeight,pilgrimageFields} from './secretTrailWithHiddenVillage.js';

export function createCitySecretWithHiddenVillage(T,options){
 const {phaseRef,secretRef,civicRef,progress,onProgress,villageFrame}=options;
 const group=new T.Group(),city=options.borrowedCity??createCity2475World(T,{phaseRef,civicRef});
 group.name='Città, cripta, pellegrinaggio e villaggio nascosto';
 if(!options.borrowedCity)group.add(city.group);
 const originalOutdoorSurfaces=(city.group.userData.walkSurfaces||[]).slice();
 const trail=createSecretTrailWithHiddenVillage(T,secretRef,{progress,onProgress,villageFrame,
  enableDedicatedVillageInterior:options.enableDedicatedVillageInterior===true,embeddedStart:{actionPoint:cryptToSecret(COURT_SECRET_APPROACH.x,COURT_SECRET_APPROACH.z),alignCavePaving:true,getBoulder:()=>city.getMuseum()?.getBoulder?.(),clipBeforeZ:-4,shiftDistance:4.9,halfWidth:2,earthFloorOffset:.6}});
 const tx=CITY_RING_ORIGIN.x+SECRET_CRYPT_TRANSLATION.x,tz=CITY_RING_ORIGIN.z+SECRET_CRYPT_TRANSLATION.z;
 const ty=cityGroundY(CITY_RING_ORIGIN.x,CITY_RING_ORIGIN.z+12.5)-.28;
 const secretToCity=p=>({x:p.x+tx,z:p.z+tz}),cityToSecret=p=>({x:p.x-tx,z:p.z-tz});
 trail.group.position.set(tx,ty,tz);group.add(trail.group);
 let observedProgress=null,revealed=false;
 const started=()=>{
  const snapshot=trail.getProgress();
  if(snapshot!==observedProgress){revealed=hiddenVillageAccess(snapshot).revealed;observedProgress=snapshot;}
  return secretRef.current.started===true&&revealed;
 };
 const cave=p=>started()&&trail.getState().passed.includes('L03')&&cityToSecret(p).z<=-4;
 const ramp=p=>{const q=cityToRing(p.x,p.z);return crypt2475SecretRampAt(q.z);};
 function walkable(x,z){
  if(!started())return cityRingWalkable(x,z,phaseRef.current);
  const q=cityToSecret({x,z});
  if(!trail.walkable(q.x,q.z))return false;
  if(q.z<=-4)return true;
  const r=cityToRing(x,z);return secretSeamWalkable(r.x,r.z,trail.getState().passed);
 }
 let seatedRamp=null;
 function seatRampLip(){
  const floors=city.getMuseum()?.getSecretWalkSurfaces?.()??[];
  const mesh=floors.find(o=>o.name==='CourtyardSecretRamp');
  if(!mesh||mesh===seatedRamp)return;
  const position=mesh.geometry.attributes.position;
  // The court floor trims full 8.3 cm tessellation cells around its cut.
  // Seat the top edge of the existing stone ramp across the trimmed cell.
  const z=Math.max(position.getZ(0),position.getZ(1));
  for(let i=0;i<position.count;i++){
   if(Math.abs(position.getZ(i)-z)<.00001)position.setZ(i,z+.025);
  }
  position.needsUpdate=true;mesh.geometry.computeVertexNormals();
  mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere();seatedRamp=mesh;
 }
 function citySurface(p){
  const museum=city.getMuseum();
  if(started()&&trail.getState().passed.includes('L03')&&ramp(p)){
   const floors=museum?.getSecretWalkSurfaces?.()??[];
   return surfaceHeight(T,group,floors,p.x,p.z);
  }
  const phase=phaseRef.current.phase,local=cityToRing(p.x,p.z);
  // WorldStage may consume several 10cm steps in one frame. At the
  // physical museum aperture only, the two authored floor sets coexist so
  // a visual interior switch cannot discard the next native step.
  if((phase==='entering'||phase==='exiting')&&Math.abs(local.x)<=1.1&&local.z>=17.55&&local.z<=18.75){
   return surfaceHeight(T,group,[...new Set([...(museum?.walkSurfaces||[]),...originalOutdoorSurfaces])],p.x,p.z);
  }
  const floors=phase==='inside'?museum?.walkSurfaces:city.group.userData.walkSurfaces;
  return surfaceHeight(T,group,floors??[],p.x,p.z);
 }
 function authoritativeHeightAt(x,z){
  if(!walkable(x,z))return null;
  const p={x,z};
  if(!cave(p))return citySurface(p);
  const q=cityToSecret(p),h=trail.authoritativeHeightAt(q.x,q.z);
  return Number.isFinite(h)?h+ty:null;
 }
 let prepared=null,lastPosition=null;
 function preparePhysicalStep(a,b){
  prepared=null;
  if(Math.hypot(b.x-a.x,b.z-a.z)>.10001)return false;
  const deep=cave(a)&&cave(b);
  if(deep&&!trail.preparePhysicalStep(cityToSecret(a),cityToSecret(b)))return false;
  const ha=authoritativeHeightAt(a.x,a.z),hb=authoritativeHeightAt(b.x,b.z);
  if(!Number.isFinite(ha)||!Number.isFinite(hb))return false;
  if(cave(a)!==cave(b)&&Math.abs(ha-hb)>.10)return false;
  prepared={ax:a.x,az:a.z,bx:b.x,bz:b.z,fromCave:cave(a),toCave:cave(b),active:started()};
  return true;
 }
 function commitPhysicalStep(a,b){
  const was=prepared;
  prepared=null;
  if(!was||was.ax!==a.x||was.az!==a.z||was.bx!==b.x||was.bz!==b.z||was.active!==started())return false;
  const fromCave=cave(a),toCave=cave(b);
  if(was.fromCave!==fromCave||was.toCave!==toCave)return false;
  const ha=authoritativeHeightAt(a.x,a.z),hb=authoritativeHeightAt(b.x,b.z);
  if(!Number.isFinite(ha)||!Number.isFinite(hb)||fromCave!==toCave&&Math.abs(ha-hb)>.10)return false;
  return !fromCave||!toCave||trail.commitPhysicalStep(cityToSecret(a),cityToSecret(b));
 }
 function finishReturnToMuseum(){
  if(!started()||!trail.getState().passed.includes('L03')||!lastPosition)return false;
  const ring=cityToRing(lastPosition.x,lastPosition.z);
  if(Math.hypot(ring.x-COURT_SECRET_APPROACH.x,ring.z-COURT_SECRET_APPROACH.z)>1e-5)return false;
  secretRef.current.started=false;prepared=null;return true;
 }
 function route(a,b){
  if(!started())return cityRingRoute(a,b,phaseRef.current);
  return trail.route(cityToSecret(a),cityToSecret(b)).map(secretToCity).map((p,i,list)=>{
   const r=ramp(p);
   return r&&i<list.length-1&&cityToSecret(p).z> -4?{x:CITY_RING_ORIGIN.x+r.x,z:p.z}:p;
  });
 }
 const hooks={renderView:args=>trail.renderView({...args,enabled:started()}),waitingForTransport:(a,b)=>cave(a)&&cave(b)&&trail.waitingForTransport(cityToSecret(a),cityToSecret(b))===true,waitingForDoor:(a,b)=>started()&&trail.waitingForDoor(cityToSecret(a),cityToSecret(b))===true,preparePhysicalStep,commitPhysicalStep,authoritativeHeightAt,
  physicalCollisionAt:(x,z)=>cave({x,z})?Number.isFinite(authoritativeHeightAt(x,z)):city.group.userData.physicalCollisionAt?.(x,z)!==false,
  explorationTraversalAt:(x,z)=>{const q=cityToSecret({x,z});return cave({x,z})?trail.explorationTraversalAt(q.x,q.z):null;}};
 Object.assign(group.userData,hooks);
 function update(time,intensity,p,view={}){
  const active=started(),deep=cave(p);
  lastPosition={x:p.x,z:p.z};
  const moved=revealed&&trail.getState().passed.includes('L03');
  phaseRef.current.boulderMoved=moved;phaseRef.current.secretRevealed=moved;
  const ring=cityToRing(p.x,p.z);
  const restoreRock=!active&&moved&&phaseRef.current.phase==='inside'&&Math.hypot(ring.x,ring.z)<7.65;
  secretRef.current.embeddedTerrainVisible=deep;
  city.update(time,intensity,p,view);if(active||restoreRock)seatRampLip();city.group.visible=!deep;trail.group.visible=active;
  if(active||restoreRock)trail.update(time,intensity,cityToSecret(p));
  Object.assign(group.userData,city.group.userData,hooks,{continuousSecretWorld:true,secretCaveActive:deep});
  for(const key of pilgrimageFields){
   if(active)group.userData[key]=trail.group.userData[key];else delete group.userData[key];
  }
  if(active){
   const trailSurfaces=trail.group.userData.walkSurfaces;
   group.userData.walkSurfaces=deep?trailSurfaces:[...new Set([...city.group.userData.walkSurfaces,...(city.getMuseum()?.getSecretWalkSurfaces?.()??[]),...trailSurfaces])];
  }
  if(deep)Object.assign(group.userData,{cityInterior:false,cityStage:null,courtyard:false,dedicatedInterior:false,interiorFocusOffset:null});
 }
 return {group,update,route,walkable,finishReturnToMuseum,...hooks,secretToCity,cityToSecret,
  get villageReady(){return trail.villageReady;},readWall:trail.readWall,getProgress:trail.getProgress,getState:trail.getState,
  invoke:id=>started()&&trail.invoke(id),interact:choice=>started()&&trail.interact(choice),confirmEnding:choice=>started()&&trail.confirmEnding(choice),
  dispose(){if(!options.borrowedCity)city.dispose();trail.dispose();group.clear();}};
}
