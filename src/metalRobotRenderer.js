import {glow, stroke, clamp} from './approvedProjectileEffects.js';
import {seededUnit} from './weaponCinematicStyle.js';
import {metalRobotPosition, weaponFlightFrame} from './weaponKinematics.js';
import {boardPointToWorld, worldPointToBoard} from './maglioProjectile3D.js';
import {drawMetalBody} from './metalRobotMeshes.js';
import {IMPACTOR, RIVET, SHELL, SHELL_SPLIT} from './metalRobotSpec.js';

const turn = 2 * Math.PI;
const at = (p, x, y) => ({x: p.x + x, y: p.y + y});
const between = (a, b, t) => at(a, (b.x - a.x) * t, (b.y - a.y) * t);
const ease = t => t * t * (3 - 2 * t);
const travel = (e, t) => metalRobotPosition(e.from, e.to, e.profile.kind, clamp(t), e.camera);
const project = (e, p) => worldPointToBoard(p, e.camera);
const frameAt = (e, t) => weaponFlightFrame(e.from, e.to, t, e.camera, 0,
  {kind: e.profile.kind, shot: e.shot});
const bodySize = ({kind, tier, boost}) =>
  (kind === RIVET ? .87 : kind === SHELL ? 1.04 : 1.09) + tier * .028 + boost * .045;
const sign = e => e.shot.who === 'A' ? -1 : 1;

