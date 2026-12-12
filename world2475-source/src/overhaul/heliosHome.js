import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {surfaceForBuilding} from './heliosArchitecture.js';
import {seatBuildings} from './heliosFoundations.js';
import {createHeliosWater} from './heliosWater.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeExterior, makeInterior, makeOrrery, prepareSurfaces } from './heliosArchitecture.js';
import { civicDoorTick, civicDoorPositions } from './city2475DoorMotion.js';
import { BUILDING_PLANS } from './buildingProgression.js';
const $ = id => document.getElementById(id),
  canvas = $('view'),
  city = new T.Group(),
  scene = new T.Scene();
const camera = new T.OrthographicCamera(-10, 10, 160 / 9, -160 / 9, .1, 180);
const ray = new T.Raycaster(),
  floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
$('back').href = './region2475-assembly-preview.html' + location.search;
T.DefaultLoadingManager.onError = () => {
  $('message').textContent = 'Caricamento interrotto. Riapri la prova o torna alla V8.';
};
await prepareSurfaces();
const layout = [['command', 'Centro di comando', .50, .272, .355, -.08], ['hangar', 'Hangar', .246, .414, .350, .27], ['arena', 'Arena', .766, .414, .35, -.12], ['shop', 'Mercato', .235, .612, .35, .17], ['challenges', 'Centro sfide', .761, .612, .35, -.18], ['museum', 'Cripta', .50, .804, .51, .02]];
const sites = [],
  levels = {
    arena: 1,
    hangar: 2
  };
