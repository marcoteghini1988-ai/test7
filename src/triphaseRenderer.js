const TAU = Math.PI * 2;
const clip = x => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const fade = x => { const t = clip(x); return t * t * (3 - 2 * t); };
const blue = '#267dff', ice = '#78eaff', violet = '#b380ff', gold = '#ffbf78';

function stroke(ctx, pts, color, width, opacity = 1) {
  if (pts.length < 2 || opacity <= 0) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, opacity);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]);
  ctx.stroke(); ctx.restore();
}

function plasma(ctx, pts, color = ice, width = 2, opacity = 1) {
  stroke(ctx, pts, color, width * 5.4, opacity * .075);
  stroke(ctx, pts, color, width * 2.45, opacity * .39);
  stroke(ctx, pts, color, width, opacity);
  stroke(ctx, pts, '#efffff', Math.max(.55, width * .33), opacity * .94);
}

function light(ctx, x, y, rx, ry, color, opacity = 1) {
  if (rx <= 0 || ry <= 0 || opacity <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.globalAlpha *= clip(opacity);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color); g.addColorStop(.28, color + 'b8'); g.addColorStop(1, color + '00');
  ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
}

function ribbon(count, point) {
  return Array.from({length: count + 1}, (_, i) => point(i / count));
}

// Fixed knots with continuous electrical vibration. The bolt keeps its shape between frames.
function bolt(a, b, seed, amplitude, time, count = 10) {
  const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy) || 1;
  return ribbon(count, u => {
    const t = u * count;
    const jitter = Math.sin(t * 27.1 + seed) * .63 +
      Math.sin(t * 8.73 + seed * 1.63 + time * .004) * .37;
    const offset = Math.sin(Math.PI * u) * amplitude * jitter;
    return [a[0] + dx * u - dy / length * offset, a[1] + dy * u + dx / length * offset];
  });
}

function metal(ctx, shape, width, lit) {
  const g = ctx.createLinearGradient(-width, 0, width, 0);
  for (const [pos, color] of [[0,'#1b2432'],[.19,'#88533d'],[.34,'#f3a761'],
    [.44,'#432f2b'],[.63,'#302d39'],[.78,'#d78b5e'],[.86,'#fccea3'],[1,'#243444']]) g.addColorStop(pos,color);
  ctx.fillStyle = g; ctx.strokeStyle = '#141e2e'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(...shape[0]); for (const p of shape.slice(1)) ctx.lineTo(...p);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  stroke(ctx, shape.slice(0, 3), '#dae8ed', 1.2, .70);
  if (lit) plasma(ctx, [shape[1], shape[2]], ice, 1.7, lit);
}

function drawEmitter(ctx, p, q, time) {
  const {stage, tier} = p, spacing = 12 + stage * 3, spread = 1 + .25 * q;
  ctx.save(); ctx.scale(spread, 1); light(ctx,0,-38,55,78,blue,.45*q);
  const rails = stage === 3 ? [-1,0,1] : [-1,1];
  for (const side of rails) {
    const x = side * spacing, tip = (stage === 1 ? 64 : stage === 2 ? 88 : 72) + 10 * q - (side === 0 ? 14 : 0);
    metal(ctx,[[x-9,-10],[x-8,-tip+14],[x-3,-tip],[x+5,-tip-3],[x+9,-tip+9],[x+9,-8]],32,q);
    for(let i=0;i<3;i++) stroke(ctx,[[x-5,-27-i*9],[x+6,-30-i*9]],'#162234',2);
    light(ctx,x,-tip,8,11,ice,q*.9);
  }
  ctx.globalCompositeOperation = 'lighter';
  if(stage===1){
    for(let i=0;i<4;i++){
      const y=-18-i*10, spin=time*.006+i;
      plasma(ctx,ribbon(16,u=>[(u-.5)*43,y+Math.sin(u*Math.PI+spin)*6]),i%2?gold:ice,1.8,q);
    }
  } else if(stage===2) {
    for(let i=0;i<3+tier;i++) {
      const y=-23-i*10;
      plasma(ctx,bolt([-spacing+4,y],[spacing-4,y-8],17+i,5,time),i%2?ice:violet,1.6,q);
    }
  } else {
    for(let i=0;i<3;i++){
      const a=i*TAU/3+time*.003, x=25*Math.cos(a), y=-61+13*Math.sin(a);
      plasma(ctx,bolt([x,y],[0,-55],i*9,8,time),i===2?violet:ice,2.1,q);
    }
    light(ctx,0,-55,19,23,ice,q);
  }
  ctx.restore();
}

