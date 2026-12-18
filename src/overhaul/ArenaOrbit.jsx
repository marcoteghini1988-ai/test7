import React,{useEffect,useRef} from 'react';
import wall from './arena-stands.webp';
import floor from './arena-track.webp';

const colors=['#006363','#a33923','#274f8d','#913f6c','#805019'];
const swipe={it:'Scorri per cambiare sfida',en:'Swipe to change challenge',fr:'Balayez pour changer de défi',de:'Wischen zum Wechseln der Herausforderung',es:'Desliza para cambiar de desafío',zh:'滑动切换挑战'};
const wrap=(i,n)=>(i%n+n)%n;

function surface(w,h){
 const a=document.createElement('canvas');
 a.width=w;a.height=h;
 return a.getContext('2d');
}

// Paint on the masonry before projecting it. Every portal and its two standards
// therefore stay at their actual position on the ring, even halfway round a turn.
function sector(image,crest,tint,name){
 const c=surface(1000,460);
 c.drawImage(image,0,0,1000,460);
 c.font='bold 31px Georgia, serif';
 c.textAlign='center';c.fillStyle='#ffe2a8';
 c.fillText(name,500,253,285);
 for(const x of [246,754]){
  c.save();c.translate(x,87);
  c.fillStyle='#e6b765';c.fillRect(-67,-5,134,8);
  c.beginPath();c.moveTo(-57,0);c.lineTo(57,0);c.lineTo(57,199);c.lineTo(0,242);c.lineTo(-57,199);c.closePath();
  c.shadowColor='#020610';c.shadowBlur=13;c.shadowOffsetY=11;
  c.fillStyle=tint;c.fill();c.shadowColor='transparent';
  c.strokeStyle='#efca81';c.lineWidth=4;c.stroke();
  c.clip();
  c.save();c.translate(-38,70);c.scale(1.9,1.9);c.lineWidth=2;c.stroke(new Path2D(crest));c.restore();
  const folds=c.createLinearGradient(-57,0,57,0);
  ['#0006','#fff2','#0005','#fff1','#0004','#fff3','#0005'].forEach((v,i)=>folds.addColorStop(i/6,v));
  c.fillStyle=folds;c.fillRect(-60,0,120,244);
  c.restore();
 }
 return c.canvas;
}

function renderer(canvas,stands,track,modes,crests,t){
 const ctx=canvas.getContext('2d');
 const n=modes.length,arc=2*Math.PI/n;
 const gates=modes.map((id,i)=>sector(stands,crests[id],colors[i],t[id]));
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
 return position=>{
  const w=canvas.width,h=canvas.height,mid=w/2;
  // Unit-radius bowl. The eye travels on a smaller concentric circle.
  const eye=.84,altitude=.71,focal=Math.max(h*.59,w*.41),horizon=.215*h;
  ctx.clearRect(0,0,w,h);
  plane.setTransform(1,0,0,1,600,600);plane.rotate(-position*arc);
  plane.drawImage(source.canvas,-600,-600);
  // Inverse perspective on the flat playing surface, one scan line per depth.
  for(let y=Math.floor(horizon+altitude*focal/(1+eye))-1;y<h;y++){
   const depth=altitude*focal/(y-horizon);
   const span=600*depth*w/focal;
   ctx.drawImage(plane.canvas,600-span/2,Math.min(1199,600*(1+eye-depth)),span,1,0,y,w,1);
  }
  // Intersect each sightline with the circular perimeter.
  for(let x=0;x<w;x++){
   const ray=(x-mid)/focal;
   const depth=(eye+Math.sqrt(1+ray*ray*(1-eye*eye)))/(1+ray*ray);
   const u=position+.5+Math.atan2(ray*depth,depth-eye)/arc;
   const gate=gates[wrap(Math.floor(u),n)];
   const scale=focal/depth;
   ctx.drawImage(gate,Math.floor((u-Math.floor(u))*1000),0,1,460,x,horizon+(altitude-.59)*scale,1,.59*scale+2);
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
   const ratio=Math.min(2,window.devicePixelRatio,1350/Math.max(1,el.clientHeight,el.clientWidth));
   el.width=Math.max(1,Math.round(el.clientWidth*ratio));
   el.height=Math.max(1,Math.round(el.clientHeight*ratio));
   paint.current?.(position.current);
  };
  const observer=new ResizeObserver(resize);observer.observe(el);
  const a=new Image(),b=new Image();a.src=wall;b.src=floor;
  Promise.all([a.decode(),b.decode()]).then(()=>{
   if(disposed)return;
   paint.current=renderer(el,a,b,modes,crests,t);resize();
  }).catch(()=>{if(!disposed)el.hidden=true;});
  return ()=>{disposed=true;observer.disconnect();paint.current=null;};
 },[t.lang]);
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
