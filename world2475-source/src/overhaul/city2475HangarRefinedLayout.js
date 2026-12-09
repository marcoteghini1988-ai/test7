// Expanded physical workshop, matched to the refined model's glTF coordinates.
import { CITY_BUILDINGS, cityWalkable, cityRoute } from './city2475Layout.js';
import { worldRoute } from './worldNavigation.js';
const b=CITY_BUILDINGS.find(b=>b.id==='hangar'),s=Math.sin(b.heading),c=Math.cos(b.heading);
export const REFINED_FRAME=Object.freeze({heading:b.heading,origin:{x:b.x+s*(b.rz-8),z:b.z+c*(b.rz-8)}});
export const refinedToCity=(x,z)=>({x:REFINED_FRAME.origin.x+x*c+z*s,z:REFINED_FRAME.origin.z-x*s+z*c});
export const cityToRefined=(x,z)=>{const dx=x-REFINED_FRAME.origin.x,dz=z-REFINED_FRAME.origin.z;return{x:dx*c-dz*s,z:dx*s+dz*c};};
export const REFINED_ENTRY=refinedToCity(0,8.9),REFINED_INSIDE=refinedToCity(0,4.0);
export const REFINED_BAY_X=Object.freeze([-6.2,0,6.2]);
export const REFINED_BAYS=Object.freeze(REFINED_BAY_X.map((x,i)=>({id:'bay-'+i,index:i,...refinedToCity(x,-1.45)})));
export const REFINED_STATIONS=Object.freeze([{id:'mother',label:'Macchina Madre',en:'Mother machine',...refinedToCity(0,-1.45)},{id:'support-a',label:'Supporto A',en:'Support A',...refinedToCity(-6.2,-1.45)},{id:'support-b',label:'Supporto B',en:'Support B',...refinedToCity(6.2,-1.45)},{id:'repair',label:'Riparazioni',en:'Repairs',...refinedToCity(-6.7,.4)},{id:'workbench',label:'Banco dei mazzi',en:'Deck workbench',...refinedToCity(6.7,.4)},{id:'forge',label:'Forgia carte',en:'Card forge',...refinedToCity(-6.7,4.5)},{id:'upgrade',label:'Ampliamento',en:'Upgrade',...refinedToCity(6.7,4.5)}]);
const BOUNDS={minX:-8.2,maxX:8.2,minZ:-8.2,maxZ:9};
function isInteriorWalkable(x,z){
 if(z>8.2)return Math.abs(x)<.85&&z<=9;
 if(x<BOUNDS.minX||x>BOUNDS.maxX||z<BOUNDS.minZ)return false;
 // Each machine service zone remains physically impassable. The 0.85m aisles between bays are passable.
 if(z<-2.1&&REFINED_BAY_X.some(bay=>Math.abs(x-bay)<2.95))return false;
 if(Math.abs(x)>7.55&&[.4,4.5].some(zz=>Math.abs(z-zz)<1.36))return false;
 return true;
}
export function refinedHangarWalkable(x,z,phase='outside'){
 if(phase==='outside'||phase==='opening')return cityWalkable(x,z);
 const l=cityToRefined(x,z);return isInteriorWalkable(l.x,l.z);
}
export function refinedHangarRoute(a,b,phase='outside'){
 if(phase==='outside'||phase==='opening')return cityRoute(a,b);
 return worldRoute(cityToRefined(a.x,a.z),cityToRefined(b.x,b.z),isInteriorWalkable,BOUNDS).map(p=>refinedToCity(p.x,p.z));
}