function induction(ctx, tier, time) {
  if (tier === 0) {
    const stem=bolt([0,47],[0,-29],12,9,time,12); plasma(ctx,stem,ice,3.8);
    for (const [i,sign] of [[3,-1],[7,1],[9,-1]]) {
      const [x,y]=stem[i];plasma(ctx,bolt([x,y],[sign*14,y+13],31+i,4,time,5),blue,1.35);
    }
  } else if (tier === 1) {
    for(const dir of [-1,1]) plasma(ctx,ribbon(34,u=>[
      dir*Math.sin(u*TAU*1.72+time*.006)*11*Math.sin(Math.PI*u),44-78*u]),dir<0?ice:blue,3.0);
    light(ctx,0,-24,8,15,ice,.8);
  } else {
    const legend=tier===3;
    for(const dir of [-1,1]){
      const rail=ribbon(32,u=>[dir*Math.sin(Math.PI*u)*(legend?17:13)+Math.sin(u*TAU+time*.003)*3,49-u*82]);
      plasma(ctx,rail,dir<0?blue:ice,2.7);
      if(legend)for(let k=0;k<3;k++){
        const y=k*13, w=15+6*k;
        plasma(ctx,[[dir*6,y-15],[dir*w,y+4],[dir*(w+6),y+17],[dir*8,y+5]],k===1?violet:ice,2.05);
      }
    }
    for(let k=0;k<5;k++) {
      const y=-17+k*11,w=11*Math.sin((k+1)*Math.PI/7);
      plasma(ctx,[[ -w,y+4],[0,y-3],[w,y-1]],legend?violet:gold,1.5);
    }
    plasma(ctx,bolt([0,28],[0,-39],22,5,time),ice,3.1);
  }
  light(ctx,0,-25,10,19,ice,.77);
}

function railPair(ctx, tier, time, chained) {
  const wide=chained?1.32:1;
  const outward=(u,sgn)=>{
    const envelope=Math.sin(Math.PI*u)**.52;
    const cross=tier===2?Math.cos(u*Math.PI*1.72):1;
    return sgn*envelope*cross*wide*(17+3*tier)+Math.sin(7*u+time*.002)*2.5;
  };
  for (const s of [-1,1]) {
    const rail=ribbon(35,u=>[outward(u,s),69-119*u]);
    plasma(ctx,rail,s<0?blue:ice,3.2);
    if(tier===3) {
      const blade=[[s*9,-34],[s*30,-18],[s*40,6],[s*20,0],[s*31,27],[s*9,13]];
      plasma(ctx,blade,s<0?violet:'#ffb6fa',2.4);
    }
  }
  for(let i=0;i<6;i++) {
    const u=.13+.135*i,y=69-u*119;
    plasma(ctx,bolt([outward(u,-1),y],[outward(u,1),y-6],63+i,5,time,7),i%2?violet:ice,1.8);
  }
  if(chained)plasma(ctx,bolt([0,63],[0,-51],91,5,time,12),gold,2.5);
  light(ctx,0,-46,16,15,ice,.86);
}

