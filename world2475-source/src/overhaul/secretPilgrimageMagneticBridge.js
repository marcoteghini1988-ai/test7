// Stage7: actual missing bridge sections are separate original GLB objects.
// Legendary Falco Binario magnetically lifts the real metal debris from
// lower natural banks, aligns all four rigid segments, then walking is safe.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const MAGNETIC_START_Z=-118,MAGNETIC_GATE_Z=-130,MAGNETIC_END_Z=-142;
export const MAGNETIC_BRIDGE_Z=-131.05,MAGNETIC_BRIDGE_X=pathCenterAt(MAGNETIC_BRIDGE_Z);
export const MAGNETIC_BRIDGE_YAW=Math.atan2(pathCenterAt(-130)-pathCenterAt(-131),1);
export function magneticRavineFloor(x,z){
 const c=pathCenterAt(clamp(z,MAGNETIC_END_Z,MAGNETIC_START_Z)),d=x-c;
 const cliff=clamp((Math.abs(d)-1.85)/4.2,0,1)*(1.3+1.7*Math.sin(z*.45+x*.49)**2);
 const gorge=Math.exp(-Math.pow((z-MAGNETIC_BRIDGE_Z+d*.34)/1.95,6));
 const seam=clamp((MAGNETIC_START_Z-z)/2,0,1);
 return -.14+seam*(cliff*(1-.85*gorge)-2.40*gorge);
}
export function magneticBridgeCrossing(x,z){
 return z<=-128.15&&z>=-134.05&&Math.abs(x-pathCenterAt(z))<=1.17;
}
export function magneticPieceProgress(elapsed,index){return ease(clamp((elapsed-.45-index*.25)/2.0,0,1));}
export function createMagneticBridgeRavine(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=magneticRavineFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,MAGNETIC_END_Z):h;};
 const group=new T.Group();group.name='Gorge and four physical magnetic bridge segments';group.userData.walkSurfaces=[];group.userData.physicalCollisionAt=(x,z)=>{if(z>-128.15||z<-134.05)return true;if(Math.abs(x-pathCenterAt(z))>1.17)return false;return control.current.passed.includes('R01')?bridgeSeated:z>=-129.70;};
 let disposed=false,requested=false,bridge=null,ready=false,bridgeSeated=false,bridgeLoading=false,model=null,loading=false,elapsed=0,previous=0,finished=false,lastLinks=0;
 const materials=[],geometries=[],textures=[],roots=[],pieces=[],links=[];
 group.userData.waitingForTransport=(a,b)=>control.current.passed.includes('R01')&&(bridgeLoading||ready&&!bridgeSeated)&&!magneticBridgeCrossing(a.x,a.z)&&magneticBridgeCrossing(b.x,b.z);
 const loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,col,roughness=.83,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),color:col,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const cliff=mat('shadow-rock',0xa4a798),path=mat('path',0xb5b09b),river=mat('water-river',0xbadce3,.30,{metalness:.12});
 const span=secretTerrainSpan(MAGNETIC_START_Z,MAGNETIC_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop?8:0});
 const terrain=new T.PlaneGeometry(44,span.length,120,Math.max(72,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);
 for(let i=0;i<terrain.attributes.position.count;i++){const p=terrain.attributes.position,x=p.getX(i)-13,z=p.getZ(i)+span.centerZ;p.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2.0,z/2.0);}terrain.computeVertexNormals();const land=mesh(terrain,cliff);land.castShadow=false;group.userData.walkSurfaces.push(land);
 function ribbon(a,b,w,y,m,steps=100){const vs=[],uv=[],ix=[];for(let i=0;i<=steps;i++){const z=a+(b-a)*i/steps,c=pathCenterAt(z),wide=w*.5;for(const side of [-1,1]){const x=c+side*wide;vs.push(x,y(x,z),z);uv.push(x/2,z/2);}if(i){const k=2*i;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);}
 for(const [a,b] of [[-118,-128.18],[-133.95,-142]]){const o=ribbon(a,b,2.88,(x,z)=>floorAt(x,z)+.024,path);o.castShadow=false;group.userData.walkSurfaces.push(o);}
 // Collision deck exactly matches the authored bridge footprint. Before
 // restoration canonical stage lock prevents any avatar on the missing gap.
 const deckMat=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});materials.push(deckMat);
 const deckSurface=ribbon(-128.15,-134.05,2.50,()=>-.08,deckMat,40);deckSurface.castShadow=false;deckSurface.receiveShadow=false;group.userData.walkSurfaces.push(deckSurface);
 // Actual low flowing stream follows transverse ravine, not a painted band.
 const waterGeo=new T.PlaneGeometry(42,3.2,102,18);waterGeo.rotateX(-Math.PI/2);
 for(let i=0;i<waterGeo.attributes.position.count;i++){const p=waterGeo.attributes.position,x=p.getX(i)+MAGNETIC_BRIDGE_X,z=p.getZ(i)+MAGNETIC_BRIDGE_Z-(x-MAGNETIC_BRIDGE_X)*.34;p.setXYZ(i,x,-1.56+.035*Math.sin(x*1.3+z*3),z);waterGeo.attributes.uv.setXY(i,x/2,z/1.7);}waterGeo.computeVertexNormals();mesh(waterGeo,river).castShadow=false;
 const offsets=[[-3.7,-1.0,.72,.44],[3.30,.35,-.66,-.58],[-3.25,1.35,.91,.35],[3.75,-1.30,-.82,-.40]];
 function requestAssets(){if(requested)return;requested=true;bridgeLoading=true;
  gltf.load('/assets/secret-pilgrimage-2475/models/magnetic-bridge.glb',f=>{bridgeLoading=false;if(disposed)return;bridge=f.scene;roots.push(bridge);bridge.position.set(MAGNETIC_BRIDGE_X,-.08,MAGNETIC_BRIDGE_Z);bridge.rotation.y=MAGNETIC_BRIDGE_YAW;bridge.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(bridge);bridge.updateMatrixWorld(true);
   const root=bridge.getObjectByName('MagneticBridge');if(!root){control.current.onFailure?.('R01');return;}
   for(let i=0;i<4;i++){const node=bridge.getObjectByName('BridgeSegment_0'+i);if(!node){control.current.onFailure?.('R01');return;}
    const target=node.position.clone(),rot=node.rotation.clone(),[dx,dz,rx,rz]=offsets[i],start=target.clone();start.x+=dx;start.z+=dz;
    const point=root.localToWorld(new T.Vector3(start.x,0,start.z));group.worldToLocal(point);start.y=floorAt(point.x,point.z)+.76-bridge.position.y;
    const initialRotation=new T.Euler(rot.x+rx,rot.y+dx*.17,rot.z+rz);
    node.position.copy(start);node.rotation.copy(initialRotation);pieces.push({node,target,rot,start,initialRotation});
   }
   ready=true;
  },undefined,()=>{bridgeLoading=false;control.current.onFailure?.('R01');});
  gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{if(disposed)return;roots.push(f.scene);f.scene.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.material=cliff;o.castShadow=true;o.receiveShadow=true;}});const b=new T.Box3().setFromObject(f.scene),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
   for(let i=0;i<27;i++){const z=-119-i*.80;if(Math.abs(z-MAGNETIC_BRIDGE_Z)<3.2)continue;const side=i%2?-1:1,x=pathCenterAt(z)+side*(3.3+.7*Math.cos(i)),w=1.0+(i%6)*.46,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=f.scene.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.20,z);o.rotation.y=i*.92;o.add(clone);group.add(o);}
  });
 }
 const blueLight=new T.PointLight(0x89d9ff,0,6,1.5);group.add(blueLight);
 const fieldMat=new T.MeshBasicMaterial({color:0x9ce8ff,transparent:true,opacity:.69,depthWrite:false,toneMapped:false});materials.push(fieldMat);
 const box=new T.Box3(),origin=new T.Vector3(),dest=new T.Vector3();
 function summon(){loading=true;loadArtModel(T,'mother','R01','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('R01');return;}model=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.05/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);const x=pathCenterAt(-128.8)+1.12,z=-128.6;a.group.position.set(x-c.x*s,floorAt(x,z)-box.min.y*s+.05,z-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('magnet',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('R01');});}
 function clearLinks(){for(const o of links){o.geometry.dispose();o.removeFromParent();}links.length=0;}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='R01',passed=c.passed.includes('R01');
  requestAssets();river.map.offset.x=time*.14;river.map.offset.y=.03*Math.sin(time*.4);
  if(active&&ready&&!model&&!loading)summon();if(active&&model){elapsed+=dt;model.update(time);}
  let total=0,aligned=0;for(let i=0;i<pieces.length;i++){
   const {node,target,rot,start,initialRotation}=pieces[i],q=passed?1:active&&model?magneticPieceProgress(elapsed,i):0;total+=q;if(q>=.999)aligned++;
   node.position.copy(start).lerp(target,q);node.position.y+=Math.sin(Math.PI*q)*1.85;
   node.rotation.set(initialRotation.x+(rot.x-initialRotation.x)*q,initialRotation.y+(rot.y-initialRotation.y)*q,initialRotation.z+(rot.z-initialRotation.z)*q);
  }
  bridgeSeated=ready&&aligned===4;
  const fieldActive=active&&model&&elapsed>.15&&elapsed<3.25;
  blueLight.intensity=fieldActive?5.7*(.72+.28*Math.sin(elapsed*4)**2):0;
  if(fieldActive){box.setFromObject(model.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.7,origin.y+.16);blueLight.position.copy(origin);
   if(time-lastLinks>.14){lastLinks=time;clearLinks();for(let i=0;i<pieces.length;i++){const q=magneticPieceProgress(elapsed,i);if(q>=.999||q<=.01)continue;pieces[i].node.getWorldPosition(dest);group.worldToLocal(dest);dest.y+=.16;const mid=origin.clone().lerp(dest,.5);mid.y+=.72+.20*i;const curve=new T.QuadraticBezierCurve3(origin.clone(),mid,dest.clone()),o=new T.Mesh(new T.TubeGeometry(curve,18,.024,6,false),fieldMat);group.add(o);links.push(o);}}}
  else if(links.length)clearLinks();
  if(active&&model&&aligned===4&&elapsed>=3.25&&!finished){finished=true;c.onComplete?.('R01');}
  if(!active&&model){model.group.removeFromParent();model.dispose();model=null;}
  const progress=pieces.length?total/pieces.length:0;group.userData.progress=progress;group.userData.aligned=aligned;group.userData.ready=ready;group.userData.motherVisible=!!model;c.onMagnetState?.({progress,aligned,ready,motherVisible:!!model});
 }
 function disposeRoot(root){const g=new Set(),m=new Set(),t=new Set();root.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(a);for(const v of Object.values(a))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>{if(!materials.includes(x))x.dispose();});t.forEach(x=>{if(!textures.includes(x))x.dispose();});}
 return {group,update,dispose(){disposed=true;model?.dispose();clearLinks();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());roots.forEach(disposeRoot);group.clear();}};
}
