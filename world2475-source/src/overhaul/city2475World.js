import {physicalPropColliders,physicalPositionClear} from './worldPhysicalCollision.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {CITY_BOUNDS,CITY_ROADS,CITY_ACCESS_ROADS,CITY_TRAILS,CITY_BUILDINGS,CITY_HOMES,CITY_PLAZAS,CITY_BRIDGES,CANAL_HALF_WIDTH,canalX,sampleCityRoad,cityBuildingBlocks,cityWalkable} from './city2475Layout.js';
import {createCityMuseumModel} from './city2475Museum.js';
import {civicDoorTick,civicDoorPositions} from './city2475DoorMotion.js';
import {createCityRingMuseum} from './city2475RingAdapter.js';
import {createVillageProps,villageArtPath} from './authoredVillageProps.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function cityGroundY(x,z){const side=Math.abs(x-canalX(z));return -.14-1.55*(1-clamp((side-CANAL_HALF_WIDTH)/2.5,0,1));}
export function createCity2475World(T,{phaseRef,civicRef=null}){
 const group=new T.Group();group.name='City 2475 / first staging';const outdoor=new T.Group();outdoor.name='Outside city only';group.add(outdoor);group.userData.walkSurfaces=[];let disposed=false;const textures=[],geometries=[],materials=[];
 function texture(url,repeat=1){const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=4;textures.push(t);return t;}
 function mat(parameters){const m=new T.MeshStandardMaterial(parameters);materials.push(m);return m;}
 function mesh(geo,m,pos=null){geometries.push(geo);const obj=new T.Mesh(geo,m);if(pos)obj.position.set(...pos);obj.castShadow=true;obj.receiveShadow=true;outdoor.add(obj);return obj;}
 const lawn=texture(villageArtPath('lawn'),25),stone=texture('/assets/city-2475/materials/paving.jpg'),roadNormal=texture('/assets/city-2475/materials/paving-normal.png');roadNormal.colorSpace=T.NoColorSpace;
 const earthmat=mat({map:lawn,color:0xc8d0b8,roughness:.95});
 const terrain=new T.PlaneGeometry(110,116,176,180);terrain.rotateX(-Math.PI/2);const pos=terrain.attributes.position;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i)-2.5;pos.setZ(i,z);pos.setY(i,cityGroundY(x,z));}terrain.computeVertexNormals();const earth=mesh(terrain,earthmat);earth.castShadow=false;group.userData.walkSurfaces.push(earth);
 const cityRoad=mat({map:stone,normalMap:roadNormal,normalScale:new T.Vector2(.25,.25),color:0xd2cfc0,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 const dirt=mat({map:texture(villageArtPath('natural-dirt')),color:0xd7c6ae,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 const water=mat({map:texture('/assets/authored-village-props/natural-pilot/natural-water.webp'),color:0x3f9397,roughness:.18,metalness:.32,side:T.DoubleSide});
 const railMat=mat({color:0x7d8c8a,metalness:.55,roughness:.34}),bridgeStone=mat({map:stone,roughness:.85,color:0xd4c8af});
 function strip(points,width,m,heightAt,walk=false){
  const vertices=[],uvs=[],indices=[];
  for(let i=0;i<points.length;i++){const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,nx=dz/len,nz=-dx/len;
   for(let sign of [1,-1]){const x=p.x+nx*width*.5*sign,z=p.z+nz*width*.5*sign;vertices.push(x,heightAt(x,z),z);uvs.push(x/2.2,z/2.2);}
   if(i){const j=2*i;indices.push(j-2,j-1,j+1,j-2,j+1,j);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();const o=mesh(g,m);o.castShadow=false;if(walk)group.userData.walkSurfaces.push(o);return o;
 }
 const canal=Array.from({length:241},(_,i)=>({z:-58+i*.48,x:canalX(-58+i*.48)}));strip(canal,6.6,water,()=>-1.00);
 const bridgeAt=(x,z)=>CITY_BRIDGES.find(b=>Math.abs(z-b.z)<b.width*.5+.25&&Math.abs(x-b.x)<b.length*.5);
 function deckHeight(x,z){const b=bridgeAt(x,z);if(!b)return cityGroundY(x,z)+.022;const f=clamp(1-Math.abs(x-b.x)/(b.length/2),0,1);return -.115+.24*Math.sin(f*Math.PI/2);}
 for(const r of [...CITY_ROADS,...CITY_ACCESS_ROADS,...CITY_TRAILS.map(t=>t.path)]){
  const pts=sampleCityRoad(r.points,.28);strip(pts,r.width,r.id.startsWith('trail-')?dirt:cityRoad,deckHeight,true);
 }
 // Actual bridge decks and railings over the carved water bed; walking surface
 // remains contiguous with the road at both abutments.
 for(const b of CITY_BRIDGES){
  const points=Array.from({length:41},(_,i)=>({x:b.x-b.length/2+b.length*i/40,z:b.z}));
  strip(points,b.width,bridgeStone,(x,z)=>deckHeight(x,z)+.013,true);
  for(const sign of [-1,1]){
   const tpoints=points.map(p=>new T.Vector3(p.x,deckHeight(p.x,b.z)+.86,b.z+sign*(b.width*.5-.10)));
   const tube=new T.TubeGeometry(new T.CatmullRomCurve3(tpoints),40,.055,6,false);mesh(tube,railMat);
   for(let i=0;i<points.length;i+=4){const p=points[i];mesh(new T.CylinderGeometry(.045,.06,.84,6),railMat,[p.x,deckHeight(p.x,b.z)+.43,b.z+sign*(b.width*.5-.10)]);}
  }
 }
 for(const p of CITY_PLAZAS){const g=new T.CircleGeometry(1,64);g.rotateX(-Math.PI/2);g.scale(p.rx,1,p.rz);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*p.rx/1.5,uv.getY(i)*p.rz/1.5);const o=mesh(g,cityRoad,[p.x,-.11,p.z]);o.castShadow=false;group.userData.walkSurfaces.push(o);}
 // Authored plants, street furniture and signposts; only true 3D assets.
 const spots=CITY_TRAILS.map(t=>{const ps=t.path.points,a=ps.at(-2),b=ps.at(-1),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1;return {kind:'trail-signpost',x:t.walkX+dz/len*2.1,z:t.walkZ-dx/len*2.1,height:1.8};});
 const roadSamples=[...CITY_ROADS,...CITY_ACCESS_ROADS,...CITY_TRAILS.map(t=>t.path)].flatMap(r=>sampleCityRoad(r.points,1.1).map(p=>({...p,w:r.width})));
 for(let i=0;i<70;i++){let x=-44+((i*37)%88),z=-50+((i*31)%95);
 if(cityWalkable(x,z)&&![...CITY_BUILDINGS,...CITY_HOMES].some(b=>cityBuildingBlocks(x,z,b,2))&&!roadSamples.some(p=>Math.hypot(x-p.x,z-p.z)<p.w*.5+1.9)&&Math.abs(x-canalX(z))>6.3){spots.push({kind:['oak','cypress','magnolia'][i%3],x,z,height:2.5+(i%5)*.46});}}
 const colliders=physicalPropColliders(spots);group.userData.physicalCollisionAt=(x,z)=>group.userData.cityInterior||physicalPositionClear(x,z,colliders);const props=createVillageProps(T,spots);outdoor.add(props.group);
 const ringMode=!!phaseRef.current.ring;const museum=(ringMode?createCityRingMuseum:createCityMuseumModel)(T,cityGroundY(CITY_BUILDINGS[0].x,CITY_BUILDINGS[0].z),phaseRef);group.add(museum.group);const outdoorWalkSurfaces=group.userData.walkSurfaces.slice();let museumFloorsAdded=false;
 // Authored civic exteriors and residential variants. Instances share geometry
 // and textures, and cull by district distance to keep handheld rendering light.
 const buildingRoots=[],anchors=[],civicReady=new Set(),civicDoors=new Map();let previousDoor=0;const buildingLoader=new GLTFLoader();
 const sites=[...CITY_BUILDINGS.filter(x=>x.id!=='museum').map(b=>({...b,file:b.id+'.glb',civic:true})),...CITY_HOMES.map((b,i)=>({...b,file:'residence'+(1+i%3)+'.glb',civic:false}))];
 function disposeModel(root){const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(a);for(const v of Object.values(a))if(v?.isTexture)ts.add(v);}});gs.forEach(x=>x.dispose());ms.forEach(x=>x.dispose());ts.forEach(x=>x.dispose());}
 for(const file of [...new Set(sites.map(b=>b.file))])buildingLoader.load('/assets/city-2475/'+file,g=>{
  if(disposed){disposeModel(g.scene);return;}const root=g.scene;buildingRoots.push(root);const box=new T.Box3().setFromObject(root),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  for(const b of sites.filter(b=>b.file===file)){const anchor=new T.Group(),model=root.clone(true),sx=2*b.rx/Math.max(.01,size.x),sz=2*b.rz/Math.max(.01,size.z),sy=Math.min(sx,sz);model.scale.set(sx,sy,sz);model.position.set(-center.x*sx,-box.min.y*sy,-center.z*sz);anchor.position.set(b.x,cityGroundY(b.x,b.z),b.z);anchor.rotation.y=b.heading;anchor.add(model);anchor.name=b.id;anchor.visible=false;outdoor.add(anchor);anchors.push({anchor,civic:b.civic});if(b.civic){civicReady.add(b.id);const left=model.getObjectByName('Door_Left'),right=model.getObjectByName('Door_Right');if(left&&right){if(civicRef&&b.id==='hangar')model.traverse(o=>{if(/^Service[_ ]bay[_ ]door[_ ]panel/.test(o.name)&&Math.abs(o.position.x)<1.2)o.visible=false;});civicDoors.set(b.id,{left,right,leftBase:left.position.x,rightBase:right.position.x,progress:0,notified:false,anchor});}}}
 });
 group.userData.continuousRoads=CITY_ROADS.length+CITY_ACCESS_ROADS.length+CITY_TRAILS.length;group.userData.physicalTrails=12;
 return {group,getMuseum(){return museum},update(time,intensity,position,{overview=false}={}){props.update(position,overview);museum.update(time,position,overview);if(civicRef){const c=civicRef.current,dt=previousDoor?Math.max(0,time-previousDoor):.016;previousDoor=time;for(const[id,d]of civicDoors){const active=c.id===id&&c.phase!=='outside';d.progress=civicDoorTick(d.progress,dt,active);const p=civicDoorPositions(d.leftBase,d.rightBase,d.progress);d.left.position.x=p.left;d.right.position.x=p.right;if(active&&c.phase==='opening'&&d.progress===1&&!d.notified){d.notified=true;c.onOpened?.(id);}if(c.phase!=='opening'||!active)d.notified=false;}const d=civicDoors.get(c.id);group.userData.civicDoorReady=!!d;group.userData.civicDoorOpening=d?.progress||0;}if(ringMode){group.userData.walkSurfaces=museum.group.userData.interiorVisible?museum.walkSurfaces:outdoorWalkSurfaces;for(const k of ['courtyard','interiorViewHeight','interiorFocusOffset','crypt2475Ready','cryptRoom','cryptCourt','cryptCourtDoor','cryptMachineReady','cryptBoulderReady'])group.userData[k]=museum.group.userData[k];}else if(museum.ready&&!museumFloorsAdded){museumFloorsAdded=true;group.userData.walkSurfaces.push(...museum.walkSurfaces);}for(const a of anchors)a.anchor.visible=overview?a.civic:Math.hypot(a.anchor.position.x-(position?.x??0),a.anchor.position.z-(position?.z??0))<35;group.userData.authoredBuildings=[...(museum.ready?['museum']:[]),...civicReady];group.userData.cityResidentialCount=anchors.filter(x=>!x.civic).length;group.userData.cityDoorOpen=museum.opening;group.userData.cityInterior=!!museum.group.userData.interiorVisible;outdoor.visible=!group.userData.cityInterior;group.userData.dedicatedInterior=!!museum.group.userData.dedicatedInterior;group.userData.cityStage=phaseRef.current.phase;group.userData.cityProps=props.modelsReady;},dispose(){disposed=true;museum.dispose();props.dispose();buildingRoots.forEach(disposeModel);textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());group.clear();}};
}
