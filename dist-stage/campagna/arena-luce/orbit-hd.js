/* Arena Luce, authentic open-air limestone colosseum from the city exterior.
   Each illustration is authored in HD. Native camera follows the original
   four-position orbit (boss, easy, medium, difficult). */
import {renderer} from './proiezione-hd.js';
const wrap=(i,n)=>(i%n+n)%n;
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
function gate(image,tier=0,lit=true){
 const boss=tier===0;
 const target=surface(1040,960);
 target.imageSmoothingQuality='high';
 // The painted stone frame is grounded on the same baseline as the wall.
 const maxW=boss?840:760,maxH=boss?805:740,scale=Math.min(maxW/image.width,maxH/image.height);
 const w=image.width*scale,h=image.height*scale;
 const x=(1040-w)/2,y=930-h;
 target.drawImage(image,x,y,w,h);
 // Each doorway retains the same bronze sun mechanism. Its original small
 // gemstone is naturally tinted for the existing three difficulty entrances.
 if(lit&&tier>1){
  target.save();target.beginPath();target.ellipse(520,y+h*.152,w*.048,h*.049,0,0,Math.PI*2);target.clip();
  target.filter='hue-rotate('+(tier===2?'295':'185')+'deg)';
  target.drawImage(image,x,y,w,h);target.restore();
 }
 return target.canvas;
}
export async function nativeOrbit(canvas,base){
 const load=async file=>{const im=new Image();im.src=new URL('hd/'+file+'.webp',base).href;await im.decode();return im;};
 const [wallLit,wallDim,floorLit,floorDim,gateLit,gateDim,globeLit,globeDim]=await Promise.all(
 ['parete','parete-rovina','pavimento','pavimento-rovina','portale','portale-rovina','astrolabio','astrolabio-spento'].map(load));
 const room=canvas.closest('dialog'),view=canvas.parentElement;
 view.querySelector('.fa-sky').style.setProperty('--luce-quiet-sky','url("'+new URL('hd/cielo.webp',base).href+'")');
 let hit=null,lastPhase='';
 const update=positions=>{hit=positions.door;};
 const draw=[
  renderer(canvas,wallDim,floorDim,Array.from({length:4},(_,i)=>gate(gateDim,i,false)),globeDim,update),
  renderer(canvas,wallLit,floorLit,Array.from({length:3},(_,i)=>gate(gateLit,i+1,true)),globeLit,update)
 ];
 return function drawOrbit(position=0){
  if(!canvas.width||!canvas.height)return;
  const phase=room.dataset.fase;draw[phase==='aperta'?1:0](phase==='aperta'?position-1:0);
  if(hit?.length){
   const [x,y,r,b]=hit,w=canvas.width,h=canvas.height;
   room.style.setProperty('--luce-arena-varco-x',100*(x+r)*.5/w+'%');
   room.style.setProperty('--luce-arena-varco-y',100*(y+b)*.5/h+'%');
   room.style.setProperty('--luce-arena-varco-w',100*(r-x)/w+'%');
   room.style.setProperty('--luce-arena-varco-h',100*(b-y)/h+'%');
  }
  room.dataset.proiezione='orbitale';room.dataset.arenaArt='luce-hd';
  if(lastPhase!==phase){lastPhase=phase;room.dataset.prisma=phase==='aperta'?'attivo':'spento';}
  view.style.setProperty('--luce-parallasse',String(wrap((phase==='aperta'?(position-1)/3:0)+.5,1)-.5));
 };
}
