import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cryptInscriptions} from './cryptInscriptions.js';
import {officialMachineModelPath} from './officialMachineModels.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';

const base=import.meta.env.BASE_URL;
const root=base+'world2475/assets/';
const step=Math.PI/5;
const tau=Math.PI*2;
function dispose(group){
 const used=new Set();
 group.traverse(o=>{if(o.geometry)used.add(o.geometry);for(const m of [].concat(o.material||[])){used.add(m);if(m.map)used.add(m.map)}});
 used.forEach(o=>o.dispose());
}
// Radial joints and changing patina are continuous across the ten bays.
function marble(ring){
 const c=document.createElement('canvas');c.width=c.height=1536;
 const ctx=c.getContext('2d');ctx.translate(768,768);
 const fill=ctx.createRadialGradient(0,0,0,0,0,768);
 ['#25272a','#706659','#4d4946','#776e66','#312e2f'].forEach((v,i)=>fill.addColorStop(i/4,v));
 ctx.fillStyle=fill;ctx.fillRect(-768,-768,1536,1536);
 function line(x,y,r,w,col){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
 }
 for(let i=0;i<80;i++){
  ctx.fillStyle='#100f10';ctx.fillRect(0,90,1.5,680);
  ctx.fillStyle='#baac96';ctx.fillRect(1.5,90,1,680);ctx.rotate(tau/80);
 }
 for(let i=1;i<=12;i++){line(0,0,i*64,2,'#141415');line(0,0,i*64+2,1,'#cac2ae')}
 for(const r of ring?[96,182,280,352,614,672]:[100,306,400,468,662]){
  line(0,0,r,14,'#221f1d');line(0,0,r,10,'#ac7944');line(0,0,r,5,'#533627');line(0,0,r+4,2,'#fee1a6');
 }
 for(let i=0;i<10;i++){
  const y=ring?485:552;
  ctx.save();ctx.translate(0,y);
  const shade=ctx.createRadialGradient(0,0,30,0,0,163);
  shade.addColorStop(0,'#050609');shade.addColorStop(.6,'#070708da');shade.addColorStop(1,'#05060900');
  ctx.fillStyle=shade;ctx.fillRect(-168,-168,336,336);ctx.restore();ctx.rotate(step);
 }
 const d=ctx.getImageData(0,0,1536,1536);let seed=17;
 for(let i=0;i<d.data.length;i+=4){
  seed=seed*16807%2147483647;
  const n=seed/2147483647*18-9;
  for(let k=0;k<3;k++)d.data[i+k]+=n;
 }
 ctx.putImageData(d,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
function batch(group){
 const buckets=new Map();
 for(const mesh of group.children){
  mesh.updateMatrix();const g=mesh.geometry.clone().applyMatrix4(mesh.matrix);
  if(!buckets.has(mesh.material))buckets.set(mesh.material,[]);
  buckets.get(mesh.material).push(g);
 }
 group.clear();
 for(const [m,parts] of buckets)group.add(new T.Mesh(mergeGeometries(parts),m));
}
export function gallery(canvas,ring,initial,fail){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.08,55);
 scene.background=new T.Color(0x151314);
 const hall=new T.Group();scene.add(hall);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const mat=(color,metalness=.1,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
 const black=mat(0x26232a),brass=mat(0xcd9655,.38,.37),steel=mat(0x716259,.45,.33),dark=mat(0x443737),cream=mat(0xd8c4a0),stone=mat(0x897a69),ash=mat(0x5a514c);
 const lit=new T.MeshBasicMaterial({color:0xffdc95}),glass=new T.MeshBasicMaterial({color:0x84d3cf});
 const resources=[black,brass,steel,dark,cream,stone,ash,lit,glass];
 let stopped=false,dirty=true,frame=0,position=initial,zoom=0,current;
 const limestone=new T.TextureLoader().load(root+'city-2475/materials/limestone.jpg',()=>{dirty=true});
 limestone.colorSpace=T.SRGBColorSpace;limestone.wrapS=limestone.wrapT=T.RepeatWrapping;limestone.repeat.set(1.4,1.6);
 for(const m of [stone,cream,ash,dark]){
  m.map=limestone;
  // Project limestone in physical units, including the unwrapped stelae.
  m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 p=vec3(position.x*length(modelMatrix[0].xyz),position.y*length(modelMatrix[1].xyz),position.z*length(modelMatrix[2].xyz));
    vMapUv=vec2(position.x*.09+position.z*.12+p.x*.15+p.z*.16,p.y*.29+position.z*.07);`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb*=clamp(1.8*diffuseColor.r+.93,.91,1.4);
   diffuseColor.rgb*=.88+.16*sin(vMapUv.x*93.+vMapUv.y*2.)*sin(vMapUv.y*141.+sin(vMapUv.x*26.));`);
  };
 }
 const floor=mat(0xffffff,.15,.48);floor.map=marble(ring);
 const unit=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,72);
 function put(parent,geometry,m,x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 const box=(p,m,x,y,z,w,h,d)=>put(p,unit,m,x,y,z,w,h,d);
 const drum=(p,m,y,z,r,h)=>put(p,disc,m,0,y,z,r,h,r);
 const mount=(p,y=0,z=0)=>{const g=new T.Group();g.position.set(0,y,z);p.add(g);return g};
 const floorPlane=put(hall,new T.PlaneGeometry(32,32),floor,0,0,0);floorPlane.rotation.x=-Math.PI/2;
 const roof=ring?9.8:10.4;
 drum(hall,black,roof+.18,0,18,.32);
 for(const [r,y,w,h,m] of [[14,0,.48,.24,stone],[13.6,0,.05,.28,brass],[14,roof-.1,1,.58,steel],[13,roof-.3,.12,.18,brass],[12.9,roof-.32,.07,.06,lit],[8,roof-.2,.28,.47,brass],[7.68,roof-.36,.08,.08,lit],[4,roof-.27,.5,.62,steel]]){
  const b=put(hall,new T.TorusGeometry(r,w,6,120),m,0,y,0,1,1,h/w);b.rotation.x=Math.PI/2;
 }
 const sky=new T.HemisphereLight(0xffeed4,0x8c9db9,1.52);scene.add(sky);
 const main=new T.DirectionalLight(0xffe3bb,2.05);main.position.set(-4,8,5);scene.add(main);
 const edge=new T.DirectionalLight(0xaadfff,1.85);edge.position.set(3,6,-8);scene.add(edge);
 const lamp=new T.PointLight(0xffb151,70,14);lamp.position.set(-3,6,-9);scene.add(lamp);
 const rim=new T.PointLight(0xffce8c,68,11);rim.position.set(3,2,-7);scene.add(rim);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
 const pen=shadowCanvas.getContext('2d'),mask=pen.createRadialGradient(64,64,2,64,64,64);
 mask.addColorStop(0,'#050405f8');mask.addColorStop(.63,'#080504a6');mask.addColorStop(1,'#03040800');pen.fillStyle=mask;pen.fillRect(0,0,128,128);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
 const bays=[],z=ring?-10:-11.5;
 for(let i=0;i<10;i++){
  const bay=mount(hall);bay.rotation.y=-i*step;
  const solid=mount(bay),ruins=mount(bay),ready=mount(bay),recess=mount(bay),pod=mount(bay,0,z);
  const broken=mount(bay,0,z);
  const shade=put(bay,new T.PlaneGeometry(4,3.6),shadow,0,ring?1.38:1.06,z);shade.rotation.x=-Math.PI/2;
  bays.push({bay,solid,ruins,ready,recess,pod,broken,shade});
  box(solid,black,0,5,-15.45,10.24,11,.55);
  for(let k=-3;k<=3;k++){
   const x=k*1.36;
   box(solid,k%2?dark:ash,x,5,-15,1.339,10,.25);
   box(solid,brass,x-.67,5,-14.85,.032,10,.12);
   box(solid,steel,x,roof,-8,.13,.2,13).rotation.y=-x/16;
  }
  for(const s of [-1,1]){
   const x=s*(ring?4.03:4.18);
   box(solid,black,x,4.8,-13.68,1,9.6,2.65);
   box(solid,stone,x,4.65,-13.23,.86,9.3,2.32);
   box(solid,cream,x,4.9,-12.04,.57,9.6,.34).rotation.z=.038*s;
   box(solid,brass,x-s*.38,4.45,-11.94,.075,9,.18);
   for(const y of [.48,1,7.5,8.15,9.04]){
    box(solid,steel,x,y,-12.38,1.28,.32,1.28);
    box(solid,brass,x,y+.17,-12.38,1.36,.06,1.42);
   }
   for(let k=0;k<5;k++){
    const u=s*(3.64-k*.07);
    box(solid,k%2?steel:dark,u,4,-14.63+k*.39,.25,8,.25);
   }
   box(solid,black,x-.02*s,4.85,-11.78,.24,3.8,.3);
   box(ready,lit,x,4.85,-11.61,.1,3.4,.04);
   for(const y of [3.13,4.32,5.53,6.56])box(solid,brass,x,y,-11.56,.32,.09,.2);
   if(ring){
    box(solid,steel,s*3.04,4.5,-9.9,.43,9,.57);
    box(solid,brass,s*3.04,4.5,-9.56,.17,9,.16);
    box(solid,lit,s*3.04,3.8,-9.45,.05,2.3,.08);
    for(const y of [.38,.7,6.8,7.1,7.9])box(solid,y===.7?brass:black,s*3.04,y,-9.89,.75,.23,.81);
    box(solid,cream,s*2.46,7.83,-9.9,.58,2.25,.86).rotation.z=.75*s;
   }else{
    for(let j=0;j<3;j++){
     const t=box(solid,j===1?brass:stone,s*2,7.96-j*.21,-12.5,4.9,.27,1.42);t.rotation.z=-s*.43;
    }
    box(solid,lit,s*1.99,7.48,-11.75,4.32,.052,.06).rotation.z=-s*.43;
   }
  }
  for(const [y,h,m] of [[.26,.45,black],[.52,.12,brass],[8.96,.34,dark],[9.22,.07,lit],[9.5,.5,stone]]){
   box(solid,m,0,y,-13.27,8.83,h,1.1);
  }
  if(ring){
   box(solid,steel,0,7.56,-9.98,6.6,.45,.84);
   box(solid,lit,0,7.29,-9.98,5.23,.06,.66);
   box(solid,brass,0,7.88,-9.98,6.6,.15,1);
   for(let k=-8;k<=8;k++)box(solid,brass,k*.36,8.43,-9.78,.065,1.1,.08);
   box(solid,brass,0,8.99,-9.78,6.6,.09,.15);
   for(let k=0;k<5;k++)box(solid,k%2?stone:ash,0,.14+k*.23,-14+k*.04,8.2,.23,4-k*.65);
  }
  for(const [r,y,h,m] of ring?[[2.35,.14,.28,black],[2.31,.32,.08,brass],[2.17,.48,.3,steel],[1.86,.75,.3,black],[2.04,.98,.18,brass],[2.0,1.1,.08,glass],[2.12,1.23,.2,steel],[1.95,1.34,.06,dark]]:[[2.91,.12,.23,ash],[2.86,.26,.05,brass],[2.65,.38,.22,stone],[2.28,.6,.3,cream],[2.25,.78,.08,brass],[2.13,.88,.14,dark],[2.05,.96,.03,lit],[2,1.01,.08,ash]])drum(pod,m,y,0,r,h);
  for(let j=0;j<32;j++){
   const a=j*tau/32,r=ring?2.12:2.29;
   box(pod,ring?brass:steel,Math.sin(a)*r,ring?.68:.6,Math.cos(a)*r,ring?.21:.045,ring?.6:.32,.11).rotation.y=a;
  }
  drum(broken,black,.03,0,2.36,.06);
  for(let j=0;j<21;j++){
   const a=j*2.38+i,k=(j*17%23)/10;
   box(broken,[ash,stone,steel][j%3],Math.sin(a)*k,.12+(.4-k*.12)*(j%2),Math.cos(a)*k,.42+(j%4)*.23,.36,.76).rotation.set(.14*Math.cos(j),a,.42*Math.sin(j));
  }
  for(const group of [solid,broken,pod])batch(group);
 }

 loader.load(root+'cripta-approvata/dieci.glb',g=>{
  if(stopped){dispose(g.scene);return}
  bays.forEach(({recess,ruins,ready},i)=>{
   const mark=cryptInscriptions[initialStations[i].element][0];
   g.scene.traverse(o=>{
    if(!o.isMesh||o.name.includes('Podio'))return;
    const relief=o.name.startsWith('Incisione');
    if(relief&&!o.name.endsWith(mark))return;
    const parent=o.name.includes('spezzata')?ruins:o.name.includes('integra')?ready:recess;
    const material=relief?brass:o.name.startsWith('Ambra')?lit:o.name.startsWith('Stele')?ash:/bronzo|Chiave/.test(o.name)?steel:stone;
    const scale=ring?.76:.84;
    put(parent,o.geometry,material,.14,ring?1.22:.6,relief?-13.94:-14.21,scale,scale,1);
   });
  });
  dirty=true;
 },undefined,()=>{if(!stopped)fail()});
 let initialStations;
 const observer=new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=2*Math.atan(Math.max(ring?.56:.66,Math.min(ring?.82:.96,(ring?.404:.422)/camera.aspect)))*180/Math.PI;
  camera.setViewOffset(w,h,0,h*Math.min(.086,Math.max(0,camera.aspect-.65)*.18),w,h);
  camera.updateProjectionMatrix();dirty=true;
 });
 observer.observe(canvas);
 function machine(unit,station){
  if(unit.loading||unit.model||unit.error)return;
  const {motherId:id}=station.guardian;
  const rarity=nativeMotherRarity(id);
  const url=officialMachineModelPath('mother',id,rarity,base+'assets');
  if(!url){unit.error=true;dirty=true;return}
  unit.loading=true;
  loader.load(url,g=>{
   if(stopped){dispose(g.scene);return}
   const model=g.scene;
   // Give the low-profile starter its approved elevated viewing angle.
   if(id==='N00'){model.rotation.x=.35;model.rotation.y=-.28}
   model.updateMatrixWorld(true);model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
   const box=new T.Box3().setFromObject(model,true),sz=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const k=(ring?4.25:4)/Math.max(sz.x,sz.y,sz.z);
   model.scale.multiplyScalar(k);model.position.set(-center.x*k,(ring?1.46:1.15)-box.min.y*k,z-center.z*k);
   unit.bay.add(model);unit.model=model;unit.loading=false;dirty=true;
  },undefined,()=>{unit.error=true;dirty=true});
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(){
  frame=requestAnimationFrame(draw);
  if(!dirty||!current)return;dirty=false;
  const {stations,images}=current;
  if(!reduce.matches&&Math.abs(current.zoom-zoom)>.005){
   zoom+=(current.zoom-zoom)*.24;dirty=true;
  }else zoom=current.zoom;
  hall.rotation.y=position*step;
  // Pull the eye back across the floor. Keep the original inspection pose.
  const eyeZ=T.MathUtils.lerp(ring?6.4:1.35,ring?-3:-5.65,zoom);
  const eyeY=T.MathUtils.lerp(ring?5.6:3.8,ring?3.15:2.75,zoom);
  const targetY=T.MathUtils.lerp(ring?2.9:2.85,ring?2.7:2.73,zoom);
  camera.position.set(0,eyeY,eyeZ);
  camera.lookAt(0,targetY,z);
  bays.forEach((unit,i)=>{
   const st=stations[i],ready=st.restored;
   // Keep the adjacent arches visible at the wider resting angle.
   const active=Math.abs(((i-position)%10+15)%10-5)<(eyeZ>0?2.35:1.85);
   unit.bay.visible=active;unit.ready.visible=ready;unit.shade.visible=st.motherPlaced;
   const repair=st.job?1-st.remainingMs/(st.job.readyAt-st.job.startedAt):0;
   unit.pod.visible=ready||repair>0;unit.pod.position.y=ready?0:-1.36*(1-repair);
   unit.broken.scale.setScalar(1-repair);
   unit.broken.visible=unit.ruins.visible=!ready;
   if(active&&st.motherPlaced)machine(unit,st);
   if(!active&&unit.model){unit.bay.remove(unit.model);dispose(unit.model);unit.model=null;}
   if(unit.model)unit.model.visible=st.motherPlaced;
   if(images[i])images[i].hidden=!active||!!unit.model;
  });
  camera.updateMatrixWorld();
  for(const [i,node] of images.entries()){
   if(!node||node.hidden)continue;
   const angle=(position-i)*step;
   const foot=new T.Vector3(z*Math.sin(angle),ring?1.39:1.1,z*Math.cos(angle)).project(camera);
   const top=new T.Vector3(z*Math.sin(angle),ring?5.55:5.14,z*Math.cos(angle)).project(camera);
   const s=(top.y-foot.y)*.5;
   node.style.cssText='left:'+((foot.x+1)*50)+'%;bottom:'+((foot.y+1)*50)+'%;height:'+(s*100)+'%;width:'+(s*100/camera.aspect)+'%';
  }
  renderer.render(scene,camera);canvas.dataset.ready='true';
  canvas.dataset.models=bays.filter(b=>b.model).length;
 }
 frame=requestAnimationFrame(draw);
 canvas.addEventListener('webglcontextlost',fail);
 return {sync(state){
  current=state;initialStations=state.stations;position=state.position;dirty=true;
 },destroy(){
  stopped=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener('webglcontextlost',fail);
  dispose(scene);renderer.dispose();unit.dispose();disc.dispose();resources.forEach(m=>m.dispose());
 }};
}

