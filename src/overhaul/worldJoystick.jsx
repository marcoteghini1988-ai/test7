import React,{useEffect,useRef,useState} from 'react';
import {joystickVector} from './worldJoystick.js';

export function WorldJoystick({onVector,onStart,onStop,bindKey}){
 const root=useRef(null),pad=useRef(null),stick=useRef(null),pointer=useRef(null),callbacks=useRef({}),[accessible,setAccessible]=useState(false);
 callbacks.current={onVector,onStart,onStop};
 function reset(){
  const former=pointer.current;pointer.current=null;
  if(former!=null&&pad.current?.hasPointerCapture?.(former))pad.current.releasePointerCapture(former);
  if(stick.current)stick.current.style.transform='translate(-50%,-50%)';
  if(pad.current)pad.current.dataset.active='false';
  callbacks.current.onVector?.(0,0);callbacks.current.onStop?.();
 }
 function position(e){
  if(pointer.current!==e.pointerId||!pad.current)return;
  const rect=pad.current.getBoundingClientRect(),radius=Math.min(rect.width,rect.height)*.5-22;
  const vector=joystickVector(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,radius);
  if(stick.current)stick.current.style.transform='translate(calc(-50% + '+vector.knobX+'px),calc(-50% + '+vector.knobZ+'px))';
  callbacks.current.onVector?.(vector.x,vector.z);
 }
 function down(e){
  if(pointer.current!=null||e.button!==0)return;
  e.preventDefault();e.stopPropagation();pointer.current=e.pointerId;
  pad.current.dataset.active='true';pad.current.setPointerCapture?.(e.pointerId);
  callbacks.current.onStart?.();position(e);
 }
 function move(e){if(pointer.current!==e.pointerId)return;e.preventDefault();e.stopPropagation();position(e);}
 function stop(e){
  if(pointer.current!==e.pointerId)return;e.preventDefault();e.stopPropagation();
  reset();
 }
 useEffect(()=>{
  const blur=()=>reset(),outside=e=>{if(pointer.current!=null&&!root.current?.contains(e.target))reset();};
  window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur);document.addEventListener('pointerdown',outside,true);
  return ()=>{window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',blur);document.removeEventListener('pointerdown',outside,true);reset();};
 },[]);
 return <div ref={root} className="world3d-controls" aria-label="Movimento">
  <div ref={pad} className="world3d-joystick" data-active="false" role="group" aria-label="Joystick analogico a 360 gradi"
   onPointerDown={down} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onContextMenu={e=>e.preventDefault()}>
   <span className="world3d-joystick-ring" aria-hidden="true"/><span className="world3d-joystick-thumb" ref={stick} aria-hidden="true"/>
  </div>
  <button className="world3d-access-toggle" aria-label="Mostra comandi direzionali" aria-expanded={accessible} onClick={()=>setAccessible(v=>!v)}>⌨</button>
  {accessible&&<div className="world3d-dpad" aria-label="Comandi direzionali"><button aria-label="Cammina verso nord" {...bindKey('up')}>▲</button><button aria-label="Cammina verso ovest" {...bindKey('left')}>◀︎</button><button aria-label="Cammina verso sud" {...bindKey('down')}>▼</button><button aria-label="Cammina verso est" {...bindKey('right')}>▶︎</button></div>}
 </div>;
}
