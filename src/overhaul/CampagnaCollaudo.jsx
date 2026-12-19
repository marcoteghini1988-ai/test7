import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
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
 ?base+'fulmine/index.html?vista=citta&cornice=helios&ed=mercati1'
 :base+'campagna/territorio.html?c='+encodeURIComponent(id)+'&ed=mercati1')+(official?'&battaglie=ufficiali':'');
let loading;
function ledger(){
 if(window.CampagnaEconomia?.snapshots)return Promise.resolve(window.CampagnaEconomia);
 if(!loading)loading=new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=base+'campagna/economia.js?ed=mercati1';
  const failure=()=>{tag.remove();reject(new Error('Registro risorse non disponibile'));};
  tag.onload=()=>window.CampagnaEconomia?.snapshots?resolve(window.CampagnaEconomia):failure();
  tag.onerror=failure;
  document.head.append(tag);
 }).catch(error=>{loading=null;throw error;});
 return loading;
}

function CollaudoMap({map,art,label,onEnter,official,home}){
 const [fit,setFit]=useState(null);
 useEffect(()=>{
  if(!map.current||!art.current)return;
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
 },[map,art]);
 return <div className="collaudo2040-map">
  <nav aria-label={label} hidden={!fit}>
   {towns.map(([id,label,mark,x,y])=><button type="button" className="collaudo2040-hotspot" key={id}
    style={fit?{left:fit.x+x*fit.s,top:fit.y+y*fit.s}:undefined}
    data-territorio={id} aria-label={mark+' · Città '+label+(official?'':' · Collaudo')} onClick={e=>onEnter(id,e.currentTarget)}><span>Città {label}</span></button>)}
   {/* The southern inlet is outside all campaign sites, including XI and XII. */}
   <button type="button" className="map-village" aria-label={home}
    style={fit?{left:fit.x+582*fit.s,top:fit.y+1290*fit.s}:undefined}
    onClick={()=>onEnter(null)}>
    <svg viewBox="0 0 36 34" aria-hidden="true">
     <path d="M3 15 18 3l15 12-3 2v13H6V17Z" fill="#442c18" stroke="#ffe5a1" strokeWidth="2"/>
     <path d="M9 15 18 8l9 7v12h-6v-8h-6v8H9Z" fill="#efca87"/>
     <path d="m18 10 3 3-3 3-3-3Z" fill="#186b63"/>
    </svg><span>{home}</span>
   </button>
  </nav>
  {fit?.s*1052<255&&<details className="collaudo2040-list">
   <summary>Elenco territori</summary>
   <ol>{towns.map(([id,label,mark])=><li key={id}><button type="button" onClick={e=>onEnter(id,e.currentTarget)}>{mark} · Città {label}</button></li>)}</ol>
  </details>}
 </div>;
}

function RisorseCollaudo({ready,pending,official}){
 const [wallets,setWallets]=useState([]);
 useEffect(()=>{
  if(!ready)return;
  const refresh=()=>setWallets(window.CampagnaEconomia.snapshots({official}));
  refresh();const timer=setInterval(refresh,1000);
  return ()=>clearInterval(timer);
 },[ready,official]);
 return <section className="collaudo2040-risorse" aria-labelledby={scope+'-risorse'}>
  <header><small>Campagna 2040{official?'':' · Collaudo'}</small><h2 id={scope+'-risorse'}>Risorse delle centrali</h2></header>
  <p>I crediti di ogni centrale si spendono solo nello Shop del suo territorio.</p>
  {!ready&&pending}
  {ready&&<ol>{wallets.map(w=><li key={w.element}><h3>{w.element} <small>{w.level?'Livello '+w.level:'In rovina'}</small></h3>
   <dl><div><dt>Crediti centrale</dt><dd>{w.marketCredits} / {w.marketCapacity}</dd></div><div><dt>Energia</dt><dd>{w.energy} / {w.capacity}</dd></div></dl>
  </li>)}</ol>}
 </section>;
}

