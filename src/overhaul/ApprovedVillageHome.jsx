import {hangarText} from './hangarText.js';
import {arenaText} from './arenaText.js';
import React,{useEffect,useRef,useState} from 'react';
import {VillageUpgradeControl,ApprovedAssettoPanel,ApprovedHangarPanel,ApprovedShopVillagePanel,ApprovedArenaPanel,ApprovedMachineAlbum,ApprovedDailyMissionsPanel,useApprovedVillageInventory} from './VillagePanels.jsx';
import {APPROVED_VILLAGE_TRACKS,approvedMapArchive,approvedPlayerProgressView,APPROVED_REPAIR_UNIT_CAP} from './villageProgression.js';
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
import HeliosNavigation,{MapArchive} from './HeliosNavigation.jsx';
import './ApprovedVillageHome.css';
import HomePilotMark from './HomePilotMark.jsx';
import HomeMapPull from './HomeMapPull.jsx';
import {useCampagnaCollaudo} from './CampagnaCollaudo.jsx';
// The real App has one Home entry. Activation remains gated until the actual
// authored village, new map and both unreleased machines have been approved.
const APPROVED_TERRITORY_NAVIGATION_READY=false; // points 4–5 and visual acceptance pending
export const APPROVED_TOUCH_HOME_RELEASE_READY=Boolean(APPROVED_STARTER_MOTHER.playable&&EVENT_HORIZON.releaseReady&&APPROVED_TERRITORY_NAVIGATION_READY);
const allowed=new Set(['assetto','album','hangar','arena','arenaInfo','arenaUpgrade','hangarUpgrade','shopUpgrade','shop','events','crypt','maps']);
const labels={assetto:'Zaino',album:'Biblioteca',hangar:'Hangar',arena:'Arena',arenaInfo:'Info Arena',arenaUpgrade:'Migliora Arena',shop:'Shop',events:'Missioni giornaliere',crypt:'Cripta',maps:'Mappe',campaign:'Campagna',secret:'Territorio segreto'};
const cityPath=(import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'world2475/scripts/overhaul/helios-home.html';
function ZainoHome({playerLevel,risorse,locale}){
 const t=hangarText(locale);
 const [vista,setVista]=useState('assetto');
 return <section className="helios-zaino" aria-label={t.bag}>
  <nav className="helios-zaino-viste" aria-label={t.bag}>
   <button type="button" aria-pressed={vista==='assetto'} onClick={()=>setVista('assetto')}>{t.loadout}</button>
   <button type="button" aria-pressed={vista==='risorse'} onClick={()=>setVista('risorse')}>{t.resources}</button>
  </nav>
  <div hidden={vista!=='assetto'}><ApprovedAssettoPanel locale={locale} playerLevel={playerLevel}/></div>
  {vista==='risorse'&&risorse}
 </section>;
}
export default function ApprovedVillageHome({playerLevel=1,playerXp=0,locale='it',onExitCrypt,nickname='Comandante',modeActions={},onOpenProgression,onOpenCampaign,onOpenMap,onOpenMissions,onOpenCrypt,onOpenSecret,onRedeemMythic,onOpenSettings,onOpenShop,cityBattles,onCityBattle,citySuspended=false,outsideBattle=false}){
 const frame=useRef(null),[panel,setPanel]=useState(onExitCrypt?'crypt':null),[territoryOrder,setTerritoryOrder]=useState(null),[battleId,setBattleId]=useState(null),[escalationSeries,setEscalationSeries]=useState(null),[escalationBattle,setEscalationBattle]=useState(null),[settlementNotice,setSettlementNotice]=useState(''),{inventory,view,now}=useApprovedVillageInventory();
 const collaudo=useCampagnaCollaudo({locale,cityBattles,onCityBattle,suspended:citySuspended});
 const repair=view.village.repairs;
 const crypt=approvedCryptView(inventory,readShipCollection(),now),progress=approvedPlayerProgressView(inventory,playerLevel,playerXp,now),effectiveLevel=progress.level;
 useEffect(()=>{try{const r=ensureApprovedPlayerProgress(playerLevel,playerXp);if(r.ok&&!r.alreadyInitialized)window.dispatchEvent(new Event('eclissi-shop-changed'));}catch{setSettlementNotice('Progressione in attesa di salvataggio.');}},[]);
 async function recoverPending(){
  try{const results=await flushApprovedFinishedCampaignResults();setSettlementNotice(results.some(r=>!r.ok)?'Risultato in attesa di salvataggio: riprova.':'');window.dispatchEvent(new Event('eclissi-shop-changed'));}
  catch{setSettlementNotice('Risultato in attesa di salvataggio: riprova.');}
 }
 useEffect(()=>{recoverPending();},[]);
 const words=arenaText(locale);
 const arenaTitle=words.name+' · '+words.level+' '+view.arenaLevel+'/'+APPROVED_VILLAGE_TRACKS.arena.max;
 const upgradeTrack=({hangarUpgrade:'hangar',shopUpgrade:'shop'})[panel];
 const bayText=hangarText(locale);
 const repairLabel=bayText.units+' · '+repair.units+'/'+APPROVED_REPAIR_UNIT_CAP+(repair.bonus?' (+'+repair.bonus+')':'');
 const arenaPanel=!!upgradeTrack||['arena','arenaInfo','arenaUpgrade','assetto','hangar'].includes(panel);
 const heading=upgradeTrack?words.upgrade+' · '+words[upgradeTrack]:({assetto:bayText.bag,hangar:words.hangar,arena:words.name,arenaInfo:words.infoTitle,arenaUpgrade:words.upgradeTitle})[panel]||labels[panel];
 // A new iframe URL would reset the selected building. Live copy travels with village state.
 const initialLocale=useRef(locale);
 const stateRef=useRef(null);
 stateRef.current={tracks:view.village.tracks,
  buildingNames:{arena:words.name,command:words.command,hangar:words.hangar,shop:words.shop,challenges:words.challenges,museum:words.museum},
  buildingCaps:{arena:APPROVED_VILLAGE_TRACKS.arena.max,hangar:APPROVED_VILLAGE_TRACKS.hangar.max,shop:APPROVED_VILLAGE_TRACKS.shop.max},
  arenaCopy:{level:words.level,lang:words.lang,name:words.name,title:arenaTitle,info:words.info,enter:words.enter,upgrade:words.upgrade,back:words.back},
  restored:crypt.stations.map(station=>station.restored),beam:crypt.secretTerritoryUnlocked&&!crypt.portalRevealed};
 function sendVillageState(){frame.current?.contentWindow?.postMessage({type:'eclissi:village-state',state:stateRef.current},location.origin);}
 useEffect(()=>{sendVillageState();},[inventory,now,locale]);
 const openCampaign=()=>{setTerritoryOrder(null);setPanel('campaign');};
 function close(){if(onExitCrypt){onExitCrypt();return;}setPanel(null);frame.current?.contentWindow?.postMessage({type:'eclissi:close-building'},window.location.origin);}
 useEffect(()=>{const receive=event=>{
  if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;
  if(event.data?.type==='eclissi:village-ready'){sendVillageState();return;}
  if(event.data?.type!=='eclissi:open-building'||!allowed.has(event.data.building))return;
  setPanel(event.data.building);
 };window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);},[]);
 // Give the workshop a single Back step, below any Helios consultation.
 const workshop=useRef(null);
 useEffect(()=>{
  if(panel!=='hangar')return;
  const id=crypto.randomUUID();
  workshop.current=id;
  history.pushState({...history.state,workshop:id},'');
  const leave=()=>{if(history.state?.workshop!==id)close();};
  window.addEventListener('popstate',leave);
  return ()=>{window.removeEventListener('popstate',leave);workshop.current=null;};
 },[panel]);
 function exitWorkshop(){
  if(workshop.current&&history.state?.workshop===workshop.current)history.back();
  else close();
 }
 const place=panel==='arenaUpgrade'?<VillageUpgradeControl track="arena" playerLevel={effectiveLevel} locale={locale}/>:
  upgradeTrack?<VillageUpgradeControl track={upgradeTrack} playerLevel={effectiveLevel} locale={locale}/>:panel==='arenaInfo'?<section aria-label={words.modes}>
   <h2>{arenaTitle}</h2>
   <p>{words.description}</p>
   <ol>{APPROVED_VILLAGE_TRACKS.arena.labels.map((label,i)=><li key={label}>{words.level} {i+1} · {words.levels[i]||label}{i+1===view.arenaLevel?' · '+words.current:''}</li>)}</ol>
  </section>:
  panel==='assetto'?<ZainoHome locale={locale} playerLevel={effectiveLevel} risorse={collaudo.risorse}/>:panel==='hangar'?<ApprovedHangarPanel locale={locale} onExit={exitWorkshop}/>:panel==='arena'?<ApprovedArenaPanel locale={locale} playerLevel={effectiveLevel} modeActions={modeActions}/>:panel==='shop'?<ApprovedShopVillagePanel playerLevel={effectiveLevel}/>:panel==='album'?<ApprovedMachineAlbum onExitLibrary={close} onRedeemMythic={onRedeemMythic}/>:panel==='maps'?<MapArchive inventory={inventory} onOpenCampaign={onOpenCampaign} onOpenMap={onOpenMap}/>:panel==='campaign'?<ApprovedTerritoryPanel playerLevel={effectiveLevel} order={territoryOrder} onSelectTerritory={setTerritoryOrder} onBattle={setBattleId} onBack={()=>setTerritoryOrder(null)}/>:panel==='events'?<ApprovedDailyMissionsPanel/>:panel==='crypt'?<ApprovedCryptPanel navigation={<HeliosNavigation current="crypt" onTravel={onOpenCampaign} playerLevel={effectiveLevel}/>} onExit={close} onOpenSecret={()=>{setEscalationSeries(null);setPanel('secret');}}/>:panel==='secret'?<ApprovedEscalationPanel seriesId={escalationSeries} onSelectSeries={setEscalationSeries} onBattle={setEscalationBattle}/>:null;
 if(escalationBattle)return <OfficialFleetBattle3D key={escalationBattle.matchId} gameMode="escalation" nickname={nickname} escalationSeriesId={escalationBattle.seriesId} escalationMatchId={escalationBattle.matchId} onExit={()=>{setEscalationBattle(null);window.dispatchEvent(new Event('eclissi-shop-changed'));}}/>;
 if(battleId)return <OfficialFleetBattle3D key={battleId} gameMode="campaign" nickname={nickname} approvedEncounterId={battleId} onExit={()=>{setBattleId(null);window.dispatchEvent(new Event('eclissi-shop-changed'));}}/>;
 if(panel==="crypt")return place;
 return <section className="approved-village-home" aria-label="Villaggio base touch" hidden={outsideBattle}>
  {!onExitCrypt&&<><iframe ref={frame} className="approved-village-city" title="Cittadella tridimensionale" src={cityPath+'?embedded=1&lang='+encodeURIComponent(initialLocale.current)}/>
  {!panel&&<HomeMapPull image={cityPath.replace("helios-home.html","helios-map-original.png")} onCampaign={onOpenCampaign} onArchive={()=>setPanel("maps")} renderMap={collaudo.renderMap}>{()=><div className="approved-village-hud helios-profile-layout">
   <header className="helios-profile" aria-label="Profilo del giocatore">
    <HomePilotMark nickname={nickname} level={effectiveLevel} xp={progress.xp} threshold={progress.nextXp} onClick={onOpenProgression}/>
   </header>
    <nav className="helios-actions" aria-label="Comandi della Home">
     <button type="button" aria-label={bayText.bag} title={bayText.bag} aria-haspopup="dialog" className="collaudo2040-zaino" onClick={()=>setPanel('assetto')}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6V5a4 4 0 0 1 8 0v1M6 20v-9a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M6 13h12M9 16v4m-6-6v4m18-4v4"/></svg>
     </button>
     <span className="helios-repair-badge" role="img" aria-label={repairLabel} title={repairLabel}>
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 5a5 5 0 0 1-6 7L6 20a2 2 0 0 1-3-3l8-8a5 5 0 0 1 7-6l-3.5 3.5 3 3L21 6Z"/></svg>
      <span>{repair.units}/{APPROVED_REPAIR_UNIT_CAP}</span>{repair.bonus>0&&<small>+{repair.bonus}</small>}
     </span>
     <button className="helios-settings" onClick={onOpenSettings} aria-label="Impostazioni"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m9 3 1-1h4l1 3 2 1 3-.4 2 3-2 2v3l1.8 2-2 3-3-.5-2 1-1 2.9h-4l-1-2.6-2-1-3 .4-2-3 1.8-2.2v-2.8L2 9l2-3 3 .5 2-1z"/><circle cx="12" cy="12" r="3.1"/></svg></button>
    </nav>
  </div>}</HomeMapPull>}</>}
  {collaudo.dialoghi}
  {settlementNotice&&<p role="alert">{settlementNotice}<button onClick={recoverPending}>Riprova salvataggio</button></p>}
  {panel&&<div className="approved-village-panel" role="dialog" aria-modal="true" aria-label={heading} lang={arenaPanel?words.lang:undefined}>
   <div className="approved-village-panel-head">{panel==='hangar'?
    <button type="button" onClick={exitWorkshop} aria-label={words.returnVillage} title={words.returnVillage}>
     <svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/>
     </svg>
    </button>:<><b>{heading}</b><button onClick={close} aria-label={arenaPanel?words.returnVillage:"Torna al villaggio"}>{arenaPanel?words.close:"Chiudi"}</button></>}</div>
   <HeliosNavigation locale={locale} current={panel} onTravel={onOpenCampaign} playerLevel={effectiveLevel}/>
   <div className="approved-village-panel-scroll">{place}{panel==='shop'&&<button onClick={onOpenShop}>Apri negozio</button>}</div>
  </div>}
 </section>;
}
