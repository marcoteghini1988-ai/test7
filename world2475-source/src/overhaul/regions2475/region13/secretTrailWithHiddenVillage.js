import { createFullSecretPilgrimageWorld } from '../../secretPilgrimageFullWorld.js';
import { PILGRIMAGE_ORDER, prefixLength, pathCenterAt, pilgrimageWalkable, pilgrimageRoute, PILGRIMAGE_STAGES, gateApproach } from '../../secretPilgrimageLayout.js';
import { discoverClue,hiddenVillageAccess, chooseEnding, useCryptRelic } from '../../explorationJournal.js';
import { createRegion } from './village.js';
import {createInteriorView} from './interiorView.mjs';

export const pilgrimageFields=['pilgrimageStage','pilgrimagePassed','pilgrimageBoulderReady','boulderDisplacement','motherContact','explorationCueShip','lightMotherVisible','lightMachineIntensity','pilgrimageLight','explorationCueReady'];
const joint = {x:6,z:-265.75};
const exit = {x:6,z:-266};
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const same = (a,b) => a.x===b.x && a.z===b.z;

export function surfaceHeight(T,root,surfaces,x,z) {
  root.updateWorldMatrix(true,false);
  const origin=root.localToWorld(new T.Vector3(x,200,z));
  const down=root.localToWorld(new T.Vector3(x,199,z)).sub(origin).normalize();
  const ray=new T.Raycaster(origin,down);
  for(const mesh of surfaces) mesh.updateWorldMatrix(true,false);
  const hit=ray.intersectObjects(surfaces,false)[0];
  return hit ? root.worldToLocal(hit.point).y : null;
}

export function createStepAuthority(heights, overlap, initial='trail'){
  let owner=initial,pending=null;
  function prepare(a,b){
    pending=null;
    if(distance(a,b)>.10001)return false;
    const other=owner==='trail'?'village':'trail';
    const toward=owner==='trail'?b.z<a.z:b.z>a.z;
    const supported=(side,p)=>heights[side](p.x,p.z);
    const both=p=>{
      const left=supported(owner,p),right=supported(other,p);
      return Number.isFinite(left)&&Number.isFinite(right)&&Math.abs(left-right)<=.05;
    };
    if(![a,b].every(p=>Number.isFinite(supported(owner,p))))return false;
    const handoff=toward&&overlap(a,b,owner)&&both(a)&&both(b);
    pending={a:{...a},b:{...b},next:handoff?other:owner};
    return true;
  }
  function commit(a,b){
    const prior=pending;
    if(!prior||!same(prior.a,a)||!same(prior.b,b)||!prepare(a,b)||prior.next!==pending.next){pending=null;return false;}
    owner=pending.next;pending=null;return true;
  }
  return {prepare,commit,get owner(){return owner},height:(x,z)=>heights[owner](x,z)};
}

export function physicalPrefix(progress){
  const journal=progress.journal??{};
  const raw=new Set(journal.secretTrail??[]);
  if(journal.boulderMoved)raw.add('L03');
  if(journal.boulderMoved&&journal.tunnelLit)raw.add('L01');
  return PILGRIMAGE_ORDER.slice(0,prefixLength([...raw]));
}
export function applyPhysicalRelic(progress,id){
  const prefix=physicalPrefix(progress);
  if(!hiddenVillageAccess(progress).revealed||PILGRIMAGE_ORDER[prefix.length]!==id)return progress;
  const canonical=useCryptRelic(progress,id);
  const secretTrail=[...prefix,id];
  return {...canonical,journal:{...progress.journal,...canonical.journal,secretTrail,boulderMoved:true,tunnelLit:secretTrail.includes('L01')}};
}

