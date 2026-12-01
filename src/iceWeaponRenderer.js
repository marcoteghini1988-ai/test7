// Ten visual identities, all drawn over the real 3D battle and driven by its hits.
import {weaponHullContactPoint} from './weaponHullImpacts.js';
const clamp=n=>Math.max(0,Math.min(1,n)),TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
export function iceFlightPoint(from,to,elapsed,p,shot){
 const t=clamp(elapsed/p.flightMs),u=t*t*(3-2*t),side=shot?.impactIndex||0;
 let x=mix(from.x,to.x,u),y=mix(from.y,to.y,u);
 switch(p.kind){
  case 'ice-howitzer':y-=Math.sin(Math.PI*t)*68;x+=Math.sin(Math.PI*t)*24;break;
  case 'ice-piston':x+=Math.sin(Math.PI*t*2)*8;break;
  case 'ice-rime':x+=Math.sin(t*TAU*1.6)*Math.sin(Math.PI*t)*30;break;
  case 'ice-boreal':x+=Math.sin(t*TAU*2)*Math.sin(Math.PI*t)*18;break;
  case 'ice-needle':x+=Math.sin(Math.PI*t)*-10;break;
  case 'ice-darts':x+=(side-1)*Math.sin(Math.PI*t)*19;break;
  case 'ice-condensation':x+=Math.sin(Math.PI*t)*15;break;
  case 'ice-compressor':y-=Math.sin(Math.PI*t)*24;break;
  case 'ice-mist':x+=Math.sin(Math.PI*t)*-33;break;
  case 'ice-inverse':x+=Math.sin(t*TAU*1.4)*Math.sin(Math.PI*t)*29;break;
 }
 return {x,y};
}
function line(ctx,a,b,color,width,alpha=1){
 ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();
}
function glow(ctx,x,y,r,color,alpha){
 ctx.save();const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,`rgba(239,255,255,${.85*alpha})`);
 g.addColorStop(.24,`rgba(${color},${.44*alpha})`);
 g.addColorStop(1,`rgba(${color},0)`);
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
}
function shard(ctx,x,y,angle,length,width,alpha=1,color='#9beaff'){
 if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);
 ctx.fillStyle='#2671a9';ctx.beginPath();ctx.moveTo(-width*.8,0);ctx.lineTo(0,-length*.18);ctx.lineTo(width*.8,0);ctx.lineTo(0,length);ctx.closePath();ctx.fill();
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-width*.8,0);ctx.lineTo(0,-length*.18);ctx.lineTo(0,length);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#edffff';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
}
function arc(ctx,x,y,r,start,end,color,width,alpha=1){
 ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
 ctx.ellipse(x,y,r,r*.48,-.2,start,end);ctx.stroke();ctx.restore();
}
function snow(ctx,x,y,r,count,alpha,age,seed=0){
 ctx.save();ctx.fillStyle='#e7fcff';ctx.globalAlpha*=alpha;
 for(let i=0;i<count;i++){
  const a=i*2.399+seed,travel=r*(.25+.75*((i*37%17)/17)),f=clamp(age/480);
  const px=x+Math.cos(a)*travel*f,py=y+Math.sin(a)*travel*.55*f-age*.017;
  ctx.beginPath();ctx.arc(px,py,1.3+(i%3)*.65,0,TAU);ctx.fill();
 }ctx.restore();
}
function footprint(ctx,x,y,t,r){
 if(t<0||t>1)return;
 ctx.save();ctx.globalAlpha*=.48*(1-t);ctx.strokeStyle='#81d8ed';ctx.lineWidth=2;
 ctx.beginPath();ctx.ellipse(x,y+15,r*(.5+t*.55),r*(.18+t*.12),0,0,TAU);ctx.stroke();
 for(let i=0;i<6;i++){
  const a=i*TAU/6;line(ctx,{x:x+Math.cos(a)*8,y:y+15+Math.sin(a)*4},
   {x:x+Math.cos(a)*r*(.55+t*.55),y:y+15+Math.sin(a)*r*.26},'#d1faff',1.2);
 }ctx.restore();
}
function branch(ctx,x,y,angle,len,alpha,depth=0){
 const end={x:x+Math.cos(angle)*len,y:y+Math.sin(angle)*len};
 line(ctx,{x,y},end,'#d7faff',depth?1.5:2.5,alpha);
 if(!depth){for(const s of [-1,1])branch(ctx,mix(x,end.x,.54),mix(y,end.y,.54),angle+s*.62,len*.38,alpha*.8,1);}
}
function flight(floor,air,e,elapsed,reduced){
 const p=e.profile,from=e.from,to=e.to,now=iceFlightPoint(from,to,elapsed,p,e.shot),
  prev=iceFlightPoint(from,to,Math.max(0,elapsed-90),p,e.shot),t=clamp(elapsed/p.flightMs),
  tier=p.tier,rad=12+tier*2,theta=Math.atan2(now.y-prev.y,now.x-prev.x)+Math.PI/2;
 if(reduced||elapsed<0)return;
 floor.save();floor.globalAlpha=.4;glow(floor,now.x,now.y+9,14,'70,176,212',.36);floor.restore();
 const out=air;out.save();out.globalCompositeOperation='screen';
 const trail=out.createLinearGradient(prev.x,prev.y,now.x,now.y);
 trail.addColorStop(0,'#83deff00');trail.addColorStop(1,'#b7f9ffdd');
 line(out,prev,now,trail,p.kind==='ice-rime'?12:5,.9);
 switch(p.kind){
  case 'ice-howitzer':{
   glow(out,now.x,now.y,rad*2,'79,166,218',.7);
   out.save();out.translate(now.x,now.y);out.rotate(theta);
   out.fillStyle='#a1e5f4';out.strokeStyle='#f0ffff';out.lineWidth=2;
   out.beginPath();out.moveTo(0,-rad*1.8);out.lineTo(rad*.8,-rad*.5);out.lineTo(rad*.8,rad);
   out.lineTo(-rad*.8,rad);out.lineTo(-rad*.8,-rad*.5);out.closePath();out.fill();out.stroke();out.restore();break;
  }
  case 'ice-piston':{
   for(let i=-1;i<=1;i++)shard(out,now.x+i*8,now.y,theta,rad*2.7,rad*.48,1,'#c6f4ff');
   arc(out,now.x,now.y,rad*1.5,-1,2.1,'#eaffff',3,.8);break;
  }
  case 'ice-rime':{
   for(let i=-3;i<=3;i++)line(out,{x:prev.x+i*5,y:prev.y},{x:now.x+i*8,y:now.y},'#bff8ff',1.7,.7);
   snow(out,now.x,now.y,34,14,.8,elapsed);break;
  }
  case 'ice-boreal':{
   for(const s of [-1,1]){
    const offset=s*Math.sin(t*Math.PI)*18;
    line(out,{x:prev.x+s*16,y:prev.y},{x:now.x+offset,y:now.y},s<0?'#84c9ff':'#e5ffff',3,.9);
    shard(out,now.x+offset,now.y,theta,rad*2,rad*.45,.9);
   }break;
  }
  case 'ice-needle':{
   line(out,{x:now.x,y:now.y-25},{x:now.x,y:now.y+22},'#172f58',5);
   shard(out,now.x,now.y,theta,rad*3.1,rad*.32,1,'#e9ffff');break;
  }
  case 'ice-darts':shard(out,now.x,now.y,theta,rad*3,rad*.48,1);break;
  case 'ice-condensation':{
   for(let i=0;i<6;i++)shard(out,now.x,now.y,i*TAU/6,rad*1.9,rad*.44,.9);
   glow(out,now.x,now.y,rad*1.5,'100,208,240',.5);break;
  }
  case 'ice-compressor':{
   glow(out,now.x,now.y,rad*2,'54,137,208',.7);
   arc(out,now.x,now.y,rad*1.7,0,TAU,'#edffff',4,.95);
   arc(out,now.x,now.y,rad*.9,0,TAU,'#87dfff',3,.9);break;
  }
  case 'ice-mist':{
   glow(out,now.x,now.y,rad*2.3,'109,209,234',.6);
   snow(out,now.x,now.y,30,18,.75,elapsed,2);
   shard(out,now.x,now.y,theta,rad*2,rad*.48,.9);break;
  }
  case 'ice-inverse':{
   shard(out,now.x,now.y,theta+Math.PI,rad*3,rad*.5,1,'#ccf6ff');
   arc(out,now.x,now.y,rad*1.8,Math.PI*.2,Math.PI*1.8,'#94eaff',2,.8);break;
  }
 }out.restore();
}
function contact(floor,air,e,age,point,reduced){
 const p=e.profile,shot=e.shot;
 if(age<0||age>=p.impactMs||(!shot.fires&&!shot.defenseBlocked))return;
 const t=clamp(age/p.impactMs),grow=clamp(age/230),fade=(1-t)**1.15,
  size=(Math.max(20,Math.min(35,point.radius||26))*(1+p.tier*.09)),
  r=size*(.35+grow*1.85),x=point.x,y=point.y;
 if(shot.defenseBlocked){arc(air,x,y,24+grow*12,0,TAU,'#d8fbff',3,fade);return;}
 if(!shot.fires)return;
 footprint(floor,x,y,t,size*1.6);
 air.save();air.globalCompositeOperation='screen';
 glow(air,x,y,Math.min(70,r*1.15),'65,178,218',Math.exp(-age/260)*.86);
 const crust=1-clamp((age-95)/900);
 switch(p.kind){
  case 'ice-howitzer':{
   // A shell breaks into outward jagged plates, then settles as frost.
   for(let i=0;i<11+p.tier*2;i++){
    const a=i*2.399,dist=10+grow*(24+i%4*10);
    shard(air,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.65,a+Math.PI*.8,
     12+(i%4)*5,3+(i%3),fade*.95);
   }
   arc(air,x,y,r*.92,0,TAU,'#e9ffff',3,fade);
   snow(air,x,y,r,16,fade,age);break;
  }
  case 'ice-piston':{
   // Three heavy piston heads stamp a single cracked armor patch.
   for(let i=-1;i<=1;i++){
    const px=x+i*size*.8;
    shard(air,px,y-6,Math.PI,15+grow*25,8,crust*.9,'#defaff');
    branch(air,px,y+8,Math.PI*.5+i*.35,14+grow*23,fade);
   }
   arc(air,x,y,size*1.2+grow*17,Math.PI*.1,Math.PI*.9,'#b9efff',5,fade);break;
  }
  case 'ice-rime':{
   // Brina crawls sideways across the armor rather than bursting.
   const span=r*1.35;
   for(let i=0;i<7;i++){
    const yy=y-18+i*6,ex=x-span+grow*span*2;
    line(air,{x:x-span,y:yy},{x:ex,y:yy+i%2*4},'#b5f6ff',1.5+((i+1)%3),fade*.85);
    if(i%2===0)branch(air,ex,yy,-.9,9+grow*17,fade);
   }snow(air,x,y,r,25,fade,age);break;
  }
  case 'ice-boreal':{
   // Twin rails converge to a sharp X shaped fracture.
   for(const s of [-1,1]){
    const a={x:x+s*(18+grow*size),y:y-size*.7},b={x:x-s*size*.55,y:y+size*.7};
    line(air,a,b,s<0?'#89caff':'#f3ffff',4,fade);
    for(let i=0;i<3;i++)shard(air,x+s*(7+i*14)*grow,y+i*5,s*1.2,15+i*4,4,fade);
   }glow(air,x,y,20,'175,231,255',Math.exp(-age/200));break;
  }
  case 'ice-needle':{
   // A narrow dark bore punctures the armor and branches only at entry.
   line(air,{x:x-2,y:y-30},{x:x+2,y:y+25},'#12244a',7,crust);
   line(air,{x,y:y-35},{x,y:y+21},'#efffff',2.4,fade);
   for(let i=0;i<4;i++)branch(air,x,y,(i+.2)*TAU/4,13+grow*22,fade*.9);
   break;
  }
  case 'ice-darts':{
   // Each actual projectile has a separate embedded polar point.
   shard(air,x,y,Math.PI,22+grow*14,7,crust);
   for(let i=-2;i<=2;i++){
    const xx=x+i*10;
    line(air,{x:xx,y:y+8},{x:xx+i*4,y:y+13+grow*size},'#b3f5ff',1.4,fade);
   }break;
  }
  case 'ice-condensation':{
   // Moisture crystallizes into a six sided growth at the contact.
   for(let i=0;i<6;i++){
    const a=i*TAU/6;
    shard(air,x+Math.cos(a)*r*.27,y+Math.sin(a)*r*.2,a+Math.PI/2,
     10+grow*size*1.2,6,crust,'#d6fbff');
    branch(air,x,y,a,10+grow*size*.85,fade*.8);
   }arc(air,x,y,r*.58,0,TAU,'#ecffff',2.5,fade);break;
  }
  case 'ice-compressor':{
   // The compressed disc slams in, then two pressure rings rebound outward.
   for(let i=0;i<3;i++){
    const u=clamp((age-i*85)/480);
    if(age>=i*85)arc(air,x,y,12+u*size*2.2,0,TAU,
     i===0?'#f4ffff':'#8bdfff',i===0?5:3,(1-u)*fade);
   }for(let i=0;i<8;i++){
    const a=i*TAU/8;line(air,{x:x+Math.cos(a)*10,y:y+Math.sin(a)*7},
     {x:x+Math.cos(a)*r*.8,y:y+Math.sin(a)*r*.42},'#d5faff',2,fade);
   }break;
  }
  case 'ice-mist':{
   // A fog halo condenses into a branching crystal web.
   glow(air,x,y,r*1.2,'155,222,239',fade*.6);
   for(let i=0;i<7;i++)branch(air,x,y,i*TAU/7,11+grow*size*1.2,fade*.85);
   snow(air,x,y,r*1.3,25,fade,age,1);break;
  }
  case 'ice-inverse':{
   // The inverse dart peels the frost inward, toward an existing crystal.
   for(let i=0;i<9;i++){
    const a=i*TAU/9,dist=(1-grow)*r+7;
    shard(air,x+Math.cos(a)*dist,y+Math.sin(a)*dist*.5,a+Math.PI,
     10+grow*15,4,fade);
   }arc(air,x,y,r*.7,Math.PI*.1,Math.PI*1.5,'#c7ffff',3,fade);
   glow(air,x,y,20,'154,228,254',Math.exp(-age/230));break;
  }
 }
 if(p.tier>=2&&age<430){for(let i=0;i<p.tier*3;i++){
  const a=(i*2.399+1),d=8+grow*r*(.4+i%3*.25);
  shard(air,x+Math.cos(a)*d,y+Math.sin(a)*d*.55,a,9+i%3*3,2,fade*.7,
   p.tier===3?'#d8dcff':'#b8e9ff');
 }}
 air.restore();
}
export function drawIceWeapon(floor,air,e,age,{reduced=false,contactPose=null}={}){
 const elapsed=age-e.start,p=e.profile,hitAge=elapsed-p.flightMs;
 if(elapsed<0){if(!reduced){const pulse=clamp((elapsed+p.chargeMs)/p.chargeMs);
  glow(air,e.from.x,e.from.y,16+18*pulse,'76,169,221',pulse*.5);
  arc(air,e.from.x,e.from.y,8+14*pulse,0,TAU,'#b6f4ff',1.5,pulse*.7);
 }return;}
 if(hitAge<0){flight(floor,air,e,elapsed,reduced);return;}
 contact(floor,air,e,hitAge,weaponHullContactPoint(e.to,contactPose||{x:0,y:0,lift:0}),reduced);
}
