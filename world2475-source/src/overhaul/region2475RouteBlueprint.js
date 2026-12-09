// Technical-only route adapter for the isolated 2475 territory plans.
// The source triples are [forward, lateral, height] in metres. They are
// never flattened into world x/z or silently snapped to neighbouring paths.
export const REGION_ROUTE_SOURCE_SPECS=Object.freeze({
 1:['territorio01.json','routes','axis','width','length_m'],
 2:['territorio02.json','bidirectional_paths','points','width_m','length_m'],
 3:['region03-piano-c02-v1.json','tratti','mezzeria','larghezza_m','lunghezza_m'],
 4:['region04.json','tratti','linea','larghezza_m','lunghezza_m'],
 5:['territorio05.json','paths','line','width','length_m'],
 6:[null,'routes','asse','larghezza','metri'],
 7:['territorio07.json','routes','points','width_m','length_m'],
 8:['territorio08-piano-v1.json','tratti','punti','larghezza','metri'],
 9:['reattore09-piano-v1.json','vie','asse','larghezza','metri'],
 10:['territorio10.json','tratti','asse','larghezza_m','lunghezza_m'],
 11:['caldera11-piano-locale-v1.json','percorsi','p','larghezza','lunghezza_m'],
 12:['territorio12.json','edges','points','width','metres'],
 13:['territorio13.json','percorsi','p','larghezza','lunghezza']
});
export const REGION_WALK_MAX_SLOPE=.22;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const coordKey=p=>p.map(x=>Object.is(x,-0)?0:x).join(',');
const validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const pathLength=p=>p.slice(1).reduce((s,q,i)=>s+distance(p[i],q),0);
const slope=(p,q)=>{const run=Math.hypot(q[0]-p[0],q[1]-p[1]),rise=Math.abs(q[2]-p[2]);return run===0?(rise===0?0:Infinity):rise/run;};
const maxSlope=p=>Math.max(0,...p.slice(1).map((q,i)=>slope(p[i],q)));
const token=(index,name)=>String(index).padStart(2,'0')+':'+name;
const free=new Set([null,undefined,'','libero']);
const transportTypes=new Set(['dive','boat','flight']);
const defaultGate=(index,raw)=>free.has(raw)?null:{domain:'completed',id:token(index,raw)};
function gatePolicy(index,raw,source,from,to){
 const cond=source.gate??source.condizione??source.richiede??source.requisito??source.stato??null;
 const kind=source.kind??source.modo??source.tipo??null;
 const walkKinds=new Set([null,'walk','passo','principale','facoltativo','solo variante arena','ingresso']);
 const explicitTransport={boat:'boat',volo:'flight',flight:'flight',dive:'dive',immersione:'dive',sifone:'dive',swim:'dive'};
 let mode=walkKinds.has(kind)?'walk':Object.hasOwn(explicitTransport,kind)?explicitTransport[kind]:'unknown',gate=defaultGate(index,cond),variant=null;
 if(transportTypes.has(mode)&&!free.has(cond))gate={domain:'active',id:token(index,cond)};
 // These are explicit transport contracts in the plans, not slope guesses.
 if(index===3&&cond==='R02'){mode='dive';gate={domain:'active',id:token(index,'R02')};}
 if(index===4&&from==='ingresso'&&to==='sbarco'&&cond==='C02'){mode='dive';gate={domain:'active',id:token(index,'C02')};}
 if(index===7&&kind==='boat'){mode='boat';gate={domain:'active',id:token(index,cond)};}
 if(index===10&&kind==='volo'){mode='flight';gate={domain:'active',id:token(index,cond)};}
 if(index===5&&/^deck[012]$/.test(cond||''))gate={domain:'stable-deck',id:token(index,cond)};
 if(index===13&&kind==='solo variante arena')variant=token(index,'arena-reserve');
 return {mode,gate,variant,rawCondition:cond,rawKind:kind,invalidCondition:cond!==null&&typeof cond!=='string'};
}

