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
 const u=h.family==='abyss'?.12*t+.88*t**1.08:h.family==='ram'?.24*t+.76*t**1.3:t;
 const dx=to.x-h.originX,dy=to.y-h.originY,n=Math.hypot(dx,dy)||1;
 const bend=h.family==='twin'?Math.sin(t*Math.PI)*(h.impactIndex%2?-1:1)*21:h.family==='tracking'?Math.sin(t*Math.PI)*(h.impactIndex%2?-1:1)*(32+h.tier*4)*(.55+.45*t):h.family==='lateral'?Math.sin(t*Math.PI)*(44+h.tier*7):h.family==='low'?Math.sin(t*Math.PI)*9:0;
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
 const seed=weaponVisualSeed(h),time=age*.012,flip=h.impactIndex%2?-1:1,width=39+Math.max(0,h.tier-1)*3;
 ctx.save();ctx.scale(1,flip);
 // Crosswise, overturning ribs of moving water, separated by open tears. There
 // is no closed panel silhouette: the rear dissolves into free liquid fingers.
 const rows=reduced?5:12+Math.max(0,h.tier-1)*2;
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
 const count=reduced?16:105+Math.max(0,h.tier-1)*14;
 for(let i=0;i<count;i++){
  const life=(seededUnit(seed,i+10)+age*(.0012+seededUnit(seed,i+41)*.001))%1,v=seededUnit(seed,i+80)*2-1;
  const x=8-life*(i%4?18:63)+Math.cos(v*2.7-time*.6)*6+Math.sin(v*13-time*2-life*4)*3;
  const y=v*width+Math.sin(v*11-time)*2+v*life*6;
  const size=.6+seededUnit(seed,i+160)*(i%4?1.6:.9),alpha=(1-life)*.85;
  if(i%4)foam(ctx,x,y,size,alpha);else droplet(ctx,x,y,size,alpha,1+life*1.8,v*.8);
 }
 if(h.tier>=2&&!reduced)for(let k=0;k<h.tier-1;k++){
  const pts=Array.from({length:22},(_,i)=>{const v=i/21*2-1;return {x:-12-k*7+Math.sin(v*12-time*(k%2?-1:1)*1.4)*4,y:v*width*.9};});
  ribbon(ctx,pts,u=>1+Math.sin(u*17-time)*.6,'167,227,234',.45);
 }
 if(!reduced)for(let i=0;i<24;i++){
  const life=(seededUnit(seed,i+330)+age*.0022)%1,v=seededUnit(seed,i+370)*2-1;
  droplet(ctx,17+life*15+Math.sin(i+time)*2,v*(width+life*19),.7+seededUnit(seed,i+400)*1.25,(1-life)*.8,1.3,v);
 }
 ctx.restore();
}

