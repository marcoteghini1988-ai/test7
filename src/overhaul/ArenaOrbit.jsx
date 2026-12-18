import React,{useEffect,useRef} from 'react';
import terraces from './arena-terraces.webp';
import normal from './arena-interceptors.webp';
import wagers from './arena-vault.webp';
import arenas from './arena-bastions.webp';
import daily from './arena-orrery.webp';
import elite from './arena-aerie.webp';
import floor from './arena-track.webp';

const entrances={normal,wagers,arenas,daily,elite};
const swipe={it:'Scorri per cambiare sfida',en:'Swipe to change challenge',fr:'Balayez pour changer de défi',de:'Wischen zum Wechseln der Herausforderung',es:'Desliza para cambiar de desafío',zh:'滑动切换挑战'};
const wrap=(i,n)=>(i%n+n)%n;

function surface(w,h){
 const a=document.createElement('canvas');
 a.width=w;a.height=h;
 return a.getContext('2d');
}

// The architectural renders share a datum at the lip of the track.
// Keep the recess behind the masonry and the contact shadow below its steps.
function entrance(image){
 const c=surface(600,480);
 c.shadowColor='#070814ef';c.shadowOffsetX=22;c.shadowOffsetY=-10;c.shadowBlur=35;
 c.drawImage(image,40,0,520,480);
 c.shadowColor='transparent';
 const shade=c.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'#120e11ee');shade.addColorStop(.71,'#17121bd4');shade.addColorStop(1,'#17101900');
 c.save();c.translate(300,448);c.scale(292,32);c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
 c.drawImage(image,40,0,520,480);
 return c.canvas;
}

function renderer(canvas,stands,track,modes,crests,images){
 const ctx=canvas.getContext('2d');
 const n=modes.length,arc=2*Math.PI/n;
 const gates=images.map(entrance);
 const plane=surface(1200,1200);
 const source=surface(1200,1200);
 source.drawImage(track,0,0,1200,1200);
 source.translate(600,600);
 for(const id of modes){
  source.save();source.translate(-54,-442);source.scale(2.7,2.7);
  source.lineWidth=3;source.strokeStyle='#5d4738';source.stroke(new Path2D(crests[id]));
  source.translate(0,-.7);source.lineWidth=2;source.strokeStyle='#ffd78d';source.stroke(new Path2D(crests[id]));
  source.restore();source.rotate(arc);
 }
 const joint=Math.round(stands.height*.61);
 let columns,previousWidth,previousHeight;
 return position=>{
  const w=canvas.width,h=canvas.height,mid=w/2;
  // Unit-radius bowl. The eye travels on a smaller concentric circle.
  const eye=.84,altitude=.71,focal=Math.max(h*.59,w*.41),horizon=.215*h;
  // Recompute the viewing rays only on resize. All three radii share
  // a sightline and both rows of seating meet at the same gallery.
  if(w!==previousWidth||h!==previousHeight){
   previousWidth=w;previousHeight=h;
   columns=Array.from({length:w},(_,x)=>{
    const ray=(x-mid)/focal;
    const distance=r=>(eye+Math.sqrt(r*r+ray*ray*(r*r-eye*eye)))/(1+ray*ray);
    const angle=d=>.5+Math.atan2(ray*d,d-eye)/arc;
    const front=distance(1),aisle=distance(1.25),rim=distance(1.56);
    const bottom=horizon+altitude*focal/front;
    const bend=.082*h*ray*ray/(.63+ray*ray);
    const split=horizon+(altitude-.284)*focal/aisle+.51*bend;
    const top=horizon+(altitude-.757)*focal/rim+bend;
    return {bottom,split,top,seats:angle(aisle),entry:angle(front),unit:focal/front/631};
   });
  }
  ctx.clearRect(0,0,w,h);
  plane.setTransform(1,0,0,1,600,600);plane.rotate(-position*arc);
  plane.drawImage(source.canvas,-600,-600);
  // Inverse perspective on the flat playing surface, one scan line per depth.
  for(let y=Math.floor(horizon+altitude*focal/(1+eye))-1;y<h;y++){
   const depth=altitude*focal/(y-horizon);
   const span=600*depth*w/focal;
   ctx.drawImage(plane.canvas,600-span/2,Math.min(1199,600*(1+eye-depth)),span,1,0,y,w,1);
  }
  for(let x=0;x<w;x++){
   const {bottom,split,top,seats,entry,unit}=columns[x];
   const column=wrap(position+seats,1)*(stands.width-1);
   ctx.drawImage(stands,column,0,1,joint,x,top,1,split-top+1);
   ctx.drawImage(stands,column,joint,1,stands.height-joint,x,split,1,bottom-split+2);
   const u=position+entry,index=Math.floor(u);
   const gate=gates[wrap(index,n)];
   const sourceX=300+(u-index-.5)*810;
   if(sourceX>=0&&sourceX<gate.width)ctx.drawImage(gate,sourceX,0,1,gate.height,x,bottom-429*unit,1,gate.height*unit);
  }
  canvas.parentElement.style.setProperty('--vista',String(wrap(position/n+.5,1)-.5));
 };
}

