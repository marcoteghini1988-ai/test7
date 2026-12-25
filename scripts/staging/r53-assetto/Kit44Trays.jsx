import React,{createContext,useContext,useEffect,useRef,useState,useMemo} from 'react';
import './Kit53Assetto.css';
export const Kit44TrayContext=createContext({upper:0,lower:0,dragging:null});
export const Kit44CloseContext=createContext(()=>{});
const clamp=n=>Math.max(0,Math.min(1,n));
/* R53: an actual thick cassette, sliding on two recessed telescopic rails.
   Its machined apron, side walls, supporting ribs and front pocket move as one volume. */
export function Kit46Rig({kind}){
 return <div className={'kit46-rig kit46-rig-'+kind} aria-hidden="true">
  <div className="kit46-underplate"><i/><i/><i/><i/></div>
  <div className="kit46-apron"><b/><b/></div>
  <div className="kit46-side kit46-side-left"/><div className="kit46-side kit46-side-right"/>
  <div className="kit46-back-edge"/>
  <div className="kit53-apron-ribs"><i/><i/><i/></div>
  <div className="kit46-grip-anchor" data-grip-anchor={kind}><i/><i/></div>
 </div>;
}
export function Kit44Trays({title,assetto,assettoArt}){
 const close=useContext(Kit44CloseContext),root=useRef(null),gesture=useRef(null),timer=useRef(null),settleTimer=useRef(null);
 const [upper,setUpper]=useState(0),[dragging,setDragging]=useState(null),[closing,setClosing]=useState(false),[settling,setSettling]=useState(null),[lidProgress,setLidProgress]=useState(0);
 const status=useMemo(()=>({upper,lower:0,dragging,closing,settling,lidProgress}),[upper,dragging,closing,settling,lidProgress]);
 useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(settleTimer.current)},[]);
 /* The grip is attached to the projected cassette, not a floating control.
    Its U loop pivots so it remains graspable when the cassette is parked. */
 useEffect(()=>{
  let frame=0,last='',end=performance.now()+550;
  const read=()=>{const el=root.current;if(!el)return;const base=el.getBoundingClientRect();const a=el.querySelector('[data-grip-anchor="upper"]')?.getBoundingClientRect();
   if(a&&base.width&&base.height){const pos={left:(a.left+a.width/2-base.left)/base.width*100,top:(a.top+a.height/2-base.top)/base.height*100};const token=JSON.stringify(pos);
    if(token!==last){last=token;const grip=el.querySelector('[data-lift-handle="upper"]');if(grip){grip.style.left=pos.left+'%';grip.style.top=pos.top+'%'}}}
   if(performance.now()<end)frame=requestAnimationFrame(read);
  };
  read();const resize=()=>{end=performance.now()+550;cancelAnimationFrame(frame);read()};window.addEventListener('resize',resize);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize)};
 },[upper,dragging,settling,lidProgress]);
 function settle(n){setDragging(null);setSettling('upper');clearTimeout(settleTimer.current);settleTimer.current=setTimeout(()=>setSettling(null),matchMedia('(prefers-reduced-motion: reduce)').matches?0:520);setUpper(n)}
 function shut(){
  if(closing)return;
  gesture.current=null;setDragging(null);setClosing(true);setUpper(0);
  if(upper)setLidProgress(0);else setLidProgress(1);
  timer.current=setTimeout(()=>{setLidProgress(1);close()},upper&&!matchMedia('(prefers-reduced-motion: reduce)').matches?510:0);
 }
 function press(e,kind){
  if(closing||settling||gesture.current||!e.isPrimary||e.button!==0)return;
  gesture.current={kind,start:kind==='upper'?upper:0,y:e.clientY,x:e.clientX,id:e.pointerId};
  e.currentTarget.setPointerCapture(e.pointerId);setDragging(kind);e.preventDefault();
 }
 function move(e){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const d=e.clientY-g.y;
  if(g.kind==='lid'){if(!upper)setLidProgress(clamp(d/Math.max(45,(root.current?.clientHeight||420)*.38)));e.preventDefault();return;}
  const span=Math.max(55,(root.current?.clientHeight||420)*.31);
  setUpper(clamp(g.start-d/span));e.preventDefault();
 }
 function end(e){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;
  const dy=e.clientY-g.y,dx=e.clientX-g.x,cancel=e.type!=='pointerup';
  if(g.kind==='lid'){setDragging(null);if(!cancel&&(dy>24&&dy>Math.abs(dx)||Math.hypot(dx,dy)<6))shut();else setLidProgress(0);return}
  const target=cancel?g.start>=.5?1:0:Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)?dy<0?1:0:Math.hypot(dx,dy)<6?g.start>.5?0:1:g.start>=.5?1:0;
  settle(target);e.preventDefault();
 }
 function key(e,kind){if(['Enter',' ','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();
  if(kind==='lid'){if(e.key!=='ArrowUp')shut();return;}
  settle(e.key==='ArrowUp'?1:e.key==='ArrowDown'?0:upper>.5?0:1);
 }}
 const handle=(kind,label,n)=><div className={'kit44-grip kit44-grip-'+kind} data-lift-handle={kind} data-open={n===1}
  role="button" aria-label={label} tabIndex={0} aria-expanded={kind==='lid'?undefined:n===1}
  onPointerDown={e=>press(e,kind)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} onKeyDown={e=>key(e,kind)}><span className="kit46-loop" aria-hidden="true"><i/><b/><i/></span></div>;
 return <Kit44TrayContext.Provider value={status}>
 <section ref={root} className="helios-zaino kit37-case kit44-case kit53-case" aria-label={title} data-view="assetto" data-upper={upper===1?'open':'closed'} data-lower="closed" data-dragging={dragging||''} data-settling={settling||''} data-lid-moving={lidProgress>0}
  style={{'--kit37-art':'url("'+assettoArt+'")','--upper-lift':upper,'--lower-lift':0,'--lid-lift':lidProgress}}>
  <div className="kit37-base" aria-hidden="true"/><div className="kit37-lid" aria-hidden="true"/>
  <div className="kit44-top-under" aria-hidden="true"/>
  <div className="kit46-recess kit46-recess-upper" aria-hidden="true"><i/><i/></div>
  <div className="kit53-case-mark" aria-hidden="true">ASSETTO</div><div className="kit53-cassette-mark" aria-hidden="true">{upper===1?'SUPPORTI':'MADRI'}</div>
  <div className="kit37-view kit44-assetto-view">{assetto}</div>
  {handle('lid','Abbassa il coperchio per chiudere la valigetta',0)}
  {handle('upper',upper>.5?'Abbassa il cassetto Madri':'Solleva il cassetto Madri per accedere ai Supporti',upper)}
 </section>
 </Kit44TrayContext.Provider>;
}
