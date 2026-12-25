import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {Kit44CloseContext} from './Kit44Trays.jsx';
import {readShipCollection} from '../shipCollection.js';
import {FLEET_ELEMENTS} from '../fleetNext/elementalAffinities.js';
import {approvedMapArchive} from './villageProgression.js';
import {APPROVED_MAP_REQUIRED_FRAGMENTS,approvedCompletedMapDetails,approvedTerritoryDiary} from './campaignTreasures.js';
import {APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
import {ELEMENTS,readObjects} from './Inventory53Objects.mjs';
import resourcesArt from './kit37/case-risorse.webp';
import './Inventory53Case.css';
export const Inventory53ObjectContext=createContext(null);
const base=(import.meta.env.BASE_URL||'/').replace(/\/?$/,'/');
const fmt=n=>new Intl.NumberFormat('it-IT').format(n);
const byNative=id=>FLEET_ELEMENTS?.[id]||Object.values(FLEET_ELEMENTS).find(e=>e.id===id);
const elementSymbol=e=>byNative(e.native)?.symbol||'◇';
const territoryName=element=>APPROVED_TERRITORY_LAYOUTS.find(r=>r.element===element)?.title||element;
function Mark({item,kind='gem'}){
 const [failed,setFailed]=useState(false);
 const path=kind==='key'?item.key:item.gem;
 // Empty cavities outline the expected element without displaying unearned art.
 return <span className="inv53-art" data-filled={item.got} style={{'--inv-element':item.color}}>
  {item.got&&!failed&&path?<img src={base+path} loading="lazy" decoding="async" draggable="false" alt="" onError={()=>setFailed(true)}/>:<i aria-hidden="true">{elementSymbol(item)}</i>}
 </span>;
}
function BrassHandle({label,kind='lid',onClose,progress,onDrag}){
 const gesture=useRef(null);
 const finish=e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;
  const dy=e.clientY-g.y,dx=e.clientX-g.x,cancel=e.type!=='pointerup';
  if(!cancel&&dy>22&&dy>Math.abs(dx)){onClose();return}
  onDrag(0);
 };
 const key=e=>{if(['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();onClose()}};
 return <div role="button" className={'inv53-handle inv53-handle-'+kind} data-lift-handle={kind}
    tabIndex={0} aria-label={label} onKeyDown={key} onPointerDown={e=>{if(e.button!==0||gesture.current)return;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault()}}
    onPointerMove={e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;onDrag(Math.max(0,Math.min(1,(e.clientY-g.y)/130)));e.preventDefault()}}
    onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
  <span className="kit46-loop" aria-hidden="true"><i/><b/><i/></span>
 </div>;
}
function MapParcel({map,inventory,onChoose}){
 const owned=inventory?.village?.mapFragments?.[map.id]||[];
 const pieces=APPROVED_MAP_REQUIRED_FRAGMENTS[map.id]||[];
 return <button type="button" className="inv53-scroll-slot" aria-label={map.name+' · '+map.collected+'/'+map.required} onClick={onChoose}>
  <span className="inv53-paper" aria-hidden="true">{pieces.map(id=><i key={id} data-found={owned.includes(id)}/>)}</span>
  <span>{map.name}</span><b>{map.collected}/{map.required}</b>
 </button>;
}
function ObjectTray({data,inventory,detail,setDetail,onClose,slide,onSlide,shutting}){
 const maps=approvedMapArchive(inventory,APPROVED_MAP_REQUIRED_FRAGMENTS).filter(m=>m.required);
 const diary=approvedTerritoryDiary(inventory);
 const foundGems=data.gems.filter(x=>x.got).length,foundKeys=data.fragments.filter(x=>x.got&&!x.used).length;
 const active=detail?.type==='gem'?data.gems.find(e=>e.id===detail.id):detail?.type==='key'?data.fragments.find(e=>e.id===detail.id):null;
 const map=detail?.type==='map'?maps.find(m=>m.id===detail.id):null;
 const mapDetails=map?.complete?approvedCompletedMapDetails(inventory,map.id):null;
 const closeDetail=()=>setDetail(null);
 const peg=(e,type)=><button type="button" className="inv53-peg" key={e.id} data-acquired={e.got} data-used={!!e.used} aria-label={(type==='gem'?'Gemma ':'Frammento speciale ')+e.name+' · '+(e.used?'Utilizzato':e.got?'Raccolto':'Non raccolto')} onClick={()=>setDetail({type,id:e.id})}>
  <Mark item={e} kind={type}/><small>{e.name}</small>{type==='key'&&e.used&&<span className="inv53-used" aria-label="Utilizzato">✓</span>}{type==='gem'&&e.clue&&<span className="inv53-clue" aria-label="Indizio raccolto">✦</span>}
 </button>;
 return <section className="inv53-object-tray" role="region" aria-label="Scomparto oggetti" data-shutting={shutting} style={{'--inv-slide':slide}}>
  <span aria-hidden="true" className="inv53-tray-rim"/><span aria-hidden="true" className="inv53-tray-face"/>
  <div className="inv53-tray-content" inert={!!detail}>
   <header className="inv53-tray-title">OGGETTI</header>
   <div className="inv53-rack">
    <h3>Gemme e indizi <b>{foundGems}/10</b></h3>
    <div className="inv53-grid">{data.gems.map(e=>peg(e,'gem'))}</div>
    <div className="inv53-ringline" role="status">{data.ringAssembled?'Anello assemblato':data.ringFound?'Anello trovato':'Anello da trovare'}<span>{data.gems.filter(e=>e.clue).length} indizi</span></div>
   </div>
   <div className="inv53-rack">
    <h3>Frammenti speciali <b>{foundKeys}</b></h3>
    <div className="inv53-grid">{data.fragments.map(e=>peg(e,'key'))}</div>
    <div className="inv53-ringline"><span>Comuni · Fulmine {fmt(data.common.fulmine)}</span><span>Luce {fmt(data.common.luce)}</span></div>
   </div>
   <div className="inv53-rack inv53-puzzles">
    <h3>Puzzle e diario <button type="button" className="inv53-diary" onClick={()=>setDetail({type:'diary'})} aria-label={'Diario delle scoperte · '+diary.length+' indizi'}>Diario · {diary.length}</button></h3>
    <div className="inv53-scrolls">{maps.map(m=><MapParcel map={m} inventory={inventory} key={m.id} onChoose={()=>setDetail({type:'map',id:m.id})}/>)}</div>
   </div>
  </div>
  <BrassHandle kind="objects" label="Abbassa lo scomparto oggetti" onClose={onClose} onDrag={onSlide} progress={slide}/>
  {detail&&<section className="kit37-drawer inv53-detail" aria-label={map?.name||active?.name||'Diario delle scoperte'}>
    <header className="kit37-drawer-head"><b>{map?.name||(active?(detail.type==='gem'?'Gemma ':'Frammento speciale ')+active.name:'Diario delle scoperte')}</b><button className="jade-key" onClick={closeDetail}>Chiudi</button></header>
    <div className="kit37-drawer-scroll">
     {active&&<div className="inv53-object-detail"><Mark item={active} kind={detail.type}/><strong>{active.used?'Frammento utilizzato':active.got?'Raccolto':'Non ancora raccolto'}</strong>
      {detail.type==='gem'&&<><p>{active.source}</p>{active.clue?<><h3>Indizio sull’anello</h3><p>{active.clueText||'Indizio raccolto. Il contenuto definitivo non è ancora stato definito.'}</p></>:null}</>}
     </div>}
     {map&&<><p>{map.collected}/{map.required} frammenti raccolti.</p><div className="inv53-map-cells">
      {(APPROVED_MAP_REQUIRED_FRAGMENTS[map.id]||[]).map((id,i)=><span key={id} data-found={inventory?.village?.mapFragments?.[map.id]?.includes(id)===true}>{i+1}</span>)}
      </div>{mapDetails?<><h3>Mappa ricostruita</h3>{mapDetails.map((x,i)=><p key={i}>{territoryName(x.element)} · {x.label}</p>)}</>:<p>La pergamena si rivela quando hai raccolto tutti i frammenti.</p>}</>}
     {detail.type==='diary'&&<>{diary.length?diary.map(d=><p key={d.id}>{d.clue}</p>):<p>Non hai ancora scoperto indizi nel diario.</p>}{data.gems.filter(e=>e.clue).map(e=><p key={e.id}><b>{e.name}</b> · {e.clueText||'Indizio sull’anello raccolto.'}</p>)}</>}
    </div>
   </section>}
 </section>;
}
export function Inventory53Case({title='Inventario',risorse,locale='it',inventory}){
 const close=useContext(Kit44CloseContext),[open,setOpen]=useState(false),[detail,setDetail]=useState(null),[slide,setSlide]=useState(0),[lid,setLid]=useState(0),[,tick]=useState(0),[shutting,setShutting]=useState(false);
 const timer=useRef(null),objectTimer=useRef(null),root=useRef(null);
 const data=readObjects(globalThis.localStorage,readShipCollection());
 // The storage namespace belongs to collaudo; listen to same-origin campaign frame
 // events as well as native storage updates. Reading never mutates the ledger.
 useEffect(()=>{const update=()=>tick(v=>v+1);window.addEventListener('storage',update);window.addEventListener('eclissi:anello-frammento',update);const id=setInterval(update,1000);return()=>{clearInterval(id);clearTimeout(timer.current);clearTimeout(objectTimer.current);window.removeEventListener('storage',update);window.removeEventListener('eclissi:anello-frammento',update)}},[]);
 const owned=data.gems.filter(e=>e.got).length+data.fragments.filter(e=>e.got&&!e.used).length;
 const onOpen=()=>{if(shutting)return;setDetail(null);setSlide(0);setOpen(true)};
 useEffect(()=>{if(open){const id=requestAnimationFrame(()=>root.current?.querySelector('.inv53-peg')?.focus({preventScroll:true}));return()=>cancelAnimationFrame(id)}},[open]);
 const closeObjects=()=>{
  if(shutting)return;setDetail(null);setShutting(true);setSlide(1);
  objectTimer.current=setTimeout(()=>{setOpen(false);setSlide(0);setShutting(false);root.current?.querySelector('.inv53-object-pocket')?.focus({preventScroll:true});},matchMedia('(prefers-reduced-motion: reduce)').matches?0:250);
 };
 const shut=()=>{if(timer.current)return;clearTimeout(objectTimer.current);setOpen(false);setDetail(null);setLid(1);timer.current=setTimeout(()=>{timer.current=null;close()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:150)};
 return <section ref={root} className="helios-zaino kit37-case inv53-case" data-view="inventario" aria-label={title} lang={locale}
  style={{'--kit37-art':'url("'+resourcesArt+'")','--inv-lid':lid}}>
  <div className="kit37-base" aria-hidden="true"/><div className="kit37-lid" aria-hidden="true"/>
  <div className="inv53-title" aria-hidden="true">INVENTARIO</div>
  <div className="kit37-view inv53-resources-view" inert={open}>
   <Inventory53ObjectContext.Provider value={{onOpen,owned}}>{risorse}</Inventory53ObjectContext.Provider>
  </div>
  <div className="kit37-view inv53-objects-view" data-open={open} aria-hidden={!open} inert={!open}>
   {open&&<ObjectTray data={data} inventory={inventory} detail={detail} setDetail={setDetail} onClose={closeObjects} slide={slide} onSlide={setSlide} shutting={shutting}/>}
  </div>
  <BrassHandle label="Abbassa il coperchio per chiudere l’inventario" onClose={shut} onDrag={n=>setLid(n)} progress={lid}/>
 </section>;
}
export function Inventory53ObjectsPocket({onOpen,owned}){
 return <button type="button" className="inv53-object-pocket" aria-label={'Oggetti raccolti · '+owned+' · Apri scomparto'} onClick={onOpen}>
  <span className="inv53-pocket-coffer" aria-hidden="true"><i/><b/><em/></span><span>Oggetti</span><strong>{owned}</strong>
 </button>;
}