export default function ArenaOrbit({modes,mode,select,t,crests,status,paused}){
 const canvas=useRef(null),position=useRef(0),target=useRef(0),drag=useRef(null);
 const paint=useRef(null),frame=useRef(0),motion=useRef(0);
 const n=modes.length;
 useEffect(()=>{
  let disposed=false;
  const el=canvas.current;
  const resize=()=>{
   const ratio=Math.min(2,Math.max(1.25,window.devicePixelRatio),1350/Math.max(1,el.clientHeight,el.clientWidth));
   el.width=Math.max(1,Math.round(el.clientWidth*ratio));
   el.height=Math.max(1,Math.round(el.clientHeight*ratio));
   paint.current?.(position.current);
  };
  const observer=new ResizeObserver(resize);observer.observe(el);
  const load=async url=>{
   const image=new Image();image.src=url;await image.decode();return image;
  };
  Promise.all([terraces,floor,...modes.map(id=>entrances[id])].map(load)).then(([stands,track,...images])=>{
   if(disposed)return;
   paint.current=renderer(el,stands,track,modes,crests,images);resize();
  }).catch(()=>{if(!disposed)el.hidden=true;});
  return ()=>{disposed=true;observer.disconnect();paint.current=null;};
 },[modes,crests]);
 useEffect(()=>()=>{cancelAnimationFrame(frame.current);cancelAnimationFrame(motion.current);},[]);
 function move(next){
  position.current=next;paint.current?.(next);
 }
 function settle(next){
  cancelAnimationFrame(frame.current);
  target.current=next;
  select(modes[wrap(next,n)]);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){move(next);return;}
  const start=performance.now(),from=position.current;
  function animate(now){
   const f=Math.min(1,Math.max(0,(now-start)/390));
   move(next+(from-next)*(1-f)**3);
   if(f<1)frame.current=requestAnimationFrame(animate);
  }
  frame.current=requestAnimationFrame(animate);
 }
 function begin(e){
  if(!e.isPrimary||e.button!==0)return;
  e.currentTarget.setPointerCapture(e.pointerId);
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,span:Math.min(e.currentTarget.clientWidth*.79,e.currentTarget.clientHeight*.53)};
 }
 function slide(e){
  const d=drag.current;
  if(!d||d.id!==e.pointerId)return;
  const dx=d.x-e.clientX,dy=d.y-e.clientY;
  if(!d.horizontal){
   if(Math.hypot(dx,dy)<8)return;
   if(Math.abs(dx)<Math.abs(dy)*1.2){drag.current=null;return;}
   cancelAnimationFrame(frame.current);d.start=position.current;d.horizontal=true;
  }
  position.current=d.start+Math.max(-1,Math.min(1,dx/d.span));
  if(!motion.current)motion.current=requestAnimationFrame(()=>{motion.current=0;paint.current?.(position.current);});
 }
 function finish(e){
  const d=drag.current;
  if(!d||d.id!==e.pointerId)return;
  drag.current=null;
  if(!d.horizontal)return;
  cancelAnimationFrame(motion.current);motion.current=0;
  const dx=d.x-e.clientX;
  settle(e.type==='pointerup'&&Math.abs(dx)>Math.min(d.span*.21,64)
   ? (dx>0?Math.floor(d.start+.08)+1:Math.ceil(d.start-.08)-1):target.current);
 }
 function keys(e){
  const next={ArrowLeft:target.current-1,ArrowRight:target.current+1,Home:0,End:n-1}[e.key];
  if(typeof next==='number'){
   e.preventDefault();
   const index=wrap(target.current,n);
   settle(e.key==='Home'?target.current-index:e.key==='End'?target.current+n-1-index:next);
  }
 }
 return <div className="arena-view" role="slider" tabIndex={0} inert={paused}
  aria-label={t.modes} aria-valuemin={1} aria-valuemax={n} aria-valuenow={modes.indexOf(mode)+1}
  aria-valuetext={t[mode]+' · '+status} onKeyDown={keys}
  onPointerDown={begin} onPointerMove={slide} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
  style={{'--valley':'url("'+import.meta.env.BASE_URL+'world2475/scripts/overhaul/helios-valley.webp")'}}>
  <div className="arena-horizon" aria-hidden="true"><i/><i/><i/></div>
  <canvas ref={canvas} aria-hidden="true"/>
  <span>{swipe[t.lang]}</span>
 </div>;
}
