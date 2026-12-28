import React,{useLayoutEffect,useRef} from 'react';
import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {robotFigureFrame} from './robotAttackFigure.js';
// World-space overlay is purely presentation. The card actually reaches its
// game slot normally; only the oversized face reveal is replaced.
export default function RobotAttackFigureOverlay({entries,shotStart,startedAt,pace=1,clock}){
 const ref=useRef(null);
 useLayoutEffect(()=>{
  if(!entries.length||!ref.current)return;
  const media=matchMedia('(prefers-reduced-motion: reduce)'),nodes=[...ref.current.children];let raf=0;
  const draw=now=>{
   const age=presentationAge(clock,now,startedAt,pace);
   for(let i=0;i<entries.length;i++){
    const f=robotFigureFrame(entries[i],age,shotStart,pace,media.matches),node=nodes[i];
    node.style.opacity=f.opacity.toFixed(3);node.style.transform='scale('+f.scale.toFixed(4)+')';
    node.dataset.figureActive=f.opacity>.01?'true':'false';
   }
   if(entries.some(entry=>age<shotStart+entry.lastDelay+470*pace))raf=requestAnimationFrame(draw);
  };
  raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf);
 },[entries,shotStart,startedAt,pace,clock]);
 return <div ref={ref} aria-hidden="true" className="robot-attack-figure-layer">
  {entries.map(({key,who,pose})=><img key={key} alt="" draggable={false} src={pose.url}
   className="robot-attack-figure" data-figure-side={who} data-figure-view={pose.view}
   style={{position:'absolute',width:pose.width,height:pose.width*pose.aspect,left:pose.cx-pose.width/2,
    top:pose.cy-pose.width*pose.aspect/2,objectFit:'contain',opacity:0,transformOrigin:'50% 50%',zIndex:2,
    filter:'drop-shadow(0 0 9px rgba(114,197,255,.55))',pointerEvents:'none'}}/>)}
 </div>;
}