function plate(ctx, points, colour) {
  ctx.beginPath();
  points.forEach(({x, y}, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

// Two bevels catch the light in turn as a loose piece tumbles.
function chip(ctx, p, length, width, angle, spin, hot = false) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  const w = width * (.22 + .78 * Math.abs(Math.cos(spin)));
  const nose = {x: length * .57, y: 0}, tail = {x: -.43 * length, y: 0};
  const lip = {x: -.28 * length, y: -w}, bevel = {x: -.09 * length, y: w * .68};
  plate(ctx, [tail, lip, nose], Math.sin(spin) > 0 ? '#e4f0ff' : '#758694');
  plate(ctx, [tail, bevel, nose], hot ? '#ed9d39' : '#323945');
  stroke(ctx, [lip, nose], hot ? '#fff2ba' : '#ffffff', Math.min(1.1, width * .38));
  ctx.restore();
}

function vapour(ctx, e, origin, age, size, alpha) {
  for (let i = 0; i < 12; i++) {
    const a = turn * seededUnit(e.seed, i + 44);
    const r = size * (.23 + .9 * seededUnit(e.seed, i)) * Math.sqrt(age);
    const p = at(origin, r * Math.cos(a), r * .61 * Math.sin(a) - size * age * .52);
    glow(ctx, p, size * (.32 + age * .32), i % 2 ? '#433638' : '#cdb9a6', alpha * (1 - age));
  }
}

// Stamped gold chevrons on the damaged allied mother correspond to the
// illuminated bands on the ram. Zero bonus shows neither.
function insignia(ctx, e, elapsed, reduced) {
  const {boost, chargeMs} = e.profile;
  if (!boost || !e.chargeHull || elapsed > 310) return;
  ctx.save();
  const center = at(e.chargeHull, 0, -e.chargeHull.radius * .16);
  for (let i = 0; i < boost; i++) {
    const arrival = clamp((elapsed + chargeMs - 90 - i * 180) / 100);
    const p = at(center, 0, sign(e) * (i * 14 + (reduced ? 0 : (arrival - 1) * 14)));
    ctx.globalAlpha = arrival * clamp((310 - elapsed) / 190);
    glow(ctx, p, 47, '#ab2624', .68);
    const ridge = [at(p, -26, 0), at(p, 0, 11 * sign(e)), at(p, 26, 0)];
    stroke(ctx, ridge, '#371d24', 11);
    stroke(ctx, ridge, '#e99e37', 7);
    stroke(ctx, ridge.map(v => at(v, 0, -1.8)), '#fff6ba', 2.7);
  }
  ctx.restore();
}

function wake(ctx, e, t, rear, bodyLength) {
  const {kind, tier, boost} = e.profile;
  const head = project(e, travel(e, t));
  const dx = rear.x - head.x, dy = rear.y - head.y;
  const swing = Math.sin(t * 17 + (e.shot.impactIndex || 0));
  if (kind === IMPACTOR) {
    // Trailing streamers twist under drag, with a raised edge of gold.
    for (const side of [-1, 1]) {
      const top = [], bottom = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16, fall = 1 - u;
        const path = project(e, travel(e, t - u * (.13 + .026 * boost)));
        const fold = Math.sin(t * 26 - u * 9 + side);
        const offset = side * (.09 + .15 * u) + .075 * u * fold;
        const half = (.046 + .012 * boost) * fall * (.8 + .32 * fold);
        const pos = at(path, dx * .86 - dy * offset, dy * .86 + dx * offset);
        top.push(at(pos, dy * half, -dx * half));
        bottom.push(at(pos, -dy * half, dx * half));
      }
      plate(ctx, top.concat(bottom.reverse()), side === 1 ? '#bd132d' : '#80142c');
      stroke(ctx, top, boost ? '#ffe199' : '#ecac53', 1.1);
    }
  }
  const gas = kind === SHELL;
  const count = gas ? 16 : 18 + tier * 4;
  for (let i = 0; i < count; i++) {
    const u = (i / count + t * 3) % 1, path = project(e, travel(e, t - u * (gas ? .27 : .16)));
    const scatter = seededUnit(e.seed, i) - .5;
    const spread = gas ? u * scatter * .55 : (scatter + swing * .13) * (.28 + .5 * u);
    const point = at(path, dx - dy * spread, dy + dx * spread);
    if (gas) {
      glow(ctx, point, 12 + 16 * u, u < .21 ? '#ffbb61' : i % 2 ? '#bbae9c' : '#584747', .53 * (1 - u));
    } else {
      const colour = kind === RIVET ? '#90edff' : '#ffbe58';
      const drop = Math.max(1, bodyLength * .04) * (1 - u);
      glow(ctx, point, drop * 2.6, colour, .57);
      const tail = at(point, dx * .075, dy * .075);
      stroke(ctx, [point, tail], i % 2 ? colour : '#fffbed', .95, .87 * (1 - u));
    }
  }
  glow(ctx, rear, gas ? 44 : 33, e.profile.glow, gas ? .89 : .71);
}

// Open the casing high above the floor. Spent petals fall away while all
// of the bright splinters converge at the single impact time from combat.
function rain(ctx, e, t, reduced) {
  const {tier} = e.profile, open = project(e, travel(e, SHELL_SPLIT));
  const u = clamp((t - SHELL_SPLIT) / (1 - SHELL_SPLIT));
  const petals = 4 + tier;
  if (!reduced) {
    vapour(ctx, e, open, u, 46, .5);
    glow(ctx, open, 65 * (1 - u), '#ffe3a4', (1 - u) ** 3);
    ctx.save();
    ctx.globalAlpha = (1 - u) ** 1.8;
    for (let i = 0; i < petals; i++) {
      const a = i * turn / petals;
      const r = 11 + u * 108;
      const pt = at(open, r * Math.cos(a), .75 * r * Math.sin(a) + u * u * 53);
      chip(ctx, pt, 28, 11, a + u * 4, i + u * 6, true);
    }
    ctx.restore();
  }
  const count = reduced ? 7 : 16 + 5 * tier;
  const fan = (reduced ? 18 : 54 + 7 * tier) * Math.sin(Math.PI * u);
  const endpoint = Math.min(18, e.to.radius * .62 || 12);
  for (let i = 0; i < count; i++) {
    const r = Math.sqrt((i + .5) / count), a = i * 2.39996 + .34;
    const jitter = seededUnit(e.seed, i + 9);
    const destination = at(e.to, r * endpoint * Math.cos(a), r * endpoint * .46 * Math.sin(a));
    const center = between(open, destination, u * (.57 + .43 * u));
    const pt = at(center, r * fan * Math.cos(a), fan * (r * Math.sin(a) - .29));
    const heading = Math.atan2(destination.y - pt.y, destination.x - pt.x);
    const size = (12 + 13 * jitter) * (.77 + .23 * (1 - u));
    if (!reduced) {
      const tail = size * (1.7 + .9 * u);
      const v = at(pt, -Math.cos(heading) * tail, -Math.sin(heading) * tail);
      stroke(ctx, [v, pt], '#ffbd61', 1.3, .49);
      glow(ctx, pt, 11, '#ffa031', .6);
    }
    chip(ctx, pt, size, 3.6 + 1.9 * jitter, heading + .8 * (1 - u) * Math.sin(i), a + 9 * u, true);
  }
}

function flight(floor, air, e, t, reduced) {
  const {kind} = e.profile;
  if (kind === SHELL && t >= SHELL_SPLIT) {
    rain(air, e, t, reduced);
    return;
  }
  const frame = frameAt(e, t);
  const size = bodySize(e.profile);
  const back = size * (kind === SHELL ? 1 : kind === RIVET ? 1.53 : 1.67);
  const rear = project(e, frame.nose.clone().addScaledVector(frame.direction, -back));
  const front = project(e, frame.nose);
  const shadow = frame.nose.clone().addScaledVector(frame.direction, -back * .55);
  shadow.y = 0;
  if (!reduced) {
    glow(floor, project(e, shadow), 45, '#081019', .64);
    glow(air, between(rear, front, .5), 52, e.profile.glow, .32);
    wake(air, e, t, rear, Math.hypot(rear.x - front.x, rear.y - front.y));
  }
  const roll = reduced ? .3 : kind === IMPACTOR ? .42 + .18 * Math.sin(t * 7) : t * 5.2;
  drawMetalBody(air, e, frame, roll, size);
  if (!reduced) glow(air, rear, kind === SHELL ? 16 : 8, e.profile.glow, .54);
}

function shield(ctx, e, place, age) {
  const extent = Math.max(place.radius || 25, 27);
  const radius = extent * .32;
  const fade = clamp((age + 175) / 165) * clamp(1 - age / 670);
  ctx.save();
  ctx.globalAlpha = fade;
  // A curved mosaic between the approaching round and the protected hull.
  for (let x = -3; x <= 3; x++) {
    for (let y = -2; y <= 2; y++) {
      const offset = y + .5 * (Math.abs(x) % 2);
      if (x * x + offset * offset * 2 > 11) continue;
      const pos = at(place, x * radius * 1.53,
        (offset + sign(e) * x * x * .12) * radius * 1.18);
      const hex = Array.from({length: 7}, (_, j) => at(pos,
        Math.cos(j * Math.PI / 3) * radius, Math.sin(j * Math.PI / 3) * radius * .65));
      plate(ctx, hex, '#1c77ad93');
      stroke(ctx, hex, '#a6f4ff', .9);
    }
  }
  glow(ctx, place, 46, '#ccffff', .87 * Math.exp(-Math.abs(age) / 110));
  ctx.restore();
}

function pin(ctx, p, duration, tier) {
  const r = 5.7 + .44 * tier;
  ctx.save();
  ctx.globalAlpha = clamp((1 - duration) * 4);
  ctx.translate(p.x, p.y);
  ctx.scale(1, .78);
  const g = ctx.createLinearGradient(-r, -r, r, r);
  for (const [t, colour] of [[0, '#183146'], [.2, '#d4ffff'], [.51, '#8294a6'], [.75, '#2c3a45'], [1, '#cee5ec']]) {
    g.addColorStop(t, colour);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, turn);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#112c38';
  ctx.lineWidth = 1.7;
  ctx.stroke();
  glow(ctx, {x: 0, y: 0}, r * .73, '#89f9ff', .9);
  ctx.restore();
}

function spall(ctx, e, pos, u, blocked) {
  const {kind, tier, boost} = e.profile;
  const splinters = kind === SHELL, crush = kind === IMPACTOR;
  const reach = blocked ? 57 : crush ? 94 + boost * 13 : splinters ? 69 : 49;
  const count = blocked ? 12 : (crush ? 30 : splinters ? 34 : 16) + tier * 4;
  const time = 1 - (1 - u) ** 2;
  ctx.save();
  ctx.globalAlpha = clamp((1 - u) * 1.65);
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996 + seededUnit(e.seed, i);
    const speed = (.44 + .64 * seededUnit(e.seed, i + 12)) * reach;
    const x = Math.cos(a) * speed;
    const y = blocked ? -sign(e) * speed * (.43 + Math.abs(Math.sin(a))) :
      speed * (.62 * Math.sin(a) - .13);
    const p = at(pos, x * time, y * time + 49 * u ** 2);
    if (i % 3 === 0) {
      const size = (crush ? 15 : splinters ? 11 : 7) * (1 - u * .56);
      chip(ctx, p, size, size * .36, a + u * 7, i + u * 10);
      continue;
    }
    const colour = blocked ? '#61cfff' : crush && i % 2 ? '#fe4939' : '#ffaf45';
    const tail = at(p, -x * (1 - u) * .24, -y * (1 - u) * .24 - 3 * u);
    glow(ctx, p, 7, colour, .8);
    stroke(ctx, [tail, p], colour, 2.15);
    stroke(ctx, [between(tail, p, .66), p], '#fff9d6', 1.3);
  }
  ctx.restore();
}

