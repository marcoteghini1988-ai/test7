import * as THREE from '../../valigia3d/three/build/three.module.js';
import { GLTFLoader } from '../../fulmine/residenti/arte/cf225/GLTFLoader.js';
// Collaudo only. Meshy 7.5 generated from separate front and rear references; mobile geometry simplified, genuine GLB delivered for review, no edits to the shared Mother/Echo resolvers.
const expected='bd334184af92829a2bc0bd223fa59df9600e9ca062ec63ffd81e2a9839f09631';
export async function makeEclisse(canvas,signal){
 let renderer=null,model=null,disposed=false;
 function dispose(){if(disposed)return;disposed=true;model?.traverse(o=>{if(!o.isMesh)return;o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose();}});renderer?.dispose();signal.removeEventListener('abort',dispose);}
 signal.addEventListener('abort',dispose,{once:true});
 try {
  if(signal.aborted)throw new Error('Arena chiusa');
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.30;
  const parts=await Promise.all(Array.from({length:32},(_,i)=>fetch(new URL('eclisse-meshy-'+String(i).padStart(2,'0')+'.bin',import.meta.url),{signal,cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Modello Eclisse: '+r.status);return r.arrayBuffer()})));
  const bytes=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(bytes.byteLength!==15320408)throw Error('Modello Eclisse: dimensione inattesa');
  if(globalThis.crypto?.subtle){const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');if(hash!==expected)throw Error('Modello Eclisse: dati non corrispondenti');}
  const parsed=await new GLTFLoader().parseAsync(bytes,new URL('./',import.meta.url).href);
  model=parsed.scene;if(disposed||signal.aborted){model.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose();}});throw Error('Arena chiusa');}
  const scene=new THREE.Scene(),pivot=new THREE.Group();scene.add(pivot);pivot.add(model);
  model.updateMatrixWorld(true);
  const a=new THREE.Box3().setFromObject(model),center=a.getCenter(new THREE.Vector3()),min=a.min;
  // Normalize once by actual vertices. Keep a single fixed rigid root and a constant camera.
  model.position.sub(new THREE.Vector3(center.x,min.y,center.z));model.updateMatrixWorld(true);
  let radius=0,height=0,triangles=0;
  const v=new THREE.Vector3();model.traverse(o=>{if(!o.isMesh)return;const pos=o.geometry.attributes.position;triangles+=(o.geometry.index?.count||pos.count)/3;for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);radius=Math.max(radius,Math.hypot(v.x,v.z));height=Math.max(height,v.y);}for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m?.map){m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());m.map.needsUpdate=true;}}});
  const span=Math.max(radius*2/.90,height/.75);
  const camera=new THREE.OrthographicCamera(-span/2,span/2,span/2,-span/2,.01,100);
  const target=new THREE.Vector3(0,span*.38,0);camera.position.copy(target).add(new THREE.Vector3(0,span*.72,span*4));camera.lookAt(target);
  const hemi=new THREE.HemisphereLight(0xfff0db,0x657087,2.4);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffe6c6,3.0);key.position.set(-2,3,4);scene.add(key);
  const fill=new THREE.DirectionalLight(0xd9e8ff,1.45);fill.position.set(3,2,2);scene.add(fill);
  const rim=new THREE.DirectionalLight(0xffd697,1.6);rim.position.set(1,4,-3);scene.add(rim);
  let lastSize=0,lastYaw=NaN;
  function paint(yaw=0){if(disposed)return;const px=Math.max(280,Math.min(800,Math.round((canvas.clientWidth||420)*Math.min(2,window.devicePixelRatio||1))));if(lastSize!==px){renderer.setPixelRatio(1);renderer.setSize(px,px,false);lastSize=px;lastYaw=NaN;}
   const y=((yaw%360)+360)%360;if(lastYaw===y)return;lastYaw=y;
   pivot.rotation.y=THREE.MathUtils.degToRad(y);renderer.render(scene,camera);
   canvas.dataset.eclisseTriangles=String(triangles);canvas.dataset.eclisseAsset=expected;canvas.dataset.eclisseReady='true';canvas.dataset.yaw=y.toFixed(2);
  }
  paint(0);
  return Object.freeze({paint,dispose,triangles});
 }catch(e){dispose();throw e;}
}
