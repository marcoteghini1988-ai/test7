import {CITY_START,CITY_TRAILS,cityRoute,sampleCityRoad} from './city2475Layout.js';
import {packRegionPlans,plannedContinuousConnector} from './region2475Placement.js';
import {regionBlueprintNodeId,regionBlueprintEdgeOpen,planRegionBlueprintRoute} from './region2475RouteBlueprint.js';
import {regionRoadHazardBlueprints} from './region2475RoadSurfaces.js';
import {expectedRegionContract} from './region2475Contract.js';

// Isolated, proposal-only geography. Existing city approaches and local plans
// are retained byte-for-byte; new junctions are sockets to validate with their
// region designers, not inserted roads or approved final terrain.
const TAU=Math.PI*2,STEP=TAU/12;
const xy=p=>[p.x,p.z];
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const len=ps=>ps.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-ps[i][0],p[1]-ps[i][1],p[2]-ps[i][2]),0);
const angle=p=>Math.atan2(p[0],p[1]);
const angularDistance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const polar=(a,r,h=0)=>[Math.sin(a)*r,Math.cos(a)*r,h];
const rad=p=>Math.hypot(p[0],p[1]);
const samePoint=(a,b)=>a.every((x,i)=>Math.abs(x-b[i])<1e-7);
const id=(prefix,i)=>prefix+':'+String(i).padStart(2,'0');
const localId=(i,n)=>id('region',i)+'|'+n;
const has=(list,value)=>list instanceof Set?list.has(value):Array.isArray(list)&&list.includes(value);
const distanceSegment=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)):0;return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);};
const interior=(p,poly)=>{let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;};
const bbox=ps=>({minX:Math.min(...ps.map(p=>p[0])),maxX:Math.max(...ps.map(p=>p[0])),minZ:Math.min(...ps.map(p=>p[1])),maxZ:Math.max(...ps.map(p=>p[1]))});
function densify(points,spacing=2.4){
 const out=[[...points[0]]];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(d(a,b)/spacing));for(let k=1;k<=n;k++){const t=k/n;out.push(k===n?[...b]:a.map((v,j)=>v+(b[j]-v)*t));}}return out;
}
function positionFor(p,local){return [p.origin.x+p.outward.x*local[0]+p.right.x*local[1],p.origin.z+p.outward.z*local[0]+p.right.z*local[1],local[2]??0];}
const entryName=i=>i===5?'ing':i===8?'I':'ingresso';
// A ring link never silently replaces the main barrier. Where the proposed
// socket lies after a persistent action, reuse its exact action flag. Where
// the mandatory route is a traversal, ask the owner for a VERIFIED physical
// crossing receipt (no new ability/reward), not possession or active action.
export const INTERCONNECT_SOCKET_PROPOSALS=Object.freeze({
 1:{candidates:['case','officina'],reason:'Settlement before the separate first arena',gate:null},
 2:{candidates:['argano','cortile'],reason:'Before the existing N00 bridge gate',gate:null},
 3:{candidates:['approdo','vivaio','casa'],reason:'After the actual drain, before guardian area',gate:{completed:['03:scarico_aperto']}},
 4:{candidates:['officina','bivio','cisterna'],reason:'After physical siphon arrival, before guardian',gate:{verifiedPassage:'04:C02-sifone-arrival'}},
 5:{candidates:['rett','corte','fus'],reason:'After C03 physical entrance, outside Bank arena',gate:{completed:['05:C03_open']}},
 6:{candidates:['bivio','filtri','cucina'],reason:'After the mechanically completed junction',gate:{completed:['06:giunto']}},
 7:{candidates:['corte','spalla_N','molo_E'],reason:'After confirmed actual ferry landing',gate:{verifiedPassage:'07:R02-boat-arrival'}},
 8:{candidates:['S','T'],reason:'Beyond cleared landslide and before separate arena',gate:{completed:['08:strada_aperta']}},
 9:{candidates:['reattore','veleria','tintori'],reason:'After the physically formed ice crossing',gate:{completed:['09:ghiaccio']}},
 10:{candidates:['officina','est'],reason:'After actual flight landing, BEFORE the machinery gates',gate:{verifiedPassage:'10:E02-flight-arrival'}},
 11:{candidates:[[58,26,0],[55,16,0],[56,0,2]],reason:'After actual lighted tunnel traversal, outside arena',gate:{verifiedPassage:'11:L01-lighted-tunnel-arrival'}},
 12:{candidates:['cancello','archivio','borgo'],reason:'After stabilization, BEFORE the argano and machinery',gate:{completed:['12:stabile']}}
});

