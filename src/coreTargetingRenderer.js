import {clamp01,weaponVisualSeed,seededUnit} from './weaponCinematicStyle.js';
const TAU=Math.PI*2;
// Burning gas volumes; every ember belongs to one real shot, not extra hits.
const rgba=(rgb,a)=>`rgba(${rgb},${Math.max(0,Math.min(1,a))})`;
function irregular(ctx,x,y,rx,ry,phase){
 ctx.beginPath();
 for(let i=0;i<=28;i++){
  const a=i/28*TAU,r=1+.115*Math.sin(a*3+phase)+.075*Math.sin(a*7-phase*1.4),px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
  i?ctx.lineTo(px,py):ctx.moveTo(px,py);
 }
 ctx.closePath();
}
function smoke(ctx,x,y,r,phase,alpha){
 ctx.save();ctx.globalCompositeOperation='source-over';
 const g=ctx.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r*1.35);
 g.addColorStop(0,rgba('66,39,27',alpha));g.addColorStop(.55,rgba('38,30,29',alpha*.8));g.addColorStop(1,'rgba(28,25,25,0)');
 irregular(ctx,x,y,r*1.28,r,phase);ctx.fillStyle=g;ctx.fill();ctx.restore();
}
function burningLobe(ctx,x,y,rx,ry,phase,alpha=1,hot=false){
 // Opaque fuel-rich edges retain depth against the bright board.
 const g=ctx.createRadialGradient(x+rx*.12,y-ry*.12,0,x,y,Math.max(rx,ry)*1.15);
 g.addColorStop(0,rgba(hot?'255,252,198':'255,221,106',alpha));
 g.addColorStop(.28,rgba('255,185,37',alpha));g.addColorStop(.6,rgba('245,77,4',alpha*.96));
 g.addColorStop(.85,rgba('141,26,3',alpha*.72));g.addColorStop(1,rgba('73,17,4',alpha*.08));
 irregular(ctx,x,y,rx,ry,phase);ctx.fillStyle=g;ctx.fill();
}
function tongue(ctx,x,y,length,width,angle,phase,alpha=1){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 for(let layer=0;layer<3;layer++){
  const inset=1-layer*.23,l=length*inset,w=width*inset,wave=Math.sin(phase)*w*.7;
  ctx.beginPath();ctx.moveTo(-w*.35,-w*.5);
  ctx.bezierCurveTo(l*.12,-w*1.1,l*.42,-w*.7+wave,l*.66,-w*.25);
  ctx.bezierCurveTo(l*.84,wave*.7,l*.8,-w*.55,l,Math.sin(phase*1.3)*w*.35);
  ctx.bezierCurveTo(l*.65,w*.1-wave,l*.55,w*.7,l*.28,w*.65);
  ctx.bezierCurveTo(l*.05,w*.95,-w*.5,w*.3,-w*.35,-w*.5);
  const g=ctx.createLinearGradient(0,0,l,0);
  g.addColorStop(0,rgba(['231,62,3','255,148,13','255,239,139'][layer],alpha));
  g.addColorStop(.58,rgba(['197,35,3','255,108,4','255,203,56'][layer],alpha*.85));
  g.addColorStop(1,rgba('203,37,3',0));ctx.fillStyle=g;ctx.fill();
 }
 ctx.restore();
}
function ember(ctx,x,y,size,alpha){
 ctx.fillStyle=rgba('255,179,46',alpha);ctx.fillRect(x,y,size,size*.65);
 ctx.fillStyle=rgba('255,245,173',alpha);ctx.fillRect(x,y,Math.max(.5,size*.45),Math.max(.5,size*.32));
}
export function coreTargetingFlightPoint(h,age,to){
 const t=clamp01(age/h.flightMs);if(t===1)return {x:to.x,y:to.y};
 const core=h.family==='core',u=core?.22*t+.78*t**1.18:.12*t+.88*t**.87;
 const dx=to.x-h.originX,dy=to.y-h.originY,n=Math.hypot(dx,dy)||1;
 // A shallow S steering path straightens into the true hull.
 const bend=core?0:Math.sin(t*Math.PI)*Math.cos(t*Math.PI)*(h.who==='B'?-1:1)*(54+h.tier*7);
 return {x:h.originX+dx*u-dy/n*bend,y:h.originY+dy*u+dx/n*bend};
}
function flightBasis(h,age,to){
 const p=coreTargetingFlightPoint(h,age,to),q=coreTargetingFlightPoint(h,Math.max(0,age-8),to);
 const dx=p.x-q.x,dy=p.y-q.y;
 return {p,angle:dx||dy?Math.atan2(dy,dx):Math.atan2(to.y-h.originY,to.x-h.originX),depth:.65+.4*clamp01(p.y/800)};
}
export function drawCoreTargetingFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<-(h.chargeMs||0)||age>=h.flightMs)return;
 const core=h.family==='core',v=flightBasis(h,Math.max(0,age),to),seed=weaponVisualSeed(h),tier=h.tier;
 ctx.save();ctx.globalCompositeOperation='source-over';
 if(age<0){
  const q=clamp01(1+age/h.chargeMs),dir=h.who==='B'?1:-1;
  for(let i=0;i<(reduced?1:3);i++)tongue(ctx,h.originX+(i-1)*5,h.originY-dir*6,10+q*24,3+q*4,dir*Math.PI/2,age*.025+i,q*.8);
  ctx.restore();return;
 }
 const tails=reduced?3:core?10+tier*2:15+tier*2;
 for(let i=tails;i>0;i--){
  const lag=i*(core?11:9),q=coreTargetingFlightPoint(h,Math.max(0,age-lag),to),f=1-i/(tails+1),j=(seededUnit(seed,i)-.5)*2;
  smoke(ctx,q.x+j*(core?12:8)*v.depth,q.y-i*.8,(core?11:6)*v.depth*(.6+i/tails),age*.006+i,(core?.25:.31)*f);
 }
 ctx.save();ctx.translate(v.p.x,v.p.y);ctx.rotate(v.angle);ctx.scale(v.depth,v.depth);
 const phase=age*.022,boost=h.boosted?1.12:1;ctx.scale(boost,boost);
 if(core){
  // Rolling cauliflower combustion front, without a polished sphere or halo.
  const r=13+tier*1.1;
  for(let i=0;i<(reduced?3:6+tier);i++){
   const a=i*2.399+phase*.13,y=Math.sin(a)*r*.7;
   tongue(ctx,-r*.3,y,23+tier*4+(i%3)*6,5+(i%2)*2,Math.PI+Math.sin(a)*.26,phase+i,.85);
  }
  const lobes=reduced?3:5+tier*2;
  for(let i=0;i<lobes;i++){
   const a=i*TAU/lobes+phase*.12,reach=r*(.4+.13*Math.sin(phase*.7+i));
   burningLobe(ctx,Math.cos(a)*reach,Math.sin(a)*reach*.85,r*(.58+.1*Math.sin(i+phase)),r*.58,phase+i,.92,i%3===0);
  }
  burningLobe(ctx,r*.12,0,r*.6,r*.53,-phase,.98,true);
 }else{
  // One asymmetric, soot-rich flame crest, never a geometric energy dart.
  const w=9+tier,length=32+tier*4;
  tongue(ctx,7,0,length,w,Math.PI,phase,1);
  for(let i=0;i<(reduced?2:5+tier);i++){
   const u=i/(4+tier),x=6-length*u,y=Math.sin(u*5-phase*.55)*w*.45;
   burningLobe(ctx,x,y,7*(1-u*.55),w*(.65-u*.33),phase+i,.9,i===0);
   if(!reduced)tongue(ctx,x,y+w*.35,15+u*11,w*.4,Math.PI+.5+Math.sin(phase+i)*.17,phase-i,.7);
  }
  if(tier===3&&!reduced)for(const side of [-1,1]){
   const curl=phase*.6+side;
   for(let j=0;j<4;j++){const a=curl+j*.5;burningLobe(ctx,-13-j*3,side*(5+Math.sin(a)*4),5-j*.6,3.5,phase+j,.75,j===0);}
   tongue(ctx,-9,side*7,24,3.5,Math.PI+side*.5,phase+side,.85);
  }
 }
 if(!reduced)for(let i=0;i<5+tier*2;i++){
  const t=(age*.0015+seededUnit(seed,i+50))%1;
  ember(ctx,-12-t*(core?48:64),Math.sin(i*2.399+age*.008)*(core?14:9)*t,1.3+(i%2)*.6,(1-t)*.8);
 }
 ctx.restore();ctx.restore();
}
export function drawCoreTargetingContact(ctx,h,age,p,{reduced=false}={}){
 if(age<0||age>=h.impactMs)return;
 const core=h.family==='core',t=age/h.impactMs,fade=(1-t)**1.4,r=Math.max(18,Math.min(32,p.radius||24)),seed=weaponVisualSeed(h);
 ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='source-over';
 if(h.blocked){
  ctx.beginPath();ctx.ellipse(0,0,r*.85,r*.52,0,0,TAU);ctx.strokeStyle=rgba('156,224,255',fade*.85);ctx.lineWidth=1.6;ctx.stroke();
  for(const side of [-1,1])tongue(ctx,side*r*.25,0,r*.6,3,side<0?Math.PI:0,age*.03,fade*.7);
  ctx.restore();return;
 }
 if(h.actualDamage<=0){ember(ctx,0,0,2,fade*.5);ctx.restore();return;}
 if(core){
  const expand=1-Math.exp(-age/85),rise=age*.025;
  if(!reduced)for(let i=0;i<7+h.tier;i++){
   const a=i*2.399;smoke(ctx,Math.cos(a)*r*.48*expand,-rise-i*2+Math.sin(a)*r*.2,r*(.24+t*.35),age*.009+i,fade*.34);
  }
  // One rising deflagration. Lobes cannot create additional HP events.
  const lobes=reduced?3:7+h.tier*2;
  for(let i=0;i<lobes;i++){
   const a=i*2.399,x=Math.cos(a)*r*.57*expand,y=Math.sin(a)*r*.25*expand-rise*(.3+(i%3)*.2);
   burningLobe(ctx,x,y,r*(.2+expand*.21)*fade+.2,r*(.19+expand*.25)*fade+.2,age*.02+i,fade*.9,i%3===0);
  }
  for(let i=0;i<(reduced?2:4+h.tier);i++){
   const x=(i/(3+h.tier)-.5)*r*.95;
   tongue(ctx,x,-r*.04,r*(.55+expand*.45)*fade,6*fade+.2,-Math.PI/2+(i%2?-.25:.22),age*.03+i,fade);
  }
 }else{
  // One tangential flame splash, never a radial blast or persistent Burn.
  const sweep=clamp01(age/240),side=h.who==='B'?-1:1;
  ctx.save();ctx.rotate(side*.3);
  for(let i=0;i<(reduced?3:8+h.tier);i++){
   const u=i/(7+h.tier),a=-Math.PI*.82+u*Math.PI*1.17,x=Math.cos(a)*r*.65*sweep,y=Math.sin(a)*r*.35*sweep;
   tongue(ctx,x,y,r*(.45+.22*Math.sin(u*Math.PI))*fade,4.8*fade+.2,a-Math.PI/2+side*.25,age*.027+i,fade);
   if(!reduced)smoke(ctx,x+side*age*.012,y-age*.021,4+t*7,age*.01+i,fade*.3);
  }
  burningLobe(ctx,0,0,6*fade+.1,4*fade+.1,age*.02,fade,true);ctx.restore();
 }
 if(!reduced)for(let i=0;i<(core?15:11)+h.tier*3;i++){
  const a=seededUnit(seed,i)*TAU,speed=.025+seededUnit(seed,i+80)*.05;
  const x=Math.cos(a)*age*speed,y=Math.sin(a)*age*speed*.42-age*.025;
  ember(ctx,x,y,1+seededUnit(seed,i+40)*1.5,fade*(.45+seededUnit(seed,i+90)*.5));
 }
 ctx.restore();
}
