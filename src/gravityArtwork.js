// Shared optical and material primitives. Coordinates are CSS pixels on the official 450 × 800 board.
export const TAU = Math.PI * 2;
export const clip = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const soft = t => (t = clip(t), t * t * (3 - 2 * t));
export const at = (a, b, t, arc = 0) => ({
  x: mix(a.x, b.x, t) + Math.sin(Math.PI * t) * arc,
  y: mix(a.y, b.y, t)
});
export const hash = n => {
  const a = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return a - Math.floor(a);
};
export function path(ctx, p, close = false) {
  ctx.beginPath();
  p.forEach((v, i) => i ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1]));
  if (close) ctx.closePath();
}
export function line(ctx, p, color, width = 1) {
  if (p.length < 2) return;
  path(ctx, p);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}
export function poly(ctx, p, color) {
  path(ctx, p, true);
  ctx.fillStyle = color;
  ctx.fill();
}
export function ellipse(ctx, x, y, rx, ry, angle, color) {
  if (rx <= 0 || ry <= 0) return;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
}
export function halo(ctx, p, r, color, alpha = 1, stretch = 1) {
  if (r < .1 || alpha <= 0) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, stretch);
  ctx.globalAlpha *= clip(alpha);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color + 'c8');
  g.addColorStop(.24, color + '86');
  g.addColorStop(.62, color + '32');
  g.addColorStop(1, color + '00');
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
}
export function wave(ctx, p, v, size, col, axis = .52) {
  if (v < 0 || v >= 1) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, axis);
  const r = 4 + size * (1 - Math.pow(1 - v, 2));
  const g = ctx.createRadialGradient(0, 0, Math.max(0, r - 10), 0, 0, r + 4);
  g.addColorStop(0, col + '00');
  g.addColorStop(.62, col + '40');
  g.addColorStop(.86, col + 'dd');
  g.addColorStop(1, col + '00');
  ctx.globalAlpha *= 1 - v;
  ctx.fillStyle = g;
  ctx.fillRect(-r - 4, -r - 4, 2 * r + 8, 2 * r + 8);
  ctx.restore();
}
const surfaces = [[112, 82, 63], [162, 108, 58], [112, 138, 154], [162, 119, 78], [73, 83, 98], [147, 150, 159], [76, 78, 79], [112, 81, 139]];
const chrome = (c, l) => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * l)))).join(',')})`;
// Chamfered metal billets project with depth-sorted faces, individually machined faces and rivets.
const tiles = new Map();
function metalTile(mat) {
  if (tiles.has(mat)) return tiles.get(mat);
  const el = document.createElement('canvas');
  el.width = el.height = 40;
  const c = el.getContext('2d');
  for (let i = 0; i < 100; i++) {
    const x = hash(i + mat * 9) * 40,
      y = hash(i * 3 + 9) * 40;
    c.fillStyle = i % 3 ? '#080b1680' : '#ffedd793';
    c.fillRect(x, y, 1 + hash(i + 100) * 7, .37);
  }
  tiles.set(mat, el);
  return el;
}
export function billet(ctx, x, y, w, h, d, yaw, pitch, roll, mat = 0, style = 0) {
  const bevel = Math.min(h * .18, w * .13, d * .28),
    outline = [[-w / 2 + bevel, -h / 2], [w / 2 - bevel, -h / 2], [w / 2, -h / 2 + bevel], [w / 2, h / 2 - bevel], [w / 2 - bevel, h / 2], [-w / 2 + bevel, h / 2], [-w / 2, h / 2 - bevel], [-w / 2, -h / 2 + bevel]];
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  function proj(X, Y, Z) {
    const xx = X * cy + Z * sy,
      zz = Z * cy - X * sy,
      yy = Y * cp - zz * sp,
      depth = Y * sp + zz * cp;
    return [x + xx * cr - yy * sr, y + xx * sr + yy * cr, depth];
  }
  const verts = [-1, 1].flatMap(s => outline.map(([a, b]) => proj(a, b, d * s / 2)));
  const faces = [{
    v: [7, 6, 5, 4, 3, 2, 1, 0],
    cap: true
  }, {
    v: [8, 9, 10, 11, 12, 13, 14, 15],
    cap: true
  }, ...outline.map((_, i) => ({
    v: [i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8]
  }))];
  const tone = surfaces[mat % surfaces.length];
  faces.forEach(f => {
    f.p = f.v.map(k => verts[k]);
    f.z = f.p.reduce((a, p) => a + p[2], 0) / f.p.length;
  });
  faces.sort((a, b) => a.z - b.z);
  for (const f of faces) {
    const p = f.p,
      a = p[0],
      b = p[1],
      c = p[2],
      u = b.map((v, i) => v - a[i]),
      v = c.map((n, i) => n - b[i]);
    let nx = u[1] * v[2] - u[2] * v[1],
      ny = u[2] * v[0] - u[0] * v[2],
      nz = u[0] * v[1] - u[1] * v[0];
    if (nz <= .05) continue;
    const norm = Math.hypot(nx, ny, nz) || 1;
    nx /= norm;
    ny /= norm;
    nz /= norm;
    const light = .54 + Math.max(0, -nx * .38 - ny * .73 + nz * .54) * .98;
    const g = ctx.createLinearGradient(x - w * .38, y - h * .33, x + w * .4 + .1, y + h * .54 + .1);
    g.addColorStop(0, chrome(tone, light * 1.35));
    g.addColorStop(.26, chrome(tone, light));
    g.addColorStop(.72, chrome(tone, light * .65));
    g.addColorStop(1, chrome(tone, light * 1.04));
    poly(ctx, p, g);
    ctx.strokeStyle = 'rgba(16,16,24,.75)';
    ctx.lineWidth = .68;
    ctx.stroke();
    line(ctx, [p[0], p[1]], '#e3d5bb94', .7);
    if (f.cap && w > 7) {
      ctx.save();
      path(ctx, p, true);
      ctx.clip();
      ctx.globalAlpha *= .25;
      ctx.fillStyle = ctx.createPattern(metalTile(mat), 'repeat');
      ctx.fillRect(x - w - d, y - h - d, 2 * (w + d), 2 * (h + d));
      ctx.restore();
    }
  }
  if (style && w > 12) {
    const z = d / 2 + .3;
    for (const s of [-1, 1]) {
      const a = proj(w * .31 * s, -h * .23, z);
      ellipse(ctx, a[0], a[1], 1.2, .95, roll, '#121920');
      ellipse(ctx, a[0] - .12, a[1] - .22, .65, .43, roll, '#d7c6ac');
    }
    const a = proj(-w * .26, h * .22, z),
      b = proj(w * .27, h * .22, z);
    line(ctx, [a, b], style === 2 ? '#b9ddf7' : '#29222a', 1.25);
  }
}
const balls = new Map();
export function sphere(ctx, p, r, mode, spin = 0) {
  if (r <= .1) return;
  const palettes = {
    blue: ['#071127', '#265697', '#81dbfc', '#daeaff'],
    amber: ['#361420', '#b45430', '#ffc461', '#ffffd8'],
    silver: ['#0c1730', '#434f95', '#b3cde9', '#f9fcff'],
    violet: ['#140d2a', '#573c8c', '#c897fb', '#fff4fa']
  };
  const [base, mid, gold, white] = palettes[mode] || palettes.amber;
  const key = mode;
  if (!balls.has(key)) {
    const c = document.createElement('canvas');
    c.width = c.height = 160;
    const d = c.getContext('2d');
    const im = d.createImageData(160, 160),
      rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
      pal = [base, mid, gold, white].map(rgb);
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) {
      const X = (x - 80) / 78,
        Y = (y - 80) / 78,
        rad = X * X + Y * Y;
      if (rad > 1) continue;
      const Z = Math.sqrt(1 - rad),
        lat = Math.asin(Y),
        lon = Math.atan2(X, Z),
        noise = Math.sin(lon * 4.4 + lat * 12 + Math.sin(lon * 6 - lat * 9) * 1.5 + Math.sin(lat * 8 + lon * 5) * .8);
      const band = (.5 + .5 * noise) ** 2;
      const light = Math.max(0, .15 - X * .5 - Y * .57 + Z * .56);
      const rim = (1 - Z) ** 3;
      const k = clip(.06 + .53 * light + .28 * band * light + .29 * rim + (hash(x + y * 160) - .5) * .085) * 2.999;
      const j = Math.floor(k),
        f = k - j,
        i = (y * 160 + x) * 4;
      for (let z = 0; z < 3; z++) im.data[i + z] = mix(pal[j][z], pal[j + 1][z], f);
      im.data[i + 3] = 255 * clip((1 - rad) * 65);
    }
    d.putImageData(im, 0, 0);
    balls.set(key, c);
  }
  halo(ctx, p, r * 2.7, gold, .52);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(spin * .18);
  ctx.drawImage(balls.get(key), -r, -r, r * 2, r * 2);
  ctx.restore();
}
export function debris(ctx, p, t, n, color, seed = 1) {
  if (t < 0 || t >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * TAU,
      v = (16 + hash(i + 48) * 57) * (1 - Math.pow(1 - t, 2)),
      x = p.x + Math.cos(a) * v,
      y = p.y + Math.sin(a) * v * .59 - 20 * Math.sin(Math.PI * t) + t * t * 10,
      r = (.7 + hash(i + 12) * 2.1) * (1 - t * .65);
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    ctx.translate(x, y);
    ctx.rotate(a + t * (i % 4));
    poly(ctx, [[-r * 1.7, -r * .45], [r * .9, -r * .65], [r * 1.5, r * .5], [-r * .9, r * .6]], i % 4 ? color : '#f9e6d1');
    ctx.restore();
  }
}
const imageCache = new Map();
function getImage(src) {
  if (!src) return null;
  if (!imageCache.has(src)) {
    const im = new Image();
    im.src = src;
    imageCache.set(src, im);
  }
  return imageCache.get(src);
}
export function opticalSurface(root) {
  const c = document.createElement('canvas');
  c.width = 450;
  c.height = 800;
  const g = c.getContext('2d');
  const box = root.getBoundingClientRect();
  const rect = el => {
    const r = el.getBoundingClientRect();
    return [(r.x - box.x) * 450 / box.width, (r.y - box.y) * 800 / box.height, r.width * 450 / box.width, r.height * 800 / box.height];
  };
  const bg = root.querySelector('.live-background');
  const src = bg && getComputedStyle(bg).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
  const im = getImage(src);
  if (im?.naturalWidth) {
    const [x, y, w, h] = rect(bg),
      k = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    g.drawImage(im, x + (w - im.naturalWidth * k) / 2, y + (h - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
  }
  for (const el of root.querySelectorAll('.f3d-escort-hull,.f3d-craft-hover svg image,.f3d-slot-field img')) {
    const pic = el.tagName.toLowerCase() === 'img' ? el : getImage(el.getAttribute('href'));
    if (!pic?.naturalWidth) continue;
    const [x, y, w, h] = rect(el);
    if (w && h) g.drawImage(pic, x, y, w, h);
  }
  return c;
}
export function refract(ctx, texture, p, r, force, t = 0) {
  if (!texture || r < 1) return;
  ctx.save();
  ctx.globalAlpha *= .82;
  const y0 = clip(p.y - r, 0, 797),
    y1 = clip(p.y + r, 2, 800);
  for (let y = y0; y < y1; y += 2.6) {
    const n = (y - p.y) / r,
      w = Math.sqrt(Math.max(0, 1 - n * n)) * r;
    const x = clip(p.x - w, 0, 448),
      size = Math.min(w * 2, 450 - x);
    if (size < 1) continue;
    const dx = force * Math.sin((n + .5) * 3 + t) * Math.max(0, 1 - n * n),
      sx = clip(x + dx, 0, 449 - size);
    ctx.drawImage(texture, sx, y, size, Math.min(3, 800 - y), x, y, size, Math.min(3, 800 - y));
  }
  ctx.restore();
}
