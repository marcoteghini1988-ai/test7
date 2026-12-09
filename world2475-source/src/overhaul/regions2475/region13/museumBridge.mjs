// Candidate co-located with region13/cityAdapter.js when integrated.
import {createMuseumCameraAdapter} from './museumCamera/museumCameraAdapter.mjs';
import {createCitySecretWithHiddenVillage} from './cityAdapter.js';
import {COURT_SECRET_APPROACH} from '../../secret2475Seam.js';
import {EXPLORATION_RELICS} from '../../explorationCampaign.js';
import {displayedRelics,hiddenVillageAccess} from '../../explorationJournal.js';
import {CITY_RING_ENTRY,CITY_RING_ROOMS,ringToCity} from '../../city2475RingAdapter.js';
const same=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<1e-6;
export function atMuseumWall(room,ring,position){
 const target=CITY_RING_ROOMS[room-1];
 return Boolean(target&&ring?.cryptRoom===room&&position&&Math.hypot(position.x-target.x,position.z-target.z)<=.35);
}
export function createMuseumBridge(T,{assembly,phaseRef,getProgress,onProgress,villageFrame,canEnter=()=>true}){
 if(!phaseRef.current.ring||!assembly.navigation||!assembly.city.getMuseum())throw Error('Pass the original ring city and its construction phaseRef');
 const group=new T.Group();group.add(assembly.group);
 const nav=assembly.navigation,entry=CITY_RING_ENTRY;
 let secret=null,last=null,lastFrame=null,anchor=null,asked=false,hidden=[],published=[],disposed=false;
 const museumCamera=createMuseumCameraAdapter(T,()=>assembly.city.getMuseum()?.group,()=>Boolean(secret&&!secret.group.userData.secretCaveActive));
 const cur=()=>nav.snapshot(),parked=()=>{const n=cur();return n?.mode==='city'&&same(entry,{x:n.point[0],z:n.point[1]});};
 const atAnchor=()=>parked()&&same(last,entry);
 const cityHeight=()=>assembly.cityFreeQuery([entry.x,entry.z,cur().point[2]])?.height;
 const compatible=(h,k)=>Number.isFinite(h)&&Number.isFinite(k)&&Math.abs(h-k)<=.1;
 const ref={current:{started:false,passed:[],cue:null}};
 function sync(){
  for(const k of published)delete group.userData[k];
  const src=(secret??assembly).group.userData;
  Object.assign(group.userData,src);
  if(secret&&!src.walkSurfaces)group.userData.walkSurfaces=assembly.city.group.userData.walkSurfaces;
  if(secret)Object.assign(group.userData,{overworldZone:'museum',museumAuthority:true,onPhysicalWaypoint:()=>true});
  group.userData.renderView=museumCamera.compose(src.renderView);
  published=Object.keys(group.userData);
 }
 function open(){
  if(secret||asked||!parked()||!canEnter()||phaseRef.current.phase!=='outside'||!Number.isFinite(cityHeight()))return false;
  asked=true;phaseRef.current.phase='opening';return true;
 }
 function take(){
  if(!asked||!atAnchor()||!canEnter()||assembly.city.getMuseum().opening<1||!assembly.city.getMuseum().ready)return;
  const h=cityHeight();
  if(!compatible(h,cur().point[2]))return;
  const branch=createCitySecretWithHiddenVillage(T,{borrowedCity:assembly.city,phaseRef,secretRef:ref,progress:getProgress(),onProgress,villageFrame,enableDedicatedVillageInterior:true});
  group.add(branch.group);phaseRef.current.phase='entering';
  if(!compatible(h,branch.authoritativeHeightAt(entry.x,entry.z))){phaseRef.current.phase='opening';branch.dispose();return;}
  branch.group.visible=false;anchor=cur().point.slice();nav.clearRoute();secret=branch;asked=false;
  hidden=assembly.group.children.filter(o=>o!==assembly.city.group).map(o=>[o,o.visible]);for(const [o] of hidden)o.visible=false;
 }
 let displayState=null;
 function readWall(room){
  const ring=assembly.city.getMuseum()?.group.userData;
  if(!secret||ref.current.started||phaseRef.current.phase!=='inside'||!atMuseumWall(room,ring,last))return false;
  return secret.readWall(EXPLORATION_RELICS[room-1].shipId);
 }
 function update(t,i,p,view){
  const progress=secret?.getProgress()??getProgress();
  if(progress!==displayState){displayState=progress;phaseRef.current.exhibitedMotherIds=new Set(displayedRelics(progress).map(r=>r.shipId));}
  last={x:p.x,z:p.z};lastFrame=[t,i,last,view];
  if(!secret){
   if(asked&&!atAnchor()){asked=false;phaseRef.current.phase='outside';}
   assembly.update(t,i,p,view);take();
  }else{
   if(phaseRef.current.phase==='entering'&&assembly.city.group.userData.cityInterior)phaseRef.current.phase='inside';
   secret.group.visible=true;secret.update(t,i,p,view);
   if(phaseRef.current.phase==='exiting'&&atAnchor()&&compatible(secret.authoritativeHeightAt(p.x,p.z),anchor[2])&&compatible(cityHeight(),anchor[2])){
    phaseRef.current.phase='outside';secret.dispose();secret=null;anchor=null;
    for(const [o,visible] of hidden)o.visible=visible;hidden=[];ref.current.started=false;
   }
  }
  sync();
 }
 function route(a,b){return secret?secret.route(a,b):assembly.routeAtPoint(b.x,b.z,{cityFree:true});}
 function exitRoute(a){if(!secret||ref.current.started||phaseRef.current.phase!=='inside'||!same(a,last))return [];
  const path=secret.route(a,entry);if(!path.length)return [];phaseRef.current.phase='exiting';return path;
 }
 function startAtRock(){
  if(!secret||ref.current.started||phaseRef.current.phase!=='inside'||!phaseRef.current.courtOpen||!lastFrame)return false;
  const approach=ringToCity(COURT_SECRET_APPROACH.x,COURT_SECRET_APPROACH.z);
  if(!same(last,approach)||!hiddenVillageAccess(secret.getProgress()).revealed)return false;
  ref.current.started=true;secret.update(...lastFrame);sync();return true;
 }
 function invoke(id){
  if(!secret)return false;
  if(ref.current.started)return secret.invoke(id);
  if(id!=='L03'||!startAtRock())return false;
  if(secret.invoke(id))return true;ref.current.started=false;secret.update(...lastFrame);sync();return false;
 }
 sync();return {group,entry,open,update,route,exitRoute,invoke,startAtRock,readWall,get owner(){return secret?'museum':'assembly';},get branch(){return secret;},
  walkable:(x,z)=>(secret??assembly).walkable(x,z),dispose(){if(disposed)return;disposed=true;museumCamera.dispose();secret?.dispose();assembly.dispose();group.clear();}};
}
