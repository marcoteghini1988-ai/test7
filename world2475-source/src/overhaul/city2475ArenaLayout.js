import{CITY_BUILDINGS,cityWalkable,cityRoute}from'./city2475Layout.js';
import{worldRoute}from'./worldNavigation.js';
import{BUILDING_PLANS}from'./buildingProgression.js';
const b=CITY_BUILDINGS.find(x=>x.id==='arena'),s=Math.sin(b.heading),c=Math.cos(b.heading);
export const ARENA_FRAME=Object.freeze({heading:b.heading,origin:{x:b.x+s*(b.rz-10.5),z:b.z+c*(b.rz-10.5)}});
export const arenaToCity=(x,z)=>({x:ARENA_FRAME.origin.x+x*c+z*s,z:ARENA_FRAME.origin.z-x*s+z*c});
export const cityToArena=(x,z)=>{const dx=x-ARENA_FRAME.origin.x,dz=z-ARENA_FRAME.origin.z;return{x:dx*c-dz*s,z:dx*s+dz*c};};
export const ARENA_ENTRY=arenaToCity(0,11.4),ARENA_INSIDE=arenaToCity(0,5.9);
const positions=[[-3.75,3.55],[-5.1,-.25],[-2.95,-4.38],[2.95,-4.38],[5.1,-.25]];
const ids=['training','daily','special','weekly','elite'],colors=['#82d6ff','#f7bc59','#bca0ff','#72d9cc','#e8c86a'];
export const ARENA_TERMINALS=Object.freeze(ids.map((id,i)=>{const[x,z]=positions[i],p={x:x*.72,z:z*.72},plan=BUILDING_PLANS.arena[i];return Object.freeze({id,index:i,required:plan.level,it:plan.it,en:plan.en,terminal:{x,z,r:.70},approach:p,accent:colors[i],...arenaToCity(p.x,p.z)});}));
export const ARENA_LOCAL_BOUNDS=Object.freeze({minX:-6.8,maxX:6.8,minZ:-6.8,maxZ:11.5});
export function arenaLocalWalkable(x,z){
 if(!(Math.hypot(x,z)<=6.62||Math.abs(x)<=Math.min(1.28,.159*z-.24)&&z>6.4&&z<=11.5))return false;
 if(Math.hypot(x,z)<1.82)return false;
 if([-2.0,2.0].some(xx=>Math.hypot(x-xx,z)<.74))return false;
 return !ARENA_TERMINALS.some(q=>Math.hypot(x-q.terminal.x,z-q.terminal.z)<q.terminal.r+.24);
}
export function cityArenaWalkable(x,z,phase='outside'){if(phase==='outside'||phase==='opening')return cityWalkable(x,z);const p=cityToArena(x,z);return arenaLocalWalkable(p.x,p.z);}
export function cityArenaRoute(a,b,phase='outside'){if(phase==='outside'||phase==='opening')return cityRoute(a,b);return worldRoute(cityToArena(a.x,a.z),cityToArena(b.x,b.z),arenaLocalWalkable,ARENA_LOCAL_BOUNDS).map(p=>arenaToCity(p.x,p.z));}
