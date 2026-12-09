// Numerical retry for a literal declared endpoint only. The avatar and accepted
// world coordinates do not move; the ray samples inside the same tagged mesh.
// At an exact XZ endpoint the observed float-mesh ray error is 0.61 micrometres.
const ENDPOINT_HEIGHT_EPSILON=1e-6;
export function selectedEdgeEndpointProbe(edge,p){
 if(!edge?.points?.length||!Array.isArray(p)||!p.every(Number.isFinite))return null;
 const points=edge.points;
 for(const [i,j] of [[0,1],[points.length-1,points.length-2]]){
  const a=points[i],b=points[j];if(!a||!b||p[0]!==a[0]||p[1]!==a[1]||Math.abs(p[2]-a[2])>ENDPOINT_HEIGHT_EPSILON)continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(!d)return null;
  return {x:a[0]+dx/d*1e-5,z:a[1]+dz/d*1e-5};
 }return null;
}
