import {inks,energized,fittings} from './cryptRecess.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {APPROVED_TEN_GUARDIAN_ROSTER as roster} from '../officialBossMotherShips.js';
import {approvedCryptView,startApprovedCryptRestoration,placeApprovedCryptMother,APPROVED_CRYPT_RESTORATION_CANDIDATES as plans} from './cryptProgression.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';
import {motherMachineBattleArt} from '../motherMachineArt.js';
import {ASSET_ROOT} from '../ShipPresentation.jsx';
import {gallery} from './cryptGallery.js';
import './CryptLab.css';

const finishes={steel:'#8a9397',slate:'#373d45',bronze:'#735035',brass:'#dea965',stone:'#ad9274',ivory:'#e5d9be',copper:'#b16d47'};
const Relief=React.memo(function Relief({index}){
 const parts=[];
 fittings(index,(m,x,y,w,h,d,a)=>parts.push(<rect key={parts.length} transform={`translate(${x} ${10-y}) rotate(${-a*180/Math.PI})`}
  x={-w/2} y={-h/2} width={w} height={h} fill={finishes[m]} stroke="#18181b" strokeWidth=".05"/>));
 return <svg viewBox="-7 0 14 12" preserveAspectRatio="none" aria-hidden="true">
  {['#937b60','#534941','#322e2e'].map((c,j)=><path key={c} transform={`translate(0 ${j*.66}) scale(${1-j*.14})`}
   d="M-3.1 10V4a3.1 3.1 0 0 1 6.2 0v6" stroke={c} fill="#12161b" strokeWidth=".62"/>)}
  {parts}
  {[1,-1].map(s=><g key={s} transform={`scale(${s},1)`}>
   <path d="M3.5 12L5.65 10V8L2.9 6V3" fill="none" stroke="#846647" strokeWidth=".5"/>
   <path d="M3.5 12L5.65 10V8L2.9 6V3" fill="none" stroke="var(--feed)" strokeWidth=".18"/>
   {[3,5,8,10].map(y=><rect x={y<7?2.55:5.3} y={y} key={y} width=".7" height=".16" fill="#b79669"/>)}
  </g>)}
 </svg>;
});
const language={
 it:['Prova Cripta','Riparti','Scorri per ruotare','Restaurata · vuota','Danneggiata','Restauro','Restaura','Posa','Avvicina','Indietro','Completa prima la postazione','Modello in attesa di approvazione','Prova · Madri simulate · tempo accelerato','Nicchie','Galleria'],
 en:['Crypt trial','Reset','Swipe to rotate','Restored · empty','Damaged','Restoring','Restore','Place','Inspect','Back','First complete station','Model pending approval','Trial · simulated collection · accelerated time','Alcoves','Gallery'],
 fr:['Essai Crypte','Rejouer','Glisse pour tourner','Restaurée · vide','Endommagée','Restauration','Restaurer','Placer','Examiner','Retour','Termine le poste','Modèle à approuver','Essai · collection simulée · temps accéléré','Niches','Galerie'],
 de:['Krypta-Test','Neustart','Zum Drehen wischen','Restauriert · leer','Beschädigt','Restaurierung','Restaurieren','Platzieren','Ansehen','Zurück','Erst Station abschließen','Modell nicht freigegeben','Test · simulierte Sammlung · Zeitraffer','Nischen','Galerie'],
 es:['Prueba Cripta','Reiniciar','Desliza para girar','Restaurada · vacía','Dañada','Restaurando','Restaurar','Colocar','Acercar','Volver','Completa primero el puesto','Modelo pendiente de aprobación','Prueba · colección simulada · tiempo acelerado','Nichos','Galería'],
 zh:['地穴试玩','重置','滑动旋转','已修复 · 空','损坏','修复中','修复','放置','查看','返回','请先完成站点','模型待批准','试玩 · 模拟收藏 · 加速时间','壁龛','回廊']
};
// Trial prerequisites exist only in this component. Never write them to a player inventory.

const initial=()=>({minerals:plans.reduce((n,p)=>n+p.minerals,0),village:{}});

