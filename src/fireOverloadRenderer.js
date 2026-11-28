import {judgmentLine as line,judgmentGlow as glow} from './judgmentTemporalRenderer.js';
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n));
export function overloadFlightPoint(hit,age,to){
 const t=clamp(age/hit.flightMs),arc=hit.kind==='howitzer'?Math.sin(t*Math.PI):0;
 return {x:hit.originX+(to.x-hit.originX)*t+arc*(hit.who==='A'?-54:54),
  y:hit.originY+(to.y-hit.originY)*t+(hit.who==='A'?-1:1)*arc*52};
}
export function drawOverloadFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<0||age>h.flightMs)return;
 const p=overloadFlightPoint(h,age,to),previous=overloadFlightPoint(h,age-25,to),angle=Math.atan2(p.y-previous.y,p.x-previous.x);
 if(reduced){glow(ctx,p,9,'#ffb05c',.4);return;}
 const points=Array.from({length:36},(_,i)=>overloadFlightPoint(h,Math.max(0,age-i*(h.kind==='howitzer'?8:5)),to)).reverse();
 line(ctx,points,'#e64b05',h.kind==='binary'?11:6,.17);line(ctx,points,'#ff9d25',h.kind==='binary'?3.8:2,.75);
 if(h.kind==='howitzer'){
  for(let i=0;i<h.tier*3;i++){const q=points[Math.max(0,points.length-4-i*2)];glow(ctx,{x:q.x+Math.sin(i*3.7+age*.015)*5,y:q.y},2,'#ffae43',.4);}
  glow(ctx,p,22,'#ff7f19',.28);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);
  const g=ctx.createLinearGradient(-12,0,12,0);g.addColorStop(0,'#b43d08');g.addColorStop(.4,'#ffb03c');g.addColorStop(.75,'#fff0b0');g.addColorStop(1,'#ffbd43');
  ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,12,6.6,0,0,TAU);ctx.fill();
  ctx.strokeStyle=h.tier===1?'#a57446':'#e2edf1';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(-2,0,2.5,6.5,0,0,TAU);ctx.stroke();
  if(h.tier>=2){ctx.rotate(age*.008);ctx.strokeStyle=h.tier===3?'#b9f2ff':'#d4e4ee';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(0,0,16,8,0,0,TAU);ctx.stroke();}
  ctx.restore();return;
 }
 const dx=to.x-h.originX,dy=to.y-h.originY,norm=Math.hypot(dx,dy)||1,nx=-dy/norm,ny=dx/norm;
 // I filamenti appartengono allo stesso impulso e convergono nella stessa testa.
 const strands=h.kind==='binary'?2:h.tier===3?4:2;
 for(let strand=0;strand<strands;strand++){
  const braid=points.map((q,i)=>{const u=i/(points.length-1),r=Math.sin(u*Math.PI)*(h.kind==='binary'?9:4),wave=Math.sin(u*16-age*.012+strand*TAU/strands)*r;return{x:q.x+nx*wave,y:q.y+ny*wave};});
  line(ctx,braid,strand%2?'#ffd575':'#fff0bc',h.kind==='binary'?1.65:.65,.85);
 }
 glow(ctx,p,h.kind==='binary'?18:10,'#ffb64d',.55);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);
 ctx.fillStyle='#fff2c6';ctx.beginPath();ctx.ellipse(0,0,h.kind==='binary'?14:10,h.kind==='binary'?4:1.8,0,0,TAU);ctx.fill();ctx.restore();
}
export function drawOverloadContact(ctx,h,age,p,{reduced=false}={}){
 if(age<0||age>=1000)return;const f=Math.exp(-age/(h.kind==='howitzer'?260:190));
 if(h.blocked){ctx.save();ctx.globalAlpha*=f;ctx.strokeStyle='#98dcff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,30,22,0,0,TAU);ctx.stroke();ctx.restore();glow(ctx,p,19,'#b9e8ff',f*.35);return;}
 if(!(h.actualDamage>0)){glow(ctx,p,6,'#ffc175',f*.2);return;}
 const heavy=h.kind==='howitzer',radius=heavy?42+h.tier*2:h.kind==='binary'?37:22;
 glow(ctx,p,radius,'#ff760c',f*.56);glow(ctx,p,10,'#fff2b8',f);
 const count=reduced?4:(heavy?22:h.kind==='binary'?18:9)+h.tier*2;
 for(let i=0;i<count;i++){
  const a=i*2.399,r=8+age*(heavy?.10:.075)*(1+(i%4)*.18),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r*.58+age*age*.000025;
  line(ctx,[{x,y},{x:x+Math.cos(a)*(heavy?4:3),y:y+Math.sin(a)*2}],i%3?'#ffb553':'#fff0b2',heavy?1.6:.9,f);
 }
 if(heavy||h.kind==='binary'){
  ctx.save();ctx.globalAlpha*=f*.7;ctx.strokeStyle=h.tier===3?'#fff0c0':'#ffad47';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(p.x,p.y,9+age*.065,5+age*.025,0,0,TAU);ctx.stroke();ctx.restore();
 }
}
export function drawOverloadTransfer(ctx,from,to,age,duration,{heal=false,tier=3,reduced=false}={}){
 if(age<0||age>=duration)return;const t=age/duration,dx=to.x-from.x,dy=to.y-from.y,norm=Math.hypot(dx,dy)||1,nx=-dy/norm,ny=dx/norm,color=heal?'#8cf2d1':'#ffc16c';
 const at=u=>({x:from.x+dx*u+nx*Math.sin(u*Math.PI)*24,y:from.y+dy*u+ny*Math.sin(u*Math.PI)*24});
 const points=Array.from({length:22},(_,i)=>at(clamp(t-i*.012))).reverse();
 line(ctx,points,color,reduced?1:2,.65);glow(ctx,at(t),reduced?5:8,color,.4);
 if(!reduced&&tier===3)line(ctx,points.map((p,i)=>({x:p.x+nx*Math.sin(i*.65+age*.025)*2,y:p.y+ny*Math.sin(i*.65+age*.025)*2})),'#fff0c2',.7,.7);
}
