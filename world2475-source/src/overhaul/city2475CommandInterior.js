import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{MeshoptDecoder}from'three/addons/libs/meshopt_decoder.module.js';
import{COMMAND_PLANTERS,COMMAND_STATIONS}from'./city2475CommandLayout.js';
const stationNames=['CampaignGlobeTable','StatusWeekly','StatusElite','StatusDaily','AlbumArchive','FieldJournalDesk'];
export function createCommand2475Interior(T){
 const group=new T.Group();group.name='2475 control center, physical archive and information stations';group.userData.walkSurfaces=[];
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),roots=[],roof=[];let disposed=false,architecture=false,flora=false,stationCount=0;
 const bg=new T.Mesh(new T.PlaneGeometry(34,34),new T.MeshStandardMaterial({color:0x273239,roughness:.91}));bg.geometry.rotateX(-Math.PI/2);bg.position.y=-.07;bg.receiveShadow=true;group.add(bg);
 function disposeGraph(r){const gs=new Set(),ms=new Set(),ts=new Set();r.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 loader.load('/assets/city-2475/command-interior.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);a.scene.traverse(o=>{
   if(/^RoofSector\d\d$/.test(o.name)){const i=Number(o.name.slice(-2)),angle=(i+.5)*Math.PI/4;roof.push({o,z:5.9*Math.cos(angle)});}
   if(/^FrontCutaway/.test(o.name))o.visible=false;
   if(stationNames.includes(o.name))stationCount++;
   if(o.isMesh){o.receiveShadow=true;o.castShadow=!/glass|light|holographic|edging/i.test(o.name)&&!/^CommandWalkable/.test(o.name);if(/^CommandWalkable/.test(o.name))group.userData.walkSurfaces.push(o);}
  });group.add(a.scene);architecture=true;
 });
 loader.load('/assets/authored-village-props-3d/grounded-compact/floral-garden.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);const b=new T.Box3().setFromObject(a.scene),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=1.38/Math.max(.01,s.x,s.z);
  for(let i=0;i<COMMAND_PLANTERS.length;i++){const p=COMMAND_PLANTERS[i],plant=a.scene.clone(true);plant.scale.setScalar(k);plant.position.set(p.x-c.x*k,.73-b.min.y*k,p.z-c.z*k);plant.rotation.y=i*.85;plant.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(plant);}flora=true;
 });
 const globeLight=new T.PointLight(0x83d7ff,10,9,1.7);globeLight.position.set(0,3.0,0);group.add(globeLight);
 for(const x of [-4.8,4.8]){const l=new T.PointLight(0xffdcad,6,8,1.8);l.position.set(x,3.6,.8);group.add(l);}
 function update(t,pos){for(const r of roof)r.o.visible=r.z<(pos?.z??5.7)-3.7;globeLight.intensity=9.5+.5*Math.sin(t*.7);group.userData.commandInteriorReady=architecture&&flora&&stationCount===COMMAND_STATIONS.length;group.userData.commandStationsReady=stationCount;group.userData.commandGlobeReady=architecture;}
 return{group,update,get ready(){return architecture&&flora&&stationCount===COMMAND_STATIONS.length;},dispose(){disposed=true;roots.forEach(disposeGraph);bg.geometry.dispose();bg.material.dispose();group.clear();}};
}
