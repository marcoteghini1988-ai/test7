import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createFleet3DModel} from './fleet3dRegistry.js';
import {fleet3DMobility} from './fleet3dMobility.js';
import {createFusion3D} from './overhaul/fusion3dModels.js';
import {fleetIdleMotion,fleetIdleAltitude,fleetBattleCameraAngle} from './fleet3dMotion.js';
import {applyFleetSurfaceArt,disposeFleetSurfaceArt} from './fleet3dSurfaceMaterial.js';
// One real GPU context for the entire fleet. Each view is composited to its
// own DOM canvas, preserving all official hitboxes, stacking and HUD layers.
let singleton=null;
const slots=new Set();const W=512,H=512;
function createRenderer(){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true,powerPreference:'high-performance'});
 renderer.setSize(W,H,false);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.93;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.05);room.dispose();pmrem.dispose();
 renderer.autoClear=false;renderer.setScissorTest(true);
 let raf=0,last=0,frame=0;
 const tick=now=>{raf=requestAnimationFrame(tick);if(now-last<32)return;last=now;frame++;
  for(const s of slots){if(!s.texturesReady||!s.canvas.isConnected||!s.canvas.clientWidth||!s.canvas.clientHeight)continue;
   if(s.paused?.())continue;
   const cssW=s.canvas.clientWidth,cssH=s.canvas.clientHeight,ratio=Math.min(s.detail?1.45:1.65,window.devicePixelRatio||1,512/cssW,512/cssH),w=Math.max(2,Math.floor(cssW*ratio)),h=Math.max(2,Math.floor(cssH*ratio));
   if(s.canvas.width!==w||s.canvas.height!==h){s.canvas.width=w;s.canvas.height=h;}
   const t=(now-s.start)/1000,ar=w/h,activity=s.pulse?Math.max(0,1-(now-s.pulse)/1000):0;
   if(s.model.setTransformation)s.model.setTransformation(s.reduced?1:Math.min(1,t/1.75));
   s.model.update(s.reduced?0:t*s.motion.rate,activity);
   s.carrier.position.y=0;s.carrier.updateMatrixWorld(true);
   s.bounds.setFromObject(s.model.group);
   const altitude=s.airborne?fleetIdleAltitude(s.motion,s.lift,t,s.reduced):0;
   s.carrier.position.y=-s.bounds.min.y+altitude;
   const flightOffset=s.lift>0?altitude/s.lift-1:0;
   s.shadow.material.opacity=s.airborne?.35-flightOffset*.28:.52;
   s.shadow.scale.setScalar(s.airborne?1.05+flightOffset*.38:1);
   const angle=fleetBattleCameraAngle(s.side)+(s.detail&&!s.reduced?Math.sin(t*.48)*.72:0);
   const c=s.center,r=s.radius,dist=Math.max(5,r*4.7),pitch=Math.tan(s.pitchAngle)*dist;
   s.camera.position.set(c.x+Math.sin(angle)*dist,c.y+pitch,c.z+Math.cos(angle)*dist);s.camera.lookAt(c);
   const span=Math.max(s.size.y,s.size.x/ar,s.size.z*Math.sin(s.pitchAngle))*(s.kind==='mother'?1.34:1.18)+(s.detail?0:s.lift*.40);s.camera.top=span/2;s.camera.bottom=-span/2;s.camera.left=-span*ar/2;s.camera.right=span*ar/2;s.camera.updateProjectionMatrix();
   renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.clear(true,true,true);renderer.render(s.scene,s.camera);
   s.ctx.clearRect(0,0,w,h);s.ctx.drawImage(renderer.domElement,0,H-h,w,h,0,0,w,h);
   if(!s.ready){s.ready=true;s.canvas.parentElement.dataset.model3d='ready';let count=0,instances=0;s.scene.traverse(x=>{if(x.isMesh)count++;if(x.isInstancedMesh)instances+=x.count;});s.canvas.parentElement.dataset.meshCount=count;s.canvas.parentElement.dataset.instanceCount=instances;s.canvas.parentElement.dataset.drawCalls=renderer.info.render.calls;s.canvas.parentElement.dataset.triangles=renderer.info.render.triangles;s.onReady?.();}
   s.frames++;if(s.frames%8===0)s.canvas.parentElement.dataset.frames=s.frames;
   if(s.frames%8===0){s.canvas.parentElement.dataset.cameraAngle=angle.toFixed(5);s.canvas.parentElement.dataset.idleAltitude=altitude.toFixed(4);}
  }
 };raf=requestAnimationFrame(tick);
 return {renderer,env,destroy(){cancelAnimationFrame(raf);env.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
export function registerFleet3DSlot(canvas,{kind,id,rarity,side,fusionPartner=null,detail=false,onReady,onError,paused}){
 let model;try{model=fusionPartner&&kind==='support'?createFusion3D(THREE,id,fusionPartner,(T,modelId,rank)=>createFleet3DModel(T,'support',modelId,rank),{progress:1}):createFleet3DModel(THREE,kind,id,rarity);if(!model)throw Error('Model not available');if(!singleton)singleton=createRenderer();const scene=new THREE.Scene();scene.environment=singleton.env.texture;scene.environmentIntensity=.50;
 scene.add(new THREE.HemisphereLight(0xc5deff,0x28323e,.82));const key=new THREE.DirectionalLight(side==='enemy'?0xffd8b7:0xd0eaff,1.65);scene.add(key);scene.add(key.target);
 const rim=new THREE.DirectionalLight(side==='enemy'?0x82b6ff:0xf6c58e,.95);rim.position.set(4,3,-6);scene.add(rim);const fill=new THREE.DirectionalLight(0x7896bf,.32);fill.position.set(-2,1,3);scene.add(fill);const carrier=new THREE.Group();carrier.add(model.group);scene.add(carrier);
 model.update(0,0);model.group.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(model.group),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());
 if(!Number.isFinite(size.x)||size.length()<=0)throw Error('Empty geometry');const radius=size.length()/2,airborne=fleet3DMobility(kind,id)==='airborne',lift=airborne&&!detail?Math.max(size.y*.24,Math.max(size.x,size.z)*.14):0;
 const pitchAngle=kind==='mother'?(airborne?.43:.31):airborne?.24:.31;
 const originalCenter=center.clone();center.y-=b.min.y;center.y+=lift*.43;
 // Coordinated single arena light in screen space, with true projected geometry shadows.
 const mirror=side==='player'?-1:1;
 key.position.set(center.x-mirror*radius*1.65,center.y+radius*3.8,center.z+mirror*radius*1.8);key.target.position.set(center.x,0,center.z);
 key.castShadow=!detail;key.shadow.mapSize.set(512,512);key.shadow.camera.left=-radius*1.75;key.shadow.camera.right=radius*1.75;key.shadow.camera.top=radius*1.75;key.shadow.camera.bottom=-radius*1.75;key.shadow.camera.near=.01;key.shadow.camera.far=radius*12;key.shadow.bias=-.0007;key.shadow.normalBias=radius*.009;key.shadow.camera.updateProjectionMatrix();
 model.group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const g=shadowCanvas.getContext('2d'),gradient=g.createRadialGradient(64,64,0,64,64,64);
 gradient.addColorStop(0,'rgba(0,3,8,0.95)');gradient.addColorStop(airborne?.32:.66,'rgba(0,3,8,0.72)');gradient.addColorStop(1,'rgba(0,3,8,0)');g.fillStyle=gradient;g.fillRect(0,0,128,128);
 const shadowTexture=new THREE.CanvasTexture(shadowCanvas),shadowGeometry=new THREE.PlaneGeometry(size.x*(airborne?.98:.88),size.z*(airborne?1.03:.90)),shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,opacity:.8});
 const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);shadow.rotation.x=-Math.PI/2;shadow.position.set(originalCenter.x,-.008,originalCenter.z);shadow.renderOrder=-1;shadow.visible=!detail;scene.add(shadow);

 const castGeometry=new THREE.PlaneGeometry(Math.max(size.x,size.z)*3.1,Math.max(size.x,size.z)*3.1),castMaterial=new THREE.ShadowMaterial({opacity:.56,depthWrite:false,transparent:true});
 const castPlane=new THREE.Mesh(castGeometry,castMaterial);castPlane.rotation.x=-Math.PI/2;castPlane.position.set(originalCenter.x,-.003,originalCenter.z);castPlane.receiveShadow=true;castPlane.visible=!detail;castPlane.renderOrder=-2;scene.add(castPlane);
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,Math.max(100,radius*20));
 const s={scene,model,carrier,airborne,lift,motion:fleetIdleMotion(kind,id),shadow,bounds:new THREE.Box3(),camera,canvas,ctx:canvas.getContext('2d'),kind,side,detail,size,center,radius,pitchAngle,span:size.y,ready:false,texturesReady:false,onReady,onError,paused,start:performance.now(),frames:0,reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches,pulse:0};slots.add(s);if(fusionPartner){s.texturesReady=true;canvas.parentElement.dataset.surfaceArt='fusion';}else applyFleetSurfaceArt(model,kind,id,rarity,b,side,kind==='mother'?(['C01','L01','L03'].includes(id)?.22:.57):id==='N00'?.10:.20).then(ok=>{s.texturesReady=true;canvas.parentElement.dataset.surfaceArt=String(ok);}).catch(()=>{s.texturesReady=true;});
 return {pulse(){s.pulse=performance.now();},dispose(){slots.delete(s);model.dispose();shadowGeometry.dispose();shadowMaterial.dispose();shadowTexture.dispose();castGeometry.dispose();castMaterial.dispose();key.shadow.map?.dispose();if(!slots.size&&singleton){singleton.destroy();singleton=null;disposeFleetSurfaceArt();}}};
 }catch(e){model?.dispose();canvas.parentElement.dataset.model3d='fallback';canvas.parentElement.dataset.modelError=String(e);onError?.(e);return {pulse(){},dispose(){}};}
}
export function fleet3DRendererStats(){return {contexts:singleton?1:0,slots:slots.size};}