// A single hollow rolling stream, not the ionic double helix: broad water
// membranes convect, pinch into ligaments and shed froth along open surfaces.
function helicalStream(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.012+(h.repeatTurn?Math.PI*.65:0),len=87+h.tier*4;
 const layers=2;
 for(let j=0;j<layers;j++){
  const phase=time+j*3.35,pts=[];
  for(let i=0;i<=30;i++){
   const u=i/30,env=Math.sin(u*Math.PI)**.45,a=u*TAU*(.86+.13*Math.sin(time*.4))-phase;
   pts.push({x:-len*(1-u)+Math.sin(u*13-time+j)*2,y:(Math.sin(a)+.28*Math.sin(a*2.7+time))*(12+h.tier)*env+Math.sin(u*29-time*2+j)*1.9});
  }
  ribbon(ctx,pts,u=>(1.8+Math.sin(u*Math.PI)**.5*(6.2+h.tier*.55))*(.82+.3*Math.sin(u*21-time*1.6+j)),j%2?'94,186,208':'24,110,146',j%2?.55:.43);
  for(let k=0;k<(reduced?1:4);k++){
   const from=(Math.floor(age*.012)+k*7+j*3)%25,part=pts.slice(from,from+5);
   ribbon(ctx,part,u=>.6+Math.sin(u*Math.PI)*.6,'212,246,247',.66);
   const p=part.at(-1);foam(ctx,p.x,p.y,.8+(k%2)*.4,.75);
  }
 }
 // Torn outer skins are additional liquid detail within this ONE engine hit.
 if(h.tier>=2&&!reduced)for(const sign of [-1,1]){
  const pts=Array.from({length:24},(_,i)=>{const u=i/23;return {x:-len*(1-u),y:sign*(13+h.tier)*Math.sin(u*Math.PI)**.55+Math.sin(u*19-time*1.7+sign)*3.1};});
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u)*(h.tier===3?2.2:1.2),'149,220,232',.33);
 }
 for(let i=0;i<(reduced?5:28+h.tier*8);i++){
  const life=(seededUnit(seed,i+400)+age*(.0011+seededUnit(seed,i+420)*.001))%1;
  const a=life*TAU*(.86+.13*Math.sin(time*.4))-time+seededUnit(seed,i+450)*.8,x=-len*(1-life),y=Math.sin(a)*(13+h.tier)+Math.sin(i)*4;
  if(i%3)foam(ctx,x,y,.55+seededUnit(seed,i+480)*1.15,.42+life*.35);
  else droplet(ctx,x-8,y+Math.sin(i)*life*9,.8+seededUnit(seed,i+500),.7,1.3+life,.35*Math.sin(a));
 }
 droplet(ctx,0,0,2.2,.9,1.3);foam(ctx,-1,-1,1.1,.85);
}
function spreadingFan(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.012,len=73+h.flowTier*6,span=18+h.flowTier*7,n=reduced?5:13;
 // Open bands of water merge into a spreading sheet but keep tears and holes.
 for(let j=0;j<n;j++){
  const v=(j/(n-1)-.5)*2,pts=[];
  for(let i=0;i<=20;i++){
   const u=i/20;pts.push({x:-len*(1-u)+Math.sin(v*8-time*1.4)*u*3,y:v*span*(.14+.86*u)+Math.sin(u*13-time*2+v*3)*(1+u*1.6)});
  }
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u*.92)**.5*(2+u*.9)*(1-.3*Math.abs(v)),j%3===0?'35,112,148':'106,193,216',.33);
  const p=pts.at(-1);if(j%2===0)foam(ctx,p.x,p.y,1.1+(j%3)*.35,.8);
  if(!reduced){const at=(Math.floor(time*1.5)+j*3)%15;ribbon(ctx,pts.slice(at,at+5),.55,'218,247,247',.6);}
 }
 const count=reduced?8:60+h.flowTier*16;
 for(let i=0;i<count;i++){
  const life=(seededUnit(seed,i+550)+age*.0017)%1,v=(seededUnit(seed,i+590)-.5)*2;
  const x=3-life*len*.8+Math.sin(v*8-time*1.4)*3,y=v*span*(1-life*.7)+Math.sin(i+time)*1.6;
  if(i%3)foam(ctx,x,y,.55+seededUnit(seed,i+620)*1.25,(1-life)*.76);
  else droplet(ctx,x,y,.8+seededUnit(seed,i+650),.68*(1-life),1+life*1.7,v*.55);
 }
 // The approved Rare surface stays intact. Epic aeration and Legendary
 // torn return folds evolve this same ONE lobe without extra damage events.
 if(h.tier>=2&&!reduced){
  for(let i=0;i<18+(h.tier-2)*12;i++){
   const u=(seededUnit(seed,i+940)+age*.0021)%1,v=(seededUnit(seed,i+970)-.5)*2;
   foam(ctx,-len*u,v*span*(1-u*.68),.6+seededUnit(seed,i+1000)*.9,(1-u)*.55);
  }
  if(h.tier===3)for(const side of [-1,1]){
   const pts=Array.from({length:18},(_,i)=>{const u=i/17;return {x:-len*(1-u),y:side*span*(.2+.65*u)+Math.sin(u*12-time*1.6+side)*4*u};});
   ribbon(ctx,pts,u=>Math.sin(Math.PI*u)*1.5,'178,232,238',.48);
  }
 }
}