function obstacleIndex(cell=12){
 const cells=new Map(),items=[];
 function insert(o,box,pad=0){
  const n=items.length;items.push(o);
  for(let x=Math.floor((box.minX-pad)/cell);x<=Math.floor((box.maxX+pad)/cell);x++)for(let z=Math.floor((box.minZ-pad)/cell);z<=Math.floor((box.maxZ+pad)/cell);z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(n);}
 }
 function addPath(edge){for(let i=1;i<edge.points.length;i++){const a=edge.points[i-1],b=edge.points[i];insert({kind:'segment',edgeId:edge.id,a,b,width:edge.width},bbox([a,b]),edge.width/2+4);}}
 function addHazard(key,poly){insert({kind:'hazard',edgeId:key,poly},bbox(poly),4);}
 function clearPoint(p,width=1.8,allow=[],ignore=null,margin=.55){
  const found=new Set();for(let x=Math.floor(p[0]/cell)-1;x<=Math.floor(p[0]/cell)+1;x++)for(let z=Math.floor(p[1]/cell)-1;z<=Math.floor(p[1]/cell)+1;z++)for(const k of cells.get(x+','+z)||[])found.add(k);
  for(const k of found){
   const o=items[k];if(o.edgeId===ignore)continue;
   const allowed=allow.some(j=>j.edgeIds.has(o.edgeId)&&d(p,j.point)<=j.radius);if(allowed)continue;
   if(o.kind==='segment'){if(distanceSegment(p,o.a,o.b)<o.width*.5+width*.5+margin)return false;}
   else if(interior(p,o.poly)||o.poly.some((q,i)=>distanceSegment(p,q,o.poly[(i+1)%o.poly.length])<width*.5+margin))return false;
  }
  return true;
 }
 function clearLine(a,b,width=1.8,allow=[],ignore=null,margin=.55,spacing=1){const n=Math.max(1,Math.ceil(d(a,b)/spacing));for(let k=0;k<=n;k++){const t=k/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(!clearPoint(p,width,allow,ignore,margin))return false;}return true;}
 return {addPath,addHazard,clearPoint,clearLine,items};
}
class Heap{
 constructor(){this.a=[];}
 push(e){const a=this.a;a.push(e);for(let i=a.length-1;i>0;){const p=(i-1)>>1;if(a[p].f<=a[i].f)break;[a[p],a[i]]=[a[i],a[p]];i=p;}}
 pop(){const a=this.a;if(!a.length)return null;const top=a[0],last=a.pop();if(a.length){a[0]=last;for(let i=0;;){let j=i,l=i*2+1,r=l+1;if(l<a.length&&a[l].f<a[j].f)j=l;if(r<a.length&&a[r].f<a[j].f)j=r;if(j===i)break;[a[i],a[j]]=[a[j],a[i]];i=j;}}return top;}
}
function searchControls(start,goal,obstacles,width,allow){
 if(obstacles.clearLine(start,goal,width,allow))return [start,goal];
 const bound=bbox([start,goal]);
 for(const [grid,pad] of [[3,60],[4,120],[5,180]]){
  const key=(i,j)=>i+','+j,point=(i,j)=>[start[0]+i*grid,start[1]+j*grid],heap=new Heap(),cost=new Map([['0,0',0]]),prev=new Map(),closed=new Set();
  heap.push({i:0,j:0,g:0,f:d(start,goal)});let reached=null,iterations=0;
  while(heap.a.length&&iterations++<90000){
   const u=heap.pop(),k=key(u.i,u.j);if(closed.has(k))continue;closed.add(k);const p=point(u.i,u.j);
   if(d(p,goal)<grid*2.2&&obstacles.clearLine(p,goal,width,allow)){reached=k;break;}
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
    const i=u.i+di,j=u.j+dj,v=point(i,j),n=key(i,j);
    if(v[0]<bound.minX-pad||v[0]>bound.maxX+pad||v[1]<bound.minZ-pad||v[1]>bound.maxZ+pad||closed.has(n)||!obstacles.clearLine(p,v,width,allow))continue;
    const g=u.g+Math.hypot(di,dj)*grid;if(g+1e-8<(cost.get(n)??Infinity)){cost.set(n,g);prev.set(n,k);heap.push({i,j,g,f:g+d(v,goal)});}
   }
  }
  if(reached!==null){
   const route=[goal];let k=reached;while(k){const [i,j]=k.split(',').map(Number);route.unshift(point(i,j));k=prev.get(k);}route[0]=start;
   // Simplify only with checked physical line-of-sight, not arbitrary snaps.
   const controls=[start];for(let i=0;i<route.length-1;){let j=route.length-1;while(j>i+1&&!obstacles.clearLine(route[i],route[j],width,allow))j--;controls.push(route[j]);i=j;}return controls;
  }
 }
 return null;
}
function maxTurnDegrees(points){
 let max=0;for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],ux=b[0]-a[0],uz=b[1]-a[1],vx=c[0]-b[0],vz=c[1]-b[1],l=Math.hypot(ux,uz)*Math.hypot(vx,vz);if(l>1e-10)max=Math.max(max,Math.acos(Math.max(-1,Math.min(1,(ux*vx+uz*vz)/l)))*180/Math.PI);}return max;
}
function cleanPoints(ps){const out=[];for(const p of ps)if(!out.length||d(out.at(-1),p)>.0001)out.push(p);return out;}
function roundedControls(controls,obstacles,width,allow){
 const ps=cleanPoints(controls);if(ps.length<3)return ps;const out=[ps[0]];
 for(let i=1;i<ps.length-1;i++){
  const a=ps[i-1],b=ps[i],c=ps[i+1],l=d(a,b),m=d(b,c);let trim=Math.min(14,l*.31,m*.31),rounded=null;
  for(let retry=0;retry<12&&trim>.025;retry++,trim*=.65){
   const p=[b[0]-(b[0]-a[0])*trim/l,b[1]-(b[1]-a[1])*trim/l],q=[b[0]+(c[0]-b[0])*trim/m,b[1]+(c[1]-b[1])*trim/m],arc=[];
   const count=Math.max(18,Math.ceil(trim*3));
   for(let j=0;j<=count;j++){const t=j/count,s=1-t;arc.push([p[0]*s*s+2*b[0]*s*t+q[0]*t*t,p[1]*s*s+2*b[1]*s*t+q[1]*t*t]);}
   if(obstacles.clearLine(out.at(-1),arc[0],width,allow)&&arc.every((p,j)=>!j||obstacles.clearLine(arc[j-1],p,width,allow))){rounded=arc;break;}
  }
  out.push(...(rounded||[b]));
 }
 out.push(ps.at(-1));return cleanPoints(out);
}
function physicalCurve(start,goal,obstacles,width,allow,seed=0){
 const a=start.slice(0,2),b=goal.slice(0,2),controls=searchControls(a,b,obstacles,width,allow);if(!controls)return null;
 // Winding intermediate controls, followed by gentle rounded Catmull-Rom
 // bends only if the entire curve still clears the existing graph.
 const organic=[controls[0]];
 for(let i=1;i<controls.length;i++){
  const p=controls[i-1],q=controls[i],L=d(p,q),nx=(q[1]-p[1])/(L||1),nz=-(q[0]-p[0])/(L||1);
  const amplitude=Math.min(24,L*.12),sign=Math.sin(seed*2.17+i*1.89)>0?1:-1;
  for(const t of L>25?[.25,.52,.77]:[]){
   const wave=Math.sin(t*Math.PI*2)*Math.sin(Math.PI*t)*amplitude*sign;
   organic.push([p[0]+(q[0]-p[0])*t+nx*wave,p[1]+(q[1]-p[1])*t+nz*wave]);
  }
  organic.push(q);
 }
 const curve=xs=>sampleCityRoad(xs.map(([x,z])=>({x,z})),1.8).map(xy);
 const options=[roundedControls(organic,obstacles,width,allow),curve(organic),roundedControls(controls,obstacles,width,allow),curve(controls),densify(controls,1.8)].map(cleanPoints);
 const candidates=options.filter(ps=>ps.every((p,i)=>!i||obstacles.clearLine(ps[i-1],p,width,allow)));
 const safe=candidates.find(ps=>maxTurnDegrees(ps)<45)||candidates.sort((a,b)=>maxTurnDegrees(a)-maxTurnDegrees(b))[0];
 if(!safe)return null;
 const ps=densify(safe,2.4),progress=[0];for(let i=1;i<ps.length;i++)progress.push(progress.at(-1)+d(ps[i-1],ps[i]));const total=progress.at(-1),hill=Math.min(2.5,total*.012)*Math.sin(seed*.71);
 const world=ps.map((p,i)=>{const f=total?progress[i]/total:0;return [p[0],p[1],start[2]+(goal[2]-start[2])*f+hill*Math.sin(Math.PI*f)];});world[0]=[...start];world[world.length-1]=[...goal];return world;
}
function outerEnvelope(placements){
 const observed=placements.flatMap(p=>p.world.map(v=>xy(v))),peaks=observed.map(p=>({a:angle(p),r:rad(p)}));
 function rawRadiusAt(a,buffer){
  // Follow the actual uneven territory extremities; larger protrusions
  // produce ridges, shorter neighbouring territories allow inlets. This is
  // deliberately not a constant circle nor a rectangular grid perimeter.
  const first=placements[0].angle,offset=((a-first)%TAU+TAU)%TAU,k=Math.min(11,Math.floor(offset/STEP)),f=(offset-k*STEP)/STEP,p=placements[k],q=placements[(k+1)%12];
  const rp=Math.max(...p.world.map(v=>Math.hypot(v.x,v.z))),rq=Math.max(...q.world.map(v=>Math.hypot(v.x,v.z))),smooth=f*f*(3-2*f);
  // A broad baseline keeps the red perimeter OUTSIDE the regions. A pure
  // local point envelope could dive into a near-city gap between two very
  // narrow spokes; blend the neighbouring real extents instead.
  const baseline=rp+(rq-rp)*smooth+buffer-Math.min(42,18+Math.abs(rq-rp)*.06)*Math.sin(Math.PI*f)**2;
  const localClearance=Math.max(...peaks.map(p=>p.r+buffer-1500*angularDistance(a,p.a)));
  return Math.max(baseline,localClearance)+6+4*(1+Math.sin(a*7+.7))+3*(1+Math.sin(a*13-1.2));
 }
 function radiusAt(a,buffer){const delta=.012;return (rawRadiusAt(a-3*delta,buffer)+6*rawRadiusAt(a-2*delta,buffer)+15*rawRadiusAt(a-delta,buffer)+20*rawRadiusAt(a,buffer)+15*rawRadiusAt(a+delta,buffer)+6*rawRadiusAt(a+2*delta,buffer)+rawRadiusAt(a+3*delta,buffer))/64;}
 function heightAt(a){
  const weights=placements.map(p=>Math.exp(-(angularDistance(a,p.angle)**2)/.11)),sum=weights.reduce((x,y)=>x+y,0);
  return placements.reduce((s,p,i)=>s+p.socketAltitude*weights[i],0)/sum+1.4*Math.sin(3*a+.2);
 }
 return {radiusAt,heightAt};
}
function gateForSocket(index,p){
 if(!p.gate)return null;
 return {...p.gate,motherId:expectedRegionContract(index).requiredMotherId,proposal:true};
}