function useExteriorPlot(frame,enabled){
 const [plot,set]=useState(null);
 useEffect(()=>{
  if(!enabled)return;
  const host=frame.current;
  function bind(){
   const found=host?.contentDocument?.querySelector('[data-edificio-home="museum"]');
   if(found){set(found);clearInterval(timer)}
  }
  const timer=setInterval(bind,300);bind();
  return()=>clearInterval(timer);
 },[frame,enabled]);
 return plot;
}
// Follow the original building's transform, including the selected lift.
function Facade({ring,stations}){
 const y=x=>101-(x-210)**2*.001;
 const edge=(x,t)=>x+' '+(y(x)+t);
 const strip=(x,w,a,b)=>'M'+edge(x,a)+' L'+edge(x+w,a)+' '+edge(x+w,b)+' '+edge(x,b)+' Z';
 return <svg data-crypt-front={ring?'B':'A'} aria-hidden="true" viewBox="0 0 420 216" style={{position:'absolute',bottom:0,left:0,width:'100%',height:'auto',zIndex:3,pointerEvents:'none',overflow:'visible'}}>
  <defs>
   <linearGradient id="rib"><stop stopColor="#5a4131"/><stop offset=".32" stopColor="#fff2c6"/><stop offset=".76" stopColor="#be9163"/><stop offset="1" stopColor="#563926"/></linearGradient>
   <linearGradient id="roof" x2="0" y2="1"><stop stopColor="#514d52"/><stop offset="1" stopColor="#645e60"/></linearGradient>
  </defs>
  <path d="M102 72L124 44 150 48 134 82Z" fill="url(#roof)"/>
  <path d="M98 80L129 39M139 86L156 46" stroke="#38323b" strokeWidth=".9"/>
  {stations.map((st,i)=>{
   const x=84+31*i;
   if(!st.restored)return null;
   return <g key={i} data-restored={i+1}>
    {ring?<><path d={strip(x-2,31,-1,91)} fill="#30221d"/>
     <path d={strip(x+2,23,-4,92)} fill="url(#rib)"/>
     <path d={strip(x+5,14,-4,92)} fill="#d7c6ab"/>
     <path d={strip(x-2,31,72,94)} fill="#a58c75" stroke="#492f21" strokeWidth="2"/>
     <path d={strip(x-2,31,72,76)} fill="#f4e5cb"/>
     {st.motherPlaced&&<path d={strip(x+7,10,6,65)} fill="#4b635a"/>}</>:
     <><path d={strip(x,26,9,84)} stroke="#e7b976" strokeWidth="2" fill="#241b16"/>
      <path d={strip(x+5,16,18,79)} fill="#ed9943" style={{filter:'blur(5px)'}}/>
      <path d={strip(x+8,10,16,78)} fill={st.motherPlaced?'#c8ffff':'#ffe3a3'}/>
      {[23,62].map(h=><path key={h} d={strip(x,26,h,h+5)} fill="url(#rib)"/>)}</>}
   </g>
  })}
 </svg>;
}

