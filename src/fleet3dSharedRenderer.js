import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createFleet3DModel} from './fleet3dRegistry.js';
import {applyFleetSurfaceArt,disposeFleetSurfaceArt} from './fleet3dSurfaceMaterial.js';
// One real GPU context for the entire fleet. Each view is composited to its
// own DOM canvas, preserving all official hitboxes, stacking and HUD layers.
let singleton=null;
const slots=new Set();const W=512,H=512;
function createRenderer(){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true,powerPreference:'high-performance'});
 renderer.setSize(W,H,false);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.00;
 const room=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),env=pmrem.fromScene(room,.05);room.dispose();pmrem.dispose();
 renderer.autoClear=false;renderer.setScissorTest(true);
 let raf=0,last=0,frame=0;
 const tick=now=>{raf=requestAnimationFrame(tick);if(now-last<32)return;last=now;frame++;
  for(const s of slots){if(!s.texturesReady||!s.canvas.isConnected||!s.canvas.clientWidth||!s.canvas.clientHeight)continue;
   if(s.paused?.())continue;
   const cssW=s.canvas.clientWidth,cssH=s.canvas.clientHeight,ratio=Math.min(s.detail?1.45:1.65,window.devicePixelRatio||1,512/cssW,512/cssH),w=Math.max(2,Math.floor(cssW*ratio)),h=Math.max(2,Math.floor(cssH*ratio));
   if(s.canvas.width!==w||s.canvas.height!==h){s.canvas.width=w;s.canvas.height=h;}
   const t=(now-s.start)/1000,ar=w/h,activity=s.pulse?Math.max(0,1-(now-s.pulse)/1000):0;
   s.model.update(s.reduced?0:t,activity);const angle=(s.side==='player'?Math.PI:0)+(s.detail?Math.sin(t*.48)*.72:Math.sin(t*.64)*.16+.035);
   const c=s.center,r=s.radius,dist=Math.max(5,r*4.7),pitch=Math.tan(s.pitchAngle)*dist;
   s.camera.position.set(c.x+Math.sin(angle)*dist,c.y+pitch,c.z+Math.cos(angle)*dist);s.camera.lookAt(c);
   const span=Math.max(s.size.y,s.size.x/ar,s.size.z*Math.sin(s.pitchAngle))*(s.kind==='mother'?1.34:1.18);s.camera.top=span/2;s.camera.bottom=-span/2;s.camera.left=-span*ar/2;s.camera.right=span*ar/2;s.camera.updateProjectionMatrix();
   renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);renderer.clear(true,true,true);renderer.render(s.scene,s.camera);
   s.ctx.clearRect(0,0,w,h);s.ctx.drawImage(renderer.domElement,0,H-h,w,h,0,0,w,h);
   if(!s.ready){s.ready=true;s.canvas.parentElement.dataset.model3d='ready';let count=0,instances=0;s.scene.traverse(x=>{if(x.isMesh)count++;if(x.isInstancedMesh)instances+=x.count;});s.canvas.parentElement.dataset.meshCount=count;s.canvas.parentElement.dataset.instanceCount=instances;s.canvas.parentElement.dataset.drawCalls=renderer.info.render.calls;s.canvas.parentElement.dataset.triangles=renderer.info.render.triangles;s.onReady?.();}
   s.frames++;if(s.frames%8===0)s.canvas.parentElement.dataset.frames=s.frames;
  }
 };raf=requestAnimationFrame(tick);
 return {renderer,env,destroy(){cancelAnimationFrame(raf);env.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
export function registerFleet3DSlot(canvas,{kind,id,rarity,side,detail=false,onReady,onError,paused}){
 let model;try{model=createFleet3DModel(THREE,kind,id,rarity);if(!model)throw Error('Model not available');if(!singleton)singleton=createRenderer();const scene=new THREE.Scene();scene.environment=singleton.env.texture;scene.environmentIntensity=.63;
 scene.add(new THREE.HemisphereLight(0xc5deff,0x112637,.92));const key=new THREE.DirectionalLight(0xe7f3ff,1.85);key.position.set(-4,5,7);scene.add(key);const rim=new THREE.DirectionalLight(side==='enemy'?0xffb076:0x51d1ff,1.65);rim.position.set(4,2,-6);scene.add(rim);const fill=new THREE.DirectionalLight(0x4aa9e5,.45);fill.position.set(-2,-2,3);scene.add(fill);scene.add(model.group);
 model.update(0,0);model.group.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(model.group),size=b.getSize(new THREE.Vector3()),center=b.getCenter(new THREE.Vector3());
 if(!Number.isFinite(size.x)||size.length()<=0)throw Error('Empty geometry');const radius=size.length()/2,pitchAngle=kind==='mother'?(['C01','L01','L03'].includes(id)?.22:.57):id==='N00'?.10:.20;
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,Math.max(100,radius*20));
 const s={scene,model,camera,canvas,ctx:canvas.getContext('2d'),kind,side,detail,size,center,radius,pitchAngle,span:size.y,ready:false,texturesReady:false,onReady,onError,paused,start:performance.now(),frames:0,reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches,pulse:0};slots.add(s);applyFleetSurfaceArt(model,kind,id,rarity,b,side,pitchAngle).then(ok=>{s.texturesReady=true;canvas.parentElement.dataset.surfaceArt=String(ok);}).catch(()=>{s.texturesReady=true;});
 return {pulse(){s.pulse=performance.now();},dispose(){slots.delete(s);model.dispose();if(!slots.size&&singleton){singleton.destroy();singleton=null;disposeFleetSurfaceArt();}}};
 }catch(e){model?.dispose();canvas.parentElement.dataset.model3d='fallback';canvas.parentElement.dataset.modelError=String(e);onError?.(e);return {pulse(){},dispose(){}};}
}
export function fleet3DRendererStats(){return {contexts:singleton?1:0,slots:slots.size};}
