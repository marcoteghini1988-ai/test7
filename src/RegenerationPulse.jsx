import React,{useLayoutEffect,useRef,useState} from 'react';

export default function RegenerationPulse({slot,hp}){
 const ref=useRef(null);
 const [coords,setCoords]=useState(null);
 useLayoutEffect(()=>{
  const root=ref.current, fighter=root.parentElement;
  const bounds=root.getBoundingClientRect();
  const from=fighter.querySelector('.live-escort--'+slot+' img[src*="/risanestro/"]');
  const to=fighter.querySelector('.official-mother .fleet-ship-img');
  if(!from||!to||!bounds.width||!bounds.height)return;
  const center=(el,fraction)=>{
   const b=el.getBoundingClientRect();
   return [(b.left+b.width*.5-bounds.left)*450/bounds.width,
    (b.top+b.height*fraction-bounds.top)*206/bounds.height];
  };
  setCoords([...center(from,.62),...center(to,.55)]);
 },[slot]);
 const [x,y,tx,ty]=coords||[];
 return <svg className="risanestro-pulse" ref={ref} viewBox="0 0 450 206" preserveAspectRatio="none" aria-hidden="true">
  {coords&&<>
   {[-2,-1,0,1,2].map(i=>{
    const d='M'+(x+i*3)+' '+y+' Q'+(x+tx)/2+' '+(Math.max(y,ty)+42+i*6)+' '+tx+' '+(ty+i);
    return <g key={i} fill="none">
     <path d={d} stroke="#55ffe1" strokeWidth=".85" opacity=".55"/>
     <path d={d} className="risanestro-flow" stroke="#e2fff7" strokeWidth="1.4" pathLength="100" strokeDasharray="4 21"/>
    </g>;
   })}
   <text x={tx+(slot?24:-24)} y={ty-12} textAnchor="middle" fill="#a2ffe8" stroke="#083932"
    strokeWidth="3" paintOrder="stroke" fontSize="14" fontWeight="900">+{hp} HP</text>
  </>}
 </svg>;
}