export function buildRegion2475Interconnect(blueprints,{rawPlans=[]}={}){
 const visible=blueprints.filter(b=>b.index>=1&&b.index<=12).sort((a,b)=>a.index-b.index);
 if(visible.length!==12)throw Error('Exactly twelve visible technical plans required; hidden13 must remain outside this network.');
 const bpByIndex=new Map(visible.map(b=>[b.index,b])),issues=[],nodes=new Map(),edges=[],obstacles=obstacleIndex(),sourceEdges=[],newEdges=[],sockets=[];
 const addNode=(node)=>{if(nodes.has(node.id))throw Error('duplicate node '+node.id);nodes.set(node.id,node);return node;};
 const addEdge=(edge,{obstacle=true,original=false}={})=>{
  const a=nodes.get(edge.from),b=nodes.get(edge.to);if(!a||!b||!samePoint(a.point,edge.points[0])||!samePoint(b.point,edge.points.at(-1)))throw Error('broken exact endpoint '+edge.id);
  edge.length=len(edge.points);edge.bidirectional=edge.bidirectional!==false;
  const points=edge.points,head=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]),grade=(a,b)=>(b[2]-a[2])/d(a,b);
  const signature=edge.kind==='source-local'?JSON.stringify(edge.localEdge.gate??null):JSON.stringify(edge.gate??null);
  edge.maxSlope=Math.max(0,...points.slice(1).map((q,i)=>d(points[i],q)>1e-8?Math.abs(grade(points[i],q)):0));
  edge.maxTurnDegrees=maxTurnDegrees(points);
  const first=points.find(p=>d(p,points[0])>1e-7)||points[1],last=[...points].reverse().find(p=>d(p,points.at(-1))>1e-7)||points.at(-2);
  edge.ports={from:{id:edge.id+':from',nodeId:edge.from,world:[...a.point],heading:head(points[0],first),width:edge.width,slope:grade(points[0],first),gatePredicate:signature},to:{id:edge.id+':to',nodeId:edge.to,world:[...b.point],heading:head(points.at(-1),last),width:edge.width,slope:grade(points.at(-1),last),gatePredicate:signature}};
