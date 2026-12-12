import React,{useEffect,useRef,useState} from 'react';
import {ApprovedAssettoPanel,ApprovedHangarPanel,ApprovedShopVillagePanel,ApprovedArenaPanel,ApprovedMachineAlbum,ApprovedDailyMissionsPanel,useApprovedVillageInventory} from './VillagePanels.jsx';
import {approvedMapArchive,approvedPlayerProgressView} from './villageProgression.js';
import {APPROVED_MAP_REQUIRED_FRAGMENTS,approvedCompletedMapDetails,approvedTerritoryDiary} from './campaignTreasures.js';
import {APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
import {APPROVED_STARTER_MOTHER} from './starterMotherData.js';
import {EVENT_HORIZON} from '../fleetNext/officialMotherIds.js';
import ApprovedTerritoryPanel from './ApprovedTerritoryPanel.jsx';
import ApprovedCryptPanel from './ApprovedCryptPanel.jsx';
import ApprovedEscalationPanel from './ApprovedEscalationPanel.jsx';
import {approvedCryptView} from './cryptProgression.js';
import {readShipCollection} from '../shipCollection.js';
import {ensureApprovedPlayerProgress} from '../fleetNext/collection.js';
import OfficialFleetBattle3D from '../OfficialFleetBattle3D.jsx';
import {flushApprovedFinishedCampaignResults} from '../shipCampaignRewards.js';
import './ApprovedVillageHome.css';
// The real App has one Home entry. Activation remains gated until the actual
// authored village, new map and both unreleased machines have been approved.
const APPROVED_TERRITORY_NAVIGATION_READY=false; // points 4–5 and visual acceptance pending
export const APPROVED_TOUCH_HOME_RELEASE_READY=Boolean(APPROVED_STARTER_MOTHER.playable&&EVENT_HORIZON.releaseReady&&APPROVED_TERRITORY_NAVIGATION_READY);
const allowed=new Set(['album','hangar','arena','shop','events','crypt','maps']);
const labels={assetto:'Assetto',album:'Album',hangar:'Hangar',arena:'Arena',shop:'Shop',events:'Missioni giornaliere',crypt:'Cripta',maps:'Mappe',campaign:'Campagna',secret:'Territorio segreto'};
const cityPath=(import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'world2475/scripts/overhaul/helios-home.html';
function MapArchive({inventory,onOpenCampaign,onOpenMap}){
 const [opened,setOpened]=useState(null),details=approvedCompletedMapDetails(inventory,opened),diary=approvedTerritoryDiary(inventory);
 const territoryName=element=>APPROVED_TERRITORY_LAYOUTS.find(r=>r.element===element)?.title||element;
 return <section aria-label="Archivio Mappe"><h2>Mappe</h2>
 {approvedMapArchive(inventory,APPROVED_MAP_REQUIRED_FRAGMENTS).map(m=><div key={m.id}><button type="button" onClick={()=>{if(m.id==='campaign'&&typeof onOpenCampaign==='function')onOpenCampaign();else if(m.complete&&typeof onOpenMap==='function')onOpenMap(m.id);else setOpened(m.id);}}>{m.name}</button><small>{m.availableAtStart?' · Disponibile':m.required===null?' · Frammenti da configurare':m.complete?' · Completa':' · '+m.collected+'/'+m.required}</small></div>)}
 {opened&&(!details?<p role="status">La pergamena si rivela solo con tutti i frammenti effettivi.</p>:<section aria-label="Mappa completa"><h3>Mappa ricostruita</h3>{details.map((item,i)=><p key={item.locationId+':'+i}>{territoryName(item.element)} · {item.label} · {item.locationId}</p>)}</section>)}
 <section aria-label="Diario delle scoperte"><h3>Diario</h3>{diary.length?diary.map(s=><p key={s.id}>{s.clue}</p>):<p>Ancora nessun indizio scoperto.</p>}</section>
 </section>;
}
export default function ApprovedVillageHome({playerLevel=1,playerXp=0,locale='it',onExitCrypt,nickname='Comandante',modeActions={},onOpenCampaign,onOpenMap,onOpenMissions,onOpenCrypt,onOpenSecret,onRedeemMythic,onOpenSettings,onOpenRules,onOpenShop}){
 const frame=useRef(null),[panel,setPanel]=useState(onExitCrypt?'crypt':null),[territoryOrder,setTerritoryOrder]=useState(null),[battleId,setBattleId]=useState(null),[escalationSeries,setEscalationSeries]=useState(null),[escalationBattle,setEscalationBattle]=useState(null),[settlementNotice,setSettlementNotice]=useState(''),{inventory,view,now}=useApprovedVillageInventory();
 const crypt=approvedCryptView(inventory,readShipCollection(),now),progress=approvedPlayerProgressView(inventory,playerLevel,playerXp,now),effectiveLevel=progress.level;
 useEffect(()=>{try{const r=ensureApprovedPlayerProgress(playerLevel,playerXp);if(r.ok&&!r.alreadyInitialized)window.dispatchEvent(new Event('eclissi-shop-changed'));}catch{setSettlementNotice('Progressione in attesa di salvataggio.');}},[]);
 async function recoverPending(){
  try{const results=await flushApprovedFinishedCampaignResults();setSettlementNotice(results.some(r=>!r.ok)?'Risultato in attesa di salvataggio: riprova.':'');window.dispatchEvent(new Event('eclissi-shop-changed'));}
  catch{setSettlementNotice('Risultato in attesa di salvataggio: riprova.');}
 }
 useEffect(()=>{recoverPending();},[]);
 const stateRef=useRef(null);
 stateRef.current={tracks:view.village.tracks,restored:crypt.stations.map(station=>station.restored),beam:crypt.secretTerritoryUnlocked&&!crypt.portalRevealed};
 function sendVillageState(){frame.current?.contentWindow?.postMessage({type:'eclissi:village-state',state:stateRef.current},location.origin);}
 useEffect(()=>{sendVillageState();},[inventory,now]);
 const openCampaign=()=>{setTerritoryOrder(null);setPanel('campaign');};
 function close(){if(onExitCrypt){onExitCrypt();return;}setPanel(null);frame.current?.contentWindow?.postMessage({type:'eclissi:close-building'},window.location.origin);}
 useEffect(()=>{const receive=event=>{
  if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;
  if(event.data?.type==='eclissi:village-ready'){sendVillageState();return;}
  if(event.data?.type!=='eclissi:open-building'||!allowed.has(event.data.building))return;
  setPanel(event.data.building);
 };window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);},[]);
 const place=panel==='assetto'?<ApprovedAssettoPanel playerLevel={effectiveLevel}/>:panel==='hangar'?<ApprovedHangarPanel playerLevel={effectiveLevel}/>:panel==='arena'?<ApprovedArenaPanel playerLevel={effectiveLevel} modeActions={modeActions}/>:panel==='shop'?<ApprovedShopVillagePanel playerLevel={effectiveLevel}/>:panel==='album'?<ApprovedMachineAlbum onRedeemMythic={onRedeemMythic}/>:panel==='maps'?<MapArchive inventory={inventory} onOpenCampaign={onOpenCampaign} onOpenMap={onOpenMap}/>:panel==='campaign'?<ApprovedTerritoryPanel playerLevel={effectiveLevel} order={territoryOrder} onSelectTerritory={setTerritoryOrder} onBattle={setBattleId} onBack={()=>setTerritoryOrder(null)}/>:panel==='events'?<ApprovedDailyMissionsPanel/>:panel==='crypt'?<ApprovedCryptPanel onExit={close} onOpenSecret={()=>{setEscalationSeries(null);setPanel('secret');}}/>:panel==='secret'?<ApprovedEscalationPanel seriesId={escalationSeries} onSelectSeries={setEscalationSeries} onBattle={setEscalationBattle}/>:null;
 if(escalationBattle)return <OfficialFleetBattle3D key={escalationBattle.matchId} gameMode="escalation" nickname={nickname} escalationSeriesId={escalationBattle.seriesId} escalationMatchId={escalationBattle.matchId} onExit={()=>{setEscalationBattle(null);window.dispatchEvent(new Event('eclissi-shop-changed'));}}/>;
 if(battleId)return <OfficialFleetBattle3D key={battleId} gameMode="campaign" nickname={nickname} approvedEncounterId={battleId} onExit={()=>{setBattleId(null);window.dispatchEvent(new Event('eclissi-shop-changed'));}}/>;
 if(panel==="crypt")return place;
 return <section className="approved-village-home" aria-label="Villaggio base touch">
  {!onExitCrypt&&<><iframe ref={frame} className="approved-village-city" title="Cittadella tridimensionale" src={cityPath+'?embedded=1&lang='+encodeURIComponent(locale)}/>
  <div className="approved-village-hud" aria-label="Risorse e comandi del villaggio">
   <div className="village-balances"><span>XP <b>{progress.xp}/{progress.nextXp}</b></span><span>Crediti <b>{inventory.credits}</b></span><span>Minerale <b>{inventory.minerals}</b></span><span>Valuta speciale <b>{progress.specialCurrency}</b></span></div>
   <div className="village-actions"><button type="button" onClick={()=>frame.current?.contentWindow?.postMessage({type:'eclissi:open-map'},location.origin)}>Mappe</button>{onOpenRules&&<button onClick={onOpenRules}>Regole</button>}<button type="button" onClick={()=>setPanel('assetto')}>Assetto</button></div>
  </div></>}
  {settlementNotice&&<p role="alert">{settlementNotice}<button onClick={recoverPending}>Riprova salvataggio</button></p>}
  {panel&&<div className="approved-village-panel" role="dialog" aria-modal="true" aria-label={labels[panel]}>
   <div className="approved-village-panel-head"><b>{labels[panel]}</b><button onClick={close} aria-label="Torna al villaggio">Chiudi</button></div>
   <div className="approved-village-panel-scroll">{place}{panel==='shop'&&<button onClick={onOpenShop}>Apri negozio</button>}</div>
  </div>}
 </section>;
}
