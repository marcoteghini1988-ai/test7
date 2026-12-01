import {clamp01,seededUnit,weaponVisualSeed} from './weaponCinematicStyle.js';
import {WIND_KINDS} from './windWeaponSpec.js';

const TAU=Math.PI*2;
const vapor=(alpha=.4)=>`rgba(219,246,250,${clamp01(alpha)})`;
const shade=(alpha=.3)=>`rgba(102,163,185,${clamp01(alpha)})`;
const ease=t=>t*t*(3-2*t);

// Every moving shape here is a density/pressure distortion in air. The weapon
// itself stays on its card; no metal silhouette is ever drawn into the arena.
export function windWeaponFlightPoint(profile,elapsed,from,to){
 const t=clamp01(elapsed/profile.flightMs),u=ease(t);
 if(t===1)return {...to};
 const perp=(profile.kind===WIND_KINDS['air-spike']?Math.sin(t*TAU*1.6)*5:
  profile.kind===WIND_KINDS['recoil-wake']?Math.sin(t*Math.PI)*11:
  profile.kind===WIND_KINDS['venturi-collapse']?Math.sin(t*Math.PI)*19:0);
 const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy)||1;
 return {x:from.x+dx*u-dy/len*perp,y:from.y+dy*u+dx/len*perp};
}
function airLine(ctx,points,width,alpha){
 ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
 ctx.strokeStyle=vapor(alpha);ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
}
function wisp(ctx,x,y,r,alpha){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,vapor(alpha*.45));g.addColorStop(.45,shade(alpha*.18));g.addColorStop(1,vapor(0));
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function arc(ctx,x,y,rx,ry,angle,start,end,alpha,width=1){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,start,end);
 ctx.strokeStyle=vapor(alpha);ctx.lineWidth=width;ctx.stroke();
}
function localFront(ctx,p,shot,from,to,progress){
 ctx.translate(p.x,p.y);
 ctx.rotate(Math.atan2(to.y-from.y,to.x-from.x));
 const depth=.76+.24*progress;
 ctx.scale(depth,depth*(shot.who==='A'?1:.86));
}
function pressureWake(ctx,profile,shot,from,front,elapsed,seed){
 const dx=front.x-from.x,dy=front.y-from.y,length=Math.hypot(dx,dy);
 if(length<12)return;
 const nx=-dy/length,ny=dx/length,kind=profile.kind;
 if(kind===WIND_KINDS['discard-cyclone']||kind===WIND_KINDS['pressure-collision'])return;
 const broad=kind===WIND_KINDS['crosswind-push']?35:kind===WIND_KINDS['pressure-collision']?29:
  kind===WIND_KINDS['discard-cyclone']?24:kind===WIND_KINDS['squall-pulse']?23:
  kind===WIND_KINDS['counter-vortex']?16:kind===WIND_KINDS['harmonic-pressure']?29:
  kind===WIND_KINDS['venturi-collapse']?19:kind===WIND_KINDS['air-spike']?8:11;
 const lanes=kind===WIND_KINDS['air-shear']?3:kind===WIND_KINDS['air-spike']?4:5;
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let lane=0;lane<lanes;lane++){
  const offset=(lane-(lanes-1)/2)*broad/Math.max(1,(lanes-1)/2);
  const phase=seededUnit(seed,lane+11)*TAU+elapsed*.004*(lane%2?1:-1);
  // Broken, curling eddies: no continuous luminous beam between the fleets.
  for(let segment=0;segment<6;segment++){
   const base=(segment+.15+seededUnit(seed,segment+lane*13)*.25)/6;
   ctx.beginPath();let start,end;
   for(let j=0;j<=8;j++){
    const u=Math.min(.99,base+j/8*.075),edge=Math.sin(Math.PI*u),
     wave=Math.sin(u*(kind===WIND_KINDS['counter-vortex']?27:18)+phase)*edge*(5+Math.abs(offset)*.33),
     spread=offset*(.45+.55*u)+wave;
    const x=from.x+dx*u+nx*spread,y=from.y+dy*u+ny*spread;
    if(j===0){ctx.moveTo(x,y);start={x,y};}else ctx.lineTo(x,y);
    if(j===8)end={x,y};
   }
   const gradient=ctx.createLinearGradient(start.x,start.y,end.x,end.y);
   gradient.addColorStop(0,vapor(0));gradient.addColorStop(.4,shade(.17));gradient.addColorStop(1,vapor(0));
   ctx.strokeStyle=gradient;ctx.lineWidth=lane%2?5:3;
   ctx.shadowColor='rgba(153,219,234,.31)';ctx.shadowBlur=10;ctx.stroke();
   ctx.shadowBlur=0;ctx.lineWidth=.9;ctx.stroke();
  }
 }
 // Uneven low-density vapor reveals the pressure front in the dark arena.
 // It follows the real flight path, never becomes a solid object or extra hit.
 for(let i=1;i<=8;i++){
  const u=i/9,drift=Math.sin(u*19+elapsed*.004+seededUnit(seed,i+40)*3)*broad*.32;
  wisp(ctx,from.x+dx*u+nx*drift,from.y+dy*u+ny*drift,
   (kind===WIND_KINDS['crosswind-push']?36:kind===WIND_KINDS['air-spike']?17:26)*Math.sin(Math.PI*u),
   .25+.08*seededUnit(seed,i+60));
 }
 ctx.restore();
}
export function drawWindWeaponFlight(ctx,profile,shot,elapsed,from,to,{reduced=false}={}){
 if(elapsed<0||elapsed>=profile.flightMs)return;
 const t=clamp01(elapsed/profile.flightMs),p=windWeaponFlightPoint(profile,elapsed,from,to),seed=weaponVisualSeed(shot);
 if(!reduced)pressureWake(ctx,profile,shot,from,p,elapsed,seed);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.shadowColor='rgba(171,228,240,.68)';ctx.shadowBlur=9;
 localFront(ctx,p,shot,from,to,t);ctx.scale(1.25+profile.tier*.06,1.25+profile.tier*.06);
 const tier=profile.tier,kind=profile.kind,count=reduced?3:7+tier*2,flow=elapsed*.012;
 if(kind===WIND_KINDS['air-shear']){
  // A single curved compression cut with a fine refractive trailing edge.
  for(let n=0;n<3+Math.min(tier,2);n++){
   const points=Array.from({length:15},(_,i)=>{const u=i/14;return [10-55*u-n*4,(u-.5)*24+Math.sin(u*Math.PI)*(-9-n*2)+Math.sin(flow-u*6)*.8];});
   airLine(ctx,points,n===0?2.1:1,.57-n*.12);
  }
  wisp(ctx,-18,0,24,.24);
 }else if(kind===WIND_KINDS['counter-vortex']){
  // Two contra-rotating streams join into ONE hollow moving vortex.
  for(const side of [-1,1]){
   const points=Array.from({length:27},(_,i)=>{const u=i/26;return [8-u*76,side*(3+11*Math.sin(u*Math.PI))+Math.sin(u*TAU*2.7+flow*side)*6*(.3+u)];});
   airLine(ctx,points,2,.48);
  }
  arc(ctx,-7,0,15,12,0,-1.3,1.3,.52,1.8);wisp(ctx,-30,0,22,.20);
 }else if(kind===WIND_KINDS['air-spike']){
  // A tapered cone of compressed air, explicitly hollow and without a tip.
  for(const s of [-1,1])airLine(ctx,[[12,0],[-46,s*11],[-78,s*17]],s===1?1.8:1.2,.53);
  for(let i=0;i<5+tier;i++){const u=i/(5+tier),x=6-u*65;
   arc(ctx,x,0,2+u*13,1.4+u*6,Math.sin(flow+u*12)*.2,-1.4,1.4,.15+u*.36,1.1);}
  wisp(ctx,-35,0,18,.24);
 }else if(kind===WIND_KINDS['squall-pulse']){
  // Stage is supplied by the actual three-turn engine, never an extra hit.
  const stage=Math.max(1,Math.min(3,shot.stage||1));
  for(let i=0;i<stage+1;i++){
   const x=-i*19,span=21+stage*5+i*4;
   airLine(ctx,Array.from({length:17},(_,j)=>{const v=j/16*2-1;return [x-8*Math.cos(v*1.3)+Math.sin(flow+i+v*5)*2,v*span];}),2.3-i*.25,.50-i*.08);
  }
  wisp(ctx,-26,0,35+stage*5,.20);
 }else if(kind===WIND_KINDS['discard-cyclone']){
  // The actual discard count modulates density, never the number of hits.
  const cards=Math.min(12,Math.max(0,shot.discardCount||0)),radius=8+cards*.55;
  for(let n=0;n<count;n++){
   const phase=n*TAU/count+flow*(n%2?1:-1);
   const points=Array.from({length:24},(_,j)=>{const u=j/23;return [-54+u*72+Math.cos(phase+u*TAU*1.9)*(radius+u*12),Math.sin(phase+u*TAU*1.9)*(11+u*24)];});
   airLine(ctx,points,n%3===0?1.7:.8,.17+n%3*.06);
  }
  wisp(ctx,-14,0,34,.22);
 }else if(kind===WIND_KINDS['crosswind-push']){
  // A broad lateral front, skewed as the ship is pushed across the table.
  const sign=shot.impactIndex%2?-1:1;
  for(let i=0;i<count;i++){
   const y=(i-(count-1)/2)*7,points=Array.from({length:16},(_,j)=>{const u=j/15;return [14-u*80+Math.sin(flow+u*9+i)*2,y+sign*(1-u)*u*24];});
   airLine(ctx,points,i===Math.floor(count/2)?2.4:1,.2+.2*(1-Math.abs(y)/45));
  }
  wisp(ctx,-14,0,40,.16);
 }else if(kind===WIND_KINDS['pressure-collision']){
  // One pressure wall behind the REAL allied hull; ship motion is separate.
  for(let i=0;i<4;i++){
   const x=-i*15;
   arc(ctx,x,0,8+i*5,36+i*3,0,-Math.PI/2,Math.PI/2,.50-i*.10,2.4);
  }
  wisp(ctx,-24,0,47,.23);
 }else if(kind===WIND_KINDS['harmonic-pressure']){
  // Standing nodes travel as one pressure wave, never multiple damage events.
  for(let n=0;n<5+tier;n++){
   const x=-n*13+8,amp=17+n*2;
   airLine(ctx,Array.from({length:25},(_,j)=>{const u=j/24;return [x+Math.sin(u*TAU*2+flow)*3,(u-.5)*amp*2];}),
    n===0?2:1.1,.48-n*.045);
   if(n%2===0)arc(ctx,x,0,3+n,amp*.4,0,0,TAU,.2,1);
  }
  wisp(ctx,-25,0,34,.18);
 }else if(kind===WIND_KINDS['venturi-collapse']){
  // Two transparent suction lanes narrow into a single pressure contact.
  for(const sign of [-1,1]){
   airLine(ctx,Array.from({length:22},(_,j)=>{const u=j/21;return [11-u*77,sign*(23*(1-u)+2)+Math.sin(flow+u*11)*2];}),
    1.7,.45);
   for(let j=0;j<4;j++)arc(ctx,-j*17,sign*(17-j*4),5+j*2,3,sign*.15,0,Math.PI,.17,1);
  }
  wisp(ctx,-50,0,25,.25);
 }else if(kind===WIND_KINDS['recoil-wake']){
  // Recoil folds into one rarefied pulse. No metallic round or second shot.
  for(let i=0;i<4+tier;i++){
   const u=i/(4+tier),x=10-u*60;
   arc(ctx,x,0,2+u*18,3+u*11,0,Math.PI*.52,Math.PI*1.48,.46-u*.26,1.3);
  }
  wisp(ctx,-20,0,22,.25);
 }
 ctx.restore();
}
export function drawWindWeaponContact(ctx,profile,shot,ms,point,{reduced=false}={}){
 if(ms<0||ms>=profile.impactMs||(!shot.fires&&!shot.defenseBlocked))return;
 const t=clamp01(ms/profile.impactMs),fade=(1-t)**1.55,kind=profile.kind;
 ctx.save();ctx.translate(point.x,point.y);ctx.globalCompositeOperation='screen';
 const size=(kind===WIND_KINDS['discard-cyclone']?48:kind===WIND_KINDS['crosswind-push']?41:kind===WIND_KINDS['pressure-collision']?53:34)+profile.tier*4;
 if(shot.defenseBlocked){arc(ctx,0,0,size*(.3+t*.6),size*(.15+t*.4),0,0,TAU,.36*fade,1.4);ctx.restore();return;}
 if(reduced){wisp(ctx,0,0,16,.14*fade);ctx.restore();return;}
 ctx.shadowColor='rgba(170,229,242,.50)';ctx.shadowBlur=13;
 arc(ctx,0,0,size*(.25+t*.65),size*(.15+t*.53),0,0,TAU,.33*fade,1.7);
 ctx.shadowBlur=0;
 const seed=weaponVisualSeed(shot),n=kind===WIND_KINDS['discard-cyclone']?15:kind===WIND_KINDS['counter-vortex']?10:7;
 for(let i=0;i<n;i++){
  const a=i*TAU/n+seededUnit(seed,i)*.28+ms*(kind===WIND_KINDS['counter-vortex']?.005:.001),r=(.15+t*.86)*size;
  const x=Math.cos(a)*r,y=Math.sin(a)*r*(kind===WIND_KINDS['crosswind-push']?.6:.85);
  arc(ctx,x,y,3+t*4,1+t*2,a,0,Math.PI*.9,fade*(.22+seededUnit(seed,i+30)*.26),.8);
 }
 if(kind===WIND_KINDS['air-shear'])airLine(ctx,[[-size*t,-size*.6],[0,0],[size*t,size*.6]],1.2,.45*fade);
 else if(kind===WIND_KINDS['pressure-collision'])arc(ctx,0,0,size*(.3+t),size*(.15+t*.8),0,0,TAU,.45*fade,2);
 else if(kind===WIND_KINDS['crosswind-push'])airLine(ctx,[[-size*(1+t),-12],[size*(1+t),12]],2,.4*fade);
 else if(kind===WIND_KINDS['discard-cyclone'])for(let i=0;i<3;i++)arc(ctx,0,0,size*(.2+t*.5+i*.1),size*(.12+t*.3),t*4+i,0,Math.PI*1.5,.32*fade,1);
 else if(kind===WIND_KINDS['harmonic-pressure'])for(let i=-1;i<=1;i++)arc(ctx,i*7,0,size*(.23+t*.45),size*(.16+t*.31),0,0,TAU,.25*fade,1);
 else if(kind===WIND_KINDS['venturi-collapse'])for(const sign of [-1,1])airLine(ctx,[[sign*size*.7,-size*.5],[sign*size*.18,0],[0,size*.14]],1.5,.4*fade);
 wisp(ctx,0,0,size*.9,.27*fade);ctx.restore();
}
