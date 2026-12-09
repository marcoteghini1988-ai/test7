// Stage10: actual wide alpine river between frozen banks. Legendary Nefelarca
// freezes a physical, jagged ice walkway progressively from one bank to the
// other. No existing bridge, no teleport and no mounted avatar.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const FROST_START_Z=-189,FROST_GATE_Z=-200,FROST_END_Z=-212;
export const FROST_BRIDGE_START_Z=-199.25,FROST_BRIDGE_END_Z=-204.75,FROST_SLICES=12;
export function alpineRiverFloor(x,z){
 const c=pathCenterAt(clamp(z,FROST_END_Z,FROST_START_Z)),d=x-c,seam=clamp((FROST_START_Z-z)/2,0,1);
 const cliff=clamp((Math.abs(d)-2.3)/5.0,0,1)*(1.1+1.65*Math.cos(x*.44+z*.39)**2);
 const channel=Math.exp(-Math.pow((z+202.0+d*.14)/2.43,6));
 return -.14+seam*(cliff*(1-.8*channel)-1.65*channel);
}
export function frostBridgeHalfWidth(z){return 1.57+.08*Math.sin(z*2.2)+.055*Math.cos(z*4.8);}
export function frostBridgeCrossing(x,z){return z<=FROST_BRIDGE_START_Z&&z>=FROST_BRIDGE_END_Z&&Math.abs(x-pathCenterAt(z))<=1.27;}
export function frostSliceProgress(elapsed,index){return ease(clamp((elapsed-.34-index*.18)/.62,0,1));}
export function createFrozenRiver(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=alpineRiverFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,FROST_END_Z):h;};
 const group=new T.Group();group.name='Wide alpine river and growing physical frost walkway';group.userData.walkSurfaces=[];
 let disposed=false,requested=false,mother=null,loading=false,elapsed=0,previous=0,finished=false,rockRoot=null;
 const materials=[],geometries=[],textures=[],slices=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name,normal=false){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+(normal?'-normal.png':'.jpg'));t.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,color,roughness=.81,normal=false,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),normalMap:normal?tex(name,true):null,normalScale:new T.Vector2(.52,.52),color,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function mesh(g,m,parent=group){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const snowy=mat('snow-rock',0xe0edf2,.91),road=mat('snow-path',0xc5c9c4,.78),water=mat('water-river',0xc2dce0,.33,false,{metalness:.10}),iceTop=mat('ice',0xe3f0f4,.32,true,{metalness:.05}),iceSide=mat('ice',0x9ac9dd,.28,true,{metalness:.08}),bankIce=mat('ice',0xd4e8ee,.34,true);
 const span=secretTerrainSpan(FROST_START_Z,FROST_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop?8:0});
 const terrain=new T.PlaneGeometry(48,span.length,130,Math.max(69,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);
 for(let i=0;i<terrain.attributes.position.count;i++){const p=terrain.attributes.position,x=p.getX(i)+5,z=p.getZ(i)+span.centerZ;p.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2.0,z/2.0);}terrain.computeVertexNormals();const bank=mesh(terrain,snowy);bank.castShadow=false;group.userData.walkSurfaces.push(bank);
 function ribbon(a,b,w,y,m,steps=95){const vs=[],uv=[],ix=[];for(let i=0;i<=steps;i++){const z=a+(b-a)*i/steps,c=pathCenterAt(z),wide=w*.5*(.96+.06*Math.sin(z*.73));for(const s of [-1,1]){const x=c+s*wide;vs.push(x,y(x,z),z);uv.push(x/1.9,z/1.9);}if(i){const k=i*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);}
 const bankApproachY=(x,z)=>{const base=floorAt(x,z)+.025,t=clamp(z>-202?(FROST_BRIDGE_START_Z+.65-z)/.65:(z-(FROST_BRIDGE_END_Z-.65))/.65,0,1),q=t*t*(3-2*t);return base+(-.104-base)*q;};
 for(const [a,b] of [[-189,FROST_BRIDGE_START_Z],[FROST_BRIDGE_END_Z,-212]]){const path=ribbon(a,b,3.3,bankApproachY,road);path.castShadow=false;group.userData.walkSurfaces.push(path);}
 // Actual flowing, broad water channel clipped to lowered terrain.
 const waterGeo=new T.PlaneGeometry(44,5.4,115,42);waterGeo.rotateX(-Math.PI/2);const wp=waterGeo.attributes.position,wet=[],centerX=pathCenterAt(-202);
 for(let i=0;i<wp.count;i++){const x=wp.getX(i)+centerX,z=wp.getZ(i)-202-(x-centerX)*.14;wp.setXYZ(i,x,-.44+.025*Math.sin(x*2+z*1.8),z);waterGeo.attributes.uv.setXY(i,x/2.0,z/1.5);wet[i]=floorAt(x,z)<-.46;}
 const orig=waterGeo.index.array,kept=[];for(let i=0;i<orig.length;i+=3){const a=orig[i],b=orig[i+1],c=orig[i+2];if(wet[a]&&wet[b]&&wet[c])kept.push(a,b,c);}waterGeo.setIndex(kept);waterGeo.computeVertexNormals();mesh(waterGeo,water).castShadow=false;
 // Permanent irregular frozen edges on the two banks; the water middle
 // remains visibly open before Nefelarca acts.
 for(const sign of [-1,1]){for(let i=0;i<23;i++){const x=centerX-12+i*1.13,z=-202-(x-centerX)*.14+sign*(2.30+.14*Math.sin(i*1.8)),w=.55+.36*Math.sin(i*.73)**2,g=new T.PlaneGeometry(w,.63+.11*Math.cos(i),5,4);g.rotateX(-Math.PI/2);
  for(let j=0;j<g.attributes.position.count;j++){const p=g.attributes.position,xx=x+p.getX(j),zz=z+p.getZ(j);p.setXYZ(j,xx,Math.max(-.40,floorAt(xx,zz)+.036),zz);g.attributes.uv.setXY(j,xx/1.45,zz/1.45);}g.computeVertexNormals();mesh(g,bankIce).castShadow=false;}}
 // Twelve contiguous but naturally irregular ice sections grow with real
 // thickness from water level to the bank-matching walking surface.
 for(let i=0;i<FROST_SLICES;i++){
  const a=FROST_BRIDGE_START_Z+(FROST_BRIDGE_END_Z-FROST_BRIDGE_START_Z)*i/FROST_SLICES,b=FROST_BRIDGE_START_Z+(FROST_BRIDGE_END_Z-FROST_BRIDGE_START_Z)*(i+1)/FROST_SLICES,root=new T.Group();root.position.y=-.44;root.visible=false;group.add(root);
  const v=[],uv=[],idx=[],steps=5;for(let j=0;j<=steps;j++){const z=a+(b-a)*j/steps,c=pathCenterAt(z),w=frostBridgeHalfWidth(z);for(const side of [-1,1]){const x=c+side*w;v.push(x,.34+.018*Math.sin(z*4+x*2),z);uv.push(x/1.35,z/1.35);}if(j){let k=j*2;idx.push(k-2,k-1,k+1,k-2,k+1,k);}}
  const topG=new T.BufferGeometry();topG.setAttribute('position',new T.Float32BufferAttribute(v,3));topG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));topG.setIndex(idx);topG.computeVertexNormals();const top=mesh(topG,iceTop,root);group.userData.walkSurfaces.push(top);
  // Vertical side ice faces join surface to actual water, not a flat decal.
  for(const ss of [-1,1]){const vv=[],uu=[],ii=[];for(let j=0;j<=steps;j++){const z=a+(b-a)*j/steps,c=pathCenterAt(z),x=c+ss*frostBridgeHalfWidth(z);vv.push(x,.34+.018*Math.sin(z*4+x*2),z,x,.015,z);uu.push(z/1.35,.34,z/1.35,.015);if(j){const k=j*2;ii.push(k-2,k-1,k+1,k-2,k+1,k);}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vv,3));g.setAttribute('uv',new T.Float32BufferAttribute(uu,2));g.setIndex(ii);g.computeVertexNormals();mesh(g,iceSide,root);}
  slices.push(root);
 }
 function requestRocks(){if(requested)return;requested=true;gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;rockRoot=f.scene;rockRoot.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.material=snowy;o.castShadow=true;o.receiveShadow=true;}});const b=new T.Box3().setFromObject(rockRoot),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  for(let i=0;i<28;i++){const z=-190-i*.76;if(z>-204.5&&z<-199.8)continue;const side=i%2?-1:1,x=pathCenterAt(z)+side*(3.5+.66*Math.cos(i)),w=1.0+(i%5)*.47,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=rockRoot.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.15,z);o.rotation.y=i*.9;o.add(clone);group.add(o);}
 });}
 // Actual cold mist trails from the authenticated machine along the water
 // leading edge; the ice formation itself is the main visual action.
 const vapour=loader.load('/assets/secret-pilgrimage-2475/effects/geothermal-vapour.webp');vapour.colorSpace=T.SRGBColorSpace;textures.push(vapour);
 const fogMat=new T.MeshBasicMaterial({map:vapour,color:0xc8efff,transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.push(fogMat);
 const fogGeo=new T.PlaneGeometry(.9,.9);geometries.push(fogGeo);const mist=new T.InstancedMesh(fogGeo,fogMat,45);mist.frustumCulled=false;mist.instanceMatrix.setUsage(T.DynamicDrawUsage);mist.visible=false;group.add(mist);const dummy=new T.Object3D();
 const frostLight=new T.PointLight(0xb8e9ff,0,7.0,1.4);group.add(frostLight);const box=new T.Box3(),origin=new T.Vector3();
 group.userData.physicalCollisionAt=(x,z)=>{if(z>FROST_BRIDGE_START_Z||z<FROST_BRIDGE_END_Z)return true;return control.current.passed.includes('E01')&&frostBridgeCrossing(x,z);};
 function summon(){loading=true;loadArtModel(T,'mother','E01','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('E01');return;}mother=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.15/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);const x=pathCenterAt(-198.8)+1.12,z=-198.6;a.group.position.set(x-c.x*s,floorAt(x,z)-box.min.y*s+.04,z-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('freeze',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('E01');});}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='E01',passed=c.passed.includes('E01');requestRocks();
  water.map.offset.x=time*.17;water.map.offset.y=.05*Math.sin(time*.41);
  if(active&&!mother&&!loading)summon();if(active&&mother){elapsed+=dt;mother.update(time);}
  let count=0,total=0;for(let i=0;i<slices.length;i++){const q=passed?1:active&&mother?frostSliceProgress(elapsed,i):0,totalY=Math.max(.015,q);slices[i].visible=q>.015;slices[i].scale.y=totalY;total+=q;if(q>=.999)count++;}
  const progress=total/FROST_SLICES,frontZ=FROST_BRIDGE_START_Z+(FROST_BRIDGE_END_Z-FROST_BRIDGE_START_Z)*progress;
  const effect=active&&!!mother&&elapsed>.16&&elapsed<3.2;mist.visible=effect;frostLight.intensity=effect?8.2:0;
  if(effect){box.setFromObject(mother.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.76,origin.y+.17);frostLight.position.copy(origin);for(let i=0;i<mist.count;i++){const t=(time*.7+i*.133)%1,z=origin.z+(frontZ-origin.z)*t,x=origin.x+(pathCenterAt(clamp(z,-212,-189))-origin.x)*t+.6*Math.sin(i*1.72)*t,y=origin.y+(-.15-origin.y)*t+.36*Math.sin(Math.PI*t);dummy.position.set(x,y,z);dummy.rotation.set(0,.16*Math.sin(i),0);dummy.scale.set(.55+.6*t,.42+.45*t,1);dummy.updateMatrix();mist.setMatrixAt(i,dummy.matrix);}mist.instanceMatrix.needsUpdate=true;}
  if(active&&mother&&count===FROST_SLICES&&elapsed>=3.12&&!finished){finished=true;c.onComplete?.('E01');}
  if(!active&&mother){mother.group.removeFromParent();mother.dispose();mother=null;}
  group.userData.progress=progress;group.userData.frozenSlices=count;group.userData.motherVisible=!!mother;c.onFrostRiverState?.({progress,frozenSlices:count,motherVisible:!!mother});
 }
 return {group,update,dispose(){disposed=true;mother?.dispose();if(rockRoot){const gs=new Set();rockRoot.traverse(o=>{if(o.geometry)gs.add(o.geometry);});gs.forEach(g=>g.dispose());}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
