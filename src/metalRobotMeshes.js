import {Vector3} from 'three';
import {worldPointToBoard} from './maglioProjectile3D.js';
import {RIVET, SHELL, IMPACTOR} from './metalRobotSpec.js';

// Profiles of the turned pieces: axial distance from the nose, radius,
// material of the preceding surface. The end caps are modelled on both sides.
const trim = ['iron', 'brass', 'silver', 'gold'];
function rivet(tier) {
  const bands = [[0, 0], [0, .09, 'iron'], [.054, .126, 'silver'],
    [.35, .126, 'silver'], [.39, .14, trim[tier]]];
  for (let i = 0; i <= tier; i++) {
    const d = .4 + i * .13;
    bands.push([d, .14, 'iron'], [d + .03, .164, trim[tier]],
      [d + .065, .164, 'silver'], [d + .077, .14, 'iron']);
  }
  const radius = .3 + tier * .012;
  return bands.concat([[1.14, .14, 'silver'], [1.19, .18, 'iron'],
    [1.23, radius, trim[tier]], [1.3, radius, 'silver'], [1.32, radius, 'flux'],
    [1.36, radius, 'iron'], [1.44, .25, trim[tier]], [1.49, .18, 'silver'],
    [1.5, .127, 'iron'], [1.51, .095, 'flux'], [1.53, .078, 'silver'], [1.54, 0, 'iron']]);
}
function shell(tier) {
  return [[0, 0], [.03, .075, 'ember'], [.13, .21, trim[tier]],
    [.17, .25, 'iron'], [.44, .4, 'petal'], [.48, .41, trim[tier]],
    [.5, .41, 'iron'], [.54, .42, 'ember'], [.57, .43, 'iron'],
    [.67, .44, trim[tier]], [.81, .38, 'petal'], [.92, .26, 'petal'],
    [.95, .245, 'iron'], [.98, .22, trim[tier]], [1, .14, 'iron'], [1.014, 0, 'ember']];
}
function impactor(tier, boost) {
  const bands = [[0, 0], [0, .175, 'iron'], [.07, .257, 'silver'],
    [.24, .29, 'iron'], [.38, .33, 'iron'], [.42, .34, trim[tier]],
    [.49, .34, 'brass'], [.51, .315, 'iron']];
  for (let i = 0; i < boost; i++) {
    const d = .6 + i * .22;
    bands.push([d, .332, 'armour'], [d + .042, .373, 'gold'],
      [d + .096, .373, 'ember'], [d + .131, .332, 'iron']);
  }
  return bands.concat([[1.28, .32, 'armour'], [1.33, .34, trim[tier]],
    [1.43, .34, 'red'], [1.48, .35, trim[tier]], [1.59, .26, 'silver'],
    [1.58, .21, 'iron'], [1.61, .172, 'gold'], [1.64, .135, 'red'],
    [1.68, 0, boost ? 'ember' : 'iron']]);
}
const colours = {
  iron: [121, 144, 163], silver: [218, 237, 252], gold: [255, 183, 63],
  brass: [217, 130, 61], ivory: [255, 243, 215], red: [213, 42, 44]
};
const key = new Vector3(-.46, .9, .29).normalize();
const rim = new Vector3(.7, .42, -.51).normalize();
function surface(material, facet, tier, normal, view) {
  if (material === 'petal') material = facet % 3 === 0 ? trim[tier] : 'silver';
  if (material === 'armour') material = facet % 5 === 0 ? 'red' : tier > 1 ? 'ivory' : 'iron';
  if (material === 'ember') return '#ffdc83';
  if (material === 'flux') return '#a3ffff';
  const reflection = view.clone().negate().reflect(normal);
  const spec = Math.max(0, reflection.dot(key)) ** 9 + Math.max(0, reflection.dot(rim)) ** 14;
  const strip = Math.exp(-Math.abs(reflection.x + .23) * 11);
  const horizon = Math.exp(-Math.abs(reflection.y - .17) * 14);
  const edge = (1 - Math.max(0, view.dot(normal))) ** 3;
  const sky = Math.max(0, reflection.y);
  const shade = .14 + .29 * Math.max(0, normal.dot(key)) + .12 * Math.max(0, normal.dot(rim));
  const rgb = colours[material].map((c, i) => Math.min(255, Math.round(
    c * (shade + horizon * .8 + sky * .4) + 210 * spec + edge * 78 +
    (220 - i * 25) * strip + (i * 17) * sky)));
  return 'rgb(' + rgb.join(',') + ')';
}