// A slender steered jet keeps a real curved, advecting tail. Broken highlights
// and detached drops express water; no glowing beam or solid projectile cap.
function trackingJet(ctx,h,age,to,reduced){
 const seed=weaponVisualSeed(h),time=age*.012,n=reduced?10:28;
 const make=(offset=0)=>Array.from({length:n},(_,i)=>{
  const u=i/(n-1),ms=Math.max(0,age-(1-u)*(240+h.tier*25)),p=waterWeaponFlightPoint(h,ms,to),q=waterWeaponFlightPoint(h,Math.max(0,ms-8),to),dx=p.x-q.x,dy=p.y-q.y,l=Math.hypot(dx,dy)||1;
  const wave=Math.sin(u*25-time*2)*(.6+u*.6)+Math.sin(u*49-time*3.1)*.4+offset;
  return {x:p.x-dy/l*wave,y:p.y+dx/l*wave};
 });
 const spine=make();ribbon(ctx,spine,u=>(1.4+u*1.5)*(1+.25*Math.sin(u*27-time*2)),'39,130,165',.5);
 for(const side of [-1,1]){
  const pts=make(side*(1.1+h.tier*.2));
  ribbon(ctx,pts,u=>.55+Math.sin(u*24-time*2.7)**2*.7,'139,214,228',.4);
  for(let j=0;j<(reduced?1:4);j++){const at=(Math.floor(age*.018)+j*5+(side+1))%(n-4);ribbon(ctx,pts.slice(at,at+4),.48,'229,250,247',.72);}
 }
 if(h.tier>=2&&!reduced){
  const film=make(3+Math.sin(time)*.7);ribbon(ctx,film,u=>Math.sin(Math.PI*u)*1.2,'86,177,204',.38);
  if(h.tier===3){const torn=make(-3.2);for(let j=0;j<3;j++)ribbon(ctx,torn.slice(3+j*7,8+j*7),.8,'198,239,239',.55);}
 }
 for(let i=0;i<(reduced?4:24+h.tier*5);i++){
  const life=(seededUnit(seed,i+1100)+age*.0018)%1,index=Math.min(n-1,Math.floor(life*(n-1))),p=spine[index],side=seededUnit(seed,i+1130)>.5?1:-1;
  droplet(ctx,p.x+side*(1-life)*(2+seededUnit(seed,i+1160)*5),p.y+Math.sin(i)*3,.55+seededUnit(seed,i+1190),.7,1.3);
 }
 const nose=spine.at(-1);for(let i=0;i<(reduced?3:9);i++)foam(ctx,nose.x+Math.sin(time+i)*1.8,nose.y+Math.cos(time+i)*2,.6+(i%3)*.2,.7);
}
// A dense short hydraulic shove with a blunt SOFT front. Open turbulent ribs
// shear off into sheets and heavy drops; no smooth sphere, ring or glass tube.
function hydraulicRam(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.012,span=21+h.flowTier*3+(h.tier-1)*2,len=40+h.flowTier*5+(h.tier-1)*4,n=reduced?5:12+(h.tier-1)*2;
 for(let j=n-1;j>=0;j--){
  const lag=j/(n-1),pts=Array.from({length:22},(_,i)=>{const v=i/21*2-1;return {x:4-lag*len+Math.sin(v*9-time*1.4-lag*5)*(2+lag*2)+Math.cos(v*2.6)*5,y:v*span*(.78+.22*(1-lag))+Math.sin(v*15-time*2+lag*4)*1.7};});
  ribbon(ctx,pts,u=>(2.5+Math.sin(u*16-time+j)*.9)*(1-lag*.55),j%3?'42,136,168':'135,207,222',.48*(1-lag*.5));
  if(j<3)for(let k=0;k<(reduced?2:5);k++){const at=(k*4+Math.floor(time))%17;ribbon(ctx,pts.slice(at,at+4),.75,'227,248,244',.8-lag*.2);}
 }
 for(let i=0;i<(reduced?12:82+h.flowTier*19+(h.tier-1)*15);i++){
  const life=(seededUnit(seed,i+1230)+age*.0014)%1,v=seededUnit(seed,i+1270)*2-1,x=5-life*len+Math.sin(v*9-time*1.4-life*5)*3,y=v*span+Math.sin(v*15-time*2)*1.7;
  if(i%3)foam(ctx,x,y,.7+seededUnit(seed,i+1300)*1.35,(1-life*.7)*.8);
  else droplet(ctx,x-life*8,y+v*life*12,1+seededUnit(seed,i+1330)*1.7,(1-life)*.85,1.2+life,v*.4);
 }
}
// Bassa Marea is one shallow, retreating lamina: its edge pulls backward as
// droplets peel off. It never splits into the target fan's separate fingers.
function recedingSheet(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.012,len=95+h.tier*5,span=7+h.tier*1.3;
 for(let row=0;row<(reduced?4:9);row++){
  const lag=row/(reduced?3:8),pts=Array.from({length:25},(_,i)=>{const u=i/24;return {x:-len*(1-u)-lag*13+Math.sin(u*19-time*1.3+row)*2,y:(lag-.5)*span*2+Math.sin(u*15-time*2+row)*1.6};});
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u)**.45*(1.9+(1-lag)*1.9),'44,137,171',.28+(1-lag)*.19);
  if(row%3===0)ribbon(ctx,pts.slice(8,21),.55,'223,249,245',.63);
 }
 // The returning water rolls under its own leading edge.
 if(h.tier>=2){
  const edges=h.tier===3?[-1,1]:[1];
  for(const sign of edges){
   const lip=Array.from({length:24},(_,j)=>{
    const u=j/23,fold=Math.sin(u*Math.PI);
    return {x:4-u*len*.86,y:sign*(span*(.62+fold)+Math.sin(u*11+time)*2.5)};
   });
   ribbon(ctx,lip,u=>Math.sin(Math.PI*u)*(h.tier===3?3.5:2.7),'106,194,210',.78);
   if(h.tier===3)for(const start of [3,11,18])ribbon(ctx,lip.slice(start,start+4),.9,'221,248,244',.85);
  }
 }
 for(let i=0;i<(reduced?8:45+h.tier*9);i++){
  const life=(seededUnit(seed,i+1700)+age*.0015)%1,v=(seededUnit(seed,i+1750)-.5)*2;
  droplet(ctx,-len*life-10*life,v*span*(1+life*1.8)+Math.sin(time+i)*1.4,.65+seededUnit(seed,i+1780)*1.3,(1-life)*.76,1.5,v*.3);
 }
}
// Alta Marea has ONE tall advancing bore, curling in the direction of travel.
// A collapsing rear waterfall distinguishes it from the two transverse twins.
function floodgateSurge(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.009,n=reduced?6:15+h.tier*2;
 for(let j=n-1;j>=0;j--){
  const lag=j/(n-1),pts=Array.from({length:27},(_,i)=>{const u=i/26,arch=Math.sin(Math.PI*u)**.8;return {x:-58*lag+u*30+Math.sin(u*12-time+lag*5)*3,y:(u-.48)*(22+h.tier*3)-arch*(29+h.tier*4)*(1-lag*.46)+Math.sin(u*20-time*2+j)*1.5};});
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u)**.55*(2.5+(1-lag)*4),'27,119,155',.24+(1-lag)*.25);
  if(j<3)ribbon(ctx,pts.slice(4,23),1.1,'221,248,244',.66);
 }
 if(h.tier===3){
  // Water spills back from the single overhanging crest in a broken curtain.
  for(let j=0;j<(reduced?4:9);j++){
   const falling=Array.from({length:15},(_,i)=>{
    const u=i/14;
    return {x:8-j*4-u*(15+j)+Math.sin(u*5+time+j)*2,y:-30+u*u*(36+j*2)};
   });
   ribbon(ctx,falling,u=>(1-u)*2.8+.35,j%2?'114,203,218':'190,233,234',.72);
  }
 }
 for(let i=0;i<(reduced?9:90+h.tier*16);i++){
  const life=(seededUnit(seed,i+1800)+age*.0016)%1,x=17-life*69,y=-33+life*43+(seededUnit(seed,i+1850)-.5)*25;
  i%3?foam(ctx,x,y,.6+seededUnit(seed,i+1880)*1.5,(1-life)*.65):droplet(ctx,x,y,.8+seededUnit(seed,i+1910)*1.5,(1-life)*.75,1.3);
 }
}
function sideChannel(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.014,len=95+h.tier*4,n=reduced?6:18;
 for(let j=0;j<n;j++){
  const v=(j/(n-1)-.5)*2,pts=Array.from({length:26},(_,i)=>{const u=i/25;return {x:-len*(1-u),y:v*(4+h.tier)+Math.sin(u*7.5-time*.7)*8*(1-u*.35)+Math.sin(u*21-time*2+j)*1.2};});
  ribbon(ctx,pts,u=>(1.1+Math.sin(Math.PI*u)*1.7)*(1-.3*Math.abs(v)),j%3?'55,149,180':'123,210,226',.3);
  if(j%4===0)ribbon(ctx,pts.slice(10,21),.45,'225,249,247',.7);
 }
 if(h.tier>=2){
  const banks=h.tier===3?[-1,1]:[1];
  for(const bank of banks){
   const current=Array.from({length:30},(_,j)=>{
    const u=j/29,curve=h.tier===3?Math.sin(u*9-time*.68):.85;
    return {x:-len*(1-u),y:Math.sin(u*7.5-time*.7)*8*(1-u*.35)+bank*Math.sin(u*Math.PI)*curve*12};
   });
   ribbon(ctx,current,u=>Math.sin(u*Math.PI)*2.4+.4,'132,216,224',.82);
  }
 }
 for(let i=0;i<(reduced?5:42+h.tier*7);i++){
  const life=(seededUnit(seed,i+1950)+age*.0018)%1,x=-len*life,y=Math.sin(life*7.5-time*.7)*8+(seededUnit(seed,i+1980)-.5)*(8+life*13);
  droplet(ctx,x,y,.55+seededUnit(seed,i+2010)*1.5,(1-life)*.72,1.7);
 }
}
function isobaricPulse(ctx,h,age,reduced){
 const seed=weaponVisualSeed(h),time=age*.014+(h.repeatTurn?Math.PI*.6:0),len=58+h.tier*3;
 // Compressible water folds are open, ragged and oscillating, never a hard ring.
 for(let j=0;j<(reduced?5:12);j++){
  const lag=j/(reduced?4:11),pts=Array.from({length:27},(_,i)=>{const v=i/26*2-1;return {x:9-lag*len+Math.cos(v*2.6-time*1.8)*6+Math.sin(v*11-time*3-lag*8)*3,y:v*(15+h.tier*1.4)*(1-lag*.3)+Math.sin(v*12-time*2+j)*1.7};});
  ribbon(ctx,pts,u=>(1.4+Math.sin(Math.PI*u)*2.3)*(1-lag*.4),j%3?'53,147,178':'148,219,229',.25+(1-lag)*.22);
  if(j<2)for(let k=3;k<25;k+=4)foam(ctx,pts[k].x,pts[k].y,.7+(k%3)*.25,.78);
 }
 if(h.tier>=2){
  const folds=h.tier===3?4:2;
  for(let j=0;j<folds;j++){
   const pleat=Array.from({length:21},(_,i)=>{
    const v=i/10-1,bulge=1-v*v;
    return {x:6-j*11+bulge*Math.sin(time*.82+j*(h.tier===3?1.8:.65))*11,y:v*(18+3*j)};
   });
   ribbon(ctx,pleat,u=>.8+Math.sin(Math.PI*u)*2.2,j%2?'98,197,214':'171,227,233',.77);
  }
 }
 for(let i=0;i<(reduced?7:57+h.tier*8);i++){
  const life=(seededUnit(seed,i+2060)+age*.002)%1,v=seededUnit(seed,i+2090)*2-1;
  droplet(ctx,8-life*len,v*(14+life*12)+Math.sin(time+i)*2,.65+seededUnit(seed,i+2120)*1.6,(1-life)*.8,1.2+life);
 }
}
function tidalContact(ctx,h,age,r,fade,reduced){
 const t=age/1000,early=Math.exp(-t*(h.family==='high'?3.2:5.4)),seed=weaponVisualSeed(h),high=h.family==='high',lateral=h.family==='lateral',isobar=h.family==='isobar';
 const n=reduced?3:high?13:isobar?9:7;
 for(let j=0;j<n;j++){
  const v=(j/(n-1)-.5)*2,pts=Array.from({length:16},(_,i)=>{const u=i/15;return {x:(lateral?u*2-.25:u-.5)*r*(high?3.1:lateral?2.3:1.9)*(1-Math.exp(-t*12)),y:v*(high?15:isobar?11:6)+Math.sin(u*13-t*22+j)*2-u*(high?15:4)*t};});
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u)*(high?4.6:isobar?3.5:2.1)*early,'67,163,193',fade*.48);
  if(!reduced&&j%2===0)for(let k=2;k<15;k+=4)foam(ctx,pts[k].x,pts[k].y,1+(k%3)*.2,early*.7);
 }
 for(let i=0;i<(reduced?9:high?70:lowContactCount(h));i++){
  const a=seededUnit(seed,i+2150)*TAU,travel=high?100:lateral?75:isobar?52:39;
  droplet(ctx,(lateral?Math.abs(Math.cos(a)):Math.cos(a))*t*travel,Math.sin(a)*t*(high?41:22)-t*(high?65:29)+t*t*88,.65+seededUnit(seed,i+2180)*(high?2.2:1.5),fade*.84,1.3,a);
 }
}
const lowContactCount=h=>h.family==='low'?28:43;
function trackingContact(ctx,h,age,r,fade,reduced){
 const t=age/1000,k=1-Math.exp(-t*18),side=h.impactIndex%2?-1:1,early=Math.exp(-t*5),seed=weaponVisualSeed(h);
 for(let j=0;j<(reduced?2:5);j++){
  const pts=Array.from({length:20},(_,i)=>{const u=i/19;return {x:side*(u-.3)*r*1.9*k,y:(u-.5)*r*.55*k-Math.sin(u*Math.PI)*9*early+Math.sin(u*18-t*24+j)*1.4};});
  ribbon(ctx,pts,u=>Math.sin(u*Math.PI)*(2.1+j*.2)*early,j%2?'119,204,221':'39,132,168',fade*.55);
  if(!reduced)for(let i=2;i<19;i+=3)foam(ctx,pts[i].x,pts[i].y,.7+(i%2)*.4,early*.8);
 }
 for(let i=0;i<(reduced?5:25+h.tier*4);i++){
  const v=seededUnit(seed,i+1400)*2-1;droplet(ctx,side*t*(25+seededUnit(seed,i+1430)*55),v*t*35-t*45+t*t*85,.65+seededUnit(seed,i+1460)*1.35,fade*.9,1.5,side*.4);
 }
}
function ramContact(ctx,h,age,r,fade,reduced){
 const t=age/1000,k=1-Math.exp(-t*20),early=Math.exp(-t*4.4),seed=weaponVisualSeed(h);
 for(const side of [-1,1])for(let j=0;j<(reduced?2:5);j++){
  const pts=Array.from({length:19},(_,i)=>{const u=i/18;return {x:side*u*r*(1.2+h.flowTier*.12)*k,y:-Math.sin(u*Math.PI)*(9+j*2)*early+Math.sin(u*14-t*16+j)*2};});
  ribbon(ctx,pts,u=>(1-u)**.7*(4.8+h.flowTier*.7)*early,j%2?'127,211,224':'31,121,160',fade*.55);
  if(!reduced)for(let i=1;i<18;i+=3)foam(ctx,pts[i].x,pts[i].y,1+(i%3)*.3,early*.83);
 }
 for(let i=0;i<(reduced?8:43+h.flowTier*8+(h.tier-1)*12);i++){
  const a=seededUnit(seed,i+1500)*TAU,speed=40+seededUnit(seed,i+1530)*55;
  droplet(ctx,Math.cos(a)*speed*t,Math.sin(a)*speed*t*.48-(32+seededUnit(seed,i+1560)*28)*t+t*t*83,1+seededUnit(seed,i+1590)*2.1,fade*.92,1.1+early*.5,a);
 }
}
function torsionalContact(ctx,h,age,r,fade,reduced){
 const t=age/1000,expand=1-Math.exp(-t*14),early=Math.exp(-t*4.5),phase=t*6+(h.repeatTurn?Math.PI:0),seed=weaponVisualSeed(h);
 for(let j=0;j<(reduced?2:3);j++){
  const pts=Array.from({length:28},(_,i)=>{const u=i/27,a=u*Math.PI*.85+phase*.6+j*2.2,rad=r*(.08+u*1.2)*expand;return {x:Math.cos(a)*rad,y:Math.sin(a)*rad*.43-Math.sin(u*Math.PI)*13*early};});
  ribbon(ctx,pts,u=>Math.sin(Math.PI*u)*(3.1+h.tier*.35)*early,'67,166,196',fade*.6);
  if(!reduced)for(let i=3;i<26;i+=4)foam(ctx,pts[i].x,pts[i].y,.9+(i%3)*.25,early*.75);
 }
 for(let i=0;i<(reduced?5:27+h.tier*4);i++){
  const a=seededUnit(seed,i+700)*TAU+phase*.25,speed=40+seededUnit(seed,i+730)*48;
  droplet(ctx,Math.cos(a)*t*speed,Math.sin(a)*t*speed*.42-(40+seededUnit(seed,i+760)*30)*t+85*t*t,.8+seededUnit(seed,i+790)*1.6,fade*.9,1.3,a);
 }
}
function fanContact(ctx,h,age,r,fade,reduced){
 const time=age/1000,early=Math.exp(-time*5),spread=1-Math.exp(-time*13),direction=h.who==='A'?-1:1,seed=weaponVisualSeed(h);
 for(let j=0;j<(reduced?3:7);j++){
  const pts=Array.from({length:18},(_,i)=>{const u=i/17;return {x:(u-.5)*r*2.7*spread,y:direction*(Math.sin(u*Math.PI)*(5+j*2)*spread)+Math.sin(u*16-time*17+j)*1.7};});
  ribbon(ctx,pts,u=>Math.sin(u*Math.PI)*3.5*early,j%2?'111,203,222':'33,122,160',fade*.42);
  if(!reduced)for(let i=1;i<17;i+=3)foam(ctx,pts[i].x,pts[i].y,.85+(i%2)*.4,early*.8);
 }
 for(let i=0;i<(reduced?5:33);i++){
  const side=seededUnit(seed,i+820)*2-1,x=side*time*(65+seededUnit(seed,i+850)*35),y=direction*(1-Math.abs(side))*time*35-time*30+time*time*72;
  droplet(ctx,x,y,.75+seededUnit(seed,i+880)*1.65,fade*.85,1.4,side*.6);
 }
}

