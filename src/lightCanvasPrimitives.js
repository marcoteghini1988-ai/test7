export const TAU=Math.PI*2;
export const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
export const portion=(t,start,end)=>clamp((t-start)/(end-start));
export const smooth=u=>u*u*(3-2*u);
export const mix=(a,b,u)=>a+(b-a)*u;
export const between=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
export const fade=(u,start=.55)=>1-portion(u,start,1);
export function path(from,to,bend=0,wave=0){
 return u=>{
  const p=between(from,to,u),arc=Math.sin(Math.PI*u);
  p.x=clamp(p.x+arc*(bend+wave*Math.sin(TAU*u)),12,438);
  return p;
 };
}
export function local(c,p,angle,fn){
 c.save();c.translate(p.x,p.y);c.rotate(angle);fn();c.restore();
}
export function frame(c,track,u,fn){
 const a=track(Math.max(0,u-.002)),b=track(Math.min(1,u+.002));
 local(c,track(u),Math.atan2(b.y-a.y,b.x-a.x),fn);
}
export function stroke(c,points,color,width=1,close=false){
 if(points.length<2)return;
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);
 if(close)c.closePath();c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
export function follow(c,track,lo,hi,color,width){
 lo=clamp(lo);hi=clamp(hi);if(hi<=lo)return;
 const n=Math.max(2,Math.ceil((hi-lo)*60)),pts=[];
 for(let i=0;i<=n;i++){const p=track(mix(lo,hi,i/n));pts.push([p.x,p.y]);}
 stroke(c,pts,color,width);
}
export function polygon(c,pts,color,edge,width=1){
 c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();
 if(color){c.fillStyle=color;c.fill();}if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke();}
}
export function ellipse(c,x,y,rx,ry,color,width=0,rotation=0,start=0,end=TAU){
 c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rotation,start,end);
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke();}else{c.fillStyle=color;c.fill();}
}
export function halo(c,x,y,r,color,strength=.5){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,'rgba('+color+','+strength+')');g.addColorStop(.38,'rgba('+color+','+strength*.48+')');g.addColorStop(1,'rgba('+color+',0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
export function curve(c,from,control,to,color,width){
 c.beginPath();c.moveTo(...from);c.quadraticCurveTo(...control,...to);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();
}
export function glowLine(c,pts,under,core,width){
 stroke(c,pts,under,width+4);stroke(c,pts,core,width);
}
export const loaded=img=>img?.complete&&img.naturalWidth>0;
