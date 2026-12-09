import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { civicDoorTick, civicDoorPositions } from './city2475DoorMotion.js';
import { createHangar2475Interior } from './city2475HangarInterior.js';
import { createShop2475Interior } from './city2475ShopInterior.js';
import { createArena2475Interior } from './city2475ArenaInterior.js';
import { createCommand2475Interior } from './city2475CommandInterior.js';
import { createChallenges2475Interior } from './city2475ChallengesInterior.js';
import { BUILDING_PLANS } from './buildingProgression.js';
const $ = id => document.getElementById(id),
  canvas = document.querySelector('canvas');
$('back').href = './region2475-assembly-preview.html' + location.search;
const assets = new URL('../../assets/', location.href).href;
const marketFaces = new Set([
  '/assets/terrain-overhaul/fronts/en/ET-CRYOGENIC-ATT-C.webp',
  '/assets/strategy-cards/strategy-01-text-base.jpg',
  '/assets/counter-cards/en/counter-d02-aerial-c.webp',
  '/assets/energy-overhaul/fronts/en/energy-aerial.webp',
  '/assets/fleet-weapon-fronts/robot-attack/weapon-base-aerial-02-text-base.webp'
]);
function url(path) {
  if (marketFaces.has(path)) return assets + 'city-home-market/' + path.split('/').pop();
  return path.startsWith('/assets/') ? assets + path.slice(8) : path;
}
T.DefaultLoadingManager.setURLModifier(url);
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const settings = [['museum', 'Museo', -6, -21, .18], ['command', 'Centro di comando', 5.9, -16, -.19], ['arena', 'Arena', -6, -4, .16], ['challenges', 'Centro sfide', 6.1, 2, -.21], ['hangar', 'Hangar', -5.9, 13, .22], ['shop', 'Mercato', 6.1, 19, -.22]];
const rooms = {
  hangar: createHangar2475Interior,
  shop: createShop2475Interior,
  arena: createArena2475Interior,
  command: createCommand2475Interior,
  challenges: createChallenges2475Interior
};
const scene = new T.Scene(),
  city = new T.Group(),
  camera = new T.OrthographicCamera(-12, 12, 21.333, -21.333, .1, 160);
scene.add(city);
scene.background = new T.Color(0x839e99);
let renderer,
  redraw = true;
