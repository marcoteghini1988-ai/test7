// Stage8: a real submerged cavern, continuous physical shore / underwater
// passage / shore. Legendary Manta Ionica controls the deep current and then
// carries the explorer through it. The avatar is hidden only inside transport.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const SUBMERGED_START_Z=-142,SUBMERGED_GATE_Z=-153,SUBMERGED_END_Z=-165;
export const RIDE_START_Z=-152.0,RIDE_END_Z=-163.8;
export function submergedDepth(z){
 const enter=ease(clamp((-151.9-z)/2.25,0,1)),exit=ease(clamp((z+164.0)/1.85,0,1));
 return enter*exit;
}
export function submergedFloor(x,z){
 const c=pathCenterAt(clamp(z,SUBMERGED_END_Z,SUBMERGED_START_Z)),d=Math.abs(x-c),depth=submergedDepth(z);
 const shoulder=clamp((d-2.65)/4.85,0,1)*(1.25+1.65*Math.cos(x*.43+z*.58)**2);
 return -.14-depth*1.62+shoulder*clamp((SUBMERGED_START_Z-z)/2,0,1);
}
export function isSubmergedRide(z){return z<=RIDE_START_Z&&z>=RIDE_END_Z;}
export function submergedTraversal(z,passed,modelReady){
 if(!passed||!modelReady||!isSubmergedRide(z))return null;
 return {mode:'ride',lift:-.12-1.18*submergedDepth(z),avatarVisible:false};
}
export function createSubmergedCavern(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=submergedFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,SUBMERGED_END_Z):h;};
 const group=new T.Group();group.name='Physical shore, deep current cave and landing';group.userData.walkSurfaces=[];
 let disposed=false,requested=false,mother=null,loading=false,elapsed=0,previous=0,finished=false,rockRoot=null,lastPos=null,heading=Math.PI;
 const materials=[],geometries=[],textures=[],roof=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,col,roughness=.79,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),color:col,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const rock=mat('submerged-rock',0xb0c0c2),shoreCliff=mat('cave',0xabb9b6,.91),shore=mat('path',0xb6bfc0,.88),water=mat('submerged-water',0x9fdfe4,.25,{metalness:.10,transparent:true,opacity:.70,depthWrite:false});
 const span=secretTerrainSpan(SUBMERGED_START_Z,SUBMERGED_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop?8:0});
 const terrain=new T.PlaneGeometry(45,span.length,118,Math.max(69,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);
 for(let i=0;i<terrain.attributes.position.count;i++){const p=terrain.attributes.position,x=p.getX(i)-.5,z=p.getZ(i)+span.centerZ;p.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2,z/2);}terrain.computeVertexNormals();const floor=mesh(terrain,shoreCliff);floor.castShadow=false;group.userData.walkSurfaces.push(floor);
 function ribbon(a,b,w,y,m,steps=84){const vs=[],uv=[],ix=[];for(let i=0;i<=steps;i++){const z=a+(b-a)*i/steps,c=pathCenterAt(z),wide=w*.5*(.95+.06*Math.sin(z*.8));for(const side of [-1,1]){const x=c+side*wide;vs.push(x,y(x,z),z);uv.push(x/1.8,z/1.8);}if(i){const k=2*i;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);}
 for(const [a,b] of [[-142,-151.85],[-163.75,-165]]){const o=ribbon(a,b,3.25,(x,z)=>floorAt(x,z)+.025,shore);o.castShadow=false;group.userData.walkSurfaces.push(o);}
 // Water mesh follows the actual lowered cave channel. Only those triangles
 // truly below the water table remain; nothing floats above the beach.
 const waterGeo=new T.PlaneGeometry(5.8,13.2,44,102);waterGeo.rotateX(-Math.PI/2);const wp=waterGeo.attributes.position,wet=[];
 for(let i=0;i<wp.count;i++){const z=wp.getZ(i)-157.7,x=wp.getX(i)+pathCenterAt(clamp(z,-165,-142));wp.setXYZ(i,x,-.28+.015*Math.sin(x*2+z),z);waterGeo.attributes.uv.setXY(i,x/1.65,z/1.65);wet[i]=floorAt(x,z)<-.31;}
 const ix=waterGeo.index.array,kept=[];for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];if(wet[a]&&wet[b]&&wet[c])kept.push(a,b,c);}waterGeo.setIndex(kept);waterGeo.computeVertexNormals();const surface=mesh(waterGeo,water);surface.castShadow=false;surface.receiveShadow=false;surface.renderOrder=4;
 // Geologically sculpted vault sections, with camera-facing cutaway only
 // when necessary to see the physical player/machine. No portal or corridor cubes.
 function vault(z0,z1,amin,amax){const vv=[],uv=[],ids=[],rows=8,n=18;for(let j=0;j<=rows;j++){const z=z0+(z1-z0)*j/rows,c=pathCenterAt(clamp(z,-165,-142)),base=-1.45*submergedDepth(z),wide=3.0+.24*Math.sin(z*.42),h=3.7+.42*Math.cos(z*.38);
  for(let i=0;i<=n;i++){const a=amin+(amax-amin)*i/n,r=.09*Math.sin(i*2.7+j*.82)+.07*Math.cos(i*3.3+j*1.4);const x=c+Math.cos(a)*(wide+r),y=base+Math.sin(a)*(h+r);vv.push(x,y,z);uv.push(a*2,z/2);}}
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const k=j*(n+1)+i;ids.push(k,k+1,k+n+2,k,k+n+2,k+n+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vv,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();const o=mesh(geo,rock);o.castShadow=false;return o;}
 // Natural terrain already forms the side cliffs. Only the authentic
 // overhead rock vault is added; this avoids black planar side flaps occluding
 // the actual transport model under the approved fixed camera.
 for(let z=-152.5;z>-164.0;z-=2.75){const to=Math.max(-164.0,z-2.75);roof.push({mesh:vault(z,to,.42,Math.PI-.42),z:(z+to)*.5});}
 function requestRocks(){if(requested)return;requested=true;gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;rockRoot=f.scene;rockRoot.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.castShadow=true;o.receiveShadow=true;}});
  const b=new T.Box3().setFromObject(rockRoot),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  for(let i=0;i<26;i++){const z=-143.1-i*.80,side=i%2?-1:1,nearGate=Math.abs(z+152)<2.2,x=pathCenterAt(z)+side*((nearGate?3.85:3.45)+.55*Math.cos(i)),w=nearGate?1.0+(i%3)*.27:1.0+(i%5)*.42,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=rockRoot.clone(true);clone.traverse(part=>{if(part.isMesh)part.material=submergedDepth(z)>.20?rock:shoreCliff;});clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.13,z);o.rotation.y=i*.86;o.add(clone);group.add(o);}
 });}
 // Distinct current: actual bubble motion across the submerged opening
 // before R02, then the same water aligns down the cave as the ray swims.
 const bubbleMat=new T.MeshBasicMaterial({color:0xc8f6ff,transparent:true,opacity:.55,depthWrite:false});materials.push(bubbleMat);
 const bubbleGeo=new T.SphereGeometry(.052,8,6);geometries.push(bubbleGeo);const bubbles=new T.InstancedMesh(bubbleGeo,bubbleMat,90);bubbles.frustumCulled=false;bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(bubbles);const dummy=new T.Object3D();
 const currentLight=new T.PointLight(0x54b7ee,3.7,8,1.5);currentLight.position.set(pathCenterAt(-154.2),.70,-154.2);group.add(currentLight);
 const machineLamp=new T.PointLight(0x6ce7ff,0,6.0,1.45);group.add(machineLamp);
 const box=new T.Box3(),center=new T.Vector3();
 function at(record,x,y,z,yaw){record.a.group.position.set(x-record.cx,y+record.by,z-record.cz);record.a.group.rotation.y=yaw;}
 function summon(play){if(loading||mother)return;loading=true;loadArtModel(T,'mother','R02','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('R02');return;}box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.35/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);mother={a,cx:c.x*s,cz:c.z*s,by:-box.min.y*s};group.add(a.group);elapsed=0;finished=false;if(play)triggerExplorationCue('current',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('R02');});}
 function passed(){return control.current.passed.includes('R02');}
 function traversalAt(x,z){return submergedTraversal(z,passed(),!!mother);}
 group.userData.explorationTraversalAt=traversalAt;
 // No entry if an authenticated model is not loaded, including revisiting.
 group.userData.physicalCollisionAt=(x,z)=>!isSubmergedRide(z)||(passed()&&!!mother);
 group.userData.waitingForTransport=(a,b)=>passed()&&loading&&!mother&&!isSubmergedRide(a.z)&&isSubmergedRide(b.z);
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='R02',done=passed();requestRocks();
  const ride=pos&&isSubmergedRide(pos.z)&&done&&!!mother;
  const nearby=pos&&pos.z<-150&&pos.z>-164.8;
  if((active||done)&&!mother&&!loading)summon(active);
  if(active&&mother){elapsed+=dt;mother.a.update(time);}
  const q=done?1:active&&mother?ease(clamp((elapsed-.35)/1.65,0,1)):0;
  water.map.offset.x=time*(.20-.14*q);water.map.offset.y=-time*(.06+.10*q);water.opacity=ride?.24:.70;currentLight.intensity=3.7*(1-.48*q);
  for(let i=0;i<bubbles.count;i++){const phase=(time*(.55-.30*q)+i*.073)%1,z=-153.1-(i%15)*.32,cx=pathCenterAt(z),x0=cx+(phase-.5)*4.2,x1=cx+1.7*Math.sin(i*1.73),x=x0*(1-q)+x1*q,zz=z-q*phase*2.5,depth=submergedDepth(zz),y=-.30-depth*(.45+.42*Math.sin(i*1.9)**2)+.33*phase;dummy.position.set(x,y,zz);dummy.rotation.set(0,0,0);dummy.scale.setScalar(.55+.6*phase);dummy.updateMatrix();bubbles.setMatrixAt(i,dummy.matrix);}bubbles.instanceMatrix.needsUpdate=true;
  if(mother){
   if(ride){const dx=lastPos?pos.x-lastPos.x:0,dz=lastPos?pos.z-lastPos.z:-.01;if(Math.hypot(dx,dz)>.006)heading=Math.atan2(dx,dz);
    const y=-.13-.99*submergedDepth(pos.z),mount=Math.min(ease(clamp((RIDE_START_Z-pos.z)/.62,0,1)),ease(clamp((pos.z-RIDE_END_Z)/.62,0,1)));at(mother,pos.x+1.12*(1-mount),y,pos.z,heading);mother.a.group.visible=true;mother.a.update(time);
   }else if(done&&pos&&pos.z<RIDE_END_Z&&pos.z>-164.55){const land=ease(clamp((RIDE_END_Z-pos.z)/.60,0,1));at(mother,pos.x+1.0*land,-.13,pos.z,heading);mother.a.group.visible=true;mother.a.update(time);
   }else if(active||done&&nearby){const x=pathCenterAt(-151.8)+1.12,z=-151.65;at(mother,x,-.10,z,Math.PI);mother.a.group.visible=pos?.z>=RIDE_START_Z;mother.a.update(time);}
   else mother.a.group.visible=false;
   if(ride||active){box.setFromObject(mother.a.group).getCenter(center);group.worldToLocal(center);center.y+=.30;machineLamp.position.copy(center);machineLamp.intensity=ride?10.0:6.2;}else machineLamp.intensity=0;
  }
  if(active&&mother&&elapsed>=2.05&&!finished){finished=true;c.onComplete?.('R02');}
  for(const p of roof)p.mesh.visible=!(pos&&p.z>=pos.z-2.7&&p.z<=pos.z+13.5);
  const underwater=!!ride&&submergedDepth(pos.z)>.12;group.userData.underwaterActive=underwater;
  group.userData.pilgrimageStage='submerged';group.userData.pilgrimageLight=underwater?{hemi:.84,sun:.46,rim:.48,exposure:1.08,background:'#063047'}:{hemi:1.05,sun:1.65,rim:.22,exposure:.99,background:'#57717b'};
  group.userData.progress=q;group.userData.motherVisible=!!mother&&mother.a.group.visible;group.userData.transportReady=!!mother;group.userData.riding=!!ride;
  c.onSubmergedState?.({progress:q,motherVisible:group.userData.motherVisible,ready:!!mother,riding:!!ride,underwater});
  lastPos=pos?{...pos}:null;
 }
 return {group,update,traversalAt,dispose(){disposed=true;mother?.a.dispose();if(rockRoot){const gs=new Set();rockRoot.traverse(o=>{if(o.geometry)gs.add(o.geometry);});gs.forEach(g=>g.dispose());}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