export function createSecretTrailWithHiddenVillage(T,control,options={}){
  const host=()=>control?.current??control??{};
  let progress=options.progress??host().progress??{},cue=null,pos=null,village=null,loaded=false,disposed=false,selected=null,interiorView=null;
  const passed=()=>physicalPrefix(progress);
  function readWall(shipId){
    if(!PILGRIMAGE_ORDER.includes(shipId))return false;
    const next=discoverClue(discoverClue(progress,shipId+':legend'),shipId+':mural');
    if(next!==progress)save({...progress,journal:{...progress.journal,discovered:next.journal.discovered}});
    return true;
  }
  function save(next){if(next===progress)return;options.onProgress?.(next);progress=next;}
  const local={get current(){return {...host(),passed:passed(),cue,onComplete(id){
    if(cue!==id)return;
    save(applyPhysicalRelic(progress,id));cue=null;host().onComplete?.(id);
  },onFailure(id){cue=null;host().onFailure?.(id);}}}};
  const group=new T.Group();
  const trail=createFullSecretPilgrimageWorld(T,local,{...options,hiddenCityConnected:true});
  group.add(trail.group);
  if(options.embeddedStart?.alignCavePaving){
    // The wide native ribbon samples the shoulders at its edges. At the
    // clipped mouth this raises its centre above the adjacent museum ramp.
    // Lower the actual first paving strips onto the native cave floor.
    const land=trail.group.userData.walkSurfaces[0];
    const endZ=options.embeddedStart.clipBeforeZ;
    for(const surface of trail.group.userData.walkSurfaces.slice(1)){
      const vertices=surface.geometry.attributes.position;
      for(let i=0;i<vertices.count;i++){
        const z=vertices.getZ(i),depth=endZ-z;
        if(depth<-.00001||depth>=.8)continue;
        const floor=surfaceHeight(T,group,[land],pathCenterAt(z),z);
        if(!Number.isFinite(floor))continue;
        const blend=Math.min(1,Math.max(0,depth/.8));
        vertices.setY(i,(1-blend)*(floor+.025)+blend*vertices.getY(i));
      }
      vertices.needsUpdate=true;surface.geometry.computeVertexNormals();
      surface.geometry.computeBoundingBox();surface.geometry.computeBoundingSphere();
    }
  }
  const terrain=(x,z)=>surfaceHeight(T,group,trail.group.userData.walkSurfaces,x,z);
  const trailHeight=(x,z)=>pilgrimageWalkable(x,z,passed())&&trail.group.userData.physicalCollisionAt(x,z)?terrain(x,z):null;
  const villageHeight=(x,z)=>loaded&&village.walkable(x,z)?village.authoritativeHeightAt(x,z):null;
  const authority=createStepAuthority({trail:trailHeight,village:villageHeight},
    (a,b,owner)=>Math.abs(b.x-exit.x)<1.1 && (owner==='trail'?b.z<=joint.z:b.z>=joint.z));
  function update(time,intensityOrPoint,stagePoint){
    const p=stagePoint??intensityOrPoint;
    if(disposed)return;
    pos=p;
    trail.update(time,stagePoint?intensityOrPoint:0,p);
    if(!village&&hiddenVillageAccess(progress).unlocked&&p&&distance(p,exit)<20){
      const height=trailHeight(joint.x,joint.z);
      if(Number.isFinite(height)){
        village=createRegion(T,control,{...options.villageFrame,height});group.add(village.group);
        Promise.resolve(village.ready).then(()=>{loaded=!disposed;},err=>host().onFailure?.('village',err));
      }
    }
    if(loaded)village.update(time,p);
    for(const key of pilgrimageFields)group.userData[key]=trail.group.userData[key];
    group.userData.walkSurfaces=loaded?[...trail.group.userData.walkSurfaces,...(village.group.userData.walkSurfaces??[])]:trail.group.userData.walkSurfaces;
  }
  function invoke(id){
    const access=hiddenVillageAccess(progress),stage=PILGRIMAGE_STAGES[passed().length];
    if(cue||!pos||!stage||!access.revealed||stage.shipId!==id)return false;
    const target=id==='L03'&&options.embeddedStart?.actionPoint?options.embeddedStart.actionPoint:gateApproach(stage);
    if(distance(pos,target)>1.55)return false;
    cue=id;return true;
  }
  const walkable=(x,z)=>!cue&&(pilgrimageWalkable(x,z,passed())||Boolean(loaded&&village.walkable(x,z)));
  function route(a,b){
    const left=authority.owner==='trail',right=pilgrimageWalkable(b.x,b.z,passed());
    const tr=(a,b)=>pilgrimageRoute(a,b,passed());
    if(left&&right)return tr(a,b);
    if(!loaded)return [];
    if(!left&&!right)return village.route(a,b);
    const first=left?tr(a,joint):village.route(a,joint);
    const second=left?village.route(joint,b):tr(joint,b);
    return first.length&&second.length?[...first,...second]:[];
  }
  const atCourt=()=>loaded&&authority.owner==='village'&&pos&&distance(pos,village.points.court)<2;
  function interact(choice){if(!atCourt()||!['return','custodian'].includes(choice)||progress.journal?.ending)return false;selected=choice;return true;}
  function confirmEnding(choice=selected){if(!atCourt()||!selected||choice!==selected)return false;const result=chooseEnding(progress,choice);if(!result.ok)return false;save({...progress,journal:{...progress.journal,ending:result.progress.journal.ending}});selected=null;return true;}
  function renderView({avatar,worldPosition,width,height,enabled=true}){
    if(!options.enableDedicatedVillageInterior||!loaded||!village||!avatar)return null;
    if(!interiorView)interiorView=createInteriorView(T,{village:village.group,avatar,layer:28});
    return interiorView.update({owner:enabled?authority.owner:'trail',worldPosition,width,height});
  }
  const hooks={waitingForTransport:(a,b)=>authority.owner==='trail'&&pilgrimageWalkable(a.x,a.z,passed())&&pilgrimageWalkable(b.x,b.z,passed())&&Number.isFinite(terrain(a.x,a.z))&&Number.isFinite(terrain(b.x,b.z))&&trail.group.userData.waitingForTransport?.(a,b)===true,waitingForDoor:(a,b)=>loaded&&authority.owner==='village'&&village.waitingForDoor(a,b)===true,preparePhysicalStep:authority.prepare,commitPhysicalStep:authority.commit,authoritativeHeightAt:authority.height,renderView,
    explorationTraversalAt:(x,z)=>authority.owner==='trail'?trail.group.userData.explorationTraversalAt(x,z):null,
    physicalCollisionAt:(x,z)=>Number.isFinite(authority.height(x,z))};
  Object.assign(group.userData,hooks);
  return {group,update,walkable,route,invoke,readWall,interact,confirmEnding,...hooks,get villageReady(){return loaded},
    getProgress:()=>progress,getState:()=>({owner:authority.owner,cue,selected,passed:passed(),ending:progress.journal?.ending??null}),
    dispose(){disposed=true;interiorView?.dispose();village?.dispose();trail.dispose();group.clear();}};
}
