import {regionBlueprintEdgeOpen} from './region2475RouteBlueprint.js';

// Technical greybox geometry only. Local plan [a,b,h] maps to Three
// (x=a, y=h, z=b). No final graphics, world integration, or route restyling.
const EPS=1e-8;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const unit=v=>{const l=Math.hypot(...v);return l>EPS?[v[0]/l,v[1]/l]:null;};
const normal=t=>[-t[1],t[0]];
const scale=(v,s)=>[v[0]*s,v[1]*s];
const add=(p,v,s=1)=>[p[0]+v[0]*s,p[1]+v[1]*s,p[2]];
const rotate=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const rectangle=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];
const bbox=points=>({minA:Math.min(...points.map(p=>p[0])),maxA:Math.max(...points.map(p=>p[0])),minB:Math.min(...points.map(p=>p[1])),maxB:Math.max(...points.map(p=>p[1]))});
const completed=(state,id)=>state.completedActions instanceof Set?state.completedActions.has(id):state.completedActions?.includes(id);
function geometryBuilder(T){
 const positions=[],uvs=[],indices=[],indexByPoint=new Map();
 function vertex(p){
  const key=p.map(x=>Math.round(x*1e8)).join(',');
  if(indexByPoint.has(key))return indexByPoint.get(key);
  const i=positions.length/3;positions.push(p[0],p[2],p[1]);uvs.push(p[0],p[1]);indexByPoint.set(key,i);return i;
 }
 function triangle(a,b,c){
  const area=cross(sub(b,a),sub(c,a));if(Math.abs(area)<EPS)return;
  const i=vertex(a),j=vertex(b),k=vertex(c);
  if(area>0)indices.push(i,k,j);else indices.push(i,j,k);
 }
 function quad(a,b,c,d){triangle(a,b,c);triangle(a,c,d);}
 function finish(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);
  g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
 return {triangle,quad,finish};
}

// Segment strips are split down the exact authored 3D centreline, so the
// grade remains exact at every metre. Interior corners share the same
// inner offset intersection and outer rounded fan at the authored height.
// Endpoints are BUTT-ended: no artificial cap over a closed gate or cliff.
export function buildRegionRoadRibbon(T,edge,{maxArcStep=Math.PI/18}={}){
 if(edge.mode!=='walk'||edge.blockedReason)throw Error('non-walking or unsafe edge must not become a road surface');
 const points=edge.points,half=edge.width/2;
 if(points.length<2||!(half>0))throw Error('invalid road ribbon');
 const tangents=points.slice(1).map((q,i)=>unit(sub(q,points[i])));
 if(tangents.some(t=>!t))throw Error('zero horizontal road segment');
 const sections=[],joins=[],builder=geometryBuilder(T);
 for(let i=0;i<points.length;i++){
  const p=points[i],prev=i?tangents[i-1]:null,next=i<tangents.length?tangents[i]:null;
  if(!prev||!next){const n=normal(prev||next),pair={left:add(p,n,half),right:add(p,n,-half)};sections.push({incoming:pair,outgoing:pair});continue;}
  const theta=Math.atan2(cross(prev,next),dot(prev,next)),n0=normal(prev),n1=normal(next),bisector=unit([n0[0]+n1[0],n0[1]+n1[1]]);
  if(!bisector||Math.abs(theta)>Math.PI*.95)throw Error('unresolved near-reversal corner in '+edge.id);
  const miter=half/dot(bisector,n0);
  if(Math.abs(theta)<1e-6){const pair={left:add(p,bisector,miter),right:add(p,bisector,-miter)};sections.push({incoming:pair,outgoing:pair});continue;}
  const side=theta>0?1:-1,inner=add(p,bisector,side*miter),outer0=add(p,n0,-side*half),outer1=add(p,n1,-side*half);
  const incoming=side>0?{left:inner,right:outer0}:{left:outer0,right:inner},outgoing=side>0?{left:inner,right:outer1}:{left:outer1,right:inner};
  sections.push({incoming,outgoing});
  // Fan on the outside only; the inner corner uses the common intersection.
  const first=scale(n0,-side*half),count=Math.max(1,Math.ceil(Math.abs(theta)/maxArcStep));
  let prior=outer0;
  for(let k=1;k<=count;k++){const q=k===count?outer1:add(p,rotate(first,theta*k/count));builder.triangle(p,prior,q);prior=q;}
  joins.push({vertex:i,turnRadians:theta,outerSteps:count,innerOffset:Math.abs(miter)});
 }
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],a=sections[i-1].outgoing,b=sections[i].incoming;
  builder.quad(p,a.left,b.left,q);builder.quad(p,q,b.right,a.right);
 }
 const geometry=builder.finish();
 geometry.userData={edgeId:edge.id,authoredWidth:edge.width,authoredCenterline:points,joins,endpointCaps:'butt'};
 return geometry;
}

