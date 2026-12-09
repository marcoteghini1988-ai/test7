import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {CITY_BUILDINGS,cityWalkable,cityBuildingBlocks,CITY_BOUNDS} from './city2475Layout.js';
const b=CITY_BUILDINGS.find(x=>x.id==='museum');
export const cityMuseum=b;
export function museumLocal(x,z){const dx=x-b.x,dz=z-b.z,c=Math.cos(b.heading),s=Math.sin(b.heading);return {x:dx*c-dz*s,z:dx*s+dz*c};}
export function museumWorld(x,z){const c=Math.cos(b.heading),s=Math.sin(b.heading);return {x:b.x+x*c+z*s,z:b.z-x*s+z*c};}
export const museumDestination=museumWorld(0,1.55);
export const museumExit=museumWorld(0,b.rz+.9);
export const museumThreshold=museumWorld(0,b.rz-.12);
export const MUSEUM_INTERIOR_DESTINATIONS=Object.freeze([
 {id:'museum-gallery',label:'Sala dei Guardiani',...museumWorld(0,-2.4),accent:'#e6c27d'},
 {id:'museum-archive',label:'Archivio',...museumWorld(-4.5,-10.5),accent:'#a8dce8'},
 {id:'museum-crypt',label:'Accesso alla cripta',...museumWorld(0,-11.8),accent:'#dfc58b'}
]);
export function museumInteriorWalkable(x,z,phase='outside'){
 if(phase==='outside')return cityWalkable(x,z);
 const p=museumLocal(x,z);
 if(!['entering','inside','exiting'].includes(phase))return cityWalkable(x,z);
 // Dedicated room, much larger than the exterior shell. Outside the actual
 // threshold the exit corridor reconnects to the exterior street.
 if(Math.abs(p.x)<.98&&p.z>3.25&&p.z<=b.rz+1.05)return true;
 if(p.z<-13.3||p.z>3.75||Math.abs(p.x)>8.45)return false;
 if((p.x/1.95)**2+((p.z+5)/1.95)**2<1)return false;
 for(const s of [-1,1])for(const z of [-1.7,-5.9,-10.1])if(Math.abs(p.x-s*6.2)<.95&&Math.abs(p.z-z)<1.02)return false;
 for(const s of [-1,1])if(Math.abs(p.x-s*4.6)<1.42&&Math.abs(p.z+12)<.9)return false;
 return true;
}
export function createCityMuseumModel(T,groundHeight,phaseRef){
 const group=new T.Group();group.name='2475 Museum';group.userData.worldExternal=true;group.position.set(b.x,groundHeight,b.z);group.rotation.y=b.heading;group.scale.set(b.rx/6,1,b.rz/4);
 let model,room,left,right,shell,interior,baseL=0,baseR=0,ready=false,roomReady=false,disposed=false,opening=0,previous=0,wasOpening=false;
 function disposeModel(root){const g=new Set(),m=new Set(),t=new Set();root?.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.add(a);for(const v of Object.values(a))if(v?.isTexture)t.add(v);}});g.forEach(a=>a.dispose());m.forEach(a=>a.dispose());t.forEach(a=>a.dispose());}
 new GLTFLoader().load('/assets/city-2475/museum.glb',asset=>{
  if(disposed){disposeModel(asset.scene);return;}
  model=asset.scene;shell=model.getObjectByName('ExteriorShell');interior=model.getObjectByName('Interior');left=model.getObjectByName('Door_Left');right=model.getObjectByName('Door_Right');
  if(!shell||!interior||!left||!right){disposeModel(model);return;}baseL=left.position.x;baseR=right.position.x;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(model);ready=true;
 });
 new GLTFLoader().load('/assets/city-2475/museum-interior.glb',asset=>{
  if(disposed){disposeModel(asset.scene);return;}room=asset.scene;room.visible=false;room.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}if(/Front entry wall segment|Bronze interior entrance arch|Warm arch jamb/.test(o.name))o.visible=false;});group.add(room);roomReady=true;
 });
 return {group,get ready(){return ready&&roomReady},get opening(){return opening},get walkSurfaces(){const found=[];model?.traverse(o=>{if(o.isMesh&&(/^(Polished atrium|Foundation|Entry terrace stair)/.test(o.name)))found.push(o);});room?.traverse(o=>{if(o.isMesh&&o.name.startsWith('WalkableMuseumFloor'))found.push(o);});return found;},
  update(time,position,overview){
   if(!ready||!roomReady)return;const dt=previous?Math.min(.1,Math.max(0,time-previous)):.016;previous=time;const phase=phaseRef.current.phase;
   const active=phase!=='outside',goal=active?1:0;opening=Math.max(0,Math.min(1,opening+(goal>opening?1:-1)*dt*1.65));
   if(Math.abs(opening-goal)<.01)opening=goal;
   const ease=opening*opening*(3-2*opening);left.position.x=baseL-1.5*ease;right.position.x=baseR+1.5*ease;
   const local=museumLocal(position?.x??-100,position?.z??-100),insideRoom=active&&Math.abs(local.x)<8.8&&local.z<3.86&&local.z>-13.8;
   model.visible=!insideRoom;shell.visible=!insideRoom;left.visible=right.visible=shell.visible;interior.visible=!insideRoom;room.visible=insideRoom;group.visible=insideRoom||overview||Math.hypot(group.position.x-(position?.x??0),group.position.z-(position?.z??0))<35;
   group.userData.doorOpen=opening;group.userData.interiorVisible=insideRoom;group.userData.dedicatedInterior=insideRoom&&roomReady;group.userData.phase=phase;
   if(phase==='opening'&&opening===1&&!wasOpening){wasOpening=true;phaseRef.current.onOpened?.();}if(phase!=='opening')wasOpening=false;
  },
  dispose(){disposed=true;disposeModel(model);disposeModel(room);group.clear();}
 };
}
