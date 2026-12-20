/* Painted Luce atlas, controlled by the original Fulmine orbit state machine.
   Each doorway is projected at a registered point on the very same wall. */
const points=[.500,.111,.500,.901,.500], distance=i=>(i%4+4)%4;
const tween=(a,b,t)=>a+(b-a)*t;
const cap=(x,l,h)=>Math.max(l,Math.min(h,x));
export async function nativeOrbit(canvas,base){
 const load=async file=>{const im=new Image();im.src=new URL(file,base).href;await im.decode();return im;};
 const [calma,attiva]=await Promise.all(['ambulacro-spento.webp','ambulacro.webp'].map(load));
 const context=canvas.getContext('2d',{alpha:false});
 if(!context)throw Error('Proiezione non disponibile');
 const room=canvas.closest('dialog');
 return function draw(step=0){
  if(!canvas.width||!canvas.height)return;
  step=(step%4+4)%4;
  const w=canvas.width,h=canvas.height,source=room.dataset.fase==='aperta'?attiva:calma;
  const tilt=Math.floor(step), center=tween(points[tilt],points[tilt+1],step-tilt);
  const vw=Math.max(w,h*source.width/source.height), vh=vw*source.height/source.width;
  const left=cap(w*.5-center*vw,w-vw,0);
  const top=(h-vh)*.12;
  context.drawImage(source,left,top,vw,vh);
  const cx=points[distance(Math.round(step))]*vw+left, cy=top+vh*.56;
  room.style.setProperty('--luce-arena-varco-x',100*cx/w+'%');
  room.style.setProperty('--luce-arena-varco-y',100*cy/h+'%');
  room.style.setProperty('--luce-arena-varco-h',100*vh*.128/h+'%');
 };
}