function crown(ctx, tier, time, chained) {
  const legend=tier===3,radius=(legend?32:25)*(chained?1.2:1);
  light(ctx,0,0,radius*1.65,radius*1.35,legend?violet:blue,.45);
  for(let i=0;i<3;i++){
    const a=time*.0033+i*TAU/3;
    const spin=ribbon(34,u=>{
      const r=radius*(.12+.91*Math.sin(Math.PI*u)**.68);
      const angle=a+u*(legend?3.7:2.7);
      return [Math.cos(angle)*r,Math.sin(angle)*r*.77+27*(1-u)-17*u];
    });
    plasma(ctx,spin,[ice,legend?'#ec9bff':blue,legend?violet:ice][i],legend?3.1:3.4);
    const end=spin[17]; light(ctx,...end,5,8,ice,.85);
    if(legend) {
      const halo=ribbon(26,u=>{
        const angle=a+u*1.63, r=radius*(1.17-.22*u);
        return [r*Math.cos(angle),r*.64*Math.sin(angle)+12*(1-u)];
      });
      plasma(ctx,halo,i===1?gold:violet,2.2);
    }
  }
  plasma(ctx,bolt([0,25],[0,-28],116,5,time),ice,3);
  light(ctx,0,-3,13,22,'#ddffff',.95);
}

function contact(ctx, profile, u, time, chained, protectedHit) {
  const {stage,tier}=profile, legend=tier===3;
  const grow=1-(1-u)**3, alpha=(1-u)**.9;
  ctx.save(); ctx.globalAlpha*=alpha; ctx.globalCompositeOperation='lighter';
  if(protectedHit) {
    const w=20+30*grow;
    for(let i=0;i<3;i++)plasma(ctx,ribbon(18,t=>[(t-.5)*w*1.6,
      -Math.sin(t*Math.PI)*(14+i*4)+i*4+grow*15]),i===1?gold:ice,1.7);
    ctx.restore(); return;
  }
  const radius=(stage===1?34:stage===2?47:57)+(tier*5)+(chained?12:0);
  light(ctx,0,2,radius*1.07,radius*.65,blue,.48*(1-u));
  light(ctx,0,-1,18*(1-u)+5,14*(1-u)+4,'#e1ffff',.95);
  if(stage===1) {
    for(let i=0;i<4+tier;i++) {
      const a=TAU*i/(4+tier)+.3, reach=radius*grow*(.72+.28*Math.sin(i*37)**2);
      const tip=[Math.cos(a)*reach,Math.sin(a)*reach*.68];
      const main=bolt([0,0],tip,17+i,8,time);
      plasma(ctx,main,i%3?ice:legend?violet:gold,2.3);
      if(tier>0){const [x,y]=main[5];plasma(ctx,bolt([x,y],[x+Math.sin(a)*11,y-Math.cos(a)*10],i+12,3,time,5),blue,1.2);}
    }
  } else if(stage===2) {
    for(const s of [-1,1]){
      const end=[s*radius*grow,7*grow];
      const track=bolt([s*4,0],end,6+s,9,time,11);plasma(ctx,track,ice,3);
      for(let j=2;j<=9;j+=2){
        const [x,y]=track[j];const yy=(j%4?1:-1)*(8+13*grow);
        plasma(ctx,bolt([x,y],[x+s*6,y+yy],j,4,time,5),legend?violet:blue,1.7);
      }
      if(chained)plasma(ctx,bolt([0,-3],[s*radius*.65*grow,-20*grow],33+s,7,time),gold,1.9);
    }
  } else {
    for(let arm=0;arm<3;arm++){
      const a=TAU*arm/3-.5;
      const sweep=ribbon(26,v=>{
        const r=radius*grow*(.14+.88*v), angle=a+v*(legend?2.45:1.75)+u*.45;
        return [Math.cos(angle)*r,Math.sin(angle)*r*.72];
      });
      plasma(ctx,sweep,[ice,legend?violet:blue,legend?gold:ice][arm],3.1);
      for(let k=10;k<=24;k+=7){
        const [x,y]=sweep[k];plasma(ctx,bolt([x,y],[x*1.27,y*1.31-3],20+k,5,time),ice,1.4);
      }
    }
  }
  ctx.restore();
}

