import {CITY_BUILDINGS,cityWalkable,cityRoute} from './city2475Layout.js';
import {CRYPT2475_ROOMS,CRYPT2475_ENTRY,CRYPT2475_BOULDER,crypt2475Walkable,crypt2475Route} from './crypt2475Layout.js';
import {createCrypt2475World} from './crypt2475World.js';
const museum=CITY_BUILDINGS.find(x=>x.id==='museum');
// The real city's round footprint keeps its centre. The interior has its own
// full-sized architecture but uses the SAME world coordinates and canvas. Its
// northern-facing entrance is exactly the outer shell's southern wall point.
export const CITY_RING_ORIGIN=Object.freeze({x:museum.x,z:museum.z+museum.rz-18});
export const ringToCity=(x,z)=>({x:x+CITY_RING_ORIGIN.x,z:z+CITY_RING_ORIGIN.z});
export const cityToRing=(x,z)=>({x:x-CITY_RING_ORIGIN.x,z:z-CITY_RING_ORIGIN.z});
export const CITY_RING_ENTRY=ringToCity(CRYPT2475_ENTRY.x,CRYPT2475_ENTRY.z);
export const CITY_RING_ROOMS=Object.freeze(CRYPT2475_ROOMS.map(r=>({...r,...ringToCity(r.center.x,r.center.z)})));
export const CITY_RING_COURT=ringToCity(-1.8,5.2);
export const CITY_RING_ROCK=ringToCity(CRYPT2475_BOULDER.x,CRYPT2475_BOULDER.z);
export const CITY_RING_ROCK_APPROACH=ringToCity(.6,2.5);
export function cityRingWalkable(x,z,{phase='outside',courtOpen=false}={}){
 if(phase==='outside'||phase==='opening')return cityWalkable(x,z);
 const p=cityToRing(x,z);return crypt2475Walkable(p.x,p.z,{courtOpen});
}
export function cityRingRoute(from,to,{phase='outside',courtOpen=false}={}){
 if(phase==='outside'||phase==='opening')return cityRoute(from,to);
 const a=cityToRing(from.x,from.z),b=cityToRing(to.x,to.z);return crypt2475Route(a,b,{courtOpen}).map(p=>ringToCity(p.x,p.z));
}
export function createCityRingMuseum(T,height,phaseRef){
 const ring=createCrypt2475World(T,phaseRef,{embedded:true,exteriorRadius:museum.rx});
 const group=ring.group;group.name='Circular crypt embedded at physical city entrance';group.position.set(CITY_RING_ORIGIN.x,height,CITY_RING_ORIGIN.z);
 return {group,get ready(){return !!group.userData.crypt2475Ready},get opening(){return group.userData.cityDoorOpen||0},get walkSurfaces(){return group.userData.walkSurfaces||[]},getBoulder(){return ring.getBoulder?.()||null},getSecretWalkSurfaces(){return ring.getSecretWalkSurfaces?.()||[]},
  update(time,position,overview){const p=cityToRing(position?.x??-100,position?.z??-100);ring.update(time,0,p,{overview});group.userData.interiorVisible=!!group.userData.cityInterior;group.visible=group.userData.interiorVisible||overview||Math.hypot(museum.x-(position?.x??0),museum.z-(position?.z??0))<35;},dispose(){ring.dispose()}};
}
