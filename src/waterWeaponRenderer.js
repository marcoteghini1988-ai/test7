import {clamp01,seededUnit,weaponVisualSeed} from './weaponCinematicStyle.js';
const TAU=Math.PI*2;
const rgba=(rgb,a)=>`rgba(${rgb},${clamp01(a)})`;
// Closed liquid surfaces use source-over transparency and dark refraction edges.
// Foam and droplets belong to the current engine shot, never additional impacts.
function drop(ctx,x,y,r,alpha=1,stretch=1,angle=0){
 if(r<=0||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 const g=ctx.createRadialGradient(-r*.24,-r*.3,.05,0,0,r*1.15);
 g.addColorStop(0,rgba('229,253,255',alpha*.95));g.addColorStop(.28,rgba('143,221,236',alpha*.85));
 g.addColorStop(.7,rgba('36,126,155',alpha*.65));g.addColorStop(1,rgba('12,54,78',alpha*.35));
 ctx.beginPath();ctx.ellipse(0,0,r,r*stretch,0,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.restore();
}
function foam(ctx,x,y,r,alpha){
 ctx.beginPath();ctx.ellipse(x,y,r,r*.5,0,0,TAU);ctx.fillStyle=rgba('229,251,251',alpha);ctx.fill();
}
function bubble(ctx,x,y,r,alpha){
 ctx.beginPath();ctx.ellipse(x,y,r,r*.72,0,0,TAU);ctx.strokeStyle=rgba('10,79,104',alpha*.72);ctx.lineWidth=.7;ctx.stroke();
 ctx.beginPath();ctx.ellipse(x-r*.13,y-r*.15,r*.72,r*.47,-.2,Math.PI,TAU* .91);ctx.strokeStyle=rgba('225,254,255',alpha);ctx.lineWidth=.8;ctx.stroke();
}
export function waterWeaponFlightPoint(h,age,to){
 const t=clamp01(age/h.flightMs);if(t===1)return {x:to.x,y:to.y};
 const u=h.family==='abyss'?.16*t+.84*t**1.12:t;
 const dx=to.x-h.originX,dy=to.y-h.originY,n=Math.hypot(dx,dy)||1;
 const bend=h.family==='twin'?Math.sin(t*Math.PI)*(h.impactIndex%2?-1:1)*21:0;
 return {x:h.originX+dx*u-dy/n*bend,y:h.originY+dy*u+dx/n*bend};
}
function cylinder(ctx,h,age,reduced){
 const tier=h.tier,r=10.2+tier*.9,len=40+tier*4.5,phase=age*.014;
 // Back seam, translucent cylindrical body, and a continuous meniscus at the nose.
 const g=ctx.createLinearGradient(0,-r,0,r);
 g.addColorStop(0,'rgba(216,251,255,.9)');g.addColorStop(.17,'rgba(78,172,197,.58)');
 g.addColorStop(.44,'rgba(12,76,105,.68)');g.addColorStop(.66,'rgba(95,204,224,.48)');
 g.addColorStop(.88,'rgba(219,252,255,.88)');g.addColorStop(1,'rgba(14,66,88,.7)');
 const wobble=Math.sin(phase)*r*.12;
 ctx.beginPath();ctx.moveTo(-len,-r*.78);ctx.bezierCurveTo(-len*.62,-r*1.12+wobble,-len*.2,-r*.88-wobble,0,-r);
 ctx.bezierCurveTo(r*.55,-r*.7,r*.55,r*.7,0,r);
 ctx.bezierCurveTo(-len*.3,r*.9+wobble,-len*.7,r*1.12-wobble,-len,r*.78);ctx.bezierCurveTo(-len-r*.3,r*.45,-len-r*.3,-r*.45,-len,-r*.78);ctx.closePath();
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(159,235,246,.68)';ctx.lineWidth=.85;ctx.stroke();
 if(tier>=1)for(const s of [-1,1]){
  ctx.beginPath();ctx.moveTo(-len*.95,s*r*.72);
  ctx.bezierCurveTo(-len*.7,s*r*1.35+Math.sin(phase)*1.5,-len*.2,s*r*.6,1,s*r*.84);
  ctx.strokeStyle='rgba(195,248,254,.65)';ctx.lineWidth=tier===3?1.8:1;ctx.stroke();
 }
 if(tier>=2&&!reduced)for(let i=0;i<(tier===3?4:2);i++){
  const x=-len*(.26+i*.15),a=phase+i*1.7;
  ctx.beginPath();ctx.ellipse(x,Math.sin(a)*r*.2,r*.27,r*(.75+.1*Math.cos(a)),.15,0,TAU);
  ctx.strokeStyle=rgba(i%2?'121,211,228':'222,251,255',tier===3?.42:.3);ctx.lineWidth=1.1;ctx.stroke();
 }
 const seed=weaponVisualSeed(h);
 for(let i=0;i<(reduced?2:5+tier*3);i++){
  const u=(seededUnit(seed,i)+age*.0004)%1;
  bubble(ctx,-len*.9+u*len*.76,(seededUnit(seed,i+29)-.5)*r*1.2,1+seededUnit(seed,i+41)*(tier>=2?2.1:1.2),.62);
 }
 const face=ctx.createLinearGradient(-r*.4,0,r*.5,0);
 face.addColorStop(0,'rgba(12,80,113,.45)');face.addColorStop(.6,'rgba(135,219,236,.5)');face.addColorStop(1,'rgba(241,255,255,.85)');
 ctx.beginPath();ctx.ellipse(0,0,r*(h.who==='B'?.62:.34),r,0,0,TAU);ctx.fillStyle=face;ctx.fill();
 ctx.beginPath();ctx.ellipse(0,0,r*(h.who==='B'?.62:.34),r,0,-Math.PI*.44,Math.PI*.32);ctx.strokeStyle='rgba(226,254,255,.86)';ctx.lineWidth=1.1;ctx.stroke();
 if(!reduced)for(let i=0;i<5+tier;i++){
  const u=i/(4+tier);foam(ctx,-len*.85+u*len*.65,-r*(.83+.07*Math.sin(phase+i)),.55+(i%2)*.35,.46);
 }
 if(tier===3&&!reduced){
  // A second moving fold of WATER, not a crystalline solid or glowing ring.
  for(const s of [-1,1]){
   ctx.beginPath();ctx.moveTo(-len*.9,s*r*.75);ctx.bezierCurveTo(-len*.6,s*r*1.5,-len*.35,s*r*.28,0,s*r*.9);
   ctx.strokeStyle=rgba(s<0?'230,251,255':'121,210,225',.7);ctx.lineWidth=2.2;ctx.stroke();
  }
 }
}
function crest(ctx,h,age,reduced){
 const phase=age*.014,flip=h.impactIndex%2?-1:1;
 ctx.save();ctx.scale(1,flip);
 // A broad curled sheet with a hollow underside and a scalloped foamy lip.
 const g=ctx.createLinearGradient(-28,-15,9,18);
 g.addColorStop(0,'rgba(20,86,113,.45)');g.addColorStop(.38,'rgba(49,146,175,.75)');
 g.addColorStop(.65,'rgba(131,218,236,.62)');g.addColorStop(.85,'rgba(218,250,253,.9)');g.addColorStop(1,'rgba(32,103,132,.8)');
 ctx.beginPath();ctx.moveTo(-31,12);ctx.bezierCurveTo(-21,-9,-10,-22,5,-17);
 ctx.bezierCurveTo(17,-13,16,2,7,5);ctx.bezierCurveTo(10,-4,5,-10,0,-8);
 ctx.bezierCurveTo(-6,-4,-13,12,-24,18);ctx.quadraticCurveTo(-30,17,-31,12);ctx.closePath();ctx.fillStyle=g;ctx.fill();
 ctx.strokeStyle='rgba(178,240,248,.8)';ctx.lineWidth=.8;ctx.stroke();
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.moveTo(-29+j*2,12+j);ctx.bezierCurveTo(-21+j,1,-10,-13+j*3,2,-12+j*2);
  ctx.strokeStyle=rgba(j===1?'11,81,108':'162,233,246',.6-j*.1);ctx.lineWidth=1;ctx.stroke();
 }
 for(let i=0;i<(reduced?4:12);i++){
  const u=i/11,x=-27+u*36,y=12-31*Math.sin(u*Math.PI*.72);
  foam(ctx,x+Math.sin(phase+i)*.8,y,1+(i%3)*.4,.85);
 }
 if(!reduced)for(let i=0;i<5;i++)drop(ctx,-24-i*3,14+Math.sin(i+phase)*4,1.3,.65,1.5,.5);
 ctx.restore();
}
export function drawWaterWeaponFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<-(h.chargeMs||0)||age>=h.flightMs)return;
 ctx.save();ctx.globalCompositeOperation='source-over';
 if(age<0){
  // Only liquid entering from beyond the edge; no weapon model on the board.
  const q=clamp01(1+age/h.chargeMs);for(let i=0;i<(reduced?2:5);i++)drop(ctx,h.originX+(i-2)*3,h.originY,1+q*2,q*.55,1.7);
  ctx.restore();return;
 }
 const p=waterWeaponFlightPoint(h,age,to),prior=waterWeaponFlightPoint(h,Math.max(0,age-8),to),dx=p.x-prior.x,dy=p.y-prior.y;
 const angle=dx||dy?Math.atan2(dy,dx):Math.atan2(to.y-h.originY,to.x-h.originX),depth=.64+.43*clamp01(p.y/800);
 const seed=weaponVisualSeed(h),count=reduced?2:h.family==='abyss'?8+h.tier*3:10;
 for(let i=0;i<count;i++){
  const lag=20+i*9,q=waterWeaponFlightPoint(h,Math.max(0,age-lag),to),spread=(seededUnit(seed,i)-.5)*(5+i*.8),fade=(1-i/count)*.7;
  drop(ctx,q.x-Math.sin(angle)*spread,q.y+Math.cos(angle)*spread,(.7+seededUnit(seed,i+30)*1.4)*depth,fade,1.6,angle-Math.PI/2);
 }
 ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.scale(depth,depth);
 h.family==='abyss'?cylinder(ctx,h,age,reduced):crest(ctx,h,age,reduced);
 ctx.restore();
}
function crown(ctx,h,age,r,fade,reduced){
 const t=clamp01(age/h.impactMs),expand=1-Math.exp(-age/65),height=(9+h.tier*2.2)*Math.sin(Math.min(1,t*2.5)*Math.PI)*fade;
 const n=reduced?8:16+h.tier*3,outer=[];
 for(let i=0;i<=n;i++){
  const a=i/n*TAU,s=.88+.12*Math.sin(i*2.7+age*.012),x=Math.cos(a)*r*expand*s,y=Math.sin(a)*r*.36*expand-height*(.35+.65*(i%2));outer.push([x,y]);
 }
 const g=ctx.createLinearGradient(0,-height-r*.4,0,r*.35);
 g.addColorStop(0,rgba('222,252,255',fade*.8));g.addColorStop(.4,rgba('61,163,191',fade*.62));g.addColorStop(1,rgba('9,69,99',fade*.45));
 const lip=()=>{ctx.beginPath();ctx.moveTo(...outer[0]);for(let i=1;i<outer.length;i++){const a=outer[i-1],b=outer[i];ctx.quadraticCurveTo(...a,(a[0]+b[0])/2,(a[1]+b[1])/2);}ctx.quadraticCurveTo(...outer.at(-1),...outer[0]);};
 lip();
 for(let i=n;i>=0;i--){const a=i/n*TAU;ctx.lineTo(Math.cos(a)*r*.42*expand,Math.sin(a)*r*.15*expand);}ctx.closePath();ctx.fillStyle=g;ctx.fill();
 lip();ctx.strokeStyle=rgba('219,251,255',fade*.8);ctx.lineWidth=1.1;ctx.stroke();
 if(!reduced)for(let i=0;i<outer.length;i+=2)foam(ctx,outer[i][0],outer[i][1],.8+(i%3)*.3,fade*.7);
 if(!reduced&&h.tier>=2)for(let i=0;i<3+h.tier;i++){
  const a=(i/(3+h.tier)*TAU)+.4,x=Math.cos(a)*r*.7*expand,y=Math.sin(a)*r*.26*expand;
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x*1.3,y-height*1.3,x*1.5,y-height*.65);
  ctx.strokeStyle=rgba('180,236,247',fade*.6);ctx.lineWidth=1.8;ctx.stroke();
 }
}
function sheet(ctx,h,age,r,fade,reduced){
 const t=clamp01(age/h.impactMs),expand=1-Math.exp(-age/60),sign=h.impactIndex%2?-1:1;
 ctx.save();ctx.rotate(sign*.35);ctx.scale(sign,1);
 const g=ctx.createLinearGradient(-r,-r*.5,r,r*.3);
 g.addColorStop(0,rgba('12,80,108',fade*.5));g.addColorStop(.45,rgba('55,165,195',fade*.73));g.addColorStop(.8,rgba('188,241,251',fade*.82));g.addColorStop(1,rgba('239,255,255',fade*.9));
 ctx.beginPath();ctx.moveTo(-r*.45,5);ctx.bezierCurveTo(-r*.6,-r*.48*expand,r*.7,-r*.82*expand,r*1.04,-r*.2*expand);
 ctx.bezierCurveTo(r*.75,-r*.4*expand,r*.55,r*.17,r*.2,r*.25);ctx.quadraticCurveTo(-r*.35,r*.27,-r*.45,5);ctx.closePath();ctx.fillStyle=g;ctx.fill();
 for(let i=0;i<(reduced?4:12);i++){
  const u=i/11;foam(ctx,-r*.4+u*r*1.4,-Math.sin(u*Math.PI)*r*.57*expand+t*7,1.1+(i%2)*.5,fade*.85);
 }ctx.restore();
}
export function drawWaterWeaponContact(ctx,h,age,p,{reduced=false}={}){
 if(age<0||age>=h.impactMs)return;
 const fade=(1-age/h.impactMs)**1.4,r=Math.max(18,Math.min(32,p.radius||24)),seed=weaponVisualSeed(h),abyss=h.family==='abyss';
 ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='source-over';
 if(h.blocked){
  // The water folds over the Defense, with no hull wound, fireball or recoil.
  const s=1-Math.exp(-age/55);ctx.beginPath();ctx.ellipse(0,0,r*s,r*.52*s,0,0,TAU);ctx.strokeStyle=rgba('195,245,255',fade*.8);ctx.lineWidth=2.5;ctx.stroke();
  for(let i=0;i<(reduced?3:9);i++){const a=i/9*TAU;drop(ctx,Math.cos(a)*r*s,Math.sin(a)*r*.52*s+age*.009,1.5,fade*.65,1.4);}
  ctx.restore();return;
 }
 if(h.actualDamage<=0){for(let i=0;i<3;i++)drop(ctx,(i-1)*3,age*.004,1.3,fade*.65);ctx.restore();return;}
 abyss?crown(ctx,h,age,r,fade,reduced):sheet(ctx,h,age,r,fade,reduced);
 const count=reduced?3:abyss?13+h.tier*4:16;
 for(let i=0;i<count;i++){
  const a=seededUnit(seed,i+80)*TAU,s=.021+seededUnit(seed,i+110)*.048;
  const x=Math.cos(a)*age*s,y=Math.sin(a)*age*s*.32-age*(.025+seededUnit(seed,i+150)*.045)+age*age*.00007;
  drop(ctx,x,y,1+seededUnit(seed,i+180)*1.6,fade*.85,1.35,a);
 }
 // A faint, short-lived wet footprint; not a persistent status or terrain.
 ctx.beginPath();ctx.ellipse(0,4,r*.7,r*.19,0,0,TAU);ctx.fillStyle=rgba('57,141,166',fade*.16);ctx.fill();ctx.restore();
}
