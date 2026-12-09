// Approved 2475 visual direction: distinct neighborhoods, irregular organic street network.
// Coordinates are shared by rendering, navigation and entrance transitions. This pilot
// deliberately does not replace the published village until its models and interiors pass QA.
import {worldRoute} from './worldNavigation.js';
export const CITY_YEAR=2475;
export const CITY_BOUNDS=Object.freeze({minX:-49,maxX:49,minZ:-54,maxZ:49});
export const CITY_START=Object.freeze({x:-16,z:35});
const node=(x,z)=>({x,z});
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const plan=(id,width,points)=>({id,width:width*.58,points:points.map(p=>node(...p))});
export const CITY_PLAZAS=[
 {id:'civic',x:-20,z:-10,rx:9.5,rz:6.5},
 {id:'market',x:21,z:19,rx:8,rz:6},
 {id:'arena-terrace',x:24,z:-30,rx:8,rz:5},
 {id:'garden',x:-28,z:18,rx:5.5,rz:4}
];
export const canalX=z=>3+4.5*Math.sin((z+8)*.047)+1.4*Math.sin(z*.112);
export const CANAL_HALF_WIDTH=3.1;
export const CITY_BRIDGES=[-40,-16,9,32].map((z,i)=>({id:'bridge-'+(i+1),z,x:canalX(z),width:2.65,length:15}));
const bridgeRoads=CITY_BRIDGES.map(b=>plan(b.id,b.width,[[b.x-14,b.z-2],[b.x-8,b.z],[b.x+8,b.z],[b.x+14,b.z+2]]));
export const CITY_ROADS=[
 plan('arrival-prom',4.6,[[-16,43],[-16,35],[-21,25],[-23,16],[-18,5],[-20,-10],[-25,-20],[-19,-31],[-15,-46]]),
 plan('civic-ring',3.2,[[-20,-10],[-31,-12],[-35,-4],[-32,6],[-23,9],[-18,5],[-12,-3],[-13,-13],[-20,-10]]),
 plan('western-high-street',3.1,[[-16,35],[-32,34],[-39,23],[-38,12],[-35,-4],[-40,-18],[-36,-35],[-24,-43],[-15,-46]]),
 plan('civic-canal',3.5,[[-20,-10],[-12,-14],[-8,-16],[canalX(-16)-8,-16]]),
 plan('north-bank',3.4,[[-15,-46],[-9,-40],[canalX(-40)-8,-40]]),
 plan('garden-bank',3.4,[[-23,16],[-14,12],[canalX(9)-8,9]]),
 plan('south-bank',3.0,[[-16,35],[-7,32],[canalX(32)-8,32]]),
 plan('east-promenade',4.2,[[17,43],[22,32],[21,19],[18,9],[24,-2],[21,-16],[24,-30],[19,-45]]),
 plan('east-civic',3.4,[[canalX(-40)+8,-40],[19,-45],[24,-30],[35,-32],[40,-25],[38,-13],[29,-5],[24,-2]]),
 plan('east-mid',3.0,[[canalX(-16)+8,-16],[21,-16],[29,-5]]),
 plan('east-market',3.3,[[canalX(9)+8,9],[18,9],[21,19],[30,24],[38,15],[40,3],[29,-5]]),
 plan('east-south',3.2,[[canalX(32)+8,32],[22,32],[35,36],[41,26],[38,15]]),
 plan('garden-alley',1.65,[[-38,12],[-42,7],[-40,0],[-35,-4]]),
 plan('hidden-water-garden',1.7,[[30,24],[30,31],[26,36],[29,41],[36,43]]),
 ...bridgeRoads
];
// Genuine civic buildings (same identifiers and gameplay destinations as official catalogue).
const building=(id,x,z,rx,rz,heading=0)=>({id,x,z,rx,rz,heading,entrance:{x:x+Math.sin(heading)*(rz+.9),z:z+Math.cos(heading)*(rz+.9)}});
export const CITY_BUILDINGS=[
 building('museum',-31,-28,5.5,5.5,.22),
 building('command',-12.5,-24.5,5.4,4.3,-.28),
 building('arena',42,-42,6.3,4.2,-.3),
 building('challenges',30.5,-16,5.6,3.9,-.3),
 building('hangar',-40,37,5.8,4.1,.4),
 building('shop',30,12.5,5.8,4.1,-.18)
];
const homes=[
 [-33.5,24.5,2.65,2.25,-.26],[-28,28,3,2.5,.15],[-13.5,27,2.8,2.3,.34],[-27.5,3.5,3,2.4,-.32],[-44,-1,2.8,2,.1],[-41.5,-7,2.9,2.1,.24],[-24,-35.5,3,2.2,-.2],[-20,-49.5,3,2.3,.25],[-12,-33.5,2.7,2,.15],
 [15,27,2.6,2.3,.2],[35,28,3,2.55,-.22],[43.5,15,2.85,2.1,.16],[29,1.5,3,2.5,-.24],[45,-19,2.85,2.5,.31],[15,-33.5,2.8,2.2,-.18],[29,-37,3.2,2.3,.15],[16,-.5,2.6,2.1,.3]
];
export const CITY_HOMES=homes.map((a,i)=>building('residence-'+(i+1),...a));
const ids=[1,2,3,6,7,8,9,11,14,17,19,20];
const trailMouths=[[-43,-45],[-27,-50],[-11,-50],[15,-50],[35,-49],[46,-36],[46,-14],[46,9],[46,31],[28,46],[-31,46],[-46,26]];
const trailStarts=[[-36,-35],[-24,-43],[-15,-46],[19,-45],[35,-32],[40,-25],[38,-13],[40,3],[41,26],[35,36],[-32,34],[-39,23]];
export const CITY_TRAILS=ids.map((id,i)=>{const a=node(...trailStarts[i]),b=node(...trailMouths[i]),mid=node((a.x+b.x)/2+(i%2?1.4:-1.1),(a.z+b.z)/2+(i%3-1)*1.5);return {id:'trail-'+id,planetId:id,kind:'trail',walkX:b.x,walkZ:b.z,path:plan('trail-'+id,2.4,[[a.x,a.z],[mid.x,mid.z],[b.x,b.z]])};});
export const CITY_HIDDEN=[{id:'garden-recess',x:36,z:43},{id:'western-courtyard',x:-42,z:3}];
// Catmull-Rom: samples are used in both geometry and deterministic route QA.
export function sampleCityRoad(points,spacing=.45){
 const out=[points[0]];
 for(let i=0;i<points.length-1;i++){
  const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
  const n=Math.max(3,Math.ceil(d(p1,p2)/spacing));
  const interpolate=(a,b,c,e,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t*t+(-a+3*b-3*c+e)*t*t*t);
  for(let k=1;k<=n;k++){const t=k/n;out.push(k===n?p2:node(interpolate(p0.x,p1.x,p2.x,p3.x,t),interpolate(p0.z,p1.z,p2.z,p3.z,t)));}
 }
 return out;
}
export function cityBuildingBlocks(x,z,b,margin=.35){
 const dx=x-b.x,dz=z-b.z,c=Math.cos(b.heading),s=Math.sin(b.heading),lx=dx*c-dz*s,lz=dx*s+dz*c;
 return (lx/(b.rx+margin))**2+(lz/(b.rz+margin))**2<1;
}
export function cityWalkable(x,z){
 if(x<CITY_BOUNDS.minX||x>CITY_BOUNDS.maxX||z<CITY_BOUNDS.minZ||z>CITY_BOUNDS.maxZ)return false;
 if(Math.abs(x-canalX(z))<CANAL_HALF_WIDTH+.32&&!CITY_BRIDGES.some(b=>Math.abs(z-b.z)<b.width/2-.2&&Math.abs(x-b.x)<b.length/2))return false;
 return ![...CITY_BUILDINGS,...CITY_HOMES].some(b=>cityBuildingBlocks(x,z,b));
}
let roadSpatial=null,roadPoints=null;
function roadIndex(){if(roadSpatial)return;roadSpatial=new Map();roadPoints=[];for(const r of [...CITY_ROADS,...CITY_ACCESS_ROADS,...CITY_TRAILS.map(t=>t.path)])for(const p of sampleCityRoad(r.points,.32)){const a={...p,w:r.width};roadPoints.push(a);const k=Math.floor(p.x/2)+','+Math.floor(p.z/2);if(!roadSpatial.has(k))roadSpatial.set(k,[]);roadSpatial.get(k).push(a);}}
export function cityStreetWalkable(x,z){if(!cityWalkable(x,z))return false;roadIndex();if(CITY_PLAZAS.some(p=>((x-p.x)/p.rx)**2+((z-p.z)/p.rz)**2<1))return true;const i=Math.floor(x/2),j=Math.floor(z/2);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const p of roadSpatial.get((i+u)+','+(j+v))||[])if(Math.hypot(x-p.x,z-p.z)<=p.w*.5+.38)return true;return false;}
export function cityRoute(from,to){if(Math.hypot(from.x-to.x,from.z-to.z)<.4)return [to];roadIndex();const nearest=p=>roadPoints.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).find(q=>cityStreetWalkable(q.x,q.z)&&worldRoute(p,q,cityWalkable,CITY_BOUNDS).length);const a=cityStreetWalkable(from.x,from.z)?from:nearest(from),b=cityStreetWalkable(to.x,to.z)?to:nearest(to);if(!a||!b)return [];const route=worldRoute(a,b,cityStreetWalkable,CITY_BOUNDS);if(!route.length)return worldRoute(from,to,cityWalkable,CITY_BOUNDS);return [...(a===from?[]:worldRoute(from,a,cityWalkable,CITY_BOUNDS)),...route,...(b===to?[]:worldRoute(b,to,cityWalkable,CITY_BOUNDS))];}
// Each door has an actual paved connection. Choose the nearest collision-free
// point on the authored street network, never draw a spur through a building.
const streetSamples=CITY_ROADS.flatMap(r=>sampleCityRoad(r.points,.45));
const allStructures=[...CITY_BUILDINGS,...CITY_HOMES];
function clearSpur(a,b,width=.85){
 const n=Math.max(1,Math.ceil(d(a,b)/.12));
 for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
  if(!cityWalkable(x,z)||allStructures.some(o=>cityBuildingBlocks(x,z,o,width*.5+.08)))return false;
 }
 return true;
}
export const CITY_ACCESS_ROADS=CITY_BUILDINGS.map(b=>{
 const start=b.entrance,near=streetSamples.slice().sort((a,c)=>d(a,start)-d(c,start));
 const target=near.find(p=>clearSpur(start,p,1.15));
 if(target)return {id:'access-'+b.id,width:1.15,points:[start,target]};
 const p=near.find(q=>clearSpur(start,q,.70));
 return p?{id:'access-'+b.id,width:.70,points:[start,p]}:null;
}).filter(Boolean);
