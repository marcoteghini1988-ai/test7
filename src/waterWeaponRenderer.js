import {clamp01,seededUnit,weaponVisualSeed} from './weaponCinematicStyle.js';
const TAU=Math.PI*2;
const rgba=(rgb,a)=>`rgba(${rgb},${clamp01(a)})`;
// All surfaces below deform with flowing time. There are deliberately no end caps,
// rigid outlines, luminous rings or ice facets. Foam is carried by the same shot.
function smoothPath(ctx,points,connect=false){
 if(!points.length)return;
 ctx[connect?"lineTo":"moveTo"](points[0].x,points[0].y);
 for(let i=1;i<points.length-1;i++)ctx.quadraticCurveTo(points[i].x,points[i].y,(points[i].x+points[i+1].x)/2,(points[i].y+points[i+1].y)/2);
 const p=points.at(-1);ctx.lineTo(p.x,p.y);
}
function droplet(ctx,x,y,r,alpha=1,stretch=1,angle=0){
 if(r<=0||alpha<=0)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.beginPath();ctx.ellipse(0,0,r*stretch,r,0,0,TAU);
 ctx.fillStyle=rgba('84,163,187',alpha*.68);ctx.fill();
 ctx.beginPath();ctx.ellipse(-r*.14,-r*.25,r*stretch*.63,r*.3,0,Math.PI,TAU);
 ctx.strokeStyle=rgba('227,250,250',alpha);ctx.lineWidth=Math.max(.45,r*.32);ctx.stroke();ctx.restore();
}
function foam(ctx,x,y,r,a){
 ctx.beginPath();ctx.ellipse(x,y,r,r*.6,0,0,TAU);ctx.fillStyle=rgba('234,250,247',a);ctx.fill();
}
function ribbon(ctx,points,width,color,alpha=1){
 const left=[],right=[];
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1,w=typeof width==='function'?width(i/(points.length-1)):width;
  left.push({x:points[i].x-dy/n*w,y:points[i].y+dx/n*w});right.push({x:points[i].x+dy/n*w,y:points[i].y-dx/n*w});
 }
 ctx.beginPath();smoothPath(ctx,left);smoothPath(ctx,right.reverse(),true);ctx.closePath();ctx.fillStyle=rgba(color,alpha);ctx.fill();
}
export function waterWeaponFlightPoint(h,age,to){
 const t=clamp01(age/h.flightMs);if(t===1)return {x:to.x,y:to.y};
 const u=h.family==='abyss'?.12*t+.88*t**1.08:t;
 const dx=to.x-h.originX,dy=to.y-h.originY,n=Math.hypot(dx,dy)||1;
 const bend=h.family==='twin'?Math.sin(t*Math.PI)*(h.impactIndex%2?-1:1)*21:0;
 return {x:h.originX+dx*u-dy/n*bend,y:h.originY+dy*u+dx/n*bend};
}
// Convecting turbulent stream: a broken water mass and connected thin ligaments.
// Local +X is the advancing pressure front. The trailing edge never forms a tube.
function pressureStream(ctx,h,age,reduced){
 const tier=h.tier,seed=weaponVisualSeed(h),time=age*.012,len=78+tier*5,span=12+tier*1.25;
 const spine=Array.from({length:25},(_,i)=>{const u=i/24;return {x:-len*(1-u),y:Math.sin(u*11-time*1.6)*2.5+Math.sin(u*23-time*2.7)*1.3};});
 ribbon(ctx,spine,u=>(2+Math.sin(Math.PI*u)**.5*span*.78)*(1+.18*Math.sin(u*24-time*2)),'48,140,170',.45);
 const strands=reduced?4:9+tier*2;
 for(let j=0;j<strands;j++){
  const side=(j/(strands-1)-.5)*2,phase=seededUnit(seed,j+10)*TAU,pts=[];
  for(let i=0;i<=18;i++){
   const u=i/18,x=-len*(1-u),turb=Math.sin(u*11-time*1.5+phase)+.42*Math.sin(u*25-time*2.7+phase*.6);
   pts.push({x,y:side*span*(.6+.5*Math.sin(u*2.6))+(1-u*.6)*turb*(3+tier*.55)});
  }
  const w=u=>(.45+Math.sin(Math.PI*u)**.6*(2.5+tier*.45))*(.8+.24*Math.sin(u*25-time+phase));
  ribbon(ctx,pts,w,j%3===0?'15,72,97':j%3===1?'53,144,176':'119,201,216',j%3===0?.26:.23);
  // Short, advecting silver reflections, broken by the turbulence, never a shell.
  for(let k=0;k<(reduced?1:3);k++){
   const start=((time*.13+k*.31+j*.113)% .72)+.08,part=[];
   for(let i=0;i<5;i++){const u=Math.min(.99,start+i*.033),index=Math.floor(u*18);part.push(pts[Math.min(18,index)]);}
   ribbon(ctx,part,.48+(j%3)*.18,'221,249,249',.3);
  }
 }
 // An irregular, aerated leading lip; moving lobes replace the old circular cap.
 for(let j=0;j<(reduced?7:19+tier*3);j++){
  const v=(j/(reduced?6:18+tier*3)-.5)*2,y=v*span,x=-5+Math.cos(v*2.1)*7+Math.sin(v*11-time*1.7)*2.6;
  const r=1.1+(1-Math.abs(v))*(2.3+.7*Math.sin(time+j));
  droplet(ctx,x,y,r,.8,1.1+Math.sin(time+j)*.2,-v*.6);
  if(j%2===0)foam(ctx,x-1,y-.9,.7+(j%3)*.25,.78);
 }
 // Cavitation becomes white aeration and surface breakup as rarity develops.
 const count=reduced?3:12+tier*9;
 for(let i=0;i<count;i++){
  const life=(seededUnit(seed,i+40)+age*(.0011+seededUnit(seed,i+100)*.001))%1;
  const side=seededUnit(seed,i+130)>.5?1:-1,x=-8-life*(len+18),y=side*(span*.65+life*(8+seededUnit(seed,i+160)*17))+Math.sin(time+i)*1.6;
  droplet(ctx,x,y,.6+seededUnit(seed,i+180)*1.25,(1-life)*.85,1.1+life*1.6,side*.4);
 }
 if(tier>=2&&!reduced)for(let i=0;i<20+tier*3;i++){
  const u=(seededUnit(seed,i+220)+age*.0008)%1,y=(seededUnit(seed,i+260)-.5)*span*1.7+Math.sin(u*19-time)*2;
  foam(ctx,-len*u,y,.45+seededUnit(seed,i+290)*.75,.4+.18*Math.sin(i+time));
 }
 // L adds a second torn, counter-rolling water skin, not another engine shot.
 if(tier===3&&!reduced)for(const side of [-1,1]){
  const pts=Array.from({length:16},(_,i)=>{const u=i/15;return {x:-len*(1-u),y:side*span*.8+Math.sin(u*9-time*1.4+side)*5*(1-u*.4)};});
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u)*1.8,'190,236,239',.45);
 }
}
// A moving broad sheet, seen from above: the lip overturns, tears open and sheds
// foam. Unlike the cannon it spreads across the path instead of a narrow stream.
function breakingWave(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.012,flip=h.impactIndex%2?-1:1,width=39;
 ctx.save();ctx.scale(1,flip);
 // Crosswise, overturning ribs of moving water, separated by open tears. There
 // is no closed panel silhouette: the rear dissolves into free liquid fingers.
 const rows=reduced?5:12;
 for(let j=rows-1;j>=0;j--){
  const lag=j/(rows-1),pts=[];
  for(let i=0;i<=26;i++){
   const v=i/26*2-1,taper=Math.sin((v+1)*Math.PI/2)**.3;
   pts.push({x:8-lag*63+Math.cos(v*2.7-time*.6)*6+Math.sin(v*13-time*2-lag*7)*(3+lag*3),y:v*width*(1-lag*.24)+Math.sin(v*11-time-lag*9)*2*taper});
  }
  if(j>0&&j<7)ribbon(ctx,pts,u=>(3.1+Math.sin(u*17-time+j)*1.3)*(1-lag*.45),'49,143,176',.2*(1-lag));
  const waterAlpha=(1-lag)**1.2*(j%3===0?.57:.37);
  ribbon(ctx,pts,u=>(1.2+Math.sin(u*19-time*1.9+j)*.75)*(1-lag*.6),j%3===0?'55,149,180':'125,205,222',waterAlpha);
  if(j===0||j===2)for(let k=0;k<4;k++){
   const from=(k*6+Math.floor(time*1.4))%21;
   ribbon(ctx,pts.slice(from,from+5),u=>1.5+Math.sin(u*Math.PI)*1.3,'217,246,242',.7-j*.12);
  }
 }
 // Curved trailing ligaments stretch away from the rolling front and break.
 for(let j=0;j<(reduced?4:9);j++){
  const v=(j/8-.5)*2,pts=[];
  for(let i=0;i<14;i++){const u=i/13;pts.push({x:1-u*(37+seededUnit(seed,j+5)*30),y:v*width+Math.sin(u*7-time*1.3+j)*u*5});}
  ribbon(ctx,pts,u=>(1-u)**1.4*(2.2+Math.sin(time+j)*.9),'108,197,219',.45);
 }
 // Dense but broken whitewater is carried BACK from the curling lip; the
 // surrounding larger drops continue forward and sideways. No repeated teeth.
 const count=reduced?16:105;
 for(let i=0;i<count;i++){
  const life=(seededUnit(seed,i+10)+age*(.0012+seededUnit(seed,i+41)*.001))%1,v=seededUnit(seed,i+80)*2-1;
  const x=8-life*(i%4?18:63)+Math.cos(v*2.7-time*.6)*6+Math.sin(v*13-time*2-life*4)*3;
  const y=v*width+Math.sin(v*11-time)*2+v*life*6;
  const size=.6+seededUnit(seed,i+160)*(i%4?1.6:.9),alpha=(1-life)*.85;
  if(i%4)foam(ctx,x,y,size,alpha);else droplet(ctx,x,y,size,alpha,1+life*1.8,v*.8);
 }
 if(!reduced)for(let i=0;i<24;i++){
  const life=(seededUnit(seed,i+330)+age*.0022)%1,v=seededUnit(seed,i+370)*2-1;
  droplet(ctx,17+life*15+Math.sin(i+time)*2,v*(width+life*19),.7+seededUnit(seed,i+400)*1.25,(1-life)*.8,1.3,v);
 }
 ctx.restore();
}

