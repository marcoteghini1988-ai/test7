import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './CampagnaCollaudo.css';

const base=(import.meta.env.BASE_URL||'/').replace(/\/?$/,'/');
const scope='campagna-2040-collaudo';
const towns=[
 ['fulmine','Fulmine','I',608,194],['luce','Luce','II',786,325],['acqua','Acqua','III',379,391],
 ['ombra','Ombra','IV',633,518],['metallo','Metallo','V',191,615],['ghiaccio','Ghiaccio','VI',488,670],
 ['vento','Vento','VII',865,685],['fuoco','Fuoco','VIII',785,873],['gravita','Gravità','IX',294,876],
 ['terra','Terra','X',466,996]
];
const townPath=id=>id==='fulmine'
 ?base+'fulmine/index.html?vista=citta&cornice=helios&ed=risorse46'
 :base+'campagna/territorio.html?c='+encodeURIComponent(id)+'&ed=risorse46';
let loading;
function ledger(){
 if(window.CampagnaEconomia?.snapshots)return Promise.resolve(window.CampagnaEconomia);
 if(!loading)loading=new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=base+'campagna/economia.js?ed=risorse46';
  const failure=()=>{tag.remove();reject(new Error('Registro risorse non disponibile'));};
  tag.onload=()=>window.CampagnaEconomia?.snapshots?resolve(window.CampagnaEconomia):failure();
  tag.onerror=failure;
  document.head.append(tag);
 }).catch(error=>{loading=null;throw error;});
 return loading;
}

function CollaudoMap({map,art,opened,onEnter}){
 const [fit,setFit]=useState(null);
 useLayoutEffect(()=>{
  if(!opened||!map.current||!art.current)return;
  const container=map.current,image=art.current;
  function size(){
   if(!image.naturalWidth)return;
   // The map and image share the moving pull sheet; global screen position cancels.
   const img=image.getBoundingClientRect(),box=container.getBoundingClientRect();
   const s=Math.min(img.width/1052,img.height/1494);
   if(s>0)setFit({s,x:img.left-box.left+(img.width-1052*s)/2,y:img.top-box.top+(img.height-1494*s)/2});
  }
  const obs=new ResizeObserver(size);
  obs.observe(container);obs.observe(image);image.addEventListener('load',size);size();
  return ()=>{obs.disconnect();image.removeEventListener('load',size);};
 },[opened,map,art]);
 if(!opened)return null;
 return <div className="collaudo2040-map">
  <span className="collaudo2040-label">Campagna 2040 · Collaudo</span>
  <nav aria-label="Territori della Campagna 2040 · Collaudo" hidden={!fit}>
   {towns.map(([id,label,mark,x,y])=><button type="button" className="collaudo2040-hotspot" key={id}
    style={fit?{left:fit.x+x*fit.s,top:fit.y+y*fit.s}:undefined}
    data-territorio={id} aria-label={mark+' · Città '+label+' · Collaudo'} onClick={e=>onEnter(id,e.currentTarget)}><span>Città {label}</span></button>)}
  </nav>
  {fit?.s*1052<255&&<details className="collaudo2040-list">
   <summary>Elenco territori</summary>
   <ol>{towns.map(([id,label,mark])=><li key={id}><button type="button" onClick={e=>onEnter(id,e.currentTarget)}>{mark} · Città {label}</button></li>)}</ol>
  </details>}
 </div>;
}

