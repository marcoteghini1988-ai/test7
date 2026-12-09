// Design-stage placement for independently authored village coordinate plans.
// Each region keeps its metre scale and occupies an angular sector; no runtime
// world is replaced until the corresponding art and physical gate pass QA.
const TAU=Math.PI*2,STEP=TAU/12;
const theta=(x,z)=>Math.atan2(x,z);
const norm=x=>((x%TAU)+TAU)%TAU;
const angularDistance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export function regionFrame(angle,radius){
 const u={x:Math.sin(angle),z:Math.cos(angle)},v={x:Math.cos(angle),z:-Math.sin(angle)},origin={x:u.x*radius,z:u.z*radius};
 return {angle,radius,origin,outward:u,right:v,world(a,b){return{x:origin.x+u.x*a+v.x*b,z:origin.z+u.z*a+v.z*b};}};
}
export function requiredRegionRadius(points,{margin=12,sectorHalf=12*Math.PI/180,minRadius=165}={}){
 const t=Math.tan(sectorHalf);
 return Math.ceil(Math.max(minRadius,...points.map(([a,b])=>(Math.abs(b)+margin)/t-a+margin)));
}
export function packRegionPlans(plans,{margin=12,sectorHalf=12*Math.PI/180,minRadius=165}={}){
 if(plans.length!==12)throw Error('Twelve visible territories required; secret village is outside this spoke set.');
 const sorted=[...plans].sort((a,b)=>norm(theta(a.mouth.x,a.mouth.z))-norm(theta(b.mouth.x,b.mouth.z)));
 // Preserve order of actual city trail mouths, optimise angular turn gently.
 const bearings=sorted.map(p=>norm(theta(p.mouth.x,p.mouth.z)));
 let best=0,score=Infinity;
 for(let i=0;i<720;i++){const o=i*TAU/720,s=bearings.reduce((n,v,k)=>n+angularDistance(v,o+k*STEP)**2,0);if(s<score){best=o;score=s;}}
 return sorted.map((p,i)=>{
  const a=best+i*STEP,r=requiredRegionRadius(p.points,{margin,sectorHalf,minRadius}),f=regionFrame(a,r);
  const world=p.points.map(([x,z])=>f.world(x,z));
  return {...p,angle:f.angle,radius:r,origin:f.origin,outward:f.outward,right:f.right,world};
 });
}
export function plannedContinuousConnector(mouth,region,{spacing=1.4}={}){
 const r0=Math.hypot(mouth.x,mouth.z),r1=region.radius,a0=theta(mouth.x,mouth.z),delta=Math.atan2(Math.sin(region.angle-a0),Math.cos(region.angle-a0)),n=Math.max(2,Math.ceil((r1-r0)/spacing));
 const out=[];for(let i=0;i<=n;i++){const f=i/n,s=f*f*(3-2*f),r=r0+(r1-r0)*f,bend=1.7*Math.sin(f*Math.PI*5)*Math.sin(f*Math.PI),a=a0+delta*s+bend/r;out.push({x:r*Math.sin(a),z:r*Math.cos(a)});}out[0]={...mouth};out[n]={...region.origin};return out;
}
export function regionPlacementClear(region,sectorHalf=12*Math.PI/180){
 return region.world.every(p=>angularDistance(theta(p.x,p.z),region.angle)<=sectorHalf+.00001&&Math.hypot(p.x,p.z)>=100);
}
