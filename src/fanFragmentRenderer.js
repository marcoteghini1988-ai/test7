import {clamp01} from './weaponCinematicStyle.js';
const TAU=Math.PI*2;
const stroke=(c,points,color,width)=>{c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.strokeStyle=color;c.lineWidth=width;c.stroke();};
export function fanFragmentFlightPoint(h,age,to){const t=clamp01(age/h.flightMs),u=h.family==='fragment'?t**1.35:t;return {x:h.originX+(to.x-h.originX)*u,y:h.originY+(to.y-h.originY)*u};}
export function drawFanFragmentFlight(ctx,h,age,to,{reduced=false,sweepTargets=[],discardOrigin=null}={}){
 if(age<0){
  if(h.family!=='fragment'||age<-h.chargeMs||!discardOrigin)return;
  const q=clamp01(1+age/h.chargeMs),charge=h.discardCharge||{},count=Math.min(6,(charge.attackCards||0)+(charge.energyMatched?1:0));
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<count;i++){const t=(q+i/Math.max(1,count))%1,x=discardOrigin.x+(h.originX-discardOrigin.x)*t,y=discardOrigin.y+(h.originY-discardOrigin.y)*t;
   stroke(ctx,[{x:discardOrigin.x,y:discardOrigin.y},{x,y}],`rgba(255,${charge.energyMatched?195:120},40,${.25*(1-t)})`,reduced?1:2);ctx.beginPath();ctx.arc(x,y,reduced?1.5:2.5,0,TAU);ctx.fillStyle='#ffbf53';ctx.fill();}
  ctx.restore();return;
 }
 if(age>=h.flightMs)return;
 if(h.family==='fan'){
  if(!h.sweepLead)return;
  const t=clamp01(age/h.flightMs),targets=sweepTargets.length?sweepTargets:[to],sorted=[...targets].sort((a,b)=>a.x-b.x),left=sorted[0],right=sorted.at(-1),mid={x:targets.reduce((a,p)=>a+p.x,0)/targets.length,y:targets.reduce((a,p)=>a+p.y,0)/targets.length};
  const curve=[{x:left.x-36,y:left.y},...sorted,{x:right.x+36,y:right.y}],front=u=>{const x=curve[0].x+(curve.at(-1).x-curve[0].x)*u;let i=1;while(i<curve.length-1&&curve[i].x<x)i++;const a=curve[i-1],b=curve[i],y=a.y+(b.y-a.y)*clamp01((x-a.x)/Math.max(.01,b.x-a.x));return {x:h.originX+(x-h.originX)*t,y:h.originY+(y-h.originY)*t};};
  const origin={x:h.originX,y:h.originY},head=fanFragmentFlightPoint(h,age,mid),half=(Math.max(60,(right.x-left.x)/2+36))*t,tail={x:origin.x+(head.x-origin.x)*Math.max(0,1-.28/(t+.15)),y:origin.y+(head.y-origin.y)*Math.max(0,1-.28/(t+.15))};
  ctx.save();ctx.globalCompositeOperation='lighter';
  const gradient=ctx.createLinearGradient(tail.x,tail.y,head.x,head.y);gradient.addColorStop(0,'rgba(255,70,10,0)');gradient.addColorStop(.4,reduced?'rgba(255,102,20,.13)':'rgba(255,91,12,.32)');gradient.addColorStop(1,reduced?'rgba(255,181,50,.35)':'rgba(255,174,43,.72)');
  ctx.beginPath();ctx.moveTo(tail.x-half*.4,tail.y);ctx.bezierCurveTo(head.x-half,head.y+(h.who==='A'?70:-70),head.x-half,head.y,head.x-half,head.y);
  const lanes=reduced?8:18+h.tier*4;
  for(let i=0;i<=lanes;i++){const u=i/lanes,x=front(u).x,y=front(u).y+Math.sin(age*.035+i*1.6)*(reduced?2:8)*Math.sin(u*Math.PI);ctx.lineTo(x,y);}
  ctx.bezierCurveTo(head.x+half,head.y+(h.who==='A'?70:-70),tail.x+half*.4,tail.y,tail.x+half*.4,tail.y);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
  if(!reduced)for(let i=0;i<lanes;i++){const u=(i+.5)/lanes,end={x:front(u).x,y:front(u).y+Math.sin(age*.025+i)*7},start={x:tail.x+(u-.5)*half*.7,y:tail.y};stroke(ctx,[start,{x:(start.x+end.x)/2+Math.sin(age*.023+i)*6,y:(start.y+end.y)/2},end],`rgba(255,${125+(i%4)*25},35,${.3+.15*Math.sin(i)})`,1.5+(i%3));}
  ctx.restore();return;
 }
 const p=fanFragmentFlightPoint(h,age,to),angle=Math.atan2(to.y-h.originY,to.x-h.originX),power=clamp01((h.nominalDamage||17)/289),r=12+power*9;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.globalCompositeOperation='lighter';
 const lanes=reduced?2:5+h.tier*2;
 for(let i=0;i<lanes;i++){
  const pts=[];for(let j=0;j<=48;j++){const a=j*TAU/48,rr=r+(reduced?0:Math.sin(a*5+age*.018+i)*2),x=Math.cos(a)*rr*.65-4+i*.2,y=Math.sin(a)*rr;pts.push({x,y});}
  stroke(ctx,pts,`rgba(255,${105+(i%5)*25},${25+i*3},${.38+i/lanes*.35})`,reduced?1.5:1.8);
 }
 if(!reduced)for(let i=0;i<6;i++){const a=i*TAU/6+age*.013;stroke(ctx,[{x:-40,y:Math.sin(a-1)*r*.6},{x:-18,y:Math.sin(a)*r},{x:Math.cos(a)*r*.65,y:Math.sin(a)*r}],i%2?'rgba(255,210,100,.6)':'rgba(255,103,15,.6)',1.8);}
 ctx.restore();
}
export function drawFanFragmentContact(ctx,h,age,p,{reduced=false}={}){
 const duration=h.family==='fan'?800:1100;if(age<0||age>=duration)return;
 const t=age/duration,fade=(1-t)**1.7,r=Math.max(18,Math.min(36,p.radius||26));
 ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='lighter';
 if(h.blocked){ctx.beginPath();ctx.ellipse(0,0,r*(.7+t),r*(.5+t*.4),0,0,TAU);ctx.strokeStyle=`rgba(125,225,255,${fade})`;ctx.lineWidth=2.5;ctx.stroke();ctx.restore();return;}
 if(h.actualDamage<=0){ctx.restore();return;}
 if(h.family==='fan'){
  const g=ctx.createRadialGradient(0,0,1,0,0,r);g.addColorStop(0,`rgba(255,221,120,${fade*.65})`);g.addColorStop(.5,`rgba(255,100,15,${fade*.4})`);g.addColorStop(1,'rgba(255,60,10,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,r,r*.6,0,0,TAU);ctx.fill();
  for(let i=0;i<(reduced?3:9+h.tier*2);i++){const x=(i/Math.max(1,(reduced?2:8+h.tier*2))-.5)*r*1.6;stroke(ctx,[{x,y:8*fade},{x:x*.8+Math.sin(age*.025+i)*4,y:-r*.6*fade}],`rgba(255,${150+i%3*28},45,${fade})`,Math.max(1,3*fade));}
 }else{
  const collapse=1-clamp01(age/220);for(let i=0;i<(reduced?2:5);i++){ctx.beginPath();ctx.ellipse(0,0,3+collapse*(r+i*3),2+collapse*(r+i*3)*.6,age*.006+i*.3,0,TAU);ctx.strokeStyle=`rgba(255,${145+i*20},50,${fade})`;ctx.lineWidth=2;ctx.stroke();}
  if(!reduced&&age>90)for(let i=0;i<12;i++){const a=i*TAU/12,rr=r*(.2+t);stroke(ctx,[{x:Math.cos(a)*rr*.5,y:Math.sin(a)*rr*.3},{x:Math.cos(a)*rr,y:Math.sin(a)*rr*.6}],`rgba(255,180,65,${fade})`,1.6);}
 }
 ctx.restore();
}