export function useCampagnaCollaudo({locale,cityBattles,onCityBattle,suspended=false}={}){
 const [inside,setInside]=useState(false);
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
 const home=({it:'Home',en:'Home',fr:'Accueil',es:'Inicio',de:'Heimat',zh:'家园'})[locale]||'Home';
 function enter(id){
  if(id)setVisited(prev=>prev.includes(id)?prev:[...prev,id]);
  setActive(id);
 }
 // Both same-origin renderers already expose their live scene on #app.
 // Read the current frame only, also when revisiting a mounted town.
 useLayoutEffect(()=>{
  const frame=frames.current.get(active);
  if(!frame||suspended){setInside(false);return;}
  let observer;
  function connect(){
   observer?.disconnect();
   const doc=frame.contentDocument,app=doc?.getElementById('app');
   if(!app){setInside(false);return;}
   const back=doc.getElementById('apri-home');
   if(back){
    (back.querySelector('span')||back).textContent=home;
    back.title=home;back.setAttribute('aria-label',home);
   }
   const update=()=>setInside(app.dataset.scena!=='citta'||app.hasAttribute('data-mercato-aperto')||!!doc.querySelector('dialog[open]'));
   observer=new MutationObserver(update);
   observer.observe(app,{attributes:true,attributeFilter:['data-scena','data-mercato-aperto']});
   doc.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
   update();
  }
  frame.addEventListener('load',connect);connect();
  return ()=>{observer?.disconnect();frame.removeEventListener('load',connect);};
 },[active,ready,suspended,home]);
 // Identical snapshots rebuild the room controls mid-tap in the city renderer.
 const lastSnapshot=useRef(new WeakMap());
 function sendCity(id,force=false){
  if(!cityBattles||!id)return;
  const frame=frames.current.get(id);
  if(!frame?.contentWindow)return;
  const status=cityBattles(id),key=JSON.stringify(status);
  if(!force&&lastSnapshot.current.get(frame)===key)return;
  lastSnapshot.current.set(frame,key);
  frame.contentWindow.postMessage({type:'campagna2040:stato-battaglie',status},location.origin);
 }
 useEffect(()=>{sendCity(active);},[active,cityBattles,suspended]);
 useEffect(()=>{
  if(!active||!ready)return;
  function receive(event){
   const el=frames.current.get(active);
   if(event.origin!==window.location.origin||!el||event.source!==el.contentWindow)return;
   const expected=active==='fulmine'?'campagna2040:fulmine':'campagna2040:territorio';
   if(event.data?.type===expected&&event.data.exit==='mappa'&&!suspended)setActive(null);
   if(cityBattles&&event.data?.type==='campagna2040:richiesta-stato')sendCity(active,true);
   if(cityBattles&&!suspended&&event.data?.type==='campagna2040:sfida')onCityBattle?.(active,event.data.opponent);
  }
  window.addEventListener('message',receive);
  return ()=>window.removeEventListener('message',receive);
 },[active,ready,cityBattles,onCityBattle,suspended]);
 const renderMap=({travel,...props})=><CollaudoMap {...props} home={home} onEnter={id=>travel(()=>enter(id))} official={!!cityBattles}/>;
 const pending=error?<p role="alert">Risorse del collaudo non disponibili. <button type="button" onClick={()=>{setError(false);setRetry(v=>v+1);}}>Riprova</button></p>:<p role="status">Attendere il registro del collaudo…</p>;
 const dialoghi=<section id="collaudo-fulmine" className="collaudo2040-stage" hidden={!active||suspended}
   data-inside={inside} aria-label={active?towns.find(t=>t[0]===active)?.[1]:undefined}>
   {!ready&&active&&pending}
   {ready&&visited.map(id=><iframe key={id} title={'Città '+towns.find(t=>t[0]===id)[1]+(cityBattles?'':' · Collaudo')}
    ref={node=>{if(node)frames.current.set(id,node);else frames.current.delete(id);}}
    src={townPath(id,!!cityBattles)+'&lang='+encodeURIComponent(initialLocale.current)} onLoad={e=>{sendLocale(e.currentTarget);sendCity(id,true);}} data-territorio={id} hidden={id!==active||suspended} allowFullScreen/>)}
  </section>;
 return {active,inside,renderMap,risorse:<RisorseCollaudo ready={ready} pending={pending} official={!!cityBattles}/>,dialoghi};
}
