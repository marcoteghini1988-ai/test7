import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { createCentralPlan } from './route.mjs';
const asset=n=>new URL(n,import.meta.url).href;
const meta=await fetch(asset('r15-live-clips.json')).then(r=>{if(!r.ok)throw Error('Missing motion metadata');return r.json()});
const m=await fetch(asset('motion.json')).then(r=>r.json());
const F=new THREE.Vector3(-5,-1.03,-.4).normalize();
const RIGHT=new THREE.Vector3().crossVectors(F,new THREE.Vector3(0,1,0)).normalize();
const UP=new THREE.Vector3().crossVectors(RIGHT,F).normalize();
const PPM=260/(2.2*260/160)*147/200;
const slots=[.192,.395,.595,.799],workY=m.frames[334][3],laneY=m.frames[225][3];
const logicalWidth=512;
function projection(delta,scale=1){const v=new THREE.Vector3(delta[0],0,delta[2]);return {x:v.dot(RIGHT)*PPM*scale,y:-v.dot(UP)*PPM*scale}}
function planClip(plan,name,x,y,options={}){
 const c=meta[name],upper=!!options.upper,scale=upper?.5:1,d=projection(c.delta,scale);
 const frame0=plan.length;
 for(let f=0;f<c.frames;f++)plan.push({clip:name,f,t:f/30,x,y,upper,scale,phase:options.phase??name,slot:options.slot??null,p:options.progress?options.progress(f/(c.frames-1)):null,visible:true});
 return {x:x+d.x/logicalWidth,y:y+d.y}
}
function pause(plan,n,x,y){for(let i=0;i<n;i++)plan.push({clip:'work',f:0,t:0,x,y,scale:1,upper:false,visible:false,phase:'vano fuori inquadratura',slot:null,p:null})}
// R17: exact user-marked central walkway only. Source stage is 1024x1536;
// portal jambs are x=290 and x=742, deck surface y=726 (rail above it).
// The y anchor includes shoe projection offset, measured from the real skin markers.
const upperScale=.50,plateWidth=512,deckY=368.0;
const upperLeft=290/1024,upperRight=742/1024;
function makeWalkway(){
 const c=meta['shared-walk-cycle'],d=c.delta;
 // Align the mocap trajectory to the actual horizontal platform, not the camera.
 // The entire skeleton is oriented with its root motion so foot planting remains coherent.
 const heading=Math.atan2(-RIGHT.x,-RIGHT.z)-Math.atan2(d[0],d[2]);
 const dv=new THREE.Vector3(...d).applyAxisAngle(new THREE.Vector3(0,1,0),heading);
 const step=projection([dv.x,dv.y,dv.z],upperScale);
 const route=[],start=(742/2+21)/plateWidth;
 const count=7,period=c.frames-1;
 for(let k=0;k<count;k++)for(let f=0;f<period;f++)route.push({clip:'shared-walk-cycle',f,t:f/30,x:start+k*step.x/plateWidth,y:deckY+k*step.y,scale:upperScale,heading,upper:true,upperOnly:true,phase:'passaggio pianerottolo, da destra a sinistra',visible:true,p:null});
 return route;
}
export async function mountWorker(dialog){const creditsPane=dialog.querySelector('.fc-pane[data-room="crediti"]'),energyPane=dialog.querySelector('.fc-pane[data-room="risorsa"]');if(!creditsPane||!energyPane)throw Error('Missing native Central rooms');let pane=creditsPane;const loader=new GLTFLoader();const loadModel=async()=>{const parts=await Promise.all(['Tecnica-Fulmine-R15-live.glb.part0','Tecnica-Fulmine-R15-live.glb.part1'].map(async name=>{const response=await fetch(asset(name));if(!response.ok)throw Error('Missing GLB part '+name);return new Uint8Array(await response.arrayBuffer());}));const bytes=new Uint8Array(parts.reduce((n,x)=>n+x.length,0));let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}if(bytes.length!==16318672)throw Error('Invalid GLB length');return loader.parseAsync(bytes.buffer,asset('./'));};const [gltf,cartGltf]=await Promise.all([loadModel(),loader.loadAsync(asset('Carrello-attrezzi-Fulmine-live.glb'))]);if(!dialog.isConnected)return{update(){},dispose(){}};
 const scene=new THREE.Scene();
 // Match the source GLB physically-based materials, no image recoloring or morphing.
 scene.add(new THREE.HemisphereLight(0xb9c9e6,0x453222,1.05));
 const key=new THREE.DirectionalLight(0xffe6cc,1.65);key.position.set(3,5,4);scene.add(key);
 const fill=new THREE.DirectionalLight(0xaecbf9,.68);fill.position.set(-3,4,-2);scene.add(fill);
 const model=gltf.scene;scene.add(model);model.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;}});
 const mixer=new THREE.AnimationMixer(model),clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]));
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);
 camera.up.copy(UP);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(1);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromScene(new RoomEnvironment(),.04);scene.environment=env.texture;scene.environmentIntensity=.65;pmrem.dispose();
 renderer.domElement.className='fc-r18-technician';Object.assign(renderer.domElement.style,{position:'absolute',zIndex:'2',pointerEvents:'none'});renderer.domElement.setAttribute('aria-label','Tecnica Fulmine, mesh 3D animata in tempo reale');
 const partial=document.createElement('img');partial.src=asset('../modulo-crediti.webp');partial.alt='';Object.assign(partial.style,{position:'absolute',zIndex:'1',pointerEvents:'none',objectFit:'fill',display:'none',transform:'translate(-50%,-100%)'});pane.append(partial);
 // Original 3D cart remains stationary where parked in R13.
 const cartScene=new THREE.Scene(),cartModel=cartGltf.scene;cartScene.add(cartModel);
 cartScene.add(new THREE.HemisphereLight(0xb9c9e6,0x453222,1.05));const ck=new THREE.DirectionalLight(0xffe6cc,1.65);ck.position.set(3,5,4);cartScene.add(ck);const cf=new THREE.DirectionalLight(0xaecbf9,.68);cf.position.set(-3,4,-2);cartScene.add(cf);
 const cartRenderer=new THREE.WebGLRenderer({alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
 cartRenderer.setPixelRatio(1);cartRenderer.setClearColor(0,0);cartRenderer.outputColorSpace=THREE.SRGBColorSpace;cartRenderer.toneMapping=THREE.ACESFilmicToneMapping;cartRenderer.toneMappingExposure=1.0;const cp=new THREE.PMREMGenerator(cartRenderer);const ce=cp.fromScene(new RoomEnvironment(),.04);cartScene.environment=ce.texture;cartScene.environmentIntensity=.65;cp.dispose();cartRenderer.domElement.className='fc-r18-cart';Object.assign(cartRenderer.domElement.style,{position:'absolute',zIndex:'1',pointerEvents:'none'});cartRenderer.domElement.setAttribute('aria-label','Carrello 3D originale');creditsPane.append(cartRenderer.domElement);
 const cartCamera=new THREE.OrthographicCamera(-1,1,1,-1,.01,100);cartCamera.up.copy(UP);
 const wheels=[];cartModel.traverse(o=>{if(o.name.startsWith('Rollingcaster')||o.name.startsWith('Rolling caster'))wheels.push(o)});
 let cartFrozen=false,cartRectKey='';
 pane.append(renderer.domElement);
 const rail=document.createElement('img');rail.src=asset('rail-mask.webp');rail.alt='';Object.assign(rail.style,{position:'absolute',left:'26.953125%',top:'45.1822916667%',width:'46.58203125%',height:'3.3203125%',objectFit:'fill',pointerEvents:'none',zIndex:'2',display:'none'});creditsPane.append(rail);
 // Small insulated driver follows the actual animated palm, not a floating icon.
 const tool=new THREE.Group(),handle=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.075,12),new THREE.MeshStandardMaterial({color:0x284344,roughness:.65,metalness:.1}));
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.094,10),new THREE.MeshStandardMaterial({color:0xbfc4c8,roughness:.38,metalness:.75}));
 handle.position.y=-.018;shaft.position.y=.065;tool.add(handle,shaft);scene.add(tool);tool.visible=false;
 let cur=null,curAction=null,curClip=null;
 function updatePartial(){const active=pane.hasAttribute('data-in-lavorazione'),level=Number(pane.dataset.miglioramento)||0;if(active&&level<3&&cur?.phase==='costruzione'&&cur?.slot===level+1){const n=pane.querySelectorAll('.fc-prop')[level+1];const p=Math.max(0,Math.min(1,Number(pane.dataset.cf75Progress)||0));const url=asset('../modulo-'+pane.dataset.room+'.webp');if(partial.src!==url)partial.src=url;for(const[k,v]of[['left','--x'],['top','--y'],['width','--w'],['height','--h']])partial.style[k]=n.style.getPropertyValue(v);partial.style.clipPath='inset('+Math.round((1-(.03+.96*p))*100)+'% 0 0 0)';partial.style.display='block';}else partial.style.display='none';}
 function renderFrame(f,continuous=false){
  cur=f;const rect=pane.getBoundingClientRect();const w=rect.width*768/rect.height,h=768,c=meta[f.clip];let stage=null;
  if(c.stage?.length){const k=Math.max(0,Math.min(c.stage.length-1,f.t*30)),i=Math.floor(k),j=Math.min(c.stage.length-1,i+1),u=k-i;stage=c.stage[i].map((v,n)=>v+(c.stage[j][n]-v)*u);}
  const s=stage?stage[2]:f.scale??1,ppm=PPM*s;let px=stage?stage[0]*w:f.x*w,py=stage?stage[1]:f.y;
  const clip=clips[c.animation];if(!clip)throw Error('Missing clip '+f.clip);
  if(curClip!==f.clip){mixer.stopAllAction();curAction=mixer.clipAction(clip);curAction.reset().setLoop(THREE.LoopOnce,1);curAction.clampWhenFinished=true;curAction.play();curClip=f.clip;}
  mixer.setTime(Math.min(f.t,Math.max(0,clip.duration-0.00001)));
  scene.updateMatrixWorld(true);
  const root=model.getObjectByName('mixamorigHips')||model.getObjectByName('mixamorig:Hips')||model.getObjectByName('Hips');
  const heading=f.heading??0;model.rotation.y=heading;scene.updateMatrixWorld(true);
  const rootWorld=root.getWorldPosition(new THREE.Vector3()),r0=new THREE.Vector3(...c.rootStart).applyAxisAngle(new THREE.Vector3(0,1,0),heading);
  const pd=projection([rootWorld.x-r0.x,0,rootWorld.z-r0.z],s);
  if(stage){px-=pd.x;py-=pd.y;}
  const aw=m.sw*s,ah=m.sh*s,ax=px+pd.x-aw/2,ay=py+pd.y-.8872*ah,heightFactor=rect.height/768;
  const rw=Math.max(2,Math.round(aw*heightFactor)),rh=Math.max(2,Math.round(ah*heightFactor));
  if(renderer.domElement.width!==rw||renderer.domElement.height!==rh)renderer.setSize(rw,rh,false);
  Object.assign(renderer.domElement.style,{inset:'auto',left:ax*heightFactor+'px',top:ay*heightFactor+'px',width:aw*heightFactor+'px',height:ah*heightFactor+'px',visibility:f.visible?'visible':'hidden'});
  const center=new THREE.Vector3(rootWorld.x,.87,rootWorld.z);
  camera.left=-aw/(2*ppm);camera.right=aw/(2*ppm);camera.top=ah/(2*ppm);camera.bottom=-ah/(2*ppm);camera.position.copy(center).addScaledVector(F,-15);camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  // Clip actor at genuine doorway edges only on the upper route, rather than clipping the whole scene/cart.
  const clipL=f.upper?Math.max(0,(f.upperOnly?upperLeft:.175)*w-ax):0,clipR=f.upper?Math.max(0,ax+aw-(f.upperOnly?upperRight:.825)*w):0,clipT=f.upper?Math.max(0,.36*768-ay):0,clipB=f.upper?Math.max(0,ay+ah-(f.upperOnly?366:.50*768)):0;
  renderer.domElement.style.clipPath=f.upper?'inset('+[clipT,clipR,clipB,clipL].map(n=>n*heightFactor+'px').join(' ')+')':'none';
  rail.style.display=f.upper&&f.visible?'block':'none';
  // The actual original cart is rendered in its own transparent WebGL canvas; when parked, the canvas remains stationary behind the worker.
  const ec=meta['entry-live'],entryAnchorX=slots[0]-projection(ec.delta).x/logicalWidth,entryAnchorY=workY-projection(ec.delta).y;
  const cfidx=f.clip==='entry-live'&&pane===creditsPane?Math.min(ec.cart.length-1,Math.floor(f.t*30)):ec.cart.length-1;
  const cp0=ec.cart[cfidx],cd=projection([cp0[0]-ec.rootStart[0],0,cp0[2]-ec.rootStart[2]],1);
  const cax=entryAnchorX*w+cd.x-m.sw/2,cay=entryAnchorY+cd.y-.8872*m.sh;
  const rectKey=rect.width+'x'+rect.height;if(pane===creditsPane&&(f.clip==='entry-live'||!cartFrozen||rectKey!==cartRectKey)){
   cartModel.position.set(cp0[0],0,cp0[2]);for(const wheel of wheels)wheel.rotation.x=ec.distance[cfidx]/.103;
   const cw=Math.round(m.sw*heightFactor),ch=Math.round(m.sh*heightFactor);if(cartRenderer.domElement.width!==cw||cartRenderer.domElement.height!==ch)cartRenderer.setSize(cw,ch,false);
   Object.assign(cartRenderer.domElement.style,{inset:'auto',left:cax*heightFactor+'px',top:cay*heightFactor+'px',width:m.sw*heightFactor+'px',height:m.sh*heightFactor+'px'});
   const cc=new THREE.Vector3(cp0[0],.87,cp0[2]);cartCamera.left=-m.sw/(2*PPM);cartCamera.right=m.sw/(2*PPM);cartCamera.top=m.sh/(2*PPM);cartCamera.bottom=-m.sh/(2*PPM);cartCamera.position.copy(cc).addScaledVector(F,-15);cartCamera.lookAt(cc);cartCamera.updateProjectionMatrix();cartRenderer.render(cartScene,cartCamera);
   cartFrozen=f.clip!=='entry-live';cartRectKey=rectKey;
  }
  const tt=c.tool?.[Math.min(c.tool.length-1,Math.floor(f.t*30))];tool.visible=!!(tt&&tt[6]&&f.visible);
  if(tool.visible){tool.position.set(tt[0],tt[1],tt[2]).applyAxisAngle(new THREE.Vector3(0,1,0),heading);tool.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(tt[3],tt[4],tt[5]).applyAxisAngle(new THREE.Vector3(0,1,0),heading).normalize());}
  updatePartial();if(f.visible)renderer.render(scene,camera);
  dialog.dataset.r18Action=f.phase;dialog.dataset.r18Clip=f.clip;dialog.dataset.r18PhaseTime=String(f.t);dialog.dataset.r18Room=pane.dataset.room;dialog.dataset.r18Slot=f.slot==null?'':String(f.slot);dialog.dataset.r18Upper=String(!!f.upper);dialog.dataset.r18Visible=String(!!f.visible);dialog.dataset.r18Bones=String(model.getObjectByName('Mesh_0')?.skeleton?.bones?.length??78);dialog.dataset.r18RootX=String((px+pd.x)/w);dialog.dataset.r18RootY=String((py+pd.y)/768);const buttonSize=Math.max(16,aw*.33)*heightFactor;Object.assign(hit.style,{left:(px+pd.x)*heightFactor+'px',top:(py+pd.y-.50*ah)*heightFactor+'px',width:buttonSize+'px',height:(ah*.68*heightFactor)+'px',display:f.visible&&!f.upper?'block':'none'});

 }

 const hit=document.createElement('button');hit.type='button';hit.className='fc-r18-resident-hit';hit.dataset.crew='nadia-r18';hit.setAttribute('aria-label','Nadia Vale, tecnica della centrale');Object.assign(hit.style,{position:'absolute',zIndex:'3',transform:'translate(-50%,-50%)',border:'0',padding:'0',background:'transparent',filter:'none',boxShadow:'none',display:'none'});pane.append(hit);
 const bubble=document.createElement('section');bubble.className='vt-resident-layer vt-centrale-dialogue';bubble.hidden=true;bubble.setAttribute('aria-label','Dialogo con la tecnica della centrale');const sheet=document.createElement('div');sheet.className='vt-resident-speech';const copy=document.createElement('div');copy.className='vt-resident-copy';const title=document.createElement('h3');title.textContent='Nadia Vale';const line=document.createElement('p');const close=document.createElement('button');close.type='button';close.className='vt-resident-next jade-key';close.textContent='Continua';copy.append(title,line,close);sheet.append(copy);bubble.append(sheet);dialog.append(bubble);
 hit.addEventListener('click',()=>{if(dead||hit.style.display==='none')return;line.textContent=pane===creditsPane?'Controllo i depositi dei Crediti Fulmine e monto i nuovi depositi.':'Controllo le celle di Energia Fulmine e il macchinario che le alimenta.';bubble.hidden=false;});close.addEventListener('click',()=>{bubble.hidden=true;last=0;});
 const controller=createCentralPlan({meta,projection,RIGHT,THREE,slots,workY,makeWalkway});let dead=false,raf=0,last=0,frame=null,initialized=false;
 function hide(){renderer.domElement.style.visibility='hidden';hit.style.display='none';rail.style.display='none';partial.style.display='none';dialog.dataset.r18Visible='false'}
 function currentState(){const visible=dialog.querySelector('.fc-pane[aria-hidden=false]');if(!visible)return null;const p=[creditsPane,energyPane];const building=p.find(n=>n.hasAttribute('data-in-lavorazione'));return {visible:visible.dataset.room,building:building?.dataset.room??null,target:building?Math.min(3,(Number(building.dataset.miglioramento)||0)+1):null,ready:dialog.dataset.produzione==='attiva'};}
 function attach(n){if(pane===n)return;pane=n;pane.append(partial,renderer.domElement,hit);bubble.hidden=true;cartFrozen=false;}
 function tick(now){if(dead||!dialog.isConnected)return;if(document.hidden||!bubble.hidden){last=0;raf=requestAnimationFrame(tick);return;}const dt=last?Math.min(.10,(now-last)/1000):0;last=now;const state=currentState();if(!state||!state.ready){hide();raf=requestAnimationFrame(tick);return;}frame=controller.advance(state,dt);const target=frame?.room==='risorsa'?energyPane:creditsPane;if(frame&&state.visible===frame.room){attach(target);if(!initialized){initialized=true;dialog.dataset.r18Ready='true';}renderFrame(frame);}else hide();raf=requestAnimationFrame(tick);}
 raf=requestAnimationFrame(tick);
 function dispose(){if(dead)return;dead=true;dialog.removeEventListener('close',dispose);cancelAnimationFrame(raf);mixer.stopAllAction();for(const obj of [model,cartModel,tool])obj.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];for(const mat of ms){for(const v of Object.values(mat))if(v?.isTexture)v.dispose();mat.dispose();}});env.texture.dispose();ce.texture.dispose();renderer.dispose();cartRenderer.dispose();renderer.forceContextLoss();cartRenderer.forceContextLoss();renderer.domElement.remove();cartRenderer.domElement.remove();partial.remove();rail.remove();hit.remove();bubble.remove();}
 dialog.addEventListener('close',dispose,{once:true});return{update(){},dispose};
}
