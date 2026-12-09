import {explorationAvatarPose} from './explorationAvatarPose.js';
import {validGroundStep} from './worldPhysicalCollision.js';
import {authoritativeSurfaceHeight,checkAuthoritativeGroundStep,hasAuthorizedRideTransition} from './worldHeightAuthority.js';
import {useWorldLocale,worldT} from './worldUiLocale.js';
import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {automaticWorldArrival} from './automaticWorldArrival.js';
import {createStageAvatar} from './authoredWorldAvatar.js';
import './Village3D.css';
import {WorldStars} from './worldStars.jsx';
import {WorldJoystick} from './worldJoystick.jsx';

const hypot=(x,z)=>Math.hypot(x,z);
const FIXED_MAP_PITCH=.52; // frontal raised camera, no player rotation or tilt
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function projectPoint(point,camera,w,h){
 const v=new THREE.Vector3(point.x,point.labelY??2.8,point.z).project(camera);
 return {x:(v.x*.5+.5)*w,y:(-.5*v.y+.5)*h,visible:v.z<1&&v.z>-1&&Math.abs(v.x)<1.12&&Math.abs(v.y)<1.05};
}

// WebGL world owns its renderer, loop, listeners and disposal. Interactive DOM
// labels are just accessible controls; all spatial objects and avatars are meshes.
export function WorldStage({worldKey,createWorld,avatar='male',destinations=[],start={x:0,z:11},bounds={minX:-12,maxX:12,minZ:-21,maxZ:13},
 selectedId,travelRequest,onDestination,onNearby,onArrive,onAvailability,walkable,routeFor,sky='#314d59',light='#cfe9dd',overview=false,cameraScale=1,backgroundArt=null,overviewCenterZ=-5,overviewCameraScale=1,fullOverview=false,routeSpeedMultiplier=1,inspectionOrbit=false}){
 const {locale,t}=useWorldLocale();
 const naturalVillage=String(worldKey).startsWith('village');
 const museumLighting=String(worldKey).startsWith('museum-2475-ring');
 const naturalRegion=/^region-[12]$/.test(String(worldKey)), naturalLighting=naturalVillage||naturalRegion;
 const fixedMapCamera=!inspectionOrbit&&/^(village|region-|secret-trail|hidden-village|museum-|hangar-|mastery)/.test(String(worldKey));
 const hostRef=useRef(null),labelRefs=useRef(new Map()),control=useRef({}),callbacks=useRef({}),position=useRef({...start}),orbitRef=useRef({yaw:0,pitch:fixedMapCamera?FIXED_MAP_PITCH:naturalVillage?.78:1}),zoomRef=useRef(1),[failed,setFailed]=useState(false);
 callbacks.current={destinations,onDestination,onNearby,onArrive,onAvailability,walkable,routeFor,selectedId,travelRequest,overview};
 const travelRef=useRef(travelRequest);
 useEffect(()=>{travelRef.current=travelRequest;control.current.travelTo?.(travelRequest);},[travelRequest]);
 useEffect(()=>{control.current.overview=overview;},[overview]);
 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  const coarse=window.matchMedia('(pointer: coarse)').matches||((navigator.maxTouchPoints||0)>0&&host.clientWidth<1100);
  // Keep all authored meshes/textures; tune only the rendering cost. Desktop and ?quality=high retain original quality.
  const mobileQuality=coarse&&new URLSearchParams(window.location.search).get('quality')!=='high';
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:!mobileQuality,alpha:false,powerPreference:'high-performance'});}catch(_){setFailed(true);callbacks.current.onAvailability?.(false);return;}
  setFailed(false);callbacks.current.onAvailability?.(true);
  const maxDpr=Math.min(coarse?1.1:1.4,window.devicePixelRatio||1);let renderDpr=mobileQuality?Math.min(.9,maxDpr):maxDpr,qualityStart=0,qualityFrames=0,qualityTotal=0,goodWindows=0;
  renderer.setPixelRatio(renderDpr);renderer.domElement.dataset.mobileQuality=mobileQuality?'adaptive':'original';renderer.domElement.dataset.renderDpr=renderDpr.toFixed(2);
  function adjustMobileQuality(now,ms){if(!mobileQuality||document.hidden||ms>1000){qualityStart=0;qualityFrames=0;qualityTotal=0;return;}if(!qualityStart)qualityStart=now;qualityFrames++;qualityTotal+=Math.min(100,Math.max(0,ms));if(now-qualityStart<1500||qualityFrames<8)return;const average=qualityTotal/qualityFrames;let next=renderDpr;if(average>34){next=Math.min(maxDpr,Math.max(.68,renderDpr-.10));goodWindows=0;}else if(average<22){if(++goodWindows>=3){next=Math.min(maxDpr,renderDpr+.05);goodWindows=0;}}else goodWindows=0;if(Math.abs(next-renderDpr)>.005){renderDpr=next;renderer.setPixelRatio(renderDpr);}renderer.domElement.dataset.renderDpr=renderDpr.toFixed(2);renderer.domElement.dataset.frameTimeMs=average.toFixed(1);qualityStart=now;qualityFrames=0;qualityTotal=0;}
  renderer.shadowMap.enabled=!coarse||naturalVillage||museumLighting;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=naturalLighting?.94:1.14;
  host.prepend(renderer.domElement);renderer.domElement.className='world3d-canvas';
  renderer.domElement.setAttribute('aria-label',worldT('Ambiente 3D esplorabile','Explorable 3D environment'));
  const scene=new THREE.Scene();let environmentTarget=null;if(naturalLighting||museumLighting){const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();environmentTarget=pmrem.fromScene(room,.05);scene.environment=environmentTarget.texture;scene.environmentIntensity=.24;room.dispose();pmrem.dispose();}scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,overviewCameraScale>1.5?110:48,overviewCameraScale>1.5?175:105);
  const overviewSky=new THREE.Color(sky);let panorama=null,panoramaDisposed=false;
  if(backgroundArt){
   new THREE.TextureLoader().load(backgroundArt,texture=>{
    if(panoramaDisposed){texture.dispose();return;}
    panorama=texture;texture.colorSpace=THREE.SRGBColorSpace;texture.mapping=THREE.EquirectangularReflectionMapping;
    scene.background=texture;scene.backgroundIntensity=.86;
    renderer.domElement.dataset.authoredPanorama='ready';renderer.domElement.dataset.authoredPanoramaPath=backgroundArt;
   },undefined,()=>{renderer.domElement.dataset.authoredPanorama='fallback';});
  }
  const hemi=new THREE.HemisphereLight(naturalLighting?'#c7d2e1':light,naturalLighting?'#5f5347':'#182434',naturalLighting?1.25:2.05);scene.add(hemi);
  const sun=new THREE.DirectionalLight(naturalLighting?'#fff0dc':'#fff3db',naturalLighting?2.45:3.2);sun.position.set(-12,23,15);scene.add(sun);
  const rim=new THREE.DirectionalLight('#9bd9f8',naturalLighting?.23:.9);rim.position.set(11,9,-18);scene.add(rim);
  const world=createWorld(THREE);if(!world){panoramaDisposed=true;panorama?.dispose();renderer.dispose();renderer.domElement.remove();setFailed(true);callbacks.current.onAvailability?.(false);return;}
  scene.add(world.group);
  if(world.group.userData.bossModelId)renderer.domElement.dataset.bossModel=world.group.userData.bossModelId;
  if(world.group.userData.animatedChestLevels?.length)renderer.domElement.dataset.animatedChestLevels=world.group.userData.animatedChestLevels.join(',');
  const explorer=createStageAvatar(THREE,avatar,error=>{renderer.domElement.dataset.avatarError=String(error);});scene.add(explorer.group);explorer.group.position.set(position.current.x,.18,position.current.z);
  if(explorer.authored&&(!coarse||naturalVillage||museumLighting)){sun.castShadow=true;sun.shadow.mapSize.set(mobileQuality?512:768,mobileQuality?512:768);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;sun.shadow.normalBias=.018;sun.shadow.bias=-.00015;if(naturalVillage||museumLighting){sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;}scene.add(sun.target);world.group.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});}
  const groundRay=new THREE.Raycaster(),groundOrigin=new THREE.Vector3(),groundDown=new THREE.Vector3(0,-1,0),groundHits=[];
  let cachedGround=null;function heightAt(x,z,exact=false){const authority=world.group.userData.authoritativeHeightAt;if(typeof authority==='function'){const y=authoritativeSurfaceHeight(authority,x,z,cachedGround?.y);if(y!==null){cachedGround={x,z,y};return y;}return cachedGround?.y??.18;}if(!exact&&cachedGround&&Math.hypot(x-cachedGround.x,z-cachedGround.z)<.30)return cachedGround.y;groundOrigin.set(x,1.4,z);groundRay.set(groundOrigin,groundDown);groundRay.near=0;groundRay.far=2.8;groundHits.length=0;const surfaces=world.group.userData.walkSurfaces; if(surfaces?.length)groundRay.intersectObjects(surfaces,false,groundHits);else groundRay.intersectObject(world.group,true,groundHits);const y=groundHits.find(h=>h.point.y<.65&&h.point.y>-.9)?.point.y??.18;cachedGround={x,z,y};return y;}
  let avatarHeading=0,avatarVelocity=0,lastShadow=-100;
  const camera=fixedMapCamera?new THREE.OrthographicCamera(-8,8,8,-8,.1,220):new THREE.PerspectiveCamera(43,1,.1,180);camera.aspect=1;camera.position.set(0,15,20);camera.lookAt(0,0,4);let projectionKey='',activeView=null,activeCamera=camera;
  const target=new THREE.Vector3(position.current.x,0,position.current.z),cameraOffset=new THREE.Vector3(),desired=new THREE.Vector3(),look=new THREE.Vector3();
  const cameraEye=new THREE.Vector3(),cameraTravel=new THREE.Vector3(),cameraRay=new THREE.Ray(),cameraHit=new THREE.Vector3();
  const ground=new THREE.Plane(new THREE.Vector3(0,1,0),-.15),ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),hit=new THREE.Vector3();
  const keys=new Set(),arrivalArmed=new Map();let orbitYaw=orbitRef.current.yaw,orbitPitch=orbitRef.current.pitch,cameraZoom=zoomRef.current,analog={x:0,z:0},manualAnalog=false,path=[],arriveId=null,nearbyId=null,raf=0,previous=performance.now(),gesture=null,size={width:1,height:1},stop=false;
  const initial=()=>{const w=host.clientWidth||1,h=host.clientHeight||1;size={width:w,height:h};renderer.setSize(w,h,false);camera.aspect=w/h;projectionKey='';camera.updateProjectionMatrix();};initial();
  const ro=new ResizeObserver(initial);ro.observe(host);
  function inBounds(x,z){return {x:clamp(x,bounds.minX,bounds.maxX),z:clamp(z,bounds.minZ,bounds.maxZ)};}
  function tryMove(x,z){
   const v=inBounds(x,z);let nextGround=null;if(world.group.userData.preparePhysicalStep?.(position.current,v,{manual:manualAnalog||keys.size>0})===false){renderer.domElement.dataset.moveBlocked='surface-transition';return false;}if(callbacks.current.walkable&&!callbacks.current.walkable(v.x,v.z)){renderer.domElement.dataset.moveBlocked='walkability';return false;}if(world.group.userData.physicalCollisionAt?.(v.x,v.z)===false){renderer.domElement.dataset.moveBlocked='solid-prop';return false;}if(typeof world.group.userData.authoritativeHeightAt==='function'){const prev=position.current,ability=hasAuthorizedRideTransition(world.group.userData.explorationTraversalAt,prev,v),step=checkAuthoritativeGroundStep(world.group.userData.authoritativeHeightAt,prev,v,cachedGround?.y,{ability});if(!step.ok){renderer.domElement.dataset.moveBlocked=step.reason;return false;}nextGround={x:v.x,z:v.z,y:step.toHeight};}else if(world.group.userData.overworldZone&&!world.group.userData.cityInterior){const prev=position.current,fromY=heightAt(prev.x,prev.z),toY=heightAt(v.x,v.z,true),ability=hasAuthorizedRideTransition(world.group.userData.explorationTraversalAt,prev,v);if(!validGroundStep(fromY,toY,{ability})){renderer.domElement.dataset.moveBlocked='height:'+fromY.toFixed(2)+':'+toY.toFixed(2);return false;}}
   if(world.group.userData.commitPhysicalStep&&world.group.userData.commitPhysicalStep(position.current,v)!==true){renderer.domElement.dataset.moveBlocked='surface-commit';return false;}if(nextGround)cachedGround=nextGround;renderer.domElement.dataset.moveBlocked='';position.current=v;return true;
  }
  function holdForDoor(from,to){if(world.group.userData.waitingForDoor?.(from,to)===true){renderer.domElement.dataset.moveBlocked='door-opening';return true;}if(world.group.userData.waitingForTransport?.(from,to)===true){renderer.domElement.dataset.moveBlocked='transport-loading';return true;}return false;}
  function travel(req){
   analog={x:0,z:0};manualAnalog=false;keys.clear();
   if(!req||req.id==null)return;
   const destination=callbacks.current.destinations.find(d=>d.id===req.id);if(!destination)return;
   const to={x:destination.walkX??destination.x,z:destination.walkZ??destination.z};
   path=callbacks.current.routeFor?callbacks.current.routeFor(position.current,to,destination):[to];arriveId=destination.id;
  }
  control.current.travelTo=travel;control.current.overview=callbacks.current.overview;
  // Selector clicks from DOM and keyboard use the same movement pipeline.
  if(travelRef.current)travel(travelRef.current);
  const keyMap={'w':'up','ArrowUp':'up','s':'down','ArrowDown':'down','a':'left','ArrowLeft':'left','d':'right','ArrowRight':'right'};
  function keydown(e){const k=keyMap[e.key]||keyMap[e.key?.toLowerCase()];if(!k||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;e.preventDefault();keys.add(k);path=[];arriveId=null;}
  function keyup(e){const k=keyMap[e.key]||keyMap[e.key?.toLowerCase()];if(k)keys.delete(k);}
  function blur(){keys.clear();analog={x:0,z:0};manualAnalog=false;}
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);
  control.current.analogStart=()=>{keys.clear();manualAnalog=true;path=[];arriveId=null;};
  control.current.analog=(x,z)=>{if(manualAnalog)analog={x,z};};
  control.current.analogStop=()=>{analog={x:0,z:0};manualAnalog=false;};
  control.current.key=(key,on)=>{if(on){keys.add(key);path=[];arriveId=null;}else keys.delete(key);};
  const activePointers=new Map(),labelMetricCache=new WeakMap();let pinch=null,lastLabelUpdate=-100;
  function pointerDown(e){if(e.target!==renderer.domElement)return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!activeView&&(fixedMapCamera||naturalVillage)&&!control.current.overview&&activePointers.size===2){const [a,b]=[...activePointers.values()];pinch={distance:Math.max(1,hypot(a.x-b.x,a.y-b.y)),zoom:cameraZoom};gesture=null;}else if(!pinch)gesture={x:e.clientX,y:e.clientY,yaw:orbitYaw,pitch:orbitPitch,dragged:false};renderer.domElement.setPointerCapture?.(e.pointerId);}
  function pointerMove(e){if(activePointers.has(e.pointerId))activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(control.current.overview||activeView){if(gesture&&Math.hypot(gesture.x-e.clientX,gesture.y-e.clientY)>13)gesture.dragged=true;return;}if(pinch&&activePointers.size>=2){const [a,b]=[...activePointers.values()],d=Math.max(1,hypot(a.x-b.x,a.y-b.y));cameraZoom=clamp(pinch.zoom*pinch.distance/d,.52,1.35);zoomRef.current=cameraZoom;return;}if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.hypot(dx,dy)>13){gesture.dragged=true;if(fixedMapCamera)return;orbitYaw=gesture.yaw-dx/Math.max(200,size.width)*Math.PI*1.65;orbitPitch=clamp(gesture.pitch+dy/Math.max(300,size.height)*1.5,naturalVillage?.22:.55,1.18);orbitRef.current={yaw:orbitYaw,pitch:orbitPitch};}}
  function pointerUp(e){
   activePointers.delete(e.pointerId);if(pinch){if(activePointers.size===0)pinch=null;gesture=null;return;}
   if(!gesture)return;const diff=Math.hypot(gesture.x-e.clientX,gesture.y-e.clientY),dragged=gesture.dragged;gesture=null;if(dragged||diff>13)return;
   const rect=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height*2-1));
   ray.setFromCamera(mouse,activeCamera);if(typeof world.group.userData.authoritativeHeightAt==='function'){const surfaces=world.group.userData.walkSurfaces||[];const intersection=ray.intersectObjects(surfaces,false).find(h=>{if(activeView?.containsWorldPoint&&!activeView.containsWorldPoint(h.point))return false;const y=authoritativeSurfaceHeight(world.group.userData.authoritativeHeightAt,h.point.x,h.point.z,h.point.y);return y!==null&&Math.abs(y-h.point.y)<.06;});if(!intersection)return;hit.copy(intersection.point);}else if(!ray.ray.intersectPlane(ground,hit))return;
   const to=inBounds(hit.x,hit.z);if(callbacks.current.walkable&&!callbacks.current.walkable(to.x,to.z))return;
   const match=callbacks.current.destinations.find(d=>hypot((d.walkX??d.x)-to.x,(d.walkZ??d.z)-to.z)<1.45);
   if(match){callbacks.current.onDestination?.(match.id);return;}
   path=callbacks.current.routeFor?callbacks.current.routeFor(position.current,to,null):[to];arriveId=null;
  }
  function pointerCancel(e){activePointers.delete(e.pointerId);if(!activePointers.size)pinch=null;gesture=null;}
  function wheel(e){if(activeView){e.preventDefault();return;}if(!(fixedMapCamera||naturalVillage)||control.current.overview)return;e.preventDefault();cameraZoom=clamp(cameraZoom*Math.exp(e.deltaY*.001),.52,1.35);zoomRef.current=cameraZoom;}
  renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointermove',pointerMove);renderer.domElement.addEventListener('pointerup',pointerUp);renderer.domElement.addEventListener('pointercancel',pointerCancel);renderer.domElement.addEventListener('wheel',wheel,{passive:false});
  const onLost=e=>{e.preventDefault();setFailed(true);callbacks.current.onAvailability?.(false);stop=true;};renderer.domElement.addEventListener('webglcontextlost',onLost);
  function frame(now){
   if(stop)return;const elapsed=now-previous;const dt=Math.max(0,Math.min(mobileQuality?.10:.5,elapsed/1000));previous=now;adjustMobileQuality(now,elapsed);const t=now/1000;
   // Authored machine transport emits individually verified physical samples.
   // Only the explicit staging transport controller may supply them.
   for(const sample of world.group.userData.takeDrivenSamples?.()||[]){
    const from=position.current;if(![sample.x,sample.z,sample.y].every(Number.isFinite)||Math.hypot(sample.x-from.x,sample.z-from.z)>.100001){renderer.domElement.dataset.moveBlocked='invalid-driven-sample';break;}
    position.current={x:sample.x,z:sample.z,y:sample.y};cachedGround={x:sample.x,z:sample.z,y:sample.y};
   }
   const rideActive=world.group.userData.drivenTransportActive?.()===true;
   if(rideActive){path=[];arriveId=null;keys.clear();analog={x:0,z:0};manualAnalog=false;}
   const driverError=world.group.userData.drivenTransportError?.();if(driverError)renderer.domElement.dataset.drivenTransportError=driverError;
   const analogMagnitude=manualAnalog?Math.min(1,hypot(analog.x,analog.z)):1;
   const manual=manualAnalog||keys.size>0;
   let remaining=4.5*dt*analogMagnitude,moved=false,heading=null;
   const before={...position.current};let authoredDirection=null;
   if(explorer.authored){
    let dx=0,dz=0;const current=position.current;
    if(manualAnalog){dx=analog.x;dz=analog.z;}
    else if(keys.size){dx=(keys.has('right')?1:0)-(keys.has('left')?1:0);dz=(keys.has('down')?1:0)-(keys.has('up')?1:0);}
    else if(path.length){while(path.length&&hypot(path[0].x-current.x,path[0].z-current.z)<.065){const next=path[0];if(world.group.userData.onPhysicalWaypoint){if(!tryMove(next.x,next.z)){if(!holdForDoor(current,next)){path=[];arriveId=null;}break;}if(world.group.userData.onPhysicalWaypoint(next)===false){path=[];arriveId=null;break;}}path.shift();}if(path.length){dx=path[0].x-current.x;dz=path[0].z-current.z;}}
    if(manual&&!control.current.overview){const c=Math.cos(orbitYaw),s=Math.sin(orbitYaw),x=dx;dx=x*c+dz*s;dz=-x*s+dz*c;}
    const magnitude=manualAnalog?Math.min(1,hypot(dx,dz)):hypot(dx,dz)>0?1:0;
    if(magnitude>.035){const want=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(want-avatarHeading),Math.cos(want-avatarHeading));avatarHeading+=delta*(1-Math.exp(-dt*18));avatarVelocity=explorer.worldSpeed*magnitude*(manual?1:Math.max(1,routeSpeedMultiplier));authoredDirection=manual?{x:dx/magnitude,z:dz/magnitude}:null;}else avatarVelocity=0;
    if(!explorer.ready)avatarVelocity=0;
    remaining=avatarVelocity*dt;
   }
   // Consume time in small collision-safe substeps. This keeps movement
   // responsive on slower mobile GPUs without skipping tight path corners.
   while(remaining>.001){
    const current=position.current;let dx=0,dz=0;
    if(authoredDirection){dx=authoredDirection.x;dz=authoredDirection.z;}
    else if(manualAnalog){dx=analog.x;dz=analog.z;}
    else if(keys.size){dx=(keys.has('right')?1:0)-(keys.has('left')?1:0);dz=(keys.has('down')?1:0)-(keys.has('up')?1:0);}
    else if(path.length){const next=path[0];dx=next.x-current.x;dz=next.z-current.z;
     if(hypot(dx,dz)<.008){if(tryMove(next.x,next.z)){if(world.group.userData.onPhysicalWaypoint?.(next)!==false){path.shift();continue;}}else if(holdForDoor(current,next))break;path=[];arriveId=null;break;}
    }else break;
    const length=hypot(dx,dz);if(length<.001)break;
    const step=Math.min(length,remaining,.10),mx=dx/length*step,mz=dz/length*step;
    const ok=tryMove(current.x+mx,current.z+mz)||(manual&&((Math.abs(mx)>1e-6&&tryMove(current.x+mx,current.z))||(Math.abs(mz)>1e-6&&tryMove(current.x,current.z+mz))));
    if(!ok){if(explorer.authored)avatarVelocity=0;if(!manual&&!holdForDoor(current,{x:current.x+mx,z:current.z+mz})){path=[];arriveId=null;}break;}
    moved=true;heading=Math.atan2(dx,dz);remaining-=step;
   }
   if(explorer.authored){if(heading!=null&&!manual){const delta=Math.atan2(Math.sin(heading-avatarHeading),Math.cos(heading-avatarHeading));avatarHeading+=delta*(1-Math.exp(-dt*18));}explorer.group.rotation.y=avatarHeading;}else if(heading!=null)explorer.group.rotation.y=heading;
   const p=position.current;renderer.domElement.dataset.avatarPosition=p.x.toFixed(2)+','+p.z.toFixed(2);if(typeof world.group.userData.authoritativeHeightAt==='function')renderer.domElement.dataset.avatarGroundHeight=heightAt(p.x,p.z).toFixed(3);renderer.domElement.dataset.pathRemaining=String(path.length);renderer.domElement.dataset.joystickMagnitude=String(analogMagnitude===1&&!manualAnalog?0:analogMagnitude.toFixed(3));const acceptedSpeed=hypot(p.x-before.x,p.z-before.z)/Math.max(dt,.0001);const traversal=world.group.userData.explorationTraversalAt?.(p.x,p.z),pose=explorationAvatarPose(traversal,acceptedSpeed);const height=explorer.authored?explorer.group.position.y+(heightAt(p.x,p.z)+pose.lift-explorer.group.position.y)*(1-Math.exp(-dt*14)):.18;explorer.group.position.set(p.x,height,p.z);explorer.group.visible=pose.visible;explorer.step(dt,t,pose.gaitSpeed);renderer.domElement.dataset.explorationRide=String(pose.riding);renderer.domElement.dataset.avatarVisible=String(pose.visible);renderer.domElement.dataset.authoredAvatar=explorer.authored?avatar:'';renderer.domElement.dataset.avatarSpeed=acceptedSpeed.toFixed(4);renderer.domElement.dataset.avatarReady=String(explorer.ready);renderer.domElement.dataset.continuousRoads=String(world.group.userData.continuousRoads||0);world.update(t,moved?.25:0,position.current,{overview:!!control.current.overview});if(world.group.userData.crypt2475Ready!=null){const u=world.group.userData,d=renderer.domElement.dataset;d.crypt2475Ready=String(!!u.crypt2475Ready);d.cryptRoom=String(u.cryptRoom);d.cryptCourt=String(!!u.cryptCourt);d.cryptCourtDoor=String(u.cryptCourtDoor||0);d.cryptMachineReady=String(!!u.cryptMachineReady);d.cryptBoulderReady=String(!!u.cryptBoulderReady);}if(world.group.userData.overworldZone!=null){const u=world.group.userData,d=renderer.domElement.dataset;d.overworldZone=u.overworldZone;d.overworldRegionBuildings=String(u.overworldRegionBuildings||0);d.overworldBossReady=String(!!u.overworldBossReady);d.overworldProps=String(u.overworldProps||0);d.overworldHiddenReady=String(!!u.overworldHiddenReady);d.overworldChestFound=String(!!u.overworldChestFound);d.overworldRegionCount=String(u.overworldRegionCount||1);d.overworldLoadedTerrain=String(u.overworldLoadedTerrain||1);d.overworldGateProgress=String(u.overworldGateProgress||0);d.overworldGateMother=u.overworldGateMother||'';d.overworldGateSpark=String(!!u.overworldGateSpark);}if(world.group.userData.pilgrimageStage!=null){const d=renderer.domElement.dataset,u=world.group.userData;d.pilgrimageStage=u.pilgrimageStage;d.pilgrimagePassed=String(u.pilgrimagePassed||0);d.pilgrimageBoulderReady=String(!!u.pilgrimageBoulderReady);d.boulderDisplacement=String(u.boulderDisplacement||0);d.motherContact=String(!!u.motherContact);d.explorationCueShip=u.explorationCueShip||'';d.lightMotherVisible=String(!!u.lightMotherVisible);d.lightMachineIntensity=String(u.lightMachineIntensity||0);if(u.pilgrimageLight){const q=u.pilgrimageLight;if(environmentTarget)scene.environmentIntensity=q.hemi<=.01?0:.24;hemi.intensity=q.hemi;sun.intensity=q.sun;rim.intensity=q.rim;renderer.toneMappingExposure=q.exposure;if(q.background&&scene.background?.isColor){scene.background.set(q.background);scene.fog.color.set(q.background);}}}if(world.group.userData.regionAssembly){const a=world.group.userData.regionAssembly,d=renderer.domElement.dataset;d.assemblyReady=(a.ready||[]).join(',');d.assemblyVisible=(a.visible||[]).join(',');d.assemblyActive=String(a.active??'');d.assemblyErrors=String((a.errors||[]).length);d.assemblyUnverified=(world.group.userData.unverifiedLocalEdges||[]).join(',');}if(world.group.userData.cityStage!=null){const data=renderer.domElement.dataset,u=world.group.userData;data.cityStage=u.cityStage;data.cityDoorOpen=String(u.cityDoorOpen??0);data.cityInterior=String(!!u.cityInterior);data.dedicatedInterior=String(!!u.dedicatedInterior);data.cityProps=String(u.cityProps||0);}if(world.group.userData.secretCaveActive){const d=renderer.domElement.dataset;d.cityStage='secret';d.cityInterior='false';d.dedicatedInterior='false';d.cryptRoom='0';d.cryptCourt='false';}if(world.group.userData.campaignPhysicalBoundary)renderer.domElement.dataset.campaignPhysicalBoundary='true';if(world.group.userData.obstacleModelsReady!=null)renderer.domElement.dataset.obstacleModelsReady=String(world.group.userData.obstacleModelsReady);if(world.group.userData.explorationGateCount!=null){const d=renderer.domElement.dataset,u=world.group.userData;d.explorationGateCount=String(u.explorationGateCount);d.explorationGatePassed=String(u.explorationGatePassed);d.explorationCueReady=String(!!u.explorationCueReady);d.explorationBeamReady=String(!!u.explorationBeamReady);d.explorationCueShip=u.explorationCueShip||'';d.explorationTraversal=u.explorationTraversal||'';}if(world.group.userData.hiddenChestReady!=null)renderer.domElement.dataset.hiddenChestReady=String(world.group.userData.hiddenChestReady);if(world.group.userData.physicalTrails!=null)renderer.domElement.dataset.physicalTrails=String(world.group.userData.physicalTrails);if(world.group.userData.hiddenSceneryReady!=null)renderer.domElement.dataset.hiddenSceneryReady=String(world.group.userData.hiddenSceneryReady);if(world.group.userData.authoredVillageProps!=null){renderer.domElement.dataset.authoredVillageProps=String(world.group.userData.authoredVillageProps);renderer.domElement.dataset.naturalWaterReady=String(!!world.group.userData.naturalWaterReady);renderer.domElement.dataset.authoredVillagePropModels=String(world.group.userData.authoredVillagePropModels||0);renderer.domElement.dataset.instancedTreeCount=String(world.group.userData.instancedTreeCount||0);renderer.domElement.dataset.authoredVillagePropInstances=String(world.group.userData.authoredVillagePropInstances||0);renderer.domElement.dataset.authoredVillagePropLods=String(world.group.userData.authoredVillagePropLods||0);renderer.domElement.dataset.authoredVillageFarLods=String(world.group.userData.authoredVillageFarLods||0);}if(world.group.userData.authoredBuildings)renderer.domElement.dataset.authoredBuildings=world.group.userData.authoredBuildings.join(',');if(world.group.userData.cityResidentialCount!=null)renderer.domElement.dataset.cityResidentialCount=String(world.group.userData.cityResidentialCount);if(world.group.userData.hangarBaysReady){renderer.domElement.dataset.hangarBays=String(world.group.userData.hangarBaysReady);renderer.domElement.dataset.hangarModels=(world.group.userData.hangarLoaded||[]).join(',');renderer.domElement.dataset.hangarLocked=(world.group.userData.lockedBays||[]).join(',');}if(world.group.userData.museumPlinthsReady){renderer.domElement.dataset.museumPlinths=String(world.group.userData.museumPlinthsReady);renderer.domElement.dataset.museumRecovered=String(world.group.userData.museumRecovered);renderer.domElement.dataset.museumLoadedModels=(world.group.userData.museumLoadedModels||[]).join(',');}if(world.group.userData.museumMuralsReady!=null)renderer.domElement.dataset.museumMurals=String(world.group.userData.museumMuralsReady);if(world.group.userData.museumFloorReady)renderer.domElement.dataset.museumFloor='ready';if(world.group.userData.museumWallReady)renderer.domElement.dataset.museumWall='ready';if(world.group.userData.pathArtReady){renderer.domElement.dataset.authoredPath='ready';renderer.domElement.dataset.authoredPathPath=world.group.userData.pathArtUrl;}if(world.group.userData.authoredArchitectureReady!=null){renderer.domElement.dataset.authoredArchitecture=String(world.group.userData.authoredArchitectureReady);renderer.domElement.dataset.authoredArchitectureInstances=String(world.group.userData.authoredArchitectureInstances||0);}if(world.group.userData.authoredPropsReady!=null){renderer.domElement.dataset.authoredProps=String(world.group.userData.authoredPropsReady);renderer.domElement.dataset.authoredPropInstances=String(world.group.userData.authoredPropInstances||0);renderer.domElement.dataset.authoredSceneryModels=String(world.group.userData.authoredSceneryModelsReady||0);renderer.domElement.dataset.authoredSceneryModelInstances=String(world.group.userData.authoredSceneryModelInstances||0);renderer.domElement.dataset.authoredSceneryLods=String(world.group.userData.authoredSceneryLodsReady||0);renderer.domElement.dataset.authoredSceneryFarLods=String(world.group.userData.authoredSceneryFarLods||0);}if(world.group.userData.activeNpcIds)renderer.domElement.dataset.authoredNpcIds=world.group.userData.activeNpcIds.join(',');if(world.group.userData.bossModelAuthored){renderer.domElement.dataset.authoredBossModel=String(!!world.group.userData.bossModelReady);}if(world.group.userData.groundArtReady){renderer.domElement.dataset.authoredGround='ready';renderer.domElement.dataset.authoredGroundPath=world.group.userData.groundArtUrl;}if(world.group.userData.bossCharacterId){renderer.domElement.dataset.bossCharacterId=world.group.userData.bossCharacterId;renderer.domElement.dataset.bossCharacterReady=String(!!world.group.userData.bossCharacterReady);}
   let near=null,min=1.9;
   for(const d of callbacks.current.destinations){const distance=hypot((d.walkX??d.x)-p.x,(d.walkZ??d.z)-p.z);if(distance<min){near=d.id;min=distance;}}
   const automaticId=automaticWorldArrival(callbacks.current.destinations,p,arrivalArmed,{moved,targetId:arriveId});if(automaticId!=null&&callbacks.current.onArrive){path=[];arriveId=null;keys.clear();analog={x:0,z:0};manualAnalog=false;callbacks.current.onArrive(automaticId);}
   if(arriveId!=null&&path.length===0){const id=arriveId;arriveId=null;if(near===id)callbacks.current.onNearby?.(id);}
   if(near!==nearbyId){nearbyId=near;callbacks.current.onNearby?.(near);}
   activeView=world.group.userData.renderView?.({avatar:explorer.group,worldPosition:explorer.group.getWorldPosition(new THREE.Vector3()),width:size.width,height:size.height})||null;activeCamera=activeView?.camera||camera;renderer.domElement.dataset.villageInteriorRoom=activeView?.room||'';
   const mobile=camera.aspect<.8,indoor=!!world.group.userData.dedicatedInterior,courtyard=!!world.group.userData.courtyard,over=control.current.overview&&!indoor&&!activeView;renderer.domElement.dataset.interiorCamera=String(indoor||!!activeView);
   if(fixedMapCamera){const height=indoor?(courtyard?13.2:world.group.userData.interiorViewHeight||9.1):over?Math.max((bounds.maxZ-bounds.minZ)*1.12,(bounds.maxX-bounds.minX+5)/Math.max(.15,camera.aspect))*1.04:17.2*cameraScale;const key=[height,camera.aspect,over?1:cameraZoom].join('/');if(key!==projectionKey){projectionKey=key;camera.left=-height*camera.aspect/2;camera.right=height*camera.aspect/2;camera.top=height/2;camera.bottom=-height/2;camera.zoom=over||indoor?1:1/cameraZoom;camera.updateProjectionMatrix();}}
   if(naturalRegion)scene.background=over?overviewSky:(panorama||overviewSky);if(world.group.userData.cityStage!=null&&scene.background?.isColor){if(environmentTarget)scene.environmentIntensity=.24;scene.background.set(indoor&&!courtyard?'#12191e':sky);scene.fog.color.set(indoor&&!courtyard?'#12191e':sky);hemi.intensity=indoor&&!courtyard?1.55:1.25;sun.intensity=indoor&&!courtyard?.70:2.45;rim.intensity=indoor&&!courtyard?.12:.23;}scene.fog.near=indoor?20:over?150:48;scene.fog.far=indoor?45:over?180:105;
   // North stays at the top for predictable touchscreen / keyboard directions.
   target.set(over?0:p.x-Math.sin(orbitYaw)*2,indoor?.65:naturalVillage&&!over?Math.max(0,.95*(1-orbitPitch)) :0,over?overviewCenterZ:indoor?p.z-.65:p.z-Math.cos(orbitYaw)*2);
   if(!over&&typeof world.group.userData.authoritativeHeightAt==='function')target.y+=heightAt(p.x,p.z);
   if(indoor&&world.group.userData.interiorFocusOffset){target.x+=world.group.userData.interiorFocusOffset.x;target.z+=world.group.userData.interiorFocusOffset.y;}
   cameraOffset.set(0,over?(mobile?44:37):mobile?15.8:15.0,over?(mobile?23:20):mobile?16.3:16.0).multiplyScalar(over?overviewCameraScale*(fullOverview?Math.max(1,.65/camera.aspect):1):cameraScale*((fixedMapCamera||naturalVillage)?cameraZoom:1));
   if(fixedMapCamera){if(indoor)cameraOffset.set(0,5.2,10);else cameraOffset.set(0,15.8*FIXED_MAP_PITCH,16.3).multiplyScalar(over?3:cameraScale);}else if(!over){cameraOffset.y*=orbitPitch;cameraOffset.applyAxisAngle(new THREE.Vector3(0,1,0),orbitYaw);}renderer.domElement.dataset.cameraOrbit=orbitYaw.toFixed(3);renderer.domElement.dataset.cameraPitch=orbitPitch.toFixed(3);renderer.domElement.dataset.cameraZoom=cameraZoom.toFixed(3);renderer.domElement.dataset.cameraLocked=String(fixedMapCamera);renderer.domElement.dataset.cameraProjection=activeView?'perspective':fixedMapCamera?'orthographic':'perspective';
   desired.copy(target).add(cameraOffset);
   // Keep the original framing at low orbit angles. Fade only the foreground building that blocks the player.
   let cameraObstructed=false;
   if(world.group.userData.cameraBlockers?.length){
    cameraEye.set(p.x,explorer.group.position.y+1.05,p.z);cameraTravel.copy(desired).sub(cameraEye);const full=cameraTravel.length();cameraTravel.normalize();cameraRay.set(cameraEye,cameraTravel);
    let closest=full;
    for(const item of world.group.userData.cameraBlockers){const bounds=item.group.userData.cameraBounds;let blocked=false;if(!over&&bounds&&!bounds.containsPoint(cameraEye)){const result=cameraRay.intersectBox(bounds,cameraHit);const distance=result?cameraHit.distanceTo(cameraEye):Infinity;blocked=distance<full-.15;if(blocked)closest=Math.min(closest,distance);}item.setCameraFade?.(!(naturalVillage||fixedMapCamera)&&blocked,dt);cameraObstructed||=blocked;}
    // The realistic village never turns buildings into transparent ghosts. Move
    // the camera before the nearest physical obstruction, preserving opaque walls.
    if(naturalVillage&&!fixedMapCamera&&cameraObstructed&&!over)desired.copy(cameraEye).addScaledVector(cameraTravel,Math.max(.40,closest-.28));
   }
   renderer.domElement.dataset.cameraObstructed=String(cameraObstructed);if(fixedMapCamera||(naturalVillage&&cameraObstructed))camera.position.copy(desired);else camera.position.lerp(desired,1-Math.exp(-dt*5));
   look.copy(target);camera.lookAt(look);
   if(!mobileQuality||t-lastLabelUpdate>=.032){lastLabelUpdate=t;for(const d of callbacks.current.destinations){
    const label=labelRefs.current.get(d.id);if(!label)continue;
    if(activeView?.containsWorldPoint&&!activeView.containsWorldPoint(new THREE.Vector3(d.x,0,d.z))){label.style.visibility='hidden';continue;}
    const v=projectPoint(d,activeCamera,size.width,size.height);
    let metrics=mobileQuality?labelMetricCache.get(label):null;if(d.clampLabel&&(!metrics||t-metrics.time>.6)){metrics={width:label.offsetWidth,height:label.offsetHeight,time:t};if(mobileQuality)labelMetricCache.set(label,metrics);}
    const half=d.clampLabel?Math.min(size.width/2,(metrics?.width??label.offsetWidth)/2+7):0;
    const x=d.clampLabel?Math.max(half,Math.min(size.width-half,v.x)):v.x;
    const chosen=callbacks.current.selectedId===d.id,explore=!control.current.overview;
    const withinView=v.x>=0&&v.x<=size.width&&v.y>=0&&v.y<=size.height;
    const near=d.hiddenDiscovery?chosen||explore&&hypot((d.nearApproach?d.walkX:d.x)-p.x,(d.nearApproach?d.walkZ:d.z)-p.z)<=(d.nearApproach?3.8:2.7):!(d.exploreCull&&explore)||chosen||hypot(d.x-p.x,d.z-p.z)<=10.5;
    const safeTop=d.exploreCull&&explore?Math.max(88,v.y):v.y;
    const overviewY=fullOverview&&!explore&&d.clampLabel?Math.max((metrics?.height??label.offsetHeight)+76,Math.min(size.height-8,v.y)):v.y;
    const transform='translate('+Math.round(x)+'px,'+Math.round(chosen?safeTop:overviewY)+'px) translate(-50%,-100%)';if(label.style.transform!==transform)label.style.transform=transform;
    const visibility=!d.labelHidden&&(explore||!d.overviewHidden||chosen)&&v.visible&&near&&(!d.exploreCull||!explore||chosen||(withinView&&v.y>=80&&v.y<=size.height-35))?'visible':'hidden';if(label.style.visibility!==visibility)label.style.visibility=visibility;
   }}
   if((naturalVillage||museumLighting)&&sun.castShadow&&t-lastShadow>(mobileQuality?.26:coarse?.17:.10)){lastShadow=t;sun.target.position.set(p.x,0,p.z);sun.position.set(p.x-12,23,p.z+15);sun.shadow.needsUpdate=true;renderer.domElement.dataset.realVillageShadows='true';}const fog=scene.fog;try{if(activeView)scene.fog=null;const restore=activeView?.beginPass?.();try{renderer.render(scene,activeCamera);}finally{restore?.();}}finally{scene.fog=fog;}raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return ()=>{
   stop=true;cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);
   renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointermove',pointerMove);renderer.domElement.removeEventListener('pointerup',pointerUp);renderer.domElement.removeEventListener('pointercancel',pointerCancel);renderer.domElement.removeEventListener('wheel',wheel);renderer.domElement.removeEventListener('webglcontextlost',onLost);
   panoramaDisposed=true;panorama?.dispose();world.dispose();explorer.dispose();environmentTarget?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();control.current={};
  };
 },[worldKey,avatar,createWorld,sky,light,backgroundArt,bounds.minX,bounds.maxX,bounds.minZ,bounds.maxZ,cameraScale,overviewCenterZ,overviewCameraScale,fullOverview,inspectionOrbit]); // callbacks are held in refs, not renderer lifetime
 useEffect(()=>{hostRef.current?.querySelector('canvas')?.setAttribute('aria-label',worldT('Ambiente 3D esplorabile','Explorable 3D environment',locale));},[locale]);
 function bindKey(key){return {onPointerDown:e=>{e.preventDefault();e.currentTarget.setPointerCapture?.(e.pointerId);control.current.key?.(key,true);},onPointerUp:()=>control.current.key?.(key,false),onPointerCancel:()=>control.current.key?.(key,false),onLostPointerCapture:()=>control.current.key?.(key,false)};}
 return <div className="world3d-stage" ref={hostRef}>
  {!failed&&destinations.map(d=><button key={d.id} ref={el=>{if(el)labelRefs.current.set(d.id,el);else labelRefs.current.delete(d.id);}} className={'world3d-map-tag'+(selectedId===d.id?' selected':'')+(d.locked?' locked':'')} style={{'--marker':d.accent,visibility:'hidden'}} onClick={()=>onDestination?.(d.id)} aria-label={d.label+(d.locked?t(' (bloccato)',' (locked)'):'')}><span>{d.locked?'▣ ':d.completed?'✓ ':''}{d.label}</span>{d.starStates&&<WorldStars states={d.starStates} celebration={d.celebration} compact/>}</button>)}
  {!failed&&<WorldJoystick bindKey={bindKey} onStart={()=>control.current.analogStart?.()} onVector={(x,z)=>control.current.analog?.(x,z)} onStop={()=>control.current.analogStop?.()}/> }
  {failed&&<div className="world3d-unavailable" role="status">{t('La visualizzazione 3D non è disponibile su questo dispositivo. Puoi usare il menu delle destinazioni.','3D rendering is not available on this device. You can use the destination menu.')}</div>}
 </div>;
}
