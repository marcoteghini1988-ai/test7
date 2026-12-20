import {
 WebGLRenderer, Scene, PerspectiveCamera, Group, Box3, Vector3, Color,
 HemisphereLight, DirectionalLight, Mesh, PlaneGeometry, ShadowMaterial,
 PCFShadowMap, NeutralToneMapping, SRGBColorSpace
} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {AnimationMixer} from 'three';

// Matches the orbit projector's eye/altitude/vanishing point.
// Both authored meshes stand inside those floor coordinates, not screen anchors.
const floorDepth={soreno:-.62,voltillery:-.75};
const source=(base,file)=>new URL(file,base).href;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function makeEncounter(canvas,base,signal){
 let renderer=null,frame=0,running=false,disposed=false,last=0,painted=false;
 const abort=()=>{disposed=true;cancelAnimationFrame(frame);renderer?.dispose();};
 signal.addEventListener('abort',abort,{once:true});
 try {
  renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0,0);renderer.outputColorSpace=SRGBColorSpace;
  renderer.toneMapping=NeutralToneMapping;renderer.toneMappingExposure=1.04;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=PCFShadowMap;
 }catch(err){
  signal.removeEventListener('abort',abort);throw err;
 }
 const scene=new Scene(),camera=new PerspectiveCamera(55,1,.04,8);
 camera.position.set(0,.71,.84); // looks at -Z; model coordinates below
 const fill=new HemisphereLight('#cadeff','#635344',1.45);
 const key=new DirectionalLight('#ffe3b9',2.45);key.position.set(-.65,1.05,-1.23);
 key.target.position.set(0,0,-.8);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-.54,right:.54,top:.54,bottom:-.54,near:.05,far:2.8});
 key.shadow.mapSize.set(512,512);key.shadow.normalBias=.0013;key.shadow.bias=-.0002;
 const rim=new DirectionalLight('#8fcfff',1.32);rim.position.set(.9,.53,.2);
 scene.add(fill,key,key.target,rim);
 const floor=new Mesh(new PlaneGeometry(1.48,.78),new ShadowMaterial({color:new Color('#131521'),opacity:.43,depthWrite:false}));
 floor.rotation.x=-Math.PI/2;floor.position.set(0,.001,-.73);floor.receiveShadow=true;scene.add(floor);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 let mixers=[];
 try{
  const results=await Promise.all([
   ['soreno.glb',-.197,0,floorDepth.soreno,.174,.18,false],
   ['voltillery.glb',.156,.027,floorDepth.voltillery,.085,-.37,true]
  ].map(async ([file,x,y,z,height,angle,hover])=>{
   const gltf=await loader.loadAsync(source(base,file));
   if(disposed||signal.aborted){disposeAsset(gltf.scene);return null;}
   const sceneRoot=gltf.scene;sceneRoot.updateMatrixWorld(true);
   const bounds=new Box3().setFromObject(sceneRoot),size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3());
   if(bounds.isEmpty()||!Number.isFinite(size.y)||size.y<=.001||size.z<=.001)throw Error('Modello senza volume: '+file);
   const root=new Group(),aligned=new Group();
   const scale=hover ? .29/size.x : height/size.y;
   root.position.set(x,y,z);root.rotation.y=angle;aligned.scale.setScalar(scale);
   const offset=new Group();offset.position.set(-center.x,-bounds.min.y,-center.z);offset.add(sceneRoot);
   aligned.add(offset);root.add(aligned);
   sceneRoot.traverse(obj=>{
    if(!obj.isMesh)return;
    obj.castShadow=true;obj.receiveShadow=true;obj.frustumCulled=false;
    if(!hover)for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){
     if(m?.emissive&&m.map){m.emissive.set('#fff3dc');m.emissiveMap=m.map;m.emissiveIntensity=.33;}
    }
   });
   const clip=gltf.animations.find(a=>/^(idle|voltillery)/i.test(a.name));
   const mixer=clip?new AnimationMixer(sceneRoot):null;
   if(mixer)mixer.clipAction(clip).play();
   scene.add(root);
   return {root,mixer,hover,angle,y};
  }));
  if(disposed||signal.aborted)throw new DOMException('Arena closed','AbortError');
  mixers=results.filter(Boolean);
 }catch(err){dispose();throw err;}

 function resize(width,height,ratio){
  if(disposed||!width||!height)return;
  const focal=Math.max(height*.59,width*.41);
  camera.aspect=width/height;
  camera.fov=2*Math.atan(height/(2*focal))*180/Math.PI;
  camera.setViewOffset(width,height,0,height*.285,width,height);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.6,ratio));
  renderer.setSize(width,height,false);
  draw();
 }
 function draw(){
  if(disposed)return;
  renderer.render(scene,camera);
  if(!painted){painted=true;canvas.dataset.rendered='true';}
 }
 let time=0;
 function tick(timestamp){
  frame=0;if(!running||disposed)return;
  if(last&&timestamp-last<30){frame=requestAnimationFrame(tick);return;}
  const dt=last?Math.min(.05,(timestamp-last)*.001):0;last=timestamp;time+=dt;
  for(const entry of mixers){
   entry.mixer?.update(dt);
   if(entry.hover){
    entry.root.position.y=entry.y+.003*Math.sin(time*1.35);
    entry.root.rotation.y=entry.angle+.085*Math.sin(time*.67);
   }
  }
  draw();frame=requestAnimationFrame(tick);
 }
 function visible(on){
  if(disposed||running===on&&!!frame===!!(on&&!reduced()))return;
  running=on;last=0;
  if(frame){cancelAnimationFrame(frame);frame=0;}
  if(on){draw();if(!reduced())frame=requestAnimationFrame(tick);}
 }
 function dispose(){
  signal.removeEventListener('abort',abort);
  cancelAnimationFrame(frame);frame=0;running=false;disposed=true;
  for(const e of mixers)e.mixer?.stopAllAction();
  disposeAsset(scene);key.shadow.dispose();renderer?.dispose();
 }
 function bossTarget(width,height){
  const root=mixers[0]?.root;if(!root||disposed)return null;
  const px=(dy)=>new Vector3(root.position.x,dy,root.position.z).project(camera);
  const head=px(.174),feet=px(0);
  const marginHeight=Math.max(44,Math.abs(head.y-feet.y)*height/2+12);
  return {x:(head.x+1)*width/2,y:(2-head.y-feet.y)*height/4,width:44,height:marginHeight};
 }
 return Object.freeze({resize,visible,dispose,bossTarget});
}
function disposeAsset(root){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 root.traverse(obj=>{
  if(obj.geometry)geometries.add(obj.geometry);
  for(const m of (Array.isArray(obj.material)?obj.material:[obj.material]))if(m){
   materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
  }
  if(obj.skeleton?.boneTexture)textures.add(obj.skeleton.boneTexture);
 });
 for(const x of textures){x.dispose();x.source?.data?.close?.();}
 for(const x of materials)x.dispose();
 for(const x of geometries)x.dispose();
}
