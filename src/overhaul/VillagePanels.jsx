import React,{useEffect,useState} from 'react';
import {APPROVED_DUPLICATE_EXCHANGE_RECIPES} from './progressionCatalog.js';
import {approvedBuildingUpgradeMinutes,APPROVED_VILLAGE_TRACKS,approvedVillageView,approvedVillageUpgradeOffer,approvedDailyMissionView,APPROVED_ELITE_MATCH_LIMIT,APPROVED_ELITE_WIN_TROPHIES,APPROVED_ARENA_WEEKLY_THRESHOLDS,APPROVED_ARENA_MIN_WEEKLY_MATCHES,APPROVED_DAILY_CHALLENGE_ATTEMPTS,APPROVED_DAILY_CHALLENGE_PRIZE_PLACES,APPROVED_REPAIR_UNIT_CAP,approvedMotherRepairStatus,quoteApprovedAcceleration} from './villageProgression.js';
import {readFleetInventory,purchaseApprovedVillageUpgrade,redeemApprovedDailyMission,redeemApprovedRepairUnit,redeemApprovedAcceleration} from '../fleetNext/collection.js';
import {readShipCollection,updateShipCollection,equipApprovedCarriedMothers} from '../shipCollection.js';
import {getShipDefinition} from '../fleetNext/shipCore.js';
import {readSupportCollection,writeSupportCollection,equipApprovedSupportInstance} from '../fleetNext/supportCollection.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import FleetCollectionWorkshop from '../FleetCollectionWorkshop.jsx';
import {ShipShopPanel,ApprovedMachineAlbum} from '../ShipCollectionPanels.jsx';
const changed=()=>window.dispatchEvent(new Event('eclissi-shop-changed'));
const seconds=ms=>Math.ceil(Math.max(0,ms)/1000);
const duration=ms=>{
 const s=seconds(ms),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
 return h?h+' h '+String(m).padStart(2,'0')+' min':m?m+' min '+String(s%60).padStart(2,'0')+' s':s+' s';
};
export function useApprovedVillageInventory(){
 const [inventory,setInventory]=useState(()=>readFleetInventory()),[now,setNow]=useState(Date.now);
 useEffect(()=>{const refresh=()=>{setInventory(readFleetInventory());setNow(Date.now());};window.addEventListener('storage',refresh);window.addEventListener('eclissi-shop-changed',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('eclissi-shop-changed',refresh);};},[]);
 const view=approvedVillageView(inventory,now);
 const working=Object.values(view.village.tracks).some(t=>t.job)||Object.keys(view.village.repairs.jobs).length>0||view.village.repairs.nextRechargeAt!==null||Object.values(view.village.cryptStations).some(s=>s.job);
 useEffect(()=>{if(!working)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[working]);
 return {inventory,view,now};
}
export function ApprovedAccelerationButton({kind,id}){
 const {inventory,now}=useApprovedVillageInventory(),[notice,setNotice]=useState('');
 const quote=quoteApprovedAcceleration(inventory,kind,id,now);
 if(!quote.cost)return null;
 return <span><button type="button" disabled={!quote.ok} onClick={()=>{try{const r=redeemApprovedAcceleration(kind,id);if(r.ok){setNotice('Lavoro completato');changed();}else setNotice('Accelerazione non disponibile');}catch{setNotice('Salvataggio non riuscito');}}}>ACCELERA · {quote.cost} Valuta speciale (candidato)</button>{notice&&<small role="status">{notice}</small>}</span>;
}
const trackNames={arena:'Arena',shop:'Shop',hangar:'Hangar',deckSlots:'Slot mazzi',motherSlots:'Slot Madri'};
export function VillageUpgradeControl({track,playerLevel,locale='it'}){
 const {inventory,view,now}=useApprovedVillageInventory(),[message,setMessage]=useState('');
 const t=view.village.tracks[track],offer=approvedVillageUpgradeOffer(inventory,track,playerLevel,now),def=APPROVED_VILLAGE_TRACKS[track];
 const text={working:'Lavori in corso',max:'Livello massimo',xp:'Livello giocatore insufficiente',minerals:'Minerale insufficiente',balance_pending:'Costi da definire'};
 if(!t||!def)return null;
 return <section aria-label={'Potenziamento '+trackNames[track]}>
  <h3>{trackNames[track]} · {t.level}/{def.max}</h3><p>{def.labels[t.level-1]}</p>
  {t.job?<><p role="status">Lavorazione · livello {t.job.target} · {duration(t.job.readyAt-now)}</p><ApprovedAccelerationButton kind="upgrade" id={track}/></>:offer.plan?<><p>Livello {offer.plan.target} · {def.labels[offer.plan.target-1]}</p><p>Richiede livello giocatore {offer.plan.xpLevel}, {offer.plan.minerals} Minerale (costo provvisorio) · {offer.plan.minutes%60===0?offer.plan.minutes/60+' ore':offer.plan.minutes+' min'}</p><button type="button" disabled={!offer.ok} onClick={()=>{const result=purchaseApprovedVillageUpgrade(track,playerLevel);setMessage(result.ok?'Lavorazione avviata':text[result.reason]||result.reason);if(result.ok)changed();}}>MIGLIORA</button>{!offer.ok&&<small>{text[offer.reason]||offer.reason}</small>}</>:<p>{offer.reason==='balance_pending'&&track==='shop'&&t.level===4&&<>Livello 5 · Banco scambi · {approvedBuildingUpgradeMinutes(5)/60} ore · </>}{text[offer.reason]||offer.reason}</p>}
  {message&&<small role="status">{message}</small>}
 </section>;
}
export function ApprovedAssettoPanel({playerLevel=1}){
 const {inventory,view,now}=useApprovedVillageInventory();
 const [ships,setShips]=useState(()=>readShipCollection()),[support,setSupport]=useState(()=>readSupportCollection()),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const [draft,setDraft]=useState(()=>readShipCollection().loadout.slice(0,view.motherSlots));
 const [active,setActive]=useState(()=>readShipCollection().loadout[0]);
 const installed=ships.cards.find(c=>c.instanceId===ships.loadout[0]),carried=ships.cards.filter(c=>draft.includes(c.instanceId));
 function toggle(id){
  if(draft.includes(id)){if(draft.length===1)return;const next=draft.filter(x=>x!==id);setDraft(next);if(active===id)setActive(next[0]);return;}
  if(draft.length>=view.motherSlots)return;
  const c=ships.cards.find(x=>x.instanceId===id);if(!c||carried.some(x=>x.shipId===c.shipId))return;
  setDraft([...draft,id]);
 }
 async function save(){
  setBusy(true);try{const next=await updateShipCollection(c=>equipApprovedCarriedMothers(c,readFleetInventory(),draft,active));setShips(next);setNotice('Assetto Madri salvato');changed();}catch(e){setNotice(e.message);}finally{setBusy(false);}
 }
 function supportChange(slot,id){
  try{const next=equipApprovedSupportInstance(readSupportCollection(),readFleetInventory(),slot,id||null);setSupport(writeSupportCollection(next));changed();setNotice('Supporto equipaggiato');}catch(e){setNotice(e.message);}
 }
 return <section aria-label="Assetto personale">
  <h2>Assetto</h2><p>{view.motherSlots} Madri trasportabili · una attiva per battaglia · {view.deckSlots} mazzi salvati</p>
  <VillageUpgradeControl track="motherSlots" playerLevel={playerLevel}/><VillageUpgradeControl track="deckSlots" playerLevel={playerLevel}/>
  <h3>Madri da portare con te</h3>
  {ships.cards.map(c=><div key={c.instanceId}><label><input type="checkbox" checked={draft.includes(c.instanceId)} disabled={!draft.includes(c.instanceId)&&(draft.length>=view.motherSlots||carried.some(x=>x.shipId===c.shipId))} onChange={()=>toggle(c.instanceId)}/>{getShipDefinition(c.shipId)?.nome} · {c.rarita}{!approvedMotherRepairStatus(inventory,c.instanceId,now).available?' · In riparazione':''}</label>{draft.includes(c.instanceId)&&<label><input type="radio" name="active-mother" checked={active===c.instanceId} onChange={()=>setActive(c.instanceId)}/>Attiva</label>}</div>)}
  <button type="button" onClick={save} disabled={busy}>SALVA MADRI</button>
  <h3>Supporti · {view.supportBays}/2 postazioni Hangar</h3>
  {Array.from({length:view.supportBays},(_,slot)=><label key={slot}>Postazione {slot+1}<select value={support.equipped[slot]||''} onChange={e=>supportChange(slot,e.target.value)}><option value="">Vuota</option>{support.owned.map(unit=><option key={unit.instanceId} value={unit.instanceId} disabled={support.equipped.some((x,i)=>i!==slot&&x===unit.instanceId)}>{supportDefinition(unit.supportId)?.name} · {unit.rarita}</option>)}</select></label>)}
  {view.supportBays===0&&<p>Potenzia l'Hangar per sbloccare i Supporti.</p>}
  {notice&&<p role="status">{notice}</p>}
  {installed&&<FleetCollectionWorkshop key={installed.instanceId} approvedCampaign approvedMotherId={installed.shipId}/>}
 </section>;
}
export function ApprovedHangarPanel({playerLevel=1}){
 const {inventory,view,now}=useApprovedVillageInventory(),[notice,setNotice]=useState('');
 const repairs=view.village.repairs,ships=readShipCollection();
 return <section aria-label="Hangar"><h2>Hangar</h2><VillageUpgradeControl track="hangar" playerLevel={playerLevel}/><p>Postazione Madre: disponibile</p><p>Postazioni Supporto: {view.supportBays}/2</p><p>Gestione delle Madri e dei mazzi nell'Assetto.</p>
  <h3>Riparazioni delle Madri</h3><p>Unità ricaricabili: {repairs.units}/{APPROVED_REPAIR_UNIT_CAP} · Riserva bonus: {repairs.bonus}</p>
  {repairs.nextRechargeAt!==null&&<p>Prossima unità tra {seconds(repairs.nextRechargeAt-now)} s</p>}
  {ships.cards.map(c=>{const status=approvedMotherRepairStatus(inventory,c.instanceId,now);return <article key={c.instanceId}><h4>{getShipDefinition(c.shipId)?.nome||c.shipId} · {c.rarita}</h4><p>{status.available?'Pronta':'In riparazione · '+seconds(status.remainingMs)+' s'}</p>{!status.available&&<button type="button" disabled={repairs.units+repairs.bonus===0} onClick={()=>{try{const r=redeemApprovedRepairUnit(c.instanceId);setNotice(r.ok?'Madre ripristinata':'Riparazione non disponibile');if(r.ok)changed();}catch{setNotice('Salvataggio non riuscito');}}}>USA 1 UNITÀ</button>}{!status.available&&<ApprovedAccelerationButton kind="motherRepair" id={c.instanceId}/>}</article>;})}
  {notice&&<p role="status">{notice}</p>}
 </section>;
}
export function ApprovedShopVillagePanel({playerLevel=1}){
 const {view}=useApprovedVillageInventory();
 return <section aria-label="Shop"><h2>Shop · {view.shopRarity}</h2><VillageUpgradeControl track="shop" playerLevel={playerLevel}/> {view.shopLevel===5&&<section aria-label="Banco scambi"><h3>Banco scambi</h3><p>Ricette per i doppioni liberi</p>{Object.entries(APPROVED_DUPLICATE_EXCHANGE_RECIPES).map(([rarity,recipe])=><p key={rarity}>{rarity} · {Object.entries(recipe).map(([r,n])=>n+' '+r).join(' + ')}</p>)}<p>Criterio di estrazione da definire.</p></section>}<ShipShopPanel approvedCampaign shopRarity={view.shopRarity}/></section>;
}
const modeLabels={normal:'PvP normale',wagers:'Sfide a puntata',arenas:'PvP Arene',daily:'Sfida del Giorno',elite:'PvP Elite'};
export function ApprovedArenaPanel({playerLevel=1,modeActions={}}){
 const {view}=useApprovedVillageInventory();
 return <section aria-label="Arena"><h2>Arena</h2><VillageUpgradeControl track="arena" playerLevel={playerLevel}/>
  {Object.entries(modeLabels).map(([mode,label])=><button type="button" key={mode} disabled={!view.arenaModes.includes(mode)||typeof modeActions[mode]!=='function'} onClick={()=>modeActions[mode]?.()}>{label}{!view.arenaModes.includes(mode)?' · Bloccata':typeof modeActions[mode]!=='function'?' · Servizio da collegare':''}</button>)}
  {view.arenaModes.includes('wagers')&&<section aria-label="Regole Sfide a puntata"><h3>Sfide a puntata</h3><p>Solo Crediti, unità di riparazione e carte virtuali del gioco. Puoi puntare una o due carte della stessa rarità e categoria; con una vittoria recuperi le tue carte e ne ottieni altrettante differenti. Carte uniche, Mitica, premi esclusivi delle Escalation e ricompense irripetibili protette. Nessun denaro reale.</p><p>Limiti e premi da bilanciare, servizio online da collegare.</p></section>}
  {view.arenaModes.includes('arenas')&&<section aria-label="Regole PvP Arene"><h3>Leghe delle Arene</h3><p>Una Madre, due Supporti e un mazzo preparati per la settimana; l'IA difende la formazione. In attacco affronti un'Arena assegnata dal servizio.</p>{['Attacco','Difesa'].map(direction=><div key={direction}><h4>{direction}</h4><ul>{APPROVED_ARENA_WEEKLY_THRESHOLDS.map(p=><li key={p}>{p}% di vittorie</li>)}</ul></div>)}<p>Minimo {APPROVED_ARENA_MIN_WEEKLY_MATCHES} partite valide per ciascuna classifica. Statistiche indipendenti; premi da definire e servizio online da collegare.</p></section>}
  {view.arenaModes.includes('daily')&&<section aria-label="Regole Sfida del Giorno"><h3>Sfida del Giorno</h3><p>Stesso mazzo e avversario IA preimpostati per tutti. {APPROVED_DAILY_CHALLENGE_ATTEMPTS} tentativi in 24 ore: vale il risultato migliore secondo il criterio della prova. A parità: tempo minore, più componenti integri, più PV percentuali della Madre.</p><p>Premi ai primi {APPROVED_DAILY_CHALLENGE_PRIZE_PLACES}. Reset a mezzanotte; classifica e premi disponibili dopo il collegamento al servizio.</p></section>}
  {view.arenaModes.includes('elite')&&<section aria-label="Regole Elite"><h3>Classifica Elite settimanale</h3><p>{APPROVED_ELITE_MATCH_LIMIT} incontri per settimana, senza limite giornaliero. Nessuna riparazione consumata o avviata dalla modalità Elite.</p><ul>{[3,2,1,0].map(n=><li key={n}>Vittoria · {n} componenti intatti: {APPROVED_ELITE_WIN_TROPHIES[n]} coppe</li>)}<li>Sconfitta: 0 coppe</li></ul><p>Coppe e percentuale di vittorie verranno mostrate dalla classifica online quando il servizio sarà collegato.</p></section>}
 </section>;
}
export {ApprovedMachineAlbum};

export function ApprovedDailyMissionsPanel(){
 const {inventory}=useApprovedVillageInventory(),[now,setNow]=useState(Date.now),[message,setMessage]=useState('');
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 const missions=approvedDailyMissionView(inventory,now);
 return <section aria-label="Cartellone delle tre missioni giornaliere">
  <h2>Missioni giornaliere</h2><p>Tre obiettivi identici per tutti. Ricompense personali, nessuna classifica.</p>
  {missions.map((m,i)=><article key={m.id}><h3>{'★'.repeat(i+1)} {m.label}</h3>
   <p>{m.claimed?'Riscattata':m.completed?'Completata':'Da completare'} · {m.minerals} Minerale (valore candidato)</p>
   <button type="button" disabled={!m.completed||m.claimed} onClick={()=>{try{const result=redeemApprovedDailyMission(m.id);setMessage(result.ok?'Ricompensa riscattata':'Ricompensa non disponibile');if(result.ok)changed();}catch{setMessage('Salvataggio non riuscito');}}}>RISCATTA</button></article>)}
  {message&&<p role="status">{message}</p>}
 </section>;
}
