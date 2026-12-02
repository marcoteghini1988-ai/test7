import {TAU,clamp,mix,path,local,frame,stroke,follow,polygon,ellipse,halo,curve,glowLine} from './lightCanvasPrimitives.js';

function tracking(c,g,u,age){
 const t=g.tier,dir=g.origin.x<225?1:-1;
 const track=path(g.origin,g.target,dir*68,dir*34);
 follow(c,track,u-.49,u,'#432a18ec',4.8);
 follow(c,track,u-.44,u,'#e89b36',2.8);
 follow(c,track,u-.34,u,'#fffed4',1.45+t*.19);
 for(let i=1;i<=1+t;i++){
  const back=u-i*.076;if(back<=0)continue;
  const p=track(back);ellipse(c,p.x,p.y,2.4,2.4,'#fffac5');
 }
 frame(c,track,u,()=>{halo(c,0,0,13,'255,210,97',.9);
  polygon(c,[[6,0],[-8,-3.3],[-17,0],[-8,3.3]],'#fff9cd','#8d601e',1.1);});
}
function fan(c,g,u){
 const t=g.tier,arms=[-1,0,1],colors=['#88edff','#fff3ad','#ffaac6'];
 for(const n of arms){
  const track=path(g.origin,g.target,n*(93+5*t),n*13),color=colors[n+1];
  follow(c,track,u-.16,u,'#1c313d',4.8);follow(c,track,u-.15,u,color,2.6);
  frame(c,track,u,()=>{
   const reach=12+t*1.6;
   c.beginPath();c.moveTo(6,0);c.quadraticCurveTo(-3,-reach,-23,-reach*1.24);
   c.quadraticCurveTo(-12,0,-23,reach*1.24);c.quadraticCurveTo(-3,reach,6,0);
   c.fillStyle=color;c.fill();c.strokeStyle='#344153';c.lineWidth=1.5;c.stroke();
   curve(c,[-18,-reach],[0,-reach*.48],[4,0],'#fffdeb',1.7);
  });
 }
}
function engraving(c,g,u,age){
 const track=path(g.origin,g.target),w=12+g.tier*2;
 frame(c,track,u,()=>{
  for(let i=0;i<5+g.tier;i++){
   const k=((age*.0017+i*.197)%1),x=-22-k*65,y=Math.sin(i*12.9)*k*15;
   stroke(c,[[x,y],[x-8*(1-k),y+1]],'#ffc777',1.8);
  }
  const pts=[[13,0],[-22,-w],[-14,0],[-22,w]];
  polygon(c,pts,'#54221b','#ffaf55',3.4);
  polygon(c,[[13,0],[-22,-w],[-14,0]],'#fff3b1','#fff5d0',1.2);
  polygon(c,[[13,0],[-22,w],[-14,0]],'#f57830','#ffb04e',1.1);
  stroke(c,[[-22,-w],[-31,0],[-22,w]],'#ffda89',2.2);
 });
}
function aperture(c,g,u,age){
 const t=g.tier,track=path(g.origin,g.target),p=track(u);
 const ry=(23+2*t)*(1-.19*u),rx=ry*(.68+.13*Math.cos(u*TAU)),tilt=-.46+.76*u;
 local(c,p,tilt,()=>{
  ellipse(c,0,0,rx,ry,'#342349',7);ellipse(c,0,0,rx,ry,'#bf84fa',4.8);
  ellipse(c,-1,0,rx*.83,ry*.87,'#fff7dd',1.65);
  for(let i=0;i<4+t;i++){
   const ang=age*.003+i*TAU/(4+t);
   ellipse(c,0,0,rx+2.7,ry+2.7,i%2?'#fff5c3':'#d6b3ff',2.6,0,ang,ang+.46);
  }
 });
}
function solar(c,g,u,age){
 const track=path(g.origin,g.target),p=track(u);
 const r=(16+g.tier*2.8)*(.57+.43*Math.sqrt(g.solarScale||1));
 local(c,p,0,()=>{
  halo(c,0,0,r*2.15,'255,109,22',.85);
  for(let i=0;i<6+g.tier;i++){
   const a=i*TAU/(6+g.tier)+age*.00073,d=r*(1.36+.14*Math.sin(i+age*.009));
   curve(c,[r*.89*Math.cos(a-.24),r*.89*Math.sin(a-.24)],[d*Math.cos(a),d*Math.sin(a)],[r*.89*Math.cos(a+.27),r*.89*Math.sin(a+.27)],i%2?'#fff0a5':'#ff922f',2);
  }
  const grad=c.createRadialGradient(-r*.34,-r*.36,0,0,0,r);
  grad.addColorStop(0,'#ffffe8');grad.addColorStop(.44,'#ffe995');grad.addColorStop(.78,'#ffb32f');grad.addColorStop(1,'#e7501b');
  ellipse(c,0,0,r,r,grad);ellipse(c,0,0,r,r,'#ffd484',1.3);
  for(let i=0;i<13+3*g.tier;i++){
   const a=i*2.4+age*.00055,rr=Math.sqrt((i+.5)/(13+3*g.tier))*r*.86;
   ellipse(c,Math.cos(a)*rr,Math.sin(a)*rr,1.9+(i%3)*.65,.9+(i%2)*.4,i%3?'#fff0a3ab':'#c96a258c',0,a);
  }
 });
}
function reflection(c,g,u,age){
 const track=path(g.origin,g.target,(g.origin.x<225?1:-1)*30),w=23+2*g.tier;
 frame(c,track,u,()=>{
  for(let i=2;i>=0;i--){
   const x=-i*15,span=w*(1-i*.15);
   c.beginPath();c.moveTo(x-3,-span);c.quadraticCurveTo(x+21,0,x-3,span);
   c.quadraticCurveTo(x+9,0,x-3,-span);
   c.fillStyle=['#fff5db','#ffdc84','#ea9b42'][i];c.strokeStyle='#885c3a';c.lineWidth=1.5;c.fill();c.stroke();
  }
 });
}
function deflector(c,g,u,age,route){
 const track=route||path(g.origin,g.target),w=6+g.tier*1.1;
 frame(c,track,u,()=>{
  const length=49+6*g.tier;
  polygon(c,[[8,0],[-length*.68,-w],[-length,0],[-length*.68,w]],'#704baf','#e3c9ff',2.3);
  polygon(c,[[8,0],[-length*.68,-w],[-length*.51,0]],'#f8e9ff');
  polygon(c,[[8,0],[-length*.51,0],[-length*.68,w]],'#9a87fa');
  stroke(c,[[-length,0],[-length*.51,0],[8,0]],'#fbfff6',1.4);
  for(let i=1;i<=2+(g.tier===3);i++)stroke(c,[[-length+i*5,-i*2],[-length-7-i*4,0],[-length+i*5,i*2]],'#b49af5',1.5);
 });
}
function weave(c,g,u,age){
 const t=g.tier,track=path(g.origin,g.target,0,14);
 frame(c,track,u,()=>{
  const l=64+t*6,w=12+t*1.55,threads=3+t;
  const lane=(j,h)=>{const envelope=Math.max(.08,Math.sin(Math.PI*h)**.62);
   return [-l*h,envelope*((j/(threads-1)-.5)*w*2+Math.sin(h*TAU*1.65+j*Math.PI*.72-age*.003)*3.2)];};
  for(let i=2;i<17;i+=2){
   const h=i/18,p=lane(0,h),q=lane(threads-1,h+.035);
   glowLine(c,[p,q],'#0c424b','#85ddd4',1.3);
  }
  for(let j=0;j<threads;j++){
   const pts=Array.from({length:31},(_,i)=>lane(j,i/30));
   glowLine(c,pts,'#16494c',j%2?'#9df4e0':'#e6fff7',1.35);
  }
  polygon(c,[[6,0],[-7,-3.6],[-12,0],[-7,3.6]],'#edfff1','#349a95',1.25);
 });
}
export const projectiles={tracking,fan,engraving,aperture,solar,reflection,deflector,weave};
export function reflectedCharge(c,track,u,tier){
 const p=track(u),s=9+tier*.65;
 follow(c,track,u-.105,u,'#54411f',4);follow(c,track,u-.12,u,'#ffdd72',2);
 local(c,p,-.16,()=>{
  const pts=Array.from({length:6},(_,i)=>[Math.cos(i*Math.PI/3)*s,Math.sin(i*Math.PI/3)*s]);
  polygon(c,pts,'#ad701f','#fff0ad',2.1);
  polygon(c,[[-1,-6],[-5,1],[-1,1],[-2,6],[5,-2],[1,-2],[3,-6]],'#fffbe0');
 });
}
export function flashShield(c,p,u,tier){
 if(!p||u<=0||u>=1)return;
 local(c,p,-.14,()=>{
  c.globalAlpha*=Math.min(1,u*10,(1-u)*3);
  const w=Math.min(43,Math.max(28,(p.radius||22)*1.32)),h=w*.82;
  const plate=[[0,-h],[-w,-h*.5],[-w*.8,h*.36],[0,h],[w*.8,h*.36],[w,-h*.5]];
  polygon(c,plate,'#56759676','#e0f7ff',2.6);
  for(let i=-1;i<=1;i++)stroke(c,[[i*w*.42,-h*.56],[i*w*.57,h*.36]],'#a7d7f0',1.4);
  stroke(c,[[-w*.78,0],[0,h*.36],[w*.78,0]],'#d2f3ff',2);
 });
}
