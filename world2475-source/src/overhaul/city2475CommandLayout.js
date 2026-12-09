import{CITY_BUILDINGS,cityWalkable,cityRoute}from'./city2475Layout.js';
import{worldRoute}from'./worldNavigation.js';
const b=CITY_BUILDINGS.find(x=>x.id==='command'),s=Math.sin(b.heading),c=Math.cos(b.heading);
export const COMMAND_FRAME=Object.freeze({heading:b.heading,origin:{x:b.x+s*(b.rz-8.5),z:b.z+c*(b.rz-8.5)}});
export const commandToCity=(x,z)=>({x:COMMAND_FRAME.origin.x+x*c+z*s,z:COMMAND_FRAME.origin.z-x*s+z*c});
export const cityToCommand=(x,z)=>{const dx=x-COMMAND_FRAME.origin.x,dz=z-COMMAND_FRAME.origin.z;return{x:dx*c-dz*s,z:dx*s+dz*c};};
export const COMMAND_ENTRY=commandToCity(0,9.4),COMMAND_INSIDE=commandToCity(0,5.7);
const stationData=[
 ['campaign','Campagna','Campaign',0,0,1.84,0,3.1,'#79d8ff'],
 ['weekly','Stato PvP','PvP status',-4.8,-2.9,1.05,-3.3,-2.0,'#81d9cb'],
 ['elite','Stato Elite','Elite status',0,-5.65,1.05,0,-3.85,'#e8c16f'],
 ['daily','Stato giornaliero','Daily status',4.8,-2.9,1.05,3.3,-2.0,'#bca6ef'],
 ['album','Album delle carte','Card album',-5.3,2.2,1.10,-3.55,1.45,'#e9bc7b'],
 ['journal','Diario e mappe','Journal and maps',5.3,2.2,1.10,3.55,1.45,'#9ad6a8']
];
export const COMMAND_STATIONS=Object.freeze(stationData.map(([id,it,en,x,z,r,ax,az,accent])=>Object.freeze({id,it,en,terminal:{x,z,r},approach:{x:ax,z:az},accent,...commandToCity(ax,az)})));
export const COMMAND_PLANTERS=Object.freeze([{x:-5.4,z:-5.2,r:.72},{x:5.4,z:-5.2,r:.72}]);
const shelves=[{x:-7.05,z:2.1,rx:.65,rz:1.78},{x:7.05,z:2.1,rx:.65,rz:1.78}];
export const COMMAND_LOCAL_BOUNDS=Object.freeze({minX:-8.3,maxX:8.3,minZ:-8.3,maxZ:9.5});
export function commandLocalWalkable(x,z){
 if(!(Math.hypot(x,z)<=8.12||Math.abs(x)<=1.18&&z>7.9&&z<=9.5))return false;
 if(COMMAND_STATIONS.some(q=>Math.hypot(x-q.terminal.x,z-q.terminal.z)<q.terminal.r+.25))return false;
 if(shelves.some(q=>Math.abs(x-q.x)<q.rx+.24&&Math.abs(z-q.z)<q.rz+.24))return false;
 return !COMMAND_PLANTERS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.25);
}
export function cityCommandWalkable(x,z,phase='outside'){if(phase==='outside'||phase==='opening')return cityWalkable(x,z);const p=cityToCommand(x,z);return commandLocalWalkable(p.x,p.z);}
export function cityCommandRoute(a,b,phase='outside'){if(phase==='outside'||phase==='opening')return cityRoute(a,b);return worldRoute(cityToCommand(a.x,a.z),cityToCommand(b.x,b.z),commandLocalWalkable,COMMAND_LOCAL_BOUNDS).map(p=>commandToCity(p.x,p.z));}
