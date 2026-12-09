// Browser-safe reconstruction of the exact offline-generated interconnect
// graph. No A*/packing/rebuilding on mobile; only Three ribbon chunks and
// local proximity terrain are created by the physical provider.
export const INTERCONNECT_RUNTIME_SCHEMA='region2475-interconnect-runtime-v1';
const HAZARD_FIELDS=['surfaces','superfici','gorge','acque','sifone','ponte','hazards','collisions','collisioni','acqua','canale','gates','ostacoli'];
export function compactInterconnectHazardPlan(raw={}){const out={};for(const k of HAZARD_FIELDS)if(Object.hasOwn(raw,k))out[k]=raw[k];return out;}
export function packRegion2475InterconnectRuntime(network,blueprints,rawPlans=[]){
 const visible=blueprints.filter(b=>b.index>=1&&b.index<=12).sort((a,b)=>a.index-b.index);
 if(visible.length!==12||!network.hiddenRegionExcluded||network.nodes.some(n=>n.region===13))throw Error('visible network must exclude hidden territory');
 const {edges,sourceEdges,newEdges,...rest}=network;
 return {
  schema:INTERCONNECT_RUNTIME_SCHEMA,coordinates:['x','z','height'],blueprints:visible,
  hazardPlans:visible.map(b=>compactInterconnectHazardPlan(rawPlans[b.index-1])),
  network:{...rest,edges:edges.map(e=>{const {localEdge,...edge}=e;return localEdge?{...edge,localEdgeId:localEdge.id}:edge;}),sourceEdgeIds:sourceEdges.map(e=>e.id),newEdgeIds:newEdges.map(e=>e.id)}
 };
}
export function reviveRegion2475InterconnectRuntime(bundle){
 if(bundle?.schema!==INTERCONNECT_RUNTIME_SCHEMA||JSON.stringify(bundle.coordinates)!=='["x","z","height"]'||bundle.blueprints?.length!==12||bundle.hazardPlans?.length!==12||!bundle.network?.hiddenRegionExcluded)throw Error('unsupported interconnect runtime schema');
 const blueprints=bundle.blueprints,bpByIndex=new Map(blueprints.map(b=>[b.index,b])),localEdges=new Map(blueprints.flatMap(b=>b.edges.map(e=>[b.index+'|'+e.id,e])));
 if(bpByIndex.size!==12||Array.from({length:12},(_,i)=>i+1).some(i=>!bpByIndex.has(i)))throw Error('missing visible blueprint');
 const {sourceEdgeIds,newEdgeIds,edges:packedEdges,...rest}=bundle.network;
 if(rest.nodes?.some(n=>n.region===13)||rest.placements?.length!==12||rest.sockets?.length!==12)throw Error('unexpected visible territory data');
 const edges=packedEdges.map(e=>{
  const {localEdgeId,...edge}=e;
  if(edge.region===13)throw Error('hidden route leaked');
  if(localEdgeId){const localEdge=localEdges.get(edge.region+'|'+localEdgeId);if(!localEdge)throw Error('missing local edge '+edge.id);edge.localEdge=localEdge;}
  return edge;
 });
 const edgeById=new Map(edges.map(e=>[e.id,e])),nodeById=new Map(rest.nodes.map(n=>[n.id,n]));
 if(edgeById.size!==edges.length||nodeById.size!==rest.nodes.length)throw Error('duplicate route or node ID');
 const refs=ids=>ids.map(id=>{const e=edgeById.get(id);if(!e)throw Error('unresolved edge reference '+id);return e;});
 if(new Set([...sourceEdgeIds,...newEdgeIds]).size!==edges.length||sourceEdgeIds.length+newEdgeIds.length!==edges.length)throw Error('incomplete edge partition');
 for(const edge of edges){
  const a=nodeById.get(edge.from),b=nodeById.get(edge.to);
  if(!a||!b||JSON.stringify(a.point)!==JSON.stringify(edge.points[0])||JSON.stringify(b.point)!==JSON.stringify(edge.points.at(-1)))throw Error('broken serialized endpoint '+edge.id);
 }
 return {network:{...rest,edges,sourceEdges:refs(sourceEdgeIds),newEdges:refs(newEdgeIds)},blueprints,rawPlans:bundle.hazardPlans};
}
