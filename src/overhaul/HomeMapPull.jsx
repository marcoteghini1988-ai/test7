import React,{useEffect,useRef,useState} from 'react';
import {playMapRoll} from '../audio.js';
import {ExpeditionRoll} from './HomePilotMark.jsx';
import './HomeMapPull.css';

export default function HomeMapPull({image,onCampaign,renderMap,children,text,exterior}){
 const map=useRef(null),art=useRef(null),sheet=useRef(null),grip=useRef(null);
 const gesture=useRef(null),entry=useRef(null),pending=useRef(null),closing=useRef(false);
 const [opened,setOpened]=useState(false),[moving,setMoving]=useState(false);
 function follow(position){
  // Keep the live finger position out of the React tree of city markers.
  sheet.current.style.setProperty('--drag-y',position+'px');
  setMoving(true);
 }
 function reset(){
  gesture.current=null;closing.current=false;entry.current=null;
  setMoving(false);setOpened(false);grip.current?.focus({preventScroll:true});
 }
 function open(){
  if(!entry.current){
   entry.current=crypto.randomUUID();
   history.pushState({...history.state,heliosPull:entry.current},'');
  }
  setOpened(true);setMoving(false);
 }
 function close(action=null){
  if(closing.current)return;
  pending.current=action;
  if(entry.current&&history.state?.heliosPull===entry.current){
   closing.current=true;
   history.back();
  }else {reset();pending.current=null;action?.();}
 }
 useEffect(()=>{
  const back=()=>{if(entry.current&&history.state?.heliosPull!==entry.current){
   const action=pending.current;pending.current=null;reset();action?.();
  }};
  window.addEventListener('popstate',back);return()=>window.removeEventListener('popstate',back);
 },[]);
 function start(e){
  if(!e.isPrimary||e.button!==0||gesture.current||closing.current)return;
  const height=sheet.current.offsetHeight;
  const origin=new DOMMatrixReadOnly(getComputedStyle(sheet.current).transform).m42;
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,origin,height,opened};
  e.currentTarget.setPointerCapture(e.pointerId);
  if(sheet.current.getAnimations().length)follow(origin);
 }
 function move(e){
  const g=gesture.current;if(g?.id!==e.pointerId||g.rejected)return;
  const dy=e.clientY-g.y,dx=e.clientX-g.x;
  if(!g.vertical){
   if(Math.max(Math.abs(dy),Math.abs(dx))<7)return;
   if(Math.abs(dy)<=Math.abs(dx)){g.rejected=true;return;}
   g.vertical=true;
  }
  const pos=Math.max(-g.height,Math.min(0,g.origin+dy));
  if(!g.sounded&&Math.abs(pos-g.origin)>8){
   playMapRoll(dy>0?'down':'up');g.sounded=true;
  }
  follow(pos);
 }
 function end(e,cancel=false){
  const g=gesture.current;if(g?.id!==e.pointerId)return;
  if(!cancel)move(e);
  gesture.current=null;
  const dy=e.clientY-g.y,dx=e.clientX-g.x;
  if(cancel||!g.vertical||Math.abs(dy)<=Math.abs(dx)||
    (g.opened?-dy:dy)<Math.min(84,g.height*.2)){
   setMoving(false);return;
  }
  // Keep the current translation until popstate confirms the return.
  if(g.opened)close();else open();
 }
 function keyboard(e){
  if(gesture.current||closing.current)return;
  if(e.key==='Escape'&&opened){e.preventDefault();close();return;}
  if(e.target!==grip.current||e.repeat)return;
  if((e.key==='ArrowUp'&&opened)||(e.key==='ArrowDown'&&!opened)){
   e.preventDefault();toggle();
  }
 }
 function toggle(){
  if(gesture.current||closing.current)return;
  playMapRoll(opened?'up':'down');opened?close():open();
 }
 useEffect(()=>{
  if(!exterior&&(opened||moving))reset();
 },[exterior,opened,moving]);
 const lastOpen=useRef(false);
 useEffect(()=>{
  if(opened===lastOpen.current)return;
  lastOpen.current=opened;
  const timer=setTimeout(()=>playMapRoll('latch'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:330);
  return ()=>clearTimeout(timer);
 },[opened]);
 return <div className="pull-host" onKeyDown={keyboard}>
  <div className="pull-home-hud" inert={opened||moving?true:undefined}>{children}</div>
  {exterior&&<div className="pull-window">
   <section ref={sheet} data-open={opened} data-moving={moving} className="pull-sheet">
    <button className="pull-grip" ref={grip} type="button" aria-controls="helios-pull-content" aria-expanded={opened}
     aria-label={opened?text.close:text.open} aria-keyshortcuts="ArrowDown ArrowUp Escape"
     onPointerDown={start} onPointerMove={move} onPointerUp={e=>end(e)} onPointerCancel={e=>end(e,true)}
     onLostPointerCapture={e=>end(e,true)}
     onClick={e=>{if(e.detail===0&&!e.nativeEvent.pointerType)toggle();}}>
     <ExpeditionRoll/>
    </button>
    <div ref={map} id="helios-pull-content" className="pull-content" aria-label={text.map}
     inert={opened&&!moving?undefined:true} aria-hidden={!opened}>
     {/* Trace the curled edges of helios-map-original.png in source coordinates. */}
     <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
      <defs>
       <clipPath id="helios-parchment" clipPathUnits="objectBoundingBox">
        <path transform={`scale(${1/1052} ${1/1494})`} d="M12,13 26,5 81,4 101,6 131,3 151,6 196,5 251,9 311,4 331,7 416,6 491,9
         536,5 556,7 611,5 626,7 746,6 786,9 871,4 896,6 931,6 951,3 971,5 1026,4
         1039,12 1044,22 1047,43 1044,58 1037,73 1042,88 1042,115 1037,133 1043,151 1042,163 1034,178 1041,184
         1039,205 1041,241 1044,253 1044,283 1036,304 1043,328 1045,349 1043,364 1039,376 1034,382 1039,385 1042,391
         1046,409 1042,454 1045,460 1039,487 1044,502 1042,526 1045,595 1041,616 1044,640 1045,685 1042,694 1045,736
         1040,763 1045,802 1040,823 1044,841 1043,871 1046,886 1046,910 1043,916 1045,931 1040,937 1041,943 1038,952
         1039,967 1044,970 1047,988 1047,1003 1044,1012 1046,1036 1041,1063 1046,1102 1044,1120 1036,1135 1038,1144 1044,1150
         1045,1162 1045,1189 1042,1201 1037,1207 1043,1216 1045,1225 1045,1246 1040,1261 1044,1273 1040,1324 1046,1348 1044,1357
         1040,1360 1044,1375 1041,1417 1047,1447 1043,1468 1037,1477 1026,1484 976,1479 946,1482 901,1479 881,1482 851,1478
         801,1476 776,1481 736,1477 656,1479 616,1475 601,1478 506,1477 426,1481 341,1477 276,1480 186,1478 56,1486
         51,1487 46,1492 26,1488 13,1480 8,1468 4,1450 9,1432 8,1411 11,1405 3,1390 7,1372 7,1354
         5,1342 6,1306 3,1300 3,1291 9,1270 4,1243 10,1219 5,1204 4,1189 8,1162 4,1147 6,1099
         3,1075 4,1051 12,1039 14,1030 11,1021 5,1015 6,970 3,961 7,868 4,859 3,838 6,829
         4,808 9,793 9,775 4,760 5,673 3,661 5,649 9,646 12,637 8,622 5,619 4,586
         9,568 4,547 7,499 3,484 7,466 4,418 11,394 9,379 5,376 6,355 4,349 6,340
         4,325 6,301 14,289 14,283 11,271 6,268 5,250 9,238 4,223 12,193 11,187 5,181
         7,154 5,139 9,124 5,109 5,91 10,82 11,73 3,40 8,22Z"/>
       </clipPath>
      </defs>
     </svg>
     <img ref={art} src={image} alt={text.map} draggable="false"/>
     {renderMap?.({map,art,label:text.map,travel:close})}
     {onCampaign&&<button className="pull-campaign" onClick={()=>close(onCampaign)}>{text.campaign}</button>}
    </div>
   </section>
  </div>}
 </div>;
}