export function drawWaterWeaponFlight(ctx,h,age,to,{reduced=false}={}){
 if(age<-(h.chargeMs||0)||age>=h.flightMs)return;
 ctx.save();ctx.globalCompositeOperation='source-over';
 if(age<0){const q=clamp01(1+age/h.chargeMs);for(let i=0;i<(reduced?2:6);i++)droplet(ctx,h.originX+(i-2.5)*3,h.originY,1+q*2,q*.55,1.7);ctx.restore();return;}
 if(h.family==='tracking'){trackingJet(ctx,h,age,to,reduced);ctx.restore();return;}
 const p=waterWeaponFlightPoint(h,age,to),prior=waterWeaponFlightPoint(h,Math.max(0,age-8),to),dx=p.x-prior.x,dy=p.y-prior.y;
 const angle=dx||dy?Math.atan2(dy,dx):Math.atan2(to.y-h.originY,to.x-h.originX),depth=.64+.43*clamp01(p.y/800);
 ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.scale(depth,depth);
 h.family==='low'?recedingSheet(ctx,h,age,reduced):h.family==='high'?floodgateSurge(ctx,h,age,reduced):h.family==='lateral'?sideChannel(ctx,h,age,reduced):h.family==='isobar'?isobaricPulse(ctx,h,age,reduced):h.family==='abyss'?pressureStream(ctx,h,age,reduced):h.family==='twin'?breakingWave(ctx,h,age,reduced):h.family==='dualfeed'?helicalStream(ctx,h,age,reduced):h.family==='ram'?hydraulicRam(ctx,h,age,reduced):spreadingFan(ctx,h,age,reduced);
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
 ['low','high','lateral','isobar'].includes(h.family)?tidalContact(ctx,h,age,r,fade,reduced):h.family==='dualfeed'?torsionalContact(ctx,h,age,r,fade,reduced):h.family==='fan'?fanContact(ctx,h,age,r,fade,reduced):h.family==='tracking'?trackingContact(ctx,h,age,r,fade,reduced):h.family==='ram'?ramContact(ctx,h,age,r,fade,reduced):splash(ctx,h,age,r,fade,reduced,false);
 // A short-lived wet sheen follows the actual hull contact, never a new status.
 ctx.beginPath();ctx.ellipse(0,4,r*.65,r*.18,0,0,TAU);ctx.fillStyle=rgba('86,165,185',fade*.15);ctx.fill();ctx.restore();
}
