import {createLinceWear} from './overhaul/linceWear.js';
import {createVespaWear} from './overhaul/vespaWear.js';
import {createCorvoWear} from './overhaul/corvoWear.js';
import corvoCalibrations from './overhaul/corvoEmissionCalibrations.json';
import falcoCalibrations from './overhaul/falcoEmissionCalibrations.json';
import nefelarcaCalibrations from './overhaul/nefelarcaEmissionCalibrations.json';
import {projectedEmissionPoint,emissionPointOccluded} from './overhaul/motherEmissionAnchors.js';
import emissionCalibrations from './overhaul/motherEmissionCalibrations.json';
import {selectMotherEmissionAnchors} from './overhaul/motherEmissionSelection.js';
import * as THREE from 'three';
import {loadArtModel} from './fleet3dArtModels.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {machineVisualMobility} from './machineGroundPresentation.js';
import {fleetIdleMotion,fleetIdleAltitude,fleetBattleCameraAngle,fleetBattlePitch} from './fleet3dMotion.js';
// One real GPU context for the entire fleet. Each view is composited to its
// own DOM canvas, preserving all official hitboxes, stacking and HUD layers.
let singleton=null;
// Explicitly enabled by the projection-only native QA fixture. Normal gameplay
// and animation review never call this setter; their frame quality/cadence stays identical.
let projectionQaMode=false;
export function setFleet3DProjectionQaMode(enabled=false){projectionQaMode=enabled===true;if(!projectionQaMode&&!slots.size&&singleton){singleton.destroy();singleton=null;}}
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
   if(projectionQaMode&&s.frames>=2)continue;
   const cssW=s.canvas.clientWidth,cssH=s.canvas.clientHeight,ratio=Math.min(s.detail?1.45:1.65,window.devicePixelRatio||1,512/cssW,512/cssH),w=Math.max(2,Math.floor(cssW*ratio)),h=Math.max(2,Math.floor(cssH*ratio));
   if(s.canvas.width!==w||s.canvas.height!==h){s.canvas.width=w;s.canvas.height=h;}
   const t=(now-s.start)/1000,ar=w/h,activity=s.pulse?Math.max(0,1-(now-s.pulse)/1000):0;
   const wear=Number(s.canvas.parentElement.dataset.hullWear)||0;
   const groundedWreck=wear===1;
   if(s.model.setTransformation)s.model.setTransformation(s.reduced?1:Math.min(1,t/1.75));
   s.model.update(s.reduced||groundedWreck?0:t*s.motion.rate,groundedWreck?0:activity);
   s.carrier.position.y=0;s.carrier.updateMatrixWorld(true);
   s.bounds.setFromObject(s.model.group);
   const altitude=s.airborne&&!groundedWreck?fleetIdleAltitude(s.motion,s.lift,t,s.reduced):0;
   s.carrier.position.y=-s.bounds.min.y+altitude;
   const flightOffset=s.lift>0?altitude/s.lift-1:0;
   s.castPlane.material.opacity=s.airborne&&!groundedWreck?.40-flightOffset*.22:.62;
   // The geometry projects on a single y=0 plane; keep its opacity tied to altitude.
   s.canvas.parentElement.dataset.groundContact=(!s.airborne||groundedWreck)?'planted':'hovering';
   const angle=fleetBattleCameraAngle(s.side,s.kind,s.id,s.detail)+(s.detail&&s.airborne&&!s.reduced&&!groundedWreck?Math.sin(t*.48)*.72:0);
   const c=s.center,r=s.radius,dist=Math.max(5,r*4.7),pitch=Math.tan(s.pitchAngle)*dist;
   s.camera.position.set(c.x+Math.sin(angle)*dist,c.y+pitch,c.z+Math.cos(angle)*dist);s.camera.lookAt(c);
   const baseSpan=Math.max(s.size.y,s.size.x/ar,s.size.z*Math.sin(s.pitchAngle))*(s.kind==='mother'?1.34:1.18)+(s.detail?0:s.lift*.40);
   let span=s.kind==='mother'&&['E01','E02'].includes(s.id)?Math.max(s.size.x/ar*1.55,s.size.y*1.15,s.size.z*Math.sin(s.pitchAngle)*1.15)+s.lift*.32:baseSpan+s.lift*(s.detail?.55:0);
   s.camera.top=span/2;s.camera.bottom=-span/2;s.camera.left=-span*ar/2;s.camera.right=span*ar/2;s.camera.updateProjectionMatrix();s.camera.updateMatrixWorld(true);
   // Orthographic y is screen-relative. Use projection of the true floor
   // footprint front edge rather than a fixed mesh centre, including depth.
   const b=s.bounds,edge=s.floorEdge;let floor=Infinity;for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z]){edge.set(x,0,z).project(s.camera);floor=Math.min(floor,edge.y)}
   // Reserve enough height for wings/horns and the calibrated ground line.
   let roof=-Infinity;for(const x of [b.min.x,b.max.x])for(const z of [b.min.z,b.max.z]){edge.set(x,b.max.y-b.min.y+altitude,z).project(s.camera);roof=Math.max(roof,edge.y)}
   // Preserve the approved battle framing. Only the workshop needs to line
   // up the photographed pedestal, at its known 91% slot baseline.
   if(s.detail){const target=-.82,room=1-.065-target,range=roof-floor;
    if(range>room){span*=range/room;floor*=room/range;}
    const shift=(floor-target)*span/2;s.camera.top=span/2+shift;s.camera.bottom=-span/2+shift;s.camera.left=-span*ar/2;s.camera.right=span*ar/2;s.camera.updateProjectionMatrix();floor=target;}
   s.canvas.parentElement.dataset.floorAnchor=(.5-floor*.5).toFixed(3);
   // Project the annotated surface points using the exact current battle camera.
   s.scene.updateMatrixWorld(true);s.camera.updateMatrixWorld(true);
   s.wear?.update(wear);
   const points=wear===1?[]:s.emissionAnchors?.map(a=>projectedEmissionPoint(s.model.group,s.camera,a)).filter(Boolean)||[];
   if(points.length){
    s.canvas.parentElement.dataset.emissionPoints=JSON.stringify(points);
    if(!s.emissionOccluded||s.frames%24===0)s.emissionOccluded=s.emissionAnchors.map(a=>emissionPointOccluded(s.model.group,s.camera,a));
    s.canvas.parentElement.dataset.emissionOccluded=JSON.stringify(s.emissionOccluded);
   }else{delete s.canvas.parentElement.dataset.emissionPoints;delete s.canvas.parentElement.dataset.emissionOccluded;}
   renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.clear(true,true,true);renderer.render(s.scene,s.camera);
   s.ctx.clearRect(0,0,w,h);s.ctx.drawImage(renderer.domElement,0,H-h,w,h,0,0,w,h);
   s.wear?.smoke(s.ctx,t,h*(s.kind==='mother'&&['C02','C03','R01','E01','E02'].includes(s.id)?s.size.x:s.size.y)/span,s.reduced,s.camera);
   if(!s.ready){s.ready=true;s.canvas.parentElement.dataset.model3d='ready';let count=0,instances=0;s.scene.traverse(x=>{if(x.isMesh)count++;if(x.isInstancedMesh)instances+=x.count;});s.canvas.parentElement.dataset.meshCount=count;s.canvas.parentElement.dataset.instanceCount=instances;s.canvas.parentElement.dataset.drawCalls=renderer.info.render.calls;s.canvas.parentElement.dataset.triangles=renderer.info.render.triangles;s.onReady?.();}
   s.frames++;if(projectionQaMode)s.canvas.parentElement.dataset.projectionQaFrames=String(s.frames);if(s.frames%8===0)s.canvas.parentElement.dataset.frames=s.frames;
   if(s.frames%8===0){s.canvas.parentElement.dataset.cameraAngle=angle.toFixed(5);s.canvas.parentElement.dataset.idleAltitude=altitude.toFixed(4);let weights=null;s.model.group.traverse(o=>{if(!weights&&o.morphTargetInfluences?.length)weights=o.morphTargetInfluences;});if(weights)s.canvas.parentElement.dataset.authoredMotionWeights=weights.map(x=>x.toFixed(4)).join(',');}
  }
 };raf=requestAnimationFrame(tick);
 return {renderer,env,destroy(){cancelAnimationFrame(raf);env.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
function registerResolvedFleet3DSlot(canvas,{kind,id,rarity,side,fusionPartner=null,detail=false,onReady,onError,paused},authored=null){
 let model;try{model=authored;if(!model)throw Error('Approved original GLB not available');if(!singleton)singleton=createRenderer();const scene=new THREE.Scene();scene.environment=singleton.env.texture;scene.environmentIntensity=.50;
 scene.add(new THREE.HemisphereLight(0xc5deff,0x28323e,.82));const key=new THREE.DirectionalLight(side==='enemy'?0xffd8b7:0xd0eaff,1.65);scene.add(key);scene.add(key.target);
 const rim=new THREE.DirectionalLight(side==='enemy'?0x82b6ff:0xf6c58e,.95);rim.position.set(4,3,-6);scene.add(rim);const fill=new THREE.DirectionalLight(0x7896bf,.32);fill.position.set(-2,1,3);scene.add(fill);const carrier=new THREE.Group();carrier.add(model.group);scene.add(carrier);
 model.update(0,0);model.group.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(model.group),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());
 if(!Number.isFinite(size.x)||size.length()<=0)throw Error('Empty geometry');const radius=size.length()/2,airborne=machineVisualMobility(kind,id,{resolved:true})==='airborne',lift=airborne?Math.max(size.y*.20,Math.max(size.x,size.z)*.13):0;
 const pitchAngle=fleetBattlePitch(kind,id,airborne,detail);
 const originalCenter=center.clone();center.y-=b.min.y;center.y+=lift*.43;
 // Coordinated single arena light in screen space, with true projected geometry shadows.
 const mirror=side==='player'?-1:1;
 key.position.set(center.x-mirror*radius*1.65,center.y+radius*3.8,center.z+mirror*radius*1.8);key.target.position.set(center.x,0,center.z);
 key.castShadow=true;key.shadow.mapSize.set(512,512);key.shadow.camera.left=-radius*1.75;key.shadow.camera.right=radius*1.75;key.shadow.camera.top=radius*1.75;key.shadow.camera.bottom=-radius*1.75;key.shadow.camera.near=.01;key.shadow.camera.far=radius*12;key.shadow.bias=-.0007;key.shadow.normalBias=radius*.009;key.shadow.camera.updateProjectionMatrix();
 model.group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const castGeometry=new THREE.PlaneGeometry(Math.max(size.x,size.z)*3.1,Math.max(size.x,size.z)*3.1),castMaterial=new THREE.ShadowMaterial({opacity:.56,depthWrite:false,transparent:true});
 const castPlane=new THREE.Mesh(castGeometry,castMaterial);castPlane.rotation.x=-Math.PI/2;castPlane.position.set(originalCenter.x,-.003,originalCenter.z);castPlane.receiveShadow=true;castPlane.renderOrder=-2;scene.add(castPlane);
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,Math.max(100,radius*20));
 const wear=canvas.parentElement.hasAttribute('data-hull-wear')?(kind==='mother'&&['N00','C03','R01','E01','E02','L-GRAVITY'].includes(id)?createCorvoWear(model.group,{fadeEmission:['E02','N00','L-GRAVITY'].includes(id)}):kind==='mother'&&id==='C02'?createVespaWear(model.group):createLinceWear(model.group,side)):null;
 const s={scene,model,carrier,wear,emissionAnchors:selectMotherEmissionAnchors({kind,id,rarity,authored:model.__art,artAssetPath:model.artAssetPath},emissionCalibrations,null,corvoCalibrations,falcoCalibrations,nefelarcaCalibrations),airborne,lift,motion:fleetIdleMotion(kind,id),castPlane,floorEdge:new THREE.Vector3(),bounds:new THREE.Box3(),camera,canvas,ctx:canvas.getContext('2d'),kind,id,fusionPartner,side,detail,size,center,radius,pitchAngle,span:size.y,ready:false,texturesReady:false,onReady,onError,paused,start:performance.now(),frames:0,reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches,pulse:0};slots.add(s);s.texturesReady=true;canvas.parentElement.dataset.surfaceArt='authored-model';if(model.artAssetPath)canvas.parentElement.dataset.artAssetPath=model.artAssetPath;if(model.motionName)canvas.parentElement.dataset.authoredAnimation=model.motionName;
 return {pulse(){s.pulse=performance.now();},dispose(){slots.delete(s);wear?.dispose();model.dispose();castGeometry.dispose();castMaterial.dispose();key.shadow.map?.dispose();if(!slots.size&&singleton&&!projectionQaMode){singleton.destroy();singleton=null;}}};
 }catch(e){model?.dispose();canvas.parentElement.dataset.model3d='fallback';canvas.parentElement.dataset.modelError=String(e);onError?.(e);return {pulse(){},dispose(){}};}
}
export function fleet3DRendererStats(){return {contexts:singleton?1:0,slots:slots.size};}

export function registerFleet3DSlot(canvas,options){
 let disposed=false,inner=null,pendingPulse=false;
 const resolve=model=>{if(disposed){model?.dispose();return}inner=registerResolvedFleet3DSlot(canvas,options,model);if(pendingPulse)inner.pulse()};
 loadArtModel(THREE,options.kind,options.id,options.rarity,options.fusionPartner).then(resolve).catch(e=>{if(disposed)return;canvas.parentElement.dataset.artModelError=String(e);resolve(null)});
 return {pulse(){if(inner)inner.pulse();else pendingPulse=true},dispose(){disposed=true;inner?.dispose()}};
}
