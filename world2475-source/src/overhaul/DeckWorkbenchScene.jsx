import React,{useMemo,useState} from 'react';
import {card,cardCopyLimit,cardDisplayFacePath} from '../fleetNext/rules.js';
import {cardTextName} from '../cardTextPresentation.js';
import {collectionAlbum,categoryOf} from './progressionCatalog.js';
import {deckCounts,validateOfficialDeck} from './starterDecks.js';
import {deckSlotCount} from './buildingProgression.js';
import BuildingUpgradePanel from './BuildingUpgradePanel.jsx';
import {SceneCard} from './StarterSelectionScene.jsx';
import {useWorldLocale} from './worldUiLocale.js';
import './StarterSelectionScene.css';
const back='/assets/authored-reward-art/deck-back-preview.webp';
const grades=['Comune','Rara','Epica','Leggendaria'];
const enCategory={Energia:'Energy',Strategia:'Strategy',Terreno:'Terrain',Personaggio:'Character',Counter:'Counter','Robot Attack':'Robot Attack'};
const enRarity={Comune:'Common',Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'};
export default function DeckWorkbenchScene({state,inventory,draft,setDraft,level,now,readOnly,onCommit,onArchiveDeck,onActivateDeck,onSaveDeck,onBack,onReturn}){
 const {t}=useWorldLocale(),[mode,setMode]=useState('bench'),[inspect,setInspect]=useState(null),[query,setQuery]=useState(''),[rarity,setRarity]=useState(''),[category,setCategory]=useState(''),[notice,setNotice]=useState('');
 const owned=inventory?.owned||{},counts=deckCounts(draft),valid=validateOfficialDeck(draft,{owned}),unlocked=deckSlotCount(state,now);
 const catalog=useMemo(()=>collectionAlbum(owned).filter(x=>x.owned>0),[owned]);
 const shown=catalog.filter(x=>(!rarity||x.rarity===rarity)&&(!category||x.category===category)&&(!query||String(cardTextName(card(x.id))||x.id).toLowerCase().includes(query.toLowerCase())||x.id.toLowerCase().includes(query.toLowerCase())));
 const remove=i=>{if(!readOnly){setDraft(d=>d.filter((_,at)=>at!==i));setNotice('')}};
 const add=id=>{if(readOnly)return;setDraft(d=>d.length<40&&(deckCounts(d)[id]||0)<Math.min(owned[id]||0,cardCopyLimit(id))?[...d,id]:d);setNotice('')};
 const save=()=>{if(readOnly||valid)return;const ok=onSaveDeck?.([...draft]);setNotice(ok===false?t('Salvataggio non riuscito','Could not save'):t('Mazzo salvato','Deck saved'))};
 const onArchive=i=>{if(readOnly||valid)return;setNotice(onArchiveDeck?.(i,[...draft])===false?t('Archiviazione non riuscita','Could not archive'):t('Mazzo archiviato','Deck archived'))};
 const onActivate=i=>{
  if(readOnly)return;
  if(!onActivateDeck||onActivateDeck(i)===false){
   setNotice(t('Attivazione non riuscita','Could not activate'));
   return;
  }
  setNotice(t('Mazzo attivato','Deck activated'));
  setMode('bench');
 };
 return <section className="ds-scene ds-deck-workbench" aria-label={t('Banco tattico','Tactical bench')} data-deck-workbench={mode}>
  <header className="ds-scene-head ds-workbench-head"><button className="ds-round" onClick={onReturn||onBack} aria-label={t('Indietro','Back')}>‹</button><div><small>{t('HANGAR · BANCO TATTICO','HANGAR · TACTICAL BENCH')}</small><h1>{t('Mazzi','Decks')}</h1></div><strong className="ds-credits">◈ {inventory?.credits||0}</strong></header>
  <nav className="ds-station-nav" aria-label={t('Banco e archivio','Bench and archive')}><button aria-pressed={mode==='bench'} onClick={()=>setMode('bench')}>{t('Componi','Build')}</button><button aria-pressed={mode==='archive'} onClick={()=>setMode('archive')}>{t('Archivio','Archive')} {unlocked}/4</button></nav>
  {mode==='bench'?<>
   <div className="ds-workbench-meter"><div className="ds-stack-mini"><img src={back} alt=""/></div><div><small>{t('MAZZO SUL BANCO','DECK ON BENCH')}</small><strong data-deck-count>{draft.length}<i>/40</i></strong><progress max="40" value={draft.length}/></div><button className="ds-small-confirm" disabled={readOnly||!!valid} onClick={save}>{t('Salva','Save')}</button></div>
   <div className="ds-rail-title"><span>{t('Carte del mazzo','Deck cards')}</span><span>{t('Tocca per vedere · − rimuove','Tap to inspect · − removes')}</span></div>
   <div className="ds-card-rail ds-draft-rail" data-deck-rail="draft">{draft.length?draft.map((id,i)=><SceneCard key={id+':'+i} id={id} index={i+1} onClick={()=>setInspect(id)} action={{symbol:'−',label:t('Rimuovi ','Remove ')+(cardTextName(card(id))||id),onClick:()=>remove(i)}} actionDisabled={readOnly}/>):<div className="ds-empty-tray">{t('Banco vuoto. Scegli carte dalla collezione.','Empty bench. Choose cards from your collection.')}</div>}</div>
   <div className="ds-rail-title"><span>{t('Collezione personale','Your collection')}</span><span>{shown.length} {t('carte','cards')}</span></div>
   <div className="ds-deck-filters"><input value={query} placeholder={t('Cerca carta','Find a card')} aria-label={t('Cerca carta','Find a card')} onChange={e=>setQuery(e.target.value)}/><select aria-label={t('Rarità','Rarity')} value={rarity} onChange={e=>setRarity(e.target.value)}><option value="">{t('Rarità','Rarity')}</option>{grades.map(r=><option key={r} value={r}>{t(r,enRarity[r])}</option>)}</select><select value={category} aria-label={t('Categoria','Category')} onChange={e=>setCategory(e.target.value)}><option value="">{t('Categoria','Category')}</option>{Object.keys(enCategory).map(c=><option key={c} value={c}>{t(c,enCategory[c])}</option>)}</select></div>
   <div className="ds-card-rail ds-collection-rail" data-deck-rail="collection">{shown.length?shown.map(x=><SceneCard key={x.id} id={x.id} quantity={x.owned} onClick={()=>setInspect(x.id)} action={{symbol:'+',label:t('Aggiungi ','Add ')+(cardTextName(card(x.id))||x.id),onClick:()=>add(x.id)}} actionDisabled={readOnly||draft.length>=40||(counts[x.id]||0)>=Math.min(x.owned,cardCopyLimit(x.id))}/>):<div className="ds-empty-tray">{t('Nessuna carta trovata','No cards found')}</div>}</div>
   <div className="ds-deck-counts">{Object.entries(draft.reduce((out,id)=>{const k=categoryOf(card(id));out[k]=(out[k]||0)+1;return out},{})).map(([c,n])=><span key={c}>{t(c,enCategory[c]||c)} <b>{n}</b></span>)}</div>
   <small className="ds-validation">{valid?t('Mazzo non ancora completo o valido','Deck not complete or valid'):t('Pronto per la battaglia','Ready for battle')}</small><button className="ds-confirm" disabled={readOnly||!!valid} onClick={save}>{t('Salva mazzo','Save deck')}</button>
  </>:<>
   <div className="ds-archive-rack" aria-label={t('Quattro vani dei mazzi','Four deck bays')}>{Array.from({length:4},(_,i)=>{const active=i<unlocked,preset=state.deckPresets?.[i];return <div className={'ds-archive-bay '+(!active?'ds-locked':'')} data-archive-slot={i} data-locked={!active} key={i}><div className="ds-archive-object">{preset||active?<img src={back} alt=""/>:<span className="ds-lock-symbol">🔒</span>}</div><strong>{t('Mazzo','Deck')} {i+1}</strong><small>{!active?t('Bloccato','Locked'):preset?t('40 carte','40 cards'):t('Vuoto','Empty')}</small>{active&&<><button disabled={readOnly||!!valid} onClick={()=>onArchive(i)}>{t('Archivia','Archive')}</button><button disabled={readOnly||!preset} onClick={()=>onActivate(i)}>{t('Usa','Use')}</button></>}</div>})}</div>
   <div className="ds-upgrade-dock"><BuildingUpgradePanel id="decks" state={state} inventory={inventory} level={level} now={now} readOnly={readOnly} onCommit={onCommit}/></div>
  </>}
  {readOnly&&<small className="ds-validation">{t('Anteprima: nessun salvataggio','Preview: no saves')}</small>}
  <p className="ds-notice" role="status">{notice}</p>
  {inspect&&<div className="ds-inspector" role="dialog" aria-label={t('Dettagli carta','Card details')}><button className="ds-round" onClick={()=>setInspect(null)} aria-label={t('Chiudi','Close')}>×</button><img src={cardDisplayFacePath(inspect)} alt={cardTextName(card(inspect))}/></div>}
 </section>
}
