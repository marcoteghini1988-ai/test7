import React,{useEffect,useMemo,useRef,useState} from 'react';
import {FleetCardArt} from '../FleetCollectionWorkshop.jsx';
import {card,cardCopyLimit} from '../fleetNext/rules.js';
import {cardVisualFamily} from '../fleetNext/cardCategory.js';
import {FLEET_ELEMENTS} from '../fleetNext/elementalAffinities.js';
import {cardTextName,cardTextDescription} from '../cardTextPresentation.js';
import {describeEffect} from '../fleetNext/simpleEffects.js';
import {characters} from '../fleetNext/launchCharacters.js';
import {readFleetInventory,writeFleetInventory} from '../fleetNext/collection.js';
import {approvedVillageView} from './villageProgression.js';
import {canSelectNewGeneric,saveApprovedDeckSlot,selectApprovedDeckSlot,NEXT_DECK_LIMIT} from '../fleetNext/nextDeckLoadout.js';
import './Kit56Deck.css';

const CATEGORY={
 weapon:'Robot Attack',strategy:'Strategia',counter:'Counter',energy:'Energia',terrain:'Terreno',
 character:'Personaggi','fused-support':'Fusione',support:'Supporto',control:'Controllo',combo:'Fusione',special:'Speciale',
};
function category(c){
 if(characters[c.id])return 'character';
 const f=cardVisualFamily(c);
 return ['trap','defense'].includes(f)?'counter':CATEGORY[f]?f:'special';
}
function element(c){const e=c.elementId||c.element;return typeof e==='string'&&e?e:'neutral'}
function elementLabel(e){return FLEET_ELEMENTS[e]?.name||({neutral:'Senza elemento',none:'Senza elemento'}[e])||e}
export function kit56OwnedCards(inventory){
 return Object.entries(inventory.owned||{}).filter(([,n])=>Number(n)>0).map(([id,owned])=>{
  const c=card(id);return c?{id,owned:Number(owned),definition:c,category:category(c),element:element(c),name:cardTextName(c)||c.nome||c.name||id}:null;
 }).filter(Boolean).sort((a,b)=>a.category.localeCompare(b.category)||elementLabel(a.element).localeCompare(elementLabel(b.element))||a.name.localeCompare(b.name));
}
function validDeck(raw,inventory){
 const used={};return (raw||[]).filter(id=>{
  if(!canSelectNewGeneric(id)||(used[id]||0)>=Math.min(inventory.owned?.[id]||0,cardCopyLimit(id)))return false;
  used[id]=(used[id]||0)+1;return true;
 }).slice(0,NEXT_DECK_LIMIT);
}
export function Kit56Deck({slot=null}){
 const editing=Number.isInteger(slot);
 const [inventory,setInventory]=useState(readFleetInventory),[categoryFilter,setCategory]=useState('all'),[elementFilter,setElement]=useState('all'),[selected,setSelected]=useState(null),[notice,setNotice]=useState('');
 const detailRef=useRef(null);
 useEffect(()=>{if(selected)detailRef.current?.scrollIntoView({block:'nearest'});},[selected]);
 const view=approvedVillageView(inventory);
 const raw=editing?(view.village.savedDecks[slot]||[]):[];
 const deck=validDeck(raw,inventory);
 const rows=useMemo(()=>kit56OwnedCards(inventory),[inventory]);
 const categories=[...new Set(rows.map(r=>r.category))],elements=[...new Set(rows.filter(r=>categoryFilter==='all'||r.category===categoryFilter).map(r=>r.element))];
 const shown=rows.filter(r=>(categoryFilter==='all'||r.category===categoryFilter)&&(elementFilter==='all'||r.element===elementFilter));
 const picked=rows.find(r=>r.id===selected);
 const count=id=>deck.filter(c=>c===id).length;
 useEffect(()=>{
  const refresh=()=>setInventory(readFleetInventory());window.addEventListener('eclissi-shop-changed',refresh);return()=>window.removeEventListener('eclissi-shop-changed',refresh);
 },[]);
 function persist(result,message){
  if(!result.ok){setNotice(result.reason);return;}
  try{const saved=writeFleetInventory(result.inventory);setInventory(saved);setNotice(message);window.dispatchEvent(new Event('eclissi-shop-changed'));}
  catch(e){setNotice(e?.message||'Salvataggio non riuscito');}
 }
 function edit(id,add){
  const fresh=readFleetInventory(),currentView=approvedVillageView(fresh);
  if(slot>=currentView.deckSlots){setNotice('Slot mazzo bloccato');return}
  const cards=validDeck(currentView.village.savedDecks[slot],fresh);
  if(add)cards.push(id);else {const i=cards.lastIndexOf(id);if(i<0)return;cards.splice(i,1);}
  persist(saveApprovedDeckSlot(fresh,slot,cards),'Mazzo '+(slot+1)+' salvato');
 }
 if(editing&&slot>=view.deckSlots)return <p role="status">Slot mazzo bloccato</p>;
 return <section className="kit56-deck" aria-label={editing?'Modifica mazzo '+(slot+1):'Collezione carte'}>
  {editing&&<div className="kit56-loadout">
   <div><b>{deck.length}/{NEXT_DECK_LIMIT}</b> · Carte del mazzo</div>
   {view.village.activeDeckSlot!==slot?<button className="jade-key" onClick={()=>persist(selectApprovedDeckSlot(readFleetInventory(),slot),'Mazzo '+(slot+1)+' attivo')}>Usa questo mazzo</button>:<span className="kit56-active">Attivo</span>}
   {raw.length!==deck.length&&<p role="status">Alcune carte non sono più utilizzabili. Verranno escluse alla prossima modifica.</p>}
   <div className="kit56-deck-cards" aria-label="Carte nel mazzo">{[...new Set(deck)].map(id=>{
    const row=rows.find(r=>r.id===id);if(!row)return null;
    return <button key={id} type="button" onClick={()=>setSelected(id)} aria-label={row.name+' · '+count(id)+' nel mazzo'}><FleetCardArt id={id} name={row.name}/><span>×{count(id)}</span></button>
   })}</div>
  </div>}
  <div className="kit56-filters">
   <label>Categoria<select value={categoryFilter} onChange={e=>{setCategory(e.target.value);setElement('all');setSelected(null);}}><option value="all">Tutte</option>{categories.map(c=><option key={c} value={c}>{CATEGORY[c]}</option>)}</select></label>
   <label>Elemento<select value={elementFilter} onChange={e=>{setElement(e.target.value);setSelected(null);}}><option value="all">Tutti</option>{elements.map(e=><option key={e} value={e}>{elementLabel(e)}</option>)}</select></label>
  </div>
  {notice&&<p role="status" className="kit56-notice">{notice}</p>}
  {picked&&<div ref={detailRef} className="kit56-card-detail" role="region" aria-label={picked.name}>
    <FleetCardArt id={picked.id} name={picked.name} large/>
    <div><strong>{picked.name}</strong><p>{CATEGORY[picked.category]} · {elementLabel(picked.element)} · {picked.definition.rarita||'Comune'}</p><p>{cardTextDescription(picked.definition,describeEffect(picked.definition))}</p><p>Possedute {picked.owned}{editing?' · Nel mazzo '+count(picked.id):''}</p>
    {editing&&<div className="kit56-actions">
     <button className="jade-key" disabled={!canSelectNewGeneric(picked.id)||deck.length>=NEXT_DECK_LIMIT||count(picked.id)>=Math.min(cardCopyLimit(picked.id),picked.owned)} onClick={()=>edit(picked.id,true)}>Aggiungi</button>
     <button className="jade-key" disabled={!count(picked.id)} onClick={()=>edit(picked.id,false)}>Rimuovi</button>
    </div>}
    <button className="jade-key" onClick={()=>setSelected(null)}>Chiudi carta</button></div>
  </div>}
  {!shown.length&&<p>Nessuna carta posseduta in questa selezione.</p>}
  {categories.filter(c=>categoryFilter==='all'||categoryFilter===c).map(c=>{
    const group=shown.filter(r=>r.category===c);if(!group.length)return null;
    return <div key={c} className="kit56-category"><h3>{CATEGORY[c]}</h3>
      {[...new Set(group.map(r=>r.element))].map(e=><section key={e}><h4>{elementLabel(e)}</h4><div className="kit56-card-grid">{group.filter(r=>r.element===e).map(r=><button type="button" className="kit56-card" key={r.id} aria-label={r.name+' · possedute '+r.owned} aria-pressed={selected===r.id} onClick={()=>setSelected(r.id)}><FleetCardArt id={r.id} name={r.name}/><span>×{r.owned}{editing&&count(r.id)>0?<em> · {count(r.id)}</em>:null}</span></button>)}</div></section>)}
    </div>;
  })}
 </section>
}
