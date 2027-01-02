import {FUSION_PAIR_CARDS} from './fleetNext/fusionShipCards.js';
import {hasFusion40} from './fusion40Fronts.js';
import {FullBleedFace} from './FullBleedCard.jsx';
import {fullBleedArt} from './legendaryFronts.js';
import {approvedCryptView} from './overhaul/cryptProgression.js';
import {approvedMineralConversionCost,APPROVED_MACHINE_EVOLUTION_MINUTES} from './overhaul/progressionBalance.js';
import {saveApprovedDeckSlot} from './fleetNext/nextDeckLoadout.js';
import {approvedVillageView} from './overhaul/villageProgression.js';
import {GUARDIAN_COMBO_CARDS,GUARDIAN_COMBO_BY_ID,guardianComboFacePath} from './overhaul/guardianComboCards.js';
import {cardDisplayFacePath,cardFacePath} from './fleetNext/rules.js';
import {approvedOrdinaryPackPool,approvedOrdinarySinglePool,quoteApprovedSingleCard,OFFICIAL_CARD_CATALOG,OFFICIAL_CARD_BY_ID,categoryOf,APPROVED_SHOP_PACKS,quoteApprovedShopPack,purchaseApprovedShopPack,approvedShopDecks,quoteApprovedShopDeck} from './overhaul/progressionCatalog.js';
import LibraryRoom from './overhaul/LibraryRoom.jsx';
import {CollectionBook} from './overhaul/CollectionBook.jsx';
import {APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT as APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT_LOCAL} from './fleetNext/supportModelRegistry.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from './officialBossMotherShips.js';
import {approvedGuardianUnlockedSupportModels,approvedPrebossShopEntitlements} from './shipCampaignRewards.js';
import {PREBOSS_CARDS} from './overhaul/prebossCatalog.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {readSupportCollection,supportRarityDiscovered} from './fleetNext/supportCollection.js';
import {purchaseApprovedSupportBase,purchaseApprovedSupportConversion} from './fleetNext/supportShop.js';
import SupportMachineCard from './SupportMachineCard.jsx';
import PrebossCollectionBook from './overhaul/PrebossCollectionBook.jsx';
// Hangar madri: quattro rarità collezionabili, nessun livello numerico esposto.
// I livelli del motore sono proiezioni interne per non rifare la plancia 3D.
import React,{useEffect,useRef,useState} from 'react';
import {useCardTextLocale} from './CardTextLayer.jsx';
import {getShipDefinition,PHASE1_SHIPS} from './fleetNext/shipCore.js';
import {ShipCard} from './ShipPresentation.jsx';
import FleetCollectionWorkshop from './FleetCollectionWorkshop.jsx';
import SupportHangarPanel from './SupportHangarPanel.jsx';
import {SHIP_COLLECTION_KEY,equipShipCards,readShipCollection,updateShipCollection,motherRarityDiscovered} from './shipCollection.js';
import {SHIP_CAMPAIGN_UNLOCKS} from './shipCampaignRewards.js';
import {activeFleetElements,FLEET_ELEMENTS} from './fleetNext/elementalAffinities.js';
import {elementalAbility} from './fleetNext/elementalAbilities.js';
import {SHIP_RARITIES,rarityIndex,rarityPurchaseCost,rarityEvolutionCost,
 rarityMayBeAcquired,nativeMotherRarity,collectibleMotherMinimumRarity,nextShipRarity,
 combatLevelForRarity,RARITY_DUPLICATE_COPIES} from './fleetNext/shipRarity.js';
import {readRarityCampaign} from './fleetNext/rarityCampaign.js';
import {readFleetInventory,writeFleetInventory} from './fleetNext/collection.js';
import {purchaseMotherCopy,evolveMotherCopy,purchaseApprovedMotherConversion,purchaseApprovedPrebossCard,approvedPrebossPurchasePrice} from './shipRarityShop.js';
import {hasMotherMachineCard,motherMachineCardFields} from './motherMachineCards.js';
import './ShipCollectionPanels.css';

