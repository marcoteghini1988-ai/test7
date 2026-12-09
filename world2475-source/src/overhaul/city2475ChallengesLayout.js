import{CITY_BUILDINGS,cityWalkable,cityRoute}from'./city2475Layout.js';
import{worldRoute}from'./worldNavigation.js';
const b=CITY_BUILDINGS.find(x=>x.id==='challenges'),s=Math.sin(b.heading),c=Math.cos(b.heading);
export const CHALLENGES_FRAME=Object.freeze({heading:b.heading,origin:{x:b.x+s*(b.rz-8),z:b.z+c*(b.rz-8)}});
export const challengesToCity=(x,z)=>({x:CHALLENGES_FRAME.origin.x+x*c+z*s,z:CHALLENGES_FRAME.origin.z-x*s+z*c});
export const cityToChallenges=(x,z)=>{const dx=x-CHALLENGES_FRAME.origin.x,dz=z-CHALLENGES_FRAME.origin.z;return{x:dx*c-dz*s,z:dx*s+dz*c};};
export const CHALLENGES_ENTRY=challengesToCity(0,8.9),CHALLENGES_INSIDE=challengesToCity(0,5.6);
const data=[
 ['daily-0','Contratto 1','Contract 1',-4.5,1.35,1.05,-2.7,1.0,'#e9bc6d'],
 ['daily-1','Contratto 2','Contract 2',0,-1.25,1.32,0,.75,'#84d7dd'],
 ['daily-2','Contratto 3','Contract 3',4.5,1.35,1.05,2.7,1.0,'#c4a5e7'],
 ['ranking','Classifica giornaliera','Daily ranking',0,-5.65,1.36,0,-3.55,'#eac982']
];
export const CHALLENGE_STATIONS=Object.freeze(data.map(([id,it,en,x,z,r,ax,az,accent])=>Object.freeze({id,it,en,terminal:{x,z,r},approach:{x:ax,z:az},accent,...challengesToCity(ax,az)})));
export const CHALLENGE_PLANTERS=Object.freeze([{x:-5.7,z:-4.3,r:.71},{x:5.7,z:-4.3,r:.71}]);
const furniture=[{x:-6.55,z:3.05,rx:.65,rz:1.66},{x:6.55,z:3.05,rx:.65,rz:1.66},{x:-6.75,z:-.65,rx:.54,rz:1.4},{x:6.75,z:-.65,rx:.54,rz:1.4}];
export const CHALLENGES_BOUNDS=Object.freeze({minX:-7.8,maxX:7.8,minZ:-7.8,maxZ:9});
export function challengesLocalWalkable(x,z){
 if(!(Math.hypot(x/7.75,z/7.55)<=1||Math.abs(x)<=1.18&&z>7.3&&z<=9))return false;
 if(CHALLENGE_STATIONS.some(q=>Math.hypot(x-q.terminal.x,z-q.terminal.z)<q.terminal.r+.24))return false;
 if(furniture.some(q=>Math.abs(x-q.x)<q.rx+.24&&Math.abs(z-q.z)<q.rz+.24))return false;
 return !CHALLENGE_PLANTERS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.24);
}
export function cityChallengesWalkable(x,z,phase='outside'){if(phase==='outside'||phase==='opening')return cityWalkable(x,z);const p=cityToChallenges(x,z);return challengesLocalWalkable(p.x,p.z);}
export function cityChallengesRoute(a,b,phase='outside'){if(phase==='outside'||phase==='opening')return cityRoute(a,b);return worldRoute(cityToChallenges(a.x,a.z),cityToChallenges(b.x,b.z),challengesLocalWalkable,CHALLENGES_BOUNDS).map(p=>challengesToCity(p.x,p.z));}