function View({stations,ring,index,select,focus,t,toggle,reveal,onSettled}){
 const art=stations.map(s=>motherMachineBattleArt(s.guardian.motherId,s.motherRarity||nativeMotherRarity(s.guardian.motherId),'enemy',ASSET_ROOT));
 const canvas=useRef(),images=useRef([]),engine=useRef(),gesture=useRef(),pos=useRef(index),anim=useRef(),fallback=useRef();
 const [flat,setFlat]=useState(false);
 const modelSpin=useRef(0);
 const rotateModel=focus&&['N00','E02','L-GRAVITY'].includes(stations[index]?.guardian.motherId)&&stations[index]?.motherPlaced&&!flat;
 const latest=useRef();latest.current={stations,images:images.current,zoom:focus?1:0,modelSpin:modelSpin.current};
 function sync(n){
  pos.current=n;
  engine.current?.sync({...latest.current,position:n,modelSpin:modelSpin.current});
  if(fallback.current)fallback.current.style.transform='translateZ(153.884cqw) rotateY('+36*n+'deg)';
 }
 useEffect(()=>{
  let room;
  if(!canvas.current.getContext('webgl2',{antialias:true})){setFlat(true);return}
  try{
   room=gallery(canvas.current,ring,index,()=>setFlat(true),()=>flushSync(()=>reveal(true)));engine.current=room;
   sync(index);
  }
  catch{setFlat(true)}
  return()=>{room?.destroy();engine.current=null;cancelAnimationFrame(anim.current)};
 },[ring]);
 React.useLayoutEffect(()=>{
  if(flat){sync(pos.current);reveal(true)}
 },[flat,reveal]);
 useEffect(()=>{if(!focus)modelSpin.current=0;sync(pos.current)},[stations,focus,flat]);
 function glide(n,rotating=false){
  cancelAnimationFrame(anim.current);
  const start=pos.current,time=performance.now();
  function tick(now){
   const k=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,now-time)/380);
   sync(start+(n-start)*(1-(1-k)**3));
   if(k<1)anim.current=requestAnimationFrame(tick);else if(rotating)onSettled?.();
  }
  anim.current=requestAnimationFrame(tick);
 }
 function move(n){select((n%10+10)%10);glide(n,true)}
 function finish(e,cancel=false){
  const g=gesture.current;if(!g||g.id!==e.pointerId)return;
  gesture.current=null;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(g.model){if(!cancel&&Math.hypot(dx,dy)<9)toggle();return;}
  if(!cancel&&Math.abs(dx)>Math.max(26,Math.abs(dy)*1.15))move(g.home-Math.sign(dx));
  else{glide(g.home);const rect=e.currentTarget.getBoundingClientRect();
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   if(!cancel&&Math.hypot(dx,dy)<9&&Math.abs(x-.5)<.25&&y>.32&&y<.73)toggle()}
 }
 return <div className="crypt-look" tabIndex={0} aria-label={t[2]} role="group"
  onKeyDown={e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(rotateModel){modelSpin.current+=(e.key==='ArrowRight'?1:-1)*Math.PI/4;sync(pos.current);}else move(Math.round(pos.current)+(e.key==='ArrowRight'?1:-1))}
   if(e.key==='Enter'&&!e.repeat)toggle();
  }}
  onPointerDown={e=>{
   if(!e.isPrimary||e.button!==0)return;
   cancelAnimationFrame(anim.current);
   const n=pos.current;
   gesture.current={id:e.pointerId,start:n,home:index+10*Math.round((n-index)/10),x:e.clientX,y:e.clientY,model:rotateModel,spin:modelSpin.current};
   e.currentTarget.setPointerCapture(e.pointerId);
  }}
  onPointerMove={e=>{
   const g=gesture.current;if(g?.id!==e.pointerId)return;
   const dx=e.clientX-g.x;
   if(g.model){modelSpin.current=g.spin-dx/e.currentTarget.clientWidth*Math.PI*2;sync(g.start);return;}
   if(Math.abs(dx)>Math.abs(e.clientY-g.y))sync(g.start-Math.max(-1,Math.min(1,dx/Math.min(440,e.currentTarget.clientWidth*.85))));
  }}
  onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)}>
  <canvas ref={canvas}/>
  {!flat?stations.map((s,i)=>s.motherPlaced&&art[i]?<img ref={el=>images.current[i]=el} key={i} src={art[i]} alt={s.guardian.name}/>:null):
   <div className="crypt-cpu" data-focus={focus}><div ref={fallback}>{stations.map((s,i)=>
    <figure key={i} data-power={Number(energized(s))} style={{'--feed':energized(s)?inks[i]:'#212329',transform:'rotateY('+(-i*36)+'deg) translateZ(-153.884cqw)'}} data-fixed={s.restored}>
     <Relief index={i}/><b>{String(i+1).padStart(2,'0')}</b>{s.motherPlaced&&art[i]&&<img src={art[i]} alt={s.guardian.name}/> }
    </figure>)}</div></div>}
 </div>;
}

// Following a fling Chromium can deliver touchend but suppress the
// compatibility click. Handle a stationary touch once on the target button.
// Keyboard, assistive technology and mouse still use the native click.
function TrialButton({directTouch,children,...props}){
 const ref=useRef(),origin=useRef();
 useEffect(()=>{
  if(!directTouch)return;
  const button=ref.current;
  function start(e){origin.current=e.touches.length===1?e.touches[0]:null}
  function cancel(){origin.current=null}
  function move(e){
   const from=origin.current,to=e.touches[0];
   if(!from||!to||e.touches.length!==1||Math.hypot(to.clientX-from.clientX,to.clientY-from.clientY)>9)cancel();
  }
  function end(e){
   const from=origin.current,to=e.changedTouches[0];
   cancel();
   if(!from||!to||to.identifier!==from.identifier||e.touches.length||!e.cancelable)return;
   if(Math.hypot(to.clientX-from.clientX,to.clientY-from.clientY)>9)return;
   if(!button.contains(document.elementFromPoint(to.clientX,to.clientY)))return;
   e.preventDefault();
   button.click();
  }
  button.addEventListener('touchstart',start,{passive:true});
  button.addEventListener('touchmove',move,{passive:true});
  button.addEventListener('touchcancel',cancel);
  button.addEventListener('touchend',end,{passive:false});
  return ()=>{
   button.removeEventListener('touchstart',start);
   button.removeEventListener('touchmove',move);
   button.removeEventListener('touchcancel',cancel);
   button.removeEventListener('touchend',end);
  };
 },[directTouch]);
 return <button ref={ref} {...props}>{children}</button>;
}

