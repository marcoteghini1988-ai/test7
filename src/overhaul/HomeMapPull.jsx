import React,{useEffect,useRef,useState} from 'react';
import {playMapRoll} from '../audio.js';
import {ExpeditionRoll} from './HomePilotMark.jsx';
import './HomeMapPull.css';

export default function HomeMapPull({image,onCampaign,onArchive,renderMap,children,text}){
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
 const lastOpen=useRef(false);
 useEffect(()=>{
  if(opened===lastOpen.current)return;
  lastOpen.current=opened;
  const timer=setTimeout(()=>playMapRoll('latch'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:330);
  return ()=>clearTimeout(timer);
 },[opened]);
 return <div className="pull-host" onKeyDown={keyboard}>
  <div className="pull-home-hud" inert={opened||moving?true:undefined}>{children}</div>
  <div className="pull-window">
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
     <img ref={art} src={image} alt={text.map} draggable="false"/>
     {renderMap?.({map,art,opened})}
     <div className="pull-routes">
      {onCampaign&&<button onClick={()=>close(onCampaign)}>{text.campaign}</button>}
      <button onClick={()=>close(onArchive)}>{text.archive}</button>
     </div>
    </div>
   </section>
  </div>
 </div>;
}

