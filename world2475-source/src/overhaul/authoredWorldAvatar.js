import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createWorldAvatar} from './worldAvatar.js';
import {EXPLORER_SPEED,makeExplorerGait} from './explorerLocomotion.js';
import manifest from './authoredWorldAvatarManifest.json' with {type:'json'};

// Keep non-authored legacy avatar selections unchanged until actual replacements exist.
// Known authored ids NEVER substitute a different character on failure.
export function createStageAvatar(T,appearance,onError=()=>{}){
 const def=manifest[appearance];
 if(!def){const legacy=createWorldAvatar(T,appearance);return {...legacy,authored:false,ready:true,worldSpeed:4.5,step(dt,time,speed){legacy.update(time,speed>.012)}};}
 const group=new T.Group();group.name=def.name;let shadow;let mounted=true,mixer,walk,idle,weight=0,model,gait;const explorer=appearance==='male'||appearance==='female';
 if(explorer){const g=new T.CircleGeometry(.28,24),m=new T.MeshBasicMaterial({color:0x000000,opacity:.19,transparent:true,depthWrite:false});shadow=new T.Mesh(g,m);shadow.rotation.x=-Math.PI/2;shadow.position.y=.013;group.add(shadow);}
 const result={group,authored:true,ready:false,worldSpeed:explorer?EXPLORER_SPEED:def.worldSpeed,step(dt,time,speed){
  if(!mixer)return;const scale=Math.max(0,speed/def.worldSpeed);weight+=((speed>.012?1:0)-weight)*(1-Math.exp(-dt*10));walk.setEffectiveWeight(weight);idle.setEffectiveWeight(1-weight);walk.timeScale=explorer?Math.min(1.65,Math.max(.3,speed/1.3)):scale;idle.timeScale=1;mixer.update(dt);if(gait)gait(dt,speed);
 },dispose(){mounted=false;shadow?.geometry.dispose();shadow?.material.dispose();mixer?.stopAllAction();if(model){mixer?.uncacheRoot(model);disposeModel(model);group.remove(model);}}};
 function disposeModel(node){const geos=new Set(),mats=new Set(),tex=new Set();node.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);}});geos.forEach(g=>g.dispose());tex.forEach(t=>t.dispose());mats.forEach(m=>m.dispose());}
 new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(def.url,g=>{
  if(!mounted){disposeModel(g.scene);return;}
  const wc=g.animations.find(c=>/^Walk/i.test(c.name)),ic=g.animations.find(c=>/^Idle/i.test(c.name));if(!wc||!ic){disposeModel(g.scene);onError(new Error('Missing authored gait: '+appearance));return;}
  model=g.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){m.roughness=.9;m.metalness=0;}}});
  group.add(model);mixer=new T.AnimationMixer(model);walk=mixer.clipAction(wc).play();idle=mixer.clipAction(ic).play();walk.setEffectiveWeight(0);idle.setEffectiveWeight(1);mixer.update(.01);if(explorer)gait=makeExplorerGait(T,group,model);result.ready=true;
 },undefined,error=>{if(mounted)onError(error)});return result;
}
