// Stage 4: a powerless hydroelectric gate belongs to an actual old station,
// with a natural spillway and physically animated door/wheel/relay nodes.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const HYDRO_GATE_Z=-61,HYDRO_START_Z=-51,HYDRO_END_Z=-72;
export const HYDRO_GATE_X=pathCenterAt(HYDRO_GATE_Z);
export const HYDRO_OPEN_TRAVEL=2.82;
export function hydroGateCrossing(x,z){return z<=-60.3&&z>=-61.75&&Math.abs(x-HYDRO_GATE_X)<=1.36;}
export function hydroFloor(x,z){
 const cx=pathCenterAt(clamp(z,HYDRO_END_Z,HYDRO_START_Z)),dx=x-cx,d=Math.abs(dx);
 const shoulder=clamp((d-1.9)/5,0,1)*(.8+1.5*Math.cos(x*.34+z*.46)**2);
 const stationPad=clamp(((-dx)-2.3)/1.1,0,1)*Math.exp(-Math.pow((z+61)/3.2,8))*Math.exp(-Math.pow((x-(HYDRO_GATE_X-6.2))/4.2,8));
 const basin=clamp(((-dx)-2.5)/1.8,0,1)*Math.exp(-Math.pow((z+55.9)/2.8,6))*Math.exp(-Math.pow((x-(HYDRO_GATE_X-6.2))/4.2,6));
 const seam=clamp((HYDRO_START_Z-z)/2,0,1);
 return -.14+shoulder*(1-stationPad)*(1-basin)*seam-1.62*basin;
}
export function createHydroStation(T,control,{connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=hydroFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,HYDRO_END_Z):h;};
 const group=new T.Group();group.name='Old hydroelectric station and physical relay gate';group.userData.walkSurfaces=[];
 const materials=[],geometries=[],textures=[],roots=[];let assetsRequested=false,disposed=false,station=null,gate=null,wheel=null,relay=null,gateY=0,wheelZ=0,ready=false,model=null,loading=false,elapsed=0,previous=0,finished=false,lastArc=0;
 const texLoader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function mat(name,color,roughness=.92){const map=texLoader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg'),normalMap=texLoader.load('/assets/secret-pilgrimage-2475/materials/'+name+'-normal.png');map.colorSpace=T.SRGBColorSpace;for(const t of[map,normalMap]){t.wrapS=t.wrapT=T.RepeatWrapping;textures.push(t);}const m=new T.MeshStandardMaterial({map,normalMap,color,roughness,side:T.DoubleSide,normalScale:new T.Vector2(.55,.55)});materials.push(m);return m;}
 function material(col,props={}){const m=new T.MeshStandardMaterial({color:col,...props});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const cliff=mat('basalt',0x8b8d83),road=mat('path',0xb0aa90);
 const waterTex=texLoader.load('/assets/secret-pilgrimage-2475/materials/water-river.jpg'),cascadeTex=texLoader.load('/assets/secret-pilgrimage-2475/materials/water-cascade.jpg'),foamTex=texLoader.load('/assets/secret-pilgrimage-2475/effects/geothermal-vapour.webp');
 for(const t of [waterTex,cascadeTex,foamTex]){t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;textures.push(t);}
 const waterMat=material(0xd4e5e5,{map:waterTex,roughness:.30,metalness:.11,side:T.DoubleSide}),cascadeMat=material(0xe4f1ed,{map:cascadeTex,transparent:true,opacity:.91,roughness:.38,depthWrite:false,side:T.DoubleSide});
 const terrain=new T.PlaneGeometry(41,21,108,65);terrain.rotateX(-Math.PI/2);
 for(let i=0;i<terrain.attributes.position.count;i++){const p=terrain.attributes.position,x=p.getX(i)+13,z=p.getZ(i)-61.5;p.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2.1,z/2.1);}
 terrain.computeVertexNormals();const g=mesh(terrain,cliff);g.castShadow=false;group.userData.walkSurfaces.push(g);
 const vs=[],uv=[],ix=[],n=120;for(let i=0;i<=n;i++){const z=-51-21*i/n,c=pathCenterAt(z),w=1.56+.08*Math.sin(z*.77);for(const s of [-1,1]){const x=c+s*w;vs.push(x,floorAt(x,z)+.026,z);uv.push(x/1.9,z/1.9);}if(i){const k=2*i;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}
 const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(vs,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ribbon.setIndex(ix);ribbon.computeVertexNormals();const foot=mesh(ribbon,road);foot.castShadow=false;group.userData.walkSurfaces.push(foot);
 // Real low basin; the pathway remains at walking height.
 const pool=new T.PlaneGeometry(8.1,5.4,48,34);pool.rotateX(-Math.PI/2);
 const poolX=HYDRO_GATE_X-6.2,wet=[];for(let i=0;i<pool.attributes.position.count;i++){const p=pool.attributes.position,x=p.getX(i)+poolX,z=p.getZ(i)-55.9;p.setXYZ(i,x,-.83+.025*Math.cos(x*2+z),z);pool.attributes.uv.setXY(i,x/2,z/1.6);wet[i]=floorAt(x,z)<-.87;}
 // Only triangles genuinely over carved low terrain remain. No floating rectangle.
 const sourceIndex=pool.index.array,kept=[];for(let i=0;i<sourceIndex.length;i+=3){const a=sourceIndex[i],b=sourceIndex[i+1],c=sourceIndex[i+2];if(wet[a]&&wet[b]&&wet[c])kept.push(a,b,c);}pool.setIndex(kept);pool.computeVertexNormals();const poolMesh=mesh(pool,waterMat);poolMesh.castShadow=false;poolMesh.visible=false;
 // Waterfalls descend from the two modeled turbine collars into the basin.
 const sheets=[];
 for(const x of [poolX-1.55,poolX+1.05]){const geo=new T.PlaneGeometry(.84,1.55,11,17);const o=mesh(geo,cascadeMat);o.castShadow=false;o.receiveShadow=false;o.visible=false;sheets.push({x,mesh:o,geo});}
 const foamMat=new T.MeshBasicMaterial({map:foamTex,color:0xd8f1eb,transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide});materials.push(foamMat);
 const foamGeo=new T.PlaneGeometry(.25,.16);foamGeo.rotateX(-Math.PI/2);geometries.push(foamGeo);const foam=new T.InstancedMesh(foamGeo,foamMat,36);foam.frustumCulled=false;foam.instanceMatrix.setUsage(T.DynamicDrawUsage);foam.visible=false;group.add(foam);const d=new T.Object3D();
 // Lazy assets load before entering the station, preserving the continuous scene.
 function requestAssets(){if(assetsRequested)return;assetsRequested=true;
 // Actual authored station sculpture, not a symbolic obstacle.
 gltf.load('/assets/secret-pilgrimage-2475/models/hydro-station.glb',f=>{if(disposed)return;station=f.scene;roots.push(station);station.position.set(HYDRO_GATE_X,-.13,HYDRO_GATE_Z);station.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(station);gate=station.getObjectByName('Floodgate');wheel=station.getObjectByName('ValveWheel');relay=station.getObjectByName('RelayCore');if(!gate||!wheel||!relay){control.current.onFailure?.('N00');return;}gateY=gate.position.y;wheelZ=wheel.rotation.z;ready=true;});
 // Rocks occupy the banks rather than the actual access way.
 gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{if(disposed)return;roots.push(f.scene);const b=new T.Box3().setFromObject(f.scene),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());for(let i=0;i<17;i++){const z=-52-i*1.05;if(z>-64&&z<-54&&i%2)continue;const side=i%2?-1:1,x=pathCenterAt(z)+side*(3.1+.65*Math.cos(i)),w=1.05+(i%4)*.55,scale=w/Math.max(s.x,s.z),o=new T.Group(),clone=f.scene.clone(true);clone.scale.multiplyScalar(scale);clone.position.set(-c.x*scale,-b.min.y*scale,-c.z*scale);o.position.set(x,floorAt(x,z)-.15,z);o.rotation.y=i*.82;o.add(clone);group.add(o);}});}
 const relayLight=new T.PointLight(0x78eaff,0,4.1,1.6);group.add(relayLight);
 const arcMat=new T.MeshBasicMaterial({color:0x77e8ff,transparent:true,opacity:.92,depthWrite:false,toneMapped:false});materials.push(arcMat);
 let arc=null;const source=new T.Vector3(),dest=new T.Vector3(),box=new T.Box3();
 function summon(){loading=true;loadArtModel(T,'mother','N00','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('N00');return;}model=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.05/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);a.group.position.set(pathCenterAt(-59.8)+1.0-c.x*s,-.06-box.min.y*s,-59.3-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('relay',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('N00');});}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='N00',passed=c.passed.includes('N00');if(pos?.z<-34||active)requestAssets();waterTex.offset.x=time*.11;waterTex.offset.y=time*.05;cascadeTex.offset.y=-time*.35;poolMesh.visible=ready;foam.visible=ready;sheets.forEach(x=>x.mesh.visible=ready);
  // Cascade surfaces are volumetric and descend to the same visible basin.
  if(ready)for(const {x,geo} of sheets){for(let i=0;i<geo.attributes.position.count;i++){const p=geo.attributes.position,u=(i%12)/11,v=Math.floor(i/12)/17;p.setXYZ(i,x+(u-.5)*(.86+.35*v),.30-1.2*v+.025*Math.sin(time*7+u*17+v*14),-56.9+v*.82+.045*Math.sin(u*12+v*6+time*5));}geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();}
  if(ready)for(let i=0;i<foam.count;i++){const t=(time*.25+i*.073)%1,x=poolX+(i%2?1.05:-1.55)+.62*Math.sin(i*1.9)+t*.26,z=-55.95+t*2.2;d.position.set(x,-.80,z);d.rotation.y=.3*Math.sin(i);d.scale.set(1+.7*t,1,1+t);d.updateMatrix();foam.setMatrixAt(i,d.matrix);}foam.instanceMatrix.needsUpdate=true;
  if(active&&ready&&!loading&&!model)summon();
  if(active&&model){elapsed+=dt;model.update(time);}
  const progress=passed?1:active&&model?ease(clamp((elapsed-.75)/2.15,0,1)):0;
  if(ready){gate.position.y=gateY+HYDRO_OPEN_TRAVEL*progress;wheel.rotation.z=wheelZ+progress*Math.PI*4;const mats=Array.isArray(relay.material)?relay.material:[relay.material];for(const m of mats)m.emissiveIntensity=(passed?1.1:active&&model?2.2:0.03);relay.getWorldPosition(dest);group.worldToLocal(dest);relayLight.position.copy(dest);relayLight.intensity=passed?2.2:active&&model?4.3:0;}
  const link=active&&model&&ready&&elapsed>.25&&elapsed<2.7;
  if(link&&(!arc||time-lastArc>.12)){lastArc=time;if(arc){arc.geometry.dispose();arc.removeFromParent();}
   box.setFromObject(model.group).getCenter(source);group.worldToLocal(source);source.y=Math.max(.65,source.y);
   const pts=[source.clone()];for(let j=1;j<7;j++){const t=j/7,p=source.clone().lerp(dest,t);p.y+=.10*Math.sin(time*12+j*2.31);p.x+=.14*Math.sin(time*18+j*1.93);pts.push(p);}pts.push(dest.clone());
   const curve=new T.CatmullRomCurve3(pts);arc=new T.Mesh(new T.TubeGeometry(curve,22,.034,6,false),arcMat);group.add(arc);}
  if(arc)arc.visible=!!link;
  if(active&&model&&elapsed>=3.05&&!finished){finished=true;c.onComplete?.('N00');}
  if(!active&&model){model.group.removeFromParent();model.dispose();model=null;}
  group.userData.progress=progress;group.userData.ready=ready;group.userData.motherVisible=!!model;c.onHydroState?.({progress,ready,motherVisible:!!model});
 }
 function disposeRoot(root){const g=new Set(),m=new Set(),t=new Set();root.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(a);for(const v of Object.values(a))if(v?.isTexture)t.add(v);}});g.forEach(x=>x.dispose());m.forEach(x=>x.dispose());t.forEach(x=>x.dispose());}
 return {group,update,dispose(){disposed=true;model?.dispose();arc?.geometry.dispose();geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());roots.forEach(disposeRoot);group.clear();}};
}
