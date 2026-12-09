import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{MeshoptDecoder}from'three/addons/libs/meshopt_decoder.module.js';
import{loadArtModel}from'../fleet3dArtModels.js';
import{EXPLORATION_RELICS}from'./explorationCampaign.js';
import{createCrypt2475SecretGeometry,crypt2475SecretRampAt}from'./crypt2475SecretGeometry.js';
import{CRYPT2475_ROOMS,CRYPT2475_COURTYARD_DOOR,CRYPT2475_BOULDER,cryptRoomAt}from'./crypt2475Layout.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>x*x*(3-2*x);
// Native limestone sill joining the two authored floor edges at the court door only.
export function createCourtyardThreshold(T,material){
 const a=Math.atan2(CRYPT2475_COURTYARD_DOOR.x,CRYPT2475_COURTYARD_DOOR.z),positions=[],uv=[],indices=[];
 for(let i=0;i<=16;i++){const q=a-.17+i*.34/16;for(const r of [7.86,8.14]){const x=r*Math.sin(q),z=r*Math.cos(q);positions.push(x,.182,z);uv.push(x/3,z/3);}}
 for(let i=0;i<16;i++){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const sill=new T.Mesh(geometry,material);sill.name='WalkableCourtyardThreshold';sill.receiveShadow=true;return sill;
}
export function createCrypt2475World(T,control,{embedded=false,exteriorRadius=5.5}={}){
 const group=new T.Group();group.name='Circular crypt, twelve dedicated rooms';group.userData.walkSurfaces=[];
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),roots=[],models=new Map(),rooms=new Map(),pending=new Set(),courtPlanters=[],ordinaryWalkSurfaces=[];let disposed=false,ext=null,inside=null,left=null,right=null,courtL=null,courtR=null,boulder=null,rockReady=false,door=0,court=0,previous=0,reportedRoom=-99,reportedCourt=false,doorNotified=false,courtNotified=false,museumReady=false,courtFloor=null,secretGeometry=null,secretEnabled=false;
 const outdoor=new T.Group(),indoor=new T.Group(),displayRoot=new T.Group();const focusOffset=new T.Vector2(),themeLight=new T.PointLight(0xffffff,7,8,1.6),themeColors=[0x4ba6ff,0xff8b42,0x72ffc4,0xa663ff,0x53d9ff,0x237fef,0x8ccf49,0xa9eaff,0x57e4d8,0xffd475,0xff8c38,0xe5ccff];indoor.add(themeLight);group.add(outdoor,indoor);indoor.add(displayRoot);indoor.visible=false;
 const grass=new T.TextureLoader().load('/assets/authored-village-props/natural-pilot/natural-grass.webp');grass.colorSpace=T.SRGBColorSpace;grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(20,20);
 const caveRockMap=new T.TextureLoader().load('/assets/secret-pilgrimage-2475/materials/cave.jpg');caveRockMap.colorSpace=T.SRGBColorSpace;caveRockMap.wrapS=caveRockMap.wrapT=T.RepeatWrapping;caveRockMap.anisotropy=4;
 const caveRockNormal=new T.TextureLoader().load('/assets/secret-pilgrimage-2475/materials/cave-normal.png');caveRockNormal.colorSpace=T.NoColorSpace;caveRockNormal.wrapS=caveRockNormal.wrapT=T.RepeatWrapping;caveRockNormal.anisotropy=4;
 const backingTexture=new T.TextureLoader().load('/assets/city-2475/materials/museum-charcoal-stone.jpg');backingTexture.colorSpace=T.SRGBColorSpace;backingTexture.wrapS=backingTexture.wrapT=T.RepeatWrapping;backingTexture.repeat.set(12,12);
 const backingGeo=new T.PlaneGeometry(54,54);backingGeo.rotateX(-Math.PI/2);const backing=new T.Mesh(backingGeo,new T.MeshStandardMaterial({map:backingTexture,color:0x777e85,roughness:.74}));backing.position.y=-.08;backing.receiveShadow=true;indoor.add(backing);
 const ray=new T.Ray(),rayOrigin=new T.Vector3(),rayDir=new T.Vector3(0,-.52,-1).normalize(),hit=new T.Vector3(),avatarTarget=new T.Vector3(),relicTarget=new T.Vector3(),sample=new T.Vector3(),relicSampleMin=new T.Vector3(),relicSampleMax=new T.Vector3();
 function sightBlocked(mesh,target){const b=mesh.userData.cryptAssemblyBounds||mesh.userData.cryptBounds;if(!b)return false;rayOrigin.copy(target).addScaledVector(rayDir,-100);ray.set(rayOrigin,rayDir);return !!ray.intersectBox(b,hit)&&hit.distanceTo(rayOrigin)<99.78;}
 const g=new T.PlaneGeometry(76,76);g.rotateX(-Math.PI/2);const floor=new T.Mesh(g,new T.MeshStandardMaterial({map:grass,roughness:.96}));floor.position.y=-.12;floor.receiveShadow=true;if(!embedded){outdoor.add(floor);group.userData.walkSurfaces.push(floor);}
 function disposeGraph(r){const gs=new Set(),ms=new Set(),ts=new Set();r?.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(x=>x.dispose());ms.forEach(x=>x.dispose());ts.forEach(x=>x.dispose());}
 function load(url,cb){loader.load(url,a=>{if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);a.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});cb(a.scene);});}
 load(embedded?'/assets/city-2475/crypt-ring-exterior-embedded.glb':'/assets/city-2475/crypt-ring-exterior.glb',r=>{ext=r;left=ext.getObjectByName('MainDoor_Left');right=ext.getObjectByName('MainDoor_Right');if(embedded){ext.scale.set(exteriorRadius/18,.80,exteriorRadius/18);ext.position.z=18-exteriorRadius;}ext.traverse(o=>{if(o.isMesh&&/^(Icosphere|Curved[_ ]courtyard[_ ]planter|Planter[_ ]soil)/.test(o.name))o.visible=false;});outdoor.add(ext);});
 load('/assets/city-2475/crypt-ring-interior.glb',r=>{inside=r;courtL=inside.getObjectByName('CourtDoor_Left');courtR=inside.getObjectByName('CourtDoor_Right');for(let i=1;i<=12;i++){const room=inside.getObjectByName('Room'+String(i).padStart(2,'0'));rooms.set(i,room);}inside.traverse(o=>{if(o.isMesh&&(/^(WalkableFloor|CourtyardFloor)/.test(o.name))){ordinaryWalkSurfaces.push(o);group.userData.walkSurfaces.push(o);if(/^CourtyardFloor/.test(o.name))courtFloor=o;}});indoor.add(inside);if(courtFloor){const sill=createCourtyardThreshold(T,courtFloor.material);inside.add(sill);ordinaryWalkSurfaces.push(sill);group.userData.walkSurfaces.push(sill);secretGeometry=createCrypt2475SecretGeometry(T,courtFloor.material,{rockMap:caveRockMap,rockNormal:caveRockNormal});indoor.add(secretGeometry.group);}group.updateWorldMatrix(true,true);const localInverse=group.matrixWorld.clone().invert();inside.traverse(o=>{if(/^(PartitionUpperAssembly|RoomDoorArch)/.test(o.name)){const b=new T.Box3().setFromObject(o).applyMatrix4(localInverse);o.traverse(part=>{if(part.isMesh)part.userData.cryptAssemblyBounds=b;});}if(o.isMesh){o.userData.cryptBounds=new T.Box3().setFromObject(o).applyMatrix4(localInverse);if(/^Icosphere/.test(o.name))o.visible=false;if(/^(Curved[_ ]courtyard[_ ]planter|Planter[_ ]soil)/.test(o.name))courtPlanters.push(o);}});});
 load('/assets/authored-village-props-3d/grounded-compact/floral-garden.glb',r=>{const b=new T.Box3().setFromObject(r),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=1.38/Math.max(size.x,size.z);for(let i=0;i<5;i++){const a=i*Math.PI/3+.3,plant=r.clone(true);plant.scale.setScalar(k);plant.position.set(5.9*Math.sin(a)-c.x*k,.18-b.min.y*k,5.9*Math.cos(a)-c.z*k);plant.rotation.y=i;indoor.add(plant);plant.userData.courtGarden=true;
 const outerPlant=r.clone(true),hz=embedded?exteriorRadius/18:1,vy=embedded?.80:1;
 outerPlant.scale.set(k*hz,k*vy,k*hz);outerPlant.position.set((5.9*Math.sin(a)-c.x*k)*hz,(.18-b.min.y*k)*vy,(5.9*Math.cos(a)-c.z*k)*hz+(embedded?18-exteriorRadius:0));outerPlant.rotation.y=i;outdoor.add(outerPlant);
 }});
 load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',r=>{const b=new T.Box3().setFromObject(r),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=5.15/Math.max(s.x,s.z);const anchor=new T.Group();r.scale.setScalar(k);r.position.set(-c.x*k,.19-b.min.y*k,-c.z*k);anchor.position.set(CRYPT2475_BOULDER.x,0,CRYPT2475_BOULDER.z);anchor.rotation.y=.42;anchor.add(r);indoor.add(anchor);boulder=anchor;rockReady=true;});
 function ensure(i){if(i<1||i>12||models.has(i)||pending.has(i))return;pending.add(i);const relic=EXPLORATION_RELICS[i-1],pos=CRYPT2475_ROOMS[i-1].relic;loadArtModel(T,'mother',relic.shipId,'Leggendaria').then(a=>{pending.delete(i);if(disposed){a?.dispose();return;}if(!a)return;const box=new T.Box3().setFromObject(a.group),s=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),k=3.25/Math.max(s.x,s.z);a.group.scale.multiplyScalar(k);a.group.rotation.y=.24;a.group.updateMatrixWorld(true);const rotated=new T.Box3().setFromObject(a.group),rc=rotated.getCenter(new T.Vector3());a.group.position.set(pos.x-rc.x,.66-rotated.min.y,pos.z-rc.z);a.group.updateMatrixWorld(true);a.displayBounds=new T.Box3().setFromObject(a.group);displayRoot.add(a.group);models.set(i,a);}).catch(()=>pending.delete(i));}
 function update(t,intensity,pos,view){const dt=previous?Math.min(.16,t-previous):.016;previous=t;const c=control.current,phase=c.phase||'outside';museumReady=!!ext&&!!inside&&!!left&&!!right&&!!courtL&&!!courtR&&rockReady;
 const moving=phase!=='outside',want=moving?1:0;door=clamp(door+(want>door?1:-1)*dt*1.75,0,1);if(Math.abs(door-want)<.01)door=want;
 if(left&&right){const half=embedded?1.12:.665,travel=embedded?2.26:1.35;left.position.x=-half-travel*ease(door);right.position.x=half+travel*ease(door);}
 if(phase==='opening'&&door===1&&museumReady&&!doorNotified){doorNotified=true;c.onOpened?.();}if(phase!=='opening')doorNotified=false;
 const desiredSecret=!!c.secretRevealed&&!!secretGeometry;
 if(desiredSecret!==secretEnabled){secretEnabled=desiredSecret;if(courtFloor)courtFloor.visible=!secretEnabled;const active=secretEnabled?[...ordinaryWalkSurfaces.filter(x=>x!==courtFloor),...secretGeometry.walkSurfaces]:ordinaryWalkSurfaces;group.userData.walkSurfaces.splice(0,group.userData.walkSurfaces.length,...(!embedded&&!secretEnabled?[floor]:[]),...active);}
 const rampPoint=secretEnabled?crypt2475SecretRampAt(pos.z):null,secretOnRamp=!!rampPoint&&Math.abs(pos.x-rampPoint.x)<rampPoint.halfWidth+.12;
 const r=Math.hypot(pos.x,pos.z),isIndoor=moving&&r<17.9,isCourt=isIndoor&&(r<7.65||secretOnRamp),room=isCourt?0:isIndoor?cryptRoomAt(pos.x,pos.z):-1;
 if(secretGeometry){secretGeometry.group.visible=isIndoor&&isCourt&&secretEnabled;secretGeometry.updateView(pos,secretOnRamp);}
 outdoor.visible=!isIndoor;indoor.visible=isIndoor;if(room!==reportedRoom||isCourt!==reportedCourt){reportedRoom=room;reportedCourt=isCourt;c.onRoomChanged?.(room,isCourt);}const distCourt=Math.hypot(pos.x-CRYPT2475_COURTYARD_DOOR.x,pos.z-CRYPT2475_COURTYARD_DOOR.z);
 if(isIndoor&&(room===12&&(distCourt<3.4||c.courtRequested)||isCourt))c.courtTriggered=true;
 if(c.courtTriggered)court=clamp(court+dt*1.85,0,1);
 if(courtL&&courtR){courtL.position.x=-.625-1.30*ease(court);courtR.position.x=.625+1.30*ease(court);}
 c.courtOpen=court>.91;if(c.courtOpen&&!courtNotified){courtNotified=true;c.onCourtOpened?.();}
 if(isIndoor&&room>0){const r=CRYPT2475_ROOMS[room-1].relic,dr=Math.hypot(r.x-pos.x,r.z-pos.z),b=clamp((7-dr)/3.5,0,1),fx=((Math.min(pos.x-.38,r.x-1.85)+Math.max(pos.x+.38,r.x+1.85))/2-pos.x)*b,fz=(r.z-pos.z)*.50*b;focusOffset.lerp(new T.Vector2(fx,fz),1-Math.exp(-dt*6));themeLight.visible=true;themeLight.color.setHex(themeColors[room-1]);themeLight.position.set(r.x,2.7,r.z);}else{focusOffset.set(0,0);themeLight.visible=false;}group.userData.interiorFocusOffset=focusOffset;group.userData.interiorViewHeight=14;backing.visible=isIndoor&&!isCourt;
 avatarTarget.set(pos.x,1.25,pos.z);if(room>0){const q=CRYPT2475_ROOMS[room-1].relic,bb=models.get(room)?.displayBounds;
  if(bb){bb.getCenter(relicTarget);relicSampleMin.set(bb.min.x-.14,bb.min.y-.52*(bb.max.z-relicTarget.z)-.10,relicTarget.z);relicSampleMax.set(bb.max.x+.14,bb.max.y+.52*(relicTarget.z-bb.min.z)+.10,relicTarget.z);}
  else{relicTarget.set(q.x,1.5,q.z);relicSampleMin.set(q.x-1.8,.45,q.z);relicSampleMax.set(q.x+1.8,3.05,q.z);}
 }for(const x of indoor.children)if(x.userData.courtGarden)x.visible=isCourt;for(const o of courtPlanters)o.visible=false;

 const exhibited=i=>i>=1&&i<=12&&(!c.exhibitedMotherIds||c.exhibitedMotherIds.has(EXPLORATION_RELICS[i-1].shipId));
 if(isIndoor&&room>0){for(const i of [room,room-1,room+1])if(exhibited(i))ensure(i);}
 for(const [i,a] of models){a.group.visible=isIndoor&&i===room&&exhibited(i);if(a.group.visible)a.update(t);if(isIndoor&&room>0&&Math.abs(i-room)>2){a.group.removeFromParent();a.dispose();models.delete(i);}}
 for(const [i,node] of rooms){if(!node)continue;const active=i===room,adjacent=Math.abs(i-room)===1;node.visible=isIndoor;
 if(!node.visible)continue;const cos=Math.cos(CRYPT2475_ROOMS[i-1].angle);
 node.traverse(o=>{if(!o.isMesh)return;
  const name=o.name,low=/^PartitionSill/.test(name),walk=/^WalkableFloor/.test(name),partition=/^(Partition|Solid[_ ]end[_ ]partition|Bronze[_ ]passage|Warm[_ ]passage[_ ]jamb)/.test(name),wall=/^(OuterWall|OuterBand|InnerWall|InnerBand|InnerTheme|Deep[_ ]blue[_ ]wall[_ ]alcove|Warm[_ ]alcove[_ ]light|Theme[_ ]presentation[_ ]backdrop|Theme[_ ]backdrop[_ ]inlay|Theme[_ ]rear)/.test(name);
  if(isCourt){o.visible=walk||cos<-.4&&/^(InnerWall|InnerBand)/.test(name);if(secretOnRamp&&pos.z<-3.5&&i===7&&!walk)o.visible=false;return;}
  if(walk){o.visible=true;return;}
  if(!active&&!(adjacent&&partition)){o.visible=false;return;}
  if(low){o.visible=active||adjacent;return;}
  if(wall&&cos<-.15&&/^(InnerWall|InnerBand|InnerTheme)/.test(name)){o.visible=false;return;}
  // The curved rear shell is genuinely behind the exhibit when viewed nearly
  // along its radial axis. Its broad bounding box is an overly conservative
  // sightline test and must not turn a rear museum wall into a black void.
  if(wall&&((cos<-.65&&/^(OuterWall|OuterBand|Deep[_ ]blue[_ ]wall[_ ]alcove|Warm[_ ]alcove[_ ]light|Theme[_ ]presentation[_ ]backdrop|Theme[_ ]backdrop[_ ]inlay|Theme[_ ]rear)/.test(name))||(cos>.65&&/^(InnerWall|InnerBand|InnerTheme)/.test(name)))){o.visible=true;return;}
  if(partition||wall){o.visible=!sightBlocked(o,avatarTarget)&&!sightBlocked(o,relicTarget);
   // Use the full projected authored sculpture bounds, not merely its centre.
   // Conservatively remove a foreground upper wall even if only a wing is hidden.
   if(o.visible){outer:for(const sx of [0,.25,.5,.75,1])for(const sy of [0,.5,1]){
    sample.set(relicSampleMin.x+(relicSampleMax.x-relicSampleMin.x)*sx,relicSampleMin.y+(relicSampleMax.y-relicSampleMin.y)*sy,relicTarget.z);
    if(sightBlocked(o,sample)){o.visible=false;break outer;}
   }}
   // A coherent cutaway takes the complete foreground upper partition away, including trim.
   if(partition&&o.userData.cryptBounds){const b=o.userData.cryptAssemblyBounds||o.userData.cryptBounds;if(b.min.z>Math.min(avatarTarget.z,relicTarget.z)+.7&&b.max.x>Math.min(avatarTarget.x,relicTarget.x)-1.8&&b.min.x<Math.max(avatarTarget.x,relicTarget.x)+1.8)o.visible=false;}if(cos>.15&&/^(OuterWall|OuterBand|Deep[_ ]blue[_ ]wall[_ ]alcove|Warm[_ ]alcove[_ ]light|Theme[_ ]presentation[_ ]backdrop|Theme[_ ]backdrop[_ ]inlay|Theme[_ ]rear)/.test(name))o.visible=false;return;}
  o.visible=active;
 });
 }
 if(boulder)boulder.visible=isCourt;if(courtL?.parent)courtL.parent.visible=!isCourt&&room===12;
 group.userData.cityStage=phase;group.userData.cityDoorOpen=door;group.userData.cityInterior=isIndoor;group.userData.dedicatedInterior=isIndoor;group.userData.courtyard=isCourt;
 group.userData.crypt2475Ready=museumReady;group.userData.cryptRoom=room;group.userData.cryptCourt=isCourt;group.userData.cryptCourtDoor=court;group.userData.cryptMachineReady=exhibited(room)&&models.has(room);group.userData.cryptBoulderReady=rockReady;
 }
 return{group,update,getBoulder(){return boulder;},getSecretWalkSurfaces(){return secretEnabled?secretGeometry?.walkSurfaces||[]:[];},dispose(){disposed=true;secretGeometry?.dispose();models.forEach(x=>x.dispose());roots.forEach(disposeGraph);g.dispose();floor.material.dispose();grass.dispose();caveRockMap.dispose();caveRockNormal.dispose();backingGeo.dispose();backing.material.dispose();backingTexture.dispose();group.clear();}};
}
