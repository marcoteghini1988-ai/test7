import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{MeshoptDecoder}from'three/addons/libs/meshopt_decoder.module.js';
import{ARENA_TERMINALS}from'./city2475ArenaLayout.js';
export function createArena2475Interior(T){
 const group=new T.Group();group.name='2475 dedicated circular training arena';group.userData.walkSurfaces=[];const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),roots=[],roof=[];let disposed=false,architecture=false,flora=false,terminalCount=0;
 const bg=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x243038,roughness:.90}));bg.geometry.rotateX(-Math.PI/2);bg.position.y=-.07;bg.receiveShadow=true;group.add(bg);
 function disposeGraph(r){const gs=new Set(),ms=new Set(),ts=new Set();r.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 loader.load('/assets/city-2475/arena-interior.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);a.scene.traverse(o=>{
   if(/^RoofSector\d\d$/.test(o.name)){const i=Number(o.name.slice(-2)),angle=(i+.5)*Math.PI/4;roof.push({o,x:7.75*Math.sin(angle),z:7.75*Math.cos(angle)});}
   if(/^FrontEntranceCutaway/.test(o.name))o.visible=false;
   if(/^ModeTerminal(Training|Daily|Special|Weekly|Elite)$/.test(o.name))terminalCount++;
   if(o.isMesh){o.receiveShadow=true;const n=o.name;o.castShadow=!/glass|light|lumino|holographic|edging|rail/i.test(n)&&!/^ArenaWalkable/.test(n);if(/^ArenaWalkable/.test(n))group.userData.walkSurfaces.push(o);}
  });group.add(a.scene);architecture=true;
 });
 loader.load('/assets/authored-village-props-3d/grounded-compact/floral-garden.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);const b=new T.Box3().setFromObject(a.scene),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=1.45/Math.max(.01,s.x,s.z);
  for(const sign of [-1,1]){const p=a.scene.clone(true);p.scale.setScalar(k);p.position.set(sign*2.55-c.x*k,.72-b.min.y*k,8.15-c.z*k);p.rotation.y=sign*.4;p.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(p);}flora=true;
 });
 const tableLight=new T.PointLight(0x8cdcff,9,9,1.7);tableLight.position.set(0,2.25,0);group.add(tableLight);
 for(const [x,z] of [[-5,-4],[5,-4]]){const l=new T.PointLight(0xffd79d,7,10,1.8);l.position.set(x,3.6,z);group.add(l);}
 function update(t,pos){for(const r of roof)r.o.visible=r.z<(pos?.z??5.9)-3.9;tableLight.intensity=8.5+.6*Math.sin(t*.8);group.userData.arenaInteriorReady=architecture&&flora&&terminalCount===ARENA_TERMINALS.length;group.userData.arenaTerminalsReady=terminalCount;group.userData.arenaTrainingTableReady=architecture;}
 return{group,update,get ready(){return architecture&&flora&&terminalCount===ARENA_TERMINALS.length;},dispose(){disposed=true;roots.forEach(disposeGraph);bg.geometry.dispose();bg.material.dispose();group.clear();}};
}
