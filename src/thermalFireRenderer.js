import {clamp01,weaponVisualSeed,seededUnit} from './weaponCinematicStyle.js';
const TAU=Math.PI*2;
const stroke=(ctx,points,color,width)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
const ellipse=(ctx,x,y,rx,ry,fill)=>{ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);ctx.fillStyle=fill;ctx.fill();};
export function thermalFireFlightPoint(h,age,target){
 const t=clamp01(age/h.flightMs),p=h.family==='capacitor'?t**1.55:t**1.03,bend=(h.tier-1)*Math.sin(p*Math.PI)*(h.family==='battery'?8:3)*((h.impactIndex||0)%2?-1:1);
 return {x:h.originX+(target.x-h.originX)*p+bend,y:h.originY+(target.y-h.originY)*p};
}
export function drawThermalFireFlight(ctx,h,age,target,{reduced=false}={}){
 if(age<0){if(h.family==='capacitor'&&age>=-h.chargeMs){const q=1+age/h.chargeMs;ctx.save();ctx.translate(h.originX,h.originY);ctx.strokeStyle='rgba(255,174,62,'+(.3+q*.4)+')';ctx.lineWidth=2;for(let j=0;j<h.tier;j++){ctx.beginPath();ctx.ellipse(0,0,8+(1-q)*14+j*4,5+(1-q)*6+j*2,0,0,Math.PI*2);ctx.stroke();}ctx.restore();}return;}if(age>=h.flightMs)return;const p=thermalFireFlightPoint(h,age,target),angle=Math.atan2(target.y-h.originY,target.x-h.originX),scale=.65+clamp01(p.y/800)*.4,cap=h.family==='capacitor';
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.scale(scale,scale);ctx.globalCompositeOperation='lighter';
 const trail=cap?54+h.energyTier*6:31,phase=age*.023,lanes=reduced?1:h.tier;
 for(let k=0;k<lanes;k++){
  const pts=[];for(let j=0;j<=28;j++){const u=j/28;pts.push({x:-trail*u,y:Math.sin(u*(cap?15:9)-phase+k*TAU/lanes)*(cap?7:4)*(1-u*.6)});}
  stroke(ctx,pts,k===2?'rgba(209,183,255,.65)':k===1?'rgba(255,223,125,.8)':'rgba(255,105,18,.85)',cap?3.5:4.5);
 }
 if(cap){
  // One faceted spindle. Orbiting pressure contours belong to that one shot.
  const length=27+h.energyTier*3;ctx.beginPath();ctx.moveTo(length,0);ctx.lineTo(-4,-7);ctx.lineTo(-22,0);ctx.lineTo(-4,7);ctx.closePath();const g=ctx.createLinearGradient(-22,0,length,0);g.addColorStop(0,'#ff5d0f');g.addColorStop(.5,'#ffd161');g.addColorStop(1,'#ffffde');ctx.fillStyle=g;ctx.fill();
  stroke(ctx,[{x:-22,y:0},{x:-4,y:-7},{x:length,y:0},{x:-4,y:7},{x:-22,y:0}],'#ffb346',1.8);
  if(h.tier>=2)for(let k=0;k<h.tier;k++){const u=(age*.0015+k/h.tier)%1;ctx.save();ctx.translate(10-u*45,0);ctx.rotate(Math.sin(phase+k)*.25);ctx.beginPath();ctx.ellipse(0,0,2+u*2,7+u*5,0,0,TAU);ctx.strokeStyle=h.tier===3?'rgba(207,207,255,.8)':'rgba(255,215,111,.8)';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}
 }else{
  // A blunt, fluid fire lobe, never the capacitor's diamond silhouette.
  for(let i=2;i>=0;i--){ctx.beginPath();ctx.moveTo(15-i*2,0);ctx.bezierCurveTo(7,-13+i*3,-12,-9+i*2,-23+i*3,Math.sin(phase)*2);ctx.bezierCurveTo(-10,8-i*2,6,12-i*3,15-i*2,0);ctx.fillStyle=['#fff6bb','#ffbd3d','rgba(255,80,10,.65)'][i];ctx.fill();}
  if(h.tier===3&&!reduced)for(let j=0;j<3;j++){ctx.save();ctx.translate(-8-j*9,Math.sin(phase+j*2)*8);ctx.rotate(phase*.3+j);ctx.strokeStyle=j%2?'#bdeaff':'#f1c6fc';ctx.lineWidth=1.1;ctx.strokeRect(-2,-2,4,4);ctx.restore();}
 }
 ctx.restore();
}
export function drawThermalFireContact(ctx,h,age,point,{reduced=false}={}){
 const duration=h.family==='battery'?790:1080;if(age<0||age>=duration)return;
 const u=age/duration,fade=(1-u)**1.8,r=Math.min(38,Math.max(20,point.radius||26)),cap=h.family==='capacitor',seed=weaponVisualSeed(h);
 ctx.save();ctx.translate(point.x,point.y);ctx.globalCompositeOperation='lighter';
 if(h.blocked){ctx.beginPath();ctx.ellipse(0,0,r*(.65+u),r*(.45+u*.6),0,0,TAU);ctx.strokeStyle=`rgba(113,223,255,${fade})`;ctx.lineWidth=2.5;ctx.stroke();stroke(ctx,[{x:-r*.6,y:-7},{x:r*.6,y:7}],`rgba(202,247,255,${fade})`,1.5);ctx.restore();return;}
 if(h.actualDamage<=0){ellipse(ctx,0,0,3,2,`rgba(255,211,126,${fade})`);ctx.restore();return;}
 if(cap){
  const implode=age<170?1-age/170:0;ctx.beginPath();ctx.ellipse(0,0,5+implode*r*.65,3+implode*r*.45,0,0,TAU);ctx.strokeStyle=`rgba(255,225,165,${fade})`;ctx.lineWidth=2+h.tier;ctx.stroke();
  const burst=clamp01((age-65)/150),length=r*(.3+burst*.75);ctx.save();ctx.rotate(h.who==='A'?-Math.PI/2:Math.PI/2);ctx.beginPath();ctx.moveTo(length,0);ctx.lineTo(0,-7*fade);ctx.lineTo(-length*.7,0);ctx.lineTo(0,7*fade);ctx.closePath();ctx.fillStyle=`rgba(255,239,178,${fade})`;ctx.fill();ctx.restore();
  if(h.tier>=2){ctx.beginPath();ctx.ellipse(0,0,4+u*r*1.4,2+u*r*.52,0,0,TAU);ctx.strokeStyle=`rgba(255,144,40,${fade})`;ctx.lineWidth=2.2;ctx.stroke();}
  if(h.tier===3&&!reduced)for(let j=0;j<6;j++){const a=j*TAU/6,rr=(.35+u*.8)*r;stroke(ctx,[{x:Math.cos(a)*rr,y:Math.sin(a)*rr*.6},{x:Math.cos(a+.25)*rr*.8,y:Math.sin(a+.25)*rr*.48}],`rgba(208,200,255,${fade})`,1.5);}
 }else{
  // The lobe flattens into a directional fan on the real hull.
  ctx.save();ctx.rotate(h.who==='A'?-Math.PI/2:Math.PI/2);for(let j=0;j<3+(h.tier-1)*2;j++){const a=(j/(2+(h.tier-1)*2)-.5)*1.8,spread=r*(.2+u*.95);stroke(ctx,[{x:-5,y:0},{x:Math.cos(a)*spread*.55,y:Math.sin(a)*spread*.5},{x:Math.cos(a)*spread,y:Math.sin(a)*spread*.6}],`rgba(255,${135+j*9},45,${fade})`,Math.max(1,(5-h.tier*.4)*fade));}ctx.restore();
  if(h.tier>=2){ctx.beginPath();ctx.arc(0,0,r*(.2+u),Math.PI*.15,Math.PI*.85);ctx.strokeStyle=`rgba(255,210,120,${fade*.7})`;ctx.lineWidth=2;ctx.stroke();}
 }
 ellipse(ctx,0,0,10*fade,5*fade,`rgba(255,243,190,${Math.min(1,fade*1.3)})`);
 if(!reduced)for(let j=0;j<8+h.tier*3;j++){const a=seededUnit(seed,j)*TAU,rr=r*(.2+u*(.7+seededUnit(seed,j+50)));ellipse(ctx,Math.cos(a)*rr,Math.sin(a)*rr*.65,1.2+fade,1,`rgba(${h.tier===3&&j%3===0?'210,204,255':'255,161,52'},${fade})`);}
 ctx.restore();
}
