// Natural geothermal valley, connected seamlessly to the cave and station.
// A real ravine and footbridge are visible even before the C02 action.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';

import {taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=t=>t*t*(3-2*t);
export const GEOTHERMAL_GATE_Z=-40,GEOTHERMAL_START_Z=-28,GEOTHERMAL_END_Z=-51;
export function geothermalCrossing(x,z) {
 const cx=pathCenterAt(clamp(z,GEOTHERMAL_END_Z,GEOTHERMAL_START_Z));
 return Math.abs(x-cx)<=1.25 && z<=-38.95 && z>=-41.75;
}
export function geothermalFloor(x,z) {
 const p=pathCenterAt(clamp(z,GEOTHERMAL_END_Z,GEOTHERMAL_START_Z));
 const d=Math.abs(x-p),a=clamp((d-2.3)/3.8,0,1);
 const ravine=Math.exp(-Math.pow((z+40.15+(x-p)*.09)/.98,4));
 // Seam with cave floor; actual terrain drops below the bridge.
 const shoulders=(1.2+.78*Math.sin(x*.72+z*.38)+1.2*Math.pow(Math.cos(z*.63-x*.47),2))*a;
 const join=clamp((GEOTHERMAL_START_Z-z)/2,0,1);
 const sight=1-.47*Math.exp(-Math.pow((z+40)/5.2,2))*Math.max(0,1-(d-2.3)/8);
 return -.14+shoulders*join*sight-ravine*1.9;
}
export function createGeothermalValley(T,control,{connectedNext=false}={}) {
 const floorAt=(x,z)=>{const h=geothermalFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,GEOTHERMAL_END_Z):h;};
 const group=new T.Group();group.name='Geothermal valley and real bridge';group.userData.walkSurfaces=[];
 const materials=[],geometries=[],textures=[];let rockSource=null;let disposed=false,loaded=false,mother=null,elapsed=0,previous=0,finished=false;
 const loader=new T.TextureLoader();
 function material(name,tint,roughness=.87){
  const map=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg'),normalMap=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'-normal.png');
  map.colorSpace=T.SRGBColorSpace;for(const t of [map,normalMap]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);}
  const m=new T.MeshStandardMaterial({map,normalMap,color:tint,roughness,normalScale:new T.Vector2(.7,.7),side:T.DoubleSide});materials.push(m);return m;
 }
 function basic(color,extras={}){const m=new T.MeshStandardMaterial({color,...extras});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const basalt=material('basalt',0x897e6d),path=material('path',0xb1997b);
 const masonryTex=loader.load('/assets/secret-pilgrimage-2475/materials/hydro-masonry.jpg'),streamTex=loader.load('/assets/secret-pilgrimage-2475/materials/water-river.jpg');
 for(const t of [masonryTex,streamTex]){t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);}
 const bridgeMat=basic(0xa89f90,{map:masonryTex,roughness:.95,side:T.DoubleSide}),streamMat=basic(0xe1f0ee,{map:streamTex,roughness:.35,metalness:.12,side:T.DoubleSide});
 // Terrain is a continuous, organic surface with visible fissure and raised shoulders.
 const geo=new T.PlaneGeometry(35,23,95,72);geo.rotateX(-Math.PI/2);
 for(let i=0;i<geo.attributes.position.count;i++){const p=geo.attributes.position,x=p.getX(i)+3,z=p.getZ(i)-39.5;p.setXYZ(i,x,floorAt(x,z),z);geo.attributes.uv.setXY(i,x/2.2,z/2.2);}
 geo.computeVertexNormals();const floors=mesh(geo,basalt);floors.castShadow=false;group.userData.walkSurfaces.push(floors);
 function ribbon(start,end,width,calcY){const vs=[],uv=[],ix=[],n=Math.ceil(Math.abs(end-start)/.16);for(let i=0;i<=n;i++){const z=start+(end-start)*i/n,c=pathCenterAt(z),wide=width*.5*(.94+.08*Math.sin(z*.83));for(const sign of [-1,1]){const x=c+sign*wide;vs.push(x,calcY(x,z),z);uv.push(x/2,z/2);}if(i){const k=2*i;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
 const approachY=(x,z)=>{const base=floorAt(x,z)+.026,t=clamp(z>-40?(-z-38.30)/.65:(z+42.40)/.65,0,1),q=t*t*(3-2*t);return base+(-.092-base)*q;};
 for(const [a,b] of [[-28,-39.15],[-41.5,-51]]){const o=mesh(ribbon(a,b,4.25,approachY),path);group.userData.walkSurfaces.push(o);}
 // The stream itself follows the actual carved ravine. It is not a decal.
 const waterGeo=new T.PlaneGeometry(34,2.0,90,12);waterGeo.rotateX(-Math.PI/2);
 for(let i=0;i<waterGeo.attributes.position.count;i++){const p=waterGeo.attributes.position,x=p.getX(i)+3;const z=p.getZ(i)-40.15-(x-pathCenterAt(-40.15))*.09;p.setXYZ(i,x,-.76+.025*Math.sin(x*2),z);waterGeo.attributes.uv.setXY(i,x/2.5,z/1.5);}
 waterGeo.computeVertexNormals();mesh(waterGeo,streamMat).castShadow=false;
 // Deck bears on stone banks and crosses the actual ravine. Rails follow the curved trail.
 const bridge=mesh(ribbon(-38.95,-41.75,3.25,()=>-.09),bridgeMat);group.userData.walkSurfaces.push(bridge);
 // Volumetric antique stone arch. The void beneath remains visible from
 // the fixed camera and the arch bears physically on the stream banks.
 function archRing(){
  const vs=[],uv=[],ix=[],steps=32,centerZ=-40.35,centerX=pathCenterAt(centerZ);
  for(let i=0;i<=steps;i++){const a=i*Math.PI/steps;for(const x of [-1.52,1.52])for(const r of [1.08,1.48]){const z=centerZ+r*Math.cos(a),y=-1.39+r*.89*Math.sin(a);vs.push(centerX+x+(pathCenterAt(z)-centerX),y,z);uv.push((x+1.52)+r*.7,z/1.4+y*.8);}
   if(i){const k=i*4;for(const [a,b] of [[0,1],[2,3],[0,2],[1,3]]){ix.push(k-4+a,k-4+b,k+b,k-4+a,k+b,k+a);}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 mesh(archRing(),bridgeMat);
 // Stone parapets each follow the actual road, with broken and eroded caps.
 for(const side of [-1,1]){for(let z=-38.98;z>=-41.7;z-=.27){const x=pathCenterAt(z)+side*1.47,o=mesh(new T.BoxGeometry(.22,.32+.08*Math.sin(z*17),.29),bridgeMat);o.position.set(x,.07,z);o.rotation.y=.12*Math.sin(z*8);}}
 // Original authored volumetric rock sculptures anchored to the terrain.
 new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;rockSource=f.scene;rockSource.traverse(o=>{if(o.isMesh&&o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.color?.multiply(new T.Color(0xa89c84));}});const b=new T.Box3().setFromObject(f.scene),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  for(let i=0;i<25;i++){const z=-28.8-i*.84,side=i%2?-1:1,x=pathCenterAt(z)+side*(3.2+1.4*Math.sin(i*.7)**2),width=Math.abs(z+40)<2.2?.85:1.3+(i%5)*.55,s=width/Math.max(size.x,size.z),clone=f.scene.clone(true),stone=new T.Group();clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);stone.position.set(x,floorAt(x,z)-.2,z);stone.rotation.y=i*.97;stone.add(clone);stone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(stone);}
 });
 // A fissure under the old bridge runs transversely across the ravine. Its incandescent gas rises through the deck gaps into one actual wall of flame; cooling the fissure clears the full width.
 const ventX=pathCenterAt(GEOTHERMAL_GATE_Z);
 const vents=[],sparks=[];
 const ventMat=basic(0x65503a,{roughness:1}),emberMat=basic(0xf85a16,{emissive:0xff4200,emissiveIntensity:2});
 // Original authored realistic flame texture in moving 3D planes; no faceted cones.
 const flameTexture=loader.load('/assets/secret-pilgrimage-2475/effects/geothermal-flame.webp'),steamTexture=loader.load('/assets/secret-pilgrimage-2475/effects/geothermal-vapour.webp');
 for(const t of [flameTexture,steamTexture]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;textures.push(t);}
 const flameMat=new T.MeshBasicMaterial({map:flameTexture,transparent:true,opacity:.96,alphaTest:.012,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.push(flameMat);
 const steamMat=new T.MeshBasicMaterial({map:steamTexture,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.push(steamMat);
 const dropMat=new T.MeshBasicMaterial({color:0x92e5ed,transparent:true,opacity:.85,depthWrite:false});materials.push(dropMat);
 const jetMat=basic(0x94e5ec,{emissive:0x34aacb,emissiveIntensity:.48,transparent:true,opacity:.72,depthWrite:false,roughness:.24});
 const jets=[];
 function instances(geometry,material,count){
  geometries.push(geometry);const o=new T.InstancedMesh(geometry,material,count);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(o);return o;
 }
 const flames=instances(new T.PlaneGeometry(.95,1.45),flameMat,21),coolDrops=instances(new T.SphereGeometry(.07,8,6),dropMat,50),steam=instances(new T.PlaneGeometry(1,1),steamMat,26),dummy=new T.Object3D();
 const origin=new T.Vector3(),box=new T.Box3();
 function writeInstance(obj,i,x,y,z,sx,sy,sz,angle=0){dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();obj.setMatrixAt(i,dummy.matrix);}
 flames.visible=false;coolDrops.visible=false;steam.visible=false;
 for(let n=0;n<7;n++){
  const x=ventX+(n-3)*.49+.07*Math.sin(n*2), z=GEOTHERMAL_GATE_Z+.18*Math.sin(n*1.8);
  const chimney=mesh(new T.DodecahedronGeometry(.5+(n%3)*.07,1),ventMat);chimney.scale.set(1,.68,.85);chimney.position.set(x,-.69,z);chimney.rotation.set(n*.31,n*.65,n*.25);
  const ember=mesh(new T.SphereGeometry(.18,10,7),emberMat);ember.scale.y=.33;ember.position.set(x,-.11,z);
  const light=new T.PointLight(0xff8a27,3.1,3.8,1.45);light.position.set(x,.55,z);if(n<2)group.add(light);
  vents.push({x,z,ember,light});
  for(let i=0;i<3;i++)sparks.push({x,z,phase:i/3,seed:n*.5+i});
 }
 
 function summon(){loaded=true;loadArtModel(T,'mother','C02','Leggendaria').then(a=>{if(disposed){a?.dispose();return;}if(!a){loaded=false;control.current.onFailure?.('C02');return;}const box=new T.Box3().setFromObject(a.group);const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),s=2.05/Math.max(.01,size.x,size.z);a.group.scale.multiplyScalar(s);a.group.position.set(pathCenterAt(-38.8)-1.35-center.x*s,.03-box.min.y*s,-38.15-center.z*s);a.group.rotation.y=Math.PI;group.add(a.group);mother=a;elapsed=0;finished=false;triggerExplorationCue('dive',{playSound});}).catch(()=>{loaded=false;control.current.onFailure?.('C02');});}
 function update(time,pos){const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;streamTex.offset.x=time*.18;streamTex.offset.y=.05*Math.sin(time*.42);const c=control.current,active=c.cue==='C02',passed=c.passed.includes('C02');
  if(active&&!loaded)summon();
  if(active&&mother){elapsed+=dt;mother.update(time);}
  const progress=passed?1:active&&mother?smooth(clamp((elapsed-.55)/2.5,0,1)):0;
  for(const {light,ember} of vents){light.intensity=(1-progress)*3.1*(.88+.12*Math.sin(time*13));ember.visible=progress<.99;}
  flames.visible=progress<.98;
  if(flames.visible){for(let i=0;i<sparks.length;i++){const {x,z,phase,seed}=sparks[i],t=time*3.5+seed,layer=i%3,h=(1.0+.30*Math.sin(t)+.26*layer)*(1-progress),w=(.84+.15*Math.sin(t*.84))*(1-progress);writeInstance(flames,i,x+.11*Math.sin(t*.9),-.08+h*.725,z+.17*(layer-1),w,h,1,.14*Math.sin(seed));}
   flames.instanceMatrix.needsUpdate=true;}
  // C02's magical water actually reaches vent locations, not the standing explorer.
  const emit=active&&!!mother&&elapsed>.25&&elapsed<3.3;
  coolDrops.visible=emit;if(emit){box.setFromObject(mother.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.8,origin.y);
  if(jets.length===0){for(const v of vents){const target=new T.Vector3(v.x,.13,v.z),mid=origin.clone().lerp(target,.46);mid.y+=1.15;const curve=new T.QuadraticBezierCurve3(origin.clone(),mid,target),o=mesh(new T.TubeGeometry(curve,18,.052,7,false),jetMat);o.castShadow=false;o.receiveShadow=false;jets.push(o);}}
  jets.forEach(o=>o.visible=true);
  for(let i=0;i<coolDrops.count;i++){const v=vents[i%vents.length],t=(time*1.6+i*.142)%1;writeInstance(coolDrops,i,origin.x+(v.x-origin.x)*t+.06*Math.sin(i),origin.y+(.33-origin.y)*t+1.15*Math.sin(Math.PI*t),origin.z+(v.z-origin.z)*t+.08*Math.cos(i),1,.9,1);}
  coolDrops.instanceMatrix.needsUpdate=true;}else jets.forEach(o=>o.visible=false);
  steam.visible=active&&elapsed>.7&&elapsed<4;if(steam.visible){for(let i=0;i<steam.count;i++){const v=vents[i%vents.length],t=(time*.55+i*.17)%1,r=.7+t*.95;writeInstance(steam,i,v.x+.22*Math.sin(i+t*3),.4+t*2.4,v.z+.21*Math.cos(i+t*2),r,1.45*r,r);}
  steam.instanceMatrix.needsUpdate=true;}
  if(active&&mother&&elapsed>=3.35&&!finished){finished=true;c.onComplete?.('C02');}
  if(!active&&mother){mother.group.removeFromParent();mother.dispose();mother=null;loaded=false;}
  group.userData.progress=progress;group.userData.motherVisible=!!mother;c.onGeothermalState?.({progress,motherVisible:!!mother});
 }
 return {group,update,dispose(){disposed=true;mother?.dispose();if(rockSource){const gs=new Set(),ms=new Set(),ts=new Set();rockSource.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
