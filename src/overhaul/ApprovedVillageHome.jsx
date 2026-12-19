import {ShopTrialRoom,ShopLesson,shopWords,shopBackdrop} from './ShopTrialRoom.jsx';
import {prepareBuilding} from './arenaRestoration.js';
import {cryptTrial,restorationTrial,arenaTrial,shopTrial,resetShopTrial} from './arenaTrial.js';
import {hangarText} from './hangarText.js';
import {arenaText} from './arenaText.js';
import React,{useEffect,useRef,useState} from 'react';
import {VillageUpgradeControl,ApprovedAssettoPanel,ApprovedHangarPanel,ApprovedArenaPanel,ApprovedMachineAlbum,ApprovedDailyMissionsPanel,useApprovedVillageInventory} from './VillagePanels.jsx';
import {APPROVED_VILLAGE_TRACKS,approvedMapArchive,approvedPlayerProgressView,APPROVED_REPAIR_UNIT_CAP} from './villageProgression.js';
import {APPROVED_MAP_REQUIRED_FRAGMENTS,approvedCompletedMapDetails,approvedTerritoryDiary} from './campaignTreasures.js';
import {APPROVED_TERRITORY_LAYOUTS} from './territoryNavigation.js';
import {APPROVED_STARTER_MOTHER} from './starterMotherData.js';
import {EVENT_HORIZON} from '../fleetNext/officialMotherIds.js';
import ApprovedTerritoryPanel from './ApprovedTerritoryPanel.jsx';
import ApprovedEscalationPanel from './ApprovedEscalationPanel.jsx';
import {approvedCryptView} from './cryptProgression.js';
import {readShipCollection} from '../shipCollection.js';
import {ensureApprovedPlayerProgress} from '../fleetNext/collection.js';
import OfficialFleetBattle3D from '../OfficialFleetBattle3D.jsx';
import {flushApprovedFinishedCampaignResults} from '../shipCampaignRewards.js';
import {MapArchive,Wallet} from './HeliosNavigation.jsx';
import './ApprovedVillageHome.css';
import HomePilotMark,{homeText} from './HomePilotMark.jsx';
import HomeMapPull from './HomeMapPull.jsx';
import {useCampagnaCollaudo} from './CampagnaCollaudo.jsx';
// The real App has one Home entry. Activation remains gated until the actual
// authored village, new map and both unreleased machines have been approved.
const APPROVED_TERRITORY_NAVIGATION_READY=false; // points 4–5 and visual acceptance pending
export const APPROVED_TOUCH_HOME_RELEASE_READY=Boolean(APPROVED_STARTER_MOTHER.playable&&EVENT_HORIZON.releaseReady&&APPROVED_TERRITORY_NAVIGATION_READY);
const ApprovedCryptPanel=React.lazy(()=>import('./ApprovedCryptPanel.jsx'));
const CryptLab=React.lazy(()=>import('./CryptLab.jsx'));
const allowed=new Set(['assetto','album','hangar','arena','arenaInfo','arenaUpgrade','hangarUpgrade','shopUpgrade','shop','events','crypt','maps']);
const labels={assetto:'Zaino',album:'Biblioteca',hangar:'Hangar',arena:'Arena',arenaInfo:'Info Arena',arenaUpgrade:'Migliora Arena',shop:'Shop',events:'Missioni giornaliere',crypt:'Cripta',maps:'Mappe',campaign:'Campagna',secret:'Territorio segreto'};
const cityPath=(import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'world2475/scripts/overhaul/helios-home.html';
// The trial must also work when the city renderer never mounts its buttons.
function TrialBuildingAccess({words,title,level,open,track}){
 const [notice,setNotice]=useState(false);
 const maximum=level>=APPROVED_VILLAGE_TRACKS[track].max;
 const maxLabel=({es:'NV máx',fr:'Niv. max',zh:'满级'})[words.lang]||'LV max';
 return <section className="arena-shortcut" style={{'--arena-valley':'url("'+cityPath.replace('helios-home.html','helios-valley.webp')+'")'}} aria-label={title} lang={words.lang}>
  <button type="button" className="arena-plot" onClick={()=>open(track)} aria-label={words.enter+' · '+title}>
   <img alt="" src={cityPath.replace('helios-home.html','volumi/'+track+'-'+level+'.webp')}/>
  </button>
  <div className="arena-commands">
   <div role="status">{notice?words.max:''}</div>
   <h2>{title}</h2>
   <div className="arena-actions">
    <button className="jade-key info" onClick={()=>open(track+'Info')}>{words.info}</button>
    <button className="jade-key enter" onClick={()=>open(track)}>{words.enter}</button>
    <button className="jade-key up" onClick={()=>maximum?setNotice(true):open(track+'Upgrade')}>{maximum?maxLabel:words.upgrade}</button>
   </div>
  </div>
 </section>;
}
function ZainoHome({playerLevel,risorse,locale}){
 const t=hangarText(locale),kit=homeText(locale).kit;
 const [vista,setVista]=useState('assetto');
 return <section className="helios-zaino" aria-label={kit}>
  <nav className="helios-zaino-viste" aria-label={kit}>
   <button type="button" aria-pressed={vista==='assetto'} onClick={()=>setVista('assetto')}>{t.loadout}</button>
   <button type="button" aria-pressed={vista==='risorse'} onClick={()=>setVista('risorse')}>{t.resources}</button>
  </nav>
  <div hidden={vista!=='assetto'}><ApprovedAssettoPanel locale={locale} playerLevel={playerLevel}/></div>
  {vista==='risorse'&&risorse}
 </section>;
}
export default function ApprovedVillageHome({playerLevel=1,playerXp=0,locale='it',onExitCrypt,nickname='Comandante',modeActions={},onOpenProgression,onOpenCampaign,onOpenMap,onOpenMissions,onOpenCrypt,onOpenSecret,onRedeemMythic,onOpenSettings,cityBattles,onCityBattle,citySuspended=false,outsideBattle=false}){
 const frame=useRef(null),[panel,setPanel]=useState(onExitCrypt?'crypt':null),[territoryOrder,setTerritoryOrder]=useState(null),[battleId,setBattleId]=useState(null),[escalationSeries,setEscalationSeries]=useState(null),[escalationBattle,setEscalationBattle]=useState(null),[settlementNotice,setSettlementNotice]=useState(''),{inventory,view,now}=useApprovedVillageInventory();
 const collaudo=useCampagnaCollaudo({locale,cityBattles,onCityBattle,suspended:citySuspended});
 // Keep the current room mounted beneath Dotazione, including unsaved inspection state.
 const [kit,setKit]=useState(false);
 const kitTrigger=useRef(null);
 const [shortcut,setShortcut]=useState(false);
 const [noScene,setNoScene]=useState(false);
 const trial=arenaTrial||shopTrial;
 const showShortcut=!!trial&&(noScene||shortcut);
 const restoration=useRef(null);
 const buildings=useRef(new Map()),pending=useRef(new Map());
 const previous=useRef(view.village.tracks);
 const official=!trial&&!cryptTrial&&!onExitCrypt;
 function building(id){
  const doc=frame.current?.contentDocument;
  if(!doc)return null;
  if(!buildings.current.has(id)){
   const controller=prepareBuilding(doc,id);
   if(controller)buildings.current.set(id,controller);
  }
  return buildings.current.get(id);
 }
 // Observe only the normalised inventory. Starting a job, opening a panel or
 // loading a save never constitutes a completion. Keep other rooms intact.
 useEffect(()=>{
  if(!official)return;
  const tracks=view.village.tracks;
  for(const id of ['arena','shop','hangar']){
   const before=previous.current[id],after=tracks[id];
   if(after.job||panel===id+'Upgrade'&&after.level<APPROVED_VILLAGE_TRACKS[id].max)
    building(id)?.prime(after.level);
   if(after.level!==before.level){
    pending.current.delete(id);
    if(after.level===before.level+1&&(before.job?.target===after.level||id==='hangar'&&panel==='hangarUpgrade')){
     pending.current.set(id,after.level);
     if(panel===id+'Upgrade')close();
    }
   }
  }
  previous.current=tracks;
  if(panel||kit||collaudo.active||collaudo.inside||citySuspended||outsideBattle)return;
  for(const [id,level] of pending.current){
   pending.current.delete(id);
   building(id)?.play(level);
  }
 },[inventory,now,panel,kit,collaudo.active,collaudo.inside,citySuspended,outsideBattle,official]);
 function finishRestoration(level){
  setShortcut(false);
  close();
  restoration.current?.play(level);
 }
 function checkTrialScene(event){
  if(official)buildings.current.clear();
  if(restorationTrial)restoration.current=prepareBuilding(event.currentTarget.contentDocument,'arena',true);
  const canvas=event.currentTarget.contentDocument?.getElementById('view');
  try{setNoScene(!canvas?.getContext('webgl2'));}catch{setNoScene(true);}
 }
 function toggleKit(){
  if(panel==='assetto'){close();return;}
  kitTrigger.current=document.querySelector('.helios-thread .collaudo2040-zaino');
  setKit(old=>!old);
 }
 useEffect(()=>{
  if(!kit)return;
  const button=kitTrigger.current;
  const escape=e=>{if(e.key==='Escape'&&!e.defaultPrevented)setKit(false);};
  window.addEventListener('keydown',escape);
  return ()=>{window.removeEventListener('keydown',escape);button?.focus({preventScroll:true});};
 },[kit]);
 const repair=view.village.repairs;
 const crypt=approvedCryptView(inventory,readShipCollection(),now),progress=approvedPlayerProgressView(inventory,playerLevel,playerXp,now),effectiveLevel=progress.level;
 useEffect(()=>{try{const r=ensureApprovedPlayerProgress(playerLevel,playerXp);if(r.ok&&!r.alreadyInitialized)window.dispatchEvent(new Event('eclissi-shop-changed'));}catch{setSettlementNotice('Progressione in attesa di salvataggio.');}},[]);
 async function recoverPending(){
  try{const results=await flushApprovedFinishedCampaignResults();setSettlementNotice(results.some(r=>!r.ok)?'Risultato in attesa di salvataggio: riprova.':'');window.dispatchEvent(new Event('eclissi-shop-changed'));}
  catch{setSettlementNotice('Risultato in attesa di salvataggio: riprova.');}
 }
 useEffect(()=>{recoverPending();},[]);
 const words=arenaText(locale);
 const shopCopy=shopTrial&&shopWords(words.lang);
 const inMarket=panel==='shop';
 const shopTitle=words.shop+' · '+words.level+' '+view.shopLevel+'/'+APPROVED_VILLAGE_TRACKS.shop.max;
 const arenaTitle=words.name+' · '+words.level+' '+view.arenaLevel+'/'+APPROVED_VILLAGE_TRACKS.arena.max;
 const upgradeTrack=({hangarUpgrade:'hangar',shopUpgrade:'shop'})[panel];
 const bayText=hangarText(locale),hud=homeText(locale);
 const repairLabel=bayText.units+' · '+repair.units+'/'+APPROVED_REPAIR_UNIT_CAP+(repair.bonus?' (+'+repair.bonus+')':'');
 const arenaPanel=inMarket||!!shopTrial||!!upgradeTrack||['arena','arenaInfo','arenaUpgrade','assetto','hangar'].includes(panel);
 const heading=shopTrial&&panel==='shopInfo'?words.info+' · '+words.shop:inMarket?words.shop:upgradeTrack?words.upgrade+' · '+words[upgradeTrack]:({assetto:hud.kit,hangar:words.hangar,arena:words.name,arenaInfo:words.infoTitle,arenaUpgrade:words.upgradeTitle})[panel]||labels[panel];
 // A new iframe URL would reset the selected building. Live copy travels with village state.
 const initialLocale=useRef(locale);
 const stateRef=useRef(null);
 stateRef.current={shopTrial:!!shopTrial,tracks:view.village.tracks,
  buildingNames:{arena:words.name,command:words.command,hangar:words.hangar,shop:words.shop,challenges:words.challenges,museum:words.museum},
  buildingCaps:{arena:APPROVED_VILLAGE_TRACKS.arena.max,hangar:APPROVED_VILLAGE_TRACKS.hangar.max,shop:APPROVED_VILLAGE_TRACKS.shop.max},
  arenaCopy:{level:words.level,lang:words.lang,name:words.name,title:arenaTitle,info:words.info,enter:words.enter,upgrade:words.upgrade,back:words.back},
  restored:crypt.stations.map(station=>station.restored),beam:crypt.secretTerritoryUnlocked&&!crypt.portalRevealed};
 function sendVillageState(){frame.current?.contentWindow?.postMessage({type:'eclissi:village-state',state:stateRef.current},location.origin);}
 useEffect(()=>{sendVillageState();},[inventory,now,locale]);
 const openCampaign=()=>{setTerritoryOrder(null);setPanel('campaign');};
 function close(){if(onExitCrypt){onExitCrypt();return;}setPanel(null);frame.current?.contentWindow?.postMessage({type:'eclissi:close-building'},window.location.origin);}
 useEffect(()=>{
  let photo,entry=0;
  function workshopPhoto(){
   if(!photo){
    photo=new Image();
    photo.src=new URL('./officina.webp',import.meta.url).href;
   }
   return photo;
  }
  const receive=async event=>{
  if(event.origin!==window.location.origin||event.source!==frame.current?.contentWindow)return;
  if(event.data?.type==='eclissi:shop-selection'){
   entry++;
   if(event.data.selected&&!trial)marketPhoto();
   return;
  }
  if(event.data?.type==='eclissi:hangar-selection'){
   entry++;
   if(event.data.selected&&!arenaTrial)workshopPhoto();
   return;
  }
  if(event.data?.type==='eclissi:village-ready'){sendVillageState();return;}
  if(event.data?.type!=='eclissi:open-building')return;
  if(cryptTrial&&event.data.building!=='crypt')return;
  if(shopTrial?!['shop','shopUpgrade','shopInfo'].includes(event.data.building):!allowed.has(event.data.building))return;
  if(restorationTrial&&restoration.current?.busy&&event.data.building==='arenaUpgrade')return;
  if(event.data.building.endsWith('Upgrade')&&buildings.current.get(event.data.building.slice(0,-7))?.busy)return;
  if(arenaTrial&&!['arena','arenaUpgrade','arenaInfo'].includes(event.data.building))return;
  const request=++entry;
  if(event.data.building==='shop'){
   await prepareMarket();
   if(request!==entry||frame.current?.inert)return;
  }
  if(event.data.building==='hangar'){
   // Keep the selected exterior visible until the actual door texture is ready.
   try{await workshopPhoto().decode();}
   catch{photo=null;return;}
   const city=frame.current;
   if(request!==entry||!city||city.inert||!city.contentDocument?.querySelector('[data-edificio-home="hangar"][aria-pressed="true"]'))return;
   city.contentDocument.getElementById('overview')?.click();
  }
  setPanel(event.data.building);
 };window.addEventListener('message',receive);return()=>{entry++;window.removeEventListener('message',receive);};},[]);
 // Give each immersive room a single Back step, below any Helios consultation.
 const marketImage=useRef(null);
 function marketPhoto(){
  if(!marketImage.current){
   const img=new Image();
   marketImage.current=img;
   img.src=shopBackdrop;
  }
  return marketImage.current;
 }
 async function prepareMarket(){
  const img=marketPhoto();
  if(img.complete&&!img.naturalWidth)img.src=shopBackdrop;
  try{await img.decode?.()}catch{/* Retain access to the counter on a failed image request. */}
 }
 useEffect(()=>{
  if(shopTrial)marketPhoto();
 },[]);
 const workshop=useRef(null);
 useEffect(()=>{
  if(!inMarket&&panel!=='hangar'&&panel!=='arena')return;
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
 const wallet=<div className="helios-tools"><Wallet inventory={inventory} specialCurrency={progress.specialCurrency}/></div>;
 const place=shopTrial&&['shopInfo','shopUpgrade'].includes(panel)?<ShopLesson key={panel} info={panel==='shopInfo'} words={words} level={effectiveLevel}/>:
  inMarket?<ShopTrialRoom words={words}/>:
  panel==='arenaUpgrade'?<VillageUpgradeControl track="arena" playerLevel={effectiveLevel} onCompleted={restorationTrial?finishRestoration:undefined} locale={locale}/>:
  upgradeTrack?<VillageUpgradeControl track={upgradeTrack} playerLevel={effectiveLevel} locale={locale}/>:panel==='arenaInfo'?<section aria-label={words.modes}>
   <h2>{arenaTitle}</h2>
   <p>{words.description}</p>
   <ol>{APPROVED_VILLAGE_TRACKS.arena.labels.map((label,i)=><li key={label}>{words.level} {i+1} · {words.levels[i]||label}{i+1===view.arenaLevel?' · '+words.current:''}</li>)}</ol>
  </section>:
  panel==='assetto'?<ZainoHome locale={locale} playerLevel={effectiveLevel} risorse={collaudo.risorse}/>:panel==='hangar'?<ApprovedHangarPanel locale={locale} onExit={exitWorkshop}/>:panel==='arena'?<ApprovedArenaPanel locale={locale} modeActions={modeActions}/>:panel==='album'?<ApprovedMachineAlbum onExitLibrary={close} onRedeemMythic={onRedeemMythic}/>:panel==='maps'?<MapArchive inventory={inventory} onOpenCampaign={onOpenCampaign} onOpenMap={onOpenMap}/>:panel==='campaign'?<ApprovedTerritoryPanel playerLevel={effectiveLevel} order={territoryOrder} onSelectTerritory={setTerritoryOrder} onBattle={setBattleId} onBack={()=>setTerritoryOrder(null)}/>:panel==='events'?<ApprovedDailyMissionsPanel/>:panel==='secret'?<ApprovedEscalationPanel seriesId={escalationSeries} onSelectSeries={setEscalationSeries} onBattle={setEscalationBattle}/>:null;
 if(escalationBattle)return <OfficialFleetBattle3D key={escalationBattle.matchId} gameMode="escalation" nickname={nickname} escalationSeriesId={escalationBattle.seriesId} escalationMatchId={escalationBattle.matchId} onExit={()=>{setEscalationBattle(null);window.dispatchEvent(new Event('eclissi-shop-changed'));}}/>;
 if(battleId)return <OfficialFleetBattle3D key={battleId} gameMode="campaign" nickname={nickname} approvedEncounterId={battleId} onExit={()=>{setBattleId(null);window.dispatchEvent(new Event('eclissi-shop-changed'));}}/>;
 const exterior=!trial&&!panel&&!kit&&!collaudo.inside&&!citySuspended;
 return <section className="approved-village-home" aria-label="Villaggio base touch" hidden={outsideBattle}>
  {trial&&!panel&&!kit&&<div className="arena-trial">
   <span>{shopTrial?shopCopy.trial:restorationTrial?({it:'Restauro · Prova gratuita',en:'Restoration · Free trial',de:'Ausbau · Kostenlos',es:'Restauración · Gratis',fr:'Restauration · Gratuit',zh:'修复 · 免费试玩'})[words.lang]:({it:'Prova Arena · Migliorie istantanee',en:'Arena trial · Instant upgrades',de:'Arena-Test · Sofortausbau',es:'Prueba de Arena · Mejora inmediata',fr:'Essai Arène · Améliorations immédiates',zh:'竞技场试玩 · 即时升级'})[words.lang]}</span>
   {!noScene&&<button type="button" aria-expanded={shortcut} onClick={()=>setShortcut(v=>!v)}>{shortcut?words.back:shopTrial?words.shop:words.name}</button>}
   <button type="button" className="trial-reset" onClick={()=>{if(shopTrial)resetShopTrial();location.reload()}}>{({it:'Ricomincia',en:'Reset',de:'Neustart',es:'Reiniciar',fr:'Recommencer',zh:'重置'})[words.lang]}</button>
  </div>}
  {showShortcut&&!panel&&!kit&&<TrialBuildingAccess track={shopTrial?'shop':'arena'} words={words} title={shopTrial?shopTitle:arenaTitle} level={shopTrial?view.shopLevel:view.arenaLevel} open={async id=>{if(id==='shop'){await prepareMarket();}setPanel(id)}}/>}
  {!onExitCrypt&&<iframe ref={frame} onLoad={checkTrialScene} inert={!!panel||!!collaudo.active||kit||showShortcut||noScene} data-away={!!panel||!!collaudo.active||showShortcut} className="approved-village-city" title="Cittadella tridimensionale" src={cityPath+'?embedded=1&lang='+encodeURIComponent(initialLocale.current)+(restorationTrial?'&restorationTrial=1':shopTrial?'&shopTrial=1':'')}/>}
  {!citySuspended&&<HomeMapPull exterior={exterior} text={hud} image={cityPath.replace("helios-home.html","helios-map-original.png")} onCampaign={onOpenCampaign} renderMap={collaudo.renderMap}>
   <HomePilotMark nickname={nickname} level={effectiveLevel} xp={progress.xp} threshold={progress.nextXp}
    levelLabel={words.level} text={hud} units={bayText.units} repair={repair} cap={APPROVED_REPAIR_UNIT_CAP}
    repairLabel={repairLabel} onClick={onOpenProgression} onKit={toggleKit} onSettings={onOpenSettings}/>
  </HomeMapPull>}
  <div inert={kit}>{collaudo.dialoghi}</div>
  {settlementNotice&&<p role="alert">{settlementNotice}<button onClick={recoverPending}>Riprova salvataggio</button></p>}
  {cryptTrial&&<React.Suspense fallback={null}><CryptLab frame={frame} words={words} noScene={noScene}
   inside={panel==='crypt'} hidden={kit||collaudo.active||citySuspended} enter={()=>setPanel('crypt')} close={close} cityPath={cityPath}/></React.Suspense>}
  {!trial&&!cryptTrial&&(panel==='crypt'||(noScene&&!panel))&&
   <React.Suspense fallback={<span className="crypt-loading"/>}>
    <ApprovedCryptPanel words={words} noScene={noScene} inside={panel==='crypt'} cityPath={cityPath}
     hidden={kit||collaudo.active||citySuspended} enter={()=>setPanel('crypt')} close={close}
     onOpenSecret={()=>{setEscalationSeries(null);setPanel('secret');}}/>
   </React.Suspense>}
  {panel&&panel!=='crypt'&&<div className="thread-interior" inert={kit}>
   <div className="approved-village-panel" role="dialog" aria-modal="true" aria-label={heading} lang={arenaPanel?words.lang:undefined}>
   <div className="approved-village-panel-head">{inMarket||panel==='hangar'||panel==='arena'?
    <button type="button" onClick={exitWorkshop} aria-label={words.returnVillage} title={words.returnVillage}>
     <svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/>
     </svg>
    </button>:<><b>{heading}</b><button onClick={close} aria-label={arenaPanel?words.returnVillage:"Torna al villaggio"}>{arenaPanel?words.close:"Chiudi"}</button></>}</div>
   {!inMarket&&panel!=='arena'&&wallet}
   <div className="approved-village-panel-scroll">{place}</div>
   </div>
  </div>}
  {kit&&<div className="thread-interior thread-kit">
   <div className="approved-village-panel" role="dialog" aria-label={hud.kit} lang={words.lang}>
    <div className="approved-village-panel-head"><b>{hud.kit}</b>
     <button autoFocus onClick={()=>setKit(false)}>{words.close}</button>
    </div>
    {wallet}
    <div className="approved-village-panel-scroll">
     <ZainoHome locale={locale} playerLevel={effectiveLevel} risorse={collaudo.risorse}/>
    </div>
   </div>
  </div>}
 </section>;
}
