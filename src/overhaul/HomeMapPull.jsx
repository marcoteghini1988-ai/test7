import React,{useEffect,useRef,useState} from 'react';
import './HomeMapPull.css';

export default function HomeMapPull({image,onCampaign,onArchive,renderMap,children}){
 const map=useRef(null),art=useRef(null),sheet=useRef(null),grip=useRef(null),gesture=useRef(null),didDrag=useRef(false),entry=useRef(null),pending=useRef(null);
 const [opened,setOpened]=useState(false),[moving,setMoving]=useState(false);
 const [offset,setOffset]=useState(null);
 function reset(){
  gesture.current=null;setMoving(false);setOffset(null);setOpened(false);
  entry.current=null;grip.current?.focus({preventScroll:true});
 }
 function open(){
  if(!entry.current){
   entry.current=crypto.randomUUID();
   history.pushState({...history.state,heliosPull:entry.current},'');
  }
  setOpened(true);setOffset(null);
 }
 function close(action=null){
  pending.current=action;
  if(entry.current&&history.state?.heliosPull===entry.current)history.back();
  else {reset();pending.current=null;action?.();}
 }
 useEffect(()=>{
  const back=()=>{if(entry.current&&history.state?.heliosPull!==entry.current){
   const action=pending.current;pending.current=null;reset();action?.();
  }};
  window.addEventListener('popstate',back);return()=>window.removeEventListener('popstate',back);
 },[]);
 function start(e){
  if(!e.isPrimary||e.button!==0||gesture.current)return;
  const height=sheet.current.offsetHeight;
  const current=new DOMMatrixReadOnly(getComputedStyle(sheet.current).transform).m42;
  didDrag.current=false;gesture.current={id:e.pointerId,y:e.clientY,current,height,opened};
  e.currentTarget.setPointerCapture(e.pointerId);setMoving(true);setOffset(current);
 }
 function move(e){
  const g=gesture.current;if(g?.id!==e.pointerId)return;
  const dy=e.clientY-g.y;if(Math.abs(dy)>5)didDrag.current=true;
  setOffset(Math.max(-g.height,Math.min(0,g.current+dy)));
 }
 function end(e,cancel=false){
  const g=gesture.current;if(g?.id!==e.pointerId)return;
  const dy=e.clientY-g.y;gesture.current=null;setMoving(false);setOffset(null);
  if(cancel){didDrag.current=true;return;}
  if(Math.abs(dy)>5)didDrag.current=true;
  if(didDrag.current&&Math.abs(dy)>=Math.min(84,g.height*.2)){
   if(!g.opened&&dy>0)open();else if(g.opened&&dy<0)close();
  }
 }
 const active=opened||moving;
 return <div className="pull-host" onKeyDown={e=>{if(e.key==='Escape'&&opened){e.preventDefault();close();}}}>
  <section ref={sheet} data-open={opened} data-moving={moving} className="pull-sheet"
   style={offset===null?undefined:{transform:'translateY('+offset+'px)'}}>
   <div ref={map} id="helios-pull-content" className="pull-content" aria-label="Mappa della campagna" inert={opened?undefined:true} aria-hidden={!opened}>
    <img ref={art} src={image} alt="Mappa delle dodici arene della campagna" draggable="false"/>
    {renderMap?.({map,art,opened})}
    <div className="pull-routes">
     {onCampaign&&<button onClick={()=>close(onCampaign)}>Apri la campagna</button>}
     <button onClick={()=>close(onArchive)}>Archivio mappe e diario</button>
    </div>
   </div>
   <button className="pull-grip" ref={grip} type="button" aria-controls="helios-pull-content" aria-expanded={opened}
    aria-label={opened?'Richiudi la mappa della campagna':'Abbassa la mappa della campagna'}
    onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>end(e,true)}
    onClick={e=>{if(e.detail&&didDrag.current){didDrag.current=false;return;}opened?close():open();}}>
    <svg viewBox="0 0 48 24" aria-hidden="true"><path d="M7 3h34l-4 7-10 9h-6l-10-9z" fill="#36444b" stroke="#dcc6a0"/><path d="M13 6h22l-3 4H16z" fill="#ab9672"/><path d="m19 12 5 4 5-4" fill="none" stroke="#f7e7c7" strokeWidth="2"/></svg>
   </button>
  </section>
  <div className="pull-home-hud" inert={active?true:undefined}>{children(open)}</div>
 </div>;
}
