import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {createWorldAvatar} from './worldAvatar.js';
import './Village3D.css';
import {WorldStars} from './worldStars.jsx';
import {WorldJoystick} from './worldJoystick.jsx';

const hypot=(x,z)=>Math.hypot(x,z);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function projectPoint(point,camera,w,h){
 const v=new THREE.Vector3(point.x,point.labelY??2.8,point.z).project(camera);
 return {x:(v.x*.5+.5)*w,y:(-.5*v.y+.5)*h,visible:v.z<1&&v.z>-1&&Math.abs(v.x)<1.12&&Math.abs(v.y)<1.05};
}

// WebGL world owns its renderer, loop, listeners and disposal. Interactive DOM
// labels are just accessible controls; all spatial objects and avatars are meshes.
export function WorldStage({worldKey,createWorld,avatar='male',destinations=[],start={x:0,z:11},bounds={minX:-12,maxX:12,minZ:-21,maxZ:13},
 selectedId,travelRequest,onDestination,onNearby,onAvailability,onManualMove,walkable,routeFor,sky='#314d59',light='#cfe9dd',overview=false,cameraScale=1,paused=false,shadowQuality='auto',overviewCenter={x:0,z:-5}}){
 const hostRef=useRef(null),labelRefs=useRef(new Map()),control=useRef({}),callbacks=useRef({}),position=useRef({...start}),[failed,setFailed]=useState(false);
 callbacks.current={destinations,onDestination,onNearby,onAvailability,onManualMove,walkable,routeFor,selectedId,travelRequest,overview,paused,overviewCenter};
 const travelRef=useRef(travelRequest);
 useEffect(()=>{if(paused)control.current.stopMotion?.()},[paused]);
 useEffect(()=>{travelRef.current=travelRequest;control.current.travelTo?.(travelRequest);},[travelRequest]);
 useEffect(()=>{control.current.overview=overview;},[overview]);
 useEffect(()=>{
  const host=hostRef.current;if(!host)return;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(_){setFailed(true);callbacks.current.onAvailability?.(false);return;}
  setFailed(false);callbacks.current.onAvailability?.(true);
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio||1));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
  renderer.shadowMap.enabled=shadowQuality!=='off';renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  host.prepend(renderer.domElement);renderer.domElement.className='world3d-canvas';
  renderer.domElement.setAttribute('aria-label','Ambiente 3D esplorabile');
  const scene=new THREE.Scene();scene.background=new THREE.Color(sky);scene.fog=new THREE.Fog(sky,48,105);
  const hemi=new THREE.HemisphereLight(light,'#38414b',1.4);scene.add(hemi);
  const sun=new THREE.DirectionalLight('#fff3db',2.9);sun.position.set(-19,34,18);scene.add(sun);scene.add(sun.target);sun.castShadow=renderer.shadowMap.enabled;const sm=window.innerWidth<700?1024:2048;sun.shadow.mapSize.set(sm,sm);sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=25;sun.shadow.camera.bottom=-25;sun.shadow.camera.near=.5;sun.shadow.camera.far=95;sun.shadow.normalBias=.045;sun.shadow.bias=-.00012;sun.shadow.radius=2.5;
  const rim=new THREE.DirectionalLight('#cce4ee',.65);rim.position.set(11,9,-18);scene.add(rim);
  const world=createWorld(THREE);if(!world){renderer.dispose();renderer.domElement.remove();setFailed(true);callbacks.current.onAvailability?.(false);return;}
  scene.add(world.group);
  if(world.group.userData.bossModelId)renderer.domElement.dataset.bossModel=world.group.userData.bossModelId;
  if(world.group.userData.animatedChestLevels?.length)renderer.domElement.dataset.animatedChestLevels=world.group.userData.animatedChestLevels.join(',');
  const explorer=createWorldAvatar(THREE,avatar);scene.add(explorer.group);explorer.group.position.set(position.current.x,.18,position.current.z);
  const camera=new THREE.PerspectiveCamera(43,1,.1,180);camera.position.set(10,20,25);camera.lookAt(0,0,4);
  const target=new THREE.Vector3(position.current.x,0,position.current.z),cameraOffset=new THREE.Vector3(),desired=new THREE.Vector3(),look=new THREE.Vector3();
  const ground=new THREE.Plane(new THREE.Vector3(0,1,0),-.15),ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),hit=new THREE.Vector3();
  const keys=new Set();let analog={x:0,z:0},manualAnalog=false,path=[],arriveId=null,nearbyId=null,raf=0,lastShadow=0,previous=performance.now(),gesture=null,size={width:1,height:1},stop=false;
  const initial=()=>{const w=host.clientWidth||1,h=host.clientHeight||1;size={width:w,height:h};renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};initial();
  const ro=new ResizeObserver(initial);ro.observe(host);
  function inBounds(x,z){return {x:clamp(x,bounds.minX,bounds.maxX),z:clamp(z,bounds.minZ,bounds.maxZ)};}
  function tryMove(x,z){
   const v=inBounds(x,z);if(callbacks.current.walkable&&!callbacks.current.walkable(v.x,v.z))return false;
   position.current=v;return true;
  }
  function travel(req){
   if(!req||req.id==null||callbacks.current.paused)return;
   analog={x:0,z:0};manualAnalog=false;keys.clear();
   const destination=callbacks.current.destinations.find(d=>d.id===req.id);if(!destination)return;
   const to={x:destination.walkX??destination.x,z:destination.walkZ??destination.z};
   path=callbacks.current.routeFor?callbacks.current.routeFor(position.current,to,destination):[to];arriveId=destination.id;
  }
  control.current.travelTo=travel;control.current.overview=callbacks.current.overview;
  // Selector clicks from DOM and keyboard use the same movement pipeline.
  if(travelRef.current)travel(travelRef.current);
  const keyMap={'w':'up','ArrowUp':'up','s':'down','ArrowDown':'down','a':'left','ArrowLeft':'left','d':'right','ArrowRight':'right'};
  function keydown(e){const k=keyMap[e.key]||keyMap[e.key?.toLowerCase()];if(callbacks.current.paused||!k||['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;e.preventDefault();keys.add(k);if(path.length)callbacks.current.onManualMove?.();path=[];arriveId=null;}
  function keyup(e){const k=keyMap[e.key]||keyMap[e.key?.toLowerCase()];if(k)keys.delete(k);}
  function blur(){keys.clear();analog={x:0,z:0};manualAnalog=false;}
  control.current.stopMotion=()=>{blur();path=[];arriveId=null;};
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);
  control.current.analogStart=()=>{keys.clear();manualAnalog=true;callbacks.current.onManualMove?.();path=[];arriveId=null;};
  control.current.analog=(x,z)=>{if(manualAnalog)analog={x,z};};
  control.current.analogStop=()=>{analog={x:0,z:0};manualAnalog=false;};
  control.current.key=(key,on)=>{if(on){keys.add(key);callbacks.current.onManualMove?.();path=[];arriveId=null;}else keys.delete(key);};
  function pointerDown(e){if(callbacks.current.paused||e.target!==renderer.domElement)return;gesture={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId);}
  function pointerUp(e){
   if(!gesture)return;const diff=Math.hypot(gesture.x-e.clientX,gesture.y-e.clientY);gesture=null;if(diff>13)return;
   const rect=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height*2-1));
   ray.setFromCamera(mouse,camera);if(!ray.ray.intersectPlane(ground,hit))return;
   const to=inBounds(hit.x,hit.z);if(callbacks.current.walkable&&!callbacks.current.walkable(to.x,to.z))return;
   // Tap close to an entrance or encounter opens the same selection, otherwise explores freely.
   const match=callbacks.current.destinations.find(d=>hypot((d.walkX??d.x)-to.x,(d.walkZ??d.z)-to.z)<1.45);
   if(match){callbacks.current.onDestination?.(match.id);return;}
   callbacks.current.onManualMove?.();path=callbacks.current.routeFor?callbacks.current.routeFor(position.current,to,null):[to];arriveId=null;
  }
  function pointerCancel(){gesture=null;}
  renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointerup',pointerUp);renderer.domElement.addEventListener('pointercancel',pointerCancel);
  const onLost=e=>{e.preventDefault();setFailed(true);callbacks.current.onAvailability?.(false);stop=true;};renderer.domElement.addEventListener('webglcontextlost',onLost);
  function frame(now){
   if(stop)return;const dt=Math.max(0,Math.min(.25,(now-previous)/1000));previous=now;const t=now/1000;
   const analogMagnitude=manualAnalog?Math.min(1,hypot(analog.x,analog.z)):1;
   const manual=manualAnalog||keys.size>0;
   let remaining=(callbacks.current.paused?0:3.6)*dt*analogMagnitude,moved=false,heading=null;
   // Consume time in small collision-safe substeps. This keeps movement
   // responsive on slower mobile GPUs without skipping tight path corners.
   while(remaining>.001){
    const current=position.current;let dx=0,dz=0;
    if(manualAnalog){dx=analog.x;dz=analog.z;}
    else if(keys.size){dx=(keys.has('right')?1:0)-(keys.has('left')?1:0);dz=(keys.has('down')?1:0)-(keys.has('up')?1:0);}
    else if(path.length){const next=path[0];dx=next.x-current.x;dz=next.z-current.z;
     if(hypot(dx,dz)<.008){if(tryMove(next.x,next.z)){path.shift();continue;}path=[];arriveId=null;break;}
    }else break;
    const length=hypot(dx,dz);if(length<.001)break;
    const step=Math.min(length,remaining,.10),mx=dx/length*step,mz=dz/length*step;
    const ok=tryMove(current.x+mx,current.z+mz)||(manual&&((Math.abs(mx)>1e-6&&tryMove(current.x+mx,current.z))||(Math.abs(mz)>1e-6&&tryMove(current.x,current.z+mz))));
    if(!ok){if(!manual){path=[];arriveId=null;}break;}
    moved=true;heading=Math.atan2(dx,dz);remaining-=step;
   }
   if(heading!=null)explorer.group.rotation.y=heading;
   const p=position.current;renderer.domElement.dataset.avatarPosition=p.x.toFixed(2)+','+p.z.toFixed(2);renderer.domElement.dataset.pathRemaining=String(path.length);renderer.domElement.dataset.joystickMagnitude=String(analogMagnitude===1&&!manualAnalog?0:analogMagnitude.toFixed(3));explorer.group.position.set(p.x,.18,p.z);explorer.update(t,moved);world.update(t,moved?.25:0);
   let near=null,min=Infinity;
   for(const d of callbacks.current.destinations){const distance=hypot((d.walkX??d.x)-p.x,(d.walkZ??d.z)-p.z);if(distance<(d.radius??1.9)&&distance<min){near=d.id;min=distance;}}
   if(arriveId!=null&&path.length===0){const id=arriveId;arriveId=null;if(near===id)callbacks.current.onNearby?.(id);}
   if(near!==nearbyId){nearbyId=near;callbacks.current.onNearby?.(near);}
   const mobile=camera.aspect<.8,over=control.current.overview;
   // North stays at the top for predictable touchscreen / keyboard directions.
   const center=callbacks.current.overviewCenter;target.set(over?(center?.x??0):p.x,0,over?(center?.z??-5):p.z-2.0);
   sun.target.position.set(p.x,0,p.z);sun.position.set(p.x-19,34,p.z+18);
   cameraOffset.set(0,over?(mobile?44:37):mobile?15.8:15.0,over?(mobile?23:20):mobile?16.3:16.0).multiplyScalar(over?1:cameraScale);
   desired.copy(target).add(cameraOffset);camera.position.lerp(desired,1-Math.exp(-dt*5));
   look.copy(target);camera.lookAt(look);
   for(const d of callbacks.current.destinations){
    const label=labelRefs.current.get(d.id);if(!label)continue;
    const v=projectPoint(d,camera,size.width,size.height);
    label.style.transform='translate('+Math.round(v.x)+'px,'+Math.round(v.y)+'px) translate(-50%,-100%)';
    label.style.visibility=v.visible?'visible':'hidden';
   }
   if(renderer.shadowMap.enabled&&now-lastShadow>(mobile?120:72)){renderer.shadowMap.needsUpdate=true;lastShadow=now;}
   renderer.render(scene,camera);raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  return ()=>{
   stop=true;cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);
   renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointerup',pointerUp);renderer.domElement.removeEventListener('pointercancel',pointerCancel);renderer.domElement.removeEventListener('webglcontextlost',onLost);
   world.dispose();explorer.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();control.current={};
  };
 },[worldKey,avatar,createWorld,sky,light,bounds.minX,bounds.maxX,bounds.minZ,bounds.maxZ,cameraScale,shadowQuality]); // callbacks are held in refs, not renderer lifetime
 function bindKey(key){return {onPointerDown:e=>{e.preventDefault();e.currentTarget.setPointerCapture?.(e.pointerId);control.current.key?.(key,true);},onPointerUp:()=>control.current.key?.(key,false),onPointerCancel:()=>control.current.key?.(key,false),onLostPointerCapture:()=>control.current.key?.(key,false)};}
 return <div className="world3d-stage" ref={hostRef}>
  {!failed&&destinations.map(d=><button key={d.id} ref={el=>{if(el)labelRefs.current.set(d.id,el);else labelRefs.current.delete(d.id);}} className={'world3d-map-tag'+(selectedId===d.id?' selected':'')+(d.locked?' locked':'')} style={{'--marker':d.accent,visibility:'hidden'}} onClick={()=>onDestination?.(d.id)} aria-label={d.label+(d.locked?' (bloccato)':'')}><span>{d.locked?'▣ ':d.completed?'✓ ':''}{d.label}</span>{d.starStates&&<WorldStars states={d.starStates} celebration={d.celebration} compact/>}</button>)}
  {!failed&&<WorldJoystick bindKey={bindKey} onStart={()=>control.current.analogStart?.()} onVector={(x,z)=>control.current.analog?.(x,z)} onStop={()=>control.current.analogStop?.()}/> }
  {failed&&<div className="world3d-unavailable" role="status">La visualizzazione 3D non è disponibile su questo dispositivo. Apri la mappa per raggiungere le destinazioni.</div>}
 </div>;
}
