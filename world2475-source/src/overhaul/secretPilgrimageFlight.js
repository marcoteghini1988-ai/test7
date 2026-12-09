// Stage11: a genuinely severed ancient stone causeway over a deep high-pass
// gorge. Exact Legendary Vortiluce carries the explorer along the continuous
// route, ascends, crosses and lands. No walking/jumping across the missing deck.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const FLIGHT_START_Z=-212,FLIGHT_GATE_Z=-225,FLIGHT_END_Z=-239;
export const FLIGHT_RIDE_START_Z=-224.25,FLIGHT_RIDE_END_Z=-231.45;
export function highPassFloor(x,z){
 const c=pathCenterAt(clamp(z,FLIGHT_END_Z,FLIGHT_START_Z)),d=x-c,seam=clamp((FLIGHT_START_Z-z)/2,0,1);
 const shoulder=clamp((Math.abs(d)-2.2)/5.3,0,1)*(1.25+1.8*Math.cos(x*.32+z*.41)**2);
 const gorge=Math.exp(-Math.pow((z+227.85+d*.21)/3.15,6));
 return -.14+seam*(shoulder*(1-.78*gorge)-5.15*gorge);
}
export function isFlightRide(z){return z<=FLIGHT_RIDE_START_Z&&z>=FLIGHT_RIDE_END_Z;}
export function flightHeight(z){if(!isFlightRide(z))return 0;const t=(FLIGHT_RIDE_START_Z-z)/(FLIGHT_RIDE_START_Z-FLIGHT_RIDE_END_Z);return 2.18*Math.sin(Math.PI*clamp(t,0,1))**1.12;}
export function flightTraversal(z,passed,modelReady){
 if(!passed||!modelReady||!isFlightRide(z))return null;
 return {mode:'ride',lift:.12+flightHeight(z),avatarVisible:false};
}
export function createHighPassFlight(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=highPassFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,FLIGHT_END_Z):h;};
 const group=new T.Group();group.name='Broken ancient causeway, high gorge and true flight';group.userData.walkSurfaces=[];
 let disposed=false,requested=false,mother=null,loading=false,elapsed=0,previous=0,finished=false,rockRoot=null,lastPos=null,heading=Math.PI;
 const materials=[],geometries=[],textures=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,col,roughness=.83,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),color:col,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const cliff=mat('cave',0xc0bcb1),snow=mat('snow-rock',0xe1e7e5),paving=mat('ancient-paving',0xd7cbbb),masonry=mat('hydro-masonry',0xc8bba7),river=mat('water-river',0xb2d4e1,.33,{metalness:.11});
 const span=secretTerrainSpan(FLIGHT_START_Z,FLIGHT_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop?8:0});
 const terrain=new T.PlaneGeometry(52,span.length,136,Math.max(81,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);
 for(let i=0;i<terrain.attributes.position.count;i++){const p=terrain.attributes.position,x=p.getX(i)-9,z=p.getZ(i)+span.centerZ;p.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2.0,z/2.0);}terrain.computeVertexNormals();const ground=mesh(terrain,cliff);ground.castShadow=false;group.userData.walkSurfaces.push(ground);
 function ribbon(a,b,w,calcY,m,steps=95){const vs=[],uv=[],ix=[];for(let i=0;i<=steps;i++){const z=a+(b-a)*i/steps,c=pathCenterAt(z),wide=w*.5*(.96+.045*Math.sin(z*.8));for(const side of [-1,1]){const x=c+side*wide;vs.push(x,calcY(x,z),z);uv.push(x/1.9,z/1.9);}if(i){const k=i*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);}
 // Real old roads meet physical broken causeway ends; no invisible deck
 // or intermediate stepping stones across the canyon.
 for(const [a,b] of [[-212,-222.6],[-233.15,-239]]){const o=ribbon(a,b,3.15,(x,z)=>floorAt(x,z)+.025,paving);o.castShadow=false;group.userData.walkSurfaces.push(o);}
 for(const [a,b] of [[-222.6,FLIGHT_RIDE_START_Z],[FLIGHT_RIDE_END_Z,-233.15]]){const deck=ribbon(a,b,3.25,()=>-.09,paving,25);group.userData.walkSurfaces.push(deck);}
 // Broken stone causeway ends have massive true supports and parapets, drawn
 // from the approved reference. The open gap remains between ends.
 function archUnder(a,b,side){const pts=[],mid=(a+b)*.5,span=Math.abs(a-b)*.5;for(let i=0;i<=28;i++){const angle=i*Math.PI/28,z=mid+span*Math.cos(angle),x=pathCenterAt(z)+side*1.37,y=-3.3+2.85*Math.sin(angle);pts.push(new T.Vector3(x,y,z));}const curve=new T.CatmullRomCurve3(pts),geo=new T.TubeGeometry(curve,46,.26,12,false),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3.4,uv.getY(i)*1.4);mesh(geo,masonry);}
 for(const [a,b] of [[-222.65,-224.05],[-231.62,-233.05]])for(const side of [-1,1]){
  archUnder(a,b,side);
  for(const z of [a,b]){const x=pathCenterAt(z)+side*1.35,h=Math.max(.55,-floorAt(x,z)+.2),o=mesh(new T.BoxGeometry(.54,h,.54),masonry);o.position.set(x,-.12-h*.5,z);o.rotation.y=.14*Math.sin(z);}
  for(let j=0;j<4;j++){const z=a+(b-a)*j/3,x=pathCenterAt(z)+side*1.47,o=mesh(new T.BoxGeometry(.37,.32+.09*Math.sin(j*2),.42),masonry);o.position.set(x,.10,z);o.rotation.y=.11*Math.cos(j);}
 }
 // Terrain far below holds a real narrow river; not a floating bridge image.
 const waterGeo=new T.PlaneGeometry(48,3.3,100,16);waterGeo.rotateX(-Math.PI/2);const wp=waterGeo.attributes.position,wet=[],cx=pathCenterAt(-227.85);
 for(let i=0;i<wp.count;i++){const x=wp.getX(i)+cx,z=wp.getZ(i)-227.85-(x-cx)*.21;wp.setXYZ(i,x,-4.25+.04*Math.sin(x*2+z),z);waterGeo.attributes.uv.setXY(i,x/2,z/1.8);wet[i]=floorAt(x,z)<-4.30;}
 const orig=waterGeo.index.array,kept=[];for(let i=0;i<orig.length;i+=3){const a=orig[i],b=orig[i+1],c=orig[i+2];if(wet[a]&&wet[b]&&wet[c])kept.push(a,b,c);}waterGeo.setIndex(kept);waterGeo.computeVertexNormals();mesh(waterGeo,river).castShadow=false;
 // Distant snow ridges provide depth without putting props in the flight path.
 if(standaloneBackdrop){const ridgeGeo=new T.PlaneGeometry(42,17,70,35);ridgeGeo.rotateX(-Math.PI/2);
 for(let i=0;i<ridgeGeo.attributes.position.count;i++){const p=ridgeGeo.attributes.position,x=p.getX(i)-10,z=p.getZ(i)-241.2,d=Math.abs(x+12),height=1.3+2.8*Math.sin(x*.44+z*.33)**2+2.2*Math.cos(x*.23-z*.21)**2;p.setXYZ(i,x,height*clamp((d-5)/10,0,1)-.16,z);ridgeGeo.attributes.uv.setXY(i,x/2.6,z/2.6);}ridgeGeo.computeVertexNormals();mesh(ridgeGeo,snow).castShadow=false;}
 function requestRocks(){if(requested)return;requested=true;gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;rockRoot=f.scene;const b=new T.Box3().setFromObject(f.scene),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  for(let i=0;i<26;i++){const z=-213-i*.94;if(z<-221.9&&z>-233.7)continue;const side=i%2?-1:1,x=pathCenterAt(z)+side*(3.45+.7*Math.sin(i)),w=1.05+(i%5)*.48,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=f.scene.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.18,z);o.rotation.y=i*.89;o.add(clone);group.add(o);}
 });}
 const windTex=loader.load('/assets/secret-pilgrimage-2475/effects/geothermal-vapour.webp');windTex.colorSpace=T.SRGBColorSpace;textures.push(windTex);
 const windMat=new T.MeshBasicMaterial({map:windTex,color:0xd9edf8,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.push(windMat);
 const windGeo=new T.PlaneGeometry(.78,.55);geometries.push(windGeo);const wind=new T.InstancedMesh(windGeo,windMat,24);wind.frustumCulled=false;wind.instanceMatrix.setUsage(T.DynamicDrawUsage);wind.visible=false;group.add(wind);const dummy=new T.Object3D();
 const box=new T.Box3(),center=new T.Vector3();
 function at(record,x,y,z,yaw,bank=0){record.a.group.position.set(x-record.cx,y+record.by,z-record.cz);record.a.group.rotation.set(0,yaw,bank);}
 function summon(play){if(loading||mother)return;loading=true;loadArtModel(T,'mother','E02','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('E02');return;}box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.35/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);mother={a,cx:c.x*s,cz:c.z*s,by:-box.min.y*s};group.add(a.group);elapsed=0;finished=false;if(play)triggerExplorationCue('flight',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('E02');});}
 function passed(){return control.current.passed.includes('E02');}
 function traversalAt(x,z){return flightTraversal(z,passed(),!!mother);}
 group.userData.explorationTraversalAt=traversalAt;
 group.userData.physicalCollisionAt=(x,z)=>!isFlightRide(z)||(passed()&&!!mother);
 group.userData.waitingForTransport=(a,b)=>passed()&&loading&&!mother&&!isFlightRide(a.z)&&isFlightRide(b.z);
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='E02',done=passed();requestRocks();river.map.offset.x=time*.12;
  const nearby=pos&&pos.z<-222.5&&pos.z>-232.4,ride=pos&&isFlightRide(pos.z)&&done&&!!mother;
  if((active||done)&&!mother&&!loading)summon(active);
  if(active&&mother){elapsed+=dt;mother.a.update(time);}
  const progress=done?1:active&&mother?ease(clamp((elapsed-.20)/1.45,0,1)):0;
  if(mother){
   if(ride){const dx=lastPos?pos.x-lastPos.x:0,dz=lastPos?pos.z-lastPos.z:-.01;if(Math.hypot(dx,dz)>.006){const next=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(next-heading),Math.cos(next-heading));heading+=delta*.38;}
    const mount=Math.min(ease(clamp((FLIGHT_RIDE_START_Z-pos.z)/.55,0,1)),ease(clamp((pos.z-FLIGHT_RIDE_END_Z)/.55,0,1))),h=flightHeight(pos.z),bank=.10*Math.sin(time*1.7)*Math.min(1,h);at(mother,pos.x+1.1*(1-mount),-.04+h,pos.z,heading,bank);mother.a.group.visible=true;mother.a.update(time);
   }else if(done&&pos&&pos.z<FLIGHT_RIDE_END_Z&&pos.z>-232.05){const land=ease(clamp((FLIGHT_RIDE_END_Z-pos.z)/.55,0,1));at(mother,pos.x+land, -.06,pos.z,heading);mother.a.group.visible=true;mother.a.update(time);}
   else if(active||done&&nearby){const x=pathCenterAt(-223.8)+1.1,z=-223.65;at(mother,x,-.05+.12*progress,z,Math.PI);mother.a.group.visible=pos?.z>=FLIGHT_RIDE_START_Z;mother.a.update(time);}
   else mother.a.group.visible=false;
  }
  wind.visible=!!ride&&flightHeight(pos.z)>.25;
  if(wind.visible){box.setFromObject(mother.a.group).getCenter(center);group.worldToLocal(center);for(let i=0;i<wind.count;i++){const t=(time*.75+i*.137)%1,x=center.x-.55*Math.sin(heading)*t+.48*Math.sin(i*1.51),z=center.z-.95*Math.cos(heading)*t,y=center.y+.08+.36*t;dummy.position.set(x,y,z);dummy.rotation.set(0,.1*Math.sin(i),0);dummy.scale.set(.5+.55*t,.4+.35*t,1);dummy.updateMatrix();wind.setMatrixAt(i,dummy.matrix);}wind.instanceMatrix.needsUpdate=true;}
  if(active&&mother&&elapsed>=1.75&&!finished){finished=true;c.onComplete?.('E02');}
  group.userData.progress=progress;group.userData.ready=!!mother;group.userData.motherVisible=!!mother&&mother.a.group.visible;group.userData.riding=!!ride;group.userData.airborne=!!ride&&flightHeight(pos.z)>.25;c.onFlightState?.({progress,ready:!!mother,motherVisible:group.userData.motherVisible,riding:!!ride,airborne:group.userData.airborne});
  lastPos=pos?{...pos}:null;
 }
 return {group,update,traversalAt,dispose(){disposed=true;mother?.a.dispose();if(rockRoot){const gs=new Set(),ms=new Set(),ts=new Set();rockRoot.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
