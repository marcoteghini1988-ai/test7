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
 const correction=await new GLTFLoader().loadAsync(new URL('mira-hd11-clips.glb',import.meta.url).href);
 const byName=new Map(correction.animations.map(c=>[c.name,c]));const fixed=gltf.animations.map(old=>{const c=byName.get(old.name);if(!c||c.tracks.length!==old.tracks.length||!old.tracks.every(t=>c.tracks.some(a=>a.name===t.name)))throw Error('Mira foot-plant clip binding mismatch '+old.name);return c;});gltf.animations=fixed;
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
 function apply(kind,phase,face,theta=0,settle=0){
  phase=clamp(phase,0,.999999);let name=kind==='walk'?'Walk':kind==='push'?'Push':kind==='cart-release'?'Release':kind==='work'?'Work':kind==='tool'?'Tool':kind.startsWith('turn-')?(kind.includes('plus')?'TurnRight':'TurnLeft'):'Idle';
  let weight=kind==='walk'||kind.startsWith('turn-')?smooth(settle):0;
  if(kind==='push')lastPushPhase=phase;
  if(kind==='cart-release'){name='Push';weight=smooth(phase);phase=lastPushPhase;}
  if(kind==='work'||kind==='tool')weight=1-smooth(Math.min(phase/.11,(1-phase)/.11));
  for(const [k,a] of Object.entries(actions)){a.enabled=true;a.setEffectiveWeight(k===name?1-weight:k==='Idle'?weight:0);if(k===name||k==='Idle')a.time=clips[k].duration*(k===name?phase:0);}
  mixer.update(0);pivot.rotation.y=-(face*Math.PI/4+theta);scene.updateMatrixWorld(true);
  // Use sole plane/actual composition: static root at native route coordinates.
  const lp=handPos(L,LM),rp=handPos(R,RM);grip=proj(lp.clone().add(rp).multiplyScalar(.5));
  lastContact=proj(lp);wrench.visible=kind==='tool'&&phase>.19&&phase<.83;
  if(wrench.visible){let dir=LM?LM.getWorldPosition(new THREE.Vector3()).sub(L.getWorldPosition(new THREE.Vector3())).normalize():new THREE.Vector3(-1,0,0);wrench.position.copy(lp);wrench.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);wrench.updateMatrixWorld(true);lastContact=proj(wrench.localToWorld(new THREE.Vector3(0,.128,0)));}
  return lastContact;
 }
 // Calibrate locks and lever from the exact rendered model. Fixed contact locations on panel, not actor-relative guesses.
 let track=[],bolts=[];for(let i=0;i<19;i++){track.push(apply('work',.29+i*.42/18,3).slice())}bolts.push(apply('tool',.40,3).slice(),apply('tool',.66,3).slice());
 const contacts={work:{first:44,last:108,check:78,track,brace:[]},tool:{first:42,last:141,bolts}};
 // Warm all shader variants, including the wrench, before presenting the first frame.
 apply('tool',.5,3);try{if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);}catch{renderer.compile(scene,camera)}renderer.render(scene,camera);apply('idle',0,0);renderer.render(scene,camera);lastPaintKey='';
 return {canvas,contacts,geometry:{triangles:skin.reduce((n,o)=>n+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0)},paint(kind,phase,face,theta=0,settle=0){
  // No redundant draw when a pose is held. Active locomotion uses continuous skeletal interpolation.
  const key=[kind,phase.toFixed(5),face,theta.toFixed(4),settle.toFixed(4)].join(':');
  if(key!==lastPaintKey){apply(kind,phase,face,theta,settle);renderer.render(scene,camera);lastPaintKey=key;}
  return {tip:lastContact?.slice(),grip:grip?.slice()};
 },profile(){return {triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}},dispose(){mixer.stopAllAction();for(const o of skin){o.geometry?.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){for(const k of Object.keys(m||{})){const t=m[k];if(t?.isTexture)t.dispose();}m?.dispose();}}renderer.dispose();renderer.forceContextLoss();}};
}
