import { TAU, clip, mix, soft, at, hash, line, poly, ellipse, halo, wave, billet, sphere, debris, refract } from './gravityArtwork.js';
import { afterHit } from './gravityShots.js';
export function ballast(ctx, p, k, time, compression = 0) {
  const count = k === 3 ? 3 : 2,
    span = Math.max(26, Math.min(p.radius || 28, 38) + 7);
  for (let i = 0; i < count; i++) {
    const side = i === 0 ? -1 : i === 1 ? 1 : 0,
      back = i === 2 ? 10 : -3,
      drop = 7 * compression,
      mid = {
        x: p.x + side * span,
        y: p.y + back + drop
      };
    ellipse(ctx, mid.x + 2, mid.y + 9, 13, 3.8, 0, '#11142470');
    const tint = k === 2 ? 2 : 3;
    for (let j = 0; j < 3; j++) {
      const h = mid.y - j * 4 + Math.sin(time * 4 + i) * .45;
      billet(ctx, mid.x, h, 20 - j * 2.7, 4.7, 8, .35 * side, -.41, side * .08, tint, j === 0);
    }
    for (const z of [-1, 1]) {
      const x = mid.x + z * 4.2;
      line(ctx, [[x, mid.y - 11], [x, mid.y - 15 - drop * .45]], '#b6d6c5a5', 1.22);
    }
    const n = clip(.5 + .5 * Math.sin(time * 5 + i));
    halo(ctx, {
      x: mid.x,
      y: mid.y + 3
    }, 9, '#73bcba', .4 + n * .3, .4);
  }
}
export function pressure(ctx, s, u) {
  const {
      origin: o,
      target: b,
      tier: k,
      action: a
    } = s,
    sign = o.y > b.y ? 1 : -1;
  const t = clip(u / .77),
    hit = afterHit(u);
  if (a.type === 'hold' || a.type === 'lock' && a.stage > 1) {
    ballast(ctx, b, k, u);
    return;
  }
  if (a.type === 'lock') {
    const v = soft(t),
      p = at(o, b, v);
    for (let i = 0; i < (k === 3 ? 3 : 2); i++) {
      const side = i === 0 ? -1 : i === 1 ? 1 : 0,
        aim = {
          x: p.x + side * (16 + 17 * v),
          y: p.y + (i === 2 ? 6 : 0) - sign * 18 * (1 - v)
        };
      ctx.save();
      ctx.globalAlpha *= 1 - soft((t - .85) / .15);
      billet(ctx, aim.x, aim.y, 20, 8, 11, side * .45 + t * .5, -.4, side * (1 - v) * .55, k === 2 ? 2 : 3, 2);
      ctx.restore();
    }
    if (t > .61) {
      ctx.save();
      ctx.globalAlpha *= soft((t - .61) / .39);
      ballast(ctx, b, k, t);
      ctx.restore();
    }
    if (hit >= 0) halo(ctx, b, 31, '#8bd3cb', .26 * (1 - hit), .48);
    return;
  }
  ballast(ctx, b, k, u, Math.sin(Math.PI * clip((u - .35) / .48)));
  const n = Math.max(1, a.opponentCards || 1);
  for (let i = 0; i < n; i++) {
    const v = clip((u - .08 - i * .10) / .60);
    if (v <= 0 || v >= 1) continue;
    const y = b.y - sign * (50 * (1 - v) + 1),
      w = (22 + k * 3) * (1 - .32 * v);
    ctx.save();
    ctx.globalAlpha *= Math.sin(v * Math.PI) * .65;
    const pts = Array.from({
      length: 18
    }, (_, j) => {
      const f = j / 17;
      return [b.x + (f - .5) * w * 2, y + sign * (Math.sin(Math.PI * f) * 7 * (1 - v))];
    });
    line(ctx, pts, '#c6e7c8', 2.2);
    line(ctx, pts.map(([x, y]) => [x, y - sign * 3]), '#678a90', 1);
    ctx.restore();
  }
  if (hit >= 0) {
    halo(ctx, b, 39, '#9dd2ca', .8 * (1 - hit), .34);
    debris(ctx, b, hit, 10 + k * 2, '#b3c5b7', 4);
  }
}
export function well(ctx, p, r, age, k, opacity = 1) {
  if (r < 1) return;
  ctx.save();
  ctx.globalAlpha *= opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(k === 3 ? -.25 : -.12);
  halo(ctx, {
    x: 0,
    y: 0
  }, r * 2.6, k === 3 ? '#ae85ce' : '#768dcf', .78, .74);
  // The back half is bent over the black silhouette, the near half crosses its lower limb.
  const streak = (i, front) => {
    const z = hash(i + 33),
      radius = r * (1.0 + .95 * z),
      from = front ? 0 : Math.PI,
      to = front ? Math.PI : TAU,
      pts = [];
    const a0 = from + hash(i + 92) * .26;
    for (let j = 0; j <= 32; j++) {
      const a = mix(a0, to, j / 32),
        ca = Math.cos(a),
        sa = Math.sin(a),
        warp = !front ? Math.pow(Math.max(0, 1 - (ca * radius / (r * 1.17)) ** 2), .62) * r * .80 : 0;
      pts.push([ca * radius, sa * radius * .24 - warp + (z - .5) * 2.6 + Math.sin(a * 7 + age * 7 + i) * .55]);
    }
    const palette = k === 2 ? ['#c48066', '#ffc98d', '#b78ebe', '#8e5b82', '#ffedc5'] : ['#c59ae2', '#f8c892', '#ffddaa', '#a86ca6', '#e8d9ff'];
    line(ctx, pts, palette[i % 5] + (i % 4 ? 'b4' : 'ec'), i % 5 === 0 ? 1.35 : .65);
  };
  const glow = ctx.createRadialGradient(0, 0, r * .63, 0, 0, r * 2);
  glow.addColorStop(0, '#2c1a2122');
  glow.addColorStop(.52, '#dca187a8');
  glow.addColorStop(1, '#5b497400');
  ctx.save();
  ctx.scale(1, .28);
  ctx.fillStyle = glow;
  ctx.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
  ctx.restore();
  for (let i = 0; i < 16 + k * 2; i++) streak(i, false);
  ellipse(ctx, 0, 0, r * .91, r * .84, 0, '#0a0a13');
  const edge = ctx.createRadialGradient(-r * .1, -r * .05, r * .42, 0, 0, r * .92);
  edge.addColorStop(0, '#02040a');
  edge.addColorStop(.83, '#060810');
  edge.addColorStop(.96, k === 2 ? '#4e425c' : '#6c4a71');
  edge.addColorStop(1, '#e2af93');
  ellipse(ctx, 0, 0, r * .88, r * .84, 0, edge);
  for (let i = 0; i < 17 + k * 2; i++) streak(i, true);
  for (let i = 0; i < 12 + k * 2; i++) {
    const a = age * (1.8 + .6 * hash(i + 3)) + i * 2.399,
      r1 = r * (1.14 + .79 * hash(i + 13));
    ellipse(ctx, Math.cos(a) * r1, Math.sin(a) * r1 * .25, 1.3, .57, a * .2, '#ffe5be');
  }
  ctx.restore();
}
const assetRoot=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
let mortarImage;
function plasmaRock(){
 if(!mortarImage){mortarImage=new Image();mortarImage.src=assetRoot+'/fleet-weapons/batch/magma-orb.png';}
 return mortarImage.naturalWidth?mortarImage:null;
}
const elementColor={plasma:'amber',radiant:'amber',aqueous:'blue',refrigerant:'blue',ionic:'violet',gravity:'violet',shadow:'violet',metallic:'silver',mineral:'silver',aerial:'silver'};
function drawCapturedBody(ctx,p,r,rotation,s){
 const a=s.action;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(rotation);
 const magma=a.absorbedCardId?.includes('mortaio-magmatico')&&plasmaRock();
 if(magma){ctx.drawImage(magma,-r*1.25,-r*1.25,r*2.5,r*2.5);}
 else {sphere(ctx,{x:0,y:0},r,elementColor[a.absorbedElement]||'amber',rotation);}
 ctx.restore();
}
// Each fragment preserves the corresponding piece of the incoming shot's surface.
function tidalFragments(ctx,s,v,entry,wellPos,r){
 const count=s.tier===3?8:6;
 for(let i=0;i<count;i++){
  const a=i*TAU/count,b=(i+1)*TAU/count,mid=(a+b)*.5,lag=(i%3)*.055;
  const q=soft(clip((v-lag)/(1-lag))),spin=mid*.11+q*TAU*.68;
  const radius=(1-q)*Math.hypot(entry.x-wellPos.x,entry.y-wellPos.y);
  const angle=Math.atan2(entry.y-wellPos.y,entry.x-wellPos.x)+spin;
  const x=wellPos.x+Math.cos(angle)*radius+Math.cos(mid)*Math.sin(Math.PI*q)*18;
  const y=wellPos.y+Math.sin(angle)*radius*.75+Math.sin(mid)*Math.sin(Math.PI*q)*11;
  const scale=1-.93*q;if(q>.965)continue;
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(q*(i%2?1:-1)*.86);
  ctx.beginPath();ctx.moveTo(-2,1);ctx.lineTo(Math.cos(a)*r*1.32,Math.sin(a)*r*1.32);ctx.arc(0,0,r*1.32,a,b);ctx.closePath();ctx.clip();
  drawCapturedBody(ctx,{x:0,y:0},r,.7,s);ctx.restore();
 }
}
function collapsePulse(ctx,p,r,k,t){
 halo(ctx,p,r*2.15,k===3?'#d8a4ed':'#aaa9ec',.77);
 sphere(ctx,p,r,k===3?'violet':'silver',t*3);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-.30);const g=ctx.createRadialGradient(-r*.21,-r*.22,r*.02,0,0,r*.70);
 g.addColorStop(0,'#444058');g.addColorStop(.63,'#0e111e');g.addColorStop(.87,'#0c0b16');g.addColorStop(1,'#b999cf');ellipse(ctx,0,0,r*.68,r*.66,0,g);
 for(let i=0;i<5+k;i++){const a=i*2.399+t*3.1;ellipse(ctx,Math.cos(a)*r*.90,Math.sin(a)*r*.70,2.1,1.3,a,i%2?'#ffcb94':'#e7d4ee');}
 ctx.restore();
}
export function singularity(ctx,s,u){
 const {target,tier,texture,action,well:centre}=s;
 const radius=tier===3?36:31;
 if(action.type==='open'){well(ctx,centre,radius*soft(u/.46),u*2,tier);return;}
 if(action.type==='absorb'){
  const birth=.55+.45*soft(u/.27),swallow=soft((u-.52)/.36),size=radius*birth*(1+.18*swallow);
  refract(ctx,texture,centre,size*1.55,9+tier,u*2);well(ctx,centre,size,u*2,tier);
  const source=s.allyOrigin||s.origin,side=source.x<centre.x?-1:1,forward=source.y>centre.y?1:-1;
  const edge={x:clip(centre.x+side*(size+39),45,405),y:centre.y+forward*19};
  const bodyRadius=tier===3?24:21;
  if(u<.55){const v=soft(u/.55);const p=at(source,edge,v,-side*21);drawCapturedBody(ctx,p,bodyRadius*(.78+.22*v),v*.7,s);}
  else if(u<.89){tidalFragments(ctx,s,(u-.55)/.34,edge,centre,bodyRadius);}
  if(u>.70&&u<.95){const flare=Math.sin(Math.PI*(u-.70)/.25);halo(ctx,centre,size*1.28,'#ffb35f',.55*flare,.43);}
  return;
 }
 const hit=afterHit(u);
 if(u<.36){const close=soft(u/.36),size=radius*(1-.83*close);refract(ctx,texture,centre,size*1.60,9*(1-close),u*3);well(ctx,centre,size,2+u*5,tier);halo(ctx,centre,20+6*close,'#efd2ed',.65*close);}
 else if(hit<0){const v=soft((u-.36)/(.77-.36)),p=at(centre,target,v,tier===3?-26:19),r=(tier===3?22:18)*(.75+.25*Math.sin(Math.PI*v));refract(ctx,texture,p,r*1.42,5+tier,v*4);collapsePulse(ctx,p,r,tier,v);}
 else{
  const fade=1-hit;refract(ctx,texture,target,(20+tier*5)*fade,15*fade,hit*4);
  if(hit<.44)well(ctx,target,(20+4*tier)*(1-soft(hit/.44)),hit*4,tier);
  halo(ctx,target,(36+8*tier)*(1-.48*hit),'#dcbbe3',fade*.59,.60);
  for(let i=0;i<12+tier*2;i++){const a=i*2.399+hit*.72,rr=(17+hash(i)*41)*fade;const q={x:target.x+Math.cos(a)*rr,y:target.y+Math.sin(a)*rr*.68};ellipse(ctx,q.x,q.y,(1.6+hash(i)*1.6)*fade,1.2*fade,a,i%2?'#ebbd9d':'#b5bade');}
 }
}
export function blanket(ctx, coverage, strength, t, k) {
  const low = 54,
    high = 609,
    center = (low + high) / 2;
  const maxH = (high - low) * coverage / 200,
    half = maxH * strength;
  if (half < .2) return;
  const lo = center - half,
    hi = center + half;
  ctx.save();
  ctx.beginPath();
  ctx.rect(13, low, 424, high - low);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, lo, 0, hi);
  grad.addColorStop(0, '#15132655');
  grad.addColorStop(.08, '#161c38a0');
  grad.addColorStop(.46, k === 3 ? '#16122bc4' : '#141c35bb');
  grad.addColorStop(.9, '#27213aa3');
  grad.addColorStop(1, '#24233455');
  ctx.fillStyle = grad;
  ctx.fillRect(13, lo, 424, 2 * half);
  for (const sign of [-1, 1]) {
    const ed = center + half * sign;
    const pts = [];
    for (let j = 0; j <= 54; j++) {
      const x = 13 + j * 424 / 54;
      const yy = ed + Math.sin(j * .19 + t * 3.1 + sign) * 3.1 + Math.sin(j * .48 - t * 2) * 2.1;
      pts.push([x, yy]);
    }
    const veil = [...pts, ...pts.slice().reverse().map(([x, y]) => [x, y - sign * 7.7])];
    poly(ctx, veil, k === 3 ? '#b39dba36' : '#9aabc431');
    line(ctx, pts, k === 3 ? '#dac0aeac' : '#a2bdd8c7', 1.3);
    line(ctx, pts.map(([x, y]) => [x, y - sign * 3.4]), '#dad2df60', .72);
  }
  for (let i = 0; i < 8 + k; i++) {
    const x = hash(i + 214) * 450,
      y = mix(lo, hi, hash(i + 82)),
      pts = [];
    for (let j = 0; j < 17; j++) {
      const v = j / 16;
      pts.push([x - 44 + v * 88, y + Math.sin(v * 5 + i + t) * 3 + v * 4]);
    }
    line(ctx, pts, '#a8a0cc24', 1.1);
  }
  ctx.restore();
}
function telemetry(ctx, pos, count, k, t) {
  const p = {
    x: pos.x,
    y: pos.y
  };
  halo(ctx, p, 33, k ? '#cea4c9' : '#a6c4da', .43 + .32 * Math.sin(t * Math.PI), .67);
  for (const d of [-1, 1]) {
    line(ctx, [[p.x + d * 21, p.y + 9], [p.x + d * 23, p.y - 7], [p.x + d * 16, p.y - 12]], k ? '#dbc6a0' : '#bccede', 1.4);
  }
  ctx.save();
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const y = p.y + 19;
  ctx.fillStyle = '#13131ee8';
  ctx.fillRect(p.x - 27, y - 7, 54, 14);
  ctx.fillStyle = '#f9ebce';
  ctx.fillText('SCARTI ' + count, p.x, y);
  ctx.restore();
}
function convergence(ctx, from, b, t, col) {
  const pathAt = f => at(from, b, f, (from.x < 225 ? 1 : -1) * 41);
  const p = pathAt(t),
    pts = [];
  for (let j = 0; j <= 18; j++) {
    const q = pathAt(clip(t - (18 - j) * .009));
    pts.push([q.x, q.y]);
  }
  line(ctx, pts, col + '9c', 2.4);
  halo(ctx, p, 7, col, .8);
}
export function darkness(ctx, s, u) {
  const {
      target: b,
      tier: k,
      action: a
    } = s,
    hit = afterHit(u),
    amp = a.type === 'amplify';
  const prev = amp ? 100 : Math.max(0, a.coveragePercent - 33 - (a.coveragePercent === 100 ? 1 : 0));
  const coverage = mix(prev, a.coveragePercent, soft((u - .025) / .42));
  blanket(ctx, coverage, 1, u, k);
  for (const c of s.covered || []) {
    if (c.stage > (a.stage || 3)) continue;
    const edge = soft((u - .1) / .32) * (1 - .42 * soft((u - .72) / .28));
    ctx.save();
    ctx.globalAlpha *= edge * .84;
    const x = c.x,
      y = c.y,
      w = c.w * .78,
      h = c.h * .72;
    const pts = [[x - w / 2 + 3, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2 - 2, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2 + 3, y - h / 2]];
    poly(ctx, pts, '#1d173a44');
    line(ctx, pts, k === 3 ? '#dac0a7' : '#bdc9df', .9);
    ctx.restore();
  }
  if (amp) {
    for (const side of ['B', 'A']) {
      const p = s.piles[side],
        list = a.discards[side];
      if (side === 'B') {
        ctx.save();
        const img = s.discardFace;
        ctx.translate(p.x, p.y);
        ctx.transform(1, 0, -.17, .73, 0, 0);
        for (let j = 0; j < Math.min(4, list.length); j++) {
          ctx.fillStyle = '#292c3c';
          ctx.strokeStyle = '#9babb4';
          ctx.lineWidth = .85;
          ctx.fillRect(-15 + j, -18 - j * .9, 30, 37);
          ctx.strokeRect(-15 + j, -18 - j * .9, 30, 37);
        }
        if (img?.naturalWidth && list.length) ctx.drawImage(img, -13, -20, 29, 37);
        ctx.restore();
      }
      telemetry(ctx, p, list.length, side === 'A', u);
      if (a.projectileEmitted !== false && a.targetId && u > .32 && u < .72) convergence(ctx, p, b, soft((u - .32) / .4), side === 'A' ? '#d3b287' : '#bca8d7');
    }
  }
  if (!amp && a.projectileEmitted !== false && a.targetId && u > .20 && u < .74) {
    const p = {
        x: 225,
        y: 325
      },
      v = soft((u - .2) / .54);
    const track = at(p, b, v, -19);
    halo(ctx, track, 10 + 6 * (1 - v), '#bab6df', .45 * Math.sin(Math.PI * v), .34);
  }
  if (hit >= 0 && a.actualDamage > 0) {
    halo(ctx, b, 51, '#c0add0', .85 * (1 - hit), .62);
    for (let i = 0; i < 9 + k; i++) {
      const a = i * TAU / (9 + k),
        rad = (24 + 8 * hash(i)) * (1 - hit);
      line(ctx, [[b.x + Math.cos(a) * rad, b.y + Math.sin(a) * rad * .6], [b.x + Math.cos(a) * (rad + 3), b.y + Math.sin(a) * (rad + 3) * .6]], '#d6c1df' + Math.round(210 * (1 - hit)).toString(16).padStart(2, '0'), 1.4);
    }
  }
}
