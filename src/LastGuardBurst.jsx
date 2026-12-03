import React,{useEffect,useRef} from 'react';

// Draw only when a living support loses its last HP, never when loading a save.
export default function LastGuardBurst({slot,healed}){
 const ref=useRef(null), previous=useRef(healed);
 useEffect(()=>{
  const before=previous.current;
  previous.current=healed;
  if(healed==null||before!=null)return;
  const canvas=ref.current, fighter=canvas.parentElement;
  const source=fighter.querySelector('.live-escort--'+slot+' img[src*="/eliovetro/"]');
  const target=fighter.querySelector('.official-mother .fleet-ship-img');
  if(!source||!target)return;
  const rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const center=node=>{
   const b=node.getBoundingClientRect();
   return [(b.left+b.width/2-rect.left)*900/rect.width,
    (b.top+b.height*.55-rect.top)*600/rect.height];
  };
  const [x,y]=center(source), [tx,ty]=center(target);
  const c=canvas.getContext('2d');
  if(!c)return;
  const glow=(cx,cy,r,color)=>{
   const g=c.createRadialGradient(cx,cy,0,cx,cy,r);
   g.addColorStop(0,color);g.addColorStop(1,'transparent');
   c.fillStyle=g;c.fillRect(cx-r,cy-r,2*r,2*r);
  };
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start=performance.now();
  let request;
  function frame(time){
   const s=Math.max(0,(time-start)/1000);
   c.clearRect(0,0,900,600);
   if(s>=2.25)return;
   c.save();
   c.globalCompositeOperation='lighter';
   if(!reduced&&s<1.3){
    if(s<.4)glow(x,y,100,'rgba(255,199,105,'+(1-s/.4)+')');
    for(let j=0;j<48;j++){
     const a=j*2.4,f=s/(.88+.008*j);
     if(f>=1)continue;
     const p=healed?f*f:0;
     const burst=Math.sin(Math.PI*f*(healed?1:.5))*(48+2*j);
     c.save();
     if(!healed)c.globalAlpha=1-f;
     c.translate(x+(tx-x)*p+burst*Math.cos(a),y+(ty-y)*p+burst*Math.sin(a)-35*Math.sin(Math.PI*f));
     c.rotate(a+6*f);
     c.beginPath();c.moveTo(-9,-5);c.lineTo(17,2);c.lineTo(-6,9);c.closePath();
     c.shadowColor='#ff7b11';c.shadowBlur=10;c.fillStyle=j%2?'#ff973d':'#ffc662';
     c.fill();c.strokeStyle='#fffad9';c.stroke();c.restore();
    }
   }
   if(healed>0&&(reduced||s>.85)){
    c.globalAlpha=Math.min(1,(2.25-s)*3);
    glow(tx,ty,110,'rgba(255,194,70,.65)');
    c.globalCompositeOperation='source-over';
    c.font='bold 32px Arial';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#4b280d';c.fillStyle='#fff0a9';
    const label='+'+healed+' HP', cx=tx+(slot?65:-65),cy=ty-(reduced?30:25*s);
    c.strokeText(label,cx,cy);c.fillText(label,cx,cy);
   }
   c.restore();
   request=requestAnimationFrame(frame);
  }
  request=requestAnimationFrame(frame);
  return ()=>{cancelAnimationFrame(request);c.clearRect(0,0,900,600);};
 },[healed,slot]);
 return <canvas ref={ref} className="last-guard-burst" width="900" height="600" aria-hidden="true"/>;
}