export function useCampagnaCollaudo(){
 const opener=useRef(null),zainoButton=useRef(null),cityClose=useRef(null),stage=useRef(null),bag=useRef(null),bagClose=useRef(null);
 const frames=useRef(new Map());
 const [active,setActive]=useState(null),[visited,setVisited]=useState([]),[bagOpen,setBagOpen]=useState(false),[wallets,setWallets]=useState([]),[error,setError]=useState(false);
 const [ready,setReady]=useState(false);
 const [retry,setRetry]=useState(0);
 useEffect(()=>()=>{window.CampagnaEconomia?.clearSession?.();},[]);
 useEffect(()=>{
  let mounted=true;
  ledger().then(()=>{if(mounted){setReady(true);setError(false);}}).catch(()=>{if(mounted)setError(true);});
  return ()=>{mounted=false;};
 },[retry]);
 function enter(id,button){
  opener.current=button;
  setVisited(prev=>prev.includes(id)?prev:[...prev,id]);
  setActive(id);
 }
 useLayoutEffect(()=>{
  const dialog=stage.current;if(!dialog)return;
  if(active&&!dialog.open){dialog.showModal();cityClose.current?.focus({preventScroll:true});}
  else if(!active&&dialog.open)dialog.close();
 },[active]);
 useLayoutEffect(()=>{
  const dialog=bag.current;if(!dialog)return;
  if(bagOpen&&!dialog.open){dialog.showModal();bagClose.current?.focus({preventScroll:true});}
  else if(!bagOpen&&dialog.open)dialog.close();
 },[bagOpen]);
 useEffect(()=>{
  if(!active||!ready)return;
  function receive(event){
   const el=frames.current.get(active);
   if(event.origin!==window.location.origin||!el||event.source!==el.contentWindow)return;
   const expected=active==='fulmine'?'campagna2040:fulmine':'campagna2040:territorio';
   if(event.data?.type===expected&&event.data.exit==='mappa')setActive(null);
  }
  window.addEventListener('message',receive);
  return ()=>window.removeEventListener('message',receive);
 },[active,ready]);
 useEffect(()=>{
  if(!bagOpen||!ready)return;
  const refresh=()=>setWallets(window.CampagnaEconomia.snapshots());
  refresh();const timer=setInterval(refresh,1000);
  return ()=>clearInterval(timer);
 },[bagOpen,ready]);
 const renderMap=props=><CollaudoMap {...props} onEnter={enter}/>;
 const zaino=<button type="button" ref={zainoButton} className="collaudo2040-zaino" aria-haspopup="dialog"
  aria-label="Zaino · Risorse del collaudo" title="Zaino · Risorse del collaudo" onClick={()=>setBagOpen(true)}>
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6V5a4 4 0 0 1 8 0v1M6 20v-9a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M6 13h12M9 16v4m-6-6v4m18-4v4"/></svg>
 </button>;
 const pending=error?<p role="alert">Risorse del collaudo non disponibili. <button type="button" onClick={()=>{setError(false);setRetry(v=>v+1);}}>Riprova</button></p>:<p role="status">Attendere il registro del collaudo…</p>;
 const dialoghi=typeof document==='undefined'?null:createPortal(<>
  <dialog ref={stage} id="collaudo-fulmine" className="collaudo2040-stage" hidden={!active}
   aria-label="Campagna 2040 · Collaudo" onCancel={e=>{e.preventDefault();setActive(null);}}
   onClose={()=>{setActive(null);if(opener.current?.isConnected)opener.current.focus({preventScroll:true});}}>
   <header className="collaudo2040-stagebar">
    <strong>Campagna 2040 · Collaudo</strong>
    <span>Dati di sessione separati dall’account.</span>
    <button ref={cityClose} type="button" aria-label="Torna alla mappa" onClick={()=>setActive(null)}>Mappa</button>
   </header>
   {!ready&&active&&pending}
   {ready&&visited.map(id=><iframe key={id} title={'Città '+towns.find(t=>t[0]===id)[1]+' · Collaudo'}
    ref={node=>{if(node)frames.current.set(id,node);else frames.current.delete(id);}}
    src={townPath(id)} data-territorio={id} hidden={id!==active} allowFullScreen/>)}
  </dialog>
  <dialog ref={bag} className="collaudo2040-bag" aria-labelledby={scope+'-risorse'}
   onClose={()=>{setBagOpen(false);zainoButton.current?.focus({preventScroll:true});}}>
   <header><div><small>Campagna 2040 · Collaudo</small><h2 id={scope+'-risorse'}>Risorse nello zaino</h2></div>
    <button type="button" ref={bagClose} onClick={()=>setBagOpen(false)}>Chiudi</button></header>
   <p>Saldi provvisori delle dieci città per questa sessione del collaudo. Non si salvano nello zaino o nei progressi del gioco.</p>
   {!ready&&pending}
   {ready&&<ol>{wallets.map(w=><li key={w.element}><h3>{w.element} <small>{w.level?'Livello '+w.level:'In rovina'}</small></h3>
    <dl><div><dt>Crediti</dt><dd>{w.credits} / {w.creditCapacity}</dd></div><div><dt>Energia</dt><dd>{w.energy} / {w.capacity}</dd></div></dl>
   </li>)}</ol>}
  </dialog>
 </>,document.body);
 return {renderMap,zaino,dialoghi};
}