T.DefaultLoadingManager.onLoad = () => {
  redraw = true;
};
try {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
} catch (e) {
  $('message').textContent = 'WebGL non disponibile su questo dispositivo.';
  throw e;
}
renderer.setPixelRatio(devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
const environment = new RoomEnvironment(),
  pmrem = new T.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(environment, .06).texture;
scene.environmentIntensity = .30;
environment.dispose();
pmrem.dispose();
scene.add(new T.HemisphereLight(0xeaf6ff, 0x9b8965, 1.45));
const sun = new T.DirectionalLight(0xffe4ad, 2.65);
sun.position.set(-18, 35, 19);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -33,
  right: 33,
  top: 39,
  bottom: -39,
  far: 110
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = .025;
scene.add(sun);
function batchScenery(models) {
  const groups = new Map();
  for (const root of models) {
    root.updateMatrixWorld(true);
    root.traverse(mesh => {
      if (!mesh.isMesh) return;
      const key = mesh.geometry.uuid + ':' + (Array.isArray(mesh.material) ? mesh.material.map(m => m.uuid).join(',') : mesh.material.uuid);
      if (!groups.has(key)) groups.set(key, {
        geometry: mesh.geometry,
        material: mesh.material,
        matrices: []
      });
      groups.get(key).matrices.push(mesh.matrixWorld.clone());
    });
  }
  for (const {
    geometry,
    material,
    matrices
  } of groups.values()) {
    const batch = new T.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((m, i) => batch.setMatrixAt(i, m));
    batch.castShadow = batch.receiveShadow = true;
    city.add(batch);
  }
}
function exteriorCamera() {
  camera.zoom = .91;
  camera.position.set(0, 48, 51);
  camera.lookAt(0, 0, -3);
  camera.updateProjectionMatrix();
}
exteriorCamera();
new ResizeObserver(() => {
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  redraw = true;
}).observe(canvas);
function texture(path, repeat) {
  const tex = new T.TextureLoader().load(assets + path);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}
const grass = texture('authored-village-props/natural-pilot/natural-grass.webp', 14),
  stone = texture('city-2475/materials/paving.jpg', 4);
function slab(w, h, x, z, mat, y = 0) {
  const mesh = new T.Mesh(new T.BoxGeometry(w, .18, h), mat);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  city.add(mesh);
  return mesh;
}
const paving = new T.MeshStandardMaterial({
    map: stone,
    color: 0xe9d7ad
  }),
  brass = new T.MeshStandardMaterial({
    color: 0xa99061,
    metalness: .45,
    roughness: .5
  });
slab(70, 105, 0, 0, new T.MeshStandardMaterial({
  map: grass,
  color: 0xb1bf92
}), -.25);
function ribbon(offset, width, mat, height) {
  const points = [],
    uv = [],
    idx = [];
  for (let i = 0; i <= 160; i++) {
    const z = i * .5 - 40,
      x = Math.sin(z * .17) * 1.3 + offset;
    points.push(x - width / 2, height, z, x + width / 2, height, z);
    uv.push(0, i / 12, 1, i / 12);
    if (i) {
      const n = i * 2;
      idx.push(n - 2, n, n - 1, n - 1, n, n + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const o = new T.Mesh(g, mat);
  o.receiveShadow = true;
  city.add(o);
}
for (const side of [-1, 1]) ribbon(side * 5.6, 1.35, paving, -.115);
ribbon(0, 2.4, paving, -.12);
ribbon(0, 1.85, new T.MeshStandardMaterial({
  map: texture('authored-village-props/natural-pilot/natural-water.webp', 1),
  color: 0x4fbbbb,
  metalness: .22,
  roughness: .23
}), -.1);
for (const z of [-12, 7, 24]) {
  slab(11.8, 1.65, 0, z, paving, .03);
  for (const side of [-1, 1]) slab(5, .09, Math.sin(z * .17), z + side * .63, brass, .35);
}
const sites = [],
  ray = new T.Raycaster();
let selected,
  active,
  room,
  progress = 0,
  phase = 'loading',
  last = 0;
const levels = {
  hangar: 2,
  arena: 1
};
function fit(model, width) {
  const bounds = new T.Box3().setFromObject(model),
    s = bounds.getSize(new T.Vector3()),
    c = bounds.getCenter(new T.Vector3()),
    k = width / Math.max(s.x, s.z);
  model.scale.multiplyScalar(k);
  model.position.set(-c.x * k, -bounds.min.y * k, -c.z * k);
  model.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
}
async function building([id, name, x, z, angle]) {
  const model = (await loader.loadAsync(assets + 'city-2475/' + id + '.glb')).scene;
  fit(model, 9.1);
  const root = new T.Group();
  root.add(model);
  root.position.set(x, .22, z);
  root.rotation.y = angle;
  root.userData.site = id;
  city.add(root);
  const pad = new T.Mesh(new T.CylinderGeometry(1, 1.06, .23, 48), paving);
  pad.scale.set(5.45, 1, 4.95);
  pad.position.set(x, .035, z);
  pad.receiveShadow = true;
  city.add(pad);
  const left = model.getObjectByName('Door_Left'),
    right = model.getObjectByName('Door_Right');
  if (!left || !right) throw Error(name + ' · porte mancanti');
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
async function garden(file, width, positions) {
  const model = (await loader.loadAsync(assets + 'authored-village-props-3d/natural-pilot/' + file + '.glb')).scene;
  fit(model, width);
  for (const [x, z] of positions) {
    const anchor = new T.Group();
    anchor.position.set(x, 0, z);
    anchor.add(model.clone(true));
    city.add(anchor);
  }
}
async function banks() {
  const instances = [];
  const stone = (await loader.loadAsync(assets + 'authored-natural-base-3d/grounded-compact/moss-rock.glb')).scene;
  fit(stone, 1.3);
  const flowers = (await loader.loadAsync(assets + 'authored-village-props-3d/grounded-compact/floral-garden.glb')).scene;
  fit(flowers, 2.1);
  for (let i = 0; i < 58; i++) {
    const z = -35 + i * 1.18,
      side = i % 2 ? 1 : -1;
    const a = new T.Group();
    a.add(stone.clone(true));
    a.position.set(Math.sin(z * .17) * 1.3 + side * 1.17, -.28, z);
    a.rotation.y = i * 2.39;
    a.scale.setScalar(.55 + .4 * Math.sin(i * 1.3) ** 2);
    instances.push(a);
  }
  for (const [x, z] of [[-6, -14], [6, -9], [-6, 3], [6, 8], [-6, 20], [6, 25], [-3, -28], [9, 13], [-9, 6], [8, -27]]) {
    const a = new T.Group();
    a.add(flowers.clone(true));
    a.position.set(x, 0, z);
    instances.push(a);
  }
  batchScenery(instances);
}
Promise.all([banks(), ...settings.map(building), garden('cypress', 1.2, [[-10, -12], [-9, -11], [9, -7], [10, -8], [-10, 4], [-9, 5], [9, 11], [10, 12], [2, -30], [-3, 27]]), garden('magnolia', 3, [[-6, -12], [7, -6], [-7, 4], [7, 12], [-8, 25], [8, -29]]), garden('bronze-teal-street-lamp', .55, [[-2, -12], [2, 7], [-2, 24], [3, -12]])]).then(() => {
  phase = 'outside';
  redraw = true;
  $('message').textContent = 'Tocca un edificio';
}).catch(e => {
  $('message').textContent = 'Caricamento interrotto · ' + e.message;
});
function panel() {
  const id = selected?.id;
  $('enter').hidden = !selected;
  $('upgrade').hidden = !BUILDING_PLANS[id]?.[levels[id]];
  $('message').textContent = selected ? selected.name : 'Tocca un edificio';
}
canvas.onpointerup = e => {
  if (phase !== 'outside') return;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2 * (e.clientX - r.left) / r.width - 1, 1 - 2 * (e.clientY - r.top) / r.height), camera);
  let o = ray.intersectObjects(sites.map(s => s.root), true)[0]?.object;
  while (o && !o.userData.site) o = o.parent;
  selected = sites.find(s => s.id === o?.userData.site);
  panel();
};
$('upgrade').onclick = () => {
  const id = selected.id,
    plan = BUILDING_PLANS[id][levels[id]];
  levels[id] = plan.level;
  panel();
  $('message').textContent = selected.name + ' · Prova livello ' + plan.level + ' · ' + plan.it;
};
const slots = [{
  kind: 'support',
  id: 'C01',
  rarity: 'Comune'
}, {
  kind: 'mother',
  id: 'C01',
  rarity: 'Comune'
}, {
  kind: 'support',
  id: 'C02',
  rarity: 'Comune'
}];
$('enter').onclick = () => {
  active = selected;
  phase = 'opening';
  progress = 0;
  $('enter').hidden = $('upgrade').hidden = true;
  $('message').textContent = active.name + ' · Apertura porte';
};
async function inside() {
  phase = 'loading-room';
  const id = active.id;
  if (rooms[id]) room = rooms[id](T, {
    getLoadout: () => ({
      slots,
      bayCount: levels.hangar - 1
    })
  });else {
    const {
      scene: group
    } = await loader.loadAsync(assets + 'city-2475/museum-interior.glb');
    room = {
      group,
      dispose() {
        const geometries = new Set(),
          materials = new Set(),
          textures = new Set();
        group.traverse(o => {
          if (o.geometry) geometries.add(o.geometry);
          for (const m of [o.material].flat().filter(Boolean)) {
            materials.add(m);
            for (const value of Object.values(m)) if (value?.isTexture) textures.add(value);
          }
        });
        for (const resource of [...textures, ...materials, ...geometries]) resource.dispose();
      }
    };
  }
  city.visible = false;
  scene.add(room.group);
  camera.position.set(0, id === 'hangar' ? 6 : 9, id === 'hangar' ? 13 : 15);
  camera.lookAt(0, 1, id === 'hangar' ? -4 : 0);
  camera.zoom = id === 'hangar' ? 1.07 : 1.25;
  camera.updateProjectionMatrix();
  document.querySelector('main').classList.add('interior');
  document.querySelector('h1').textContent = active.name;
  scene.background = new T.Color(0x162b34);
  phase = 'inside';
  $('exit').hidden = false;
  $('message').textContent = active.name;
}
$('exit').onclick = () => {
  document.querySelector('main').classList.remove('interior');
  document.querySelector('h1').textContent = 'Cittadella';
  scene.background = new T.Color(0x839e99);
  scene.remove(room.group);
  room.dispose?.();
  room = null;
  city.visible = true;
  exteriorCamera();
  active.left.position.x = active.l;
  active.right.position.x = active.r;
  active = selected = null;
  phase = 'outside';
  redraw = true;
  $('exit').hidden = true;
  panel();
};
renderer.setAnimationLoop(ms => {
  const t = ms / 1000;
  if (phase === 'loading' || phase === 'outside' && !redraw) {
    last = t;
    return;
  }
  redraw = false;
  if (phase === 'opening') {
    progress = civicDoorTick(progress, t - last, true);
    const p = civicDoorPositions(active.l, active.r, progress);
    active.left.position.x = p.left;
    active.right.position.x = p.right;
    if (progress === 1) inside().catch(e => {
      $('message').textContent = e.message;
    });
  }
  room?.update?.(t, {
    x: 0,
    z: 5
  });
  renderer.render(scene, camera);
  last = t;
});