const hangarCamera = new T.PerspectiveCamera(51, 9 / 16, .1, 110);
hangarCamera.position.set(.35, 6.10, 30.5);
hangarCamera.lookAt(0, 2.00, -1.6);
let renderer,
  selected,
  active,
  room,
  phase = 'outside',
  progress = 0,
  previous = 0,
  dirty = true;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
} catch (e) {
  $('message').textContent = 'WebGL non disponibile su questo dispositivo.';
  throw e;
}
renderer.setClearColor(0, 0);
renderer.setPixelRatio(devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.03;
const env = new RoomEnvironment(),
  pmrem = new T.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(env, .035).texture;
scene.environmentIntensity = .64;
env.dispose();
pmrem.dispose();
scene.add(city, new T.HemisphereLight(0xdcecff, 0x807257, 1.15));
const sun = new T.DirectionalLight(0xffdda6, 3.2);
sun.position.set(-24, 37, -19);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -26,
  right: 26,
  top: 48,
  bottom: -48,
  far: 155
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.normalBias = .014;
sun.shadow.bias = -.00018;
scene.add(sun);
const fill = new T.DirectionalLight(0xc8ebff, 1.3);
fill.position.set(10, 15, 25);
scene.add(fill);
let overviewY = 0;
function outsideCamera() {
  camera.near=.1;camera.zoom = 1;
  camera.position.set(0, 25, 66);
  camera.lookAt(0, 0, 0);
  camera.translateY(overviewY);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
outsideCamera();
function anchorAt(u, v) {
  ray.setFromCamera(new T.Vector2(2 * u - 1, 1 - 2 * v), camera);
  return ray.ray.intersectPlane(floor, new T.Vector3());
}
function projectedWidth(root) {
  root.updateMatrixWorld(true);
  let low = Infinity,
    high = -Infinity;
  const p = new T.Vector3();
  root.traverse(o => {
    if (!o.isMesh) return;
    const coords = o.geometry.attributes.position;
    for (let i = 0; i < coords.count; i++) {
      p.fromBufferAttribute(coords, i).applyMatrix4(o.matrixWorld).project(camera);
      low = Math.min(low, p.x);
      high = Math.max(high, p.x);
    }
  });
  return (high - low) / 2;
}
function place(root, u, v, width, yaw) {
  root.rotation.y = yaw;
  root.scale.setScalar(width / projectedWidth(root));
  root.position.copy(anchorAt(u, v));
  city.add(root);
  root.updateMatrixWorld(true);
}
const newModels={hangar:'hangar',arena:'arena',shop:'shop',museum:'esterno'};
const kit=new GLTFLoader(),modelRoot='../../assets/cripta-approvata/';
let villageState={tracks:{},restored:[true]};
function refreshState(){
 for(const site of sites){
  const track=villageState.tracks[site.id]||{level:1};
  site.model?.traverse(o=>{
   const tier=/^L([1-5])/.exec(o.name),wing=/^Ala([12])/.exec(o.name),mother=/^Madre(\d+)/.exec(o.name);
   if(tier)o.visible=+tier[1]<=track.level;
   if(wing&&o.isMesh){const target=+wing[1]+1,working=track.job?.target===target;o.visible=target<=track.level||working;o.material=working?construction:o.userData.finish;}
   if(mother)o.visible=Boolean(villageState.restored[+mother[1]-1]);
  });
  if(site.root.userData.fitPlatform){
   const bounds=new T.Box3(),matrix=new T.Matrix4();
   site.root.updateWorldMatrix(true,true);
   const inverse=site.root.matrixWorld.clone().invert();
   site.model.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(matrix.multiplyMatrices(inverse,mesh.matrixWorld)));
   });
   if(!bounds.isEmpty())site.root.userData.fitPlatform(bounds.min.x-.09,bounds.max.x+.09,bounds.min.z-.08,bounds.max.z+.14);
  }
 }
 dirty=true;
}
const construction=new T.MeshStandardMaterial({color:0xdba55d,wireframe:true});
window.addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='eclissi:village-state')return;
 const value=e.data.state;if(!value?.tracks||!Array.isArray(value.restored))return;
 villageState=value;refreshState();
});
for (const [id, name, u, v, width, yaw] of layout) {
  const root = makeExterior(id);
  place(root, u, v, width, yaw);
  root.userData.site = id;
  const left = root.getObjectByName('Door_Left'),
    right = root.getObjectByName('Door_Right');
  let model;
  if(newModels[id]){
   const loaded=await kit.loadAsync(modelRoot+newModels[id]+'.glb');model=loaded.scene;
   const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3());
   const width={hangar:7.1,arena:7.55,shop:7.15,museum:6.55}[id],scale=width/(box.max.x-box.min.x);
   model.scale.setScalar(scale);model.position.set(-center.x*scale,.10-box.min.y*scale,-center.z*scale);
   // Preserve the animated original leaves and the site's existing foundation metadata.
   root.attach(left);root.attach(right);
   for(const child of [...root.children])if(child!==left&&child!==right)root.remove(child);
   const doorway={hangar:[.74,-.9],shop:[.48,-.48],arena:[.45,2.05],museum:[.62,.5]}[id];
   for(const leaf of [left,right]){
    leaf.scale.multiplyScalar(doorway[0]);leaf.position.x*=doorway[0];leaf.position.z=doorway[1];leaf.position.y=.13;
   }
   if(id==='arena')model.scale.z*=.84;
   if(id==='shop')model.scale.z*=1.12;
   if(id==='hangar')model.scale.z*=1.13;
   if(id==='museum'){
    for(const leaf of [left,right]){
     leaf.position.z=-.34;
     leaf.traverse(mesh=>{if(mesh.isMesh)mesh.material=surfaceForBuilding('porta cripta interna');});
    }
   }
   root.add(model);
   if(id==='hangar'){
    const workshopLight=new T.PointLight(0xffdda2,3.6,5,2);
    workshopLight.position.set(0,1.25,1.45);root.add(workshopLight);
   }
   if(id==='museum'){const relief=await kit.loadAsync(modelRoot+'fregi-madri.glb');model.add(relief.scene);
    // Fit each authored relief into its bay in the exterior model's local coordinates.
    model.updateWorldMatrix(true,true);
    const reliefSpace=model.matrixWorld.clone().invert();
    for(let i=0;i<10;i++){
     const part=model.getObjectByName('Madre'+String(i+1).padStart(2,'0'));
     if(!part)throw Error('Missing original crypt relief '+(i+1));
     const bounds=()=>{part.updateWorldMatrix(true,true);const box=new T.Box3();
      part.traverse(mesh=>{if(!mesh.isMesh)return;
       if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
       box.union(mesh.geometry.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(reliefSpace,mesh.matrixWorld)));});
      return box;};
     const size=bounds().getSize(new T.Vector3());
     part.scale.multiplyScalar(Math.min(1.37/size.x,1.30/size.y));
     const center=bounds().getCenter(new T.Vector3()),u=i/9;
     const target=new T.Vector3(-6.64+13.11*u,3.00+.52*Math.sin(Math.PI*u),.48);
     const local=v=>part.parent.worldToLocal(model.localToWorld(v));
     part.position.add(local(target).sub(local(center)));
    }
    const grazing=new T.PointLight(0xffd7a3,1.2,4,2);
    grazing.position.set(-1.7,1.75,1.5);root.add(grazing);
   }
   model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;const geo=o.geometry,pos=geo.attributes.position,norm=geo.attributes.normal;
     const uv=new Float32Array(pos.count*2);
     for(let i=0;i<pos.count;i++){
      const x=Math.abs(norm.getX(i)),y=Math.abs(norm.getY(i)),z=Math.abs(norm.getZ(i));
      uv[i*2]=(x>z&&x>y?pos.getZ(i):pos.getX(i))*.52;
      uv[i*2+1]=(y>x&&y>z?pos.getZ(i):pos.getY(i))*.52;
     }
     geo.setAttribute('uv',new T.BufferAttribute(uv,2));
     const embeddedStone=o.material.name==='Scisto della tavola'?o.material.map:null;
     o.userData.finish=o.material=surfaceForBuilding(o.name);
     if(embeddedStone){
      embeddedStone.wrapS=embeddedStone.wrapT=T.MirroredRepeatWrapping;embeddedStone.repeat.set(.31,.37);
      o.material.map=embeddedStone;o.material.bumpMap=null;o.material.color.set(0xaaa69e);o.material.needsUpdate=true;
     }
     if(id==='museum' && /^Madre\d{2}$/.test(o.parent?.name))o.userData.finish=o.material=surfaceForBuilding('Madre rilievo');}});
  }
  sites.push({
    id, model,
    name,
    root,
    left,
    right,
    l: left.position.x,
    r: right.position.x
  });
}
refreshState();
if(parent!==window)parent.postMessage({type:'eclissi:village-ready'},location.origin);
// The painted alpine terrain is projected onto an original relief mesh. Terrace floors are level under the architecture.
const valley = await new T.TextureLoader().loadAsync(new URL('./helios-valley.webp', location.href).href);
valley.colorSpace = T.SRGBColorSpace;
valley.anisotropy = renderer.capabilities.getMaxAnisotropy();
const rows = [[0, 0], [.12, .105], [.272, .264], [.414, .356], [.612, .496], [.804, .649], [1, 1]];
function sourceY(v) {
  let i = 1;
  while (i < rows.length - 1 && v > rows[i][0]) i++;
  const [a, b] = rows[i - 1],
    [c, d] = rows[i];
  return b + (v - a) * (d - b) / (c - a);
}
function terrainHeight(u, v) {
  const edge = Math.pow(Math.abs(2 * u - 1), 4);
  return -.08 + edge * (.46 + .35 * Math.sin(u * 25 + v * 53)) + Math.max(0, .19 - v) * 14;
}
const pos = [],
  uv = [],
  faces = [];
