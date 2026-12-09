import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{MeshoptDecoder}from'three/addons/libs/meshopt_decoder.module.js';
import{CHALLENGE_PLANTERS,CHALLENGE_STATIONS}from'./city2475ChallengesLayout.js';
const stationNames=['DailyContractOne','DailyContractTwo','DailyContractThree','DailyRankingStation'];
export function createChallenges2475Interior(T){
 const group=new T.Group();group.name='2475 physical daily challenge lounge';group.userData.walkSurfaces=[];const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),roots=[],roof=[];let disposed=false,architecture=false,flora=false,stations=0;
 const bg=new T.Mesh(new T.PlaneGeometry(34,34),new T.MeshStandardMaterial({color:0x352c2b,roughness:.91}));bg.geometry.rotateX(-Math.PI/2);bg.position.y=-.07;bg.receiveShadow=true;group.add(bg);
 function disposeGraph(r){const gs=new Set(),ms=new Set(),ts=new Set();r.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 loader.load('/assets/city-2475/challenges-interior.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);a.scene.traverse(o=>{
   if(/^RoofSector\d\d$/.test(o.name)){const i=Number(o.name.slice(-2)),q=(i+.5)*Math.PI/4;roof.push({o,z:5.6*Math.cos(q)});}
   if(/^FrontCutaway/.test(o.name))o.visible=false;if(stationNames.includes(o.name))stations++;
   if(o.isMesh){o.receiveShadow=true;o.castShadow=!/glass|light|holographic|edging/i.test(o.name)&&!/^ChallengesWalkable/.test(o.name);if(/^ChallengesWalkable/.test(o.name))group.userData.walkSurfaces.push(o);}
  });group.add(a.scene);architecture=true;
 });
 loader.load('/assets/authored-village-props-3d/grounded-compact/floral-garden.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);const b=new T.Box3().setFromObject(a.scene),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=1.38/Math.max(.01,s.x,s.z);
  for(let i=0;i<CHALLENGE_PLANTERS.length;i++){const p=CHALLENGE_PLANTERS[i],plant=a.scene.clone(true);plant.scale.setScalar(k);plant.position.set(p.x-c.x*k,.73-b.min.y*k,p.z-c.z*k);plant.rotation.y=i*.85;plant.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(plant);}flora=true;
 });
 const tableLight=new T.PointLight(0x9bdfff,7,8,1.7);tableLight.position.set(0,2.6,-1.25);group.add(tableLight);
 for(const x of [-4.2,4.2]){const l=new T.PointLight(0xffd4a0,8,9,1.8);l.position.set(x,3.20,1.8);group.add(l);}
 function update(t,pos){for(const r of roof)r.o.visible=r.z<(pos?.z??5.6)-3.6;tableLight.intensity=6.8+.35*Math.sin(t*.8);group.userData.challengesInteriorReady=architecture&&flora&&stations===CHALLENGE_STATIONS.length;group.userData.challengeStationsReady=stations;}
 return{group,update,get ready(){return architecture&&flora&&stations===CHALLENGE_STATIONS.length;},dispose(){disposed=true;roots.forEach(disposeGraph);bg.geometry.dispose();bg.material.dispose();group.clear();}};
}
