import {arenaText} from './arenaText.js';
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
export function ApprovedAccelerationButton({kind,id,locale='it'}){
 const copy=arenaText(locale);
 const {inventory,now}=useApprovedVillageInventory(),[notice,setNotice]=useState('');
 const quote=quoteApprovedAcceleration(inventory,kind,id,now);
 if(!quote.cost)return null;
 return <span><button type="button" disabled={!quote.ok} onClick={()=>{try{const r=redeemApprovedAcceleration(kind,id);if(r.ok){setNotice(copy.done);changed();}else setNotice(copy.unavailable);}catch{setNotice(copy.failed);}}}>{copy.accelerate} · {quote.cost} {copy.currency}</button>{notice&&<small role="status">{notice}</small>}</span>;
}
const trackNames={arena:'Arena',shop:'Shop',hangar:'Hangar',deckSlots:'Slot mazzi',motherSlots:'Slot Madri'};
export function VillageUpgradeControl({track,playerLevel,locale='it'}){
 const {inventory,view,now}=useApprovedVillageInventory(),[message,setMessage]=useState('');
 const t=view.village.tracks[track],offer=approvedVillageUpgradeOffer(inventory,track,playerLevel,now),def=APPROVED_VILLAGE_TRACKS[track];
 const arena=track==='arena',text=arenaText(locale);
 const name=arena?text.name:text[track]||trackNames[track];
 const label=level=>arena?text.levels[level-1]:text[track+'Levels']?.[level-1]||def.labels[level-1];
 if(!t||!def)return null;
 return <section aria-label={arena?text.progress:text.upgrade+' '+name}>
  <h3>{name} · {t.level}/{def.max}</h3><p>{label(t.level)}</p>
  {t.job?<><p role="status">{arena||locale!=='it'?text.working+' · '+text.level:'Lavorazione · livello'} {t.job.target} · {duration(t.job.readyAt-now)}</p>
   <ApprovedAccelerationButton kind="upgrade" id={track} locale={locale}/></>:offer.plan?<><p>{text.level} {offer.plan.target} · {label(offer.plan.target)}</p>
   <p>{text.requires} {offer.plan.xpLevel}, {offer.plan.minerals} {text.mineral} · {offer.plan.minutes%60===0?offer.plan.minutes/60+' '+text.hours:offer.plan.minutes+' min'}</p>
   <button type="button" disabled={!offer.ok} onClick={()=>{const result=purchaseApprovedVillageUpgrade(track,playerLevel);setMessage(result.ok?text.started:text[result.reason]||result.reason);if(result.ok)changed();}}>{text.upgrade.toUpperCase()}</button>
   {!offer.ok&&<small>{text[offer.reason]||offer.reason}</small>}</>:<p>{offer.reason==='balance_pending'&&track==='shop'&&t.level===4&&<>{text.level} {def.max} · {label(def.max)} · {approvedBuildingUpgradeMinutes(def.max)/60} {text.hours} · </>}{text[offer.reason]||offer.reason}</p>}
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
export function ApprovedArenaPanel({playerLevel=1,modeActions={},locale='it'}){
 const t=arenaText(locale);
 const modeLabels={normal:t.normal,wagers:t.wagers,arenas:t.arenas,daily:t.daily,elite:t.elite};
 const {view}=useApprovedVillageInventory();
 return <section aria-label={t.name}><h2>{t.name}</h2><VillageUpgradeControl track="arena" playerLevel={playerLevel} locale={locale}/>
  {Object.entries(modeLabels).map(([mode,label])=><button type="button" key={mode} disabled={!view.arenaModes.includes(mode)||typeof modeActions[mode]!=='function'} onClick={()=>modeActions[mode]?.()}>{label}{!view.arenaModes.includes(mode)?' · '+t.locked:typeof modeActions[mode]!=='function'?' · '+t.offline:''}</button>)}
  {view.arenaModes.includes('wagers')&&<section aria-label={t.rules+' · '+t.wagers}><h3>{t.wagers}</h3><p>{t.betRules}</p><p>{t.betNote}</p></section>}
  {view.arenaModes.includes('arenas')&&<section aria-label={t.rules+' · '+t.arenas}><h3>{t.leagues}</h3><p>{t.leagueRules}</p>{[t.attack,t.defense].map(direction=><div key={direction}><h4>{direction}</h4><ul>{APPROVED_ARENA_WEEKLY_THRESHOLDS.map(p=><li key={p}>{p}% {t.wins}</li>)}</ul></div>)}<p>{t.leagueNote.replace('{n}',APPROVED_ARENA_MIN_WEEKLY_MATCHES)}</p></section>}
  {view.arenaModes.includes('daily')&&<section aria-label={t.rules+' · '+t.daily}><h3>{t.daily}</h3><p>{t.dailyRules.replace('{n}',APPROVED_DAILY_CHALLENGE_ATTEMPTS)}</p><p>{t.dailyNote.replace('{n}',APPROVED_DAILY_CHALLENGE_PRIZE_PLACES)}</p></section>}
  {view.arenaModes.includes('elite')&&<section aria-label={t.rules+' · '+t.elite}><h3>{t.standings}</h3><p>{t.eliteRules.replace('{n}',APPROVED_ELITE_MATCH_LIMIT)}</p><ul>{[3,2,1,0].map(n=><li key={n}>{t.victory} · {n} {t.intact}: {APPROVED_ELITE_WIN_TROPHIES[n]} {t.cups}</li>)}<li>{t.loss}: 0 {t.cups}</li></ul><p>{t.eliteNote}</p></section>}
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