function buildNodeJoin(T,node,radius){
 const b=geometryBuilder(T),p=node.point,count=36;let prior=add(p,[1,0],radius);
 for(let i=1;i<=count;i++){const a=i*Math.PI*2/count,q=add(p,[Math.cos(a),Math.sin(a)],radius);b.triangle(p,prior,q);prior=q;}
 const g=b.finish();g.userData={nodeId:node.id,radius,graphJunction:true};return g;
}

// Metadata extraction is explicit. If a plan gives only one bank extent,
// the other is derived for a *local technical raycast sample*, never a final
// river/gorge layout. Diagnostics name these partial footprints.
export function regionRoadHazardBlueprints(blueprint,raw={},state={}){
 const index=blueprint.index,hazards=[],diagnostics=[];
 const fail=(source)=>diagnostics.push({type:'missing-or-changed-hazard-metadata',source});
 const hazard=(id,kind,polygon,height,source,extent='declared')=>{
  if(!Array.isArray(polygon)||polygon.length<3||polygon.some(p=>p.length!==2||p.some(v=>!Number.isFinite(v)))||(kind!=='void'&&!Number.isFinite(height))){fail(source);return;}
  hazards.push({id,kind,polygon:polygon.map(p=>[...p]),height,source,extent});
  if(extent!=='declared')diagnostics.push({type:'partial-hazard-footprint-test-local-only',source,id});
 };
 const edge=(from,to)=>blueprint.sourceRoutes.find(e=>e.fromName===from&&e.toName===to||e.fromName===to&&e.toName===from);
 const byLabel=label=>blueprint.sourceRoutes.find(e=>e.label===label);
 const partialBand=(id,kind,e,axis,min,max,height,source)=>{
  if(!e||!Number.isFinite(min)||!Number.isFinite(max)){fail(source);return;}
  const b=bbox(e.points),pad=e.width/2+.5;
  const poly=axis==='a'?rectangle(min,b.minB-pad,max,b.maxB+pad):rectangle(b.minA-pad,min,b.maxA+pad,max);
  hazard(id,kind,poly,height,source,'test-local');
 };
 const match=(s,re)=>typeof s==='string'?s.match(re):null,num=(m,i)=>Number(m?.[i]);
 if(index===1){
  const r=raw.surfaces?.torrente;if(r)hazard('torrente','water',r.polygon_ab,r.water_h,'surfaces.torrente');else fail('surfaces.torrente');
 }else if(index===2){
  const r=raw.gorge;if(r?.a_limits&&r?.b_limits)hazard('gola','lower',rectangle(r.a_limits[0],r.b_limits[0],r.a_limits[1],r.b_limits[1]),r.bottom_h,'gorge');else fail('gorge');
 }else if(index===3){
  for(const [i,o] of (raw.acque||[]).entries()){
   const m=match(o.letto,/(-?[\d.]+)<a<(-?[\d.]+),\s*(-?[\d.]+)<b<(-?[\d.]+);\s*fondo h=(-?[\d.]+)/);
   if(!m){fail('acque.'+i);continue;}
   const poly=rectangle(num(m,1),num(m,3),num(m,2),num(m,4));
   const level=i===0?(completed(state,'03:scarico_aperto')?o.livelli?.[1]:o.livelli?.[0]):o.livelli?.[0];
   hazard('canale-'+i,'lower',poly,num(m,5),'acque.'+i+'.letto');hazard('acqua-'+i,'water',poly,level,'acque.'+i+'.livelli');
  }
  if(!raw.acque?.length)fail('acque');
 }else if(index===4){
  const m=match(raw.sifone,/Acqua a z=(-?[\d.]+).*fondo a (-?[\d.]+)/),e=edge('ingresso','sbarco');
  if(m&&e){const b=bbox(e.points),pad=e.width/2;const poly=rectangle(b.minA-pad,b.minB-pad,b.maxA+pad,b.maxB+pad);hazard('sifone-acqua','water',poly,num(m,1),'sifone','test-local');hazard('sifone-fondo','lower',poly,num(m,2),'sifone','test-local');}else fail('sifone');
  const bridge=match(raw.ponte,/a=(-?[\d.]+) e (-?[\d.]+).*pelo acqua z=(-?[\d.]+)/);
  if(bridge)partialBand('torrente','water',edge('riva','ponte'),'a',num(bridge,1),num(bridge,2),num(bridge,3),'ponte');else fail('ponte');
 }else if(index===5){
  for(const [i,o] of (raw.hazards||[]).entries())hazard('hazard-'+i,Number.isFinite(o.surface_h)?'water':'lower',o.ab,o.surface_h??o.bottom_h,'hazards.'+i);
  if(!raw.hazards?.length)fail('hazards');
 }else if(index===6){
  diagnostics.push({type:'no-authored-hazard-footprint',source:'source module only describes walk polylines and state flags'});
 }else if(index===7){
  const m=match(raw.collisions?.ponte,/\((-?[\d.]+),\s*(-?[\d.]+)\), alveo largo ([\d.]+) m, pelo acqua a (-?[\d.]+) m/);
  if(m)partialBand('affluente','water',edge('spalla_S','spalla_N'),'a',num(m,1)-num(m,3)/2,num(m,1)+num(m,3)/2,num(m,4),'collisions.ponte');else fail('collisions.ponte');
  diagnostics.push({type:'water-extent-and-level-unspecified',source:'collisions.fiume'});
 }else if(index===8){
  const m=match(raw.ponte,/b=(-?[\d.]+) e (-?[\d.]+), fondo z=(-?[\d.]+)/);
  if(m)partialBand('crepaccio','lower',edge('P','Q'),'b',num(m,1),num(m,2),num(m,3),'ponte');else fail('ponte');
 }else if(index===9){
  const m=match(raw.acqua,/(-?[\d.]+)<a<(-?[\d.]+), quota (-?[\d.]+)/);
  if(m)partialBand('corrente','water',edge('riva','approdo'),'a',num(m,1),num(m,2),num(m,3),'acqua');else fail('acqua');
 }else if(index===10){
  const m=match(raw.collisioni?.precipizio,/(-?[\d.]+)≤a≤(-?[\d.]+),\s*(-?[\d.]+)<b<(-?[\d.]+)/);
  if(m)hazard('precipizio','void',rectangle(num(m,1),num(m,3),num(m,2),num(m,4)),null,'collisioni.precipizio');else fail('collisioni.precipizio');
 }else if(index===11){
  const m=match(raw.canale,/b=(-?[\d.]+) e b=(-?[\d.]+), acqua a z=(-?[\d.]+).*a=(-?[\d.]+)\.\.(-?[\d.]+)/);
  if(m)hazard('canale','water',rectangle(num(m,4),num(m,1),num(m,5),num(m,2)),num(m,3),'canale');else fail('canale');
 }else if(index===12){
  const m=match(raw.ponte?.alveo,/(-?[\d.]+)≤a≤(-?[\d.]+).*acqua z=(-?[\d.]+)/);
  if(m)partialBand('alveo','water',edge('riva','ponte'),'a',num(m,1),num(m,2),num(m,3),'ponte.alveo');else fail('ponte.alveo');
 }else if(index===13){
  const m=match(raw.acqua?.fascia_locale,/a da (-?[\d.]+) a (-?[\d.]+), b da (-?[\d.]+) a (-?[\d.]+); z acqua (-?[\d.]+)/);
  if(m)hazard('canale','water',rectangle(num(m,1),num(m,3),num(m,2),num(m,4)),num(m,5),'acqua.fascia_locale');else fail('acqua.fascia_locale');
 }
 return {hazards,diagnostics};
}
function polygonGeometry(T,polygon,height){
 const contour=polygon.map(p=>new T.Vector2(p[0],p[1])),faces=T.ShapeUtils.triangulateShape(contour,[]),b=geometryBuilder(T);
 for(const f of faces)b.triangle(...f.map(i=>[...polygon[i],height]));
 return b.finish();
}
function inside(p,poly){
 let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;
 }
 return yes;
}
function intersectSegments(a,b,c,d){
 const u=sub(b,a),v=sub(d,c),w=sub(c,a),den=cross(u,v);
 if(Math.abs(den)<EPS)return false;
 const t=cross(w,v)/den,s=cross(w,u)/den;
 return t>=-EPS&&t<=1+EPS&&s>=-EPS&&s<=1+EPS;
}
function intersectsPolygon(tri,poly){
 if(tri.some(p=>inside(p,poly))||poly.some(p=>inside(p,tri)))return true;
 for(let i=0;i<tri.length;i++)for(let j=0;j<poly.length;j++)if(intersectSegments(tri[i],tri[(i+1)%tri.length],poly[j],poly[(j+1)%poly.length]))return true;
 return false;
}
function segmentPolygon(p,q,width){
 const t=unit(sub(q,p));if(!t)return null;const n=normal(t),h=width/2;
 return [add(p,n,h),add(q,n,h),add(q,n,-h),add(p,n,-h)].map(x=>x.slice(0,2));
}
function nearestHeight(p,segments){
 let best=Infinity,height=0;
 for(const [a,b] of segments){const dx=b[0]-a[0],dy=b[1]-a[1],d2=dx*dx+dy*dy;if(!d2)continue;const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d2)),d=(p[0]-a[0]-dx*t)**2+(p[1]-a[1]-dy*t)**2;if(d<best){best=d;height=a[2]+(b[2]-a[2])*t;}}
 return height;
}
function contextGeometry(T,blueprint,hazards,margin,gridStep){
 const all=blueprint.sourceRoutes.flatMap(s=>s.points),base=bbox(all),bounds={minA:base.minA-margin,maxA:base.maxA+margin,minB:base.minB-margin,maxB:base.maxB+margin};
 const segments=blueprint.edges.filter(e=>e.mode==='walk'&&!e.blockedReason).flatMap(e=>e.points.slice(1).map((q,i)=>[e.points[i],q]));
 const holes=hazards.map(h=>h.polygon);
 // Boat, flight and siphon routes must not be falsely bridged by the
 // reference terrain. The optional underwater chamber (03) may legitimately
 // run below the surface; its actual foot mesh remains absent by design.
 for(const e of blueprint.edges.filter(e=>e.mode==='boat'||e.mode==='flight'||blueprint.index===4&&e.mode==='dive'))for(let i=1;i<e.points.length;i++){const poly=segmentPolygon(e.points[i-1],e.points[i],e.width+1);if(poly)holes.push(poly);}
 const hboxes=holes.map(poly=>({poly,...bbox(poly)}));
 const w=bounds.maxA-bounds.minA,d=bounds.maxB-bounds.minB,nx=Math.max(1,Math.ceil(w/gridStep)),nz=Math.max(1,Math.ceil(d/gridStep)),rows=[],builder=geometryBuilder(T);
 for(let j=0;j<=nz;j++){
  const row=[];for(let i=0;i<=nx;i++){const a=bounds.minA+w*i/nx,b=bounds.minB+d*j/nz;row.push([a,b,nearestHeight([a,b],segments)-.65]);}rows.push(row);
 }
 function addTri(a,b,c){
  const tri=[a,b,c].map(p=>p.slice(0,2)),r=bbox(tri);
  if(hboxes.some(h=>r.minA<=h.maxA&&r.maxA>=h.minA&&r.minB<=h.maxB&&r.maxB>=h.minB&&intersectsPolygon(tri,h.poly)))return;
  builder.triangle(a,b,c);
 }
 for(let j=1;j<=nz;j++)for(let i=1;i<=nx;i++){const a=rows[j-1][i-1],b=rows[j-1][i],c=rows[j][i],d=rows[j][i-1];addTri(a,b,c);addTri(a,c,d);}
 const geometry=builder.finish();geometry.userData={referenceOnly:true,bounds,margin,holes:holes.length};return geometry;
}