export function drawTriphaseFeed(ctx, source, port, progress, chained, reduced) {
  if(!source || progress<0 || progress>1)return;
  const color=chained?gold:ice, u=fade(progress), blend=Math.sin(progress*Math.PI);
  const dx=port.x-source.x,dy=port.y-source.y;
  const point=t=>[source.x+dx*t+Math.sin(t*Math.PI)*(dx>0?13:-13),source.y+dy*t];
  ctx.save();ctx.globalCompositeOperation='lighter';
  const dim=reduced ? .52 : 1;
  light(ctx,source.x,source.y,27,34,color,blend*.55*dim);
  for(let i=0;i<(chained?3:1);i++){
    const t=clip(u-i*.085),[x,y]=point(t);
    const trace=ribbon(12,k=>point(clip(t-(1-k)*.15)));
    plasma(ctx,trace,i===1?violet:color,chained?2.1:1.5,blend*dim);
    light(ctx,x,y,6,9,ice,blend*dim);
  }
  if(chained){
    const w=8+8*u, y=source.y;
    for(const s of [-1,1])plasma(ctx,[[source.x+s*(w+6),y-14],[source.x+s*w,y-7],
      [source.x+s*w,y+7],[source.x+s*(w+6),y+14]],s<0?gold:ice,2,blend*dim);
  }
  ctx.restore();
}

export function drawTriphase(ctx, path, age, reduced=false) {
  const {from,to,profile,shot}=path, {stage,tier,chargeMs,flightMs,impactMs}=profile;
  if(age < -chargeMs || age >= flightMs+impactMs)return;
  const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),angle=Math.atan2(dx,-dy);
  const chained=shot.triphaseChained, t=clip(age/flightMs);
  ctx.save();ctx.translate(from.x,from.y);ctx.rotate(angle);
  if(reduced)ctx.globalAlpha*=.73;
  const time=reduced?0:age;
  if(age<260){
    const q=age<0?fade((age+chargeMs)/chargeMs):1-fade(age/260);
    ctx.save();ctx.globalAlpha*=q;drawEmitter(ctx,profile,q,time);ctx.restore();
  }
  if(reduced && age>=0 && age<flightMs) {
    // Keep the stage's silhouette at the launch port. The target still lights at contact time.
    ctx.translate(0,-Math.min(96,len*.2));ctx.scale(.78,.78);
    ctx.globalAlpha*=Math.sin(Math.PI*t)*.85;ctx.globalCompositeOperation='lighter';
    if(stage===1)induction(ctx,tier,0);
    else if(stage===2)railPair(ctx,tier,0,chained);
    else crown(ctx,tier,0,chained);
  } else if(age>=0 && age<flightMs){
    const head=stage===1?t*(.58+.42*t):stage===2?t*(.77+.23*t):fade(t)*.77+t*.23;
    const amplitude=(stage===2?8:stage===3?15:5)*(from.x<225?1:-1);
    const along=u=>[amplitude*Math.sin(Math.PI*u),-len*u];
    const [x,y]=along(head); const scale=mix(.76+from.y/1500,.76+to.y/1500,head);
    const wakeLength=Math.min(head,(stage===3?.26:stage===2?.37:.25));
    ctx.globalCompositeOperation='lighter';
    for(let j=0;j<(stage===3?3:2);j++){
      const tail=ribbon(30,u=>{
        const a=head-wakeLength*(1-u),[xx,yy]=along(a);
        const swing=stage===3?Math.sin(u*7+j*2.1+time*.005)*(1-u)*17:
          (j?1:-1)*Math.sin(u*Math.PI)*(stage===2?13:5);
        return [xx+scale*swing,yy];
      });
      plasma(ctx,tail,j===2?violet:j===1?blue:ice,j===0?2.9:1.7,.50);
    }
    ctx.translate(x,y);ctx.scale(scale,scale);
    light(ctx,0,0,stage===3?43:26,stage===3?37:52,blue,.48);
    if(stage===1)induction(ctx,tier,time);
    else if(stage===2)railPair(ctx,tier,time,chained);
    else crown(ctx,tier,time,chained);
  } else if(age>=flightMs){
    ctx.translate(0,-len);
    contact(ctx,profile,(age-flightMs)/impactMs,time,chained,shot.defenseBlocked||shot.actualDamage===0);
  }
  ctx.restore();
}
