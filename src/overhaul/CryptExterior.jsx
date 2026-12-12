import React,{useEffect,useRef} from 'react';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const assetBase=(import.meta.env.BASE_URL.replace(/\/?$/,'/')+'assets').replace(/\/?assets\/?$/,'');
export default function BuildingExterior({restored,track,building="esterno"}){
 const surface=useRef(null),draw=useRef(null),state=useRef(restored);
 state.current=track||restored;
 const isHangar=building==="hangar";
 useEffect(()=>{
  const canvas=surface.current;
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});}catch{return;}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,2,.1,100);
  const sun=new T.DirectionalLight(0xffe3b4,3.4);sun.position.set(-7,10,7);
  scene.add(sun,new T.HemisphereLight(0xfff3d9,0x777269,1.65));
  const stone=new T.MeshStandardMaterial({color:building==="esterno"?0x847969:0xc8bba3,roughness:.9,flatShading:true});
  const metal=new T.MeshStandardMaterial({color:0x45515a,metalness:.34,roughness:.52});
  const surfaceMap=new T.TextureLoader().load(assetBase+'/world2475/assets/city-2475/materials/limestone.jpg',()=>draw.current?.());
  surfaceMap.colorSpace=T.SRGBColorSpace;
  surfaceMap.wrapS=surfaceMap.wrapT=T.RepeatWrapping;
  stone.map=surfaceMap;
  stone.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 side=abs(normal);
    vMapUv=(side.y>side.z && side.y>side.x?position.xz:side.x>side.z?position.zy:position.xy)*0.55;`);
  };
  const bronze=new T.MeshStandardMaterial({color:0xca995d,metalness:.32,roughness:.38});
  const shade=new T.MeshStandardMaterial({color:0x322820,roughness:.95});
  const construction=new T.MeshStandardMaterial({color:0xffac39,wireframe:true});
  const glazing=new T.MeshStandardMaterial({color:0x247a85,metalness:.35,roughness:.25});
  const ruby=new T.MeshStandardMaterial({color:0x9c1833,emissive:0xa02223,emissiveIntensity:.42,roughness:.32});
  const core=new T.MeshStandardMaterial({color:0x235563,emissive:0x276b77,emissiveIntensity:.55,metalness:.35,roughness:.32});
  let model=null,disposed=false;
  draw.current=()=>{
   if(!model)return;
   let count=0;const finished=new Set(),working=new Set();
   model.traverse(mesh=>{
    if(building==='arena'||building==='shop'){
     const tier=/^L([1-5])/.exec(mesh.name);
     if(tier){mesh.visible=Number(tier[1])<=state.current.level;if(mesh.visible)finished.add(Number(tier[1]));}
     return;
    }
    if(isHangar){
     const wing=/^Ala([12])/.exec(mesh.name);
     if(!wing)return;
     const n=Number(wing[1]),built=n<state.current.level,building=state.current.job?.target===n+1;
     mesh.visible=built||building;
     mesh.material=building?construction:mesh.userData.finishedMaterial;
     if(built)finished.add(n);if(building)working.add(n);
     return;
    }
    const match=/^Madre(\d+)/.exec(mesh.name);
    if(match){mesh.visible=Boolean(state.current[Number(match[1])-1]);if(mesh.visible)count++;}
   });
   renderer.render(scene,camera);
   if(building==="shop"||building==="arena")canvas.dataset.visibleTiers=String(finished.size);
   else if(isHangar){canvas.dataset.bays=String(finished.size);canvas.dataset.construction=String(working.size);}else canvas.dataset.visibleReliefs=String(count);
  };
  const resize=new ResizeObserver(()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();draw.current?.();
  });resize.observe(canvas);
  new GLTFLoader().load(assetBase+'/world2475/assets/cripta-approvata/'+building+'.glb',g=>{
   if(disposed){g.scene.traverse(o=>o.geometry?.dispose());return;}
   model=g.scene;model.traverse(o=>{if(!o.isMesh)return;o.material=/vetr|finestre|vela|tenda/.test(o.name)?glazing:/Madre|Cornicione|Stipite/.test(o.name)?bronze:/fondo|arretrat/i.test(o.name)?shade:/trave|carroponte|tribuna/.test(o.name)?metal:/banco|soglia|terreno/.test(o.name)?bronze:stone;o.userData.finishedMaterial=o.material;});
   const box=new T.Box3().setFromObject(model),c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
   camera.position.set(c.x+size.x*.25,c.y+(building==="arena"?size.x*.55:size.y*.8),c.z+size.x*.91);camera.lookAt(c);
   scene.add(model);draw.current();
   if(building==='esterno'){
    new GLTFLoader().load(assetBase+'/world2475/assets/cripta-approvata/fregi-madri.glb',reliefs=>{
     if(disposed){reliefs.scene.traverse(o=>o.geometry?.dispose());return;}
     reliefs.scene.traverse(o=>{if(o.isMesh)o.material=/ottica/.test(o.name)?ruby:/gemma|nucleo/.test(o.name)?core:/penna|remigante/.test(o.name)?metal:bronze;});
     model.add(reliefs.scene);draw.current();
    });
   }
  });
  return()=>{disposed=true;draw.current=null;resize.disconnect();model?.traverse(o=>o.geometry?.dispose());surfaceMap.dispose();stone.dispose();bronze.dispose();ruby.dispose();core.dispose();metal.dispose();shade.dispose();construction.dispose();glazing.dispose();renderer.dispose();};
 },[building,isHangar]);
 useEffect(()=>{draw.current?.();},[restored,track]);
 return <canvas ref={surface} aria-hidden="true" style={{width:'100%',height:'100%',display:'block'}}/>;
}