// Only the opt-in entry owns the simulated inventory and shortened clock.
export default function CryptLab(props){
 const collection=useMemo(()=>({cards:roster.map(g=>({shipId:g.motherId})),approvedGuardianClaims:roster.map(g=>g.bossEncounterId)}),[]);
 const [inv,set]=useState(initial),[now,time]=useState(Date.now);
 const {stations}=useMemo(()=>approvedCryptView(inv,collection,now),[inv,collection,now]);
 const running=stations.some(s=>s.job);
 useEffect(()=>{
  if(!running)return;
  const timer=setInterval(()=>time(Date.now()),180);
  return()=>clearInterval(timer);
 },[running]);
 function act(st){
  const stamp=Date.now();time(stamp);
  set(source=>{
   const result=(st.restored?placeApprovedCryptMother:startApprovedCryptRestoration)(source,collection,st.element,stamp);
   if(!result.ok)return source;
   if(!st.restored)result.inventory.village.cryptStations[st.element].job.readyAt=stamp+4000;
   return result.inventory;
  });
 }
 return <CryptRoom {...props} stations={stations} action={act} reset={()=>set(initial())}/>;
}

export function CryptRoom({frame,words,noScene,inside,hidden,enter,close,cityPath,stations,action,reset,controls,onSettled}){
 const t=language[words.lang]||language.en;
 const [shown,reveal]=useState(false);
 React.useLayoutEffect(()=>{if(!inside||hidden)reveal(false)},[inside,hidden]);
 const ring=true,[index,choose]=useState(0),[focus,zoom]=useState(false);
 const st=stations[index],trial=!!reset,guardianName=st.guardian.motherId==='L-GRAVITY'&&words.lang!=='it'?'Collapse Core':st.guardian.name;
 const plot=useExteriorPlot(frame,trial&&!noScene);
 useEffect(()=>{
  if(!inside)return;
  function escape(e){if(!hidden&&e.key==='Escape'){if(focus)zoom(false);else close()}}
  window.addEventListener('keydown',escape);
  return()=>window.removeEventListener('keydown',escape);
 },[inside,focus,hidden,close]);
 function select(i){choose(i);zoom(false)}
 function act(){
  if(st.motherPlaced){zoom(!focus);return}
  if(st.restored&&st.guardian.designPending)return;
  action(st);
 }
 const facade=<Facade ring={ring} stations={stations}/>;
 const state=st.motherPlaced?guardianName:st.job?t[5]+' · '+Math.ceil(st.remainingMs/1000)+' s':st.restored?t[3]:t[4];
 if(hidden)return null;
 return <>
 {(!inside||!shown)&&<>
  {plot&&!noScene&&createPortal(facade,plot)}
  {trial&&<div className="crypt-test-bar" inert={inside}><span>{t[0]}</span>
   <button onClick={()=>{reset();select(0)}}>{t[1]}</button></div>}
  {noScene&&<section className="crypt-access" inert={inside} style={{backgroundImage:'url('+cityPath.replace('helios-home.html','helios-valley.webp')+')'}}>
    <button aria-label={words.museum} onClick={enter}><img alt="" src={cityPath.replace('helios-home.html','volumi/museum-1.webp')}/>{facade}</button>
    <button className="crypt-key" onClick={enter}>{words.enter} · {words.museum}</button>
  </section>}
 </>}
 {inside&&<section className="thread-interior crypt-lab" aria-busy={!shown} inert={!shown} data-style="B" aria-label={words.museum} lang={words.lang}>
  <View {...{stations,index,select,ring,focus,t,reveal,onSettled}} toggle={()=>{if(st.territoryUnlocked&&!st.job&&(trial||st.restored))act()}}/>
  <header><TrialButton aria-label={words.returnVillage} directTouch={noScene} onClick={()=>{zoom(false);close()}}>‹ {words.returnVillage}</TrialButton></header>
  <div className="crypt-direction">‹　{t[2]}　›</div>
  <footer>
   <div aria-live="polite"><strong>{index+1}/10 · {guardianName}</strong>
   <div>{!st.motherPlaced&&(trial||!st.job)&&state}</div></div>
   {!trial?controls(st,t,<TrialButton directTouch className="crypt-key" onClick={act}>{st.motherPlaced?t[focus?9:8]:st.restored?t[7]+' '+guardianName:t[6]}</TrialButton>):<>
   {st.guardian.designPending&&(st.restored||!st.territoryUnlocked)?<p>{t[11]}</p>:!st.territoryUnlocked?<p>{t[10]} {stations.findIndex(s=>!s.completed)+1}</p>:
    st.job?<progress max="4000" value={4000-st.remainingMs} aria-label={t[5]}/>:
    <TrialButton directTouch className="crypt-key" onClick={act}>{st.motherPlaced?t[focus?9:8]:st.restored?t[7]+' '+guardianName:t[6]}</TrialButton>}
   <small>{t[12]}</small></>}
  </footer>
 </section>}
 </>;
}

