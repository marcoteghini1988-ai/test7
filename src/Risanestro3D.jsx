import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createRisanestroModel} from './risanestro3dModelOptimized.js';
import './Risanestro3D.css';

// Preview-only, geometry rendered live in the existing battle slot. No rules,
// stats or card art are changed. The approved image remains a fallback.
export default function Risanestro3D({side,art,name,healingPulse=null,detail=false}){
 const host=useRef(null),pulse=useRef(0),[ready,setReady]=useState(false);
 useEffect(()=>{if(healingPulse?.hp>0)pulse.current=performance.now();},[healingPulse?.tick]);
 useEffect(()=>{
  const el=host.current;if(!el)return;let renderer,scene,model,envMap,room,pmrem,frame,resize,disposed=false;
  try{
   renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
   renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(2.0,window.devicePixelRatio||1));
   renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.00;
   scene=new THREE.Scene();room=new RoomEnvironment();pmrem=new THREE.PMREMGenerator(renderer);envMap=pmrem.fromScene(room,.05);scene.environment=envMap.texture;scene.environmentIntensity=.85;
   scene.add(new THREE.HemisphereLight(0xc5deff,0x0c2035,1.25));
   const key=new THREE.DirectionalLight(0xe5f3ff,2.5);key.position.set(-3,4,5);scene.add(key);
   const rim=new THREE.DirectionalLight(side==='enemy'?0xff9955:0x59d7ff,2.5);rim.position.set(3,1,-4);scene.add(rim);
   const fill=new THREE.DirectionalLight(0x35a2ed,.9);fill.position.set(-2,-2,3);scene.add(fill);
   model=createRisanestroModel(THREE);scene.add(model.group);
   // Ground contact light and shadow are generated in the same 3D scene.
   const texCanvas=document.createElement('canvas');texCanvas.width=128;texCanvas.height=128;const x=texCanvas.getContext('2d');
   const grad=x.createRadialGradient(64,64,4,64,64,64);grad.addColorStop(0,'rgba(0,0,0,.75)');grad.addColorStop(.4,'rgba(0,0,0,.48)');grad.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=grad;x.fillRect(0,0,128,128);
   const shadowMap=new THREE.CanvasTexture(texCanvas),shadowGeometry=new THREE.PlaneGeometry(3.5,2.25),shadowMat=new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:detail?.30:.53});
   const floor=new THREE.Mesh(shadowGeometry,shadowMat);floor.rotation.x=-Math.PI/2;floor.position.y=-1.60;scene.add(floor);
   const camera=new THREE.OrthographicCamera(-1.7,1.7,1.7,-1.7,.1,45);
   const setSize=()=>{const w=el.clientWidth||110,h=el.clientHeight||110;renderer.setSize(w,h,false);const ar=w/h,span=detail?3.25:3.35;camera.top=span/2;camera.bottom=-span/2;camera.left=-span*ar/2;camera.right=span*ar/2;camera.updateProjectionMatrix();};
   renderer.domElement.className='risanestro-webgl-canvas';renderer.domElement.setAttribute('aria-hidden','true');el.append(renderer.domElement);setSize();resize=new ResizeObserver(setSize);resize.observe(el);
   renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!disposed)setReady(false);});
   const start=performance.now(),reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let last=0,renderCount=0;
   const update=(now)=>{
    if(disposed)return;frame=requestAnimationFrame(update);if(now-last<32)return;last=now;
    const t=(now-start)/1000,heal=pulse.current?Math.max(0,1-(now-pulse.current)/850):0;
    const angle=(side==='player'?Math.PI:0)+(detail?Math.sin(t*.57)*.58:Math.sin(t*.76)*.22+.06);
    camera.position.set(Math.sin(angle)*5.2,detail?.50:.42,Math.cos(angle)*5.2);camera.lookAt(0,-.16,0);
    model.update(reduced?0:t,heal);renderer.render(scene,camera);renderCount++;
    if(renderCount===1){el.dataset.model3d='ready';let meshes=0,instances=0;scene.traverse(v=>{if(v.isMesh)meshes++;if(v.isInstancedMesh)instances+=v.count;});el.dataset.meshCount=String(meshes);el.dataset.instanceCount=String(instances);el.dataset.drawCalls=String(renderer.info.render.calls);el.dataset.triangles=String(renderer.info.render.triangles);setReady(true);}
    if(renderCount%8===0)el.dataset.frames=String(renderCount);
   };frame=requestAnimationFrame(update);
   return ()=>{disposed=true;cancelAnimationFrame(frame);resize.disconnect();model.dispose();shadowGeometry.dispose();shadowMat.dispose();shadowMap.dispose();envMap.dispose();pmrem.dispose();room.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();};
  }catch(e){el.dataset.model3d='fallback';el.dataset.modelError=String(e);setReady(false);renderer?.dispose();return ()=>{disposed=true;cancelAnimationFrame(frame);resize?.disconnect();model?.dispose();};}
 },[side,detail]);
 return <span className={'risanestro-three-hull'+(detail?' risanestro-three-hull--detail':'')} role="img" aria-label={name+' · modello tridimensionale'}>
  {!ready&&<img className="risanestro-three-fallback" src={art} alt={name}/>}
  <span ref={host} className="risanestro-three-host" data-model3d="loading"/>
 </span>;
}
