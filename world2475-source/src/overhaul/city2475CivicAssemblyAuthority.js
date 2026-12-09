// City-free navigation seam for the assembled world. Inject into its existing
// cityFreeQuery/Route closures; do not construct another city or bypass region
// navigation. Rendering visibility and physical authority are deliberately
// distinct during doorway crossing: route verification must raycast the
// authored hall floor before the avatar has entered and it becomes visible.
import{CIVIC_INTERIORS}from'./city2475CivicHost.js';
const transitioning=phase=>['entering','inside','exiting'].includes(phase);
export function createCivicAssemblyAuthority(T,{host,civicRef,baseQuery,baseRoute,mode=()=> 'city',blocked=()=>false}){
 const ray=new T.Raycaster(),origin=new T.Vector3(),down=new T.Vector3(0,-1,0);
 function active(){const s=civicRef.current;return mode()==='city'&&!blocked()&&transitioning(s.phase)?CIVIC_INTERIORS[s.id]||null:null;}
 function query(point,options={}){
  const d=active();if(!d)return baseQuery(point,options);
  const [x,z,h]=Array.isArray(point)?point:[point.x,point.z,point.y];if(![x,z,h].every(Number.isFinite)||!d.walk(x,z,civicRef.current.phase))return null;
  const hall=host.getHall(d.id);if(!hall?.ready)return null;
  // Only native, explicitly authored walk surfaces from the selected hall.
  // Do not consult nearby terrain, another hidden hall, or inferred heights.
  // Parent-hidden hall is permitted only in this active city-free transition.
  const surfaces=(hall.group.userData.walkSurfaces||[]).filter(o=>{for(let n=o;n&&n!==hall.group;n=n.parent)if(n.visible===false)return false;return true;});
  hall.group.updateWorldMatrix(true,true);origin.set(x,h+25,z);ray.set(origin,down);ray.near=0;ray.far=50;
  const tolerance=Math.min(.25,options.heightTolerance??.25),hit=ray.intersectObjects(surfaces,false).filter(q=>Math.abs(q.point.y-h)<=tolerance).sort((a,b)=>Math.abs(a.point.y-h)-Math.abs(b.point.y-h))[0];if(!hit)return null;return{height:hit.point.y,point:[x,z,hit.point.y],mesh:hit.object};
 }
 function route(a,b,...args){const d=active();if(!d)return baseRoute(a,b,...args);return d.route({x:a[0],z:a[1]},{x:b[0],z:b[1]},civicRef.current.phase);}
 function renderState(base,{nearCity,doorOpen=0,time,position}){
  // Base composite is unchanged whenever a different area/feature owns view.
  if(!nearCity||blocked()||mode()!=='city'){host.deactivate();return {visible:false,walkSurfaces:base.walkSurfaces,patch:null};}
  const r=host.update(time,position,doorOpen);if(!r.visible)return {visible:false,walkSurfaces:base.walkSurfaces,patch:null};
  return{visible:true,walkSurfaces:r.walkSurfaces,patch:{...r.telemetry,cityStage:civicRef.current.phase,cityDoorOpen:doorOpen,cityInterior:true,dedicatedInterior:true,interiorViewHeight:r.viewHeight,interiorFocusOffset:r.telemetry.interiorFocusOffset??null}};
 }
 return{active,query,route,renderState};
}
