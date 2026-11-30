import {clamp01} from './weaponCinematicStyle.js';
const TAU=Math.PI*2;
const line=(c,points,color,width)=>{c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=color;c.lineWidth=width;c.stroke();};
export function coreTargetingFlightPoint(h,age,to){
 const t=clamp01(age/h.flightMs);if(t===1)return {x:to.x,y:to.y};
 const u=h.family==='core'?.16*t+.84*t**1.22:.05*t+.95*t**.82;
 return {x:h.originX+(to.x-h.originX)*u,y:h.originY+(to.y-h.originY)*u};
}
export function drawCoreTargetingFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<-(h.chargeMs||0)||age>=h.flightMs)return;
 const core=h.family==='core',at=coreTargetingFlightPoint(h,Math.max(0,age),to),angle=Math.atan2(to.y-h.originY,to.x-h.originX);
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(at.x,at.y);ctx.rotate(angle);
 if(age<0){const q=clamp01(1+age/h.chargeMs);ctx.beginPath();ctx.ellipse(0,0,8+q*14,5+q*9,0,0,TAU);ctx.strokeStyle=`rgba(255,154,35,${q*.4})`;ctx.lineWidth=1.5;ctx.stroke();ctx.restore();return;}
 const depth=.55+.55*clamp01(at.y/800),boost=h.boosted?1.12:1,r=(core?8+h.tier*1.2:4.3+h.tier*.65)*depth*boost;
 if(core){
  const length=(reduced?23:38+h.tier*8)*depth;
  for(let i=0;i<(reduced?1:2+h.tier);i++){
   const y=(i-(1+h.tier)/2)*r*.42,wave=reduced?0:Math.sin(age*.025+i*1.9)*r*.45;
   ctx.beginPath();ctx.moveTo(-length,y*.3);ctx.bezierCurveTo(-length*.6,y+wave,-r*1.2,y-r*.7,0,-r*.2);ctx.bezierCurveTo(-r*2,y+r*.7,-length*.6,y-wave,-length,y*.3);
   ctx.fillStyle=`rgba(255,${85+i*22},13,${.24+.08*i})`;ctx.fill();
  }
  const glow=ctx.createRadialGradient(-r*.25,-r*.25,0,0,0,r*2.4);glow.addColorStop(0,'rgba(255,238,132,.85)');glow.addColorStop(.4,'rgba(255,121,22,.5)');glow.addColorStop(1,'rgba(255,65,5,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r*2.4,0,TAU);ctx.fill();
  const body=ctx.createRadialGradient(-r*.32,-r*.38,r*.03,0,0,r);body.addColorStop(0,'#fffbd9');body.addColorStop(.3,'#ffec7b');body.addColorStop(.65,'#ff9b19');body.addColorStop(1,'#c73908');ctx.fillStyle=body;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
  if(!reduced)for(let i=0;i<3+h.tier*2;i++){const a=i*TAU/(3+h.tier*2)+age*.0025;line(ctx,[{x:Math.cos(a)*r*.93,y:Math.sin(a)*r*.93},{x:Math.cos(a+.25)*r*.58,y:Math.sin(a+.25)*r*.58},{x:Math.cos(a-.15)*r*.25,y:Math.sin(a-.15)*r*.25}],i%2?'rgba(255,252,191,.9)':'rgba(255,178,43,.85)',.7+h.tier*.12);}
 }else{
  const length=(31+h.tier*7)*depth,width=r*(h.boosted?1.1:1),tip=r*1.9;
  const body=ctx.createLinearGradient(-length,0,tip,0);body.addColorStop(0,'rgba(255,81,9,0)');body.addColorStop(.45,'rgba(255,128,20,.65)');body.addColorStop(.8,'#ffe885');body.addColorStop(1,'#fffbe0');
  ctx.beginPath();ctx.moveTo(-length,0);ctx.bezierCurveTo(-length*.45,-width*1.7,-r,-width,tip,0);ctx.bezierCurveTo(-r,width,-length*.45,width*1.7,-length,0);ctx.fillStyle=body;ctx.fill();
  for(const side of [-1,1]){const points=[];for(let i=0;i<=24;i++){const t=i/24;points.push({x:-length+(length+tip)*t,y:Math.sin(t*Math.PI*2-age*.025)*Math.sin(t*Math.PI)*width*side*(reduced?.45:1.25)});}line(ctx,points,'rgba(255,150,25,.9)',reduced?1:1.4+h.tier*.25);}
  if(!reduced&&h.tier>=2)line(ctx,[{x:-length*.65,y:0},{x:-r*2,y:Math.sin(age*.018)*r*.3},{x:tip,y:0}],'rgba(255,245,177,.7)',1.1);
 }
 ctx.restore();
}
export function drawCoreTargetingContact(ctx,h,age,p,{reduced=false}={}){
 if(age<0||age>=h.impactMs)return;
 const t=age/h.impactMs,fade=(1-t)**1.8,core=h.family==='core',r=Math.max(15,Math.min(32,p.radius||24));
 ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='lighter';
 if(h.blocked){ctx.beginPath();ctx.ellipse(0,0,r*(.65+t*.65),r*(.35+t*.28),0,0,TAU);ctx.strokeStyle=`rgba(130,231,255,${fade})`;ctx.lineWidth=2;ctx.stroke();ctx.restore();return;}
 if(h.actualDamage<=0){ctx.beginPath();ctx.arc(0,0,2.5,0,TAU);ctx.fillStyle=`rgba(255,204,126,${fade*.35})`;ctx.fill();ctx.restore();return;}
 const g=ctx.createRadialGradient(0,0,0,0,0,r*(core?1.15:.7));g.addColorStop(0,`rgba(255,244,183,${fade})`);g.addColorStop(.3,`rgba(255,166,35,${fade*.8})`);g.addColorStop(1,'rgba(255,66,5,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r*(core?1.15:.7),r*(core?.78:.35),0,0,TAU);ctx.fill();
 if(core){
  const waves=reduced?1:1+h.tier;for(let i=0;i<waves;i++){const q=clamp01((age-i*42)/330);if(age<i*42||q>=1)continue;ctx.beginPath();ctx.ellipse(0,0,r*(.2+q*.95),r*(.12+q*.55),0,0,TAU);ctx.strokeStyle=`rgba(255,${180+i*12},65,${(1-q)*fade*.7})`;ctx.lineWidth=2-q;ctx.stroke();}
 }else{const direction=h.who==='A'?-1:1;for(let i=0;i<(reduced?2:5+h.tier);i++){const x=(i-(4+h.tier)/2)*r*.15;line(ctx,[{x:0,y:0},{x:x*.5,y:direction*r*t*.4},{x,y:direction*r*(.15+t*.8)}],`rgba(255,${190+i*5},70,${fade})`,1.5);}}
 if(!reduced){const n=core?7+h.tier*4:5+h.tier*2;for(let i=0;i<n;i++){const a=i*2.399,dist=r*(.15+t*(core?1.5:.85)),x=Math.cos(a)*dist,y=Math.sin(a)*dist*(core?.6:.35)-t*r*.2;line(ctx,[{x:x*.72,y:y*.72},{x,y}],`rgba(255,${130+i%4*25},30,${fade})`,Math.max(.6,1.7*(1-t)));}}
 ctx.restore();
}
