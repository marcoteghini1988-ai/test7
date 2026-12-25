import React,{createContext,useContext,useEffect,useRef,useState,useMemo} from 'react';
import './Kit56Assetto.css';
export const Kit44TrayContext=createContext({upper:0,lower:0,dragging:null});
export const Kit44CloseContext=createContext(()=>{});
const clamp=n=>Math.max(0,Math.min(1,n));
/* R56: both rigid wells are part of the actual open case. No lifting paper
   overlays, no duplicated storage. Only the real upper shell is hinged. */
export function Kit44Trays({title,assetto,assettoArt}){
 const close=useContext(Kit44CloseContext),root=useRef(null),gesture=useRef(null),[dragging,setDragging]=useState(null),[closing,setClosing]=useState(false),[lidProgress,setLidProgress]=useState(0);
 const status=useMemo(()=>({upper:0,lower:0,dragging,closing,settling:null,lidProgress}),[dragging,closing,lidProgress]);
 function shut(){if(closing)return;gesture.current=null;setDragging(null);setClosing(true);setLidProgress(1);close()}
 function press(e){if(closing||gesture.current||!e.isPrimary||e.button!==0)return;gesture.current={y:e.clientY,x:e.clientX,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);setDragging('lid');e.preventDefault()}
 function move(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;setLidProgress(clamp((e.clientY-g.y)/Math.max(45,(root.current?.clientHeight||420)*.38)));e.preventDefault()}
 function end(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;setDragging(null);
  const dy=e.clientY-g.y,dx=e.clientX-g.x,cancel=e.type!=='pointerup';
  if(!cancel&&(dy>24&&dy>Math.abs(dx)||Math.hypot(dx,dy)<6))shut();else setLidProgress(0)}
 return <Kit44TrayContext.Provider value={status}>
 <section ref={root} className="helios-zaino kit37-case kit44-case kit56-case" aria-label={title} data-view="assetto" data-upper="closed" data-lower="closed" data-dragging={dragging||''} data-settling="" data-lid-moving={lidProgress>0}
  style={{'--kit37-art':'url("'+assettoArt+'")','--upper-lift':0,'--lower-lift':0,'--lid-lift':lidProgress}}>
  <div className="kit37-base" aria-hidden="true"/><div className="kit37-lid" aria-hidden="true"/>
  <div className="kit56-case-mark" aria-hidden="true">ASSETTO</div><div className="kit56-case-mark kit56-case-mark-decks" aria-hidden="true">MAZZI</div>
  <div className="kit37-view kit44-assetto-view">{assetto}</div>
  <div className="kit44-grip kit44-grip-lid" data-lift-handle="lid" role="button" aria-label="Abbassa il coperchio per chiudere la valigetta" tabIndex={0}
   onPointerDown={press} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={e=>{if(['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();shut()}}}>
   <span className="kit46-loop" aria-hidden="true"><i/><b/><i/></span></div>
 </section>
 </Kit44TrayContext.Provider>;
}