export function normalizeRegionRouteBlueprint(index,raw){
 index=Number(index);const spec=REGION_ROUTE_SOURCE_SPECS[index];if(!spec)throw Error('unknown planning territory '+index);
 const [,field,pointKey,widthKey,lengthKey]=spec,collection=raw[field];
 if(!collection)throw Error('missing route collection '+field);
 const issues=[],nodes=new Map(),alias=new Map(),atCoordinate=new Map(),sourceRoutes=[],edges=[];
 const named=raw.nodes??raw.nodi??{};
 const issue=(type,data={})=>issues.push({type,...data});
 function register(p,name=null){
  if(!validPoint(p))throw Error('invalid plan coordinate '+JSON.stringify(p));
  const k=coordKey(p);let id=atCoordinate.get(k);
  if(!id){id=name||'point:'+k;atCoordinate.set(k,id);nodes.set(id,Object.freeze({id,point:Object.freeze([...p])}));}
  if(name){if(alias.has(name)&&alias.get(name)!==id){issue('node-alias-conflict',{name,point:p});return null;}
   if(id!==name&&alias.get(name)!==id)issue('coordinate-alias',{name,canonical:id,point:p});
   alias.set(name,id);
  }
  return id;
 }
 for(const [name,p] of Object.entries(named))register(p,name);
 const entries=Array.isArray(collection)?collection.map((r,i)=>[String(i),r]):Object.entries(collection);
 function connectEndpoint(p,name,edgeId,side){
  if(name!=null){
   const expected=alias.get(name);
   if(!expected){issue('undeclared-named-endpoint',{edgeId,side,name,point:p});return null;}
   if(coordKey(nodes.get(expected).point)!==coordKey(p)){issue('endpoint-coordinate-mismatch',{edgeId,side,name,expected:nodes.get(expected).point,actual:p});return null;}
   return expected;
  }
  return register(p);
 }
 for(const [key,source] of entries){
  const fromName=source.from??source.da??source.start??source.u??null,toName=source.to??source.a??source.end??source.v??null;
  const label=String(source.id??source.nome??(Array.isArray(collection)&&fromName&&toName?fromName+'→'+toName:key)),sourceId=token(index,label+'@'+key),points=source[pointKey],width=source[widthKey],declaredLength=source[lengthKey];
  if(!Array.isArray(points)||points.length<2||points.some(p=>!validPoint(p))||!Number.isFinite(width)||width<=0){issue('invalid-source-route',{sourceId});continue;}
  const from=connectEndpoint(points[0],fromName,sourceId,'from'),to=connectEndpoint(points.at(-1),toName,sourceId,'to'),actualLength=pathLength(points);
  if(!Number.isFinite(declaredLength)||Math.abs(actualLength-declaredLength)>.08)issue('declared-length-mismatch',{sourceId,declaredLength,actualLength});
  const policy=gatePolicy(index,raw,source,fromName,toName);
  // The two boat polylines explicitly describe different outbound and
  // inbound tracks; reversing the shorter track would ignore the return.
  const directedTransport=index===7&&policy.mode==='boat'&&['traino_andata','traino_ritorno'].includes(label);
  if(directedTransport)issue('metadata-directed-transport',{sourceId,label});
  const item={sourceId,sourceKey:key,label,from,to,fromName,toName,points:Object.freeze(points.map(p=>Object.freeze([...p]))),width,declaredLength,actualLength,maxSlope:maxSlope(points),bidirectional:source.bidirezionale!==false&&!directedTransport,...policy};
  sourceRoutes.push(Object.freeze(item));
  if(!from||!to)continue;
  const cuts=new Map([[0,from],[points.length-1,to]]);
  // The Caldera plan explicitly names two light-control thresholds in
  // metadata but omits a condition on the galleria polyline. Keep the
  // original exact vertices and expose this conservative metadata split.
  let lightSegment=false;
  if(index===11&&label==='galleria'){
   const left=points.findIndex(p=>coordKey(p)==='8,-6,0'),right=points.findIndex(p=>coordKey(p)==='21,-3,0');
   if(left>0&&right>left&&right<points.length-1){cuts.set(left,register(points[left],'luce_ingresso'));cuts.set(right,register(points[right],'luce_ritorno'));lightSegment=[left,right];issue('metadata-light-split',{sourceId,condition:token(index,'L01_light'),vertices:[left,right]});}
   else{issue('unresolved-light-threshold',{sourceId});continue;}
  }
  // The optional reserve begins at an explicitly authored intermediate
  // vertex of the Casa path. Split there, not at merely nearby geometry.
  if(index===13&&label==='casa'){
   const j=points.findIndex(p=>coordKey(p)==='85,54,2.3');
   if(j>0&&j<points.length-1){cuts.set(j,register(points[j],'riserva_bivio'));issue('metadata-interior-junction',{sourceId,point:points[j]});}
   else issue('unresolved-reserve-junction',{sourceId});
  }
  const ordered=[...cuts].sort((a,b)=>a[0]-b[0]);
  for(let i=1;i<ordered.length;i++){
   const [start,u]=ordered[i-1],[end,v]=ordered[i],path=item.points.slice(start,end+1),rise=maxSlope(path);
   let mode=policy.mode,gate=policy.gate,blockedReason=null;
   if(lightSegment&&start===lightSegment[0]&&end===lightSegment[1])gate={domain:'active',id:token(index,'L01_light')};
   if(index===11&&label==='lastra'){
    // Narrative declares a closed physical slab and approval-pending Earth
    // action, while the raw edge lacks a flag. Never expose as free passage.
    gate={domain:'completed',id:token(index,'lastra_appoggiata')};issue('metadata-pending-gate',{sourceId,condition:gate.id});
   }
   if(policy.invalidCondition){blockedReason='invalid-condition';issue('unsupported-gate-condition',{sourceId,condition:policy.rawCondition});}
   if(mode==='unknown'){blockedReason='unrecognized-route-mode';issue('unsupported-route-mode',{sourceId,kind:policy.rawKind});}
   if(transportTypes.has(mode)&&!gate){blockedReason='missing-transport-action';issue('unmapped-transport-action',{sourceId,mode});}
   if(mode==='walk'&&rise>REGION_WALK_MAX_SLOPE){blockedReason='slope-over-limit';issue('unsafe-walking-slope',{sourceId,maxSlope:rise});}
   if(transportTypes.has(mode)&&rise>REGION_WALK_MAX_SLOPE)issue('steep-transport-not-walk',{sourceId,mode,maxSlope:rise});
   edges.push(Object.freeze({id:sourceId+(ordered.length>2?'#'+i:''),sourceId,label,from:u,to:v,points:Object.freeze(path),width,length:pathLength(path),maxSlope:rise,mode,gate,variant:policy.variant,bidirectional:item.bidirectional,blockedReason}));
  }
 }
 const byCoord=p=>atCoordinate.get(coordKey(p));
 // The plans without named graph nodes use only exact coordinate identities.
 // Aliases for explicit reference destinations do not change any positions.
 if(index===11){if(byCoord([0,0,0]))alias.set('ingresso',byCoord([0,0,0]));if(validPoint(raw.arena?.soglia)&&byCoord(raw.arena.soglia))alias.set('arena',byCoord(raw.arena.soglia));const m=sourceRoutes.find(r=>r.label==='misuratore');if(m?.to)alias.set('misuratore',m.to);}
 if(index===13){if(byCoord([0,0,0]))alias.set('ingresso',byCoord([0,0,0]));const m=sourceRoutes.find(r=>r.label==='casa');if(m?.to)alias.set('casa',m.to);const a=sourceRoutes.find(r=>r.label==='riserva');if(a?.to)alias.set('arena',a.to);}
 // In plan 05, a deck is a mutually-exclusive *stable physical layout*,
 // not a collection of permanent unlock flags. In plan 13, upstream owner
 // must confirm the threshold complete. Inventory/revelation alone is ignored.
 const entranceGate=index===13?{domain:'completed',id:token(index,'external-threshold-open')}:null;
 return Object.freeze({index,nodes:Object.freeze([...nodes.values()]),aliases:Object.freeze(Object.fromEntries(alias)),edges:Object.freeze(edges),sourceRoutes:Object.freeze(sourceRoutes),issues:Object.freeze(issues),entranceGate});
}
export function regionBlueprintNodeId(blueprint,target){
 if(typeof target==='string')return Object.hasOwn(blueprint.aliases,target)?blueprint.aliases[target]:(blueprint.nodes.some(n=>n.id===target)?target:null);
 if(validPoint(target))return blueprint.nodes.find(n=>coordKey(n.point)===coordKey(target))?.id??null;
 return null;
}
function has(list,flag){return list instanceof Set?list.has(flag):Array.isArray(list)&&list.includes(flag);}
function gateOpen(gate,state){
 if(!gate)return true;
 if(gate.domain==='completed')return has(state.completedActions,gate.id);
 if(gate.domain==='active')return has(state.activeActions,gate.id);
 if(gate.domain==='active-or-completed'&&gate.id==='12:via:10:light:complete'&&gate.activeId==='12:L01')return has(state.completedActions,'12:via:09:flight:complete')&&(has(state.activeActions,gate.activeId)||has(state.completedActions,gate.id));
 if(gate.domain==='stable-deck')return state.stableDeck===gate.id;
 return false;
}
export function regionBlueprintEdgeOpen(blueprint,edge,state={},allowTransport=false){
 if(edge.blockedReason||!gateOpen(blueprint.entranceGate,state)||!gateOpen(edge.gate,state))return false;
 if(edge.variant&&!has(state.approvedVariants,edge.variant))return false;
 if(edge.mode==='walk')return true;
 return allowTransport&&transportTypes.has(edge.mode);
}
// Dijkstra over exact authored polyline lengths including true elevation.
// Each leg is explicitly walk OR actual traversal; mixed routes must never
// be fed directly to the ordinary walking controller.
export function planRegionBlueprintRoute(blueprint,from,to,state={},options={}){
 const start=regionBlueprintNodeId(blueprint,from),end=regionBlueprintNodeId(blueprint,to),allowTransport=options.allowTransport===true;
 if(!start||!end||!gateOpen(blueprint.entranceGate,state))return null;
 if(start===end)return {from:start,to:end,length:0,legs:[]};
 const graph=new Map(blueprint.nodes.map(n=>[n.id,[]]));
 for(const edge of blueprint.edges){
  if(!regionBlueprintEdgeOpen(blueprint,edge,state,allowTransport))continue;
  graph.get(edge.from).push({edge,to:edge.to,reversed:false});
  if(edge.bidirectional)graph.get(edge.to).push({edge,to:edge.from,reversed:true});
 }
 const dist=new Map([[start,0]]),previous=new Map(),visited=new Set();
 while(true){
  let u=null,best=Infinity;for(const [id,d] of dist)if(!visited.has(id)&&d<best){u=id;best=d;}
  if(u===null)return null;if(u===end)break;visited.add(u);
  for(const step of graph.get(u)){
   const n=best+step.edge.length;if(n+1e-9<(dist.get(step.to)??Infinity)){dist.set(step.to,n);previous.set(step.to,{...step,from:u});}
  }
 }
 const legs=[];let u=end;
 while(u!==start){
  const step=previous.get(u);if(!step)return null;
  const {edge,reversed}=step;legs.unshift(Object.freeze({edgeId:edge.id,label:edge.label,from:step.from,to:u,mode:edge.mode,gate:edge.gate,length:edge.length,points:Object.freeze(reversed?[...edge.points].reverse():[...edge.points])}));u=step.from;
 }
 return Object.freeze({from:start,to:end,length:dist.get(end),legs:Object.freeze(legs)});
}
// Query only the currently authorised *walking edge*, never an arbitrary
// union of overlapping ribbons. This prevents a close road, other level,
// underwater transport or a high-slope edge becoming an implicit shortcut.
// The caller can supply a height to reject mismatched floors.
export function regionBlueprintWalkSurface(blueprint,edgeId,point,state={},options={}){
 const edge=blueprint.edges.find(e=>e.id===edgeId);
 if(!edge||edge.mode!=='walk'||!regionBlueprintEdgeOpen(blueprint,edge,state,false)||!Array.isArray(point)||point.length<2)return null;
 const [a,b,h]=point,avatarRadius=options.avatarRadius??.32,heightTolerance=options.heightTolerance??.22,usable=edge.width/2-avatarRadius;
 if(!Number.isFinite(a)||!Number.isFinite(b)||usable<0)return null;
 let best=null;
 for(let i=1;i<edge.points.length;i++){
  const p=edge.points[i-1],q=edge.points[i],dx=q[0]-p[0],dy=q[1]-p[1],d2=dx*dx+dy*dy;
  if(!d2)continue;
  const t=Math.max(0,Math.min(1,((a-p[0])*dx+(b-p[1])*dy)/d2)),center=[p[0]+dx*t,p[1]+dy*t,p[2]+(q[2]-p[2])*t],lateral=Math.hypot(a-center[0],b-center[1]);
  if(lateral>usable||Number.isFinite(h)&&Math.abs(h-center[2])>heightTolerance)continue;
  if(!best||lateral<best.lateral)best={edgeId,segment:i-1,t,height:center[2],center,lateral,slope:slope(p,q)};
 }
 return best;
}
