import * as THREE from '../../../../valigia3d/three/build/three.module.js';
import { GLTFLoader } from '../cf225/GLTFLoader.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};

export async function makeMira(doc){
 // One canonical HD character, one rig, clips derived from motion capture and custom IK.
 // No per-frame generative pictures, deformation scaling, or old sprite fallback.
 const canvas=doc.createElement('canvas'),renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(1);renderer.setSize(240,288,false);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-.84,.84,1.008,-1.008,.1,20);camera.position.set(0,1.84,6);camera.lookAt(0,.97,0);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 const hemi=new THREE.HemisphereLight(0xffead5,0x737882,2.1);scene.add(hemi);const key=new THREE.DirectionalLight(0xffede0,3.0);key.position.set(-2.2,3.8,4);scene.add(key);const fill=new THREE.DirectionalLight(0xd0e9fb,.95);fill.position.set(3.2,1.8,1.5);scene.add(fill);const rim=new THREE.DirectionalLight(0xffdba7,1.2);rim.position.set(2.4,4,-3);scene.add(rim);
 const parts=await Promise.all(Array.from({length:6},async(_,i)=>{const u=new URL('../cf228/mira-hd10-'+String(i).padStart(2,'0')+'.bin',import.meta.url);const r=await fetch(u,{cache:'force-cache'});if(!r.ok)throw Error('Mira asset '+i+': '+r.status);return r.arrayBuffer()}));
 const unpacked=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const gltf=await new GLTFLoader().parseAsync(unpacked,new URL('./',import.meta.url).href);
 // Load corrected skeletal clips only. The approved mobile mesh and all materials remain the exact R228 geometry.
 const correction=await new GLTFLoader().loadAsync(new URL('mira-r233-walkspline-clips.glb',import.meta.url).href);
 const byName=new Map(correction.animations.map(c=>[c.name,c]));const tool=await new GLTFLoader().loadAsync(new URL("mira-tool-cmu.glb",import.meta.url).href);if(tool.animations.length!==1||tool.animations[0].name!=="Tool")throw Error("wrong CMU Tool");byName.set("Tool",tool.animations[0]);const fixed=gltf.animations.map(old=>{const c=byName.get(old.name);if(!c||c.tracks.length!==old.tracks.length||!old.tracks.every(t=>c.tracks.some(a=>a.name===t.name)))throw Error('Mira foot-plant clip binding mismatch '+old.name);return c;});gltf.animations=fixed;
 const pivot=new THREE.Group();scene.add(pivot);pivot.add(gltf.scene);let model=gltf.scene;
 const skin=[];model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;skin.push(o);if(o.material&&o.material.isMeshStandardMaterial){o.material.envMapIntensity=.8;}}});
 const mixer=new THREE.AnimationMixer(model),clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]));const actions=Object.fromEntries(gltf.animations.map(c=>{const a=mixer.clipAction(c);a.enabled=true;a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();a.paused=true;a.setEffectiveWeight(0);return[c.name,a]}));
 for(const c of ['Idle','Walk','Push','Release','Work','Tool','TurnLeft','TurnRight'])if(!clips[c])throw Error('Missing native Mira clip '+c);
 const bone=n=>model.getObjectByName('mixamorig:'+n)||model.getObjectByName('mixamorig'+n)||(()=>{let a;model.traverse(o=>{if(o.isBone&&o.name.replace(/[:_]/g,'').endsWith('mixamorig'+n))a=o});return a})();
 const L=bone('LeftHand'),R=bone('RightHand'),LM=bone('LeftHandMiddle1'),RM=bone('RightHandMiddle1');if(!L||!R)throw Error('Mira anatomical wrist joints not found');
 const handPos=(h,m)=>{const a=h.getWorldPosition(new THREE.Vector3()),b=m?.getWorldPosition(new THREE.Vector3());return b?a.lerp(b,.55):a};
 const proj=v=>{const q=v.clone().project(camera);return [(q.x+1)*80,(1-q.y)*96]};
 // Wrench is a true physical prop bound to the gloved palm, not paint pasted over the hand.
 const steel=new THREE.MeshStandardMaterial({color:0xb8c3c0,metalness:.78,roughness:.38}),handleMat=new THREE.MeshStandardMaterial({color:0x46525a,metalness:.6,roughness:.48});
 const wrench=new THREE.Group();scene.add(wrench);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.013,.015,.145,10),handleMat);sh.position.y=.045;wrench.add(sh);const ring=new THREE.Mesh(new THREE.TorusGeometry(.025,.007,8,18),steel);ring.position.y=.128;wrench.add(ring);const tail=new THREE.Mesh(new THREE.SphereGeometry(.014,9,8),steel);tail.position.y=-.027;wrench.add(tail);wrench.visible=false;
 let lastContact=null,grip=null,lastPushPhase=0,lastPaintKey='';
 const hips=bone('Hips'),LF=bone('LeftFoot'),RF=bone('RightFoot'),LT=bone('LeftToeBase'),RT=bone('RightToeBase');
 const bones=[];model.traverse(o=>{if(o.isBone)bones.push(o);});
 const lower=new Set(bones.filter(b=>/(?:Hips|UpLeg|Leg|Foot|ToeBase)$/.test(b.name)));
 const p0=new THREE.Vector3(),p1=new THREE.Vector3(),one=new THREE.Quaternion();
 const gaitBones=['Hips','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot'].map(bone).filter(Boolean);
 const isGait=k=>k==='walk'||k==='push',wrapPhase=x=>((x%1)+1)%1;
 function sampled(kind,phase,face,theta=0){
  phase=clamp(Number.isFinite(phase)?phase:0,0,.999999);face=Number.isFinite(face)?face:0;theta=Number.isFinite(theta)?theta:0;let name=kind==='walk'?'Walk':kind==='push'?'Push':kind==='cart-release'?'Release':kind==='work'?'Work':kind==='tool'?'Tool':kind.startsWith('turn-')?(kind.includes('plus')?'TurnRight':'TurnLeft'):'Idle',weight=0;
  if(kind==='push')lastPushPhase=phase;
  // Release the actual grip at the actual last step, as before. Work and
  // tool contacts retain the original approved clip and fade timing.
  if(kind==='cart-release'){name='Push';weight=smooth(phase);phase=lastPushPhase;}
  if(kind==='work'||kind==='tool')weight=1-smooth(Math.min(phase/.11,(1-phase)/.11));
  // Locomotion and pivot are never arbitrarily mixed with a frozen Idle
  // pose. The motion graph below blends from the last physically seen pose.
  for(const [k,a] of Object.entries(actions)){a.enabled=true;a.setEffectiveWeight(k===name?1-weight:k==='Idle'?weight:0);if(k===name||k==='Idle')a.time=clips[k].duration*(k===name?phase:0);}
  mixer.update(0);pivot.rotation.y=-(face*Math.PI/4+theta);scene.updateMatrixWorld(true);
  return phase;
 }
 function contact(kind,phase){
  const lp=handPos(L,LM),rp=handPos(R,RM);grip=proj(lp.clone().add(rp).multiplyScalar(.5));
  lastContact=proj(lp);wrench.visible=kind==='tool'&&phase>.19&&phase<.83;
  if(wrench.visible){let dir=LM?LM.getWorldPosition(new THREE.Vector3()).sub(L.getWorldPosition(new THREE.Vector3())).normalize():new THREE.Vector3(-1,0,0);wrench.position.copy(lp);wrench.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);wrench.updateMatrixWorld(true);lastContact=proj(wrench.localToWorld(new THREE.Vector3(0,.128,0)));}
  return lastContact;
 }
 function apply(kind,phase,face,theta=0){const actual=sampled(kind,phase,face,theta);return contact(kind,actual);}
 const signature=()=>{
  const foot=[LF,RF].map(o=>pivot.worldToLocal(o.getWorldPosition(new THREE.Vector3())));
  return {foot,q:gaitBones.map(o=>o.quaternion.clone())};
 };
 const phaseCache={walk:[],push:[]};
 function phaseMatch(kind,from){
  let best=0,cost=Infinity;
  for(const q of phaseCache[kind]){
   let d=q.s.foot.reduce((s,p,i)=>s+p.distanceToSquared(from.foot[i])*2.4,0);
   d+=q.s.q.reduce((s,a,i)=>s+(1-Math.abs(a.dot(from.q[i])))*.35,0);
   if(d<cost){best=q.p;cost=d;}
  }
  return best;
 }
 // Capture the previous pose as a relative offset from a newly sampled clip.
 // Its quaternion/translation offsets decay from the *seen* pose; no snap
 // to idle, no phase reset, no interpolation between unrelated drawings.
 let previousKind='',phaseOffset=0,previousInput=null,transition=null,lastActualPhase=0,lastMoment=null,lastRaw=null;
 function transitionFrom(before,ms=235){
  return{age:0,ms,rows:bones.map((b,i)=>({bone:b,lo:lower.has(b),rot:before[i].q.clone().multiply(b.quaternion.clone().invert()).normalize(),pos:before[i].p.clone().sub(b.position)}))};
 }
 function applyTransition(dt,kind,phase){
  if(!transition)return;
  transition.age+=dt;
  const rawFeet=isGait(kind)&&hips&&LF&&RF?[LF,RF].map(o=>o.getWorldPosition(new THREE.Vector3())):null;
  const support=rawFeet?((LT||LF).getWorldPosition(p0).y<=(RT||RF).getWorldPosition(p1).y?0:1):0;
  for(const q of transition.rows){const w=1-smooth(transition.age/(q.lo?145:transition.ms));if(w<=0)continue;
   q.bone.quaternion.premultiply(one.clone().slerp(q.rot,w)).normalize();q.bone.position.addScaledVector(q.pos,w);
  }
  scene.updateMatrixWorld(true);
  // During a matched locomotion entrance, keep the actual supporting boot
  // close to the captured contact rather than allowing a blended leg to drag.
  if(rawFeet&&transition.age<145){const foot=support===0?LF:RF;const cur=foot.getWorldPosition(new THREE.Vector3()),delta=rawFeet[support].clone().sub(cur);
   const max=.055*(1-smooth(transition.age/145));delta.x=clamp(delta.x,-max,max);delta.z=clamp(delta.z,-max,max);delta.y=clamp(delta.y,-.038,.038);
   const parent=hips.parent;if(parent){const from=parent.worldToLocal(cur.clone()),to=parent.worldToLocal(cur.clone().add(delta));hips.position.add(to.sub(from));scene.updateMatrixWorld(true);}
  }
  if(transition.age>=transition.ms)transition=null;
 }
 function graph(kind,input,face,theta,dt,forceReset=false){
  const gait=isGait(kind),reset=gait&&(forceReset||previousKind===kind&&previousInput!==null&&Math.abs(Math.atan2(Math.sin((input-previousInput)*Math.PI*2),Math.cos((input-previousInput)*Math.PI*2)))>Math.PI*.78);
  const changed=kind!==previousKind||reset,before=changed&&previousKind?bones.map(b=>({q:b.quaternion.clone(),p:b.position.clone()})):null;
  if(changed&&gait){const best=previousKind?phaseMatch(kind,signature()):input;phaseOffset=best-input;}
  let q=gait?wrapPhase(input+phaseOffset):input;
  // AnimationMixer may skip unchanged tracks; restore the prior raw sample
  // before requesting a fresh sample so inertial offsets never accumulate.
  if(lastRaw)bones.forEach((b,i)=>{b.quaternion.copy(lastRaw[i].q);b.position.copy(lastRaw[i].p)});
  q=sampled(kind,q,face,theta);lastRaw=bones.map(b=>({q:b.quaternion.clone(),p:b.position.clone()}));
  if(before)transition=transitionFrom(before,kind==='cart-release'?170:235);
  applyTransition(changed?0:dt,kind,q);contact(kind,q);
  previousKind=kind;previousInput=input;lastActualPhase=q;
  return q;
 }
 // Calibrate locks and lever from the exact rendered model. Fixed contact locations on panel, not actor-relative guesses.
 let track=[],bolts=[];for(let i=0;i<19;i++){track.push(apply('work',.29+i*.42/18,3).slice())}bolts.push(apply('tool',.40,3).slice(),apply('tool',.66,3).slice());
 const contacts={work:{first:44,last:108,check:78,track,brace:[]},tool:{first:42,last:141,bolts}};
 for(const kind of ['walk','push'])for(let i=0;i<32;i++){const p=i/32;sampled(kind,p,0);phaseCache[kind].push({p,s:signature()});}
 // Warm all shader variants, including the wrench, before presenting the first frame.
 apply('tool',.5,3);try{if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);}catch{renderer.compile(scene,camera)}renderer.render(scene,camera);apply('idle',0,0);renderer.render(scene,camera);lastPaintKey='';
 return {canvas,contacts,geometry:{triangles:skin.reduce((n,o)=>n+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0)},paint(kind,phase,face,theta=0,settle=0,deltaMs=null,forceReset=false){
  // No redundant draw when a pose is held. Active locomotion uses continuous skeletal interpolation.
  const key=[kind,phase.toFixed(5),face,theta.toFixed(4),settle.toFixed(4)].join(':');
  const now=performance.now(),dt=deltaMs??(lastMoment===null?16:clamp(now-lastMoment,0,120));lastMoment=now;
  if(key!==lastPaintKey||transition){graph(kind,phase,face,theta,dt,forceReset);renderer.render(scene,camera);lastPaintKey=key;}
  return {tip:lastContact?.slice(),grip:grip?.slice(),phase:lastActualPhase,transition:transition?.age??null};
 },profile(){return {triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}},dispose(){mixer.stopAllAction();for(const o of skin){o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){for(const k of Object.keys(m||{})){const t=m[k];if(t?.isTexture)t.dispose();}m?.dispose();}}renderer.dispose();renderer.forceContextLoss();}};
}
