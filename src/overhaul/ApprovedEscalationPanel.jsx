import React,{useEffect,useState} from 'react';
import {approvedEscalationView} from './escalationProgression.js';
import {APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
import {readShipCollection} from '../shipCollection.js';
import {readSupportCollection} from '../fleetNext/supportCollection.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
import {saveApprovedEscalationStart,saveApprovedEscalationReservation} from '../fleetNext/collection.js';
import {useApprovedVillageInventory} from './VillagePanels.jsx';

// Official three-series interaction. Original building scene and animations
// remain pending; there are no additional explorable places.
export default function ApprovedEscalationPanel({seriesId,onSelectSeries,onBattle}){
 const {inventory}=useApprovedVillageInventory(),collection=readShipCollection(),view=approvedEscalationView(inventory,collection);
 const [motherId,setMotherId]=useState(''),[deckIndex,setDeckIndex]=useState(0),[notice,setNotice]=useState('');
 const series=view.series.find(s=>s.id===seriesId),attempt=series?.attempt;
 useEffect(()=>{setMotherId('');setDeckIndex(0);setNotice('');},[seriesId,attempt?.nextIndex,attempt?.destroyed.length]);
 const elementName=id=>APPROVED_TERRITORY_LAYOUTS.find(t=>t.element===id)?.title||id;
 const changed=()=>window.dispatchEvent(new Event('eclissi-shop-changed'));
 if(!view.unlocked)return <section><p>Il territorio segreto è bloccato.</p></section>;
 if(!series)return <section aria-label="Territorio segreto"><h2>Tre Escalation</h2><p>Tutte e tre le serie sono accessibili. Sette incontri ciascuna.</p>{view.series.map(s=><article key={s.id}><h3>Escalation {s.id}</h3><p>{s.rewardName} · Leggendaria</p><button onClick={()=>onSelectSeries(s.id)}>{s.attempt?.status==='completed'?'Rigioca':s.attempt?.status==='active'?'Riprendi':'Entra'}</button></article>)}</section>;
 const available=attempt?.mothers.filter(m=>!attempt.destroyed.includes(m.instanceId))||[];
 const activeMother=available.some(m=>m.instanceId===motherId)?motherId:available[0]?.instanceId||'';
 const messages={three_slots_required:'Sblocca tre slot Madre e tre slot mazzo nell’Assetto.',three_available_mothers_required:'Prepara tre Madri distinte disponibili.',three_legal_decks_without_reward_cards:'Prepara tre mazzi validi da 40 carte senza le tre Leggendarie Guardiani.',opponent_pending:'Modello avversario da completare.'};
 function start(){try{const r=saveApprovedEscalationStart(readShipCollection(),readSupportCollection(),series.id);if(r.ok){setNotice('Assetto bloccato per il tentativo');changed();}else setNotice(messages[r.reason]||r.reason);}catch(e){setNotice(e.message);}}
 function fight(){try{const r=saveApprovedEscalationReservation(readShipCollection(),series.id,activeMother,deckIndex);if(r.ok){changed();onBattle({seriesId:series.id,matchId:r.pending.id});}else setNotice(messages[r.reason]||r.reason);}catch(e){setNotice(e.message);}}
 return <section aria-label={'Escalation '+series.id}><button onClick={()=>onSelectSeries(null)}>Torna alle tre Escalation</button><h2>Escalation {series.id}</h2><p>{inventory.owned?.[series.rewardCardId]>0?'Leggendaria già ottenuta: ':'Premio: '}{series.rewardName}</p>
  <ol aria-label="Elementi e difficoltà visibili in anticipo">{series.encounters.map(e=><li key={e.id}>{elementName(e.element)} · {e.rarity}{attempt&&e.index<attempt.nextIndex?' · Superato':''}</li>)}</ol>
  {!attempt||attempt.status==='failed'?<><p>{attempt?.status==='failed'?'Tutte e tre le Madri sono distrutte: il tentativo è terminato.':'Tre Madri disponibili, tre mazzi bloccati; nessuna riparazione.'}</p><button onClick={start}>{attempt?'RICOMINCIA':'INIZIA ESCALATION'}</button></>:attempt.status==='completed'?<><p>Escalation completata. La Leggendaria si ottiene una volta sola.</p><button onClick={start}>RIGIOCA ESCALATION</button></>:<>
   <p>Incontri vinti: {attempt.nextIndex}/7 · Madri rimaste: {available.length}/3</p>
   {attempt.mothers.map(m=><p key={m.instanceId}>{getShipDefinition(m.shipId)?.nome||m.shipId} · {attempt.destroyed.includes(m.instanceId)?'Distrutta':'Disponibile'}</p>)}
   {attempt.pending?<button onClick={()=>onBattle({seriesId:series.id,matchId:attempt.pending.id})}>RIPRENDI INCONTRO</button>:<><label>Madre per il prossimo incontro <select value={activeMother} onChange={e=>setMotherId(e.target.value)}>{available.map(m=><option key={m.instanceId} value={m.instanceId}>{getShipDefinition(m.shipId)?.nome||m.shipId}</option>)}</select></label><label>Mazzo <select value={deckIndex} onChange={e=>setDeckIndex(Number(e.target.value))}>{attempt.decks.map((_,i)=><option key={i} value={i}>Mazzo {i+1}</option>)}</select></label><button disabled={!activeMother} onClick={fight}>AFFRONTA INCONTRO {attempt.nextIndex+1}</button></>}
   <p>Puoi tornare al villaggio tra un incontro e l'altro: i progressi e le Madri distrutte vengono conservati.</p>
  </>}
  {notice&&<p role="status">{notice}</p>}
 </section>;
}
