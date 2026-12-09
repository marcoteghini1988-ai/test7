import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';
import {PILGRIMAGE_STAGES,pathCenterAt,stageAt} from './secretPilgrimageLayout.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {createGeothermalValley} from './secretPilgrimageGeothermal.js';
import {createHydroStation} from './secretPilgrimageHydro.js';
import {createIcyMountain} from './secretPilgrimageIce.js';
import {createSecretEnvironmentPool,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const rockUrl='/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=x=>x*x*(3-2*x);
const pathX=z=>pathCenterAt(clamp(z,-28,12))??0;
const gate=PILGRIMAGE_STAGES[0],lightGate=PILGRIMAGE_STAGES[1];
const blockX=pathX(gate.gateZ);
export const FIRST_BOULDER_CENTER=Object.freeze({x:blockX,z:gate.gateZ});
export const FIRST_PILGRIMAGE_BOUNDS=Object.freeze({minX:-13,maxX:23,minZ:-94,maxZ:12});
export const FIRST_CAVE_EXIT={x:pathX(-27.2),z:-27.2};
// Embedded mode: the caller owns/positions the courtyard scene and its actual
// rock. This world borrows that rock for the physical push without reparenting
// or disposing it. Local path coordinates remain identical to standalone.
export function createSecretPilgrimageFirstWorld(T,control,{embeddedStart=null,streaming=false,additionalEnvironments=[]}={}){
 const entryMaxZ=embeddedStart?clamp(embeddedStart.clipBeforeZ??-4,-27.9,12):32;
 const shiftDistance=embeddedStart?.shiftDistance??4.9,pushHalfWidth=embeddedStart?.halfWidth??2.0;
 const group=new T.Group();group.name='Continuous rockfall, cave, geothermal valley and hydroelectric station';group.userData.walkSurfaces=[];
 const entryEnvironment=new T.Group();entryEnvironment.name='Clipped rockfall and cave environment';entryEnvironment.visible=!embeddedStart;group.add(entryEnvironment);
 const materials=[],geometries=[],textures=[],roots=[],rocks=[],roof=[];let disposed=false;
 const tex=(name,normal=false)=>{const t=new T.TextureLoader().load('/assets/secret-pilgrimage-2475/materials/'+name+(normal?'-normal.png':'.jpg'));t.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;};
 const mat=(name,color,rough=.92)=>{const m=new T.MeshStandardMaterial({map:tex(name),normalMap:tex(name,true),normalScale:new T.Vector2(.62,.62),color,roughness:rough,side:T.DoubleSide});materials.push(m);return m;};
 const rockMat=mat('cave',0xaaa59a),floorMat=mat('path',0xc9c2ad),darkRock=mat('cave',0x6b6a62),caveFloor=mat('path',0x9e9b94);
 const rockShade=mat('basalt',0x958d7d);
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;entryEnvironment.add(o);return o;}
 // Ground is a continuous, asymmetric carved landscape, with a flat navigable
 // ribbon and high rock walls outside the collision boundary.
 function terrainY(x,z){const s=stageAt(clamp(z,-28,12)),p=pathX(z),d=Math.abs(x-p),half=(s?.width??3.2)*.5;
  const pocket=z>0&&z<6&&x<p?2.5*Math.sin(Math.PI*clamp(z/6,0,1)):0;
  const rise=clamp((d-half-pocket)/3.6,0,1);const h=-.14+rise*(2.6+.7*Math.sin(z*.66+x*.4)+.55*Math.cos(z*.23-x*.81));return additionalEnvironments.length?taperConnectedTerrainEnd(h,z,-28):h;
 }
 const tg=new T.PlaneGeometry(52,entryMaxZ+28,120,Math.max(60,Math.ceil((entryMaxZ+28)*2.5)));tg.rotateX(-Math.PI/2);const a=tg.attributes.position,uv=tg.attributes.uv;
 for(let i=0;i<a.count;i++){const x=a.getX(i)-2,z=a.getZ(i)+(entryMaxZ-28)/2;a.setX(i,x);a.setZ(i,z);a.setY(i,terrainY(x,z));uv.setXY(i,x/2.1,z/2.1);}
 tg.computeVertexNormals();const land=mesh(tg,rockMat);land.castShadow=false;group.userData.walkSurfaces.push(land);
 function ribbon(z0,z1,width,m){const vs=[],uvs=[],ix=[],n=Math.ceil(Math.abs(z1-z0)/.24);for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,x=pathX(z),w=width*.5*(.94+.05*Math.sin(z*.53)+.03*Math.sin(z*1.26));for(const side of [-1,1]){const px=x+side*w;vs.push(px,terrainY(px,z)+.025,z);uvs.push(px/1.9,z/1.9);}if(i){let k=i*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(ix);g.computeVertexNormals();const o=mesh(g,m);o.castShadow=false;group.userData.walkSurfaces.push(o);}
 if(entryMaxZ>-4)ribbon(Math.min(12,entryMaxZ),-4,3.2,floorMat);ribbon(Math.min(-4,entryMaxZ),-28,4.07,caveFloor);
 // Exact existing stage factories, optional lazy candidate. The default
 // eager mode preserves existing verified embedded/composite behavior.
 const environmentSpecs=[
  {shipId:'C02',name:'geothermal',startZ:-28,endZ:-51,showBeforeZ:-23,factory:(T,c)=>createGeothermalValley(T,c,{connectedNext:additionalEnvironments.length>0})},
  {shipId:'N00',name:'hydro',startZ:-51,endZ:-72,showBeforeZ:-34,factory:(T,c)=>createHydroStation(T,c,{connectedNext:additionalEnvironments.length>0})},
  {shipId:'C01',name:'ice',startZ:-72,endZ:-94,showBeforeZ:-58,factory:(T,c)=>createIcyMountain(T,c,{connectedNext:additionalEnvironments.length>0})},
  ...additionalEnvironments
 ];
 const pool=createSecretEnvironmentPool(environmentSpecs,{lazy:streaming,create:spec=>spec.factory(T,control),
  attach(w){w.group.visible=false;group.add(w.group);group.userData.walkSurfaces.push(...w.group.userData.walkSurfaces);},
  detach(w){const set=new Set(w.group.userData.walkSurfaces);group.userData.walkSurfaces=group.userData.walkSurfaces.filter(o=>!set.has(o));w.group.removeFromParent();w.dispose();}
 });
 let nearbyEnvironments=[];
 function atEnvironment(z){return nearbyEnvironments.find(e=>z<=e.spec.startZ&&z>=e.spec.endZ)||null;}
 // Optional owned stage physics/transport, in secret-local coordinates.
 // Existing first-five modules do not change their previous default rules.
 group.userData.physicalCollisionAt=(x,z)=>{
   const spec=environmentSpecs.find(e=>z<=e.startZ&&z>=e.endZ);if(!spec)return true;
   const e=nearbyEnvironments.find(q=>q.spec.shipId===spec.shipId);
   if(streaming&&!e)return false;
   return e?.world.group.userData.physicalCollisionAt?.(x,z)!==false;
 };
 group.userData.explorationTraversalAt=(x,z)=>atEnvironment(z)?.world.group.userData.explorationTraversalAt?.(x,z)||null;
 group.userData.waitingForTransport=(a,b)=>atEnvironment(b.z)?.world.group.userData.waitingForTransport?.(a,b)===true;
 // Geological vault: irregular cross-sections with varied width and height,
 // rock shelf detail and side walls. Roof portions cut away only when they
 // would occlude the character from the fixed camera; the rest stays solid.
 function tunnelSegment(z0,z1,amin,amax,m){const n=10,r=16,verts=[],uvs=[],ix=[];
  for(let j=0;j<=n;j++){const z=z0+(z1-z0)*j/n,cx=pathX(z),wide=2.70+.22*Math.sin(z*.49),h=4.2+.5*Math.cos(z*.39);
   for(let i=0;i<=r;i++){const angle=amin+(amax-amin)*i/r,ir=.16*Math.sin(i*2.7+j*.82+z*.17)+.10*Math.cos(i*4.31+j*1.7);
    const x=cx+Math.cos(angle)*(wide+ir),y=.02+Math.sin(angle)*(h+ir)+.10*Math.sin(z*.9+i*.46);verts.push(x,y,z);uvs.push(angle*2.2,z/2.1);}
  }
  for(let j=0;j<n;j++)for(let i=0;i<r;i++){let k=j*(r+1)+i;ix.push(k,k+1,k+r+2,k,k+r+2,k+r+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);
 }
 for(let z=Math.min(4,entryMaxZ);z>-28;z-=3.2){const to=Math.max(-28,z-3.2);tunnelSegment(z,to,0,.53,darkRock);tunnelSegment(z,to,Math.PI-.53,Math.PI,darkRock);const top=tunnelSegment(z,to,.53,Math.PI-.53,darkRock);roof.push({mesh:top,z:(z+to)/2});}
 // A real volumetric boulder and other individually placed rocks. The main
 // boulder is deliberately a scaled authored sculpture, never a painted plane.
 let boulder=null,boulderReady=false,rockRoot=null,boulderOrigin=null;
 function claimBoulder(actual){if(!actual||actual===boulder)return;boulder=actual;boulderReady=true;boulderOrigin={x:actual.position.x,rotationZ:actual.rotation.z};}
 function moveBoulder(q){if(!boulderReady||!boulderOrigin)return;boulder.position.x=boulderOrigin.x-shiftDistance*q;boulder.rotation.z=boulderOrigin.rotationZ+.72*q;group.userData.boulderDisplacement=shiftDistance*q;}
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function disposeGraph(root){const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(a);for(const v of Object.values(a))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 loader.load(rockUrl,f=>{if(disposed){disposeGraph(f.scene);return;}rockRoot=f.scene;roots.push(rockRoot);
 const box=new T.Box3().setFromObject(rockRoot),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 function stone(x,z,width,y=0,heading=0){const outer=new T.Group(),r=rockRoot.clone(true),s=width/Math.max(size.x,size.z);r.scale.setScalar(s);r.position.set(-center.x*s,-box.min.y*s,-center.z*s);r.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});outer.position.set(x,y,z);outer.rotation.y=heading;outer.add(r);entryEnvironment.add(outer);return outer;}
 if(!embeddedStart)claimBoulder(stone(blockX,gate.gateZ,4.7,-.13,.35));
 for(let i=0;i<29;i++){const z=10-i*1.27;if(z>entryMaxZ)continue;const sgn=i%2?-1:1,x=pathX(z)+sgn*(2.35+.35*Math.sin(i*1.51)),w=.55+(i%5)*.36;const o=stone(x,z,w,terrainY(x,z)-.12,i*.71);rocks.push(o);}
 });
 let active=null,activeShip=null,loading=false,lightMother=null,lightLoading=false,lightPoint=null,lightSpot=null,lightTarget=null,started=null,done=false,previous=0,elapsedCue=0;
 const ray=new T.Raycaster(),temp=new T.Vector3(),target=new T.Vector3(),source=new T.Vector3(),up=new T.Vector3(0,1,0);
 function normalizeMother(a,width){const box=new T.Box3().setFromObject(a.group),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());const s=width/Math.max(.01,size.x,size.z);a.group.scale.multiplyScalar(s);return {a,centerX:center.x*s,centerZ:center.z*s,baseY:-box.min.y*s,width};}
 function at(rec,x,y,z,yaw=0){rec.a.group.position.set(x-rec.centerX,y+rec.baseY,z-rec.centerZ);rec.a.group.rotation.y=yaw;}
 function startEarth(){loading=true;loadArtModel(T,'mother','L03',nativeMotherRarity('L03')).then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('L03');return;}active=normalizeMother(a,2.25);activeShip='L03';group.add(a.group);started=null;elapsedCue=0;done=false;triggerExplorationCue('ground',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('L03');});}
 function startLight(){lightLoading=true;loadArtModel(T,'mother','L01',nativeMotherRarity('L01')).then(a=>{lightLoading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('L01');return;}lightMother=normalizeMother(a,1.85);group.add(a.group);lightPoint=new T.PointLight(0xfff1c8,0,5.0,1.44);lightSpot=new T.SpotLight(0xffeed2,0,8.2,Math.PI/5,.58,1.3);lightTarget=new T.Object3D();lightSpot.target=lightTarget;group.add(lightPoint,lightSpot,lightTarget);started=null;elapsedCue=0;done=false;triggerExplorationCue('light',{playSound});}).catch(()=>{lightLoading=false;control.current.onFailure?.('L01');});}
 function update(time,intensity,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,passed=c.passed||[],cue=c.cue;if(embeddedStart)claimBoulder(embeddedStart.getBoulder?.());const terrainVisible=!embeddedStart||c.embeddedTerrainVisible===true;entryEnvironment.visible=terrainVisible&&(!streaming||(pos?.z??12)>=-43);group.userData.environmentVisible=terrainVisible;
  // The authored rock translates and rolls aside; no scaling or disappearance.
  if(boulderReady&&passed.includes('L03')&&cue!=='L03'){moveBoulder(1);}
  if(cue==='L03'&&!active&&!loading&&boulderReady)startEarth();
  if(cue==='L03'&&active){if(started==null)started=time;elapsedCue+=dt;const elapsed=elapsedCue,u=clamp((elapsed-.50)/2.2,0,1),q=ease(u);
   // The Mother enters beside the standing explorer, reaches the rock, and
   // stays against its right flank while the real rock rolls into an alcove.
   const approach=ease(clamp(elapsed/.50,0,1));const rockRight=blockX+pushHalfWidth-shiftDistance*q;
   const mx=rockRight+1.02+(1-approach)*1.1;at(active,mx,-.04+(embeddedStart?.earthFloorOffset??0),gate.gateZ+.15,-Math.PI/2);active.a.update(time);
   moveBoulder(q);group.userData.motherContact=u>0&&u<1;group.userData.explorationCueReady=true;group.userData.explorationCueShip='L03';
   if(elapsed>=2.85&&!done){done=true;c.onComplete?.('L03');}
  }else if(active&&cue!=='L03'){active.a.group.removeFromParent();active.a.dispose();active=null;activeShip=null;started=null;}
  if((cue==='L01'||passed.includes('L01')&&pos?.z<-.5&&(!streaming||pos.z>=-40))&&!lightMother&&!lightLoading)startLight();
  if(lightMother){const caveArea=pos?.z<=1&&pos?.z>=-28;const next=cue==='L01'||passed.includes('L01');const visible=terrainVisible&&next&&caveArea;
   lightMother.a.group.visible=visible;const x=(pos?.x??pathX(-8.8))+.82,z=(pos?.z??-8.8)-.65;at(lightMother,x,.05,z,Math.PI);lightMother.a.update(time);
   if(cue==='L01'){if(started==null)started=time;elapsedCue+=dt;const t=clamp(elapsedCue/1.35,0,1);lightPoint.intensity=visible?23*ease(t):0;lightSpot.intensity=visible?44*ease(t):0;group.userData.explorationCueReady=true;group.userData.explorationCueShip='L01';if(elapsedCue>1.55&&!done){done=true;c.onComplete?.('L01');}}
   else{lightPoint.intensity=visible?23:0;lightSpot.intensity=visible?44:0;}
   // Light comes from the actual Mother geometry, follows it and throws a
   // real 3D illumination cone onto the winding floor and cave walls.
   if(visible){lightMother.a.group.updateMatrixWorld(true);const b=new T.Box3().setFromObject(lightMother.a.group);b.getCenter(source);source.y=b.max.y+.04;group.worldToLocal(source);source.y=Math.max(.7,source.y);lightPoint.position.copy(source);lightSpot.position.copy(source);lightTarget.position.set(pathX(clamp(z-5,-28,12)),.2,z-5);}
   group.userData.lightMotherVisible=!!visible;group.userData.lightMachineIntensity=lightPoint.intensity;
  }
  if(streaming&&lightMother&&(pos?.z??12)<-43&&cue!=='L01'){
   lightMother.a.group.removeFromParent();lightMother.a.dispose();lightMother=null;lightPoint?.removeFromParent();lightSpot?.removeFromParent();lightTarget?.removeFromParent();lightPoint=lightSpot=lightTarget=null;group.userData.lightMotherVisible=false;group.userData.lightMachineIntensity=0;
  }
  nearbyEnvironments=pool.select(pos?.z??12,{terrainVisible,cue,passed});let visibleCount=0;
  for(const e of nearbyEnvironments){e.world.group.visible=e.visible;if(e.visible)visibleCount++;if(e.prefetch)e.world.update(time,pos);}
  group.userData.streamingEnvironmentCount=pool.loadedCount;group.userData.streamingVisibleCount=visibleCount;group.userData.streamingEnabled=!!streaming;c.onStreamingState?.({loaded:pool.loadedCount,visible:visibleCount,enabled:!!streaming});
  group.userData.explorationCueShip=cue||'';group.userData.pilgrimageBoulderReady=boulderReady;group.userData.pilgrimagePassed=passed.length;const localEnv=atEnvironment(pos?.z??12);
  group.userData.pilgrimageStage=localEnv?.spec.name||(pos?.z< -4?'cave':'rockfall');
  const defaultLight=pos?.z< -4&&pos?.z>=-28?{hemi:.006,sun:0,rim:0,exposure:.89,background:'#010204'}:{hemi:1.2,sun:2.5,rim:.18,exposure:.98,background:'#504d40'};
  group.userData.pilgrimageLight=localEnv?.world.group.userData.pilgrimageLight||localEnv?.spec.lighting||defaultLight;
  // Roof cutaway follows fixed front camera: never rotate the map.
  for(const p of roof)p.mesh.visible=!(pos&&p.z>=pos.z-2&&p.z<=pos.z+14);
 }
 return {group,update,dispose(){disposed=true;pool.dispose();active?.a.dispose();lightMother?.a.dispose();roots.forEach(disposeGraph);geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
