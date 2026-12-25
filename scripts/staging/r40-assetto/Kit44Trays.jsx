import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
export const Kit44TrayContext=createContext({upper:0,lower:0,dragging:null});
export const Kit44CloseContext=createContext(()=>{});
const clamp=n=>Math.max(0,Math.min(1,n));
export function Kit44Trays({title,view,onView,assetto,risorse,assettoArt,resourcesArt}){
 const close=useContext(Kit44CloseContext),root=useRef(null),gesture=useRef(null),timer=useRef(null),settleTimer=useRef(null);
 const [upper,setUpper]=useState(0),[lower,setLower]=useState(0),[dragging,setDragging]=useState(null),[closing,setClosing]=useState(false),[settling,setSettling]=useState(null),[lidProgress,setLidProgress]=useState(0);
 const status={upper,lower,dragging,closing,settling,lidProgress};
 useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(settleTimer.current)},[]);
 function setTray(kind,n){if(kind==='upper')setUpper(n);else setLower(n)}
 function settle(kind,n){setDragging(null);setSettling(kind);clearTimeout(settleTimer.current);settleTimer.current=setTimeout(()=>setSettling(null),320);setTray(kind,n);if(kind==='lower'){if(n===1)onView('risorse');else onView('assetto')}}
 function shut(){
  if(closing)return;
  gesture.current=null;setDragging(null);setClosing(true);setUpper(0);setLower(0);onView('assetto');
  if(upper||lower)setLidProgress(0);else setLidProgress(1);
  timer.current=setTimeout(()=>{setLidProgress(1);close()},(upper||lower)&&!matchMedia('(prefers-reduced-motion: reduce)').matches?300:0);
 }
 function press(e,kind){
  if(closing||settling||gesture.current||!e.isPrimary||e.button!==0)return;
  const start=kind==='upper'?upper:kind==='lower'?lower:0;
  gesture.current={kind,start,y:e.clientY,x:e.clientX,id:e.pointerId};
  e.currentTarget.setPointerCapture(e.pointerId);setDragging(kind);e.preventDefault();
 }
 function move(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const d=e.clientY-g.y;
  if(g.kind==='lid'){if(!upper&&!lower)setLidProgress(clamp(d/Math.max(45,(root.current?.clientHeight||420)*.38)));e.preventDefault();return;}
  const span=Math.max(55,(root.current?.clientHeight||420)*.31);
  setTray(g.kind,clamp(g.start-d/span));e.preventDefault();
 }
 function end(e){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;
  const dy=e.clientY-g.y,dx=e.clientX-g.x,cancel=e.type!=='pointerup';
  if(g.kind==='lid'){setDragging(null);if(!cancel&&dy>24&&dy>Math.abs(dx))shut();else setLidProgress(0);return}
  const target=!cancel&&Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)?dy<0?1:0:g.start>=.5?1:0;
  settle(g.kind,target);e.preventDefault();
 }
 function key(e,kind){if(['Enter',' ','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();
  if(kind==='lid'){if(e.key!=='ArrowUp')shut();return;}
  settle(kind,e.key==='ArrowUp'?1:e.key==='ArrowDown'?0:(kind==='upper'?upper:lower)>.5?0:1);
 }}
 const handle=(kind,label,n)=><div className={'kit44-grip kit44-grip-'+kind} data-lift-handle={kind} data-open={n===1}
  role="button" aria-label={label} tabIndex={0} aria-expanded={kind==='lid'?undefined:n===1}
  onPointerDown={e=>press(e,kind)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={e=>key(e,kind)}><span aria-hidden="true"/></div>;
 return <Kit44TrayContext.Provider value={status}>
 <section ref={root} className="helios-zaino kit37-case kit44-case" aria-label={title} data-view="assetto" data-upper={upper===1?'open':'closed'} data-lower={lower===1?'open':'closed'} data-dragging={dragging||''} data-settling={settling||''} data-lid-moving={lidProgress>0}
  style={{'--kit37-art':'url("'+assettoArt+'")','--kit44-resource-art':'url("'+resourcesArt+'")','--upper-lift':upper,'--lower-lift':lower,'--lid-lift':lidProgress}}>
  <div className="kit37-base" aria-hidden="true"/><div className="kit37-lid" aria-hidden="true"/>
  <div className="kit44-top-under" aria-hidden="true"/>
  {(lower>0||view==='risorse'||settling==='lower')&&<><div className="kit44-resource-under" aria-hidden="true"/><div className="kit37-view kit44-resource-view" inert={lower!==1||dragging!==null||settling!==null}>{risorse}</div></>}
  <div className="kit37-view kit44-assetto-view">{assetto}</div>
  {handle('lid','Abbassa il coperchio per chiudere la valigetta',0)}
  {handle('upper',upper>.5?'Abbassa il ripiano Madri':'Solleva il ripiano Madri per accedere ai Supporti',upper)}
  {handle('lower',lower>.5?'Abbassa il ripiano delle carte':'Solleva il ripiano delle carte per accedere alle Risorse',lower)}
 </section>
 </Kit44TrayContext.Provider>;
}
