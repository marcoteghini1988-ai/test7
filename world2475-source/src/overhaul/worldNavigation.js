import {closedRegionGateBlocks} from './regionExploration.js';
import {WORLD_BUILDINGS,VILLAGE_TRAILS,worldWaypoints} from './worldCatalog.js';
export const VILLAGE_BOUNDS=Object.freeze({minX:-20,maxX:20,minZ:-31.5,maxZ:15.5});
export const REGION_BOUNDS=Object.freeze({minX:-9,maxX:9,minZ:-18,maxZ:13});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const within=(x,z,b)=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ;
export function villageWalkable(x,z){
 if(!within(x,z,VILLAGE_BOUNDS)||(Math.abs(x)<2.03&&Math.abs(z-3.3)<1.43))return false;
 if(WORLD_BUILDINGS.some(b=>Math.abs(x-b.x)<(b.id==='command'?2.47:3.10)&&Math.abs(z-b.z)<(b.id==='command'?2.42:2.95)))return false;
 if(VILLAGE_TRAILS.some(p=>Math.hypot(x-p.signX,z-p.signZ)<.7))return false;
 for(const sign of [-1,1]){
  for(const gardenZ of [-6.7,3.4,11.8])if(Math.hypot(x-sign*5.2,z-gardenZ)<.86)return false;
  if(Math.abs(x-sign*2.75)<.98&&Math.abs(z-5.05)<.43)return false;
 }
 return true;
}
function regionWalkability(path,radius=2){return function regionWalkable(x,z){
 if(!within(x,z,REGION_BOUNDS))return false;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a.x-dx*t,z-a.z-dz*t)<=radius)return true;
 }
 return false;
};}
function segmentValid(a,b,walkable){
 const steps=Math.ceil(distance(a,b)/.05);
 for(let i=0;i<=steps;i++){const t=steps?i/steps:0;if(!walkable(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}
 return true;
}
// Small deterministic A* grid, followed by line-of-sight simplification. It
// prevents automated travel crossing actual scene obstacles, including on touch.
export function worldRoute(from,to,walkable,bounds){
 if(!walkable(to.x,to.z))return [];
 if(segmentValid(from,to,walkable))return [to];
 const step=.5,nx=Math.floor((bounds.maxX-bounds.minX)/step)+1,nz=Math.floor((bounds.maxZ-bounds.minZ)/step)+1;
 const point=id=>({x:bounds.minX+(id%nx)*step,z:bounds.minZ+Math.floor(id/nx)*step});
 const closest=target=>{
  const gx=Math.round((target.x-bounds.minX)/step),gz=Math.round((target.z-bounds.minZ)/step);
  let best=-1,d=Infinity;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
   const x=gx+dx,z=gz+dz;if(x<0||x>=nx||z<0||z>=nz)continue;
   const id=z*nx+x,p=point(id),dist=distance(p,target);
   if(dist<d&&walkable(p.x,p.z)&&segmentValid(p,target,walkable)){best=id;d=dist;}
  }
  return best;
 };
 const start=closest(from),end=closest(to);if(start<0||end<0)return [];
 const scores=new Float64Array(nx*nz).fill(Infinity),prev=new Int32Array(nx*nz).fill(-1),closed=new Uint8Array(nx*nz);scores[start]=0;
 const open=[start];
 while(open.length){
  let best=0,value=Infinity;
  for(let i=0;i<open.length;i++){const id=open[i],f=scores[id]+distance(point(id),to);if(f<value){value=f;best=i;}}
  const id=open.splice(best,1)[0];if(closed[id])continue;if(id===end)break;closed[id]=1;
  const x=id%nx,z=Math.floor(id/nx),a=point(id);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=nx||zz>=nz)continue;const j=zz*nx+xx,b=point(j);
   if(closed[j]||!segmentValid(a,b,walkable))continue;
   const g=scores[id]+Math.hypot(dx,dz)*step;if(g<scores[j]){scores[j]=g;prev[j]=id;open.push(j);}
  }
 }
 if(!Number.isFinite(scores[end]))return [];
 const raw=[to];for(let id=end;id>=0;id=prev[id]){raw.push(point(id));if(id===start)break;}raw.push(from);raw.reverse();
 const simple=[];let i=0;
 while(i<raw.length-1){let j=raw.length-1;while(j>i+1&&!segmentValid(raw[i],raw[j],walkable))j--;simple.push(raw[j]);i=j;}
 return simple;
}
export function villageRoute(from,to,destination){const trail=destination?.kind==='trail'?destination:VILLAGE_TRAILS.find(p=>Math.hypot(p.walkX-to.x,p.walkZ-to.z)<.01);if(!trail)return worldRoute(from,to,villageWalkable,VILLAGE_BOUNDS);const points=trail.branch.slice(0,-1).map(([x,z])=>({x,z}));const out=[];let a=from;for(const b of points){const route=worldRoute(a,b,villageWalkable,VILLAGE_BOUNDS);if(!route.length&&Math.hypot(a.x-b.x,a.z-b.z)>.03)return [];out.push(...route);a=b;}return out;}
export function regionNavigation(planetId,{gates=[],passed=[],treasureBlock=null}={}){
 const path=[{x:0,z:13},...worldWaypoints(planetId)],base=regionWalkability(path),baseInterior=regionWalkability(path,1.80);
 const clear=(x,z)=>!treasureBlock||Math.hypot(x-treasureBlock.x,z-treasureBlock.z)>.47;const walkable=(x,z)=>base(x,z)&&clear(x,z)&&!closedRegionGateBlocks(x,z,gates,passed),interior=(x,z)=>baseInterior(x,z)&&clear(x,z)&&!closedRegionGateBlocks(x,z,gates,passed);
 return {walkable,routeFor:(from,to)=>{
  const safe=interior(from.x,from.z)&&interior(to.x,to.z)?worldRoute(from,to,interior,REGION_BOUNDS):[];
  return safe.length?safe:worldRoute(from,to,walkable,REGION_BOUNDS);
 }};
}
const defaultRegion=regionNavigation(1);
export const regionWalkable=defaultRegion.walkable;
export const regionRoute=defaultRegion.routeFor;