export function drawMetalBody(ctx, e, frame, roll, size) {
  const {kind, tier, boost} = e.profile;
  const {direction: axis, nose} = frame;
  const side = new Vector3(-axis.z, 0, axis.x).normalize();
  const up = new Vector3().crossVectors(side, axis);
  const n = kind === SHELL ? 12 + tier * 3 : 20;
  const view = e.camera.position.clone().sub(nose).normalize();
  // Cull hidden facets and sort the visible ones back-to-front. This uses
  // the board camera even on devices without a WebGL context.
  const normals = Array.from({length: n}, (_, i) => {
    const a = roll + 2 * Math.PI * i / n;
    return side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
  });
  const vertices = [];
  const faces = [];
  if (!e.bands) e.bands = kind === RIVET ? rivet(tier) : kind === SHELL ? shell(tier) : impactor(tier, boost);
  for (const [index, [back, radius, material]] of e.bands.entries()) {
    const row = normals.map((normal, i) => {
      let r = radius;
      if (kind === RIVET && tier >= 2 && back > 1.18 && back < 1.38 && i % 4 < 2) r *= 1.13;
      if (kind === SHELL && i % 3 === 1 && back > .16 && back < .95) r *= 1.17;
      if (kind === IMPACTOR && i % 5 === 2 && back > 1.22 && back < 1.59) r *= 1 + tier * .145;
      const pos = nose.clone().addScaledVector(axis, -back * size).addScaledVector(normal, r * size);
      return {pos, ...worldPointToBoard(pos, e.camera)};
    });
    vertices.push(row);
    if (!index) continue;
    const last = vertices[index - 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = last[i], b = last[j], c = row[j], d = row[i];
      const normal = new Vector3().subVectors(c.pos, a.pos).cross(new Vector3().subVectors(d.pos, b.pos)).normalize();
      if (normal.dot(view) < -.05) continue;
      let colour = surface(material, i, tier, normal, view);
      const large = Math.abs(back - e.bands[index - 1][0]) > .068;
      if (large) {
        // Interpolate the environment reflection on wide bands. Narrow
        // machined edges retain a sharp glint and a dark underside.
        const gradient = ctx.createLinearGradient((a.x + d.x) / 2, (a.y + d.y) / 2,
          (b.x + c.x) / 2, (b.y + c.y) / 2);
        const delta = normals[j].clone().sub(normals[i]).multiplyScalar(kind === SHELL ? .22 : .46);
        gradient.addColorStop(0, surface(material, i, tier, normal.clone().sub(delta).normalize(), view));
        gradient.addColorStop(.5, colour);
        gradient.addColorStop(1, surface(material, i, tier, normal.clone().add(delta).normalize(), view));
        colour = gradient;
      }
      const panel = large && (material === 'petal' && i % 3 === 0 || material === 'armour' && i % 5 === 0);
      faces.push({a, b, c, d, colour, panel, z: view.dot(a.pos) + view.dot(c.pos)});
    }
  }
  faces.sort((a, b) => a.z - b.z);
  ctx.lineJoin = 'round';
  ctx.lineWidth = .72;
  for (const {a, b, c, d, colour, panel} of faces) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = colour;
    ctx.fill();
    ctx.stroke();
    if (panel) {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(d.x, d.y);
      ctx.strokeStyle = '#151b25';
      ctx.stroke();
      const x = (a.x + b.x) * .39 + (c.x + d.x) * .11;
      const y = (a.y + b.y) * .39 + (c.y + d.y) * .11;
      ctx.fillStyle = '#172029';
      ctx.fillRect(x - 1, y - 1, 2, 2.5);
      ctx.fillStyle = '#ffedbe';
      ctx.fillRect(x - 1, y - 1, 1.6, .9);
    }
  }
}
