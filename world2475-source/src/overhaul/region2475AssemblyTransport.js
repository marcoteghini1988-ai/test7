// Parent contract for authored regional machine traversal. Only a child
// actively executing its actual traversal may authorize a typed edge.
const has=(xs,v)=>xs instanceof Set?xs.has(v):Array.isArray(xs)&&xs.includes(v);
const p3=p=>Array.isArray(p)?p:[p?.x,p?.z,p?.y??p?.h];
export function createAssemblyTransportBridge({network,regionFor,stateFor}){
 const byId=new Map(network.edges.map(e=>[e.id,e]));
 function active(edge,state=stateFor()){
  const gate=edge?.localEdge?.gate;
  if(!edge||edge.mode==='walk'||edge.kind!=='source-local'||gate?.domain!=='active')return null;
  const region=regionFor(edge.region);for(let g=region?.group;g;g=g.parent)if(g.visible===false)return null;const t=region?.getTransportState?.()||region?.group?.userData?.getTransportState?.();
  const riding=edge.region===3?t?.avatar==='ride'&&t?.mode==='ride':edge.region===7?t?.riding===true:[4,10].includes(edge.region)?t?.avatarRide===true:edge.region===12?t?.avatarRide===true&&t?.mode===edge.mode&&['dive','boat','flight'].includes(edge.mode):false;
  if(!t||t.active!==true||!riding||t.edgeId!==edge.localEdge?.id||typeof t.motherId!=='string')return null;
  const current=p3(t.point??t.position);if(!current.every(Number.isFinite))return null;
  if(!has(state.acquiredMotherIds,t.motherId)||!gate.id.endsWith(':'+t.motherId))return null;
  return {region,transport:t,point:current,gateId:gate.id,edgeId:edge.id};
 }
 function activeFacts(state=stateFor()){
  return network.edges.flatMap(edge=>{const a=active(edge,state);return a?[a.gateId]:[];});
 }
 function query(edge,position,options={}){
  const a=active(edge);if(!a)return null;
  const p=p3(position);if(!p.every(Number.isFinite)||Math.hypot(p[0]-a.point[0],p[1]-a.point[1],p[2]-a.point[2])>.0002)return null;
  const fn=a.region.transportQuery||a.region.group?.userData?.transportQuery;
  if(typeof fn!=='function')return null;
  const hit=fn(edge.localEdge.id,p,options);if(!hit||!Number.isFinite(hit.height))return null;
  const point=p3(hit.point??hit.position);
  if(!point.every(Number.isFinite)||Math.hypot(point[0]-a.point[0],point[1]-a.point[1],point[2]-a.point[2])>.0002||Math.hypot(point[0]-p[0],point[1]-p[1])>.0002||Math.abs(point[2]-hit.height)>.0002)return null;
  if(hit.motherId&&hit.motherId!==a.transport.motherId)return null;return {...hit,point,height:hit.height,motherId:a.transport.motherId};
 }
 function presentation(edgeId){const a=active(byId.get(edgeId));return a?{mode:'ride',avatarVisible:false,shipId:a.transport.motherId}:null;}
 return {activeFacts,activeState:edgeId=>active(byId.get(edgeId)),transportEnabled:(edge,state)=>!!active(edge,state),transportQuery:query,presentation};
}
