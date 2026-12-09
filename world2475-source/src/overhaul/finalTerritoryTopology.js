// The final settlement is a pilgrimage circuit through twelve physical
// neighborhoods. Eleven relic-operated passages link adjacent neighborhoods;
// other shared edges are solid landscape, never invisible shortcuts.
const xs=[-24,-8,8,24],zs=[20,5.5,-9,-23.5,-38];
const routeCells=[[0,0],[1,0],[2,0],[2,1],[1,1],[0,1],[0,2],[1,2],[2,2],[2,3],[1,3],[0,3]];
const center=([c,r])=>({x:(xs[c]+xs[c+1])/2,z:(zs[r]+zs[r+1])/2});
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const routeIndex=(a,b)=>routeCells.findIndex((c,i)=>i<11&&((same(c,a)&&same(routeCells[i+1],b))||(same(c,b)&&same(routeCells[i+1],a))))+1;
export function finalCampaignTerritory(raw,canonicalGates){
 const centers=routeCells.map(center),gateBoundaries=[],gates=[];
 for(let i=0;i<11;i++){
  const a=centers[i],b=centers[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,x=(a.x+b.x)/2,z=(a.z+b.z)/2;
  gates.push({...canonicalGates[i],x,z,ux,uz,walkX:x-ux*1.65,walkZ:z-uz*1.65});
 }
 // Every grid edge is a visible terrain ridge; exactly eleven have openings.
 for(let row=0;row<4;row++)for(let col=0;col<2;col++){
  const gateIndex=routeIndex([col,row],[col+1,row]);gateBoundaries.push({axis:'x',fixed:xs[col+1],from:zs[row+1],to:zs[row],opening:gateIndex?(zs[row]+zs[row+1])/2:null,gateIndex,halfDepth:.6,openingHalfWidth:1.65});
 }
 for(let row=0;row<3;row++)for(let col=0;col<3;col++){
  const gateIndex=routeIndex([col,row],[col,row+1]);gateBoundaries.push({axis:'z',fixed:zs[row+1],from:xs[col],to:xs[col+1],opening:gateIndex?(xs[col]+xs[col+1])/2:null,gateIndex,halfDepth:.6,openingHalfWidth:1.65});
 }
 const start={x:centers[0].x,z:18},encounters=[],buildings=[],roads=[[start,centers[0],...centers.slice(1)]],landmarks=[];
 for(let i=0;i<12;i++){
  const c=centers[i],district=Math.min(4,1+Math.floor(i/3));
  // A small town square beside, never on, the main pilgrimage path.
  const dx=i%2?3.6:-3.6,dz=i%3===0?-3.1:3.1;
  if(i>=1&&i<=9){const e={x:c.x+dx,z:c.z+dz,sectorLevel:i,boss:false,district};encounters.push(e);roads.push([c,e]);}
  if(i===11){const e={x:c.x,z:c.z-1.9,sectorLevel:10,boss:true,district:4};encounters.push(e);roads.push([c,e]);}
  const kind=i===11?6:i===10?5:i%5+1,ox=i===11?4.8:-dx,oz=i===11?2.1:-dz;
  buildings.push({x:c.x+ox,z:c.z+oz,architecture:kind,width:i===11?4.7:3.5,rotation:i%2?.2:-.3});
  if(i<11&&i%2===0)buildings.push({x:c.x+dx,z:c.z-dz,architecture:i%2?4:1,width:3.0,rotation:.25});
  // Scenic props inside corners, outside main path and building approach.
  landmarks.push({x:c.x+5.9,z:c.z+5.0,index:i%3,height:2.4});
 }
 return {...raw,start,encounters,buildings,roads,landmarks,gateBoundaries,gates,districts:raw.story.districts.map((d,i)=>({...d,...centers[i*3+1]}))};
}
export function finalBoundaryBlocks(layout,passed,x,z){
 for(const b of layout.gateBoundaries||[]){
  const fixed=b.axis==='x'?x:z,along=b.axis==='x'?z:x;
  if(Math.abs(fixed-b.fixed)>=b.halfDepth||along<b.from||along>b.to)continue;
  if(!b.gateIndex||!passed.includes(b.gateIndex)||Math.abs(along-b.opening)>=b.openingHalfWidth)return true;
 }
 return false;
}
