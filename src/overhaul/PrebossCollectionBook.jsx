import {FullBleedFace} from '../FullBleedCard.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {useCardTextLocale} from '../CardTextLayer.jsx';
import {PREBOSS_CARDS,PREBOSS_BY_ID} from './prebossCatalog.js';
import {readFleetInventory} from '../fleetNext/collection.js';
import {CollectionBook} from './CollectionBook.jsx';
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const front=(c,locale)=>c.fronts[locale].replace(/^\/assets/,root);
export default function PrebossCollectionBook(){
 const locale=useCardTextLocale(),t=(it,en)=>locale==='it'?it:en;
 const [open,setOpen]=useState(false),[inspect,setInspect]=useState(null),[owned,setOwned]=useState(()=>readFleetInventory().owned);
 const dialog=useRef(null);
 useEffect(()=>{if(inspect&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[inspect]);
 const selected=PREBOSS_BY_ID.get(inspect),entries=PREBOSS_CARDS.map(c=>({id:c.id,name:c.name[locale],front:front(c,locale),owned:owned[c.id]||0}));
 const count=entries.filter(e=>e.owned>0).length;
 return <section aria-label={t('Collezione macchine pre-boss','Pre-boss machine collection')}>
  <button type="button" className="cyber-btn" aria-expanded={open} onClick={()=>{setOwned(readFleetInventory().owned);setOpen(!open);}}>{t('Album macchine pre-boss','Pre-boss machine album')} · {count}/30</button>
  {open&&<><p>{t('30 macchine, rarità fisse. Non ottenibili nei pacchetti normali.','30 machines, fixed rarities. Not obtainable in ordinary packs.')}</p><CollectionBook entries={entries} onInspect={setInspect} renderCard={e=><FullBleedFace cardId={e.id} language={locale} fallback={<img src={e.front} alt={e.name}/>}/>}/></>}
  {selected&&<dialog ref={dialog} className="mother-card-dialog es-math-scope" onClose={()=>setInspect(null)} aria-label={selected.name[locale]}>
   <button type="button" className="mother-card-close" onClick={()=>dialog.current?.close()}>{t('Chiudi','Close')}</button>
   <FullBleedFace cardId={selected.id} language={locale} fallback={<img src={front(selected,locale)} alt={selected.name[locale]} style={{maxWidth:'100%',maxHeight:'75vh',objectFit:'contain'}}/>}/>
   <p>{selected.name[locale]} · {t('Copie possedute','Owned copies')}: {owned[selected.id]||0}</p>
  </dialog>}
 </section>;
}
