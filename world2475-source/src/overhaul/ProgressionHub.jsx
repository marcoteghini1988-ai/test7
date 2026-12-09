import DailyObjectivesScene from './DailyObjectivesScene.jsx';
import CardForgeScene from './CardForgeScene.jsx';
import AlbumScene from './AlbumScene.jsx';
import HangarManagementScene from './HangarManagementScene.jsx';
import DeckWorkbenchScene from './DeckWorkbenchScene.jsx';
import {StarterMotherScene,StarterDeckScene} from './StarterSelectionScene.jsx';
import {CollectionBook} from './CollectionBook.jsx';
import {deckSlotCount} from './buildingProgression.js';
import BuildingUpgradePanel from './BuildingUpgradePanel.jsx';
import ShopScene from './ShopScene.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {card,cardCopyLimit,cardDisplayFacePath} from '../fleetNext/rules.js';
import {cardTextName,cardTextDescription} from '../cardTextPresentation.js';
import {describeEffect} from '../fleetNext/simpleEffects.js';
import WeaponSalvoCardMarks from '../WeaponSalvoCardMarks.jsx';
import {useCardTextLocale} from '../CardTextLayer.jsx';
import {STARTER_DECKS,starterDeckForMother,deckCounts,validateOfficialDeck} from './starterDecks.js';
import {OFFICIAL_CARD_CATALOG,OFFICIAL_CARD_BY_ID,collectionSummary,collectionAlbum,PREBUILT_DECKS,LEVEL_CARD_REWARDS,categoryOf} from './progressionCatalog.js';
import {RARITY_PLAYER_LEVELS,VIRTUAL_PACKS,buyVirtualPack,buyVirtualPrebuilt} from './progressionEconomy.js';
import {progressView,chooseStarterDeck,claimDailyReward,claimLevelReward,MOTHER_REPAIR_MINUTES} from './progressionState.js';
import {CARD_EVOLUTION_CATALOG,evolutionAvailability,evolveCardWithCredits} from './progressionEvolution.js';
import ProgressionRewardAnimation,{rewardCue} from './ProgressionRewardAnimation.jsx';
import ProgressionRepairWorkshop from './ProgressionRepairWorkshop.jsx';
import {rewardPresentation} from './progressionRewardPresentation.js';
import './ProgressionHub.css';
const EMPTY_DECK=Object.freeze([]);
const grades=['Comune','Rara','Epica','Leggendaria'];
const pretty=id=>cardTextName(OFFICIAL_CARD_BY_ID[id]||card(id))||id;
export const cardDetails=id=>{
 const c=OFFICIAL_CARD_BY_ID[id]||card(id);if(!c)return '';
 try{return cardTextDescription(c,describeEffect(c,1))||c.effectProposed||c.effetto||'';}catch{return c.effectProposed||c.effetto||'';}
};
function MachineEvolution({model,kind,onEvolveMachine,readOnly}){
 const e=model.evolution;if(!e||e.fixed)return null;
 return <div className="ph-machine-evolution"><small>{e.count||0}/3 copie identiche · {e.next} · LV {e.requiredLevel}</small><button disabled={readOnly||!e.ok} onClick={()=>onEvolveMachine?.(kind,model.instanceId)}>{e.ok?'Evolvi · '+e.price+' crediti':e.reason}</button></div>;
}
export function CardTile({id,count,caption,children,onInspect}) {
 useCardTextLocale();
 const c=OFFICIAL_CARD_BY_ID[id],src=c&&cardDisplayFacePath(id),[failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[src]);
 return <article className="ph-card" data-rarity={c?.rarita}><div className="ph-art">{src&&!failed?<><img src={src} onError={()=>setFailed(true)} loading="lazy" alt={pretty(id)}/><WeaponSalvoCardMarks cardId={id}/></>:<div className="ph-native-card"><small>{categoryOf(c)} · {c?.rarita}</small><b>{pretty(id)}</b><span>{c?.visualSymbol||({Energia:'ϟ',Counter:'⬡','Robot Attack':'◈',Strategia:'⟐',Terreno:'▧',Personaggio:'♛'})[categoryOf(c)]||'◇'}</span><p>{cardDetails(id)}</p><small>Illustrazione in preparazione</small></div>}</div><strong>{pretty(id)}</strong><small>{c?.rarita} · {categoryOf(c)}</small>{count!=null&&<small>{count>0?count+' copie':'Non posseduta'}</small>}{caption&&<small>{caption}</small>}{onInspect&&<button onClick={()=>onInspect(id)}>Dettagli</button>}{children}</article>;
}
const clock=ms=>Math.floor(Math.ceil(ms/1000)/60)+':'+String(Math.ceil(ms/1000)%60).padStart(2,'0');
export default function ProgressionHub({state,inventory,deck:rawDeck=EMPTY_DECK,mothers=[],supports=[],starterMothers=[],onChooseMother,onCommit,onSaveDeck,onArchiveDeck,onActivateDeck,onEquipMother,onEquipSupport,onEvolveMachine,renderMachine,onBack,readOnly=false,initialTab='hangar'}) {
 const deck=Array.isArray(rawDeck)?rawDeck:EMPTY_DECK;
 const [tab,setTab]=useState(initialTab),[now,setNow]=useState(Date.now()),[draft,setDraft]=useState(deck),[inspectId,setInspectId]=useState(null),[reveal,setReveal]=useState(null),[notice,setNotice]=useState(''),[filter,setFilter]=useState(''),[rarity,setRarity]=useState(''),[category,setCategory]=useState(''),[ownership,setOwnership]=useState(''),[page,setPage]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 const deckStamp=deck.join('|');
 useEffect(()=>setDraft(deck),[deckStamp]);
 useCardTextLocale();
 useEffect(()=>setTab(initialTab),[initialTab]);
 useEffect(()=>setPage(0),[filter,rarity,category,ownership,tab]);
 const view=progressView(state,now),owned=inventory?.owned||{},summary=collectionSummary(owned),counts=deckCounts(draft);
 const album=useMemo(()=>collectionAlbum(owned),[owned]);
 const visible=album.filter(x=> (!rarity||x.rarity===rarity)&&(!category||x.category===category)&&(!ownership||(ownership==='owned'?x.owned>0:x.owned===0))&&(!filter||pretty(x.id).toLowerCase().includes(filter.toLowerCase())||x.id.toLowerCase().includes(filter.toLowerCase()))&&(tab!=='deck'||x.owned>0)&&(tab!=='evolution'||x.owned>0&&CARD_EVOLUTION_CATALOG[x.id]));
 const revealLock=useRef(false);
 const commit=(result,meta={})=>{
  if(readOnly){setNotice('Anteprima: nessuna modifica salvata');return;}
  if(revealLock.current)return;
  if(!result.ok){setNotice(result.reason);return;}
  const receipt=rewardPresentation(result,inventory,meta);
  const animate=receipt&&(receipt.cards.length||receipt.awardedCredits||receipt.debit);
  if(animate)revealLock.current=true;
  if(onCommit?.({...result,state:result.state||state})===false){revealLock.current=false;return;}
  setNotice('Operazione completata');
  if(animate){if(receipt.mode==='purchase')rewardCue('reward:purchase');setReveal(receipt);}
 };
 const closeReveal=()=>{revealLock.current=false;setReveal(null);};
 const chosenMother=state.starterMotherChoice==='existing'?(mothers.find(m=>m.equipped)?.shipId||'N00'):state.starterMotherChoice;
 const pickStarter=id=>commit(chooseStarterDeck(state,inventory,id,{motherId:chosenMother}));
 if(!readOnly&&!state.starterMotherChoice)return <StarterMotherScene mothers={starterMothers} onChoose={onChooseMother} renderMachine={renderMachine} notice={notice}/>;
 if(!readOnly&&!state.starterChoice)return <StarterDeckScene decks={Object.keys(STARTER_DECKS).map(id=>starterDeckForMother(id,chosenMother))} onChoose={pickStarter} notice={notice}/>;
 if(tab==='daily')return <><DailyObjectivesScene state={state} inventory={inventory} view={view} now={now} readOnly={readOnly} reveal={reveal} commit={commit} onBack={initialTab!=='daily'?()=>setTab(initialTab):onBack}/>{reveal&&<ProgressionRewardAnimation receipt={reveal} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={closeReveal}/>}</>;
 if(tab==='evolution')return <><CardForgeScene inventory={inventory} deck={deck} level={view.level} readOnly={readOnly} reveal={reveal} commit={commit} onBack={initialTab!=='evolution'?()=>setTab(initialTab):onBack}/>{reveal&&<ProgressionRewardAnimation receipt={reveal} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={closeReveal}/>}</>;
 if(tab==='album')return <AlbumScene state={state} inventory={inventory} onBack={initialTab!=='album'?()=>setTab(initialTab):onBack}/>;
 if(tab==='hangar')return <HangarManagementScene state={state} inventory={inventory} mothers={mothers} supports={supports} view={view} now={now} readOnly={readOnly} renderMachine={renderMachine} onEquipMother={onEquipMother} onEquipSupport={onEquipSupport} onEvolveMachine={onEvolveMachine} onCommit={onCommit} onBack={onBack} onNavigateSection={setTab}/>;
 if(tab==='deck')return <DeckWorkbenchScene state={state} inventory={inventory} draft={draft} setDraft={setDraft} level={view.level} now={now} readOnly={readOnly} onCommit={onCommit} onSaveDeck={onSaveDeck} onArchiveDeck={onArchiveDeck} onActivateDeck={onActivateDeck} onBack={onBack} onReturn={initialTab!=='deck'?()=>setTab(initialTab):undefined}/>;
 if(tab==='shop')return <><ShopScene inventory={inventory} state={state} level={view.level} readOnly={readOnly} reveal={reveal} commit={commit} onBack={onBack}/>{reveal&&<ProgressionRewardAnimation receipt={reveal} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={closeReveal}/>}</>;
 return <section className="ph-hub"><header className="ph-head"><button onClick={onBack}>‹ Villaggio</button><h1>{({shop:'Mercato',hangar:'Hangar',deck:'Componi mazzo',evolution:'Forgia evoluzioni',album:'Album carte',daily:'Contratti giornalieri'})[tab]}</h1><div><b>LV {view.level}</b> · {inventory?.credits||0} crediti virtuali</div></header><div className="ph-status"><span>XP {state.xp}</span><span>Integrità {view.integrity}/{view.capacity}</span><progress max={view.capacity} value={view.integrity}/>{view.repair&&<span>Riparazione {view.repair.motherId}: {clock(view.repairRemainingMs)}</span>}</div><nav className="ph-tabs">{[['hangar','Macchine'],['deck','Mazzo'],['evolution','Evoluzioni'],['album','Album'],['shop','Shop'],['daily','Sfide']].map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>{setTab(id);setNotice('');setFilter('');setRarity('');setCategory('');setOwnership('');}}>{label}</button>)}</nav><p role="status" className="ph-notice">{notice}</p>{readOnly&&<p className="ph-preview-note">Anteprima: puoi ispezionare le sezioni; acquisti, premi, equipaggiamento e salvataggi sono disattivati.</p>}
 {tab==='shop'&&<><h2>Pacchetti</h2><p>Estrazioni casuali; i doppioni sono ammessi. Solo crediti guadagnati nel gioco.</p><div className="ph-products">{VIRTUAL_PACKS.map(p=><article key={p.id} data-rarity={p.rarity}><h3>{p.name}</h3><div className="ph-pack">{p.size}<small>CARTE</small></div><p>{Object.entries(deckCounts(p.slots)).map(([r,n])=>n+' '+r).join(' · ')}</p><small>Sblocco LV {RARITY_PLAYER_LEVELS[p.rarity]}</small><button disabled={readOnly||!!reveal||view.level<RARITY_PLAYER_LEVELS[p.rarity]||inventory.credits<p.price} onClick={()=>commit(buyVirtualPack(inventory,p.id,view.level),{mode:'purchase',title:p.name,rarity:p.rarity,sourceId:p.id})}>{p.price} crediti</button></article>)}</div><h2>Mazzi predefiniti</h2><div className="ph-products">{grades.map(r=>{const d=PREBUILT_DECKS[r];return <article key={r} data-rarity={r}><h3>Mazzo {r}</h3><p>40 carte · {d.exclusiveIds.length} esclusive</p><small>Sblocco LV {RARITY_PLAYER_LEVELS[r]}</small><button disabled={readOnly||!!reveal||view.level<RARITY_PLAYER_LEVELS[r]||inventory.credits<d.price} onClick={()=>commit(buyVirtualPrebuilt(inventory,r,view.level),{mode:'purchase',title:'Mazzo '+r,rarity:r,sourceId:d.id})}>{d.price} crediti</button></article>;})}</div></>}
 {inspectId&&<div className="ph-modal" role="dialog" aria-label="Dettagli carta"><div className="ph-card-inspector"><CardTile id={inspectId} count={owned[inspectId]||0} caption={OFFICIAL_CARD_BY_ID[inspectId]&&collectionAlbum(owned).find(c=>c.id===inspectId)?.acquisition.label}/><p>{cardDetails(inspectId)}</p><button onClick={()=>setInspectId(null)}>Chiudi dettagli</button></div></div>}
 {reveal&&<ProgressionRewardAnimation receipt={reveal} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={closeReveal}/>}
 </section>;
}