function hit(ctx, e, contact, age, reduced) {
  const {kind, tier, impactMs, boost} = e.profile;
  const u = age / impactMs, blocked = e.shot.defenseBlocked;
  if (blocked) {
    if (!reduced) spall(ctx, e, contact, u, true);
    return;
  }
  if (!e.shot.actualDamage) {
    glow(ctx, contact, 15, '#dcf7ff', clamp(1 - age / 300));
    return;
  }
  const rivet = kind === RIVET, shell = kind === SHELL;
  const r = (rivet ? 39 : shell ? 54 : 65 + boost * 6) * (1 + tier * .043);
  if (!reduced && !rivet) vapour(ctx, e, contact, u, r, .48);
  if (!reduced && !shell && age <= 125) {
    // Compress at the contact point before the cap or the loose plates remain.
    const frame = frameAt(e, 1);
    frame.nose = boardPointToWorld(contact, e.camera);
    drawMetalBody(ctx, e, frame, rivet ? 5.2 : .54, bodySize(e.profile) * (1 - .87 * ease(age / 125)));
  }
  glow(ctx, contact, reduced ? 22 : r, rivet ? '#61ceff' : shell ? '#ff9534' : '#ff5944',
    (reduced ? .51 : .98) * Math.exp(-age / 260));
  if (rivet) pin(ctx, contact, u, tier);
  if (shell) {
    // Distributed contact glints, all at the same instant inside this hull.
    const radius = Math.min(17, contact.radius * .62 || 12);
    for (let i = 0; i < 6 + tier; i++) {
      const a = i * 2.39996, spread = radius * (.4 + .6 * seededUnit(e.seed, i));
      const p = at(contact, spread * Math.cos(a), spread * .55 * Math.sin(a));
      glow(ctx, p, 13, '#ffe8ab', Math.exp(-age / 320));
    }
  }
  if (!reduced) {
    spall(ctx, e, contact, u, false);
    glow(ctx, contact, r * .58, '#fffde8', Math.exp(-age / 110));
  }
}

export function drawMetalRobot(floor, air, e, elapsed, contact, reduced) {
  const {flightMs, chargeMs, impactMs} = e.profile;
  const age = elapsed - flightMs;
  if (elapsed < -chargeMs || age >= impactMs) return;
  air.save();
  insignia(air, e, elapsed, reduced);
  if (e.shot.defenseBlocked && age > -175) shield(air, e, contact, age);
  if (elapsed < 0) {
    const edge = {x: e.from.x, y: sign(e) < 0 ? 805 : -5};
    glow(air, edge, 49, e.profile.glow, .65 * clamp(1 + elapsed / chargeMs));
  } else if (age < 0) {
    flight(floor, air, e, elapsed / flightMs, reduced);
  } else {
    hit(air, e, contact, age, reduced);
  }
  air.restore();
}