function MotherCardDialog({preview,onClose}){
 const ref=useRef(null);
 useEffect(()=>{
  const dialog=ref.current;
  if(dialog&&!dialog.open)dialog.showModal();
  return ()=>{if(dialog?.open)dialog.close();};
 },[]);
 const locale=useCardTextLocale();
 const spec=motherMachineCardFields(preview.shipId,preview.rarita,locale);
 // A close event is queued. In StrictMode the dialog may already have reopened.
 return <dialog className="mother-card-dialog es-math-scope" ref={ref}
  onClose={event=>{if(!event.currentTarget.open)onClose();}}
  aria-label={'Carta '+spec.name+' '+spec.rarity}>
  <button type="button" className="mother-card-close" onClick={()=>ref.current?.close()}>Chiudi</button>
  <ShipCard shipId={preview.shipId} rarita={preview.rarita}
   level={combatLevelForRarity(preview.shipId,preview.rarita)} fleetProgression/>
  <p><b>{spec.name} · {spec.element}</b><br/>
   {spec.fields.slice(4,-1).map(field=>field.text).join(' · ')}</p>
  {['C01','C02'].includes(preview.shipId)&&['Epica','Leggendaria'].includes(preview.rarita)&&<p>
   Il secondo emettitore è visibile sulla macchina. La battaglia usa ancora
   un colpo del Generatore per prenotazione; il suo effetto visivo dedicato
   sarà collegato nella fase successiva.</p>}
 </dialog>;
}

