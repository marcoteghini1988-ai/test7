import * as T from 'three';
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
const layout = [['command', 'Centro di comando', .50, .272, .355, -.08], ['hangar', 'Hangar', .246, .414, .350, .27], ['arena', 'Arena', .766, .414, .35, -.12], ['shop', 'Mercato', .235, .612, .35, .17], ['challenges', 'Centro sfide', .761, .612, .35, -.18], ['museum', 'Museo', .50, .804, .51, .02]];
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
function outsideCamera() {
  camera.zoom = 1;
  camera.position.set(0, 25, 66);
  camera.lookAt(0, 0, 0);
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
for (const [id, name, u, v, width, yaw] of layout) {
  const root = makeExterior(id);
  place(root, u, v, width, yaw);
  root.userData.site = id;
  const left = root.getObjectByName('Door_Left'),
    right = root.getObjectByName('Door_Right');
  sites.push({
    id,
    name,
    root,
    left,
    right,
    l: left.position.x,
    r: right.position.x
  });
}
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
const fountain = makeOrrery(true);
place(fountain, .500, .522, .083, 0);
const windMask = await new T.TextureLoader().loadAsync(new URL('./helios-wind-mask.png',location.href).href);
const water = createHeliosWater(renderer, camera, valley, rows, fountain, (u,v) => {
  ray.setFromCamera(new T.Vector2(2*u-1,1-2*v),camera);
  const point = new T.Vector3();
  ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-terrainHeight(u,v)),point);
  return point;
}, scene, [...sites.map(site=>site.root),fountain], windMask);
const shadows = new T.Mesh(terrain, new T.ShadowMaterial({
  opacity: .30
}));
shadows.material.side = T.DoubleSide;
shadows.position.y = .004;
shadows.receiveShadow = true;
city.add(shadows);
function select(site) {
  selected = site;
  $('message').textContent = site?.name || 'Tocca un edificio';
  $('enter').hidden = !site;
  $('upgrade').hidden = !BUILDING_PLANS[site?.id]?.[levels[site?.id]];
  $('demo').hidden = $('upgrade').hidden;
}
canvas.onpointerup = e => {
  if (phase !== 'outside') return;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2 * (e.clientX - r.left) / r.width - 1, 1 - 2 * (e.clientY - r.top) / r.height), camera);
  city.updateMatrixWorld(true);
  let o = ray.intersectObjects(sites.map(s => s.root), true)[0]?.object;
  while (o && !o.userData.site) o = o.parent;
  select(sites.find(s => s.id === o?.userData.site));
};
$('enter').onclick = () => {
  active = selected;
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
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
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
    renderer.render(scene, phase === 'inside' && active?.id === 'hangar' ? hangarCamera : camera);
    if (exterior) water.capture();
    dirty = false;
  }
  if (exterior) water.render(t, changed);
});
