/*
 * Acqua's fixed projection is the same perspective renderer used by Fulmine.
 * The bowl is computed per ray; radial seats, track, ribs, and physical gates
 * move at distinct depths. Every local texture was authored for this arena.
 */
import {renderer} from '../arena-luce/proiezione.js';
const wrap=(n,len)=>(n%len+len)%len,PI=Math.PI;
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d');};
const load=async(base,name)=>{const img=new Image();img.src=new URL('./acqua-r2/'+name+'.webp',base).href;await img.decode();return img;};
function gateOf(image,i){
 const d=surface(520,480),w=image.naturalWidth,h=image.naturalHeight;
 // Same projection datum and identical entrance hitbox as the Fulmine gates.
 const scale=Math.min(410/w,330/h),dw=w*scale,dh=h*scale,ox=260-dw/2,oy=455-dh;
 d.drawImage(image,ox,oy,dw,dh);
 // Identification sits as an insignia on the jamb, not as floating UI.
 const center=260,cy=oy+dh*.42;
 const light=['#97eff0','#bee9d8','#e6c682'][i];
 const g=d.createRadialGradient(center,cy,1,center,cy,35);
 g.addColorStop(0,light+'95');g.addColorStop(1,light+'00');
 d.fillStyle=g;d.fillRect(center-40,cy-40,80,80);
 d.save();d.shadowBlur=6;d.shadowColor=light;d.fillStyle='#19282d';d.strokeStyle=light;d.lineWidth=2;
 d.beginPath();d.ellipse(center,cy,28,21,0,0,PI*2);d.fill();d.stroke();d.restore();
 d.fillStyle='#f8edd6';d.font='700 18px Georgia';d.textAlign='center';d.textBaseline='middle';
 d.fillText(['I','II','III'][i],center,cy+1);
 return d.canvas;
}
function stands(seating){
 const seats=surface(256,448);
 // Mirroring only once around a section preserves natural, aligned stone joints.
 for(let i=0;i<2;i++){
  seats.save();seats.translate(i*256,0);seats.scale(i?-1:1,1);
  seats.drawImage(seating,0,0,seating.naturalWidth,seating.naturalHeight,0,0,128,448);seats.restore();
 }
 // Narrow rail from the aged slate and metal seam already painted on the seats.
 const lip=surface(256,78);lip.drawImage(seats.canvas,0,40,256,26,0,0,256,78);
 const fill=lip.createLinearGradient(0,0,0,78);fill.addColorStop(0,'#386f7388');fill.addColorStop(.55,'#1d3338b5');fill.addColorStop(1,'#96784e94');
 lip.fillStyle=fill;lip.fillRect(0,0,256,78);
 lip.strokeStyle='#80c1b6';lip.lineWidth=3;lip.beginPath();lip.moveTo(0,33);lip.lineTo(256,33);lip.stroke();
 return [seats.canvas,surface(256,112).canvas,lip.canvas,null,null];
}
function ground(slate){
 const d=surface(1200,1200),tile=surface(540,540);
 // Opposite edges of the photographed floor are mirrored to make a seamless repeating tile.
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){tile.save();tile.translate(i*540,j*540);tile.scale(i?-1:1,j?-1:1);tile.drawImage(slate,0,0,270,270);tile.restore();}
 d.fillStyle=d.createPattern(tile.canvas,'repeat');d.fillRect(0,0,1200,1200);
 const shade=d.createRadialGradient(600,600,0,600,600,840);shade.addColorStop(0,'#1a40451c');shade.addColorStop(1,'#0317228f');
 d.fillStyle=shade;d.fillRect(0,0,1200,1200);d.translate(600,600);
 const ring=(r,col,w)=>{d.strokeStyle=col;d.lineWidth=w;d.beginPath();d.arc(0,0,r,0,PI*2);d.stroke();};
 for(let i=0;i<36;i++){const a=i/36*PI*2;d.beginPath();d.moveTo(159*Math.cos(a),159*Math.sin(a));d.lineTo(589*Math.cos(a),589*Math.sin(a));d.strokeStyle=i%3===0?'#ab927f4d':'#111f265f';d.lineWidth=i%3===0?2:1;d.stroke();}
 ring(566,'#152c32',27);ring(567,'#3f7679',17);ring(569,'#57aab1b5',3);
 ring(594,'#a37d52',4);ring(542,'#a37d52',5);ring(531,'#65beb18e',3);ring(397,'#846847',10);ring(386,'#6eb7a37d',3);
 ring(167,'#a48b61',5);ring(151,'#2ea5ad9e',2);
 // A bronze wave engraving belongs to the battle floor (matches the City's icon).
 for(let i=-1;i<=1;i++){d.save();d.translate(0,i*35);d.lineWidth=7;d.strokeStyle='#dda969a9';d.beginPath();d.moveTo(-92,0);d.bezierCurveTo(-60,-32,-21,-32,7,-4);d.bezierCurveTo(32,19,66,21,92,-7);d.stroke();d.restore();}
 return d.canvas;
}
export async function acquaOrbit(canvas,sky,base,hit){
 const [gate,rib,seating,slate,valley]=await Promise.all(['varco','costola','gradinate','suolo','canyon'].map(n=>load(base,n)));
 sky.style.setProperty('--acqua-orbit-sky','url("'+valley.src+'")');
 let current=null;
 const render=renderer(canvas,stands(seating),ground(slate),['facile','media','difficile'],{},[0,1,2].map(i=>gateOf(gate,i)),null,p=>{current=p.door;});
 return (position,snapped)=>{
  const w=canvas.width,h=canvas.height;if(!w||!h)return;
  render(wrap(position,3));
  sky.style.setProperty('--arena-local-rotation',String(wrap(position,3)/3));
  const ctx=canvas.getContext('2d'),focal=Math.max(h*.59,w*.41),eye=.84,radius=2.12;
  const ribs=[];
  for(let i=0;i<3;i++)for(const side of [-1,1]){
    const theta=(i-position)*PI*2/3+side*.49,cos=Math.cos(theta);
    if(cos<.23)continue;
    const depth=eye+radius*cos,x=w/2+focal*radius*Math.sin(theta)/depth;
    const y=h*.215+focal*(.71-.71)/depth; // above rail, mounted on the stone rim
    if(x<-w*.35||x>w*1.35)continue;
    ribs.push({x,y,depth,side});
  }
  for(const entry of ribs.sort((a,b)=>b.depth-a.depth)){
   const size=focal/entry.depth,dw=size*.68,dh=size*1.11;
   ctx.save();ctx.translate(entry.x,entry.y);ctx.scale(-entry.side,1);
   ctx.drawImage(rib,-.31*dw,-.96*dh,dw,dh);ctx.restore();
  }
  if(snapped&&current?.length){const [l,t,r,b]=current;hit([l/w,t/h,(r-l)/w,(b-t)/h]);}
  else hit(null);
 };
}
