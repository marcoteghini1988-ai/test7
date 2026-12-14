import {approvedDailyMissionView} from '../../../src/overhaul/villageProgression.js';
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
let villageState={tracks:{},restored:[true]};
const artWidths={command:408,hangar:439,arena:518,shop:427,challenges:210,museum:561};
const maximum={hangar:3,shop:5,arena:4};
function refreshState(){
  for(const site of sites){
    const level=site.id==='museum'?Math.max(1,Math.min(10,villageState.restored.filter(Boolean).length)):
      maximum[site.id]?Math.max(1,Math.min(maximum[site.id],villageState.tracks[site.id]?.level||1)):0;
    const name=site.id+(level?'-'+level:'');
    if(site.key!==name){site.image.src='./volumi/'+name+'.webp';site.key=name;}
    site.width=artWidths[site.id]+(site.id==='hangar'?43:site.id==='shop'?33:0)*Math.max(0,level-1);
  }
  dirty=true;
}
window.addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin||e.data?.type!=='eclissi:village-state')return;
 const value=e.data.state;if(!value?.tracks||!Array.isArray(value.restored))return;
 villageState=value;refreshState();
});
for(const [id,name,u,v] of layout){
  const root=new T.Group();
  root.position.copy(anchorAt(u,v+({command:.026,hangar:.022,arena:.030,shop:.026,challenges:.027,museum:.013}[id])));
  city.add(root);
  const button=document.createElement('button');
  button.type='button';button.setAttribute('aria-label',name);
  button.style.cssText='position:absolute;padding:0;border:0;background:transparent;box-shadow:none;min-width:48px;min-height:48px;transform:translate(-50%,-100%);display:flex;align-items:flex-end;justify-content:center';
  const image=new Image();image.onload=()=>{dirty=true;};image.alt='';image.dataset.plot=id;image.style.cssText='display:block;max-width:none;height:auto;pointer-events:none';button.append(image);canvas.after(button);
  const site={id,name,root,button,image,width:artWidths[id],left:new T.Group(),right:new T.Group(),l:0,r:0};
  button.onclick=()=>{if(phase==='outside')select(site);};
  sites.push(site);
}
const album=document.createElement('button');album.textContent='Album';album.type='button';album.style.cssText='position:absolute;right:12px;bottom:52px;padding:10px 14px;background:#142020;color:white;border:1px solid #847969;border-radius:5px';
album.onclick=()=>parent.postMessage({type:'eclissi:open-building',building:'album'},location.origin);canvas.after(album);
function placeArt(){
 const height=canvas.clientHeight,width=canvas.clientWidth;
 const scale=Math.min((width-10)/1360,(height-130)/1900);
 for(const site of sites){
   const at=site.root.position.clone().project(camera);
   site.image.style.width=site.width*scale+'px';
   const half=site.width*scale/2;
   const center=(at.x+1)*width/2+(site.id==='museum' ? half*.22 : 0);
   site.button.style.left=T.MathUtils.clamp(center,half+4,width-half-4)+'px';
   site.button.style.top=(1-at.y)*height/2+'px';
   site.button.hidden=phase!=='outside';
   site.button.style.display=site.button.hidden?'none':'flex';
 }
 album.hidden=phase!=='outside';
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
  $('message').textContent = site?.name || 'Tocca un edificio';
  $('enter').hidden = !site;
  $('upgrade').hidden = !BUILDING_PLANS[site?.id]?.[levels[site?.id]];
  $('demo').hidden = $('upgrade').hidden;
}
$('overview').onclick=()=>select(null);
// Wide screens look through a shorter window onto the same valley.
let gesture=null;canvas.onpointerdown=e=>{gesture={id:e.pointerId,moved:false};};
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
  const halfHeight = Math.max(15.9,Math.min(160 / 9, 10 / aspect));
  camera.top = halfHeight;
  camera.bottom = -halfHeight;
  overviewY = T.MathUtils.clamp(overviewY, halfHeight - 160 / 9, 160 / 9 - halfHeight);
  camera.left = -Math.min(10,halfHeight * aspect);
  camera.right = -camera.left;
  camera.updateProjectionMatrix();
  hangarCamera.aspect = aspect;
  hangarCamera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
  if (phase === 'outside') select(selected);
  dirty = true;
}).observe(canvas);
// The public building uses a glass facade. Project the readout onto it without changing its mesh or hit target.
const eventSite=sites.find(site=>site.id==='challenges');
const readout=document.createElement('span');
readout.style.cssText='position:absolute;z-index:1;pointer-events:none;transform:translate(-50%,-50%);background:#102b35;color:#f3da99;font:bold 10px/1.1 system-ui;padding:1px 4px;border-radius:2px';
canvas.after(readout);
function refreshReadout(){
  let inventory;
  try{inventory=JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')||'null');}catch{}
  const missions=approvedDailyMissionView(inventory);
  readout.textContent=missions.filter(m=>m.claimed||m.completed).length+'/'+missions.length;
  readout.title=missions.map(m=>m.label+' · '+(m.claimed?'Riscattata':m.completed?'Completata':'Da completare')).join(' / ');
}
function positionReadout(){
  const rect=eventSite.image.getBoundingClientRect(),base=canvas.getBoundingClientRect();
  readout.hidden=phase!=='outside';
  readout.style.left=rect.left-base.left+rect.width*.5+'px';
  readout.style.top=rect.bottom-base.top-rect.width*.51+'px';
  readout.style.fontSize=Math.max(7,rect.width*.18)+'px';

}
refreshReadout();
window.addEventListener('storage',refreshReadout);
const missionTick=setInterval(()=>{if(!document.hidden)refreshReadout();},5000);
window.addEventListener('pagehide',()=>clearInterval(missionTick),{once:true});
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
    placeArt();positionReadout();
    updateBeacon();
    renderer.render(scene, phase === 'inside' && active?.id === 'hangar' ? hangarCamera : camera);
    if (exterior) water.capture();
    dirty = false;
  }
  if (exterior) water.render(t, changed);
});
