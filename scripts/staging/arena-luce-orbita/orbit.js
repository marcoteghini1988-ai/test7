/*
 * Luce is a circular projected arena, not a crop of the panoramic plate.
 * The Fulmine renderer projects the floor, seating and gate columns at their
 * own distances; the palette and carved architectural cuts come from Luce.
 */
import {renderer} from './proiezione.js';

const wrap=(n,len)=>(n%len+len)%len;
function surface(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas.getContext('2d');
}
const cut=(ctx,image,src,dst)=>ctx.drawImage(image,...src,...dst);
function mask(ctx,vertices){
 ctx.beginPath();vertices.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
}
const framed=[
 {part:[660,414,218,229], edge:[[2,53],[107,0],[217,53],[214,69],[205,73],[204,222],[15,227],[17,70],[5,68]],jewel:[284,300,'#e5f5ff','☀']},
 {part:[68,445,194,214], edge:[[0,38],[91,3],[191,31],[193,54],[185,61],[185,211],[17,214],[19,62],[2,62]],jewel:[258,303,'#a8defa','◇']},
 {part:[660,414,218,229], edge:[[2,53],[107,0],[217,53],[214,69],[205,73],[204,222],[15,227],[17,70],[5,68]],jewel:[284,300,'#96edca','✦']},
 {part:[1267,447,206,214],edge:[[4,31],[99,1],[202,32],[202,62],[191,63],[191,211],[18,214],[17,60],[4,58]],jewel:[282,301,'#ffb970','✧']}
];
function gate(image,{part,edge,jewel},sector,available){
 const out=surface(520,480),[,,sw,sh]=part, dw=sector===0?398:374,dh=sector===0?265:243,ox=(520-dw)/2,oy=466-dh;
 out.save();out.translate(ox,oy);out.scale(dw/sw,dh/sh);
 mask(out,edge);out.clip();cut(out,image,part,[0,0,sw,sh]);
 if(!available&&sector!==0){
  out.fillStyle='#19243265';out.fillRect(0,0,sw,sh);
 }
 out.restore();
 // Repeated vaults are identifiable in silhouette as well as tint and numeral.
 if(available&&sector!==0){
   const hues=['','#9fddff','#b3f4db','#ffd799'], px=sector===1?238:sector===3?244:255, py=sector===2?252:267;
   out.save();out.translate(px,py);
   out.shadowColor=hues[sector];out.shadowBlur=14;out.strokeStyle=hues[sector];out.lineWidth=2;
   mask(out,sector===1?[[0,-13],[9,0],[0,13],[-9,0]]:sector===2?[[0,-13],[10,-5],[10,5],[0,13],[-10,5],[-10,-5]]:[[0,-13],[11,8],[-11,8]]);
   out.stroke();out.shadowBlur=0;out.restore();
 }
 return out.canvas;
}
function seats(image){
 const target=surface(448,635);
 const bg=target.createLinearGradient(0,0,0,635);
 bg.addColorStop(0,'#a89168');bg.addColorStop(.4,'#a99d88');bg.addColorStop(1,'#c1aa7e');
 target.fillStyle=bg;target.fillRect(0,0,448,635);
 // A real architectural crop, reprojected row by row to neutralize the
 // widening courses in the original illustration.
 for(let y=0;y<635;y++){
   const sy=354+y*.448;
   cut(target,image,[306,sy,187,1],[0,y,448,1]);
 }
 // Mirror the seams of the stone courses rather than tiling a photo edge.
 const blend=target.createLinearGradient(0,0,448,0);
 blend.addColorStop(0,'#cfbda665');blend.addColorStop(.09,'#cfbda600');blend.addColorStop(.9,'#cfbda600');blend.addColorStop(1,'#cfbda665');
 target.fillStyle=blend;target.fillRect(0,0,448,635);
 return target.canvas;
}
function rail(image){
 const target=surface(448,97);
 // Open limestone lintel with the original bronze trim and cobalt inlay.
 cut(target,image,[274,602,198,32],[0,0,448,97]);
 return target.canvas;
}
function floor(image){
 const out=surface(1600,1600);
 const pat=surface(848,400);
 // Sample bare stone below the painted inlays; stereo mirroring joins equal
 // edges in both directions. The inlays themselves are projected rings below.
 for(let row=0;row<2;row++)for(let col=0;col<2;col++){
   pat.save();pat.translate(col?848:0,row?400:0);pat.scale(col?-1:1,row?-1:1);
   cut(pat,image,[879,927,426,93],[0,0,424,200]);pat.restore();
 }
 out.save();out.translate(800,800);
 const fill=out.createPattern(pat.canvas,'repeat');
 fill.setTransform(new DOMMatrix().translate(173,83));
 out.fillStyle=fill;out.fillRect(-805,-805,1610,1610);
 for(let i=0;i<32;i++){
   const a=i/32*Math.PI*2,b=(i+1)/32*Math.PI*2;
   out.fillStyle=i%4===0?'#eadcc934':i%4===2?'#7b664521':'#fff0cf13';
   out.beginPath();out.arc(0,0,790,a,b);out.lineTo(0,0);out.fill();
   out.beginPath();out.moveTo(98*Math.cos(a),98*Math.sin(a));out.lineTo(785*Math.cos(a),785*Math.sin(a));
   out.strokeStyle='#7d6a4e52';out.lineWidth=2;out.stroke();
 }
 const ring=(r,col,w)=>{out.beginPath();out.arc(0,0,r,0,Math.PI*2);out.lineWidth=w;out.strokeStyle=col;out.stroke();};
 ring(748,'#a18a62',4);ring(675,'#8e7347',25);ring(675,'#3b6074',20);
 ring(686,'#e0c58b',3);ring(664,'#d9b979',3);ring(552,'#8d744b',6);ring(540,'#eee0bd',2);
 out.beginPath();out.arc(0,0,135,0,Math.PI*2);out.fillStyle='#e2d4b8';out.fill();
 ring(135,'#87673c',6);ring(122,'#d5af72',2);ring(96,'#bea47a',2);
 for(let i=0;i<12;i++){
   out.save();out.rotate(i*Math.PI/6);out.beginPath();out.moveTo(0,-95);out.lineTo(-8,-78);out.lineTo(0,-82);out.lineTo(8,-78);out.closePath();out.fillStyle='#ae8855';out.fill();out.restore();
 }
 out.beginPath();out.arc(0,0,60,0,Math.PI*2);out.fillStyle='#b5945d';out.fill();out.beginPath();out.arc(15,-7,51,0,Math.PI*2);out.fillStyle='#e2d4b8';out.fill();
 out.restore();return out.canvas;
}
function mountains(image){
 const out=surface(900,245);
 // The valley is a distant plane; it turns slower than the projected stadium.
 cut(out,image,[1080,26,432,325],[0,0,450,245]);
 out.save();out.translate(900,0);out.scale(-1,1);out.drawImage(out.canvas,0,0,450,245,0,0,450,245);out.restore();
 return out.canvas;
}
function orb(image){
 const out=surface(440,410);
 out.save();
 // Independently floating prism above the boss's doorway.
 mask(out,[[205,2],[235,2],[248,111],[258,130],[305,148],[350,155],[389,155],[404,173],[425,178],[430,228],[406,256],[388,272],[347,306],[289,342],[245,358],[227,409],[213,409],[192,352],[152,341],[92,310],[59,277],[33,256],[14,226],[12,191],[41,164],[100,156],[142,149],[158,127],[195,108]]);
 out.clip();cut(out,image,[639,25,258,379],[0,0,440,410]);out.restore();
 return out.canvas;
}

