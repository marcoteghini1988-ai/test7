import {WORLD_BUILDINGS,VILLAGE_PORTALS,VILLAGE_COTTAGES,VILLAGE_GARDENS,VILLAGE_FOUNTAINS,VILLAGE_FURNITURE,VILLAGE_LAMPS,worldWaypoints} from './worldCatalog.js';
export const VILLAGE_BOUNDS=Object.freeze({minX:-24,maxX:24,minZ:-33,maxZ:18});
export const REGION_BOUNDS=Object.freeze({minX:-9,maxX:9,minZ:-18,maxZ:13});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const within=(x,z,b)=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ;
const villageBoxes=[...WORLD_BUILDINGS,...VILLAGE_COTTAGES,...VILLAGE_FURNITURE];
const villageCircles=[...VILLAGE_FOUNTAINS,...VILLAGE_GARDENS,...VILLAGE_LAMPS,...VILLAGE_PORTALS.map(p=>({x:p.x,z:p.z,r:1.35}))];
// Tangential near misses are continuous, not dependent on sample spacing.
function villageSegmentClear(a,b){
 if(!villageWalkable(a.x,a.z)||!villageWalkable(b.x,b.z))return false;
 const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1;
 for(const c of villageCircles){const t=Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.z-a.z)*dz)/l));if(Math.hypot(a.x+dx*t-c.x,a.z+dz*t-c.z)<c.r+.002)return false;}
 for(const c of villageBoxes){let lo=0,hi=1;for(const [v,d,min,max] of [[a.x,dx,c.x-c.halfX-.002,c.x+c.halfX+.002],[a.z,dz,c.z-c.halfZ-.002,c.z+c.halfZ+.002]]){
  if(Math.abs(d)<1e-10){if(v<min||v>max){lo=2;break;}}
  else{const t1=(min-v)/d,t2=(max-v)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)break;}
 }if(lo<=hi)return false;}
 return true;
}
export function villageWalkable(x,z){
 if(!within(x,z,VILLAGE_BOUNDS))return false;
 if(villageBoxes.some(b=>Math.abs(x-b.x)<b.halfX&&Math.abs(z-b.z)<b.halfZ))return false;
 if(villageCircles.some(p=>Math.hypot(x-p.x,z-p.z)<p.r))return false;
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
 if(walkable===villageWalkable)return villageSegmentClear(a,b);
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
export const villageRoute=(from,to)=>worldRoute(from,to,villageWalkable,VILLAGE_BOUNDS);
export function regionNavigation(planetId){
 const path=[{x:0,z:13},...worldWaypoints(planetId)],walkable=regionWalkability(path),interior=regionWalkability(path,1.80);
 return {walkable,routeFor:(from,to)=>{
  const safe=interior(from.x,from.z)&&interior(to.x,to.z)?worldRoute(from,to,interior,REGION_BOUNDS):[];
  return safe.length?safe:worldRoute(from,to,walkable,REGION_BOUNDS);
 }};
}
const defaultRegion=regionNavigation(1);
export const regionWalkable=defaultRegion.walkable;
export const regionRoute=defaultRegion.routeFor;
