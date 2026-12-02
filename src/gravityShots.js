import { TAU, clip, mix, soft, at, hash, line, poly, ellipse, halo, wave, billet, sphere, debris, refract } from './gravityArtwork.js';
const impact = .77;
export const afterHit = u => (u - impact) / (1 - impact);
export function hammer(ctx, s, u) {
  const {
    origin: o,
    target: b,
    tier: k
  } = s;
  const t = clip(u / impact),
    grow = soft(t / .34),
    fly = soft((t - .18) / .82),
    from = at(o, b, .19),
    p = t < .18 ? at(o, from, soft(t / .18)) : at(from, b, fly, (o.x < 225 ? 1 : -1) * 56);
  p.y -= Math.sin(fly * Math.PI) * 44;
  const hit = afterHit(u),
    fade = 1 - soft(hit / .72);
  if (fade > 0) {
    ctx.save();
    ctx.globalAlpha *= fade;
    const scale = (.68 + .12 * k) * (.55 + .55 * grow) * (1 - .13 * fly);
    halo(ctx, p, 55 + 8 * k, '#cd9866', .4 * grow, .62);
    ellipse(ctx, p.x + 4, p.y + 18, 26 * scale, 5 * scale, -.1, '#0c0f1d75');
    const swing = (o.y > b.y ? -1 : 1) * mix(-1.27, 1.08, soft((t - .47) / .48));
    ctx.translate(p.x, p.y);
    ctx.rotate(swing);
    ctx.scale(scale, scale);
    const build = soft((t - .04) / .37),
      scatter = (1 - build) * 80;
    const blocks = [[-7, -1, 35, 17, 16, 0], [12, -1, 17, 22, 18, 1], [-24, -1, 11, 26, 18, 4], [12, 7, 21, 8, 19, 6], [1, -10, 23, 5, 16, 4], [-3, 14, 9, 24, 9, 4], [-2, 33, 8, 19, 7, 1], [-2, 43, 13, 5, 8, 6]];
    if (k >= 1) blocks.push([22, -1, 6, 23, 20, 1], [-12, -11, 6, 5, 18, 1]);
    if (k >= 2) blocks.push([-31, -2, 7, 29, 20, 2], [-8, -7, 4, 19, 21, 2], [5, -7, 4, 19, 21, 2]);
    if (k === 3) blocks.push([6, -13, 22, 6, 18, 3], [-32, -11, 9, 8, 21, 3], [24, 4, 7, 19, 20, 3]);
    blocks.forEach(([x, y, w, h, d, m], i) => {
      const a = i * 2.399 + .3;
      const lag = scatter * (.65 + hash(i) * .45);
      billet(ctx, x + Math.cos(a) * lag, y + Math.sin(a) * lag, w, h, d, .43 + .28 * Math.sin(t * 2) + lag * .013, -.27 + Math.sin(a) * lag * .008, lag * .018 * (i % 2 ? 1 : -1), m, i === 0 || k >= 2 ? 1 : 0);
    });
    if (build > .3) {
      ctx.globalAlpha *= build;
      line(ctx, [[-21, -7], [-13, -7], [-9, -4], [7, -4]], k === 3 ? '#ffe9a7' : '#a2dbec', 1.45);
    }
    ctx.restore();
  }
  if (hit >= 0) {
    halo(ctx, b, 44 + 10 * k, '#f2c182', (1 - hit) * .85, .57);
    debris(ctx, b, hit, 18 + 5 * k, '#afa08a', 31);
    for (let i = 0; i < 5 + k; i++) {
      const a = i * 2.4 + .22,
        rad = 12 + hash(i) * 20;
      const x = b.x + Math.cos(a) * rad,
        y = b.y + Math.sin(a) * rad * .53;
      ctx.save();
      ctx.globalAlpha *= (1 - hit) * soft(hit / .13);
      line(ctx, [[b.x + Math.cos(a) * 4, b.y + Math.sin(a) * 3], [mix(x, b.x, .22) + 2, mix(y, b.y, .22) - 2], [x, y]], '#312831', 1.45);
      ctx.restore();
    }
  }
}
function orbital(o, b, k, t, side) {
  const p = at(o, b, soft(t) * .78, (o.x < 225 ? 1 : -1) * 23),
    a = t * (1.34 + .16 * k) * TAU + .15,
    span = (49 + 4 * k) * (1 - soft((t - .45) / .55)) * (.45 + .55 * soft(t / .2));
  return {
    x: p.x + side * Math.cos(a) * span,
    y: p.y + side * Math.sin(a) * span * .59
  };
}
export function twins(ctx, s, u) {
  const {
      origin: o,
      target: b,
      tier: k
    } = s,
    hit = afterHit(u),
    t = clip(u / impact);
  const join = .69;
  const a = orbital(o, b, k, 1, 1);
  if (t < join) {
    const v = t / join;
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 12; j++) {
        const v1 = Math.max(0, v - (12 - j) * .012),
          v2 = Math.max(0, v - (11 - j) * .012),
          p = orbital(o, b, k, v1, sign),
          z = orbital(o, b, k, v2, sign);
        ctx.save();
        ctx.globalAlpha *= (j + 1) / 15;
        line(ctx, [[p.x, p.y], [z.x, z.y]], sign < 0 ? '#84c1f3' : '#f2a858', 1.6 + k * .4);
        ctx.restore();
      }
    }
    const order = Math.sin(v * TAU * (1.34 + .16 * k)) > 0 ? [-1, 1] : [1, -1];
    for (const sign of order) {
      const p = orbital(o, b, k, v, sign);
      sphere(ctx, p, (8 + k * 1.9) * (1 + .22 * Math.sin(v * Math.PI)), sign < 0 ? 'blue' : 'amber', sign * v * 3);
      if (k >= 2) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(sign * .47);
        ctx.strokeStyle = sign < 0 ? '#c3dffbba' : '#ffd691c0';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13 + k * 2, 3.8, 0, .15, 3.42);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (hit < .44) {
    const v = soft((t - join) / (1 - join)),
      p = at(a, b, v, (o.x > b.x ? 1 : -1) * 9),
      fade = 1 - soft(hit / .44);
    ctx.save();
    ctx.globalAlpha *= fade;
    const r = (11 + k * 2.25) * (1 + .28 * Math.sin(Math.PI * v));
    halo(ctx, p, r * 3.4, '#ffc77a', .9);
    const last = at(a, b, clip(v - .16));
    line(ctx, [[last.x, last.y], [p.x, p.y]], '#ffd18491', r * .8);
    sphere(ctx, p, r, 'amber', 3 + v * 5);
    if (k === 3) {
      for (let j = 0; j < 5; j++) {
        const ang = v * 9 + j * TAU / 5;
        ellipse(ctx, p.x + Math.cos(ang) * r * .9, p.y + Math.sin(ang) * r * .6, 2.1, 1.2, ang, '#fff1c8');
      }
    }
    ctx.restore();
  }
  if (hit >= 0) {
    halo(ctx, b, 57 + k * 7, '#ffc579', 1 - hit, .72);
    for (let i = 0; i < 13 + 4 * k; i++) {
      const a = hash(i + 20) * TAU;
      const span = (10 + hash(i + 90) * 34) * soft(hit / .75),
        rad = (2 + hash(i) * 2.8) * (1 - hit);
      ellipse(ctx, b.x + Math.cos(a) * span, b.y + Math.sin(a) * span * .7, rad, rad * .7, a, i % 4 ? '#f3a965' : '#e7e2b2');
    }
  }
}
const bandPoint = (p, r, sign, x, age, closure, tier) => {
  const w = (x - .5) * 2;
  return [p.x + w * r, p.y + sign * (Math.cosh(w * 1.33) - 1) * r * .56 - sign * r * .28 + Math.sin(age * 3.4 + w * 2.5) * r * .06 + Math.sin(x * Math.PI) * closure * (tier + 1) * .18];
};
export function catenary(ctx, s, u) {
  const {
    origin: o,
    target: b,
    tier: k,
    texture
  } = s;
  const t = clip(u / impact),
    hit = afterHit(u),
    sign = o.y > b.y ? 1 : -1;
  const fly = soft(t),
    p = at(o, b, fly, Math.sin(t * 3) * 13);
  const r = (44 + k * 8) * (.48 + .52 * soft(t / .22)) * (1 - .89 * soft((t - .72) / .28));
  if (hit < 0) {
    const count = 32,
      d = (10 + 2 * k) * (1 - .75 * soft((t - .72) / .28));
    const top = [],
      bottom = [];
    for (let i = 0; i <= count; i++) {
      const n = i / count,
        a = bandPoint(p, r, sign, n, t * 2, 0, k),
        thick = d * Math.pow(Math.sin(n * Math.PI), .68);
      top.push([a[0], a[1] - thick * .6]);
      bottom.push([a[0], a[1] + thick * .65]);
    }
    const fill = ctx.createLinearGradient(p.x - r, p.y - 17, p.x + r, p.y + 24);
    fill.addColorStop(0, '#def4ff19');
    fill.addColorStop(.24, '#78bac077');
    fill.addColorStop(.48, '#d9e8ff48');
    fill.addColorStop(.78, '#ac98c67c');
    fill.addColorStop(1, '#ecffff19');
    ctx.save();
    ctx.beginPath();
    top.concat([...bottom].reverse()).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < count; i++) {
      const x = top[i][0],
        w = Math.max(1, top[i + 1][0] - x + .8),
        j = i / count;
      if (x < 0 || x + w > 450) continue;
      const y = clip(Math.min(top[i][1], bottom[i][1]) - 4, 0, 770),
        h = clip(d + 11, 1, 800 - y);
      const sx = clip(x + (j - .5) * (10 + k * 3), 0, 450 - w);
      const sy = clip(y - 4 + Math.sin(j * 3 + t * 4) * (8 + k * 2), 0, 800 - h);
      ctx.drawImage(texture, sx, sy, w, h, x, y, w, h);
    }
    ctx.fillStyle = fill;
    ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
    ctx.restore();
    line(ctx, top, '#a6ebee', 1.65);
    line(ctx, bottom, '#b5a5df', 1);
    for (let l = 0; l <= k; l++) {
      const z = .18 + l * .19,
        trace = top.map((a, i) => [a[0], mix(a[1], bottom[i][1], z) + .6 * Math.sin(i * .47 + t * 4 + l)]);
      line(ctx, trace, l % 2 ? '#e6f4fb93' : '#81cdbbba', .68);
    }
    for (const i of [0, count]) halo(ctx, {
      x: top[i][0],
      y: top[i][1]
    }, 8, '#a9eeee', .64);
  } else {
    refract(ctx, texture, b, (15 + k * 4) * (1 - hit), 10 * (1 - hit), 1 + hit * 3);
    const rad = (7 + 10 * Math.sin(Math.PI * hit)) * (1 - hit);
    halo(ctx, b, 24 + k * 5, '#c7e4ff', 1 - hit, .57);
    for (const side of [-1, 1]) {
      const re = [];
      for (let i = 0; i < 16; i++) {
        const n = i / 15;
        re.push([b.x + (n - .5) * rad * 2.6, b.y + side * Math.sin(n * Math.PI) * rad * .37]);
      }
      line(ctx, re, '#ceeefe' + Math.round(220 * (1 - hit)).toString(16).padStart(2, '0'), 1.6);
    }
  }
}
export function axial(ctx, s, u) {
  const {
    origin: o,
    target: b,
    tier: k,
    texture
  } = s;
  const hit = afterHit(u),
    t = clip(u / impact),
    from = o,
    v = soft(t),
    p = at(from, b, v),
    dx = b.x - o.x,
    dy = b.y - o.y,
    length = Math.hypot(dx, dy),
    nx = -dy / length,
    ny = dx / length,
    ax = dx / length,
    ay = dy / length;
  const rim = (center, r, a) => [center.x + nx * Math.cos(a) * r + ax * Math.sin(a) * r * .30, center.y + ny * Math.cos(a) * r + ay * Math.sin(a) * r * .30];
  if (hit < 0) {
    const spread = (36 + k * 7) * (.50 + .50 * soft(t / .27)) * (1 - .55 * soft((t - .73) / .27));
    const depth = (68 + k * 8) * (.35 + .65 * soft(t / .2)) * (1 - .72 * soft((t - .83) / .17));
    const mouth = {
      x: p.x - ax * depth,
      y: p.y - ay * depth
    };
    const tip = {
      x: p.x + ax * 6,
      y: p.y + ay * 6
    };
    const seg = 14 + k * 2;
    const colors = ['#d9ead52a', '#90dfe08c', '#1d536640', '#d2a27b52', '#e5ece361', '#768d9e35', '#6cacbd59'];
    refract(ctx, texture, p, spread * .54, 7 + k * 1.2, t * 3);
    for (let i = 0; i < seg; i++) {
      const a = i * TAU / seg,
        d = (i + 1) * TAU / seg,
        A = rim(mouth, spread, a),
        B = rim(mouth, spread, d);
      poly(ctx, [A, B, [tip.x, tip.y]], colors[(i + 2 * k) % colors.length]);
      if (i % (5 - k) === 0) line(ctx, [A, [tip.x, tip.y]], '#c5edf0a1', .84);
    }
    for (let j = 0; j <= k; j++) {
      const f = j === 0 ? 0 : (t * 1.4 + j / (k + 1)) % 1 * .84,
        c = at(mouth, tip, f),
        rr = spread * (1 - f),
        ring = [];
      for (let i = 0; i <= 36; i++) ring.push(rim(c, rr, i * TAU / 36));
      line(ctx, ring, j === 0 ? '#e4f2dcce' : '#aadae488', j === 0 ? 1.7 : .9);
    }
    halo(ctx, tip, 13 + k * 2, '#dceec9', .83);
  }
  if (hit >= 0) {
    refract(ctx, texture, b, (16 + 15 * hit) * (1 - hit), -12 * (1 - hit), .2);
    wave(ctx, b, hit, 44 + k * 10, '#b5e3d8', .59);
    halo(ctx, b, 29 + k * 5, '#fbeac2', (1 - hit) * .83, .56);
  }
}
