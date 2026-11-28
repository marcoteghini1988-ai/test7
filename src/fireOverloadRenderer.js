import {judgmentLine as line,judgmentGlow as glow} from './judgmentTemporalRenderer.js';
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),finish=['#d3a274','#dde6ec','#c9efff'];
function ellipse(ctx,p,rx,ry,color,alpha=1,rotation=0){
 ctx.save();ctx.globalAlpha*=Math.max(0,alpha);ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,rotation,0,TAU);ctx.fill();ctx.restore();
}
function polygon(ctx,points,color,alpha=1,edge){
 ctx.save();ctx.globalAlpha*=Math.max(0,alpha);ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.8;ctx.stroke();}ctx.restore();
}
function plasma(ctx,p,rx,ry,alpha=1){
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(rx,ry);ctx.globalAlpha*=alpha;
 const g=ctx.createRadialGradient(-.22,-.2,.04,0,0,1.18);
 g.addColorStop(0,'#ffffe9');g.addColorStop(.17,'#fff2af');g.addColorStop(.38,'#ffc347');g.addColorStop(.67,'#ef5a14dd');g.addColorStop(.86,'#a9220655');g.addColorStop(1,'#84140000');
 ctx.fillStyle=g;ctx.fillRect(-1.2,-1.2,2.4,2.4);ctx.restore();
}
function flame(ctx,p,angle,length,width,fade){
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.globalAlpha*=Math.max(0,fade);
 const g=ctx.createLinearGradient(0,0,length,0);g.addColorStop(0,'#fff2bf');g.addColorStop(.3,'#ffd66ddd');g.addColorStop(.68,'#ff7018aa');g.addColorStop(1,'#ec360000');
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-4,width*.35);ctx.bezierCurveTo(length*.2,-width,length*.55,width*.9,length,0);ctx.bezierCurveTo(length*.6,-width*.22,length*.25,width,-4,width*.35);ctx.fill();
 line(ctx,[{x:0,y:0},{x:length*.3,y:-width*.1},{x:length*.72,y:0}],'#ffe5a0',1.4,.7);ctx.restore();
}
export function overloadFlightPoint(hit,age,to){
 const t=clamp(age/hit.flightMs),progress=hit.kind==='coupler'?Math.pow(t,.78):t,arc=hit.kind==='howitzer'?Math.sin(t*Math.PI):0;
 return {x:hit.originX+(to.x-hit.originX)*progress+arc*(hit.who==='A'?-108:108),
  y:hit.originY+(to.y-hit.originY)*progress+(hit.who==='A'?-1:1)*arc*74};
}
function flightBasis(h,age,to){
 const p=overloadFlightPoint(h,age,to),previous=overloadFlightPoint(h,Math.max(0,age-12),to),dx=p.x-previous.x,dy=p.y-previous.y;
 return {p,angle:dx||dy?Math.atan2(dy,dx):Math.atan2(to.y-h.originY,to.x-h.originX),scale:.72+.46*clamp(p.y/800),t:clamp(age/h.flightMs)};
}
// One compound mass: two broad counter-rotating plasma lobes, one contact.
function binaryFlight(ctx,h,age,to,v){
 const power=h.stage===5?1.25:h.stage===3?1.08:.9;
 const tail=Array.from({length:38},(_,i)=>overloadFlightPoint(h,Math.max(0,age-i*8),to)).reverse();
 line(ctx,tail,'#a52e07',16*power,.13);line(ctx,tail,'#ff7215',6*power,.6);
 const nx=-Math.sin(v.angle),ny=Math.cos(v.angle);
 for(let lobe=0;lobe<2;lobe++){
  const ribbon=tail.map((q,i)=>{const u=i/37,r=(10+11*u)*power*Math.sin(u*Math.PI*.8),wave=Math.sin(u*12-age*.009+lobe*Math.PI)*r;return{x:q.x+nx*wave,y:q.y+ny*wave};});
  line(ctx,ribbon,lobe?'#ffaf39':'#ff6b15',7*power,.65);line(ctx,ribbon,lobe?'#fff5c5':'#ffd164',2*power,.95);
 }
 ctx.save();ctx.translate(v.p.x,v.p.y);ctx.rotate(v.angle);ctx.scale(v.scale*power,v.scale*power);
 const split=10+10*(1-v.t),pulse=1+.07*Math.sin(age*.026);glow(ctx,{x:0,y:0},42,'#ff6b14',.26);
 for(const side of [-1,1]){
  plasma(ctx,{x:-4,y:side*split*.64},28*pulse,13,.9);
  plasma(ctx,{x:3,y:side*split*.42},18,6.4,.85);
  line(ctx,[{x:-29,y:side*split},{x:-12,y:side*split*.6},{x:21,y:0}],'#fff1b0',2.4,.95);
 }
 plasma(ctx,{x:18,y:0},12,6,.95);
 if(h.stage===5){ctx.strokeStyle='#ffe7a1';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(3,0,7,23,0,0,TAU);ctx.stroke();}
 ctx.restore();
}
// A fast, long thermal needle. Returns require actual recharge/heal events.
function couplerFlight(ctx,h,age,to,v){
 const trail=Array.from({length:25},(_,i)=>overloadFlightPoint(h,Math.max(0,age-i*4),to)).reverse();
 line(ctx,trail,'#ff7b2d',1.6,.75);line(ctx,trail,'#fff0ba',.5,.9);
 ctx.save();ctx.translate(v.p.x,v.p.y);ctx.rotate(v.angle);ctx.scale(v.scale,v.scale);glow(ctx,{x:9,y:0},15,'#ff8a21',.32);
 polygon(ctx,[{x:34,y:0},{x:-27,y:-3.2},{x:-14,y:0},{x:-27,y:3.2}],'#ff932a',1,'#fff1c9');
 line(ctx,[{x:-16,y:0},{x:31,y:0}],'#fff7dd',1.3,1);
 if(h.tier===2){
  line(ctx,[{x:-22,y:-7},{x:-8,y:-2},{x:13,y:0}],'#dce7eb',1.2,.95);
  line(ctx,[{x:-22,y:7},{x:-8,y:2},{x:13,y:0}],'#ffb86a',1.1,.9);
 }else{
  const spin=Math.sin(age*.019)*6;
  polygon(ctx,[{x:-24,y:-9},{x:5,y:-3},{x:20,y:0},{x:-9,y:-2}], '#d2edff',.8,'#fff7de');
  polygon(ctx,[{x:-24,y:9},{x:5,y:3},{x:20,y:0},{x:-9,y:2}], '#f3c8e0',.7,'#ffdb9c');
  line(ctx,[{x:-30,y:spin},{x:-4,y:-spin*.6},{x:24,y:0}],'#ffd897',1.1,.95);
 }
 ctx.restore();
}
// A solid shell in a high ballistic arc: smoke, jacket and physical fins.
function howitzerFlight(ctx,h,age,to,v){
 for(let i=1;i<15;i++){
  const q=overloadFlightPoint(h,Math.max(0,age-i*14),to),a=(1-i/15)*.19;
  glow(ctx,{x:q.x+Math.sin(i*2.1)*5,y:q.y+Math.cos(i*1.4)*4},9+i*.9,'#18212b',a);
 }
 const tail=Array.from({length:23},(_,i)=>overloadFlightPoint(h,Math.max(0,age-i*7),to)).reverse();
 line(ctx,tail,'#e25512',3.3,.62);line(ctx,tail.slice(-10),'#ffc864',1.1,.85);
 ctx.save();ctx.translate(v.p.x,v.p.y);ctx.rotate(v.angle);ctx.scale(v.scale,v.scale);glow(ctx,{x:-9,y:0},26,'#f66c18',.3);
 const g=ctx.createLinearGradient(0,-12,0,12);g.addColorStop(0,'#51190e');g.addColorStop(.2,'#c15f22');g.addColorStop(.42,'#fff1b9');g.addColorStop(.65,'#bd4818');g.addColorStop(1,'#381410');
 ellipse(ctx,{x:0,y:0},21,12,g);plasma(ctx,{x:13,y:0},11,10,.65);
 const spin=age*(h.tier===1?.006:.012),band=finish[h.tier-1];
 ctx.strokeStyle=band;ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(-5,0,4.2,12.2,0,0,TAU);ctx.stroke();
 if(h.tier>=2)for(let i=0;i<(h.tier===3?3:2);i++){
  const a=spin+i*TAU/(h.tier===3?3:2),y=Math.sin(a)*16,z=Math.cos(a);
  polygon(ctx,[{x:-17,y:y*.45},{x:-24,y},{x:3,y:y*.62},{x:10,y:0}],h.tier===3?(z>0?'#d2f4ff':'#e4c6f0'):'#c2d2dc',.55+.3*Math.max(0,z),'#ffe3ab');
 }
 if(h.tier===3){ctx.strokeStyle='#ffd2a3';ctx.lineWidth=.9;ctx.beginPath();ctx.ellipse(-7,0,4,18,spin,0,TAU);ctx.stroke();}
 ctx.restore();
}
export function drawOverloadFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<0||age>h.flightMs)return;const v=flightBasis(h,age,to);
 if(reduced){glow(ctx,v.p,8,'#ffb45c',.35);return;}
 if(h.kind==='binary')binaryFlight(ctx,h,age,to,v);else if(h.kind==='coupler')couplerFlight(ctx,h,age,to,v);else howitzerFlight(ctx,h,age,to,v);
}
function binaryContact(ctx,h,age,p,reduced){
 const fade=Math.exp(-age/220),expand=clamp(age/170),power=h.stage===5?1.2:1;
 glow(ctx,p,39*power,'#ff7116',fade*.5);ellipse(ctx,p,9+15*(1-expand),4+10*(1-expand),'#fff4c4',fade);if(reduced)return;
 for(const side of [-1,1]){
  flame(ctx,p,side<0?Math.PI+.18:-.18,(36+expand*39)*power,22,fade*.9);
  flame(ctx,p,side<0?Math.PI-.55:.55,(24+expand*25)*power,14,fade*.75);
 }
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const d=(14+age*.05+i*6)*power,a=side*(.5+i*.2),q={x:p.x+Math.cos(a)*d*side,y:p.y+Math.sin(a)*d*.5};
  line(ctx,[{x:p.x+side*4,y:p.y},{x:q.x*.5+p.x*.5,y:q.y-8},{x:q.x,y:q.y}],i%2?'#ffd46e':'#ff8c26',5-i*.65,fade*.8);
 }
 ctx.save();ctx.globalAlpha*=fade;ctx.strokeStyle='#ffcf6b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,12+expand*44*power,4+expand*18,0,0,TAU);ctx.stroke();ctx.restore();
}
function couplerContact(ctx,h,age,p,reduced){
 const fade=Math.exp(-age/125),angle=Math.atan2(p.y-h.originY,p.x-h.originX);glow(ctx,p,21,'#ffc66b',fade*.7);
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);line(ctx,[{x:-13,y:0},{x:9,y:0}],'#fff8e4',2,fade);
 if(!reduced){
  for(let i=0;i<(h.tier===3?4:2);i++){const side=i%2?1:-1,d=7+age*.07;line(ctx,[{x:0,y:0},{x:4+i*2,y:side*d*.38},{x:-3+i*5,y:side*d}],i%2?'#ff9a47':'#ffe4a0',.9,fade);}
  ctx.strokeStyle=h.tier===3?'#f3dbea':'#d5e2e7';ctx.globalAlpha*=fade*.8;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(0,0,4+age*.012,14+age*.028,0,0,TAU);ctx.stroke();
 }
 ctx.restore();
}
function howitzerContact(ctx,h,age,p,reduced){
 const fade=Math.exp(-age/245),front=clamp(age/130);glow(ctx,p,43,'#f66a10',fade*.55);ellipse(ctx,{x:p.x,y:p.y-age*.012},7+12*(1-front),7+8*(1-front),'#ffdf91',fade);if(reduced)return;
 plasma(ctx,{x:p.x,y:p.y-6},34,25,fade*.8);
 for(let i=0;i<5;i++)flame(ctx,p,-Math.PI/2+(i-2)*.42,24+front*(32+(i%2)*11),18,fade*.7);
 // Short-lived smoke and solid casing debris; no persistent Burn state.
 for(let i=0;i<7;i++){const q={x:p.x+Math.sin(i*2.3)*(7+age*.025),y:p.y-8-i*4-age*.03};glow(ctx,q,9+i*1.2+age*.013,'#232930',Math.exp(-age/340)*.16);}
 for(let i=0;i<4+h.tier*2;i++){
  const a=i*2.399,travel=10+age*(.08+(i%3)*.018),q={x:p.x+Math.cos(a)*travel,y:p.y+Math.sin(a)*travel*.52+age*age*.000035},r=2.5+(i%3);
  polygon(ctx,[{x:q.x-r,y:q.y-r*.4},{x:q.x+r,y:q.y-r},{x:q.x+r*.6,y:q.y+r},{x:q.x-r*.7,y:q.y+r*.4}],i%3===0?finish[h.tier-1]:'#e08b38',fade,i%3===0?'#ffe8bb':undefined);
 }
 ctx.save();ctx.globalAlpha*=fade*.85;ctx.strokeStyle='#ffac43';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(p.x,p.y+5,9+front*50,3+front*14,0,0,TAU);ctx.stroke();ctx.restore();
}
export function drawOverloadContact(ctx,h,age,p,{reduced=false}={}){
 if(age<0||age>=1000)return;
 if(h.blocked){const fade=Math.exp(-age/170);ctx.save();ctx.globalAlpha*=fade;ctx.strokeStyle='#a7dfff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y,30,22,0,0,TAU);ctx.stroke();ctx.restore();glow(ctx,p,16,'#b9e8ff',fade*.3);return;}
 if(!(h.actualDamage>0)){glow(ctx,p,5,'#ffc175',Math.exp(-age/100)*.2);return;}
 if(h.kind==='binary')binaryContact(ctx,h,age,p,reduced);else if(h.kind==='coupler')couplerContact(ctx,h,age,p,reduced);else howitzerContact(ctx,h,age,p,reduced);
}
export function drawOverloadTransfer(ctx,from,to,age,duration,{heal=false,tier=3,reduced=false,kind='charge'}={}){
 if(age<0||age>=duration)return;
 const t=age/duration,dx=to.x-from.x,dy=to.y-from.y,norm=Math.hypot(dx,dy)||1,nx=-dy/norm,ny=dx/norm;
 const at=u=>({x:from.x+dx*u+nx*Math.sin(u*Math.PI)*(heal?-22:28),y:from.y+dy*u+ny*Math.sin(u*Math.PI)*(heal?-22:28)});
 const color=heal?'#9be8d0':kind==='cost'?'#ff882f':'#ffca71',lanes=reduced?1:heal?2:kind==='cost'?2:tier===3?3:1;
 for(let lane=0;lane<lanes;lane++){
  const points=Array.from({length:26},(_,i)=>{const u=clamp(t-i*.014),p=at(u),r=reduced?0:Math.sin(u*Math.PI)*Math.sin(u*16-age*.009+lane*TAU/lanes)*(heal?3:7);return{x:p.x+nx*r,y:p.y+ny*r};}).reverse();
  line(ctx,points,color,reduced?1:kind==='cost'?3:1.25,.8);glow(ctx,points.at(-1),heal?5:7,color,.35);
 }
}
