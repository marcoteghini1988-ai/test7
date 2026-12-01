// One moving silhouette and one point of contact for every evolution.
const clamp = value => Math.max(0, Math.min(1, value));
const palette = ['#d4c9f0', '#e3b78e', '#e1d9ff', '#e1deff'];

function polygon(ctx, points, fill, edge, width = 1) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function edgeLight(ctx, x, y, radius, opacity) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, 'rgba(144,119,189,' + opacity + ')');
  light.addColorStop(1, 'rgba(119,103,158,0)');
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

function endPoint(entry) {
  if (!entry.shot.defenseBlocked) return entry.to;
  const {from, to} = entry;
  const d = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y));
  const offset = Math.min(d / 4, (to.radius || 25) * .78);
  return {x: to.x + (from.x - to.x) * offset / d, y: to.y + (from.y - to.y) * offset / d};
}

export function antilightFlightPoint(entry, elapsed) {
  const u = clamp(elapsed / entry.profile.flightMs);
  const t = .72 * u + .28 * u * u;
  const to = endPoint(entry);
  return {x: entry.from.x + (to.x - entry.from.x) * t, y: entry.from.y + (to.y - entry.from.y) * t};
}

function drawNeedle(ctx, tier, progress, reduced) {
  const length = (72 + tier * 11) * (.79 + progress * .23);
  const breadth = 4 + tier * .8;
  const opening = reduced ? .76 : .74 + .26 * Math.sin(progress * Math.PI);
  const w = (10 + tier * 5) * opening;
  const rim = palette[tier];
  // The translucent wake darkens the scene underneath the moving front.
  const wake = ctx.createLinearGradient(-length * 1.65, 0, 0, 0);
  wake.addColorStop(0, 'rgba(9,4,22,0)');
  wake.addColorStop(.62, 'rgba(15,8,32,.65)');
  wake.addColorStop(1, 'rgba(12,6,25,.08)');
  ctx.fillStyle = wake;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-length * .6, -w * 1.3, -length * 1.65, -w * .7);
  ctx.lineTo(-length * 1.65, w * .7);
  ctx.quadraticCurveTo(-length * .6, w * 1.3, 0, 0);
  ctx.fill();
  if (tier === 1 || tier === 2) {
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.quadraticCurveTo(-length * .49, sign * w * 1.5, -length * 1.13, sign * w);
      ctx.quadraticCurveTo(-length * .62, sign * w * .24, -2, 0);
      ctx.fillStyle = tier === 1 ? '#2c1e39' : '#2c214b';
      ctx.fill();
      ctx.strokeStyle = tier === 1 ? '#b49585' : '#beb2df';
      ctx.lineWidth = .95;
      ctx.stroke();
      if (tier === 2) for (let fold = 1; fold <= 3; fold++) {
        const fraction = fold / 4;
        polygon(ctx, [[-7, 0], [-length * (.55 + .16 * fold), sign * w * fraction],
          [-length * (.46 + .15 * fold), sign * (w * fraction + 4)]],
          ['#231935','#53436e','#342746'][fold - 1], '#8f80aa', .7);
      }
    }
  } else if (tier === 3) {
    const colors = ['#37304e','#191728','#484066','#242038'];
    const edges = ['#a1bbd1','#b298ba','#c5c6e4','#bfaba6'];
    const tips = [[-1.11,-1.2],[-1.42,-.57],[-1.37,.54],[-1.05,1.15]];
    tips.forEach(([x, y], i) => {
      polygon(ctx, [[0, 0], [length * x, w * y], [-length * (.68 + .06 * i), w * y * .21]],
        colors[i], edges[i], .95);
    });
  }
  ctx.shadowBlur = reduced ? 0 : 6;
  ctx.shadowColor = '#c9badf';
  polygon(ctx, [[2,0],[-length * .62,-breadth],[-length,0],[-length * .66,breadth]],
    '#070411', rim, 1.25);
  ctx.shadowBlur = 0;
  polygon(ctx, [[2,0],[-length * .67,breadth],[-length * .87,1.3]], '#332840');
}

function drawContact(ctx, tier, blocked, t, reduced) {
  const fade = (1 - t) ** 1.2;
  const radius = (15 + tier * 4) * (.63 + .60 * Math.sin(t * Math.PI));
  ctx.globalAlpha *= fade * (reduced ? .78 : 1);
  if (blocked) {
    // The shield is encountered before the hull. The moving silhouette folds
    // against its tangent and never crosses it.
    ctx.save();
    ctx.scale(1, 1.35);
    edgeLight(ctx, -3, 0, radius * 1.5, .45);
    ctx.beginPath();
    ctx.moveTo(-10, -radius);
    ctx.quadraticCurveTo(8, 0, -10, radius);
    ctx.quadraticCurveTo(0, 0, -10, -radius);
    ctx.fillStyle = '#211a33';
    ctx.fill();
    ctx.strokeStyle = '#cfc2ea';
    ctx.lineWidth = 1.7;
    ctx.stroke();
    ctx.restore();
    for (const sign of [-1, 1]) polygon(ctx, [[-2,0],[-5,sign*radius*(.45+t)],[-12,sign*radius*.7]],
      '#37304a', palette[tier], .75);
    return;
  }
  edgeLight(ctx, 0, 0, radius * 1.5, .47);
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * .75, radius * .55, 0, 0, 2 * Math.PI);
  ctx.fillStyle = '#0c0718';
  ctx.fill();
  const facets = [1,2,3,4][tier];
  for (let i = 0; i < facets; i++) {
    ctx.save();
    ctx.rotate((i / facets) * Math.PI * 2 + (tier === 2 ? .4 : 0));
    const r = radius * (1 - .5 * t);
    polygon(ctx, [[0,0], [-r, -r * .34], [-r * .76, r * .26]], '#2d213e', palette[tier], 1);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.ellipse(0,0,Math.max(1,radius*.32),Math.max(1,radius*.13),-.32,0,Math.PI*2);
  ctx.fillStyle = '#04020a';
  ctx.fill();
}

export function drawAntilight(ctx, entry, elapsed, reduced, pose) {
  const {profile, from} = entry;
  const to = endPoint(entry);
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.save();
  if (elapsed < 0) {
    const q = clamp(1 + elapsed / profile.chargeMs);
    ctx.translate(from.x, from.y);
    ctx.rotate(angle);
    const open = (21 + profile.tier * 4) * q;
    edgeLight(ctx, 8, 0, Math.max(1, open * 1.7), q * .4);
    if (open > 1) polygon(ctx, [[0,-open],[18*q,0],[0,open],[6*q,0]], '#1a1127', palette[profile.tier], 1);
  } else if (elapsed < profile.flightMs) {
    const p = antilightFlightPoint(entry, elapsed);
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    drawNeedle(ctx, profile.tier, elapsed / profile.flightMs, reduced);
  } else if (elapsed < profile.flightMs + profile.impactMs) {
    ctx.translate(to.x + (pose?.x || 0), to.y + (pose?.y || 0) + (pose?.lift || 0));
    ctx.rotate(angle);
    drawContact(ctx, profile.tier, entry.shot.defenseBlocked, clamp((elapsed - profile.flightMs) / profile.impactMs), reduced);
  }
  ctx.restore();
}