export function drawWaterWeaponFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<-(h.chargeMs||0)||age>=h.flightMs)return;
 ctx.save();ctx.globalCompositeOperation='source-over';
 if(age<0){const q=clamp01(1+age/h.chargeMs);for(let i=0;i<(reduced?2:6);i++)droplet(ctx,h.originX+(i-2.5)*3,h.originY,1+q*2,q*.55,1.7);ctx.restore();return;}
 const p=waterWeaponFlightPoint(h,age,to),prior=waterWeaponFlightPoint(h,Math.max(0,age-8),to),dx=p.x-prior.x,dy=p.y-prior.y;
 const angle=dx||dy?Math.atan2(dy,dx):Math.atan2(to.y-h.originY,to.x-h.originX),depth=.64+.43*clamp01(p.y/800);
 ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.scale(depth,depth);
 h.family==='abyss'?pressureStream(ctx,h,age,reduced):breakingWave(ctx,h,age,reduced);
 ctx.restore();
}
function splash(ctx,h,age,r,fade,reduced,blocked){
 const seed=weaponVisualSeed(h),seconds=age/1000,early=Math.exp(-seconds*4),spread=1-Math.exp(-seconds*12),twin=h.family==='twin';
 // The first short sheet climbs and collapses; longer fingers then separate into
 // ballistic droplets. Its shape changes continuously instead of expanding a ring.
 const count=reduced?6:twin?18:22+h.tier*4;
 for(let i=0;i<count;i++){
  const a=i/count*TAU+seededUnit(seed,i+22)*.28,side=Math.cos(a),speed=32+seededUnit(seed,i+60)*65;
  const lateral=twin?1.5:1,x=side*speed*seconds*lateral,y=Math.sin(a)*speed*seconds*.43-(24+seededUnit(seed,i+90)*65)*seconds+seconds*seconds*78;
  const root={x:side*r*.14,y:Math.sin(a)*r*.07},tip={x,y:blocked?y*.55:y};
  if(seconds<.52){
   const pts=Array.from({length:9},(_,j)=>{const u=j/8;return {x:root.x+(tip.x-root.x)*u,y:root.y+(tip.y-root.y)*u-Math.sin(u*Math.PI)*(7+seededUnit(seed,i+130)*11)*spread+Math.sin(u*8+seconds*13+i)*early*1.1};});
   ribbon(ctx,pts,u=>(1-u)**1.35*(3.7+h.tier*.3)*early+(u>.75?.3:0),'88,179,204',fade*.6);
   if(i%2===0)ribbon(ctx,pts.slice(3),u=>(1-u)*.65,'224,249,248',fade*.75);
  }
  droplet(ctx,tip.x,tip.y,(.75+seededUnit(seed,i+170)*1.8)*(1-seconds*.3),fade*.9,1+early*.5,a);
  if(!reduced&&i%2===0)droplet(ctx,tip.x*.8+Math.sin(i)*3,tip.y*.8+seconds*8,.6,fade*.7,1.5,a);
 }
 // Irregular shallow water sheets spread on the scafo, with broken frothy rims.
 if(seconds<.65)for(let j=0;j<(reduced?3:7);j++){
  const sign=j%2?-1:1,pts=Array.from({length:12},(_,i)=>{const u=i/11;return {x:(u-.5)*r*(twin?2.5:1.75)*spread,y:sign*(Math.sin(u*Math.PI)*r*.34*spread+Math.sin(u*13+seconds*17+j)*1.7)+j*.55};});
  ribbon(ctx,pts,u=>Math.sin(u*Math.PI)*(twin?3.5:2.4)*early,'67,152,181',fade*.22);
  if(j%2===0)for(let k=1;k<11;k+=2)foam(ctx,pts[k].x,pts[k].y,.65+(k%3)*.25,early*.65);
 }
 if(!reduced)for(let i=0;i<16;i++){
  const u=seededUnit(seed,i+250),a=seededUnit(seed,i+300)*TAU;
  foam(ctx,Math.cos(a)*r*u*spread,Math.sin(a)*r*.32*u*spread,1+u*1.2,early*.62);
 }
}
export function drawWaterWeaponContact(ctx,h,age,p,{reduced=false}={}){
 if(age<0||age>=h.impactMs)return;
 const fade=(1-age/h.impactMs)**1.25,r=Math.max(18,Math.min(32,p.radius||24));
 ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='source-over';
 if(h.blocked){splash(ctx,{...h,tier:0},age,r,fade*.8,reduced,true);ctx.restore();return;}
 if(h.actualDamage<=0){for(let i=0;i<3;i++)droplet(ctx,(i-1)*3,age*.004,1.3,fade*.65);ctx.restore();return;}
 splash(ctx,h,age,r,fade,reduced,false);
 // A short-lived wet sheen follows the actual hull contact, never a new status.
 ctx.beginPath();ctx.ellipse(0,4,r*.65,r*.18,0,0,TAU);ctx.fillStyle=rgba('86,165,185',fade*.15);ctx.fill();ctx.restore();
}
