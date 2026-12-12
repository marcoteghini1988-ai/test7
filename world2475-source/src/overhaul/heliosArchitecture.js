import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const TAU = Math.PI * 2;
const V = (x, y, z) => new T.Vector3(x, y, z);
let seed = 2475;
function random() {
  seed = 1664525 * seed + 1013904223 >>> 0;
  return seed / 4294967296;
}
function surface(kind, base, metalness, roughness) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d'),
    pixels = ctx.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) {
    const x = i % 256,
      y = i >> 8,
      grain = 205 + Math.sin(x * .06 + Math.sin(y * .033) * 3) * 7 + random() * 33;
    for (let c = 0; c < 3; c++) pixels.data[i * 4 + c] = grain;
    pixels.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < (kind === 'stone' ? 155 : 420); i++) {
    const x = random() * 256,
      y = random() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + 1, y - 1, x + random() * 5, y + 1, x + random() * 12, y + random() * 3 - 1);
    ctx.strokeStyle = kind === 'stone' ? 'rgba(93,82,72,.13)' : 'rgba(255,255,255,.22)';
    ctx.lineWidth = .45;
    ctx.stroke();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({
    color: base,
    map,
    roughness,
    metalness,
    bumpMap: map,
    bumpScale: kind === 'stone' ? .035 : .014
  });
}
const solid = (color, metalness = .3, roughness = .42) => new T.MeshStandardMaterial({
  color,
  metalness,
  roughness
});
const lit = (color, power) => new T.MeshStandardMaterial({
  color,
  emissive: color,
  emissiveIntensity: power,
  metalness: .18,
  roughness: .26
});
const m = {
  ivory: surface('stone', 0xe2d6be, .22, .45),
  light: surface('stone', 0xf6f1de, .18, .42),
  slate: surface('metal', 0x495666, .73, .31),
  navy: surface('metal', 0x182e48, .58, .37),
  gun: surface('metal', 0x65717a, .74, .36),
  brass: surface('metal', 0xb88941, .74, .31),
  gold: solid(0xe4bb72, .78, .25),
  glass: solid(0x0e516d, .62, .16),
  window: lit(0x68d9ff, 1.25),
  amber: lit(0xffc267, .95),
  sapphire: solid(0x214da0, .47, .24),
  plum: solid(0x864251, .25, .59),
  dark: solid(0x17212c, .55, .43),
  moss: solid(0x5b6940, .04, .91),
  glow: lit(0x89f7ff, 2.2)
};
m.shutter = solid(0xffffff, .43, .49);
m.books = solid(0xffffff, .12, .55);
m.stone = solid(0xf2e5d1, .17, .55);
export async function prepareSurfaces() {
  const atlas = await new T.ImageLoader().loadAsync(new URL('./helios-surfaces.webp', location.href).href);
  const tile = atlas.width / 3;
  const limestone=await new T.TextureLoader().loadAsync('../../assets/city-2475/materials/limestone.jpg');
  limestone.colorSpace=T.SRGBColorSpace;limestone.wrapS=limestone.wrapT=T.RepeatWrapping;
  m.quarry=new T.MeshStandardMaterial({map:limestone,roughness:.96,metalness:.02});
  function tex(i) {
    const c = document.createElement('canvas');
    c.width = c.height = 416;
    const ctx = c.getContext('2d');
    ctx.drawImage(atlas, i % 3 * tile + 2, Math.floor(i / 3) * tile + 2, tile - 4, tile - 4, 0, 0, 416, 416);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  }
  for (const [key, i, tint] of [['ivory', 0, 0xeae5de], ['light', 0, 0xfff4dc], ['gun', 1, 0xffffff], ['slate', 1, 0xc2cfde], ['glass', 2, 0xd1faff], ['gold', 3, 0xffdf97], ['brass', 3, 0xeac691], ['navy', 4, 0xefedf7], ['shutter', 5, 0xf7f5ea], ['stone', 6, 0xf7eddc], ['sapphire', 7, 0xe1edfe], ['books', 8, 0xffffff]]) {
    const mat = m[key];
    mat.map = tex(i);
    mat.color.set(tint);
    mat.bumpMap = mat.map;
    mat.bumpScale = .018;
    mat.needsUpdate = true;
  }
}
const group = parent => {
  const g = new T.Group();
  if (parent) parent.add(g);
  return g;
};
function mesh(g, geo, material, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, material);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  g.add(o);
  return o;
}
const box = (g, w, h, d, x, y, z, mat) => mesh(g, new T.BoxGeometry(w, h, d), mat, x, y, z);
function drum(g, rb, rt, h, y, mat, n = 64, x = 0, z = 0) {
  return mesh(g, new T.CylinderGeometry(rt, rb, h, n), mat, x, y, z);
}
function ring(g, r, t, y, mat, x = 0, z = 0) {
  const o = mesh(g, new T.TorusGeometry(r, t, 8, 72), mat, x, y, z);
  o.rotation.x = Math.PI / 2;
  return o;
}
function beam(g, a, b, r, mat, r2 = r, n = 10) {
  const dir = b.clone().sub(a),
    p = a.clone().add(b).multiplyScalar(.5);
  const o = mesh(g, new T.CylinderGeometry(r2, r, dir.length(), n), mat, p.x, p.y, p.z);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return o;
}
function planarUV(geo) {
  geo.computeBoundingBox();
  const b = geo.boundingBox,
    size = b.getSize(new T.Vector3()),
    uv = geo.attributes.uv,
    pos = geo.attributes.position,
    norm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const face = Math.abs(norm.getZ(i)) > .55,
      top = Math.abs(norm.getY(i)) > .55;
    const u = face || top ? (pos.getX(i) - b.min.x) / (size.x || 1) : (pos.getZ(i) - b.min.z) / (size.z || 1),
      v = face || !top ? (pos.getY(i) - b.min.y) / (size.y || 1) : (pos.getZ(i) - b.min.z) / (size.z || 1);
    uv.setXY(i, u, v);
  }
}
function polygon(g, coords, depth, mat, x = 0, y = 0, z = 0, bevel = .055) {
  const shape = new T.Shape();
  coords.forEach(([a, b], i) => i ? shape.lineTo(a, b) : shape.moveTo(a, b));
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: !!bevel,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 16
  });
  geo.translate(0, 0, -depth / 2);
  planarUV(geo);
  return mesh(g, geo, mat, x, y, z);
}
function archShape(w, h) {
  const s = new T.Shape(),
    r = w / 2,
    k = h - r;
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, k);
  s.absarc(0, k, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return s;
}
function arch(g, w, h, d, x, y, z, mat) {
  const geo = new T.ExtrudeGeometry(archShape(w, h), {
    depth: d,
    bevelEnabled: true,
    bevelSize: .035,
    bevelThickness: .035,
    bevelSegments: 2,
    curveSegments: 18
  });
  geo.translate(0, 0, -d / 2);
  planarUV(geo);
  return mesh(g, geo, mat, x, y, z);
}
function ribs(g, r, y, n, fn, phase = 0) {
  for (let i = 0; i < n; i++) {
    const a = phase + i * TAU / n,
      p = group(g);
    p.position.set(r * Math.sin(a), y, r * Math.cos(a));
    p.rotation.y = a;
    fn(p, i, a);
  }
}
function crystal(g, x, y, z, size) {
  const gem = mesh(g, new T.OctahedronGeometry(size), new T.MeshPhysicalMaterial({
    color: 0x2fbded,
    emissive: 0x118ae2,
    emissiveIntensity: .55,
    metalness: .38,
    roughness: .13,
    clearcoat: 1,
    flatShading: true
  }), x, y, z);
  gem.scale.set(.64, 1.45, .64);
  const edges = new T.LineSegments(new T.EdgesGeometry(gem.geometry), new T.LineBasicMaterial({
    color: 0x9beaff
  }));
  gem.add(edges);
  return gem;
}
function stair(g, w, z, y = .02, count = 6) {
  g.userData.steps = {w, z, count};
  for (let i = 0; i < count; i++) {
    const h = .052 + (count - i) * .053;
    box(g, w + .08 * i, h, .36, 0, y + h / 2, z + .29 * i, m.ivory);
    box(g, w + .08 * i, .034, .045, 0, y + h, z + .29 * i + .17, m.gold);
  }
}
function planter(g, x, z, length = 1) {
  const base = group(g);
  base.position.set(x, .22, z);
  box(base, length, .23, .46, 0, .12, 0, m.stone);
  box(base, length * .92, .08, .38, 0, .26, 0, m.moss);
  const leaf = solid(0x476039, .05, .89),
    lighter = solid(0x77834c, .04, .86);
  for (let i = 0; i < 9; i++) {
    const t = mesh(base, new T.IcosahedronGeometry(.145 + random() * .09, 1), i % 3 ? leaf : lighter, (random() - .5) * length * .86, .32 + random() * .09, (random() - .5) * .20);
    t.scale.set(1, .65, 1);
    t.userData.ambient = "shrub";
  }
  const stem = mesh(base, new T.SphereGeometry(.165, 10, 12), leaf, -length * .37, .68, 0);
  stem.scale.set(.73, 2.34, .74);
  stem.userData.ambient = "sapling";
}
function pennant(g, x, z, h, mat) {
  beam(g, V(x, .3, z), V(x, h, z), .026, m.gold);
  beam(g, V(x - .01, h - .09, z), V(x + .49, h - .09, z), .03, m.brass);
  const cloth = group(g);
  cloth.position.set(x+.04,h-.12,z);
  cloth.userData.ambient = 'pennant';
  polygon(cloth, [[0, 0], [.42, 0], [.42, -.71], [.21, -.55], [0, -.73]], .016, mat, 0, 0, 0, .008);
  crystal(cloth, .22, -.27, .035, .065);
}
function footing(g, r) {
  drum(g, r * 1.035, r, .23, .115, m.slate);
  drum(g, r, r * .98, .24, .33, m.ivory);
  ring(g, r * .985, .045, .43, m.brass);
}
function beacon(g, x, z, h = .75) {
  drum(g, .13, .10, h, h / 2, m.slate, 8, x, z);
  drum(g, .09, .075, .24, h + .09, m.window, 8, x, z);
  drum(g, .15, .11, .055, h - .045, m.brass, 8, x, z);
}
function portal(g, x, z, w, h, angular = false) {
  const pivot = group(g);
  pivot.position.set(x, .39, z);
  const silhouette = (width, height, depth, offset, material) => angular ? polygon(pivot, [[-width / 2, 0], [width / 2, 0], [width / 2, height * .78], [width * .34, height], [-width * .34, height], [-width / 2, height * .78]], depth, material, 0, 0, offset) : arch(pivot, width, height, depth, 0, 0, offset, material);
  silhouette(w + .55, h + .35, .37, 0, m.ivory);
  silhouette(w + .29, h + .19, .24, .23, m.brass);
  silhouette(w + .13, h + .1, .12, .38, m.dark);
  for (const side of [-1, 1]) {
    const leaf = group(pivot);
    leaf.name = side < 0 ? 'Door_Left' : 'Door_Right';
    leaf.position.set(side * w * .225, 0, .47);
    const width = w * .45;
    polygon(leaf, [[-width / 2, 0], [width / 2, 0], [width / 2, h * .78], [side < 0 ? width / 2 : -width / 2, h * .95], [-width / 2, h * .78]], .10, angular ? m.shutter : m.navy);
    for (let j = 1; j < 5; j++) box(leaf, width * .91, .032, .036, 0, h * j / 5, .079, m.gun);
    box(leaf, .045, h * .72, .045, -side * width * .42, h * .39, .09, m.window);
  }
  stair(g, w + .42, z + .58);
  for (const side of [-1, 1]) beacon(g, x + side * (w * .58 + .12), z + .60, h * .43);
}
function spire(g, x, z, h, w) {
  const p = group(g);
  p.position.set(x, .42, z);
  polygon(p, [[-w * .53, 0], [w * .55, 0], [w * .32, h * .58], [w * .12, h * .94], [-w * .06, h], [-w * .30, h * .6]], w * .66, m.ivory);
  polygon(p, [[-w * .15, .18], [w * .22, .18], [w * .10, h * .70], [0, h * .88], [-w * .14, h * .55]], .08, m.navy, 0, 0, w * .39);
  beam(p, V(.02, .38, w * .46), V(.01, h * .77, w * .46), w * .035, m.window);
}
function command(g) {
  footing(g, 3.32);
  drum(g, 2.85, 2.46, 1.73, 1.27, m.navy);
  drum(g, 2.9, 2.78, .23, 2.24, m.ivory);
  ribs(g, 2.64, .48, 16, (p, i) => {
    box(p, .58, 1.4, .16, 0, .72, 0, i % 2 ? m.glass : m.slate);
    box(p, .045, 1.2, .12, .29, .7, .14, m.brass);
  });
  ring(g, 2.62, .1, 2.39, m.gold);
  drum(g, 2.35, 1.0, .51, 2.55, m.slate);
  for (const a of [-1.29, 1.29, 2.52, -2.52]) spire(g, 2.42 * Math.sin(a), 2.42 * Math.cos(a), 3.95, .76);
  spire(g, 0, .12, 5.82, 1.12);
  spire(g, -.66, -.20, 4.53, .60);
  spire(g, .7, -.35, 4.05, .63);
  const halo = mesh(g, new T.TorusGeometry(1.22, .075, 12, 80), m.gold, 0, 4.00, -1.55);
  halo.rotation.y = 0;
  ribs(g, 2.72, .43, 9, (p, i) => {
    if (i === 0) return;
    polygon(p, [[-.48, 0], [.37, 0], [.38, .62], [.19, 1.78], [.03, 2.34], [-.20, 1.90], [-.38, .75]], .73, m.ivory, 0, 0, .08);
    beam(p, V(-.18, .63, .5), V(-.07, 1.7, .5), .047, m.window);
  });
  const crest = mesh(g, new T.TorusGeometry(.44, .073, 10, 50), m.gold, 0, 3.13, .80);
  crystal(g, 0, 3.13, .85, .21).userData.ambient = "commandCrystal";
  portal(g, 0, 2.68, 1.13, 1.68);
  for (const side of [-1, 1]) {
    planter(g, side * 1.67, 2.6, 1.06);
    pennant(g, side * 1.50, 3.15, 1.61, m.sapphire);
  }
}
function hangar(g) {
  const section = [[-3.4, 0], [3.4, 0], [3.4, 1.75], [2.55, 2.9], [-2.55, 2.9], [-3.4, 1.75]];
  polygon(g, section, 3.9, m.gun, 0, .16, 0, .12);
  for (const z of [-1.92, -1.2, .0, 1.28, 1.94]) {
    for (const side of [-1, 1]) {
      beam(g, V(side * 3.45, .27, z), V(side * 3.45, 1.89, z), .16, m.ivory, .20, 6);
      beam(g, V(side * 3.45, 1.89, z), V(side * 2.6, 3.08, z), .22, m.ivory, .16, 6);
    }
    box(g, 5.16, .22, .28, 0, 3.14, z, m.slate);
    box(g, 2.25, .035, .16, 0, 3.27, z, m.brass);
  }
  for (const x of [-2.45, 2.45]) {
    drum(g, .48, .4, 2.5, 2.23, m.slate, 32, x, -1.85);
    for (const y of [1.5, 2.9, 3.48]) ring(g, .43, .065, y, m.gold, x, -1.85);
    drum(g, .34, .33, .16, 3.6, m.dark, 24, x, -1.85);
  }
  for (let i = 0; i < 9; i++) {
    box(g, .21, .11, .73, -1.4 + i * .35, 3.15, -.6, m.dark);
    box(g, .18, .036, .43, -1.4 + i * .35, 3.225, -.63, m.gun);
  }
  for (const side of [-1, 1]) {
    box(g, .49, .21, .11, side * 2.88, 1.69, 2.10, m.window);
    for (let i = 0; i < 4; i++) box(g, .12, .28, .08, side * (2.56 + .17 * i), .5, 2.1, i % 2 ? m.gold : m.dark);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) box(g, .18, .25, .19, side * (1.43 + i * .31), 3.17, 1.19, m.brass);
    for (let j = 0; j < 4; j++) {
      const a = group(g);
      a.position.set(side * 3.12, .18, -1.41 + j * .89);
      box(a, .67, .64, .55, 0, .28, 0, m.gun);
      box(a, .68, .09, .56, 0, .53, 0, m.brass);
    }
  }
  portal(g, 0, 2.01, 4.77, 2.16, true);
}
function arena(g) {
  footing(g, 3.54);
  drum(g, 3.14, 3.42, 1.63, 1.22, m.slate);
  // Open central bowl with ascending stone galleries.
  drum(g, 3.22, 3.22, .12, 2.09, m.navy);
  drum(g, 1.66, 1.66, .13, 2.2, m.ivory);
  ring(g, 1.28, .038, 2.28, m.brass);
  for (let j = 0; j < 5; j++) {
    const r = 1.79 + j * .29;
    ring(g, r, .14, 2.22 + j * .115, j % 2 ? m.ivory : m.slate);
  }
  ring(g, 3.41, .1, 2.81, m.gold);
  for (let row = 0; row < 3; row++) ribs(g, 2.12 + row * .38, 2.34 + row * .14, 38 + row * 5, (p, i) => {
    box(p, .25, .10, .22, 0, .02, 0, (i + row) % 6 ? m.navy : m.plum);
    box(p, .21, .17, .06, 0, .1, -.10, m.slate);
  }, row * .04);
  ribs(g, 3.24, .32, 20, (p, i) => {
    polygon(p, [[-.24, 0], [.23, 0], [.17, 2.23], [0, 2.68], [-.15, 2.17]], .35, i % 2 ? m.light : m.ivory);
    if (i % 2 === 0) {
      polygon(p, [[-.22, 1.92], [.22, 1.92], [.22, .58], [0, .36], [-.22, .58]], .06, m.plum, .45, 0, .03);
      box(p, .05, .72, .07, .44, 1.47, .09, m.gold);
    }
  });
  portal(g, 0, 3.12, 1.32, 1.65);
  for (const side of [-1, 1]) {
    planter(g, side * 1.69, 2.92, .86);
    pennant(g, side * 1.83, 2.94, 1.82, m.plum);
  }
}
function vaultedShell(g, r, depth, y, mat, x = 0, z = 0) {
  const seg = 24;
  for (let i = 0; i < seg; i++) {
    const a = i * Math.PI / seg,
      b = (i + 1) * Math.PI / seg,
      rad = r;
    polygon(g, [[rad * Math.cos(a), rad * Math.sin(a)], [rad * Math.cos(b), rad * Math.sin(b)], [(rad - .15) * Math.cos(b), (rad - .15) * Math.sin(b)], [(rad - .15) * Math.cos(a), (rad - .15) * Math.sin(a)]], depth, mat, x, y, z, .018);
  }
}
function market(g) {
  box(g, 5.58, .4, 3.36, 0, .25, .1, m.ivory);
  for (const [x, w, h, z] of [[0, 2.46, 2.43, -.48], [-1.84, 1.49, 1.63, .28], [1.84, 1.49, 1.63, .28]]) {
    arch(g, w, h + .8, 2.65, x, .44, z, m.navy);
    arch(g, w - .13, h + .66, .15, x, .44, z + 1.4, m.brass);
    arch(g, w - .38, h + .48, .14, x, .44, z + 1.52, x === 0 ? m.glass : m.books);
    vaultedShell(g, w * .51, 2.89, h + .03, m.ivory, x, z);
    for (let i = -2; i <= 2; i++) box(g, .034, h * .75, .09, x + i * w * .14, .62 + h * .39, z + 1.64, m.gold);
    for (const j of [0, 1, 2]) {
      box(g, w * .72, .054, .18, x, .73 + j * .39, z + 1.64, m.gold);
      for (let k = 0; k < 4; k++) box(g, .13, .16, .09, x + (k - 1.5) * w * .16, .86 + j * .39, z + 1.67, k % 2 ? m.amber : m.sapphire);
    }
  }
  const badge = group(g);
  badge.position.set(0, 3.04, 1.07);
  badge.rotation.z = -.15;
  box(badge, .94, 1.03, .10, 0, 0, 0, m.brass);
  box(badge, .83, .91, .04, 0, 0, .075, m.sapphire);
  crystal(badge, 0, .02, .16, .26);
  for (const side of [-1, 1]) {
    const b = group(g);
    b.position.set(side * .65, 2.96, 1.10);
    b.rotation.z = side * .24;
    box(b, .54, .77, .097, 0, 0, 0, m.gold);
    box(b, .46, .66, .06, 0, 0, .065, m.sapphire);
    crystal(b, 0, .03, .14, .10);
    planter(g, side * 2.12, 2.16, .90);
  }
  portal(g, 0, 1.48, 1.17, 1.62);
  for (let i = -3; i <= 3; i++) {
    const o = box(g, .34, .12, .84, i * .35, 2.4, 2.27, i % 2 ? m.sapphire : m.glass);
    o.rotation.x = .20;
  }
}
function archive(g) {
  for (const [x, r, h, z] of [[0, 1.40, 2.45, -.30], [-1.94, .85, 1.56, .13], [1.94, .85, 1.56, .13]]) {
    arch(g, r * 2, h + r, 2.72, x, .32, z, m.slate);
    arch(g, r * 2 - .04, h + r - .04, .18, x, .32, z + 1.41, m.gold);
    arch(g, r * 2 - .27, h + r - .22, .16, x, .32, z + 1.54, x === 0 ? m.glass : m.books);
    vaultedShell(g, r + .1, 2.85, h + .30, m.navy, x, z);
    for (let i = 0; i < 4; i++) vaultedShell(g, r + .16, .10, h + .30, m.ivory, x, z - 1.25 + i * .87);
    for (let i = -1; i <= 1; i++) box(g, .055, h + .48, .07, x + i * r * .55, (h + .48) / 2 + .35, z + 1.67, m.gold);
    if (x !== 0) for (let i = 0; i < 5; i++) {
      box(g, r * 1.58, .067, .16, x, .65 + i * .30, z + 1.66, m.brass);
      for (let j = 0; j < 7; j++) box(g, .095, .19 + .045 * Math.sin(j * 7 + i), .1, x + (j - 3) * .17, .78 + i * .30, z + 1.68, j % 3 ? m.amber : m.navy);
    }
  }
  portal(g, 0, 1.60, 1.06, 1.46);
  for (const side of [-1, 1]) planter(g, side * 2.03, 2.05, .89);
  for (const tilt of [-.65, .65]) {
    const o = mesh(g, new T.TorusGeometry(.64, .035, 8, 54), m.window, 0, 2.91, 1.68);
    o.scale.y = .38;
    o.rotation.z = tilt;
  }
  crystal(g, 0, 2.91, 1.68, .19);
}
function museum(g) {
  footing(g, 3.23);
  drum(g, 3.01, 2.9, 1.85, 1.35, m.stone);
  drum(g, 2.98, 2.84, .30, 2.43, m.navy);
  for (let i = 0; i < 5; i++) {
    const r = 2.9 - i * .35;
    drum(g, r, r - .32, .23, 2.64 + i * .18, i % 2 ? m.slate : m.gun);
    ring(g, r, .042, 2.66 + i * .18, m.gold);
  }
  ribs(g, 0, 0, 20, (p, i) => {
    beam(p, V(0, 2.66, 2.88), V(0, 3.37, 1.14), .041, m.brass);
    if (i % 2 === 0) for (let j = 0; j < 6; j++) {
      const x = (random() - .5) * .24,
        z = 2.12 + j * .14;
      const leaf = mesh(p, new T.IcosahedronGeometry(.105 + random() * .05, 0), m.moss, x, 2.96 - j * .049, z);
      leaf.scale.y = .45;
      leaf.userData.ambient = "ivy";
    }
  });
  drum(g, 1.12, .85, .2, 3.47, m.ivory);
  crystal(g, 0, 3.72, 0, .30);
  ribs(g, 2.94, .43, 12, (p, i) => {
    if (i === 0) return;
    arch(p, .72, 1.58, .12, 0, .04, .02, m.slate);
    arch(p, .53, 1.42, .12, 0, .07, .11, m.navy);
    const sentinel = guardian(p);
    sentinel.position.set(0, .08, .20);
    sentinel.scale.setScalar(1.28);
    box(p, .10, 1.58, .22, .42, .8, .06, m.light);
  });
  ribs(g, 2.94, 2.47, 24, (p, i) => {
    if (i % 3 === 0) {
      const t = mesh(p, new T.TorusGeometry(.12, .022, 6, 28, 1.75 * Math.PI), m.gold);
      t.rotation.z = i * .3;
    } else box(p, .08, .05, .06, 0, 0, 0, m.gold);
  });
  portal(g, 0, 2.89, 1.43, 1.75);
  for (const side of [-1, 1]) {
    const leaf = g.getObjectByName(side < 0 ? 'Door_Left' : 'Door_Right');
    arch(leaf, .47, 1.29, .04, 0, .13, .09, m.glass);
    crystal(leaf, 0, .82, .14, .15);
    planter(g, side * 1.75, 2.58, 1.08);
  }
  ribs(g, 2.92, 2.41, 28, (p, i) => {
    const phase = i % 7 / 6;
    const moon = mesh(p, new T.SphereGeometry(.078, 12, 8), m.amber, 0, .08, .067);
    moon.scale.set(Math.max(.17, Math.sin(phase * Math.PI)), 1, .22);
  });
}
function consolidate(root) {
  root.updateMatrixWorld(true);
  const batches = new Map(),
    remove = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    for (let p = o; p && p !== root; p = p.parent) if (p.name.startsWith('Door_') || p.userData.ambient) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!batches.has(o.material)) batches.set(o.material, []);
    batches.get(o.material).push(g);
    remove.push(o);
  });
  for (const o of remove) o.removeFromParent();
  for (const [mat, geos] of batches) {
    const merged = mergeGeometries(geos, false);
    if (merged) {
      mesh(root, merged, mat);
      geos.forEach(g => g.dispose());
    }
  }
}
const sites = {
  command,
  hangar,
  arena,
  shop: market,
  challenges: archive,
  museum
};
export function makeExterior(id) {
  const g = group();
  sites[id](g);
  consolidate(g);
  return g;
}
export function makeOrrery(animate = false) {
  const g = group();
  footing(g, 1.05);
  drum(g, .69, .28, .49, .61, m.gold);
  const gem = crystal(g, 0, 1.49, 0, .48);
  if (animate) gem.userData.ambient = "fountainCrystal";
  for (const [a, b] of [[.32, .52], [-.47, -.33]]) {
    const r = mesh(g, new T.TorusGeometry(a > 0 ? .89 : 1.03, .047, 10, 72), m.gold, 0, 1.49, 0);
    r.rotation.set(a, b, b);
  }
  consolidate(g);
  return g;
}
function guardian(g) {
  const statue = group(g),
    cloak = m.stone;
  drum(statue, .23, .21, .12, .08, m.brass, 12);
  const robe = mesh(statue, new T.CylinderGeometry(.13, .23, .64, 9), cloak, 0, .45, 0);
  mesh(statue, new T.SphereGeometry(.13, 12, 9), m.ivory, 0, 1.01, 0);
  polygon(statue, [[-.18, .70], [-.13, .91], [0, 1.0], [.14, .90], [.19, .71], [.11, .58], [-.10, .58]], .16, cloak);
  for (const side of [-1, 1]) {
    beam(statue, V(side * .17, .77, .01), V(side * .16, .56, .11), .065, cloak, .052);
    beam(statue, V(side * .16, .56, .11), V(side * .07, .63, .18), .052, cloak, .045);
  }
  beam(statue, V(0, .20, .18), V(0, .76, .18), .024, m.gold);
  return statue;
}
function ship(g, x, z, size, role) {
  const vehicle = group(g);
  vehicle.position.set(x, .55, z);
  vehicle.scale.setScalar(size);
  const hull = role === 'mother' ? m.ivory : role === 'port' ? m.gun : m.sapphire;
  if (role === 'port') {
    vehicle.scale.multiplyScalar(1.22);
    for (const s of [-1, 1]) {
      const tread = polygon(vehicle, [[-1.2, .18], [-.95, 0], [.92, 0], [1.24, .21], [1.08, .62], [-.93, .67]], .38, m.gun, s * .78, .07, 0);
      tread.rotation.y = Math.PI / 2;
      for (let i = 0; i < 6; i++) {
        const wheel = drum(vehicle, .18, .18, .12, .38, m.slate, 16, s * 1.02, -.90 + i * .35);
        wheel.rotation.z = Math.PI / 2;
      }
    }
    box(vehicle, 1.55, .47, 1.75, 0, .5, 0, m.slate);
    drum(vehicle, .55, .41, .37, .91, m.ivory, 8);
    const optic = mesh(vehicle, new T.SphereGeometry(.27, 18, 12), m.glass, 0, 1.13, .15);
    optic.scale.y = .75;
    for (const s of [-1, 1]) beam(vehicle, V(s * .37, .94, .17), V(s * .36, 1.02, .91), .085, m.brass, .065);
    return vehicle;
  }
  if (role === 'starboard') {
    for (const side of [-1, 1]) {
      const pod = mesh(vehicle, new T.SphereGeometry(.64, 22, 14), m.sapphire, side * .98, .56, 0);
      pod.scale.set(.59, .54, 1.66);
      beam(vehicle, V(0, .48, .29), V(side * 1.02, .61, -.21), .13, m.gold);
      const hoop = mesh(vehicle, new T.TorusGeometry(.57, .10, 10, 36), m.slate, side * .99, .58, -.48);
      hoop.rotation.y = .12 * side;
      const lamp = mesh(vehicle, new T.SphereGeometry(.16, 16, 10), m.window, side * .98, .59, .83);
      lamp.scale.y = .48;
    }
    const core = mesh(vehicle, new T.SphereGeometry(.60, 24, 16), m.glass, 0, .64, .17);
    core.scale.set(.74, .57, 1.4);
    crystal(vehicle, 0, 1.0, -.15, .2);
    return vehicle;
  }
  const outline = [[-.48, -1.55], [-.79, -.58], [-.6, .39], [-.29, 1.28], [0, 1.71], [.29, 1.28], [.60, .39], [.79, -.58], [.48, -1.55]];
  const body = polygon(vehicle, outline, .42, hull, 0, .35, 0, .115);
  body.rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    const wing = polygon(vehicle, [[0, -1.22], [side * 1.37, -1.43], [side * 1.54, -.95], [side * .55, .69]], .17, m.slate, side * .3, .32, .05);
    wing.rotation.x = Math.PI / 2;
    const nacelle = beam(vehicle, V(side * .96, .36, -1.52), V(side * .91, .41, .06), .25, m.gun, .18, 16);
    beam(vehicle, V(side * .96, .36, -1.56), V(side * .96, .36, -1.63), .17, m.window);
    beam(vehicle, V(side * .64, .23, .06), V(side * .42, .31, 1.22), .045, m.gold);
  }
  const cockpit = mesh(vehicle, new T.SphereGeometry(.48, 24, 16), m.glass, 0, .64, .30);
  cockpit.scale.set(.70, .62, 1.53);
  beam(vehicle, V(0, .57, .82), V(0, .51, 1.48), .035, m.window);
  return vehicle;
}
export function makeInterior(id, level) {
  const root = group(),
    width = id === 'hangar' ? 8.6 : 7.2;
  box(root, width * 2, .38, 11.6, 0, -.19, -.5, m.slate);
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 6; j++) box(root, width * .213, .06, 1.83, i * width * .217, .03, -5.1 + j * 1.88, (i + j) % 3 ? m.gun : m.slate);
  box(root, width * 2, 5.6, .4, 0, 2.8, -6.24, m.navy);
  for (const s of [-1, 1]) {
    box(root, .32, 3, 10.6, s * width, 1.5, -.7, m.slate);
    for (let j = 0; j < 4; j++) {
      const z = -5.2 + j * 2.85;
      beam(root, V(s * width, .1, z), V(s * (width - .3), 3.95, z), .20, m.ivory, .26, 8);
      beam(root, V(s * (width - .3), 3.95, z), V(s * (width - 1.55), 5.17, z), .26, m.brass, .16, 8);
    }
  }
  if (id === 'hangar') {
    const span = 9.1;
    box(root, span * 2, 8.5, .44, 0, 4.2, -6.57, m.slate);
    for (let j = 0; j < 15; j++) {
      const z = 3.5 + j * 2.12;
      for (let i = -4; i <= 4; i++) box(root, 1.99, .18, 2.1, i * 2.02, -.06, z, (i + j) % 4 ? m.slate : m.gun);
    }
    box(root, span * 2, .36, 43, 0, 8.4, 14.25, m.gun);
    for (const side of [-1, 1]) {
      box(root, .4, 8.5, 44, side * span, 4.15, 14.6, m.gun);
    }
    for (let j = 0; j < 9; j++) {
      const z = -4.5 + j * 4.6;
      for (const side of [-1, 1]) {
        beam(root, V(side * span, .2, z), V(side * (span - .35), 5.75, z), .23, m.slate, .29, 6);
        beam(root, V(side * (span - .35), 5.75, z), V(side * 5.2, 8.04, z), .28, m.ivory, .16, 6);
        box(root, .07, .024, 3.22, side * 3.02, .062, z + 1, m.amber);
        box(root, .18, .055, 3.75, side * 6.2, 8.17, z, m.window);
        if (j % 2 === 0) {
          box(root, 1.08, .74, 1.07, side * 7.71, .45, z, m.gun);
          box(root, 1.09, .08, 1.09, side * 7.71, .66, z, m.brass);
        }
      }
      box(root, span * 2, .25, .22, 0, 8.02, z, m.slate);
      box(root, 4.5, .055, .16, 0, 7.87, z, m.window);
    }
    for (const side of [-1, 1]) {
      beam(root, V(side * 7.35, 6.5, -5.8), V(side * 7.35, 6.5, 31), .15, m.brass);
      for (let j = 0; j < 9; j++) {
        const z = -4.3 + j * 4.0;
        box(root, .08, .025, .58, side * 2.68, .068, z, m.window);
      }
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 5.4;
      arch(root, 4.88, 4.4, .43, x, .12, -5.8, m.gun);
      arch(root, 4.5, 4.15, .45, x, .12, -5.53, m.brass);
      arch(root, 4.21, 3.96, .45, x, .12, -5.29, m.dark);
      for (const side of [-1, 1]) box(root, .08, 2.33, .06, x + side * 1.93, 1.58, -5.0, m.window);
      for (let k = 0; k < 6; k++) box(root, 3.78, .06, .09, x, .53 + k * .47, -4.98, m.gun);
      for (const side of [-1, 1]) {
        box(root, .46, .95, .44, x + side * 1.73, .58, .94, m.navy);
        const screen = box(root, .40, .26, .07, x + side * 1.73, 1.13, 1.03, m.window);
        screen.rotation.x = -.34;
      }
      drum(root, 2.23, 2.12, .24, .22, m.navy, 48, x, -1.3);
      ring(root, 2.02, .046, .36, m.window, x, -1.3);
      if (i < 1 || level >= 3) ship(root, x, -1.28, i === 0 ? 1.55 : 1.06, i === 0 ? 'mother' : i < 0 ? 'port' : 'starboard');
      box(root, 2.35, .11, .45, x, .34, 1.51, m.brass);
    }
  } else {
    for (let i = -3; i <= 3; i++) {
      arch(root, 1.74, 3.83, .28, i * 1.9, .13, -5.85, m.ivory);
      arch(root, 1.46, 3.62, .25, i * 1.9, .13, -5.61, m.glass);
      box(root, .06, 2.76, .07, i * 1.9, 1.72, -5.44, m.brass);
    }
    if (id === 'arena') {
      for (let i = 0; i < 3; i++) ring(root, 2.85 + i * .49, .17, .21 + i * .13, i % 2 ? m.brass : m.ivory);
      crystal(root, 0, .83, -.7, .49);
    }
    if (id === 'command') {
      const o = makeOrrery();
      o.scale.setScalar(1.7);
      o.position.z = -1;
      root.add(o);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x = s * (2.5 + i * .86);
        box(root, .76, .85, .83, x, .5, -1.58, m.ivory);
        const screen = box(root, .70, .43, .08, x, 1.09, -1.77, m.window);
        screen.rotation.x = -.37;
      }
    }
    if (id === 'shop' || id === 'challenges') {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x = s * (2.6 + i * 1.40);
        box(root, 1.26, 2.75, .63, x, 1.41, -3.85, m.brass);
        box(root, 1.12, 2.59, .17, x, 1.4, -3.42, m.dark);
        for (let k = 0; k < 4; k++) {
          box(root, 1.1, .06, .31, x, .40 + k * .56, -3.31, m.ivory);
          for (let j = 0; j < 4; j++) box(root, .18, .28 + .12 * random(), .16, x + (j - 1.5) * .23, .59 + k * .56, -3.28, [m.sapphire, m.plum, m.gold, m.glass][(k + j) % 4]);
        }
      }
      const o = makeOrrery();
      o.scale.setScalar(1.3);
      root.add(o);
    }
    if (id === 'museum') {
      for (let i = -2; i <= 2; i++) {
        const x = i * 2.44,
          z = Math.abs(i) * .55 - 1.64;
        drum(root, .69, .54, .86, .53, m.ivory, 32, x, z);
        ring(root, .54, .045, 1.0, m.gold, x, z);
        crystal(root, x, 1.68, z, .49 + .16 * (2 - Math.abs(i)));
      }
    }
  }
  consolidate(root);
  return {
    group: root,
    dispose() {
      root.traverse(o => o.geometry?.dispose());
    }
  };
}

