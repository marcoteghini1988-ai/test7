import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import meta from './clip-meta.json';
const modelUrl=new URL('./commessa.glb',import.meta.url).href;
const cardUrl=new URL('./carta.webp',import.meta.url).href;
const packUrl=new URL('./pacchetto.webp',import.meta.url).href;
export const W=1983,H=793,P=163,START_X=175,FLOOR_Y=675;
const R=Math.PI;
const rot=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const signOff=(name,yaw)=>rot(meta[name].end[0],-meta[name].end[1],yaw);
const JOBS=[
 {id:'decks',name:'work_table',work:'riordina i mazzi nella teca',role:'Addetta ai mazzi',line:'Qui vedi com’è composto ogni mazzo. Aprilo per guardare le carte prima di acquistarlo.'},
 {id:'packs',name:'documents_take',work:'sistema una confezione',role:'Addetta ai pacchetti',line:'Scegli una busta dallo scaffale. Dopo l’acquisto puoi aprirla qui e vedere le carte, una per una.'},
 {id:'singles',name:'documents_check',work:'ispeziona una carta',role:'Addetta alle carte singole',line:'Qui puoi scegliere una carta precisa. Tocca quella che ti interessa per vederla da vicino e controllare il prezzo.'},
 {id:'swap',name:'work_mid',work:'controlla il lettore delle carte',role:'Tecnica del banco scambi',line:'Inserisci solo i doppioni richiesti. Lo scambio non prende mai l’ultima copia che hai di una carta.'}
];
export function buildClerkRoute(){
 let p=[(START_X-W/2)/P,0],time=0;const route=[],stations={};
 function segment(name,yaw,reverse=false,job=null){
  const delta=signOff(name,yaw),offset=reverse?sub(p,delta):p.slice();
  const length=meta[name].duration;
  route.push({name,yaw,reverse,offset,start:time,end:time+length,job:job?.id??null});
  p=reverse?sub(p,delta):add(p,delta);time+=length;
 }
 const right=R/2,left=3*R/2;
 function stride(heading){
  segment('walk_start',heading);segment('walk_neutral',heading);segment('walk_stop',heading);
 }
 // She works in profile beside the displays, rather than turning her back
 // and obscuring the cards. Work and stride use the identical native neutral pose.
 for(let i=0;i<4;i++){stations[JOBS[i].id]=p.slice();segment(JOBS[i].name,right,false,JOBS[i]);if(i!==3)stride(right);}
 // One recorded half-turn, then three native start/walk/stop sequences on the
 // return route. The inverse half-turn at the start matches its exact source
 // endpoint. Native root displacements close the loop without resetting pixels.
 segment('turn_right_180',right);
 for(let i=0;i<3;i++)stride(left);
 segment('turn_right_180',right,true);
 const start=[(START_X-W/2)/P,0];if(Math.hypot(p[0]-start[0],p[1]-start[1])>1e-5)throw new Error('NPC route does not close');
 return {route,duration:time,stations};
}
export const ROUTE=buildClerkRoute();
export function routeAt(seconds){
 const t=((seconds%ROUTE.duration)+ROUTE.duration)%ROUTE.duration;
 const s=ROUTE.route.find(v=>t<v.end)??ROUTE.route[0];
 const d=Math.min(meta[s.name].duration,Math.max(0,t-s.start));
 return {segment:s,t,local:s.reverse?meta[s.name].duration-d:d,job:s.job?JOBS.find(j=>j.id===s.job):null};
}
const textureLoader=new THREE.TextureLoader();
function texture(url){const t=textureLoader.load(url);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function propMesh(tex,w,h,d){
 const neutral=new THREE.MeshStandardMaterial({color:0x303b43,roughness:.7});
 const front=new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.75});
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[neutral,neutral,neutral,neutral,front,front]);mesh.castShadow=true;return mesh;
}
function makeProp(geometry,material){const p=new THREE.Mesh(geometry,material);p.castShadow=true;return p;}
const origin=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),d=new THREE.Vector3(),e=new THREE.Vector3();
export async function createNativeClerk(canvas,{onContextLost=()=>{},dpr=1}={}){
 let disposed=false;let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});}catch(err){throw new Error('Native clerk WebGL unavailable',{cause:err});}
 renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.setPixelRatio(1);
 const scene=new THREE.Scene();
 const halfW=W/P/2,halfH=H/P/2;
 const camera=new THREE.OrthographicCamera(-halfW,halfW,halfH,-halfH,.01,60);
 const pitch=Math.atan2(1.19,6),targetY=(FLOOR_Y-H/2)/(P*Math.cos(pitch));
 camera.position.set(0,targetY+1.19,6);camera.lookAt(0,targetY,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 scene.add(new THREE.HemisphereLight(0xffeed9,0xb5a089,2.3));scene.add(new THREE.AmbientLight(0xffefda,1.3));
 const sun=new THREE.DirectionalLight(0xffdfa8,2.75);sun.position.set(-5,7,5);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=5;sun.shadow.camera.bottom=-5;sun.shadow.camera.near=.1;sun.shadow.camera.far=25;sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xffeedc,1.65);fill.position.set(3,3,-4);scene.add(fill);const front=new THREE.DirectionalLight(0xffeedc,1.2);front.position.set(0,3,7);scene.add(front);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,20),new THREE.ShadowMaterial({opacity:.25,depthWrite:false}));floor.rotation.x=-Math.PI/2;floor.position.y=.002;floor.receiveShadow=true;scene.add(floor);
 const group=new THREE.Group();scene.add(group);
 const gltf=await new GLTFLoader().loadAsync(modelUrl);
 if(disposed){renderer.dispose();throw new Error('disposed');}
 group.add(gltf.scene);gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});
 const mixer=new THREE.AnimationMixer(gltf.scene);
 const actions=new Map(gltf.animations.map(clip=>{const action=mixer.clipAction(clip);action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;return [clip.name,action];}));
 for(const name of new Set(ROUTE.route.map(s=>s.name)))if(!actions.has(name))throw new Error('Missing native clip '+name);
 const byName=new Map();gltf.scene.traverse(o=>byName.set(o.name.replace(/[^a-zA-Z0-9]/g,''),o));const bone=n=>byName.get(n.replace(/[^a-zA-Z0-9]/g,''));
 const pelvis=bone('Bip01 Pelvis');
 if(!pelvis)throw new Error('Native pelvis missing');
 const bones={};
 for(const side of ['L','R'])for(const part of ['Hand','Finger0','Finger1','Finger2','Finger4','Finger11','Finger21'])bones[side+part]=bone('Bip01 '+side+' '+part);
 const cardTexture=texture(cardUrl),packTexture=texture(packUrl);
 const props={
  decks:propMesh(cardTexture,.10,.138,.016),
  packs:propMesh(packTexture,.097,.142,.017),
  singles:propMesh(cardTexture,.075,.105,.004),
  swap:propMesh(cardTexture,.075,.105,.004)
 };
 for(const p of Object.values(props)){p.visible=false;scene.add(p);}
 const stylus=makeProp(new THREE.CylinderGeometry(.003,.003,.085,6),new THREE.MeshStandardMaterial({color:0x453924,metalness:.5,roughness:.5}));stylus.visible=false;scene.add(stylus);
 // Local hand axis from the actual captured palm, not a guessed wrist rotation.
 // All objects have physical card / pack dimensions in meters.
 function palm(side,p,length){
  const wrist=bones[side+'Hand'],index=bones[side+'Finger1'],middle=bones[side+'Finger2'],little=bones[side+'Finger4'];
  if(!wrist||!index||!middle||!little){p.visible=false;return;}
  wrist.getWorldPosition(a);index.getWorldPosition(b);middle.getWorldPosition(c);little.getWorldPosition(d);
  const up=e.copy(c).sub(a).normalize().clone(),right=b.clone().sub(d).normalize(),normal=new THREE.Vector3().crossVectors(right,up).normalize();right.crossVectors(up,normal).normalize();
  p.position.copy(c).addScaledVector(up,length*.32).addScaledVector(normal,-.007);
  p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,normal));
 }
 let current=null,currentSegment=null;
 function apply(s,t){
  const act=actions.get(s.name);if(current!==act){if(current)current.stop();act.reset().play();current=act;}
  group.position.set(s.offset[0],0,s.offset[1]);group.rotation.y=s.yaw;
  act.paused=false;act.enabled=true;act.time=Math.min(act.getClip().duration,Math.max(0,t));
  mixer.update(0);scene.updateMatrixWorld(true);
  currentSegment=s;
 }
 const tasks={
  decks:{side:'L',pick:346/60,drop:1378/60,length:.138,surfaceY:492,tilt:-.28},
  packs:{side:'L',pick:218/60,drop:293/60,length:.142,surfaceY:500,tilt:0},
  singles:{side:'R',pick:176/60,drop:640/60,length:.105,surfaceY:477,tilt:-.28},
  swap:{side:'R',pick:140/60,drop:850/60,length:.105,surfaceY:459,tilt:0}
 };
 const resting={};
 for(const [id,task] of Object.entries(tasks)){
  const s=ROUTE.route.find(v=>v.job===id);apply(s,task.pick);
  const p=props[id];palm(task.side,p,task.length);
  const screen=p.position.clone().project(camera);
  // Register each sample to an actual physical support: the lower slanted
  // black board, the bottom shelf ledge or the reader intake. Do not leave a
  // world object suspended at the wrist's captured rest point.
  const projectedY=(1-screen.y)*H/2;
  p.position.y+=(projectedY-task.surfaceY)/(P*Math.cos(pitch));
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(task.tilt,0,0));
  resting[id]={p:p.position.clone(),q:q.clone()};

 }
 function hold(id,task,t){
  const p=props[id];p.visible=true;palm(task.side,p,task.length);
  // Return the object to its real initial contact point. Only the small object
  // is aligned in the last moments, never the character's joints or motion.
  const blend=Math.max(1-THREE.MathUtils.smoothstep(t,task.pick,task.pick+.22),THREE.MathUtils.smoothstep(t,task.drop-.22,task.drop));
  p.position.lerp(resting[id].p,blend);p.quaternion.slerp(resting[id].q,blend);
 }
 function objects(s,t){
  for(const [id,p] of Object.entries(props)){
   p.visible=id!=='swap';p.position.copy(resting[id].p);p.quaternion.copy(resting[id].q);
  }
  stylus.visible=false;const task=tasks[s.job];if(!task)return;
  if(t>=task.pick&&t<=task.drop)hold(s.job,task,t);
  
  // Scanner demo: the card is held at the slot for the initial insertion,
  // then disappears into the slot while she uses the native panel gesture.
  // It is returned only when her recorded hand reaches the reader again.
  if(s.job==='swap'){
   const p=props.swap;
   if(t>task.pick+.55&&t<task.drop-.22)p.visible=false;
  }
 }
 function draw(seconds,{render=true,showProps=true}={}){
  if(disposed)return null;
  const phase=routeAt(seconds);apply(phase.segment,phase.local);objects(phase.segment,phase.local);if(!showProps){for(const p of Object.values(props))p.visible=false;stylus.visible=false;}
  if(render)renderer.render(scene,camera);
  pelvis.getWorldPosition(origin);
  const root=origin.clone().project(camera),floorPosition=new THREE.Vector3(origin.x,0,origin.z).project(camera);
  return {x:(root.x+1)/2*100,y:(1-floorPosition.y)/2*100,job:phase.job,segment:phase.segment.name,local:phase.local,root:[origin.x,origin.y,origin.z]};
 }
 function resize(width,height){
  // One model; cap offscreen panorama resolution independently of device DPR.
  const scale=Math.min(1.35,Math.max(.7,dpr),1500/Math.max(1,width));
  renderer.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)),false);
 }
 function dispose(){
  disposed=true;mixer.stopAllAction();scene.traverse(o=>{o.geometry?.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){for(const p of ['map','normalMap','roughnessMap','metalnessMap','alphaMap'])m[p]?.dispose();m.dispose();}}});
  cardTexture.dispose();packTexture.dispose();renderer.dispose();
 }
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();onContextLost();});
 resize(W,H);draw(0);
 return {draw,resize,dispose,scene,camera,renderer,route:ROUTE};
}
