// Stage9: a real ancient stone road partially buried by a natural landslide.
// Legendary Squalo del Vuoto's Stone Memory physically guides the many loose
// rocks into downslope scree and restores the displaced original paving stones.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const LANDSLIDE_START_Z=-165,LANDSLIDE_GATE_Z=-176,LANDSLIDE_END_Z=-189;
export function landslideFloor(x,z){
 const c=pathCenterAt(clamp(z,LANDSLIDE_END_Z,LANDSLIDE_START_Z)),d=x-c,seam=clamp((LANDSLIDE_START_Z-z)/2,0,1);
 const cliff=clamp((-d-2.1)/4.8,0,1)*(1.4+1.9*Math.cos(x*.43+z*.38)**2);
 const valley=clamp((d-2.1)/4.2,0,1)*(1.1+.8*Math.sin(x*.33-z*.45)**2);
 return -.14+seam*(cliff-valley);
}
export function landslideMoundHeight(dx,z){
 const q=Math.max(0,1-((dx+.15)/2.65)**2-((z+177.6)/2.40)**2);
 return q**.65*(.78+.28*Math.sin(z*2.2+dx*2.6)**2);
}
export function landslideRockProgress(elapsed,index){return ease(clamp((elapsed-.38-index*.065)/1.92,0,1));}
export function landslideSlabProgress(elapsed,index){return ease(clamp((elapsed-1.25-index*.038)/1.45,0,1));}
export function createLandslideRoad(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=landslideFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,LANDSLIDE_END_Z):h;};
 const group=new T.Group();group.name='Ancient winding road, displaced paving and landslide scree';group.userData.walkSurfaces=[];
 let disposed=false,requested=false,ready=false,mother=null,loading=false,elapsed=0,previous=0,finished=false,lastMound=-1;
 group.userData.physicalCollisionAt=(x,z)=>{if(z>LANDSLIDE_START_Z||z<LANDSLIDE_END_Z)return true;if(Math.abs(x-pathCenterAt(z))>1.62)return false;return control.current.passed.includes('R04')||z>=-175.24;};
 const materials=[],geometries=[],textures=[],roots=[],rubble=[],slabs=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,col,roughness=.85,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),color:col,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const soil=mat('landslide-soil',0xc9b69f),cliff=mat('cave',0xb3a899),paving=mat('ancient-paving',0xd4c8b4,.91),slabMat=mat('ancient-paving',0xd6c6ac,.89,{emissive:0xc7a048,emissiveIntensity:0}),masonry=mat('hydro-masonry',0xbeb4a1);
 const span=secretTerrainSpan(LANDSLIDE_START_Z,LANDSLIDE_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop?8:0});
 const terrain=new T.PlaneGeometry(46,span.length,122,Math.max(72,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);const pa=terrain.attributes.position;
 for(let i=0;i<pa.count;i++){const x=pa.getX(i)+12,z=pa.getZ(i)+span.centerZ;pa.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2.0,z/2.0);}terrain.computeVertexNormals();const land=mesh(terrain,cliff);land.castShadow=false;group.userData.walkSurfaces.push(land);
 const vs=[],uv=[],ix=[],steps=150;for(let i=0;i<=steps;i++){const z=-165-24*i/steps,c=pathCenterAt(z),w=1.65+.11*Math.sin(z*.75);for(const side of [-1,1]){const x=c+side*w;vs.push(x,floorAt(x,z)+.023,z);uv.push(x/2,z/2);}if(i){const k=2*i;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}
 const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(vs,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ribbon.setIndex(ix);ribbon.computeVertexNormals();const road=mesh(ribbon,paving);road.castShadow=false;group.userData.walkSurfaces.push(road);
 // Irregular actual earth mound translated as a mass into the downslope scree,
 // never simply hidden or scaled away. Loose original rock sculptures move too.
 const moundGeo=new T.PlaneGeometry(5.4,4.85,45,44);moundGeo.rotateX(-Math.PI/2);const mp=moundGeo.attributes.position,moundStart=[],moundEnd=[];
 for(let i=0;i<mp.count;i++){const z=mp.getZ(i)-177.6,dx=mp.getX(i),c=pathCenterAt(z),x=c+dx,h=landslideMoundHeight(dx,z),endX=x+4.75;const a=new T.Vector3(x,floorAt(x,z)+h+.035,z),b=new T.Vector3(endX,floorAt(endX,z)+h+.035,z+.18*Math.sin(dx));moundStart.push(a);moundEnd.push(b);mp.setXYZ(i,a.x,a.y,a.z);moundGeo.attributes.uv.setXY(i,x/1.65,z/1.65);}
 moundGeo.computeVertexNormals();const mound=mesh(moundGeo,soil);
 // Actual irregular stone slabs, independent rigid objects with beveled-ish
 // polygon edges, restore to their original slots after the debris clears.
 function stoneSlab(w,l,thick,seed){const v=[],uv=[],ix=[],n=8,shape=[[-.5,-.36],[-.31,-.5],[.35,-.5],[.5,-.27],[.48,.32],[.29,.5],[-.35,.46],[-.5,.19]];for(const y of [-thick,0])for(let k=0;k<n;k++){const [a,b]=shape[k],x=w*a*(1+.06*Math.sin(seed+k)),z=l*b*(1+.06*Math.cos(seed+k*2));v.push(x,y,z);uv.push(x/1.2,z/1.2+y*.4);}for(let k=1;k<n-1;k++){ix.push(0,k+1,k,n,n+k,n+k+1);}for(let k=0;k<n;k++){const j=(k+1)%n;ix.push(k,j,j+n,k,j+n,k+n);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
 for(let row=0;row<7;row++)for(let col=0;col<4;col++){
  const i=row*4+col,z=-175.5-row*.54+(col%2)*.08,c=pathCenterAt(z),x=c+(col-1.5)*.78,target=new T.Vector3(x,floorAt(x,z)+.06,z),start=target.clone();
  start.x+=.22*Math.sin(i*2.3);start.z+=.17*Math.cos(i*.92);start.y+=.10+.18*Math.sin(i*.7)**2;
  const rotation=new T.Euler(.12*Math.sin(i),.30*Math.cos(i*.8),.16*Math.sin(i*1.3)),o=mesh(stoneSlab(.81,.59,.105,i),slabMat);o.position.copy(start);o.rotation.copy(rotation);slabs.push({o,start,target,rotation});
 }
 // Old road retaining masonry and ruined arched stone niches belong to the
 // slope, leaving the actual route and landslide clear.
 for(let z=-166;z>-188.4;z-=.48){if(z<-174.9&&z>-180.4)continue;const x=pathCenterAt(z)+1.87,o=mesh(stoneSlab(.43,.53,.36,z),masonry);o.position.set(x,floorAt(x,z)+.32+.06*Math.sin(z*6),z);o.rotation.y=.14*Math.sin(z*3);}
 for(const z of [-169.7,-184.3]){const cx=pathCenterAt(z)-2.65,base=floorAt(cx,z),points=[];for(let k=0;k<=23;k++){const a=k*Math.PI/23;points.push(new T.Vector3(cx,base+.83+1.07*Math.sin(a),z+.76*Math.cos(a)));}const curve=new T.CatmullRomCurve3(points),o=mesh(new T.TubeGeometry(curve,40,.19,10,false),masonry);for(const sign of [-1,1]){const zz=z+sign*.76,p=mesh(stoneSlab(.43,.44,.92,z),masonry);p.position.set(cx,base+.86,zz);}}
 function requestAssets(){if(requested)return;requested=true;gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;roots.push(f.scene);const b=new T.Box3().setFromObject(f.scene),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  function rockAt(width){const o=new T.Group(),clone=f.scene.clone(true),s=width/Math.max(sz.x,sz.z);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.add(clone);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});group.add(o);return o;}
  // Fourteen real individual rocks cover the route before the action.
  for(let i=0;i<14;i++){const z=-175.5-(i%7)*.52,x=pathCenterAt(z)+(i%2?-.83:.82)+.34*Math.sin(i*1.7),w=.82+(i%5)*.34,o=rockAt(w),start=new T.Vector3(x,floorAt(x,z)+landslideMoundHeight(x-pathCenterAt(z),z)*.68-.05,z),target=new T.Vector3(pathCenterAt(z)+3.9+(i%4)*.72,0,z+.35*Math.sin(i));target.y=floorAt(target.x,target.z)+.12+(i%3)*.06;const rot=new T.Euler(.12*Math.sin(i),i*.61,.18*Math.cos(i)),endRot=new T.Euler(.09*Math.cos(i),i*.61+.65,.24*Math.sin(i));o.position.copy(start);o.rotation.copy(rot);rubble.push({o,start,target,rot,endRot});}
  for(let i=0;i<24;i++){const z=-166-i*.92;if(z<-174.7&&z>-180.4)continue;const side=i%2?-1:1,x=pathCenterAt(z)+side*(3.15+.65*Math.cos(i)),o=rockAt(.85+(i%5)*.42);o.position.set(x,floorAt(x,z)-.12,z);o.rotation.y=i*.91;}
  ready=true;
 });
 gltf.load('/assets/authored-village-props-3d/natural-pilot/oak-lod.glb',f=>{if(disposed)return;roots.push(f.scene);const b=new T.Box3().setFromObject(f.scene),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());for(let i=0;i<8;i++){const z=-167-i*2.5,side=i%2?-1:1,x=pathCenterAt(z)+side*(6.2+.7*Math.sin(i)),w=2.4+(i%3)*.45,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=f.scene.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.14,z);o.rotation.y=i*.7;o.add(clone);group.add(o);}});
 }
 const dustTex=loader.load('/assets/secret-pilgrimage-2475/effects/geothermal-vapour.webp');dustTex.colorSpace=T.SRGBColorSpace;textures.push(dustTex);
 const dustMat=new T.MeshBasicMaterial({map:dustTex,color:0xc7ad87,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.push(dustMat);
 const dustGeo=new T.PlaneGeometry(.9,.85);geometries.push(dustGeo);const dust=new T.InstancedMesh(dustGeo,dustMat,44);dust.frustumCulled=false;dust.instanceMatrix.setUsage(T.DynamicDrawUsage);dust.visible=false;group.add(dust);const dummy=new T.Object3D();
 const memoryLight=new T.PointLight(0xeac483,0,6.5,1.5);group.add(memoryLight);const box=new T.Box3(),origin=new T.Vector3();
 function summon(){loading=true;loadArtModel(T,'mother','R04','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('R04');return;}mother=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.1/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);const x=pathCenterAt(-174.8)+1.05,z=-174.65;a.group.position.set(x-c.x*s,floorAt(x,z)-box.min.y*s+.04,z-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('stone',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('R04');});}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='R04',passed=c.passed.includes('R04');requestAssets();
  if(active&&ready&&!mother&&!loading)summon();if(active&&mother){elapsed+=dt;mother.update(time);}
  const soilQ=passed?1:active&&mother?ease(clamp((elapsed-.45)/2.45,0,1)):0;
  if(Math.abs(soilQ-lastMound)>.001){lastMound=soilQ;for(let i=0;i<mp.count;i++){const a=moundStart[i],b=moundEnd[i];mp.setXYZ(i,a.x+(b.x-a.x)*soilQ,a.y+(b.y-a.y)*soilQ,a.z+(b.z-a.z)*soilQ);}mp.needsUpdate=true;moundGeo.computeVertexNormals();}
  let rocksDone=0,slabsDone=0,rockProgress=0,slabProgress=0;
  for(let i=0;i<rubble.length;i++){const {o,start,target,rot,endRot}=rubble[i],q=passed?1:active&&mother?landslideRockProgress(elapsed,i):0;rockProgress+=q;if(q>=.999)rocksDone++;o.position.copy(start).lerp(target,q);o.position.y+=.55*Math.sin(Math.PI*q);o.rotation.set(rot.x+(endRot.x-rot.x)*q,rot.y+(endRot.y-rot.y)*q,rot.z+(endRot.z-rot.z)*q);}
  for(let i=0;i<slabs.length;i++){const {o,start,target,rotation}=slabs[i],q=passed?1:active&&mother?landslideSlabProgress(elapsed,i):0;slabProgress+=q;if(q>=.999)slabsDone++;o.position.copy(start).lerp(target,q);o.position.y+=.11*Math.sin(Math.PI*q);o.rotation.set(rotation.x*(1-q),rotation.y*(1-q),rotation.z*(1-q));}
  dust.visible=active&&!!mother&&elapsed>.5&&elapsed<3.6;
  if(dust.visible){for(let i=0;i<dust.count;i++){const z=-175.5-(i%12)*.30,x=pathCenterAt(z)+1.1*Math.sin(i)+soilQ*2.6,t=(time*.53+i*.137)%1;dummy.position.set(x+.32*Math.sin(i+t*3),floorAt(x,z)+.2+t*1.55,z);dummy.rotation.set(0,.12*Math.sin(i),0);dummy.scale.set(.7+t*.8,.55+t*.82,1);dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix);}dust.instanceMatrix.needsUpdate=true;}
  const effect=active&&!!mother&&elapsed>.18&&elapsed<3.7;slabMat.emissiveIntensity=effect?.35*(.4+.6*Math.sin(elapsed*3.1)**2):0;memoryLight.intensity=effect?7.2:0;
  if(effect){box.setFromObject(mother.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.75,origin.y+.18);memoryLight.position.copy(origin);}
  if(active&&mother&&ready&&rocksDone===14&&slabsDone===slabs.length&&soilQ>=.999&&elapsed>=3.8&&!finished){finished=true;c.onComplete?.('R04');}
  if(!active&&mother){mother.group.removeFromParent();mother.dispose();mother=null;}
  const progress=Math.min(soilQ,rubble.length?rockProgress/rubble.length:0,slabProgress/slabs.length);
  group.userData.progress=progress;group.userData.rocksDone=rocksDone;group.userData.slabsDone=slabsDone;group.userData.ready=ready;group.userData.motherVisible=!!mother;c.onLandslideState?.({progress,rocksDone,slabsDone,ready,motherVisible:!!mother});
 }
 function disposeRoot(root){const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 return {group,update,dispose(){disposed=true;mother?.dispose();roots.forEach(disposeRoot);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
