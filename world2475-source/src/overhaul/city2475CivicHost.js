import{createCity2475World,cityGroundY}from'./city2475World.js';
import{CITY_BUILDINGS,cityRoute,cityWalkable}from'./city2475Layout.js';
import{civicEntryReady}from'./city2475DoorMotion.js';
import{createHangar2475Interior}from'./city2475HangarInterior.js';
import{REFINED_FRAME,REFINED_ENTRY,REFINED_INSIDE,REFINED_STATIONS,cityToRefined,refinedHangarWalkable,refinedHangarRoute}from'./city2475HangarRefinedLayout.js';
import{createShop2475Interior}from'./city2475ShopInterior.js';
import{SHOP_FRAME,SHOP_ENTRY,SHOP_INSIDE,SHOP_DEPARTMENTS,cityToShop,cityShopWalkable,cityShopRoute}from'./city2475ShopLayout.js';
import{createArena2475Interior}from'./city2475ArenaInterior.js';
import{ARENA_FRAME,ARENA_ENTRY,ARENA_INSIDE,ARENA_TERMINALS,cityToArena,cityArenaWalkable,cityArenaRoute}from'./city2475ArenaLayout.js';
import{createCommand2475Interior}from'./city2475CommandInterior.js';
import{COMMAND_FRAME,COMMAND_ENTRY,COMMAND_INSIDE,COMMAND_STATIONS,cityToCommand,cityCommandWalkable,cityCommandRoute}from'./city2475CommandLayout.js';
import{createChallenges2475Interior}from'./city2475ChallengesInterior.js';
import{CHALLENGES_FRAME,CHALLENGES_ENTRY,CHALLENGES_INSIDE,CHALLENGE_STATIONS,cityToChallenges,cityChallengesWalkable,cityChallengesRoute}from'./city2475ChallengesLayout.js';
const define=(id,it,en,frame,entry,inside,stations,local,walk,route,create,threshold,viewHeight,keys)=>Object.freeze({id,it,en,frame,entry,inside,stations,local,walk,route,create,threshold,viewHeight,keys});
export const CIVIC_INTERIORS=Object.freeze({
 hangar:Object.freeze({...define('hangar','Hangar','Hangar',REFINED_FRAME,REFINED_ENTRY,REFINED_INSIDE,REFINED_STATIONS,cityToRefined,refinedHangarWalkable,refinedHangarRoute,createHangar2475Interior,8.15,19.4,['hangarBaysReady','hangarLoaded','lockedBays','hangarModelError','hangarFloorFinish']),floorY:.14}),
 shop:define('shop','Mercato','Market',SHOP_FRAME,SHOP_ENTRY,SHOP_INSIDE,SHOP_DEPARTMENTS,cityToShop,cityShopWalkable,cityShopRoute,createShop2475Interior,8.35,17.4,['shopArchitectureReady','shopDisplayReady','shopReady','shopProductCount','shopDepartments','shopAssetErrors']),
 arena:define('arena','Arena','Arena',ARENA_FRAME,ARENA_ENTRY,ARENA_INSIDE,ARENA_TERMINALS,cityToArena,cityArenaWalkable,cityArenaRoute,createArena2475Interior,10.35,16.3,['arenaInteriorReady','arenaTerminalsReady','arenaTrainingTableReady']),
 command:define('command','Centro di comando','Command center',COMMAND_FRAME,COMMAND_ENTRY,COMMAND_INSIDE,COMMAND_STATIONS,cityToCommand,cityCommandWalkable,cityCommandRoute,createCommand2475Interior,8.35,15.1,['commandInteriorReady','commandStationsReady','commandGlobeReady']),
 challenges:define('challenges','Centro sfide','Challenge center',CHALLENGES_FRAME,CHALLENGES_ENTRY,CHALLENGES_INSIDE,CHALLENGE_STATIONS,cityToChallenges,cityChallengesWalkable,cityChallengesRoute,createChallenges2475Interior,7.85,15,['challengesInteriorReady','challengeStationsReady'])
});
export const isCivicInterior=id=>Object.hasOwn(CIVIC_INTERIORS,id);
const moving=phase=>['entering','inside','exiting'].includes(phase);
export function civicInteriorWalkable(x,z,session,baseWalk=cityWalkable){const d=CIVIC_INTERIORS[session.id];return d&&moving(session.phase)?d.walk(x,z,session.phase):baseWalk(x,z);}
export function civicInteriorRoute(a,b,session,baseRoute=cityRoute){const d=CIVIC_INTERIORS[session.id];return d&&moving(session.phase)?d.route(a,b,session.phase):baseRoute(a,b);}
export function civicInteriorDestinations(session,t=(it)=>it){
 const position=(id,p,label,autoEnter=false,labelHidden=false)=>({...p,id,label,walkX:p.x,walkZ:p.z,autoEnter,arrivalRadius:.025,clampLabel:true,exploreCull:true,labelHidden});
 if(!moving(session.phase)){return Object.values(CIVIC_INTERIORS).map(d=>position('civic-entry:'+d.id,d.entry,t(d.it,d.en),session.phase==='outside'));}
 const d=CIVIC_INTERIORS[session.id];if(!d)return[];
 return [position('civic-entry:'+d.id,d.entry,t('Uscita','Exit'),session.phase==='exiting',session.phase==='inside'),position('civic-inside:'+d.id,d.inside,t('Atrio','Atrium'),session.phase==='entering',session.phase==='inside'),...d.stations.map(s=>({...s,...position('civic-station:'+d.id+':'+s.id,s,t(s.it||s.label,s.en),false,session.phase!=='inside')}))];
}
// Session controller uses physical arrival, then a door-open and native-ready
// signal; it never teleports. Parent can merge these destinations with others.
export function createCivicInteriorController({travel,changed=()=>{}}){
 const ref={current:{id:null,phase:'outside'}};
 const change=(id,phase)=>{ref.current.id=id;ref.current.phase=phase;changed({...ref.current});};
 const entry=id=>'civic-entry:'+id,inside=id=>'civic-inside:'+id;
 const controller={ref,enter(id){if(!isCivicInterior(id)||ref.current.phase!=='outside')return false;travel(entry(id));return true;},exit(){const{id,phase}=ref.current;if(phase!=='inside')return false;change(id,'exiting');travel(entry(id));return true;},choose(id){const [kind,building,station]=id.split(':');if(!isCivicInterior(building))return false;if(kind==='civic-entry')return ref.current.phase==='inside'&&ref.current.id===building?controller.exit():controller.enter(building);if(kind==='civic-station'&&ref.current.phase==='inside'&&ref.current.id===building&&CIVIC_INTERIORS[building].stations.some(s=>s.id===station)){travel(id);return true;}return false;},arrive(id){const[kind,building]=id.split(':');if(!isCivicInterior(building))return false;const c=ref.current;if(kind==='civic-entry'&&c.phase==='outside'){change(building,'opening');return true;}if(building!==c.id)return false;if(kind==='civic-inside'&&c.phase==='entering'){change(building,'inside');return true;}if(kind==='civic-entry'&&c.phase==='exiting'){change(null,'outside');return true;}return false;}};
 ref.current.onOpened=id=>{if(ref.current.id===id&&ref.current.phase==='opening'){change(id,'entering');travel(inside(id));}};return controller;
}
// One bridge for the actual city doors. Non-2475-civic IDs are forwarded so
// an existing museum/hangar/secret controller is not intercepted.
export function createCivicDoorBridge(civicRef,otherRef=null){let pending=null;const source=()=>isCivicInterior(civicRef.current.id)?civicRef.current:otherRef?.current??civicRef.current;return{ref:{current:{get id(){return source().id;},get phase(){return source().phase;},onOpened(id){if(isCivicInterior(id))pending=id;else otherRef?.current?.onOpened?.(id);}}},take(id,ready,doorOpen){if(pending===id&&civicRef.current.id===id&&civicRef.current.phase==='opening'&&civicEntryReady({doorOpen,layoutReady:ready})){pending=null;civicRef.current.onOpened?.(id);return true;}if(pending&&(pending!==civicRef.current.id||civicRef.current.phase!=='opening'))pending=null;return false;}};}
// Interior-only host. Attach alongside the EXISTING city group, never owns or
// rebuilds the city. Lazy-load a hall on opening to avoid four heavy scenes at
// boot; previous halls cached until dispose. Parent decides city visibility.
export function createCivicInteriorHost(T,{civicRef,bridge,groundY=cityGroundY,getHangarLoadout,createInterior=(d)=>d.create(T,{getLoadout:getHangarLoadout})}){
 const group=new T.Group();group.name='2475 four physical civic interiors';const halls=new Map();let active=null;const u=group.userData;u.walkSurfaces=[];
 const ensure=d=>{if(halls.has(d.id))return halls.get(d.id);const hall=createInterior(d),b=CITY_BUILDINGS.find(q=>q.id===d.id);hall.group.position.set(d.frame.origin.x,groundY(b.x,b.z)-(d.floorY??.18),d.frame.origin.z);hall.group.rotation.y=d.frame.heading;hall.group.visible=false;group.add(hall.group);halls.set(d.id,hall);return hall;};
 return{group,get active(){return active;},getHall(id){return halls.get(id)||null;},get loadedIds(){return [...halls.keys()];},get walkSurfaces(){return u.walkSurfaces;},walkable:(x,z,base)=>civicInteriorWalkable(x,z,civicRef.current,base),routeFor:(a,b,base)=>civicInteriorRoute(a,b,civicRef.current,base),
 update(time,position,doorOpen=0){const session=civicRef.current,d=CIVIC_INTERIORS[session.id];let hall=null,local=null;if(d&&session.phase!=='outside'){hall=ensure(d);local=d.local(position.x,position.z);hall.update(time,local);group.updateWorldMatrix(true,true);bridge?.take(d.id,hall.ready,doorOpen);}const next=d&&hall&&moving(civicRef.current.phase)&&local.z<d.threshold?d.id:null;for(const[id,h]of halls)h.group.visible=id===next;active=next;u.walkSurfaces=next?hall.group.userData.walkSurfaces:[];u.cityInterior=!!next;u.dedicatedInterior=!!next;u.interiorViewHeight=next?d.viewHeight:undefined;u.interiorFocusOffset=null;if(next==='hangar'){const t=Math.max(0,Math.min(1,(local.z+1.45)/5.45)),shift=.7+2.1*t;u.interiorFocusOffset={x:-Math.sin(REFINED_FRAME.heading)*shift,y:-Math.cos(REFINED_FRAME.heading)*shift};u.interiorViewHeight=19.4+2.1*t;}u.civicInteriorId=next||'';for(const def of Object.values(CIVIC_INTERIORS))for(const key of def.keys)u[key]=next===def.id?hall.group.userData[key]:undefined;return {active,next,visible:!!next,walkSurfaces:u.walkSurfaces,viewHeight:u.interiorViewHeight,telemetry:u};},
 deactivate(){for(const h of halls.values())h.group.visible=false;active=null;u.walkSurfaces=[];u.cityInterior=false;u.dedicatedInterior=false;u.interiorViewHeight=undefined;u.interiorFocusOffset=null;u.civicInteriorId='';},
 dispose(){for(const h of halls.values())h.dispose();halls.clear();group.clear();active=null;u.walkSurfaces=[];}};
}
// Standalone single-city proof wrapper. Production composite should instead
// attach createCivicInteriorHost to its own existing city with the bridge.
export function createUnifiedCivicWorld(T,civicRef){const group=new T.Group(),bridge=createCivicDoorBridge(civicRef),city=createCity2475World(T,{phaseRef:{current:{phase:'outside'}},civicRef:bridge.ref}),host=createCivicInteriorHost(T,{civicRef,bridge});group.add(city.group,host.group);const u=group.userData;u.walkSurfaces=[];u.physicalCollisionAt=(x,z)=>host.active?host.walkable(x,z):city.group.userData.physicalCollisionAt?.(x,z)!==false;return{group,host,update(t,intensity,p,view){city.update(t,intensity,p,view);const v=city.group.userData,r=host.update(t,p,v.civicDoorOpening||0);city.group.visible=!r.visible;Object.assign(u,v,r.telemetry);u.cityStage=civicRef.current.phase;u.cityDoorOpen=v.civicDoorOpening||0;u.walkSurfaces=r.visible?r.walkSurfaces:v.walkSurfaces;},dispose(){host.dispose();city.dispose();group.clear();}};}
