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
const townPath=(id,official)=>(id==='fulmine'
 ?base+'fulmine/index.html?vista=citta&cornice=helios&ed=risorse46'
 :base+'campagna/territorio.html?c='+encodeURIComponent(id)+'&ed=risorse46')+(official?'&battaglie=ufficiali':'');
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

function CollaudoMap({map,art,opened,onEnter,official}){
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
 const heading=official?"Campagna 2040":"Campagna 2040 · Collaudo";
 return <div className="collaudo2040-map">
  <span className="collaudo2040-label">{heading}</span>
  <nav aria-label={"Territori della "+heading} hidden={!fit}>
   {towns.map(([id,label,mark,x,y])=><button type="button" className="collaudo2040-hotspot" key={id}
    style={fit?{left:fit.x+x*fit.s,top:fit.y+y*fit.s}:undefined}
    data-territorio={id} aria-label={mark+' · Città '+label+(official?'':' · Collaudo')} onClick={e=>onEnter(id,e.currentTarget)}><span>Città {label}</span></button>)}
  </nav>
  {fit?.s*1052<255&&<details className="collaudo2040-list">
   <summary>Elenco territori</summary>
   <ol>{towns.map(([id,label,mark])=><li key={id}><button type="button" onClick={e=>onEnter(id,e.currentTarget)}>{mark} · Città {label}</button></li>)}</ol>
  </details>}
 </div>;
}

function RisorseCollaudo({ready,pending}){
 const [wallets,setWallets]=useState([]);
 useEffect(()=>{
  if(!ready)return;
  const refresh=()=>setWallets(window.CampagnaEconomia.snapshots());
  refresh();const timer=setInterval(refresh,1000);
  return ()=>clearInterval(timer);
 },[ready]);
 return <section className="collaudo2040-risorse" aria-labelledby={scope+'-risorse'}>
  <header><small>Campagna 2040 · Collaudo</small><h2 id={scope+'-risorse'}>Risorse delle centrali</h2></header>
  <p>Saldi provvisori delle dieci città. Restano separati dai salvataggi del gioco.</p>
  {!ready&&pending}
  {ready&&<ol>{wallets.map(w=><li key={w.element}><h3>{w.element} <small>{w.level?'Livello '+w.level:'In rovina'}</small></h3>
   <dl><div><dt>Crediti</dt><dd>{w.credits} / {w.creditCapacity}</dd></div><div><dt>Energia</dt><dd>{w.energy} / {w.capacity}</dd></div></dl>
  </li>)}</ol>}
 </section>;
}

export function useCampagnaCollaudo({locale,cityBattles,onCityBattle,suspended=false}={}){
 const opener=useRef(null),cityClose=useRef(null),stage=useRef(null);
 const frames=useRef(new Map());
 // Keep visited towns mounted. A language update carries no game state or commands.
 const initialLocale=useRef(locale);
 function sendLocale(frame){
  frame?.contentWindow?.postMessage({type:'campagna2040:lingua',locale},location.origin);
 }
 useEffect(()=>{frames.current.forEach(sendLocale);},[locale]);
 const [active,setActive]=useState(null),[visited,setVisited]=useState([]),[error,setError]=useState(false);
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
  if(active&&!suspended&&!dialog.open){dialog.showModal();cityClose.current?.focus({preventScroll:true});}
  else if((!active||suspended)&&dialog.open){dialog.close();if(!active&&opener.current?.isConnected)opener.current.focus({preventScroll:true});}
 },[active,suspended]);
 function sendCity(id){
  if(!cityBattles||!id)return;
  frames.current.get(id)?.contentWindow?.postMessage({type:'campagna2040:stato-battaglie',status:cityBattles(id)},location.origin);
 }
 useEffect(()=>{sendCity(active);},[active,cityBattles,suspended]);
 useEffect(()=>{
  if(!active||!ready)return;
  function receive(event){
   const el=frames.current.get(active);
   if(event.origin!==window.location.origin||!el||event.source!==el.contentWindow)return;
   const expected=active==='fulmine'?'campagna2040:fulmine':'campagna2040:territorio';
   if(event.data?.type===expected&&event.data.exit==='mappa'&&!suspended)setActive(null);
   if(cityBattles&&event.data?.type==='campagna2040:richiesta-stato')sendCity(active);
   if(cityBattles&&!suspended&&event.data?.type==='campagna2040:sfida')onCityBattle?.(active,event.data.opponent);
  }
  window.addEventListener('message',receive);
  return ()=>window.removeEventListener('message',receive);
 },[active,ready,cityBattles,onCityBattle,suspended]);
 const renderMap=props=><CollaudoMap {...props} onEnter={enter} official={!!cityBattles}/>;
 const pending=error?<p role="alert">Risorse del collaudo non disponibili. <button type="button" onClick={()=>{setError(false);setRetry(v=>v+1);}}>Riprova</button></p>:<p role="status">Attendere il registro del collaudo…</p>;
 const dialoghi=typeof document==='undefined'?null:createPortal(<>
  <dialog ref={stage} id="collaudo-fulmine" className="collaudo2040-stage" hidden={!active||suspended}
   aria-label={cityBattles?"Campagna 2040":"Campagna 2040 · Collaudo"} onCancel={e=>{e.preventDefault();setActive(null);}}
   >
   <header className="collaudo2040-stagebar">
    <strong>{cityBattles?"Campagna 2040":"Campagna 2040 · Collaudo"}</strong>
    <span>{cityBattles?'Battaglie ufficiali · Risorse locali in collaudo':'Dati di sessione separati dall’account.'}</span>
    <button ref={cityClose} type="button" aria-label="Torna alla mappa" onClick={()=>setActive(null)}>Mappa</button>
   </header>
   {!ready&&active&&pending}
   {ready&&visited.map(id=><iframe key={id} title={'Città '+towns.find(t=>t[0]===id)[1]+(cityBattles?'':' · Collaudo')}
    ref={node=>{if(node)frames.current.set(id,node);else frames.current.delete(id);}}
    src={townPath(id,!!cityBattles)+'&lang='+encodeURIComponent(initialLocale.current)} onLoad={e=>{sendLocale(e.currentTarget);sendCity(id);}} data-territorio={id} hidden={id!==active||suspended} allowFullScreen/>)}
  </dialog>
 </>,document.body);
 return {renderMap,risorse:<RisorseCollaudo ready={ready} pending={pending}/>,dialoghi};
}