const cols = 60,
  lines = 150;
for (let j = 0; j <= lines; j++) for (let i = 0; i <= cols; i++) {
  const u = i / cols,
    v = j / lines;
  ray.setFromCamera(new T.Vector2(u * 2 - 1, 1 - v * 2), camera);
  const h = terrainHeight(u, v);
  const point = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -h), new T.Vector3());
  pos.push(point.x, h, point.z);
  uv.push(u, 1 - sourceY(v));
  if (i && j) {
    const n = j * (cols + 1) + i;
    faces.push(n - cols - 2, n - 1, n, n - cols - 2, n, n - cols - 1);
  }
}
const terrain = new T.BufferGeometry();
terrain.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
terrain.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
terrain.setIndex(faces);
const terrainMesh = new T.Mesh(terrain, new T.MeshBasicMaterial({
  map: valley,
  side: T.DoubleSide,
  toneMapped: false
}));
city.add(terrainMesh);
seatBuildings(sites, terrainMesh);
refreshState();
const fountain = makeOrrery(true);
place(fountain, .500, .522, .083, 0);
const water = createHeliosWater(renderer, camera, valley, rows, fountain, (u,v) => {
  ray.setFromCamera(new T.Vector2(2*u-1,1-2*v),camera);
  const point = new T.Vector3();
  ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-terrainHeight(u,v)),point);
  return point;
}, scene, [...sites.map(site=>site.root),fountain]);
const shadows = new T.Mesh(terrain, new T.ShadowMaterial({
  opacity: .30
}));
shadows.material.side = T.DoubleSide;
shadows.position.y = .004;
shadows.receiveShadow = true;
city.add(shadows);
function updateBeacon(){
  const marker=$('cryptBeacon'),site=sites.find(s=>s.id==='museum');
  marker.hidden=!(site&&villageState.beam&&!selected&&phase==='outside'&&parent!==window);
  if(marker.hidden)return;
  const anchor=site.root.localToWorld(new T.Vector3(0,1.7,.6)).project(camera);
  marker.style.left=((anchor.x+1)*50)+'%';marker.style.top=((1-anchor.y)*50)+'%';
}
$('cryptBeacon').onclick=()=>{if(villageState.beam)parent.postMessage({type:'eclissi:open-building',building:'crypt'},location.origin);};
function select(site) {
  selected = site;
  if(site && site.model){
    const box=new T.Box3().setFromObject(site.model),size=box.getSize(new T.Vector3()),target=box.getCenter(new T.Vector3());
    outsideCamera();
    const zoom=15.5/Math.max(size.x,size.z);
    const center=target.clone().project(camera),edge=1-1/zoom;
    center.x=T.MathUtils.clamp(center.x,-edge,edge);center.y=T.MathUtils.clamp(center.y,-edge,edge);
    const offset=center.clone().unproject(camera).sub(new T.Vector3(0,0,center.z).unproject(camera));
    camera.position.add(offset);camera.zoom=zoom;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }else outsideCamera();
  $('overview').hidden=!site;
  dirty=true;
  $('message').textContent = site?.name || (camera.top < 160 / 9 ? 'Scorri il villaggio · Tocca un edificio' : 'Tocca un edificio');
  $('enter').hidden = !site;
  $('upgrade').hidden = !BUILDING_PLANS[site?.id]?.[levels[site?.id]];
  $('demo').hidden = $('upgrade').hidden;
}
$('overview').onclick=()=>select(null);
// Wide screens look through a shorter window onto the same valley.
function panOverview(pixels) {
  if (phase !== 'outside' || selected || camera.top >= 160 / 9) return;
  const limit = 160 / 9 - camera.top;
  overviewY = T.MathUtils.clamp(overviewY + pixels * 2 * camera.top / canvas.clientHeight, -limit, limit);
  outsideCamera();
  dirty = true;
}
let gesture = null;
canvas.style.touchAction = 'none';
canvas.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  gesture = {id:e.pointerId, start:e.clientY, last:e.clientY, moved:false};
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = e => {
  if (gesture?.id !== e.pointerId || selected || camera.top >= 160 / 9) return;
  if (!gesture.moved && Math.abs(e.clientY - gesture.start) < 6) return;
  gesture.moved = true;
  panOverview(e.clientY - gesture.last);
  gesture.last = e.clientY;
};
canvas.onpointercancel = () => { gesture = null; };
canvas.addEventListener('wheel', e => {
  if (selected || phase !== 'outside' || camera.top >= 160 / 9) return;
  e.preventDefault();
  panOverview(-e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1));
}, {passive:false});
canvas.onpointerup = e => {
  if (gesture?.id !== e.pointerId) return;
  const moved = gesture.moved;
  gesture = null;
  if (moved) return;
  if (phase !== 'outside') return;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2 * (e.clientX - r.left) / r.width - 1, 1 - 2 * (e.clientY - r.top) / r.height), camera);
  city.updateMatrixWorld(true);
  let o = ray.intersectObjects(sites.map(s => s.root), true).find(hit=>{for(let node=hit.object;node;node=node.parent)if(!node.visible)return false;return true;})?.object;
  while (o && !o.userData.site) o = o.parent;
  select(sites.find(s => s.id === o?.userData.site));
};
$('enter').onclick = () => {
  active = selected;
  $('overview').hidden=true;
  phase = 'opening';
  progress = 0;
  $('demo').hidden = true;
  $('enter').hidden = $('upgrade').hidden = true;
  $('message').textContent = active.name + ' · Apertura porte';
};
$('upgrade').onclick = () => {
  const id = selected.id,
    plan = BUILDING_PLANS[id][levels[id]];
  levels[id] = plan.level;
  select(selected);
  $('message').textContent = selected.name + ' · Prova livello ' + plan.level + ' · ' + plan.it;
};
function inside() {
  camera.near=.1;camera.updateProjectionMatrix();
  room = makeInterior(active.id, levels[active.id]);
  scene.add(room.group);
  city.visible = false;
  phase = 'inside';
  camera.position.set(0, 7.5, 17);
  camera.lookAt(0, 1.75, -.7);
  camera.zoom = active.id === 'hangar' ? 1.07 : 1.19;
  camera.updateProjectionMatrix();
  document.querySelector('main').classList.add('interior');
  $('title').textContent = active.name;
  $('message').textContent = active.id === 'hangar' ? 'Baia Madre · Supporti' : 'Interno';
  $('exit').hidden = false;
  dirty = true;
}
$('exit').onclick = () => {
  scene.remove(room.group);
  room.dispose();
  room = null;
  city.visible = true;
  outsideCamera();
  active.left.position.x = active.l;
  active.right.position.x = active.r;
  active = null;
  phase = 'outside';
  document.querySelector('main').classList.remove('interior');
  $('title').textContent = 'Cittadella';
  $('exit').hidden = true;
  select(null);
  dirty = true;
};
new ResizeObserver(() => {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const aspect = width / height;
  const halfHeight = Math.min(160 / 9, 10 / aspect);
  camera.top = halfHeight;
  camera.bottom = -halfHeight;
  overviewY = T.MathUtils.clamp(overviewY, halfHeight - 160 / 9, 160 / 9 - halfHeight);
  camera.left = -halfHeight * aspect;
  camera.right = halfHeight * aspect;
  camera.updateProjectionMatrix();
  hangarCamera.aspect = aspect;
  hangarCamera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  if (phase === 'outside') select(selected);
  dirty = true;
}).observe(canvas);
select(null);
renderer.setAnimationLoop(ms => {
  const t = ms / 1000;
  if (phase === 'opening') {
    progress = civicDoorTick(progress, t - previous, true);
    const p = civicDoorPositions(active.l, active.r, progress);
    active.left.position.x = p.left;
    active.right.position.x = p.right;
    dirty = true;
    if (progress === 1) inside();
  }
  previous = t;
  const exterior = phase !== 'inside';
  const changed = dirty;
  if (dirty) {
    updateBeacon();
    renderer.render(scene, phase === 'inside' && active?.id === 'hangar' ? hangarCamera : camera);
    if (exterior) water.capture();
    dirty = false;
  }
  if (exterior) water.render(t, changed);
});