function readCollection(){try{return readShipCollection();}catch{return null;}}
function useShipCollection(){
 const [collection,setCollection]=useState(readCollection);
 useEffect(()=>{
  const refresh=event=>{if(event.key===SHIP_COLLECTION_KEY||event.key===null)setCollection(readCollection());};
  window.addEventListener('storage',refresh);
  return ()=>window.removeEventListener('storage',refresh);
 },[]);
 return [collection,setCollection];
}
export function ShipProgressionDetails({shipId,rarita=nativeMotherRarity(shipId)}){
 const level=combatLevelForRarity(shipId,rarita);
 const elements=activeFleetElements(shipId,level);
 return <div className="ship-progression" aria-label={'Rarità '+shipId}>
  <p><b>Rarità: {rarita}</b> · Elementi: {elements.map(id=>FLEET_ELEMENTS[id].name).join(' / ')}</p>
  {elements.map(id=><p key={id}>{FLEET_ELEMENTS[id].symbol+' '+FLEET_ELEMENTS[id].name}
   {' · Forte contro '+FLEET_ELEMENTS[id].beats.map(x=>FLEET_ELEMENTS[x].name).join(' e ')}
   {' · Debole contro '+FLEET_ELEMENTS[id].weakTo.map(x=>FLEET_ELEMENTS[x].name).join(' e ')}</p>)}
  <p>Abilità elementale: <b>{elementalAbility(shipId)?.name}</b>.
   Vantaggio elementale +25% danni, svantaggio −50%.</p>
 </div>;
}
function EvolutionCountdown({job,now}){
 const remaining=Math.max(0,Math.ceil((job.readyAt-now)/1000));
 const hh=Math.floor(remaining/3600),mm=Math.floor(remaining/60)%60,ss=remaining%60;
 return <span> · Verso {job.to} · {hh}h {String(mm).padStart(2,'0')}m {String(ss).padStart(2,'0')}s · utilizzabile</span>;
}
export function ShipShopPanel({approvedCampaign=false,shopRarity='Comune'}={}){
 const [collection,setCollection]=useShipCollection();
 const [credits,setCredits]=useState(()=>readFleetInventory().credits);
 const [minerals,setMinerals]=useState(()=>readFleetInventory().minerals);
 const [progress,setProgress]=useState(()=>{try{return readRarityCampaign();}catch{return {highestSector:1,rarity:'Comune'};}});
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [openedMother,setOpenedMother]=useState(null);
 const [now,setClock]=useState(Date.now);
 const dueAt=approvedCampaign?Math.min(...[
  ...(collection?.cards||[]),...readSupportCollection().owned
 ].filter(c=>c.evolution).map(c=>c.evolution.readyAt)):Infinity;
 useEffect(()=>{
  if(!Number.isFinite(dueAt))return;
  const tick=()=>{const t=Date.now();setClock(t);if(t>=dueAt)window.dispatchEvent(new Event('eclissi-shop-changed'));};
  tick();
  const id=setInterval(tick,1000);return ()=>clearInterval(id);
 },[dueAt]);
 useEffect(()=>{
  const reload=()=>{
   setCollection(readCollection());
   try{setCredits(readFleetInventory().credits);setMinerals(readFleetInventory().minerals);setProgress(readRarityCampaign());}catch{}
  };
  window.addEventListener('eclissi-shop-changed',reload);
  window.addEventListener('storage',reload);
  return ()=>{window.removeEventListener('eclissi-shop-changed',reload);window.removeEventListener('storage',reload);};
 },[setCollection]);
 const refresh=result=>{
  setMessage(result.ok?(result.evolution?'Evoluzione avviata verso '+result.evolution.to+' · '+result.price+' Minerale speso':('Carta ottenuta: '+result.rarita+' · '+result.price+(result.currency==='minerals'?' Minerale speso':' Crediti spesi'))):result.reason);
  if(result.ok){
   setCollection(result.collection);setCredits(result.inventory.credits);setMinerals(result.inventory.minerals);
   window.dispatchEvent(new Event('eclissi-shop-changed'));
  }
 };
 const buy=(shipId,rarita)=>{
  if(busy)return;setBusy(true);
  try{refresh(purchaseMotherCopy(shipId,rarita));}finally{setBusy(false);}
 };
 const nextRestoration=approvedCampaign&&collection
  ?approvedCryptView(readFleetInventory(),collection).stations.find(s=>!s.restored&&!s.job)
  :null;
 const evolve=instanceId=>{
  if(busy)return;setBusy(true);
  try{refresh(approvedCampaign?purchaseApprovedMotherConversion(instanceId,shopRarity):evolveMotherCopy(instanceId));}finally{setBusy(false);}
 };
 return <section className="ship-collection-panel es-math-scope" aria-label="Catalogo Macchine Madri per rarità">
  <h4>Macchine Madri · Comune, Rara, Epica, Leggendaria</h4>
  <p>{approvedCampaign?'Le Madri conquistate evolvono una rarità alla volta usando minerale, senza consumare copie.':'Ogni copia possiede la propria rarità. Le prime madri possono diventare Leggendarie e competere con le ultime.'}</p>
  <p>Rarità sbloccata: <b>{approvedCampaign?shopRarity:progress.rarity}</b>
   {' · Crediti Stellari '+credits.toLocaleString('it-IT')+' ✦'}{approvedCampaign?' · Minerale '+minerals.toLocaleString('it-IT'):' · settore '+progress.highestSector}</p>
  {nextRestoration&&<p aria-live="polite">
   Prossimo restauro in Cripta ({nextRestoration.element}): {nextRestoration.plan.minerals} Minerale.
   {' '+(minerals<nextRestoration.plan.minerals?'Te ne mancano '+(nextRestoration.plan.minerals-minerals)+'.':'Hai già il Minerale necessario.')}
  </p>}
  {collection?<p>Carte madri possedute: {collection.cards.length} · {approvedCampaign?'10 Guardiani della campagna':'12 modelli ufficiali'}</p>:
   <p role="alert">Il salvataggio non è leggibile; nessuna carta è stata sovrascritta.</p>}
  {message&&<p role="status">{message}</p>}
  <div className="ship-collection-grid">
   {(approvedCampaign?APPROVED_TEN_GUARDIAN_ROSTER.filter(g=>!g.designPending).map(g=>getShipDefinition(g.motherId)).filter(Boolean):PHASE1_SHIPS).map(ship=>{
    const owned=collection?.cards.filter(c=>c.shipId===ship.id)||[];
    const native=collectibleMotherMinimumRarity(ship.id);
    const first=owned.find(c=>c.rarita===native)||owned[0];
    const campaign=approvedCampaign?APPROVED_TEN_GUARDIAN_ROSTER.find(x=>x.motherId===ship.id):SHIP_CAMPAIGN_UNLOCKS.find(x=>x.shipId===ship.id);
    const preview=owned.reduce((best,c)=>rarityIndex(c.rarita)>rarityIndex(best)?c.rarita:best,native);
    return <div key={ship.id} className="ship-shop-offer">
     <ShipCard shipId={ship.id} rarita={preview} level={combatLevelForRarity(ship.id,preview)}
      status={owned.length?owned.length+' copie possedute · rarità massima '+preview:
       campaign?(approvedCampaign?'Sconfiggi il Guardiano':'Sblocco modello · settore '+campaign.sector):'Madre iniziale'} fleetProgression/>
     {hasMotherMachineCard(ship.id,preview)&&<button type="button" className="mother-card-open"
      onClick={()=>setOpenedMother({shipId:ship.id,rarita:preview})}>Ingrandisci carta</button>}
     <ShipProgressionDetails shipId={ship.id} rarita={preview}/>
     <p>Copie: {SHIP_RARITIES.filter(r=>rarityIndex(r)>=rarityIndex(native))
      .map(r=>r+' '+owned.filter(c=>c.rarita===r).length).join(' · ')}</p>
     {!approvedCampaign&&collection&&owned.length>0&&<details><summary>Acquista una copia di questa madre</summary>
      {SHIP_RARITIES.filter(r=>rarityIndex(r)>=rarityIndex(native)).map(r=>{
       const price=rarityPurchaseCost('mother',r);
       const unlocked=rarityMayBeAcquired(r,native,progress.highestSector);
       return <button type="button" className="ship-upgrade-button" key={r}
        disabled={!unlocked||credits<price||busy}
        onClick={()=>buy(ship.id,r)}>
        {unlocked?'ACQUISTA '+r+' · '+price+' ✦':r+' · rarità bloccata'}</button>;
      })}
     </details>}
     {owned.map(copy=>{
      const next=nextShipRarity(copy.rarita);
      const matching=owned.filter(x=>x.rarita===copy.rarita).length;
      const ready=next&&(approvedCampaign?rarityIndex(shopRarity)>=rarityIndex(next):matching>=RARITY_DUPLICATE_COPIES&&rarityMayBeAcquired(next,native,progress.highestSector));
      const price=next?(approvedCampaign?approvedMineralConversionCost('mother',next):rarityEvolutionCost('mother',next)):null;
      return <div key={copy.instanceId}>
       <small>{copy.instanceId+' · '+copy.rarita}</small>
       {approvedCampaign&&copy.evolution?<EvolutionCountdown job={copy.evolution} now={now}/>:next&&<button type="button" className="ship-upgrade-button"
        disabled={!ready||(approvedCampaign?minerals:credits)<price||busy}
        onClick={()=>evolve(copy.instanceId)}>
        {approvedCampaign?'CONVERTI IN '+next+' · '+price+' Minerale · '+APPROVED_MACHINE_EVOLUTION_MINUTES[next]/60+' h':'EVOLVI IN '+next+' · 3 copie '+copy.rarita+' + '+price+' ✦'}
       </button>}
      </div>;
     })}
    </div>;
   })}
  </div>
  {approvedCampaign?<><ApprovedMachineShopOffers shopRarity={shopRarity} now={now}/><ApprovedCardShopOffers shopRarity={shopRarity}/></>:<p>L'evoluzione consuma due copie della stessa rarità. Prezzi provvisori, nessun acquisto con denaro reale.</p>}
  {openedMother&&<MotherCardDialog preview={openedMother} onClose={()=>setOpenedMother(null)}/>}
 </section>;
}
export function ShipHangarPanel({onOpenCatalog}){
 const [collection,setCollection]=useShipCollection();
 const [draft,setDraft]=useState(null);
 const [saving,setSaving]=useState(false);
 const [message,setMessage]=useState('');
 const [openedMother,setOpenedMother]=useState(null);
 const loadout=(draft??collection?.loadout??[]).slice(0,1);
 const changed=draft!==null&&loadout[0]!==collection?.loadout[0];
 const toggle=id=>{
  try{equipShipCards(collection,[id]);setDraft([id]);setMessage('');}
  catch(e){setMessage(e.message);}
 };
 const save=async()=>{
  setSaving(true);
  try{
   const updated=await updateShipCollection(current=>equipShipCards(current,loadout));
   setCollection(updated);setDraft(null);setMessage('Madre salvata.');
  }catch{setMessage('Formazione non salvata; la copia precedente è conservata.');}
  finally{setSaving(false);}
 };
 return <section className="ship-collection-panel ship-hangar es-math-scope" aria-label="Flotta Hangar">
  <h4>Hangar · Macchine Madri</h4>
  {collection?<><p>Seleziona UNA carta madre posseduta. Due copie dello stesso modello possono
   avere rarità differenti. I due supporti si scelgono separatamente.</p>
   <ol className="ship-collection-formation" aria-label="Madre equipaggiata">
    {loadout.map(id=>{const c=collection.cards.find(x=>x.instanceId===id);
     return <li key={id}>{c?getShipDefinition(c.shipId).nome+' · '+c.rarita:'Carta non disponibile'}</li>;})}
   </ol>
   <div className="ship-collection-grid">
    {collection.cards.map(c=><div className="ship-shop-offer" key={c.instanceId}>
     <ShipCard shipId={c.shipId} rarita={c.rarita} level={combatLevelForRarity(c.shipId,c.rarita)}
      fleetProgression selected={loadout.includes(c.instanceId)}
      onSelect={()=>toggle(c.instanceId)} disabled={saving}
      status={c.rarita+' · '+c.instanceId}/>
     {hasMotherMachineCard(c.shipId,c.rarita)&&<button type="button" className="mother-card-open"
      onClick={()=>setOpenedMother({shipId:c.shipId,rarita:c.rarita})}>Ingrandisci carta</button>}
     <ShipProgressionDetails shipId={c.shipId} rarita={c.rarita}/>
    </div>)}
   </div></>:<p role="alert">Impossibile leggere la collezione.</p>}
  {message&&<p role="status">{message}</p>}
  <SupportHangarPanel/>
  <PrebossCollectionBook/>
  <FleetCollectionWorkshop initialTab="generic"/>
  <div className="ship-collection-actions">
   <button type="button" className="cyber-btn" onClick={onOpenCatalog} disabled={saving}>Catalogo Macchine Madri</button>
   <button type="button" className="cyber-btn cyber-btn-primary" onClick={save}
    disabled={!collection||!loadout.length||!changed||saving}>Salva flotta</button>
  </div>
  {openedMother&&<MotherCardDialog preview={openedMother} onClose={()=>setOpenedMother(null)}/>}
 </section>;
}

function ApprovedMachineShopOffers({shopRarity,now}){
 const locale=useCardTextLocale(),[version,refresh]=useState(0),[notice,setNotice]=useState('');
 const ships=readCollection(),fleet=readFleetInventory(),support=readSupportCollection();
 const allowedPreboss=new Set(approvedPrebossShopEntitlements(ships));
 const allowedSupport=new Set(approvedGuardianUnlockedSupportModels(ships));
 const buy=fn=>{const result=fn();setNotice(result.ok?(result.evolution?'Evoluzione avviata verso '+result.evolution.to:'Operazione completata'):result.reason);if(result.ok){refresh(v=>v+1);window.dispatchEvent(new Event('eclissi-shop-changed'));}};
 return <div aria-label="Macchine acquistabili" data-transaction={version}>
  <h4>Macchine pre-boss · 30 modelli</h4>
  <p>Ogni modello si sblocca con tre stelle in una singola battaglia. Prezzi da bilanciare.</p>
  <div className="ship-collection-grid">{PREBOSS_CARDS.map(card=>{
   const unlocked=allowedPreboss.has(card.id),owned=(fleet.owned[card.id]||0)>0,price=approvedPrebossPurchasePrice(card.id);
   return <div key={card.id} className="ship-shop-offer">
    <FullBleedFace cardId={card.id} language={locale} fallback={<img src={card.fronts[locale==='it'?'it':'en']} alt={card.name[locale==='it'?'it':'en']} loading="lazy" style={{maxWidth:'100%'}}/>}/>
    <button type="button" disabled={!unlocked||owned||rarityIndex(shopRarity)<rarityIndex(card.rarity)||fleet.credits<price} onClick={()=>buy(()=>purchaseApprovedPrebossCard(card.id,shopRarity))}>{owned?'Posseduta':unlocked?'ACQUISTA · '+price+' Crediti':'Bloccata · 3 stelle'}</button>
   </div>;
  })}</div>
  <h4>Supporti della campagna</h4>
  <div className="ship-collection-grid">{SUPPORT_CATALOG.filter(model=>Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT_LOCAL).includes(model.shipModelId)).map(model=>{
   const unlocked=allowedSupport.has(model.shipModelId),price=rarityPurchaseCost('support',model.rarita);
   return <div key={model.id} className="ship-shop-offer">
    <SupportMachineCard model={model.shipModelId} rarity={model.rarita}/>
    <button type="button" disabled={!unlocked||rarityIndex(shopRarity)<rarityIndex(model.rarita)||fleet.credits<price} onClick={()=>buy(()=>purchaseApprovedSupportBase(model.id,shopRarity))}>{unlocked?'ACQUISTA · '+price+' Crediti':'Sconfiggi il Guardiano'}</button>
    {support.owned.filter(x=>x.supportId===model.id).map(unit=>{const next=nextShipRarity(unit.rarita),cost=next?approvedMineralConversionCost('support',next):null;return <div key={unit.instanceId}>{unit.rarita}{unit.evolution?<EvolutionCountdown job={unit.evolution} now={now}/>:next&&<button type="button" disabled={rarityIndex(shopRarity)<rarityIndex(next)||fleet.minerals<cost} onClick={()=>buy(()=>purchaseApprovedSupportConversion(unit.instanceId,shopRarity))}>CONVERTI IN {next} · {cost} Minerale · {APPROVED_MACHINE_EVOLUTION_MINUTES[next]/60} h</button>}</div>;})}
   </div>;
  })}</div>
  {notice&&<p role="status">{notice}</p>}
 </div>;
}

 
// Actual page-turning Album view used by the approved campaign Home. Reserved
// identities do not make slots; already-discovered rarities retain their art.
export function ApprovedMachineAlbum({onRedeemMythic,onExitLibrary}={}){
 const locale=useCardTextLocale(),[revision,refresh]=useState(0),[opened,setOpened]=useState(null),[mythicCode,setMythicCode]=useState(''),[redemptionNotice,setRedemptionNotice]=useState(''),[redeeming,setRedeeming]=useState(false);
 const dialog=useRef(null),root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
 useEffect(()=>{const update=()=>refresh(v=>v+1);window.addEventListener('storage',update);window.addEventListener('eclissi-shop-changed',update);return()=>{window.removeEventListener('storage',update);window.removeEventListener('eclissi-shop-changed',update);};},[]);
 useEffect(()=>{if(opened&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[opened]);
 const ships=readCollection()||{cards:[]},support=readSupportCollection(),fleet=readFleetInventory();
 const entries=[];
 for(const g of APPROVED_TEN_GUARDIAN_ROSTER.filter(x=>!x.designPending)){
  const native=collectibleMotherMinimumRarity(g.motherId);
  for(const rarity of SHIP_RARITIES.filter(r=>rarityIndex(r)>=rarityIndex(native))){
   const owned=ships.cards.filter(x=>x.shipId===g.motherId&&x.rarita===rarity).length;
   entries.push({id:'mother:'+g.motherId+':'+rarity,kind:'mother',model:g.motherId,rarity,name:locale==='en'&&g.motherId==='L-GRAVITY'?'Collapse Core':g.name,owned,discovered:motherRarityDiscovered(ships,g.motherId,rarity)});
  }
 }
 for(const model of SUPPORT_CATALOG.filter(x=>Object.values(APPROVED_CAMPAIGN_SUPPORTS_BY_ELEMENT_LOCAL).includes(x.shipModelId))){
  for(const rarity of SHIP_RARITIES.filter(r=>rarityIndex(r)>=rarityIndex(model.rarita))){
   const owned=support.owned.filter(x=>x.supportId===model.id&&x.rarita===rarity).length;
   entries.push({id:'support:'+model.id+':'+rarity,kind:'support',model:model.shipModelId,rarity,name:locale==='en'&&model.shipModelId==='L03'?'Basalt Mammoth':model.name,owned,discovered:supportRarityDiscovered(support,model.id,rarity)});
  }
 }
 for(const card of PREBOSS_CARDS)entries.push({id:card.id,kind:'preboss',name:card.name[locale==='it'?'it':'en'],front:card.fronts[locale==='it'?'it':'en'].replace(/^\/assets/,root),owned:fleet.owned[card.id]||0});
 const regularIds=new Set(entries.map(e=>e.id));
 for(const c of OFFICIAL_CARD_CATALOG)if(!c.expansion&&!regularIds.has(c.id)&&!GUARDIAN_COMBO_BY_ID[c.id])entries.push({id:c.id,kind:'generic',category:categoryOf(c),name:locale==='it'?(c.nome||c.name):(/^ET-VOID-EQ-[CREL]$/.test(c.id)?'Penumbra Field':/^ET-RADIANT-EQ-[CREL]$/.test(c.id)?'Dawnlight Field':c.name||c.nome),front:cardDisplayFacePath(c.id),owned:fleet.owned[c.id]||0});
 for(const c of GUARDIAN_COMBO_CARDS.filter(x=>!x.mythic))entries.push({id:c.id,kind:'guardian',name:locale==='it'?c.nome:c.name,front:guardianComboFacePath(c.id,locale),owned:fleet.owned[c.id]||0});
 // Display only. Append so existing album numbers stay stable.
 if(onExitLibrary)for(const c of FUSION_PAIR_CARDS){
  if(hasFusion40(c.id)&&!entries.some(e=>e.id===c.id))
   entries.push({id:c.id,kind:'generic',category:'Supporti',name:locale==='en'?c.name.replaceAll('Mammut di Basalto','Basalt Mammoth'):c.name,owned:fleet.owned[c.id]||0});
 }
 for(const c of OFFICIAL_CARD_CATALOG)if(c.expansion&&!regularIds.has(c.id)&&!GUARDIAN_COMBO_BY_ID[c.id])entries.push({id:c.id,kind:'generic',category:categoryOf(c),name:locale==='it'?(c.nome||c.name):(/^ET-VOID-EQ-[CREL]$/.test(c.id)?'Penumbra Field':/^ET-RADIANT-EQ-[CREL]$/.test(c.id)?'Dawnlight Field':c.name||c.nome),front:cardDisplayFacePath(c.id),owned:fleet.owned[c.id]||0});
 const mythic=GUARDIAN_COMBO_CARDS.find(c=>c.mythic),mysteryEntry={id:mythic.id,kind:'mythic',name:locale==='it'?mythic.nome:mythic.name,front:guardianComboFacePath(mythic.id,locale),owned:fleet.owned[mythic.id]||0};
 const selected=opened==='mythic'?mysteryEntry:entries.find(e=>e.id===opened);
 async function redeem(e){e.preventDefault();if(typeof onRedeemMythic!=='function'||!mythicCode.trim()||redeeming)return;setRedeeming(true);try{const result=await onRedeemMythic(mythicCode.trim());setRedemptionNotice(result?.ok?'Carta riscattata':'Codice non riconosciuto');if(result?.ok)refresh(r=>r+1);}catch{setRedemptionNotice('Verifica non disponibile. Riprova.');}finally{setMythicCode('');setRedeeming(false);}}
 const show=e=>fullBleedArt(e.id)?<FullBleedFace cardId={e.id} language={locale}
  fallback={<img src={cardFacePath(e.id)} alt={e.name} draggable={false}/>}/>:e.kind==='mother'?<ShipCard shipId={e.model} rarita={e.rarity} level={combatLevelForRarity(e.model,e.rarity)} fleetProgression/>:e.kind==='support'?<SupportMachineCard model={e.model} rarity={e.rarity}/>:<img src={e.front} alt={e.name} draggable={false} style={{maxWidth:'100%',maxHeight:'75vh'}}/>;
 return <section aria-label="Album delle carte della campagna" data-album-revision={revision}>
  {onExitLibrary?<LibraryRoom entries={entries} mystery={mysteryEntry} renderCard={show} onExit={onExitLibrary} onMystery={()=>{setMythicCode('');setRedemptionNotice('');setOpened('mythic');}}/>:<CollectionBook entries={entries} onInspect={id=>setOpened(id)} renderCard={show} includeMystery mysteryEntry={mysteryEntry} onMystery={()=>{setMythicCode('');setRedemptionNotice('');setOpened('mythic');}}/>}
  {selected&&<dialog ref={dialog} className="mother-card-dialog es-math-scope" onClose={()=>{setOpened(null);setMythicCode('');setRedemptionNotice('');}} aria-label={opened==='mythic'&&!selected.owned?'Carta Mitica':selected.name}>
   <button type="button" className="mother-card-close" onClick={()=>dialog.current?.close()}>Chiudi</button>
   {opened==='mythic'&&!selected.owned?<><h3>MITICA · ?</h3><p>Inserisci il codice.</p><form onSubmit={redeem}><label>Codice <input type="password" autoComplete="off" value={mythicCode} onChange={e=>setMythicCode(e.target.value)} maxLength={128}/></label><button type="submit" disabled={!mythicCode.trim()||redeeming||typeof onRedeemMythic!=='function'}>RISCATTA</button></form>{typeof onRedeemMythic!=='function'&&<p>Verifica del codice disponibile quando il servizio sarà attivo.</p>}{redemptionNotice&&<p role="status">{redemptionNotice}</p>}</>:<>{selected.owned>0||selected.discovered?show(selected):<p>Da scoprire</p>}<p>{selected.name} · {selected.owned>0?'Posseduta':selected.discovered?'Scoperta, rarità precedente':'Non ancora ottenuta'}</p></>}
  </dialog>}
 </section>;
}

 
function ApprovedCardShopOffers({shopRarity}){
 const [revision,refresh]=useState(0),[rarity,setRarity]=useState('Comune'),[category,setCategory]=useState('Robot Attack'),[notice,setNotice]=useState(''),[targetSlot,setTargetSlot]=useState(0);
 const fleet=readFleetInventory(),view=approvedVillageView(fleet);
 useEffect(()=>{
  let timer;
  const refreshAtReset=()=>{
   const now=new Date(),next=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()+1);
   timer=setTimeout(()=>{refresh(v=>v+1);refreshAtReset();},Math.max(1,next-now));
  };
  refreshAtReset();return ()=>clearTimeout(timer);
 },[]);
 const available=approvedOrdinarySinglePool(rarity).map(id=>OFFICIAL_CARD_BY_ID[id]).filter(c=>categoryOf(c)===category);
 function commit(quote){
  if(!quote.ok){setNotice(quote.reason);return;}
  try{writeFleetInventory(quote.inventory);refresh(v=>v+1);window.dispatchEvent(new Event('eclissi-shop-changed'));setNotice('Acquisto completato · '+quote.price+' Crediti');}
  catch(e){setNotice('Acquisto non salvato: '+(e?.message||'Errore'));}
 }
 function buyPack(packId){try{const result=purchaseApprovedShopPack(readFleetInventory(),packId,shopRarity);if(!result.ok){setNotice(result.reason);return;}writeFleetInventory(result.inventory);refresh(v=>v+1);window.dispatchEvent(new Event('eclissi-shop-changed'));setNotice('Pacchetto aperto: '+result.cards.map(id=>OFFICIAL_CARD_BY_ID[id]?.nome||OFFICIAL_CARD_BY_ID[id]?.name||id).join(', '));}catch(e){setNotice('Apertura non salvata: '+(e?.message||'Errore'));}}
 function prepareDeck(deck){try{const inventory=readFleetInventory(),saved=approvedVillageView(inventory).village.savedDecks[targetSlot];if(saved?.length&&!window.confirm('Sostituire il mazzo nello slot '+(targetSlot+1)+'?'))return;const result=saveApprovedDeckSlot(inventory,targetSlot,[...deck.cards]);if(!result.ok){setNotice(result.reason);return;}writeFleetInventory(result.inventory);refresh(v=>v+1);window.dispatchEvent(new Event('eclissi-shop-changed'));setNotice('Mazzo preparato nello slot '+(targetSlot+1));}catch(e){setNotice(e.message);}}
 return <section aria-label="Shop carte della campagna" data-revision={revision}>
  <h4>Mazzi pronti del giocatore</h4><p>Configurazioni strategiche separate dagli avversari. Si acquistano soltanto le copie mancanti.</p><label>Slot Assetto <select value={targetSlot} onChange={e=>setTargetSlot(Number(e.target.value))}>{Array.from({length:view.deckSlots},(_,i)=><option key={i} value={i}>Slot {i+1}</option>)}</select></label>{approvedShopDecks().filter(deck=>deck.rarityCap===rarity).map(deck=>{const offer=quoteApprovedShopDeck(fleet,deck.id,shopRarity);return <article key={deck.id}><b>{deck.name}</b><p>{deck.rarityCap} · 40 carte{offer.missingCount!==undefined?' · Mancanti '+offer.missingCount:''}</p>{offer.ok&&offer.missingCount===0?<button onClick={()=>prepareDeck(deck)}>PREPARA MAZZO</button>:<button disabled={!offer.ok} onClick={()=>commit(quoteApprovedShopDeck(readFleetInventory(),deck.id,shopRarity))}>{offer.ok?'ACQUISTA · '+offer.price+' Crediti':offer.reason}</button>}</article>;})}
  <h4>Pacchetti</h4>
  {['base','mixed'].map(kind=><section key={kind} aria-label={kind==='base'?'Pacchetti base':'Pacchetti misti'}>
   <h5>{kind==='base'?'Pacchetti base':'Pacchetti misti'}</h5>
   {APPROVED_SHOP_PACKS.filter(pack=>pack.kind===kind).map(pack=>{
    const offer=quoteApprovedShopPack(fleet,pack.id,shopRarity),groups=Object.entries(pack.slots.reduce((counts,r)=>({...counts,[r]:(counts[r]||0)+1}),{}));
    return <article key={pack.id}><b>{pack.rarity}{kind==='mixed'?' · Misto':''}</b>
     <p>{groups.map(([r,n])=>n+' '+r).join(' + ')} · carte casuali · {pack.price} Crediti{pack.dailyLimit?' · 1 al giorno':''}</p>
     <button type="button" disabled={!offer.ok} onClick={()=>buyPack(pack.id)}>{offer.ok?'APRI PACCHETTO':offer.reason}</button>
    </article>;
   })}
  </section>)}
  <h4>Carte singole</h4>
  <label>Rarità <select value={rarity} onChange={e=>setRarity(e.target.value)}>{SHIP_RARITIES.map(r=><option key={r} value={r}>{r}</option>)}</select></label>
  <label>Categoria <select value={category} onChange={e=>setCategory(e.target.value)}>{['Robot Attack','Energia','Terreno','Counter','Strategia','Personaggio'].map(c=><option key={c}>{c}</option>)}</select></label>
  <div className="ship-collection-grid">{available.map(c=>{const quote=quoteApprovedSingleCard(fleet,c.id,shopRarity);return <div key={c.id} className="ship-shop-offer"><b>{c.nome||c.name||c.id}</b><p>{c.rarita} · possedute {fleet.owned[c.id]||0}</p><button type="button" disabled={!quote.ok} onClick={()=>commit(quoteApprovedSingleCard(readFleetInventory(),c.id,shopRarity))}>{quote.ok?'ACQUISTA · '+quote.price+' Crediti':quote.reason}</button></div>;})}</div>
  {notice&&<p role="status">{notice}</p>}
 </section>;
}