export function createRegion2475RoadSurfaces(T,blueprint,state={},options={}){
 const {rawPlan={},includeContext=true,contextMargin=25,contextGridStep=7,material=null}=options;
 const group=new T.Group();group.name='Technical routes '+String(blueprint.index).padStart(2,'0');
 const edgeMeshes=new Map(),walkSurfaces=[],junctionSurfaces=[],closedDeckSurfaces=[],hazardSurfaces=[],geometries=[],ownedMaterials=[];
 const newMaterial=(parameters)=>{const m=new T.MeshStandardMaterial(parameters);ownedMaterials.push(m);return m;};
 const roadMaterial=material||newMaterial({color:0x8b8b82,roughness:.96,side:T.DoubleSide});
 let waterMaterial=null,lowerMaterial=null,terrainMaterial=null;
 const diagnostics=[];
 const attach=(g,m,name)=>{const mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;group.add(mesh);geometries.push(g);return mesh;};
 const opened=blueprint.edges.filter(e=>e.mode==='walk'&&regionBlueprintEdgeOpen(blueprint,e,state,false));
 for(const e of opened){
  try{
   const g=buildRegionRoadRibbon(T,e),mesh=attach(g,roadMaterial,e.id);mesh.userData={edgeId:e.id,walkable:true,sourceId:e.sourceId};edgeMeshes.set(e.id,mesh);walkSurfaces.push(mesh);
  }catch(error){diagnostics.push({type:'unbuildable-walking-ribbon',edgeId:e.id,error:String(error)});}
 }
 // Only the two plans that explicitly describe a physically existing
 // locked / submerged deck get a separate non-walkable reference mesh.
 // The bridge-ice plan (09) explicitly has no deck until the action ends.
 const physicalClosedDecks=blueprint.edges.filter(e=>!edgeMeshes.has(e.id)&&e.mode==='walk'&&(
  blueprint.index===2&&e.label==='ponte'&&rawPlan.gates?.N00?.before?.includes('impalcato esistente')||
  blueprint.index===3&&e.label==='valvola→riva'&&rawPlan.ostacoli?.valvola?.prima?.includes('sopra il piano')
 ));
 for(const e of physicalClosedDecks){
  try{const mesh=attach(buildRegionRoadRibbon(T,e),roadMaterial,'closed-deck:'+e.id);mesh.userData={edgeId:e.id,walkable:false,physicalDeckExists:true,gate:e.gate};closedDeckSurfaces.push(mesh);}
  catch(error){diagnostics.push({type:'unbuildable-closed-deck-reference',edgeId:e.id,error:String(error)});}
 }
 // Round graph junctions only when every incident path is an open walking
 // route. Never extend a disk over a closed gate or transport departure.
 // A selected route raycasts its own edge; junctions are explicit surfaces
 // at the authored node, not permission to jump across intersecting ribbons.
 for(const node of blueprint.nodes){
  const incident=blueprint.edges.filter(e=>e.from===node.id||e.to===node.id);
  if(incident.length<2||incident.some(e=>!edgeMeshes.has(e.id)))continue;
  const r=Math.min(...incident.map(e=>e.width/2));
  const mesh=attach(buildNodeJoin(T,node,r),roadMaterial,'node:'+node.id);
  mesh.userData={junctionNode:node.id,walkable:true,graphJunctionOnly:true};junctionSurfaces.push(mesh);
 }
 const hazardPlan=regionRoadHazardBlueprints(blueprint,rawPlan,state);diagnostics.push(...hazardPlan.diagnostics);
 const externalClosed=!!blueprint.entranceGate&&!completed(state,blueprint.entranceGate.id);
 if(externalClosed)diagnostics.push({type:'external-threshold-closed',gate:blueprint.entranceGate.id});
 for(const h of externalClosed?[]:hazardPlan.hazards){
  if(h.kind==='void')continue;
  const mat=h.kind==='water'?(waterMaterial||=newMaterial({color:0x426c78,roughness:.45,side:T.DoubleSide})):(lowerMaterial||=newMaterial({color:0x554d45,roughness:1,side:T.DoubleSide}));
  const mesh=attach(polygonGeometry(T,h.polygon,h.height),mat,'hazard:'+h.id);mesh.userData={walkable:false,hazard:h.kind,...h};hazardSurfaces.push(mesh);
 }
 let terrainContext=null;
 if(includeContext&&!externalClosed){
  if(!(contextMargin>=12)||!(contextGridStep>0))throw Error('reference context must be broad and have positive grid');
  terrainMaterial=newMaterial({color:0x566652,roughness:1,side:T.DoubleSide});
  terrainContext=attach(contextGeometry(T,blueprint,hazardPlan.hazards,contextMargin,contextGridStep),terrainMaterial,'Reference terrain—not a walk surface');terrainContext.userData={walkable:false,referenceOnly:true};
 }
 group.updateMatrixWorld(true);
 return {group,edgeMeshes,walkSurfaces,junctionSurfaces,closedDeckSurfaces,hazardSurfaces,terrainContext,hazards:hazardPlan.hazards,diagnostics,dispose(){for(const g of geometries)g.dispose();for(const m of ownedMaterials)m.dispose();group.clear();}};
}
