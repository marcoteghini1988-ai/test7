import React,{useEffect,useRef} from 'react';
import * as T from 'three';
import {loadArtModel} from '../fleet3dArtModels.js';
import {fleet3DMobility} from '../fleet3dMobility.js';
// Original illustrated maintenance scene; decorative visual poses only.
// The timer and inventory are owned by the existing progression layer.
export default function ProgressionWorkshopScene({modelId,rarity='Comune',onReady}){
 const host=useRef(null),callback=useRef(onReady);callback.current=onReady;
 useEffect(()=>{
  const el=host.current;if(!el)return;callback.current?.(false);
  let renderer,observer,raf=0,disposed=false,art=null,visible=true;const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,30),textures=[],materials=[],geometries=[];
  try{
   renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(1.4,window.devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;el.appendChild(renderer.domElement);
   camera.position.set(.55,2.45,5.5);camera.lookAt(0,.80,0);scene.add(new T.HemisphereLight('#dceeff','#75543e',2.2));const sun=new T.DirectionalLight('#ffe0bb',3);sun.position.set(-3,5,3);scene.add(sun);
   const stage=new T.Mesh(new T.CircleGeometry(1.35,40),new T.MeshBasicMaterial({color:'#281a0c',transparent:true,opacity:.18,depthWrite:false}));stage.rotation.x=-Math.PI/2;stage.position.y=-.025;scene.add(stage);geometries.push(stage.geometry);materials.push(stage.material);
   const workers=[];let workersReady=0;
   const names=['artisan-lantern-kneeling.webp','artisan-clipboard-standing.webp'];
   names.forEach((name,i)=>new T.TextureLoader().load('/assets/authored-workshop-art/technicians/'+name,t=>{
    if(disposed){t.dispose();return;}textures.push(t);t.colorSpace=T.SRGBColorSpace;const g=new T.PlaneGeometry(1,1),m=new T.MeshBasicMaterial({map:t,alphaTest:.06,transparent:true,side:T.DoubleSide,depthWrite:false});geometries.push(g);materials.push(m);
    const o=new T.Mesh(g,m),h=i?1.36:1.10;o.scale.set(h*t.image.width/t.image.height,h,1);o.position.set(i?1.58:-1.55,h*.50,.72);o.quaternion.copy(camera.quaternion);scene.add(o);workers.push({o,y:o.position.y,i});workersReady++;ready();
   },undefined,()=>{}));
   let modelReady=false;function ready(){if(modelReady&&workersReady===2)callback.current?.(true);}
   loadArtModel(T,'mother',modelId,rarity).then(model=>{
    if(disposed){model?.dispose();return;}if(!model)return;art=model;const box=new T.Box3().setFromObject(art.group),s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),scale=2.8/Math.max(.01,s.x,s.y,s.z);art.group.scale.multiplyScalar(scale);const lift=fleet3DMobility('mother',modelId)==='airborne'?.24:0;art.group.position.set(-c.x*scale,-box.min.y*scale+lift,-c.z*scale);scene.add(art.group);modelReady=true;ready();
   }).catch(()=>{});
   let last=0;const frame=t=>{if(disposed)return;raf=requestAnimationFrame(frame);if(!visible||document.hidden||t-last<34)return;last=t;const u=t/1000;art?.update(u);for(const w of workers){w.o.position.y=w.y+.018*Math.sin(u*2+w.i);w.o.rotation.z=.014*Math.sin(u*1.5+w.i)}renderer.render(scene,camera)};
   const resize=()=>{const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();renderer.render(scene,camera)};
   observer=new ResizeObserver(resize);observer.observe(el);resize();raf=requestAnimationFrame(frame);
   return()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();art?.dispose();textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());renderer.dispose();renderer.domElement.remove()};
  }catch{renderer?.dispose();callback.current?.(false);}
 },[modelId,rarity]);
 return <div ref={host} className="prw-scene3d prw-authored-scene" data-model-id={modelId} aria-hidden="true"/>;
}
