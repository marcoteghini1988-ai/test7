import React,{useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {cryptInscriptions} from './cryptInscriptions.js';
import {prepareMachineSurface,officialMachineModelPath} from './officialMachineModels.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';

const assetRoot=import.meta.env.BASE_URL.replace(/\/?$/,'/')+'assets';
const root=assetRoot.replace(/\/?assets\/?$/,'')+'/world2475/assets/';
const angularStep=Math.PI/5;
const radius=18;
function dispose(model){
 const resources=new Set();
 model.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of [].concat(o.material||[])){resources.add(m);for(const v of Object.values(m))if(v?.isTexture)resources.add(v);}});
 resources.forEach(r=>r.dispose());
}
export default function CryptStationViewport({index,portalVisible,stations,collection,zoom,onWall,onMother,onSettled,onRotate}){
 const surface=useRef(null),latest=useRef(null),engine=useRef(null),gesture=useRef(null);
 const [loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false);
 const station=stations[index],id=station.guardian.motherId;
 const rarity=station.motherRarity||collection.cards?.find(c=>c.shipId===id)?.rarita||nativeMotherRarity(id);
 const motherPath=station.motherPlaced?officialMachineModelPath('mother',id,rarity,assetRoot):null;
 latest.current={stations,index,portalVisible,zoom,onWall,onMother,onSettled,onRotate};
 useEffect(()=>{
  const canvas=surface.current;
  let renderer;
  try{renderer=new T.WebGLRenderer({canvas,antialias:true});}catch{setFailed(true);return;}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.05,110);
  scene.background=new T.Color(0x15171c);
  scene.add(new T.HemisphereLight(0xffe5c7,0x8994a2,2.3));
  const key=new T.DirectionalLight(0xffdaa8,3);key.position.set(-5,10,-8);scene.add(key);
  const lamp=new T.PointLight(0xffce8a,170,32,2);scene.add(lamp);
  const fill=new T.DirectionalLight(0x9dd8eb,1.4);fill.position.set(5,5,-12);scene.add(fill);
  const gallery=new T.Group();gallery.position.z=-radius;scene.add(gallery);
  let disposed=false,raf=0,last=0,angle=0,focus=0,destination=0,travelling=false,dirty=true;
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let displayedMother=null,motherTicket=0;
  const carvings=[],panels=[];
  const stone=new T.MeshStandardMaterial({color:0x887869,roughness:.9,side:T.DoubleSide});
  const stoneMap=new T.TextureLoader().load(root+'city-2475/materials/limestone.jpg',()=>{if(!disposed)dirty=true;});
  stoneMap.colorSpace=T.SRGBColorSpace;stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stone.map=stoneMap;
  stone.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 surfacePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfacePoint=position;');
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 side=abs(normal);vMapUv=(side.y>side.z&&side.y>side.x?position.xz:side.x>side.z?position.zy:position.xy)*.55;`);
   shader.fragmentShader='varying vec3 surfacePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=surfacePoint;
    float course=floor(p.y/.72);
    float u=length(p.xz)>10.0?atan(p.z,p.x)*length(p.xz):p.x;
    vec2 tile=vec2(u/1.75+mod(course,2.0)*.5,p.y/.72);
    vec2 edge=min(fract(tile),1.0-fract(tile));
    if(abs(dFdx(p.y))+abs(dFdy(p.y))<.0001){tile=p.xz/2.2;edge=min(fract(tile),1.0-fract(tile));}
    float seam=smoothstep(.012,.045,min(edge.x,edge.y));
    float vein=sin(p.x*4.3+p.y*2.1+sin(p.z*3.2))*sin(p.y*5.1+p.z);
    diffuseColor.rgb*=mix(.53,1.0,seam)*(.95+.06*vein);
   `);
  };
  const bronze=new T.MeshStandardMaterial({color:0xa57640,metalness:.38,roughness:.48,side:T.DoubleSide});
  const amber=new T.MeshStandardMaterial({color:0xffb749,emissive:0xffad3b,emissiveIntensity:1.2});
  loader.load(root+'cripta-approvata/dieci.glb',g=>{
   if(disposed){dispose(g.scene);return;}
   for(let i=0;i<stations.length;i++){
    const bay=new T.Group();bay.rotation.y=i*angularStep;scene.add(bay);
    const parts=[];
    g.scene.traverse(source=>{
     if(!source.isMesh)return;
     const isRelief=source.name.startsWith('Incisione');
     if(isRelief && !source.name.endsWith(cryptInscriptions[stations[i].element][0]))return;
     const mesh=source.clone();const podium=source.name.includes('Podio');
     mesh.material=source.name.startsWith('Ambra')?amber:isRelief||podium||/bronzo|Chiave/.test(source.name)?bronze:stone;
     mesh.position.set(0,podium?.16:.95,podium?-21:-25.6);
     mesh.userData.wall=!podium;mesh.userData.station=i;bay.add(mesh);parts.push(mesh);
     if(!podium)carvings.push(mesh);
    });panels.push(parts);
   }
   dirty=true;
  },undefined,()=>{if(!disposed)setFailed(true);});
  loader.load(root+'cripta-approvata/ambulacro.glb',g=>{
   if(disposed){dispose(g.scene);return;}
   g.scene.traverse(o=>{if(o.isMesh)o.userData.wall=/Incisione|nicchia/.test(o.name);});

   g.scene.traverse(o=>{if(o.isMesh)o.material=stone;});
   g.scene.rotation.y=Math.PI/10;
   scene.add(g.scene);dirty=true;setLoaded(true);
  },undefined,()=>{if(!disposed)setFailed(true);});
  function machine(url,selected){
   const a=selected*angularStep;gallery.position.set(-21*Math.sin(a),.16,-21*Math.cos(a));gallery.rotation.y=a;
   const ticket=++motherTicket;
   if(displayedMother){gallery.remove(displayedMother);dispose(displayedMother);displayedMother=null;dirty=true;}
   canvas.dataset.motherReady='false';if(!url)return;
   loader.load(url,g=>{
    const model=g.scene;
    if(disposed||ticket!==motherTicket){dispose(model);return;}
    prepareMachineSurface(model,url);
    model.updateMatrixWorld(true);model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
    const box=new T.Box3().setFromObject(model,true),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
    const scale=4.1/((url.includes('/nefelarca-to3d/')||url.includes('/vortiluce-to3d/'))?size.x:Math.max(size.x,size.y,size.z));model.scale.multiplyScalar(scale);
    model.position.set(-center.x*scale,1.14-box.min.y*scale,-center.z*scale);
    model.traverse(o=>{if(o.isMesh)o.userData.mother=true;});gallery.add(model);displayedMother=model;
    dirty=true;canvas.dataset.motherReady='true';
   },undefined,()=>{if(!disposed&&ticket===motherTicket)setFailed(true);});
  }
  // Luce volumetrica del varco, orientata sulla parete raggiunta al termine della rotazione.
  const lightGate=new T.Group();
  const rings=[];
  for(const [tube,color,opacity] of [[.075,0xfff4bc,1],[.18,0xffbf66,.34],[.34,0xff9933,.12]]){
   const halo=new T.Mesh(new T.TorusGeometry(1,tube,12,96),new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));
   halo.scale.set(1.6,2.5,1);lightGate.add(halo);rings.push(halo);
  }
  scene.add(lightGate);lightGate.visible=false;
  const ray=new T.Raycaster();
  engine.current={machine,look(offset){angle=destination+offset;dirty=true;},tap(x,y){
   ray.setFromCamera(new T.Vector2(x,y),camera);
   const hit=ray.intersectObjects([...gallery.children,...carvings.filter(o=>o.visible&&o.userData.station===latest.current.index)],true)[0];if(hit?.object.userData.mother)latest.current.onMother();
   else if(hit?.object.userData.wall)latest.current.onWall();
  }};
  const observer=new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;});observer.observe(canvas);
  function draw(time){
   const dt=Math.min((time-last)/1000,.1);last=time;const state=latest.current;
   const next=state.index*angularStep;if(next!==destination){destination=next;travelling=true;}
   const delta=Math.atan2(Math.sin(destination-angle),Math.cos(destination-angle));
   const desiredFocus=state.zoom?1:0;
   if(!gesture.current&&Math.abs(delta)>.001){angle+=delta*(1-Math.exp(-dt*8));dirty=true;}
   if(Math.abs(focus-desiredFocus)>.001){focus+=(desiredFocus-focus)*(1-Math.exp(-dt*12));dirty=true;}
   if(travelling&&!gesture.current&&Math.abs(delta)<=.001){angle=destination;travelling=false;dirty=true;canvas.dataset.settled=String(state.index);state.onSettled(state.index);}
   if(state.portalVisible!==lightGate.visible){
    lightGate.visible=Boolean(state.portalVisible);
    lightGate.rotation.y=destination;
    lightGate.position.set(-Math.sin(destination)*(radius-2),3.3,-Math.cos(destination)*(radius-2));
    canvas.dataset.portalVisible=String(lightGate.visible);dirty=true;
   }
   if(lightGate.visible){
    rings[1].material.opacity=.35+.09*Math.sin(time*.0018);dirty=true;
   }
   for(let i=0;i<panels.length;i++){
    const restored=state.stations[i].restored;
    for(const mesh of panels[i]){
     const visible=mesh.name.includes('spezzata')?!restored:mesh.name.includes('integra')||mesh.name.includes('Podio')?restored:true;
     if(mesh.visible!==visible){mesh.visible=visible;dirty=true;}
    }
   }
   if(dirty){
    const sin=Math.sin(angle),cos=Math.cos(angle),distance=radius-13+focus*11;
    lamp.position.set(-sin*(distance+3)+cos*3.6,6.1,-cos*(distance+3)-sin*3.6);
    camera.position.set(-sin*distance,3.1+focus*.8,-cos*distance);
    camera.lookAt(-sin*(radius+9),3.15+focus*1.7,-cos*(radius+9));
    renderer.render(scene,camera);dirty=false;
   }
   raf=requestAnimationFrame(draw);
  }
  raf=requestAnimationFrame(draw);
  return()=>{disposed=true;engine.current=null;cancelAnimationFrame(raf);observer.disconnect();dispose(scene);renderer.dispose();};
 },[]);
 useEffect(()=>{engine.current?.machine(motherPath,index);},[motherPath,index]);
 return <><canvas ref={surface} data-ready={loaded} aria-label={'Vista della postazione '+(index+1)} style={{display:'block',width:'100%',height:'clamp(280px,48dvh,540px)',touchAction:'none'}}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);gesture.current={x:e.clientX,y:e.clientY};}}
 onPointerMove={e=>{if(gesture.current&&!zoom){const delta=(gesture.current.x-e.clientX)/e.currentTarget.clientWidth;engine.current?.look(Math.max(-1,Math.min(1,delta))*angularStep);}}}
 onPointerCancel={()=>{gesture.current=null;}}
 onPointerUp={e=>{const start=gesture.current;gesture.current=null;if(!start)return;const dx=e.clientX-start.x;
 if(!zoom&&Math.abs(dx)>24){onRotate(dx<0?1:-1);return;}
 if(Math.hypot(dx,e.clientY-start.y)<10){const r=e.currentTarget.getBoundingClientRect();engine.current?.tap(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);}
 }}/>
 {failed&&<p role="alert">La vista 3D non è disponibile.</p>}
 </>;
}
