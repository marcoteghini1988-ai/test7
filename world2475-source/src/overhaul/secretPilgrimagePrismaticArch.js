// Stage12: original physical ancient twelve-seal arch. All eleven earlier
// exact abilities are prerequisite; Legendary Arca Astrale aligns twelve
// actual medallions, then real stone leaves slide into pockets. The road
// continues physically to the hidden valley seam, never a portal.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt,prefixLength,PILGRIMAGE_ORDER} from './secretPilgrimageLayout.js';
import {taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const PRISM_START_Z=-239,PRISM_GATE_Z=-252,PRISM_END_Z=-266;
export const FINAL_ARCH_EXIT=Object.freeze({x:6,z:-266});
export const PRISM_GATE_X=pathCenterAt(PRISM_GATE_Z),PRISM_SEALS=12,PRISM_DOOR_TRAVEL=1.92;
export function finalValleyFloor(x,z){
 const c=pathCenterAt(clamp(z,PRISM_END_Z,PRISM_START_Z)),d=Math.abs(x-c),seam=clamp((PRISM_START_Z-z)/2,0,1);
 const shoulder=clamp((d-2.2)/5.3,0,1)*(1.2+1.65*Math.sin(x*.44+z*.36)**2);
 const lush=clamp((-252-z)/7,0,1);return -.14+seam*shoulder*(1-.44*lush);
}
export function canAlignFinalSeals(passed){return prefixLength(passed)===PILGRIMAGE_ORDER.length-1;}
export function finalArchOpen(passed){return prefixLength(passed)===PILGRIMAGE_ORDER.length;}
export function prismSealProgress(elapsed,index){return ease(clamp((elapsed-.35-index*.12)/.75,0,1));}
export function prismDoorProgress(elapsed){return ease(clamp((elapsed-2.43)/.95,0,1));}
export function prismDoorCrossing(x,z){return z<=-251.3&&z>=-252.75&&Math.abs(x-PRISM_GATE_X)<=1.37;}
export function createPrismaticArch(T,control,{standaloneBackdrop=false,connectedNext=false,finalBackdrop=true}={}){
 const floorAt=(x,z)=>{const h=finalValleyFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,PRISM_END_Z):h;};
 const group=new T.Group();group.name='Ancient twelve-seal gateway and physical hidden valley trail';group.userData.walkSurfaces=[];group.userData.finalArchExit=FINAL_ARCH_EXIT;
 let disposed=false,requested=false,gateRoot=null,ready=false,left=null,right=null,leftBase=0,rightBase=0,mother=null,loading=false,elapsed=0,previous=0,finished=false;
 const materials=[],geometries=[],textures=[],roots=[],seals=[],beams=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function texture(url){const t=loader.load(url);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,col,roughness=.85){const m=new T.MeshStandardMaterial({map:texture('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg'),color:col,roughness,side:T.DoubleSide});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const cliff=mat('cave',0xc4b9a8),paving=mat('ancient-paving',0xded0b9);
 const herb=new T.MeshStandardMaterial({map:texture('/assets/authored-village-props/natural-pilot/natural-grass.webp'),color:0xcad9a4,roughness:.94,side:T.DoubleSide});materials.push(herb);
 function terrain(a,b,m){const geo=new T.PlaneGeometry(49,Math.abs(a-b),124,Math.ceil(Math.abs(a-b)*3.6));geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)-2,z=p.getZ(i)+(a+b)*.5;p.setXYZ(i,x,floorAt(x,z),z);geo.attributes.uv.setXY(i,x/2.0,z/2.0);}geo.computeVertexNormals();const o=mesh(geo,m);o.castShadow=false;group.userData.walkSurfaces.push(o);}
 terrain(standaloneBackdrop?-231:-239,-252,cliff);terrain(-252,finalBackdrop?-274:PRISM_END_Z,herb);
 const vs=[],uv=[],ix=[],steps=160;for(let i=0;i<=steps;i++){const z=-239-27*i/steps,c=pathCenterAt(z),w=1.63+.10*Math.sin(z*.7);for(const side of [-1,1]){const x=c+side*w;vs.push(x,floorAt(x,z)+.026,z);uv.push(x/2,z/2);}if(i){const k=i*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}
 const roadG=new T.BufferGeometry();roadG.setAttribute('position',new T.Float32BufferAttribute(vs,3));roadG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));roadG.setIndex(ix);roadG.computeVertexNormals();const road=mesh(roadG,paving);road.castShadow=false;group.userData.walkSurfaces.push(road);
 group.userData.physicalCollisionAt=(x,z)=>{if(z> -251.3||z<-252.75)return true;return finalArchOpen(control.current.passed)&&ready&&prismDoorCrossing(x,z);};
 function requestAssets(){if(requested)return;requested=true;
  gltf.load('/assets/secret-pilgrimage-2475/models/prismatic-arch.glb',f=>{if(disposed)return;gateRoot=f.scene;roots.push(gateRoot);gateRoot.position.set(PRISM_GATE_X,-.13,PRISM_GATE_Z);gateRoot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(gateRoot);
   left=gateRoot.getObjectByName('Door_Left');right=gateRoot.getObjectByName('Door_Right');if(!left||!right){control.current.onFailure?.('L04');return;}leftBase=left.position.x;rightBase=right.position.x;
   for(let i=0;i<PRISM_SEALS;i++){const node=gateRoot.getObjectByName('Seal_'+String(i).padStart(2,'0'));if(!node){control.current.onFailure?.('L04');return;}const target=node.rotation.z,start=target+.38+((i*1.23)%2.1)*(i%2?-1:1),glyph=[];node.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.name?.startsWith('Seal color'))glyph.push(m);});node.rotation.z=start;seals.push({node,start,target,glyph});}
   ready=true;
  });
  gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{if(disposed)return;roots.push(f.scene);const b=new T.Box3().setFromObject(f.scene),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());for(let i=0;i<27;i++){const z=-240-i*.90;if(z<-249.8&&z>-254.2)continue;const side=i%2?-1:1,x=pathCenterAt(z)+side*(3.7+.75*Math.cos(i)),w=1.1+(i%5)*.56,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=f.scene.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.14,z);o.rotation.y=i*.86;o.add(clone);group.add(o);}});
  gltf.load('/assets/authored-village-props-3d/natural-pilot/oak-lod.glb',f=>{if(disposed)return;roots.push(f.scene);const b=new T.Box3().setFromObject(f.scene),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());for(let i=0;i<12;i++){const z=-254.1-i*.95,side=i%2?-1:1,x=pathCenterAt(clamp(z,-266,-239))+side*(4.7+.7*Math.sin(i)),w=2.5+(i%3)*.55,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=f.scene.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.12,z);o.rotation.y=i*.75;o.add(clone);group.add(o);}});
 }
 const colors=[0x77c7ff,0xffa36d,0x95efff,0xb1a0f4,0xd4e8fb,0x83e1ee,0xe2c184,0xa0e4ff,0xb3e39c,0xffe9a4,0xe5ba78,0xf4b8ff];
 const beamMaterials=colors.map(color=>{const m=new T.MeshBasicMaterial({color,transparent:true,opacity:.76,depthWrite:false,toneMapped:false});materials.push(m);return m;});
 const prismLight=new T.PointLight(0xffdfac,0,8.0,1.45);group.add(prismLight);const box=new T.Box3(),origin=new T.Vector3(),dest=new T.Vector3();
 function summon(){loading=true;loadArtModel(T,'mother','L04','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('L04');return;}mother=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.15/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);const x=pathCenterAt(-250.8)+1.15,z=-250.65;a.group.position.set(x-c.x*s,floorAt(x,z)-box.min.y*s+.04,z-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('prism',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('L04');});}
 function clearBeams(){for(const o of beams){o.geometry.dispose();o.removeFromParent();}beams.length=0;}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='L04'&&canAlignFinalSeals(c.passed),opened=finalArchOpen(c.passed);requestAssets();
  if(active&&ready&&!mother&&!loading)summon();if(active&&mother){elapsed+=dt;mother.update(time);}
  let aligned=0,total=0;for(let i=0;i<seals.length;i++){const {node,start,target,glyph}=seals[i],q=opened?1:active&&mother?prismSealProgress(elapsed,i):0;total+=q;if(q>=.999)aligned++;node.rotation.z=start+(target-start)*q;for(const m of glyph)m.emissiveIntensity=.06+2.25*q;}
  const doorQ=opened?1:active&&mother&&aligned===PRISM_SEALS?prismDoorProgress(elapsed):0;if(ready){left.position.x=leftBase-PRISM_DOOR_TRAVEL*doorQ;right.position.x=rightBase+PRISM_DOOR_TRAVEL*doorQ;}
  const effect=active&&!!mother&&ready&&elapsed>.17&&elapsed<2.48;prismLight.intensity=effect?8.0:opened?2.8:0;
  if(effect){box.setFromObject(mother.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.80,origin.y+.20);prismLight.position.copy(origin);
   if(beams.length===0){for(let i=0;i<seals.length;i++){seals[i].node.getWorldPosition(dest);group.worldToLocal(dest);const mid=origin.clone().lerp(dest,.48);mid.y+=.37;const curve=new T.QuadraticBezierCurve3(origin.clone(),mid,dest.clone()),o=new T.Mesh(new T.TubeGeometry(curve,18,.021,6,false),beamMaterials[i]);group.add(o);beams.push(o);}}
   for(let i=0;i<beams.length;i++){const q=prismSealProgress(elapsed,i);beams[i].visible=q>.015&&q<.999;}
  }else if(beams.length)clearBeams();
  if(opened&&ready)prismLight.position.set(PRISM_GATE_X,2.65,PRISM_GATE_Z+.1);
  if(active&&mother&&aligned===PRISM_SEALS&&doorQ>=.999&&elapsed>=3.48&&!finished){finished=true;c.onComplete?.('L04');}
  if(!active&&mother){mother.group.removeFromParent();mother.dispose();mother=null;}
  group.userData.sealsAligned=aligned;group.userData.doorProgress=doorQ;group.userData.progress=.7*(total/PRISM_SEALS)+.3*doorQ;group.userData.ready=ready;group.userData.motherVisible=!!mother;group.userData.finalArchOpen=opened;c.onPrismState?.({progress:group.userData.progress,aligned,doorProgress:doorQ,ready,motherVisible:!!mother,opened});
 }
 function disposeRoot(root){const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 return {group,update,dispose(){disposed=true;mother?.dispose();clearBeams();roots.forEach(disposeRoot);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