edges.push(edge);if(original)sourceEdges.push(edge);else newEdges.push(edge);if(obstacle)obstacles.addPath(edge);return edge;
 };
 const placements=packRegionPlans(visible.map((b,i)=>({index:b.index,id:CITY_TRAILS[i].planetId,mouth:{x:CITY_TRAILS[i].walkX,z:CITY_TRAILS[i].walkZ},points:b.sourceRoutes.flatMap(s=>s.points)})));
 const byPlacement=new Map(placements.map(p=>[p.index,p]));
 const city=addNode({id:'city',point:[CITY_START.x,CITY_START.z,0],kind:'city'});
 // Copy the real local graph, with exact source points / modes / gate flags.
 for(const p of placements){
  const b=bpByIndex.get(p.index);
  for(const n of b.nodes)addNode({id:localId(p.index,n.id),point:positionFor(p,n.point),kind:'local',region:p.index,localNodeId:n.id});
  for(const e of b.edges)addEdge({id:id('local-edge',p.index)+'|'+e.id,from:localId(p.index,e.from),to:localId(p.index,e.to),points:e.points.map(q=>positionFor(p,q)),width:e.width,mode:e.mode,kind:'source-local',region:p.index,localEdge:e,bidirectional:e.bidirectional},{original:true});
  const raw=rawPlans[p.index-1]||{},haz=regionRoadHazardBlueprints(b,raw);
  for(const h of haz.hazards)obstacles.addHazard(id('hazard',p.index)+'|'+h.id,h.polygon.map(q=>positionFor(p,[q[0],q[1],0]).slice(0,2)));
  if(haz.diagnostics.length)issues.push({type:'hazard-footprint-review',region:p.index,details:haz.diagnostics});
  const entry=nodes.get(localId(p.index,regionBlueprintNodeId(b,entryName(p.index))));
  const mouth=addNode({id:id('city-mouth',p.index),point:[p.mouth.x,p.mouth.z,0],kind:'city-mouth',region:p.index});
  const connector=plannedContinuousConnector(p.mouth,p).map(v=>[v.x,v.z,0]);
  const split=Math.max(2,Math.min(connector.length-3,Math.floor(connector.length*(.58+.06*Math.sin(p.index*1.41)))));
  const spoke=addNode({id:id('spoke',p.index),point:connector[split],kind:'spoke-junction',region:p.index,proposal:true,junctionBlendRadius:5.5});
  const cpath=cityRoute(CITY_START,p.mouth).map(v=>[v.x,v.z,0]);if(!cpath.length)throw Error('city access missing '+p.index);
  if(!samePoint(cpath[0],city.point))cpath.unshift(city.point);cpath[cpath.length-1]=mouth.point;
  addEdge({id:id('city-access',p.index),from:city.id,to:mouth.id,points:cpath,width:1.8,mode:'walk',kind:'source-city-access',region:p.index,cityHeightSchematic:true},{obstacle:false,original:true});
  addEdge({id:id('city-spoke-in',p.index),from:mouth.id,to:spoke.id,points:connector.slice(0,split+1),width:1.65,mode:'walk',kind:'source-city-connector',region:p.index},{original:true});
  const tail=connector.slice(split);tail[tail.length-1]=entry.point;
  addEdge({id:id('city-spoke-out',p.index),from:spoke.id,to:entry.id,points:tail,width:1.65,mode:'walk',kind:'source-city-connector',region:p.index},{original:true});
  const proposal=INTERCONNECT_SOCKET_PROPOSALS[p.index],n=regionBlueprintNodeId(b,proposal.candidates[0]);p.socketAltitude=b.nodes.find(v=>v.id===n)?.point[2]??0;
 }
 const {radiusAt,heightAt}=outerEnvelope(placements),ringOrder=placements.map(p=>p.index);
 // Exact half-sector gap nodes give continuous shared ring sockets.
 let ringData=null;
 for(const buffer of [36,50,70,95]){
  const segments=[];
  for(let i=0;i<placements.length;i++){
   const p=placements[i],next=placements[(i+1)%placements.length],a=p.angle;
   for(let half=0;half<2;half++){
    const startAngle=a+half*STEP/2,endAngle=startAngle+STEP/2,points=[];
    for(let j=0;j<=60;j++){const theta=startAngle+(endAngle-startAngle)*j/60;points.push(polar(theta,radiusAt(theta,buffer),heightAt(theta)));}
    segments.push({region:p.index,next:next.index,half,points:densify(points,2.4),angle:startAngle});
   }
  }
  if(segments.every(s=>s.points.every((p,i)=>!i||obstacles.clearLine(s.points[i-1],p,2.05)))){ringData={segments,buffer};break;}
 }
 if(!ringData)throw Error('outer envelope cannot clear authored local geometry');
 for(let i=0;i<placements.length;i++){
  const p=placements[i],s=ringData.segments[i*2],g=ringData.segments[i*2+1];
  addNode({id:id('ring',p.index),point:s.points[0],kind:'outer-ring',region:p.index,proposal:true});
  addNode({id:id('gap',p.index),point:g.points[0],kind:'outer-junction',region:p.index,proposal:true,junctionBlendRadius:5.5});
 }
 for(const s of ringData.segments){
  const from=id(s.half?'gap':'ring',s.region),to=s.half?id('ring',s.next):id('gap',s.region),points=s.points;
  points[0]=nodes.get(from).point;points[points.length-1]=nodes.get(to).point;
  addEdge({id:id(s.half?'outer-B':'outer-A',s.region),from,to,points,width:2.05,mode:'walk',kind:'outer-ring',region:s.region,proposal:true});
 }
 const incident=n=>new Set(edges.filter(e=>e.from===n||e.to===n).map(e=>e.id));
 const allowed=n=>({point:nodes.get(n).point,edgeIds:incident(n),radius:5.5});
 function proposalEdge({edgeId,from,to,width=1.8,kind,gate=null,region=null,seed=0,extra={}}){
  const a=nodes.get(from),b=nodes.get(to);if(!a||!b)return null;
  const points=physicalCurve(a.point,b.point,obstacles,width,[allowed(from),allowed(to)],seed);
  if(!points)return null;
  return addEdge({id:edgeId,from,to,points,width,mode:'walk',kind,gate,region,proposal:true,...extra});
 }
 // Each local plan gets its own physical outer link, connecting a recommended
 // node on the safe side of mandatory gates. Post-gate links stay locked
 // until the exact local action / verified passage receipt is supplied.
 for(const p of placements){
  const b=bpByIndex.get(p.index),proposal=INTERCONNECT_SOCKET_PROPOSALS[p.index],gate=gateForSocket(p.index,proposal);
  let link=null,selected=null;
  for(const candidate of proposal.candidates){
   const n=regionBlueprintNodeId(b,candidate);if(!n)continue;
   const from=localId(p.index,n),to=id('gap',p.index);
   link=proposalEdge({edgeId:id('outer-exit',p.index),from,to,width:1.85,kind:'outer-exit',gate,region:p.index,seed:p.index*3.1});
   if(link){selected=n;break;}
  }
  if(!link){issues.push({type:'exit-socket-clearance-unresolved',region:p.index,candidates:proposal.candidates});continue;}
  const port=link.ports.from,opposite=Math.atan2(Math.sin(port.heading+Math.PI),Math.cos(port.heading+Math.PI));
  sockets.push({socketId:id('socket:outer',p.index),edgeId:link.id,localSide:{world:[...port.world],heading:port.heading,width:port.width,slope:port.slope,gatePredicate:port.gatePredicate},networkSide:{world:[...port.world],heading:opposite,width:port.width,slope:-port.slope,gatePredicate:port.gatePredicate},junctionBlendRadius:5.5,junctionTaper:'Draft local stub must meet this exact point/height/width; smoothly taper existing street at the owner-approved junction.',region:p.index,localNodeId:selected,localPoint:b.nodes.find(n=>n.id===selected).point,worldPoint:nodes.get(link.from).point,ringNode:link.to,gate,reason:proposal.reason,approved:false});
 }
 // A non-uniform inner network of adjacent spokes: no need to return to
 // the city, and no link enters the far side of a regional progression gate.
 const freePairs=new Set([0,2,3,5,7,9,10]);
 const latePairs=new Map([[1,'E02'],[6,'L04'],[11,'L03']]);
 for(let k=0;k<placements.length;k++){
  if(!freePairs.has(k)&&!latePairs.has(k))continue;
  const a=placements[k].index,b=placements[(k+1)%placements.length].index,late=latePairs.get(k),gate=late?{motherId:late,completed:['interconnect:late:'+a+'-'+b+':physical-complete'],proposal:true,mechanism:'TBD region owner and Marco'}:null;
  const e=proposalEdge({edgeId:'cross:'+a+'-'+b,from:id('spoke',a),to:id('spoke',b),width:late?1.65:1.9,kind:late?'late-crosslink':'crosslink',gate,seed:k*2.8+6,extra:{optionalShortcut:!!late}});
  if(!e)issues.push({type:'crosslink-clearance-unresolved',between:[a,b],late:late||null});
 }
 // Farther inland links between actual district sockets make the network
 // useful well beyond the central spokes. The complete prerequisite
 // contract of BOTH endpoint districts applies; an outside road never
 // skips a locked regional gate.
 const socketByRegion=new Map(sockets.map(s=>[s.region,s]));
 for(const [a,b] of [[2,3],[3,4],[5,6],[6,7],[9,10],[1,12]]){
  const A=socketByRegion.get(a),B=socketByRegion.get(b);if(!A||!B)continue;
  const requirements=[A.gate,B.gate].filter(Boolean),motherIds=[...new Set(requirements.map(g=>g.motherId).filter(Boolean))],completed=[...new Set(requirements.flatMap(g=>g.completed||[]))],verifiedPassages=[...new Set(requirements.map(g=>g.verifiedPassage).filter(Boolean))];
  const gate=requirements.length?{requiredMotherIds:motherIds,completed,verifiedPassages,proposal:true,mechanism:'Reuse both original region gate/arrival confirmations; no new power or reward'}:null;
  const e=proposalEdge({edgeId:'district-cross:'+a+'-'+b,from:localId(a,A.localNodeId),to:localId(b,B.localNodeId),width:1.75,kind:'district-crosslink',gate,seed:a*4.2+b,extra:{optionalShortcut:true}});
  if(!e)issues.push({type:'district-crosslink-clearance-unresolved',between:[a,b]});
 }
 // Potential discovery paths are physical dead-end locations only. Their
 // exact cave/treasure content and rewards remain intentionally undecided.
 for(const i of [2,5,8,11]){
  const p=byPlacement.get(i),from=id('ring',i),start=nodes.get(from),a=angle(start.point),r=rad(start.point);
  let branch=null,node=null;
  for(const [inward,delta] of [[42,.035],[58,-.045],[32,.065],[48,-.075]]){
   const target=polar(a+delta,r-inward,start.point[2]-1.2);if(!obstacles.clearPoint(target,1.55,[]))continue;
   node=addNode({id:id('candidate',i),point:target,kind:'discovery-candidate',region:i,proposal:true,content:null,reward:null,visibility:'discover-on-foot'});
   branch=proposalEdge({edgeId:id('discovery-path',i),from,to:node.id,width:1.55,kind:'discovery-path',seed:i*7.1,extra:{content:'TBD',reward:null}});
   if(branch)break;nodes.delete(node.id);node=null;
  }
  if(!branch)issues.push({type:'discovery-path-clearance-unresolved',region:i});
 }
 return {status:'Technical proposal only; no art or integration approved',nodes:[...nodes.values()],edges,sourceEdges,newEdges,placements:placements.map(p=>({index:p.index,id:p.id,origin:p.origin,angle:p.angle,radius:p.radius})),ringOrder,ringBuffer:ringData.buffer,sockets,issues,hiddenRegionExcluded:true};
}
// Optional live-campaign permit. Absent in the isolated all-map review.
const regionNodeIndexes=new WeakMap();
export function interconnectRegionAllowed(network,edge,state={}){
 const permitted=state.unlockedRegionOrders;
 if(!Array.isArray(permitted))return true;
 let nodes=regionNodeIndexes.get(network);
 if(!nodes){nodes=new Map(network.nodes.map(n=>[n.id,n.region]));regionNodeIndexes.set(network,nodes);}
 const orders=[edge.region,nodes.get(edge.from),nodes.get(edge.to)].map(Number).filter(n=>Number.isInteger(n)&&n>0);
 return orders.every(n=>permitted.includes(n));
}
export function interconnectEdgeOpen(network,edge,blueprints,state={},options={}){
 if(!interconnectRegionAllowed(network,edge,state))return false;
 if(options.excludeCity&&edge.kind==='source-city-access')return false;
 if(edge.kind==='source-local'){const b=blueprints.find(b=>b.index===edge.region);return !!b&&regionBlueprintEdgeOpen(b,edge.localEdge,state,options.allowTransport===true);}
 if(!edge.gate)return true;
 if(edge.gate.motherId&&!has(state.acquiredMotherIds,edge.gate.motherId))return false;
 if(edge.gate.requiredMotherIds?.some(x=>!has(state.acquiredMotherIds,x)))return false;
 if(edge.gate.completed?.some(x=>!has(state.completedActions,x)))return false;
 if(edge.gate.verifiedPassage&&!has(state.verifiedPassages,edge.gate.verifiedPassage))return false;
 if(edge.gate.verifiedPassages?.some(x=>!has(state.verifiedPassages,x)))return false;
 return true;
}
export function findInterconnectRoute(network,blueprints,from,to,state={},options={}){
 const ns=new Map(network.nodes.map(n=>[n.id,n]));if(!ns.has(from)||!ns.has(to))return null;
 const graph=new Map(network.nodes.map(n=>[n.id,[]]));
 for(const e of network.edges){if(!interconnectEdgeOpen(network,e,blueprints,state,options))continue;graph.get(e.from).push({edge:e,to:e.to,rev:false});if(e.bidirectional)graph.get(e.to).push({edge:e,to:e.from,rev:true});}
 const dist=new Map([[from,0]]),prev=new Map(),heap=new Heap(),done=new Set();heap.push({id:from,g:0,f:0});
 while(heap.a.length){const u=heap.pop();if(done.has(u.id))continue;done.add(u.id);if(u.id===to)break;
  for(const s of graph.get(u.id)){const n=u.g+s.edge.length;if(n+1e-8<(dist.get(s.to)??Infinity)){dist.set(s.to,n);prev.set(s.to,{...s,from:u.id});heap.push({id:s.to,g:n,f:n});}}
 }
 if(!dist.has(to))return null;
 const legs=[];let at=to;while(at!==from){const s=prev.get(at);if(!s)return null;legs.unshift({edgeId:s.edge.id,kind:s.edge.kind,mode:s.edge.mode,from:s.from,to:at,length:s.edge.length,points:s.rev?[...s.edge.points].reverse():s.edge.points});at=s.from;}
 return {from,to,length:dist.get(to),legs};
}
export function regionInterconnectNodeId(index,blueprint,target){const local=regionBlueprintNodeId(blueprint,target);return local?localId(index,local):null;}

