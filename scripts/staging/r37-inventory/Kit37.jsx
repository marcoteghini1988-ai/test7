import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {motherMachineBattleArt,motherMachineCardAsset} from '../motherMachineArt.js';
import {ASSET_ROOT} from '../ShipPresentation.jsx';
import {fullBleedArt} from '../legendaryFronts.js';
import {GENERAL_CARDS,BOSS_CARDS,cardDisplayFacePath} from '../fleetNext/rules.js';
import {selectApprovedDeckSlot} from '../fleetNext/nextDeckLoadout.js';
import {readFleetInventory,writeFleetInventory} from '../fleetNext/collection.js';
import {FLEET_ELEMENTS} from '../fleetNext/elementalAffinities.js';
import closedArt from './kit37/case-closed.webp';
import assettoArt from './kit37/case-assetto.webp';
import resourcesArt from './kit37/case-risorse.webp';
import './Kit37.css';

export const KIT37_CLOSE_MS=660;
export function Kit37Case({title,view,onView,loadout,resources,assetto,risorse}){
 return <section className="helios-zaino kit37-case" aria-label={title} data-view={view}
  style={{'--kit37-art':'url("'+(view==='assetto'?assettoArt:resourcesArt)+'")'}}>
  <div className="kit37-base" aria-hidden="true"/><div className="kit37-lid" aria-hidden="true"/>
  <nav className="kit37-tabs" aria-label={title}>
   <button type="button" aria-pressed={view==='assetto'} onClick={()=>onView('assetto')}>{loadout}</button>
   <button type="button" aria-pressed={view==='risorse'} onClick={()=>onView('risorse')}>{resources}</button>
  </nav>
  <div className="kit37-view" hidden={view!=='assetto'}>{assetto}</div>
  {view==='risorse'&&<div className="kit37-view">{risorse}</div>}
 </section>;
}
export function Kit37Overlay({title,closeLabel,closing,onClose,locale,children}){
 const assembly=useRef(null),close=useRef(null),root=useRef(null);
 const [ready,setReady]=useState(false),[active,setActive]=useState(false);
 const measure=()=>{
  const shell=assembly.current,icon=document.getElementById('filo-dotazione')||document.querySelector('.collaudo2040-zaino');
  if(!shell||!icon)return;
  const to=shell.getBoundingClientRect(),from=icon.getBoundingClientRect();
  shell.style.setProperty('--kit37-dx',(from.left+from.width/2-to.left-to.width/2)+'px');
  shell.style.setProperty('--kit37-dy',(from.top+from.height/2-to.top-to.height/2)+'px');
  shell.style.setProperty('--kit37-scale',String(Math.max(.035,Math.min(.4,from.width/Math.max(1,to.width)))));
 };
 useLayoutEffect(()=>{measure();setReady(true);window.addEventListener('resize',measure);return()=>window.removeEventListener('resize',measure)},[]);
 useLayoutEffect(()=>{if(closing)measure()},[closing]);
 useEffect(()=>{
  if(!ready||closing){setActive(false);return}
  const instant=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const id=setTimeout(()=>{setActive(true);close.current?.focus({preventScroll:true})},instant?0:680);
  return()=>clearTimeout(id);
 },[ready,closing]);
 function trap(e){
  if(e.key!=='Tab'||!active)return;
  const elements=Array.from(root.current?.querySelectorAll('button:not(:disabled),select:not(:disabled),summary,[tabindex="0"]')||[])
    .filter(x=>x.getClientRects().length&&!x.closest('[hidden],[inert]'));
  if(!elements.length)return;
  if(e.shiftKey&&document.activeElement===elements[0]){e.preventDefault();elements.at(-1).focus()}
  else if(!e.shiftKey&&document.activeElement===elements.at(-1)){e.preventDefault();elements[0].focus()}
 }
 return <div ref={root} className="thread-interior thread-kit kit37-overlay" role="dialog" aria-modal="true" aria-label={title} lang={locale}
  onKeyDown={trap} data-phase={!ready?'prepare':closing?'closing':'opening'} data-active={active}>
  <div className="kit37-dimmer" aria-hidden="true"/>
  <div className="kit37-assembly" ref={assembly}>
   <div className="kit37-open" inert={!active||closing}>{children}
    <button ref={close} className="jade-key kit37-close" type="button" aria-label={closeLabel} onClick={onClose}>×</button>
   </div>
   <img className="kit37-closed" src={closedArt} draggable="false" alt="" aria-hidden="true"/>
  </div>
 </div>;
}
function Kit37Drawer({title,close,onBack,children}){
 const focus=useRef(null);
 useEffect(()=>{const prior=document.activeElement;focus.current?.focus({preventScroll:true});return()=>{if(prior?.isConnected)prior.focus?.({preventScroll:true})}},[]);
 return <section className="kit37-drawer" role="region" aria-label={title}>
  <header className="kit37-drawer-head"><b>{title}</b><button ref={focus} type="button" className="jade-key" onClick={onBack}>{close||'Chiudi'}</button></header>
  <div className="kit37-drawer-scroll">{children}</div>
 </section>;
}
function MachineVisual({card,label}){
 const art=card&&motherMachineBattleArt(card.shipId,card.rarita,'enemy',ASSET_ROOT),fallback=card&&motherMachineCardAsset(card.shipId,card.rarita,ASSET_ROOT);
 return art||fallback?<img src={art||fallback} alt="" draggable="false" onError={e=>{if(fallback&&e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback;else e.currentTarget.hidden=true}}/>:<span className="kit37-no-machine">{label}</span>;
}
function CardVisual({id}){
 const art=id&&(fullBleedArt(id)||cardDisplayFacePath(id));
 return art?<img src={art} alt="" draggable="false" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true}}/>:<span className="kit37-card-empty" aria-hidden="true"/>;
}
const format=v=>Number.isFinite(v)?new Intl.NumberFormat('it-IT').format(v):'—';
export function Kit37Assetto({view,inventory,ships,ids,active,name,status,t,mothers,setSelected,renderDeck,renderUpgrade,onChanged,repairCap,closeLabel}){
 const [drawer,setDrawer]=useState(null),[notice,setNotice]=useState('');
 const deck=Array.isArray(view.activeDeck)?view.activeDeck:[],repair=view.village.repairs,chosen=view.village.activeDeckSlot;
 const reserve=i=>ships.cards.find(c=>c.instanceId===ids[i]);
 const openMothers=c=>{setSelected(c?.instanceId??null);setDrawer('mothers')};
 function openDeck(tab='generic'){setNotice('');setDrawer(tab)}
 function chooseDeck(slot){
  setNotice('');
  if(slot>=view.deckSlots){setDrawer('deckSlots');return}
  try{
   if(slot!==chosen){
    const result=selectApprovedDeckSlot(readFleetInventory(),slot);
    if(!result.ok){setNotice(result.reason);return}
    writeFleetInventory(result.inventory);onChanged();
   }
   setDrawer('generic');
  }catch{setNotice('Salvataggio del mazzo non riuscito.')}
 }
 const cardIds=group=>Object.values(group).filter(c=>(inventory.owned[c.id]||0)>0).map(c=>c.id);
 const people=cardIds(GENERAL_CARDS),boss=cardIds(BOSS_CARDS);
 const side=(pos,caption,value,action)=><button type="button" className={'kit37-bay '+pos} onClick={action}><span>{caption}</span><b>{value}</b></button>;
 const reserveButton=(i,pos)=>{
  const c=reserve(i),locked=i>=view.motherSlots,label=t.reserve+' '+i;
  return <button type="button" className={'kit37-machine '+pos} aria-label={label+' · '+(c?name(c):locked?'Slot da sbloccare':'Libero')} onClick={()=>locked?setDrawer('motherSlots'):openMothers(c)}>
   {c&&<MachineVisual card={c}/>}<span>{label}</span>{!c&&<b>{locked?'🔒':'Libero'}</b>}{c&&status(c).damaged&&<em>{t.destroyed}</em>}
  </button>
 };
 return <section className="kit37-assetto" aria-label={t.loadout}>
  <button type="button" className="kit37-machine kit37-main-machine" aria-label={t.active+' · '+(active?name(active):'—')} onClick={()=>openMothers(active)}>
   {active&&<MachineVisual card={active}/>}<span>{t.active}</span><b>{active?name(active):'—'}</b>
  </button>
  {reserveButton(1,'kit37-left-top')}{reserveButton(2,'kit37-right-top')}
  {side('kit37-left-mid','Madri',ships.cards.length,()=>openMothers(null))}
  {side('kit37-right-mid','Slot Madri',view.motherSlots+'/3',()=>setDrawer('motherSlots'))}
  {side('kit37-left-low','Riparazioni',repair.units+'/'+repairCap,()=>openMothers(active))}
  {side('kit37-right-low','Slot mazzi',view.deckSlots+'/3',()=>setDrawer('deckSlots'))}
  {[0,1,2].map(slot=><button type="button" key={slot} className={'kit37-deck-slot kit37-deck-slot-'+slot}
   aria-label={'Mazzo '+(slot+1)+(slot>=view.deckSlots?' · Slot da sbloccare':slot===chosen?' · Attivo':'')}
   aria-pressed={slot===chosen} onClick={()=>chooseDeck(slot)}>
   <img className="kit37-card-stack" src={ASSET_ROOT+'/deck-backs/neutral_starter.png'} alt="" draggable="false" aria-hidden="true"/><b>Mazzo {slot+1}</b><small>{slot>=view.deckSlots?'🔒':slot===chosen?'Attivo':'Disponibile'}</small>
  </button>)}
  <button type="button" className="kit37-card-pocket kit37-cards-generic" onClick={()=>openDeck('generic')} aria-label={'Mazzo · Carte ('+deck.length+'/40)'}>
   <span className="kit37-preview-row">{Array.from({length:3},(_,i)=><CardVisual id={deck[i]} key={i}/>)}</span><b>Carte · {deck.length}/40</b>
  </button>
  <button type="button" className="kit37-card-pocket kit37-cards-people" onClick={()=>openDeck('characters')}><CardVisual id={people[0]}/><b>Personaggi</b></button>
  <button type="button" className="kit37-card-pocket kit37-cards-boss" onClick={()=>openDeck('boss')}><CardVisual id={boss[0]}/><b>Boss</b></button>
  {notice&&<p className="kit37-notice" role="alert">{notice}</p>}
  {drawer&&<Kit37Drawer title={drawer==='mothers'?'Macchine madri':drawer==='motherSlots'?'Slot Madri':drawer==='deckSlots'?'Slot mazzi':drawer==='characters'?'Personaggi':drawer==='boss'?'Personaggi Boss':'Mazzo · Carte'} close={closeLabel} onBack={()=>setDrawer(null)}>
   {drawer==='mothers'?mothers:drawer==='motherSlots'||drawer==='deckSlots'?renderUpgrade(drawer):renderDeck(drawer)}
  </Kit37Drawer>}
 </section>;
}
function ResourceMark({kind}){
 const unique=React.useId().replace(/:/g,'');
 const metal='kit37-metal-'+unique,glass='kit37-glass-'+unique;
 if(kind==='repair')return <svg viewBox="-15 -13 24 26" aria-hidden="true">
  <defs>
   <linearGradient id={metal} x1="0" x2=".95" y1="0" y2=".7"><stop stopColor="#835735"/><stop offset=".23" stopColor="#f8dda0"/><stop offset=".49" stopColor="#b48149"/><stop offset=".7" stopColor="#fff0b0"/><stop offset="1" stopColor="#795031"/></linearGradient>
   <linearGradient id={glass} x2=".2" y2="1"><stop stopColor="#b5ecda"/><stop offset=".42" stopColor="#529f94"/><stop offset=".68" stopColor="#24686a"/><stop offset="1" stopColor="#123335"/></linearGradient>
  </defs>
  <path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-5-3v-3z" fill={'url(#'+metal+')'} stroke="#cead74" strokeWidth=".55"/>
  <path d="M-12-5v7m17-7v7M-9 10h11" stroke="#553c29" strokeWidth=".85"/>
  <path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill={'url(#'+glass+')'} stroke="#c9dbac" strokeWidth=".66"/>
  <path d="M-4-7v13m-4-8 4-2 4 2m-7 4 3 2 3-2" stroke="#daf6d5" strokeWidth=".45" opacity=".72" fill="none"/>
 </svg>;
 return <svg viewBox="0 0 26 26" aria-hidden="true">
 {kind==='credits'?<><path d="m3 12 4-6 12-2 5 4-3 8-13 3-5-3z" fill="#926635"/><path d="m3 11 4-6 12-2 5 4-4 7-12 3z" fill="#e8bf71"/><path d="m7 10 2-3 9-2 3 2-2 4-10 3z" fill="#70522e"/><path d="m17 7-5 1-2 3 5-1" fill="none" stroke="#ffe3a1" strokeWidth="1.7"/><path d="m7 18 13-3 3-5" fill="none" stroke="#f8d796"/></>:<><path d="M13 2c3 4 5 6 9 8l-3 7-7 5-8-6 2-8z" fill="#675172"/><path d="m13 2 3 7 6 1-6 4-4 8-2-8-6 2 4-7z" fill="#c9a7d9"/><path d="m13 6 2 5 4 0-4 3-3 5-1-6-3-1 4-2z" fill="#f6dbf4"/><path d="M3 21c6 1 16-4 20-10" fill="none" stroke="#a9a3c5" strokeWidth="1.3"/></>}
 </svg>;
}
export function Kit37Resources({general,wallets,ready,pending}){
 const [detail,setDetail]=useState(null);
 const byElement=e=>Object.values(FLEET_ELEMENTS).find(x=>x.name===e);
 const selected=general.find(([id])=>id===detail),central=wallets.find(w=>w.element===detail);
 const amount=(a,b)=>format(a)+' / '+format(b);
 return <section className="kit37-resources" aria-label="Risorse">
  <div className="kit37-general">
   {general.map(([id,label,value])=><button type="button" key={id} onClick={()=>setDetail(id)} aria-label={label+' · '+value}>
    <ResourceMark kind={id}/><span>{label}</span><b>{value}</b>
   </button>)}
  </div>
  <div className="kit37-centrals" aria-label="Risorse elementali">
   {!ready&&<div className="kit37-pending">{pending}</div>}
   {ready&&wallets.map(w=><button key={w.element} type="button" data-element={w.element} onClick={()=>setDetail(w.element)}
    aria-label={w.element+' · Crediti centrale '+amount(w.marketCredits,w.marketCapacity)+' · Energia '+amount(w.energy,w.capacity)}>
    <span><i aria-hidden="true">{byElement(w.element)?.symbol}</i>{w.element}</span>
    <small>C {amount(w.marketCredits,w.marketCapacity)} · E {amount(w.energy,w.capacity)}</small>
   </button>)}
  </div>
  {detail&&(selected||central)&&<Kit37Drawer title={selected?.[1]||central.element} close="Chiudi" onBack={()=>setDetail(null)}>
   {selected?<div className="kit37-resource-detail"><ResourceMark kind={selected[0]}/><b>{selected[2]}</b></div>:<div className="kit37-resource-detail">
    <strong>{byElement(central.element)?.symbol} {central.level?'Livello '+central.level:'In rovina'}</strong>
    <dl><div><dt>Crediti centrale</dt><dd>{amount(central.marketCredits,central.marketCapacity)}</dd></div><div><dt>Energia</dt><dd>{amount(central.energy,central.capacity)}</dd></div></dl><p>Le risorse elementali si usano nel proprio territorio.</p>
   </div>}
  </Kit37Drawer>}
 </section>;
}