export async function nativeOrbit(canvas,base){
 const load=async file=>{const im=new Image();im.src=new URL(file,base).href;await im.decode();return im;};
 const [lit,dim]=await Promise.all(['ambulacro.webp','ambulacro-spento.webp'].map(load));
 const room=canvas.closest('dialog'),view=canvas.parentElement;
 const back=mountains(dim);
 view.querySelector('.fa-sky').style.setProperty('--luce-quiet-sky','url('+back.toDataURL('image/webp',.86)+')');
 const gateSets=[framed.map((x,i)=>gate(dim,x,i,false)),framed.map((x,i)=>gate(lit,x,i,true))];
 const bowl=[seats(lit),surface(448,212).canvas,rail(lit),null,null];
 let currentPhase='', hit=null;
 const hitUpdate=({door})=>{hit=door};
 const draw=gateSets.map(gates=>renderer(canvas,bowl,floor(lit),['boss','facile','media','difficile'],{},gates,null,hitUpdate));
 const ornaments=[orb(dim),orb(lit)];
 return function drawOrbit(position=0){
  if(!canvas.width||!canvas.height)return;
  const phase=room.dataset.fase;
  const i=phase==='aperta'?1:0;draw[i](position);
  const w=canvas.width,h=canvas.height,focal=Math.max(h*.59,w*.41),eye=.84, alt=.71;
  const theta=-position*Math.PI*.5, depth=eye+1.88*Math.cos(theta);
  if(depth>1.3&&Math.abs(Math.sin(theta))<.55){
   const cx=w/2+focal*1.88*Math.sin(theta)/depth;
   const cy=.215*h+focal*(alt-1.11)/depth;
   const ww=.67*focal/depth,hh=ww*.93;
   const ctx=canvas.getContext('2d');
   ctx.drawImage(ornaments[i],cx-ww/2,cy-hh*.73,ww,hh);
  }
  if(hit?.length){
   const [x,y,r,b]=hit;
   room.style.setProperty('--luce-arena-varco-x',100*(x+r)*.5/w+'%');
   room.style.setProperty('--luce-arena-varco-y',100*(y+b)*.5/h+'%');
   room.style.setProperty('--luce-arena-varco-w',100*(r-x)/w+'%');
   room.style.setProperty('--luce-arena-varco-h',100*(b-y)/h+'%');
  }
  room.dataset.proiezione='orbitale';
  if(currentPhase!==phase){currentPhase=phase; room.dataset.prisma=phase==='aperta'?'attivo':'spento';}
  view.style.setProperty('--luce-parallasse',String(wrap(position/4+.5,1)-.5));
 };
}