export const foundationStone = m.ivory;

// Keep the village's authored surface atlas; vary its finish by architectural use.
const finishes = new Map();
function finish(key,base,tint,roughness,metalness){
 if(!finishes.has(key)){
  const mat=base.clone();mat.color.set(tint);mat.roughness=roughness;mat.metalness=metalness;mat.side=T.DoubleSide;finishes.set(key,mat);
 }
 return finishes.get(key);
}
export function surfaceForBuilding(name){
 const n=name.toLowerCase().replaceAll('_',' ');
 if(/gradino del vano/.test(n))return finish('gradini-ipogeo',m.quarry,0x86765e,.91,.06);
 if(/pavimento interno incassato/.test(n))return finish('pavimento-ipogeo',m.quarry,0x534635,.94,.03);
 if(/telaio interno bronzo/.test(n))return finish('bronzo-portale',m.brass,0xb98249,.63,.34);
 if(/ingresso arretrato/.test(n))return finish('vano-ombra',m.dark,0x292821,.96,.02);
 if(/l3 vetri serra colorati|l4 vetri lanterna/.test(n)){
  const violet=n.startsWith('l3');
  const glass=finish(violet?'serra-viola':'sala-ambra',m.dark,violet?0x6e3988:0xdea14e,.30,.16);
  glass.emissive.setHex(violet?0x602582:0xb77e24);
  glass.emissiveIntensity=violet?.25:.30;
  glass.transparent=true;glass.opacity=violet?.66:.54;glass.depthWrite=false;
  return glass;
 }
 if(/l3 telaio.*serra|l4 arredo/.test(n))return finish('infissi-mercato',m.gun,0xbb9253,.55,.24);
 if(/copertura blu/.test(n))return finish('galleria-blu',m.slate,0x4178a0,.55,.25);
 if(/volta blu/.test(n))return finish('galleria-pietra',m.ivory,0xcdba96,.87,.08);
 if(/sala dorata|cupola dorata/.test(n))return finish('sala-oro',m.brass,0xf1c464,.56,.30);
 if(/cinta contenimento/.test(n))return finish('mura-arena',m.quarry,0x898d90,.96,.02);
 if(/gradinate/.test(n))return finish('arena-pietra',m.quarry,0xaaa69c,.96,.02);
 if(/porta cripta interna/.test(n))return finish('porta-ipogeo',m.gun,0x504b42,.9,.08);
 if(/cornice fascia|cornice aggetto|piedritto/.test(n))return finish('architrave-ipogeo',m.ivory,0x988674,.93,.04);
 if(/corso roccioso/.test(n))return finish('strati-ipogeo',m.stone,0x776e62,.97,.02);
 if(/scudo smalto/.test(n))return finish('arena-shield',m.navy,0x285486,.5,.22);
 if(/orologio quadrante/.test(n))return finish('arena-dial',m.dark,0xe2c485,.74,.12);
 if(/orologio lancette/.test(n))return finish('arena-hands',m.dark,0x263430,.68,.15);
 if(/scudo fascia/.test(n))return finish('arena-shield-edge',m.brass,0xcfad65,.6,.23);
 if(/^madre/.test(n))return finish('crypt-relief',m.dark,0xa38252,.73,.24);
 if(/^(centrale|ala[12]) /.test(n)){
  if(/muratura|officina$/.test(n)&&!/tetto/.test(n))return finish('hangar-limestone',m.light,0xcabca7,.86,.04);
  if(/soglia$/.test(n))return finish('hangar-floor',m.slate,0x687379,.82,.18);
  if(/fondo|arretrata/.test(n))return finish('hangar-back',m.shutter,0x514b45,.88,.08);
  if(/carroponte|argano/.test(n))return finish('hangar-gantry',m.gun,0xb67b38,.76,.19);
  if(/guida/.test(n))return finish('guide',m.gun,0xa2a9a7,.42,.32);
  if(/trave|telaio/.test(n))return finish('hangar-steel',m.gun,0x99a7a8,.57,.32);
 }
 if(/gradinata ingresso|spalla scala|muro scala/.test(n))return finish('arena-entry-stone',m.ivory,0x81715b,.90,.04);
 if(/gradinate/.test(n))return finish('arena-benches',m.stone,0x93816b,.91,.05);
 if(/portico|galleria ovest/.test(n))return finish('market-arches',m.ivory,0xa38b67,.83,.08);
 if(/portale ovest|portale est/.test(n))return finish('arena-portals',m.dark,0xa1845d,.82,.10);
 if(/architrave fregio/.test(n))return finish('crypt-band',m.stone,0x756957,.94,.04);
 if(/roccia|sommit/.test(n))return finish('crypt-rock',m.stone,0x746e63,.98,.02);
 if(/merce bottiglie/.test(n))return finish('bottles',m.glass,0x4e9781,.26,.22);
 if(/merce orci|merce scaffale/.test(n))return finish('pottery',m.stone,0xaf7856,.78,.04);
 if(/tegola|frontone tribuna/.test(n))return finish('arena-teal',m.slate,0x3c8284,.57,.23);
 if(/stemma|cornice padiglione/.test(n))return finish('emblem',m.brass,0xdfa756,.46,.54);
 if(/gronda/.test(n))return finish('eaves',m.brass,0xd8a06b,.48,.48);
 if(/tetto/.test(n))return finish('roof',m.slate,0x77848e,.62,.35);
 if(/luce ambra|ottica/.test(n))return m.amber;
 if(/vela|tenda/.test(n))return finish('canopy',m.light,0x116867,.88,.04);
 if(/vetr|finestre|gemma/.test(n))return finish('windows',m.glass,0x63b8b9,.27,.40);
 if(/carroponte|argano/.test(n))return finish('hoist',m.brass,0xf9bb45,.46,.46);
 if(/trave|guida|telaio/.test(n))return finish('frames',m.gun,0x697579,.48,.52);
 if(/fondo|arretrat/.test(n))return finish('interior',m.shutter,0x766952,.78,.12);
 if(/madre|stipite|cornicione/.test(n))return finish('frieze',m.brass,0xddb272,.53,.46);
 if(/banco|mensola/.test(n))return finish('store',m.stone,0x9b6d3d,.82,.08);
 if(/terreno/.test(n))return finish('arena-ground',m.stone,0xac7a46,.99,0);
 if(/roccia|strato/.test(n))return finish('rock',m.stone,0x8b897b,.98,0);
 if(/gradina|muro scala|spalla scala/.test(n))return finish('seats',m.light,0xb6ab8d,.91,.02);
 if(/soglia/.test(n))return finish('floor',m.slate,0xbcad90,.77,.16);
 return finish('masonry',m.ivory,0xd5cbb5,.88,.06);
}
