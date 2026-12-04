import React,{useEffect,useRef} from 'react';
import * as T from 'three';
import {createFleet3DModel} from '../fleet3dRegistry.js';
import {fleet3DMobility} from '../fleet3dMobility.js';
// Actual 3D maintenance bay: one existing official machine model, two
// original articulated technicians, deterministic welding/diagnostic motion.
// Nothing in this renderer controls the repair state or timer.
function buildTechnician(blue,resources,tool='weld'){
 const {geos,mats}=resources;
 const material=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,metalness:.45,roughness:.46,...extra});mats.add(m);return m;};
 const armor=material(blue?'#447f9b':'#697f9a'),trim=material('#c5d4d5'),dark=material('#182c3c'),gold=material('#d8ad64'),visor=material('#6ac7d2',{metalness:.25,roughness:.17,emissive:'#327f88',emissiveIntensity:.65});
 const group=new T.Group(),body=new T.Group();group.add(body);
 const box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,14,10),caps=new T.CapsuleGeometry(.5,1,5,10);[box,sphere,caps].forEach(g=>geos.add(g));
 const part=(parent,g,m,x,y,z,sx,sy,sz)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const pivot=(parent,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;};
 part(body,box,dark,0,.89,0,.44,.22,.29);
 part(body,box,armor,0,1.14,0,.52,.46,.30);
 part(body,box,trim,0,1.25,.17,.40,.29,.075);
 part(body,box,visor,0,1.23,.215,.21,.055,.015);
 part(body,box,gold,0,.9,.155,.36,.10,.055);
 const head=pivot(body,0,1.48,0);
 part(head,sphere,armor,0,.08,0,.23,.26,.22);part(head,box,visor,0,.09,.20,.36,.13,.06);part(head,box,gold,0,.24,.03,.32,.055,.22);
 for(const x of [-.14,.14]){
  part(body,caps,dark,x,.62,0,.22,.28,.22);part(body,box,armor,x,.55,.035,.20,.27,.22);
  part(body,caps,dark,x,.28,0,.19,.25,.21);part(body,box,trim,x,.19,.015,.22,.16,.24);
  part(body,box,dark,x,.07,.08,.26,.13,.38);
 }
 const arms=[];
 for(const side of [-1,1]){
  const a=pivot(body,side*.32,1.32,0),elbow=pivot(a,0,-.27,0);arms.push({a,elbow});
  part(a,sphere,trim,0,-.02,0,.14,.145,.145);
  part(a,caps,armor,0,-.15,0,.17,.17,.17);
  part(elbow,caps,dark,0,-.17,0,.15,.17,.15);part(elbow,box,trim,0,-.29,.015,.15,.14,.14);
 }
 const hand=pivot(arms[1].elbow,0,-.31,0),tip=new T.Group();hand.add(tip);
 if(tool==='weld'){
  part(hand,box,dark,0,-.045,.065,.12,.13,.23);
  part(hand,box,trim,0,-.045,.22,.07,.07,.14);
  part(hand,sphere,visor,0,-.045,.31,.045,.045,.045);tip.position.set(0,-.045,.34);
 }else{
  const screen=part(hand,box,dark,0,-.02,.12,.30,.22,.075);screen.rotation.x=-.15;
  const glass=part(hand,box,visor,0,-.02,.165,.25,.17,.015);glass.rotation.x=-.15;
  for(let i=0;i<3;i++)part(hand,box,trim,0,.04-i*.048,.18,.17-i*.025,.014,.01);
  tip.position.set(0,0,.19);
 }
 function update(time){
  const heat=tool==='weld'?Math.sin(time*4):Math.sin(time*1.7);
  arms[0].a.rotation.x=-.42;arms[0].elbow.rotation.x=-.56;
  arms[1].a.rotation.x=-.94+heat*.09;arms[1].a.rotation.z=tool==='weld'?-.13:.12;
  arms[1].elbow.rotation.x=-.72+Math.sin(time*4+.8)*.12;
  head.rotation.x=.12+.055*Math.sin(time*1.6);head.rotation.y=.06*Math.sin(time*2);
  body.rotation.z=.023*Math.sin(time*1.8);
 }
 return {group,tip,update};
}
export default function ProgressionWorkshopScene({modelId,rarity='Comune',onReady}){
 const host=useRef(null),readyCallback=useRef(onReady);readyCallback.current=onReady;
 useEffect(()=>{
  const el=host.current;if(!el)return;
  readyCallback.current?.(false);
  let renderer,model,raf=0,observer,resize,disposed=false,visible=true,last=0,reduced=false;
  const geos=new Set(),mats=new Set();
  let media,removeEvents=()=>{};
  try{
   renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
   renderer.setPixelRatio(Math.min(1.4,window.devicePixelRatio||1));renderer.outputColorSpace=T.SRGBColorSpace;
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.38;
   renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   el.appendChild(renderer.domElement);
   const scene=new T.Scene();scene.background=new T.Color('#122b39');scene.fog=new T.Fog('#122b39',12,21);
   const camera=new T.PerspectiveCamera(36,1,.1,50);camera.position.set(3.45,2.60,4.78);camera.lookAt(0,.80,0);
   const hemi=new T.HemisphereLight('#d9efff','#334451',2.1);scene.add(hemi);
   const key=new T.DirectionalLight('#fce9cc',3.0);key.position.set(-3,6,5);key.castShadow=true;
   key.shadow.mapSize.set(512,512);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.bias=-.001;scene.add(key);
   const rim=new T.DirectionalLight('#68dce1',1.6);rim.position.set(4,3,-4);scene.add(rim);
   const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,metalness:.45,roughness:.54,...extra});mats.add(m);return m;};
   const floorMat=mat('#344a53'),wallMat=mat('#203b49'),railMat=mat('#466d79'),caution=mat('#e4b35b'),glow=mat('#75dce4',{emissive:'#5bd8dc',emissiveIntensity:1.25,metalness:.18});
   function mesh(g,m,x,y,z){geos.add(g);const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;scene.add(a);return a;}
   mesh(new T.BoxGeometry(10,.22,6.5),floorMat,0,-.11,0);
   mesh(new T.BoxGeometry(9,3.5,.2),wallMat,0,1.5,-2.9);
   for(let i=-3;i<=3;i++){
    mesh(new T.BoxGeometry(.10,3.3,.22),railMat,i*1.3,1.5,-2.75);
    mesh(new T.BoxGeometry(.48,.11,.15),glow,i*1.3,2.62,-2.61);
   }
   const pad=mesh(new T.CylinderGeometry(2.4,2.5,.20,56),railMat,0,.10,0);pad.castShadow=false;
   const ring=mesh(new T.TorusGeometry(2.15,.035,8,64),glow,0,.223,0);ring.rotation.x=-Math.PI/2;
   for(let i=0;i<8;i++){const stripe=mesh(new T.BoxGeometry(.30,.025,.11),i%2?wallMat:caution,-1.4+i*.4,.231,1.82);stripe.rotation.y=.65;}
   model=createFleet3DModel(T,'mother',modelId,rarity);if(!model?.group)throw Error('Modello officina non disponibile');
   const wrapper=new T.Group();wrapper.add(model.group);scene.add(wrapper);
   const box=new T.Box3().setFromObject(model.group),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const scale=Math.min(3.35/Math.max(.1,size.x),1.72/Math.max(.1,size.y),2.65/Math.max(.1,size.z));
   model.group.position.addScaledVector(center,-1);model.group.position.y-=box.min.y-center.y;
   wrapper.scale.setScalar(scale);wrapper.position.y=fleet3DMobility('mother',modelId)==='airborne'?.68:.235;
   model.group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
   const left=buildTechnician(true,{geos,mats},'weld'),right=buildTechnician(false,{geos,mats},'tablet');
   left.group.position.set(-2.02,.23,.65);left.group.rotation.y=Math.PI*.43;right.group.position.set(2.0,.23,.65);right.group.rotation.y=-Math.PI*.42;
   left.group.scale.setScalar(.80);right.group.scale.setScalar(.80);scene.add(left.group,right.group);
   const positions=new Float32Array(13*3),sparkGeometry=new T.BufferGeometry();sparkGeometry.setAttribute('position',new T.BufferAttribute(positions,3));geos.add(sparkGeometry);
   const sparkMaterial=new T.PointsMaterial({color:'#ffe3a0',size:.045,transparent:true,opacity:.92,blending:T.AdditiveBlending,depthWrite:false});mats.add(sparkMaterial);
   const sparks=new T.Points(sparkGeometry,sparkMaterial);scene.add(sparks);
   const weldingLight=new T.PointLight('#ffb55c',0,1.8);scene.add(weldingLight);
   const tipPos=new T.Vector3();
   function draw(time,animate=true){
    const t=animate?time/1000:0;
    model.update?.(t,0);left.update(t);right.update(t);scene.updateMatrixWorld(true);
    left.tip.getWorldPosition(tipPos);
    for(let i=0;i<13;i++){const q=((t*2+i*.137)%1);positions[i*3]=tipPos.x+q*(.24+.08*Math.sin(i*4.3));positions[i*3+1]=tipPos.y+q*(.28*Math.cos(i*2.2))-.20*q*q;positions[i*3+2]=tipPos.z+q*.27*Math.sin(i*3.1);}
    sparkGeometry.attributes.position.needsUpdate=true;sparks.visible=animate;
    weldingLight.position.copy(tipPos);weldingLight.intensity=animate?1.1+.9*Math.sin(t*15)**2:0;
    renderer.render(scene,camera);
   }
   function frame(time){
    raf=0;if(disposed||!visible||document.hidden)return;
    if(time-last>=33||reduced){last=time;draw(time,!reduced);}
    if(!reduced)raf=requestAnimationFrame(frame);
   }
   function restart(){if(!raf&&!disposed&&visible&&!document.hidden)raf=requestAnimationFrame(frame);}
   function resizeScene(){const r=el.getBoundingClientRect();if(r.width<1||r.height<1)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();draw(performance.now(),!reduced);}
   media=window.matchMedia('(prefers-reduced-motion: reduce)');reduced=media.matches;
   const preference=()=>{reduced=media.matches;if(raf)cancelAnimationFrame(raf);raf=0;restart();};media.addEventListener?.('change',preference);
   document.addEventListener('visibilitychange',restart);removeEvents=()=>{media.removeEventListener?.('change',preference);document.removeEventListener('visibilitychange',restart);};
   observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;if(visible)restart();else if(raf){cancelAnimationFrame(raf);raf=0;}});
   observer.observe(el);resize=new ResizeObserver(resizeScene);resize.observe(el);resizeScene();restart();
   readyCallback.current?.(true);
   return ()=>{disposed=true;if(raf)cancelAnimationFrame(raf);observer?.disconnect();resize?.disconnect();removeEvents();model?.dispose?.();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();};
  }catch{
   disposed=true;if(raf)cancelAnimationFrame(raf);observer?.disconnect();resize?.disconnect();removeEvents();model?.dispose?.();geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer?.dispose();renderer?.domElement?.remove();readyCallback.current?.(false);
  }
 },[modelId,rarity]);
 return <div ref={host} className="prw-scene3d" data-model-id={modelId} aria-hidden="true"/>;
}