export function auditInterconnectGeometry(network,blueprints,{rawPlans=[]}={}){
 const obstacle=obstacleIndex(),ns=new Map(network.nodes.map(n=>[n.id,n])),errors=[],stats={samples:0,maxSlope:0,maxTurnDegrees:0};
 for(const e of network.edges.filter(e=>e.kind!=='source-city-access'))obstacle.addPath(e);
 for(const p of network.placements){
  const b=blueprints.find(x=>x.index===p.index),frame={...p,outward:{x:Math.sin(p.angle),z:Math.cos(p.angle)},right:{x:Math.cos(p.angle),z:-Math.sin(p.angle)}},haz=regionRoadHazardBlueprints(b,rawPlans[p.index-1]||{});
  for(const h of haz.hazards)obstacle.addHazard('hazard:'+p.index+'|'+h.id,h.polygon.map(q=>positionFor(frame,[q[0],q[1],0]).slice(0,2)));
 }
 for(const e of network.newEdges){
  const allow=[e.from,e.to].map(n=>({point:ns.get(n).point,edgeIds:new Set(network.edges.filter(x=>x.from===n||x.to===n).map(x=>x.id)),radius:5.5}));
  stats.maxSlope=Math.max(stats.maxSlope,e.maxSlope);stats.maxTurnDegrees=Math.max(stats.maxTurnDegrees,e.maxTurnDegrees);
  for(let i=1;i<e.points.length;i++){
   const a=e.points[i-1],b=e.points[i];stats.samples+=Math.max(1,Math.ceil(d(a,b)/.45));
   // Resample every 45cm. Enforce actual combined road half-widths plus
   // 30cm clear separation outside the explicit 5.5m merge junctions.
   if(!obstacle.clearLine(a,b,e.width,allow,e.id,.30,.45)){errors.push({type:'unexpected-geometry-intersection',edgeId:e.id,segment:i});break;}
  }
  if(e.maxSlope>.22)errors.push({type:'steep-proposal',edgeId:e.id,slope:e.maxSlope});
 }
 return {...stats,errors};
}
