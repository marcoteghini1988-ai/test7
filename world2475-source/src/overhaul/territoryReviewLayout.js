import architectureManifest from './authoredTerritoryArchitectureManifest.json' with {type:'json'};
import {territoryStory} from './territoryStories.js';
export const TERRITORY_REVIEW_BOUNDS=Object.freeze({minX:-24,maxX:24,minZ:-38,maxZ:20});
// Four districts: residential square, working quarter, outer landscape, guardian sanctuary.
// Routes branch from the village entrance and reconnect; encounters retain their campaign IDs.
export function territoryReviewLayout(id){
 const story=territoryStory(id);if(!story)return null;
 const flip=id%2===0?-1:1, shift=(id%3-1)*1.7;
 const plans={
  1:[[-12,9],[12,3],[-11,-19],[0,-31]],
  2:[[11,11],[-13,-1],[12,-15],[-3,-32]],
  3:[[-13,5],[12,11],[13,-19],[-5,-31]],
  6:[[13,8],[-13,5],[-11,-20],[5,-31]],
  7:[[-13,11],[13,-4],[-10,-18],[5,-32]],
  8:[[12,10],[-14,-2],[12,-18],[-4,-31]],
  9:[[-13,10],[11,-1],[-14,-19],[5,-31]],
  11:[[12,8],[-13,4],[-9,-21],[3,-32]],
  14:[[-13,8],[14,3],[12,-18],[-4,-32]],
  17:[[11,10],[-12,-3],[14,-21],[-4,-31]],
  19:[[-12,11],[12,-3],[-13,-19],[4,-32]],
  20:[[12,10],[-12,7],[12,-20],[0,-31]]
 };
 const centers=plans[id].map(([x,z])=>({x,z}));
 const localOffsets=[[-3,3],[3,0],[0,-4]];
 const encounters=centers.slice(0,3).flatMap((c,i)=>localOffsets.map(([x,z],j)=>({x:c.x+x*flip,z:c.z+z,sectorLevel:i*3+j+1,boss:false,district:i+1})));
 encounters.push({...centers[3],sectorLevel:10,boss:true,district:4});
 const landmarks=centers.flatMap((c,i)=>[
  {x:c.x-5*flip,z:c.z-2,index:i%3,height:i===3?5.5:4},
  {x:c.x+5*flip,z:c.z-3,index:(i+1)%3,height:i===3?5.5:3.8},
  {x:c.x,z:c.z+5,index:(i+2)%3,height:3.3}
 ]);
 const junction={x:0,z:1},start={x:0,z:18},roads=[
 [start,{x:0,z:10},junction,{x:0,z:-12},centers[3]],
 [junction,centers[0],{x:-20*flip,z:-3},centers[2],{x:0,z:-20}],
 [junction,centers[1],{x:20*flip,z:-12},{x:0,z:-20}],
 [centers[0],{x:0,z:10},centers[1]],
 ...centers.slice(0,3).flatMap((c,i)=>encounters.filter(e=>e.district===i+1).map(e=>[c,e]))
 ];
 const nearRoad=(x,z)=>roads.some(r=>r.slice(1).some((b,i)=>{
  const a=r[i],dx=b.x-a.x,dz=b.z-a.z,k=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-a.x-k*dx,z-a.z-k*dz)<3.5;
 }));
 const occupied=(x,z)=>landmarks.some(l=>Math.hypot(x-l.x,z-l.z)<4.6)||encounters.some(l=>Math.hypot(x-l.x,z-l.z)<3)||Math.hypot(x-start.x,z-start.z)<3;
 for(let z=-34;z<=18;z+=6.4)for(let x=-21;x<=21;x+=6.6){
  const a=x+Math.sin(id*13+x*z)*.8,b=z+Math.cos(id*7+x*z)*.8;
  if(nearRoad(a,b)||occupied(a,b))continue;
  landmarks.push({x:a,z:b,index:Math.abs(Math.floor(x*7+z*3+id))%3,height:2.2+Math.abs(Math.sin(x*z+id))*1.55});
 }
 const hasArchitecture=Boolean(architectureManifest[String(id)]);
 const buildings=hasArchitecture?[
  ...centers.slice(0,3).flatMap((c,i)=>[
   {x:c.x-5*flip,z:c.z-2,architecture:i===0?1:i===1?3:5,width:i===2?3.6:4.7,rotation:0},
   {x:c.x+5*flip,z:c.z-3,architecture:i===0?4:i===1?1:4,width:4.2,rotation:Math.PI/5},
   {x:c.x,z:c.z+5,architecture:2,width:3.8,rotation:0}
  ]),
  {x:centers[3].x,z:centers[3].z-4.5,architecture:6,width:6.8,rotation:0},
  {x:-3.7,z:16,architecture:1,width:3.8,rotation:Math.PI/7},
  {x:3.7,z:16,architecture:4,width:3.8,rotation:-Math.PI/7}
 ]:[];
 if(hasArchitecture){
  for(let i=0;i<3;i++){
   const c=centers[i];
   for(const [dx,dz,a,w] of [[-5.7,3.6,1,3.4],[5.7,3.7,4,3.4],[-3.4,-6.6,i===1?3:1,3.6]]){
    const x=c.x+dx*flip,z=c.z+dz;
    if(Math.abs(x)>21||z< -34||z>17||encounters.some(e=>Math.hypot(x-e.x,z-e.z)<3.5)||buildings.some(b=>Math.hypot(x-b.x,z-b.z)<3.7))continue;
    buildings.push({x,z,architecture:a,width:w,rotation:dx>0?-.3:.6});
   }
  }
 }
 const props=hasArchitecture?landmarks.filter(l=>!buildings.some(b=>Math.hypot(l.x-b.x,l.z-b.z)<b.width*.7)):landmarks;
 const districts=story.districts.map((d,i)=>({...d,...centers[i]}));
 return {story,start,encounters,landmarks:props,buildings,roads,districts};
}
export function territoryReviewWalkable(layout,x,z){
 const b=TERRITORY_REVIEW_BOUNDS;
 return x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ&&!layout.landmarks.some(l=>Math.hypot(x-l.x,z-l.z)<1.15)&&!layout.buildings.some(b=>Math.hypot(x-b.x,z-b.z)<b.width*.72);
}

// Local landmarks are optional walking destinations, never gameplay sectors.
export function territoryLandmarkDestinations(layout){
 if(!layout?.buildings.length)return [];
 const models=architectureManifest[String(layout.story.id)]||[],seen=new Set(),out=[];
 for(const b of layout.buildings){
  if(seen.has(b.architecture))continue;
  const radius=b.width*.72+.75;
  let walk=null;
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,x=b.x+Math.sin(a)*radius,z=b.z+Math.cos(a)*radius;
   if(territoryReviewWalkable(layout,x,z)){walk={x,z};break;}
  }
  if(!walk)continue;
  seen.add(b.architecture);out.push({id:'local-building:'+b.architecture,kind:'landmark',architecture:b.architecture,nameIt:models[b.architecture-1]?.name||'Edificio',x:b.x,z:b.z,walkX:walk.x,walkZ:walk.z,labelY:2.3,overviewHidden:true,hiddenDiscovery:true,nearApproach:true,exploreCull:true,clampLabel:true});
 }
 return out;
}
