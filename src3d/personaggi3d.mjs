import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {makeWorkers} from './abitanti3d.mjs';

const $=(s,p=document)=>p.querySelector(s), app=$('#app'), stage=$('#stage');
const motion=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
const surface=$('#figura-3d'),detail=surface.getContext('2d',{alpha:true});
const dial=$('#gira-figura'), closer=$('#zoom-figura');
const canvas=document.createElement('canvas');
canvas.id='figure-citta';canvas.setAttribute('aria-hidden','true');
const renderer=(()=>{try{if(!canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true}))return null;
 return new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'default'});}
 catch{return null;}})();

async function avvia(){
 if(!renderer){app.dataset.figura3d='non-disponibile';return;}
 app.dataset.figura3d='caricamento';
 renderer.autoClear=false;renderer.setClearColor(0,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.30;
 stage.append(canvas);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const cache=new Map();
 function loadGLB(file){
   if(!/^character-general-0[1-9]\.glb$/.test(file))throw Error('Modello non previsto: '+file);
   if(!cache.has(file))cache.set(file,loader.loadAsync(globalThis.__MODELLI_FULMINE__?.[file]||'./art/modelli/'+file));
   return cache.get(file);
 }
 const world=new THREE.Scene(), portrait=new THREE.Scene();
 const cam=new THREE.OrthographicCamera(-1,1,1,0,.1,80);cam.position.z=30;
 const pcam=new THREE.PerspectiveCamera(29,1,0.05,35);
 function lights(scene,detail=false){
  scene.add(new THREE.HemisphereLight('#cfdeef','#514433',detail?2.45:1.75));
  const key=new THREE.DirectionalLight('#fff0d6',detail?2.4:2.05);key.position.set(-4,7,5);scene.add(key);
  const rim=new THREE.DirectionalLight('#77bfff',detail?2.35:1.28);rim.position.set(3.2,2,-5);scene.add(rim);
 }
 lights(world);lights(portrait,true);
 const players=[], workers=[], headings=[-.36,.58,-.54,-.27,.44,-.66,.47,-.61,.42];
 const hudActors=[...document.querySelectorAll('.persona')];
 const actorNum=b=>Number(b.dataset.incontro)-1;
 const art=b=> 'character-general-'+String(actorNum(b)+1).padStart(2,'0')+'.glb';
 const tickers=new Set();
 const dims=new THREE.Vector3(), center=new THREE.Vector3(), bounds=new THREE.Box3();
 function readyModel(source,clone=true){
   const model=clone?cloneSkeleton(source):source;
   model.updateMatrixWorld(true);bounds.setFromObject(model,true);bounds.getCenter(center);bounds.getSize(dims);
   if(!Number.isFinite(dims.y)||dims.y<.001)throw Error('Altezza modello non valida');
   const scale=1/dims.y, unit=new THREE.Group();
   model.scale.multiplyScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
   unit.add(model);return {model,unit};
 }
 const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 const grad=x.createRadialGradient(32,32,1,32,32,31);grad.addColorStop(0,'rgba(8,15,19,.76)');grad.addColorStop(.38,'rgba(8,15,19,.50)');grad.addColorStop(1,'rgba(8,15,19,0)');x.fillStyle=grad;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
 function addActor(raw,{button=null,x,y,height,yaw=0,animations=[],animate}={}){
   const {model,unit}=readyModel(raw,!!button), root=new THREE.Group(), tilt=new THREE.Group(), turn=new THREE.Group();
   tilt.rotation.x=Math.PI/9.3;turn.rotation.y=yaw;root.add(tilt);tilt.add(turn);turn.add(unit);world.add(root);
   const sh=new THREE.Sprite(new THREE.SpriteMaterial({map:shadowTex,transparent:true,opacity:.73,depthWrite:false,toneMapped:false}));
   world.add(sh);
   const rec={model,unit,root,turn,shadow:sh,button,x,y,height,yaw,animate,id:button?actorNum(button):null};
   const idle=animations.find(a=>/^Idle/i.test(a.name));
   if(idle){rec.mixer=new THREE.AnimationMixer(model);rec.mixer.clipAction(idle).play();}
   if(rec.mixer||animate)tickers.add(rec);
   (button?players:workers).push(rec);
   if(button)button.dataset.modelo='3d';
   return rec;
 }
 let frame=0,lastPaint=0,start=0,pixel=1,width=0,height=0,inspected=-1,inspection=null,zoom=false,lost=false,failed=0;
 const hero=()=>/^[0-8]$/.test(app.dataset.selezione)?Number(app.dataset.selezione):-1;
 function resize(){
  const r=stage.getBoundingClientRect();width=Math.max(2,r.width);height=Math.max(2,r.height);
  renderer.setPixelRatio(pixel=Math.min(window.devicePixelRatio||1,1.55));
  renderer.setSize(width,height,false);
  cam.left=-width/height*.50;cam.right=width/height*.50;cam.top=1;cam.bottom=0;cam.updateProjectionMatrix();
  paint(performance.now());
 }
 function modelFor(i){
   if(i===inspected)return;
   if(inspection)portrait.remove(inspection.unit);
   inspection=null;inspected=-1;
   const player=players.find(p=>p.id===i);if(!player)return;
   // Share the posed unit: use the same GPU textures and skeleton, not a second renderer.
   inspection={player,unit:player.unit};inspected=i;
   dial.value='0';zoom=false;closer.setAttribute('aria-pressed','false');
 }
 function drawDetail(i){
   modelFor(i);
   const active=!!inspection&&app.dataset.scena==='citta';
   surface.hidden=!active;$('#orienta-figura').hidden=!active;
   const fallback=$('#ritratto-sfidante');fallback.hidden=active||i<0;
   if(!active)return;
   const {unit,player}=inspection, viewW=Math.min(width,158),viewH=Math.min(height,196);
   // Three's viewport is in CSS pixels; copy the matching device pixels into the portrait.
   renderer.setScissorTest(true);renderer.setViewport(0,0,viewW,viewH);renderer.setScissor(0,0,viewW,viewH);renderer.clear();
   portrait.add(unit);
   unit.rotation.y=.34+Number(dial.value)*Math.PI/180;
   pcam.aspect=viewW/viewH;pcam.position.set(0,zoom?.83:.79,zoom?1.00:2.40);
   pcam.lookAt(0,zoom?.79:.51,0);pcam.updateProjectionMatrix();
   renderer.render(portrait,pcam);
   const sw=Math.floor(viewW*pixel),sh=Math.floor(viewH*pixel);
   if(surface.width!==sw||surface.height!==sh){surface.width=sw;surface.height=sh;}
   detail.clearRect(0,0,sw,sh);detail.drawImage(canvas,0,canvas.height-sh,sw,sh,0,0,sw,sh);
   unit.rotation.y=0;player.turn.add(unit);
   renderer.setScissorTest(false);
 }
 function paint(now){
   if(lost||document.hidden||app.dataset.scena!=='citta'||!width)return;
   if(!start)start=now;
   const t=motion.matches?0:(now-start)/1000, selected=hero();
   for(const a of [...players,...workers]){
      const x=a.button?Number.parseFloat(a.button.style.getPropertyValue('--x')):a.x;
      const y=a.button?Number.parseFloat(a.button.style.getPropertyValue('--y')):a.y;
      const stat=a.button?Number(a.button.style.getPropertyValue('--stat')):a.height;
      const size=stat*.01, active=a.id!==null&&a.id===selected;
      a.root.position.set((x/100-.50)*width/height,1-y/100,(y/100)*.36);
      a.root.scale.setScalar(size/Math.cos(Math.PI/9.3));
      a.turn.rotation.y=a.yaw+(active?.12:0)+Math.sin(t*.8+(a.id||0))*((a.animate||motion.matches)?0:.075);
      a.shadow.position.copy(a.root.position);a.shadow.position.x+=size*.08;a.shadow.position.y-=size*.01;a.shadow.position.z-=.01;
      a.shadow.scale.set(size*.48,size*.144,1);
   }
   for(const a of tickers){a.mixer?.setTime(t+(a.id??2)*.29);a.animate?.(t);}
   drawDetail(selected);
   renderer.setViewport(0,0,width,height);renderer.clear();renderer.render(world,cam);
   canvas.dataset.quadro=String((Number(canvas.dataset.quadro)||0)+1);
 }
 function loop(now){frame=0;if(!running())return;if(now-lastPaint>=(coarse.matches?38:31)){paint(now);lastPaint=now;}frame=requestAnimationFrame(loop);}
 function running(){return !lost&&!document.hidden&&app.dataset.scena==='citta'&&!motion.matches;}
 function refresh(){
   if(running()){if(!frame)frame=requestAnimationFrame(loop);}
   else if(frame){cancelAnimationFrame(frame);frame=0;}
   if(!running())paint(performance.now());
 }
 function goFallback(event){
   event.preventDefault();lost=true;app.dataset.figura3d='non-disponibile';players.forEach(o=>delete o.button.dataset.modelo);
   delete app.dataset.abitanti3d;surface.hidden=true;$('#orienta-figura').hidden=true;
   if(hero()>=0)$('#ritratto-sfidante').hidden=false;refresh();
 }
 canvas.addEventListener('webglcontextlost',goFallback);
 canvas.addEventListener('webglcontextrestored',()=>{
   lost=false;players.forEach(o=>o.button.dataset.modelo='3d');app.dataset.figura3d='attivo';
   if(workers.length)app.dataset.abitanti3d=String(workers.length);refresh();
 });
 dial.oninput=()=>paint(performance.now());closer.onclick=()=>{zoom=!zoom;closer.setAttribute('aria-pressed',String(zoom));paint(performance.now());};
 new ResizeObserver(resize).observe(stage);
 new MutationObserver(refresh).observe(app,{attributes:true,attributeFilter:['data-scena','data-selezione']});
 motion.addEventListener?.('change',refresh);document.addEventListener('visibilitychange',refresh);
 resize();
 // Two parses at a time, so scrolling/clicking remains responsive on a phone.
 let next=0;
 async function queue(){
  while(next<hudActors.length){const b=hudActors[next++];
   try{const item=await loadGLB(art(b));addActor(item.scene,{button:b,yaw:headings[actorNum(b)],animations:item.animations});}
   catch(e){failed++;console.warn('Personaggio 3D non disponibile',b.dataset.incontro,e);}
   canvas.dataset.modelli=String(players.length);
  }
 }
 await Promise.all([queue(),queue()]);
 app.dataset.figura3d=players.length?(failed?'parziale':'attivo'):'non-disponibile';
 refresh();
 try{
   for(const w of await makeWorkers({THREE,loadGLB,cloneSkeleton})){
      addActor(w.model,{x:w.x,y:w.y,height:w.height,yaw:w.yaw,animate:w.animate});
   }
   if(workers.length)app.dataset.abitanti3d=String(workers.length);
 }catch(e){console.warn('Abitanti 3D non disponibili',e);}
 refresh();
}
avvia().catch(e=>{app.dataset.figura3d='non-disponibile';console.warn('Personaggi 3D non disponibili',e);});
