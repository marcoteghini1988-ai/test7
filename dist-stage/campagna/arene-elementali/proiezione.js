// Adapt the projected circular seating from Luce to the actual regional art.
// The gate is an architectural cut of the official entrance, not a second UI.
import {renderer} from '../arena-luce/proiezione.js';
const c=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d',{alpha:true});};
const src=(image,box)=>box.map((n,i)=>n*(i%2===0?image.naturalWidth:image.naturalHeight));
const cut=(ctx,image,box,dest)=>ctx.drawImage(image,...src(image,box),...dest);
const shapes=[[[65,188],[255,144],[455,188],[455,454],[65,454]],
 [[65,185],[162,152],[255,139],[356,152],[455,185],[455,454],[65,454]],
 [[65,177],[255,134],[455,177],[455,454],[65,454]]];
// Ratios here follow the tested cut from the Acqua stone jamb. Its keystone
// is straight, not a cutout of the stepped stands sitting in front of it.
const waterOutline=[[65,137],[455,137],[455,216],[427,216],[427,451],[86,451],[86,212],[65,212]];
function doors(image,p){
 return shapes.map((shape,i)=>{
  const d=c(520,480);d.save();d.beginPath();
  if(p.doors){ // Keep the illustrated arch and its two stone feet, not the rectangular source crop.
   d.moveTo(72,455);d.lineTo(72,415);d.lineTo(84,415);d.lineTo(84,263);
   d.bezierCurveTo(84,183,162,136,260,134);
   d.bezierCurveTo(357,136,436,183,436,263);
   d.lineTo(436,415);d.lineTo(448,415);d.lineTo(448,455);
  }else (p.boss===3?waterOutline:shape).forEach(([x,y],j)=>j?d.lineTo(x,y):d.moveTo(x,y));
  d.closePath();d.clip();
  cut(d,image,p.doors?.[i]??p.gate,[65,134,390,320]);
  // Local material on the short jamb and a recessed gate medallion. The Roman
  // numerals live on that geometry and differentiate the three physical gates.
  d.lineWidth=1;d.strokeStyle=p.trim+'6e';d.stroke();
  const g=d.createRadialGradient(260,177,1,260,184,78);g.addColorStop(0,p.ink+'c8');g.addColorStop(1,p.ink+'00');
  d.fillStyle=g;d.fillRect(174,142,172,80);
  d.beginPath();d.ellipse(260,176,25,18,0,0,2*Math.PI);d.fillStyle='#192327e8';d.fill();d.strokeStyle=p.trim;d.lineWidth=2;d.stroke();
  d.fillStyle='#fff0d4';d.textAlign='center';d.textBaseline='middle';d.font='700 18px Georgia';d.fillText(['I','II','III'][i],260,177);
  d.restore();return d.canvas;
 });
}
function layer(image,box,w,h){
 const d=c(w,h);
 cut(d,image,box,[0,0,w/2,h]);
 d.save();d.translate(w,0);d.scale(-1,1);cut(d,image,box,[0,0,w/2,h]);d.restore();
 return d.canvas;
}
function terrain(image,p){
 const d=c(1200,1200),texture=c(480,380);
 const [x,y,w,h]=p.track;
 for(let row=0;row<2;row++)for(let col=0;col<2;col++){
  texture.save();texture.translate(col*480,row*380);texture.scale(col?-1:1,row?-1:1);
  cut(texture,image,[x,y,w,h],[0,0,240,190]);texture.restore();
 }
 d.fillStyle=d.createPattern(texture.canvas,'repeat');d.fillRect(0,0,1200,1200);
 d.fillStyle=p.floor+'86';d.fillRect(0,0,1200,1200);d.translate(600,600);
 for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2;
  d.beginPath();d.moveTo(143*Math.cos(a),143*Math.sin(a));d.lineTo(545*Math.cos(a),545*Math.sin(a));d.strokeStyle=p.trim+(i%4===0?'aa':'48');d.lineWidth=i%4===0?2:1;d.stroke();
 }
 for(const [r,w] of [[145,4],[174,1],[438,4],[472,1],[540,4]]){
  d.beginPath();d.arc(0,0,r,0,Math.PI*2);d.lineWidth=w;d.strokeStyle=p.trim;d.stroke();
 }return d.canvas;
}
export function localOrbit(canvas,sky,image,profile,hit){
 const ambience=c(1100,310);
 cut(ambience,image,profile.landscape,[0,0,550,310]);
 ambience.save();ambience.translate(1100,0);ambience.scale(-1,1);ambience.drawImage(ambience.canvas,0,0,550,310,0,0,550,310);ambience.restore();
 try{sky.style.setProperty('--local-sky','url('+ambience.canvas.toDataURL('image/webp',.88)+')');}catch{}
 const stand=[layer(image,profile.seats,384,420),c(384,90).canvas,layer(image,profile.rail,384,90),null,null];
 let current=null;
 let fin=null;
 if(profile.fin){
  const cutout=c(260,300);cutout.beginPath();
  profile.fin.poly.forEach(([x,y],i)=>i?cutout.lineTo(x*260,y*300):cutout.moveTo(x*260,y*300));
  cutout.closePath();if(profile.fin.hole){profile.fin.hole.forEach(([x,y],i)=>i?cutout.lineTo(x*260,y*300):cutout.moveTo(x*260,y*300));cutout.closePath();}cutout.clip('evenodd');cut(cutout,image,profile.fin.box,[0,0,260,300]);fin=cutout.canvas;
 }
 const paint=renderer(canvas,stand,terrain(image,profile),['facile','media','difficile'],{},doors(image,profile),null,result=>{current=result.door;});
 return (position,snapped)=>{
  if(!canvas.width||!canvas.height)return;
  paint(((position%3)+3)%3);
  if(fin){
   const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),focal=Math.max(h*.59,w*.41);
   // The pair of turquoise fins is seated on the outer retaining ring.
   const sectors=[];
   if(profile.fin.count){for(let i=0;i<profile.fin.count;i++){const theta=i*Math.PI*2/profile.fin.count-position*2*Math.PI/3+.55;const d=.84+2.17*Math.cos(theta);if(Math.cos(theta)<.48)continue;const x=w*.5+focal*2.17*Math.sin(theta)*.60/d,y=h*.215+focal*(.71-.88)/d;sectors.push({x,y,d,side:i%2?1:-1});}}else for(let i=0;i<3;i++)for(const side of [-1,1]){
    const theta=(i-position)*Math.PI*2/3+side*.37;
    const d=.84+2.17*Math.cos(theta);
    if(Math.cos(theta)<.48)continue;
    const x=w*.5+focal*2.17*Math.sin(theta)/d,y=h*.215+focal*(.71-.88)/d;
    sectors.push({x,y,d,side});
   }
   for(const s of sectors.sort((a,b)=>b.d-a.d)){
    const fw=(profile.fin.width||.57)*focal/s.d, fh=(profile.fin.height||.82)*focal/s.d;
    ctx.save();ctx.translate(s.x,s.y);ctx.scale(-s.side,1);ctx.drawImage(fin,-fw*.20,-fh,fw,fh+2);ctx.restore();
   }
  }
  sky.style.setProperty('--arena-local-rotation',String(position/3));
  if(snapped&&current?.length){const [l,t,r,b]=current;hit([l/canvas.width,t/canvas.height,(r-l)/canvas.width,(b-t)/canvas.height]);}
  else hit(null);
 };
}
