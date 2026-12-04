import React,{useEffect,useMemo,useRef,useState} from 'react';
import Village3D from './Village3D.jsx';
import Region3D from './Region3D.jsx';
import ProgressionHub from './ProgressionHub.jsx';
import ProgressionCommandCenter,{STAR_OBJECTIVE_LABELS} from './ProgressionCommandCenter.jsx';
import {normalizeCampaignStars} from './progressionStars.js';
import OfficialFleetBattle3D from '../OfficialFleetBattle3D.jsx';
import Fleet3DModelSlot from '../Fleet3DModelSlot.jsx';
import {readFleetInventory,writeFleetInventory,claimFleetReward,FLEET_INVENTORY_KEY} from '../fleetNext/collection.js';
import * as ShipCollection from '../shipCollection.js';
import {readShipCollection,writeShipCollection,equipShipCards} from '../shipCollection.js';
import * as ShipCore from '../fleetNext/shipCore.js';
import {STARTER_MOTHERS} from './starterMotherData.js';
import {starterMotherBattleArt} from './starterMotherArt.js';
import {readSupportCollection,writeSupportCollection,equipSupportInstance,SUPPORT_COLLECTION_KEY} from '../fleetNext/supportCollection.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {readNextDeckSelection,saveNextDeckSelection,NEXT_DECK_STORAGE_KEY} from '../fleetNext/nextDeckLoadout.js';
import {combatLevelForRarity} from '../fleetNext/shipRarity.js';
import {readProgression,writeProgression,normalizeProgression,regionUnlocked,OVERHAUL_PROGRESSION_KEY,progressView,beginProgressionBattle,confirmProgressionBattle,completeProgressionBattle,abandonProgressionBattle,adoptExistingStarter,chooseStarterMother,claimRegionChest,claimBossCard} from './progressionState.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {setCardTextLocale} from '../cardTextLocale.js';
import {hapticsEnabled,setHapticsEnabled} from '../weaponHaptics.js';
import {validateOfficialDeck} from './starterDecks.js';
import {machineEvolutionAvailability,evolveMachineWithCredits} from './progressionMachineEvolution.js';
import {setMuteSFX} from '../audio.js';
import './OverhaulGameShell.css';
const getJson=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}};
const selectedMother=()=>{const s=readShipCollection();return s.cards.find(c=>c.instanceId===s.loadout[0])||s.cards[0];};
const legacy=()=>{
 const oldPortal=Number(localStorage.getItem('eclissi_max_planet')||localStorage.getItem('eclissi_max_unlocked_planet')||1);
 const oldLevels=getJson('eclissi_unlocked_levels',{'1':1});
 const stars={...getJson('eclissi_campaign_stars',{})};
 let highest=1,lastPortal=1;
 for(const p of PHASE16A_CAMPAIGN_PLANETS){
  if(p.id<=oldPortal)lastPortal=p.id;
  const n=Math.max(1,Math.min(11,Number(oldLevels[p.id])||1));
  if(p.id<=oldPortal||Object.hasOwn(oldLevels,p.id))highest=Math.max(highest,(p.order-1)*10+Math.min(10,n));
  for(let i=1;i<n;i++)if(!stars['P'+p.id+'_L'+i])stars['P'+p.id+'_L'+i]=[true,false,false];
 }
 return {legacyLevel:Number(localStorage.getItem('eclissi_level')||1),legacyLevelXp:Number(localStorage.getItem('eclissi_xp')||0),legacyCampaignStars:stars,legacyUnlockedPlanet:lastPortal,legacyHighestSector:highest};
};
function initialProgress(){
 const old=legacy(),previous=getJson(OVERHAUL_PROGRESSION_KEY,null);
 let s=readProgression(localStorage,{legacy:old});
 if(previous&&!previous.campaignStars){
  const historical=normalizeCampaignStars(old.legacyCampaignStars,s.campaignWins);
  const merged={...s.campaignStars};
  for(const [key,flags] of Object.entries(historical))merged[key]=flags.map((v,i)=>v||merged[key]?.[i]===true);
  s=normalizeProgression({...s,campaignStars:merged});
 }
 const ships=readShipCollection();
 // Legacy owners retain a real existing fleet. A fresh account with no
 // collection must select exactly one of the three new starters.
 if(ships.cards.length&&!s.starterMotherChoice)s={...s,starterMotherChoice:'existing'};
 if(!ships.cards.length&&s.starterMotherChoice==='existing')s={...s,starterMotherChoice:null};
 if(s.starterMotherChoice&&!s.starterChoice){const adopted=adoptExistingStarter(s,readNextDeckSelection(),readFleetInventory());if(adopted.ok)s=adopted.state;}
 if(s.activeBattle){const recovery=abandonProgressionBattle(s,s.activeBattle.token);if(recovery.ok)s=recovery.state;}
 return s;
}
const starterMothers=()=>STARTER_MOTHERS.map(m=>({...m,shipId:m.id,elementLabel:m.elementIt,roleLabel:m.roleIt,
 visual:starterMotherBattleArt(m.id,'front'),
 stats:{HP:m.maxHp,Attacco:m.attackPower,'Difesa %':m.defensePercent,'Colpo rapido':m.quickDamage,'Colpo pesante':m.heavyDamage}
}));
function shipDisplay(collection,inventory,level){return collection.cards.map(m=>({...m,evolution:machineEvolutionAvailability('mother',collection,inventory,m.instanceId,level),name:ShipCore.getShipDefinition(m.shipId)?.nome||m.shipId,visual:starterMotherBattleArt(m.shipId,'front'),equipped:collection.loadout[0]===m.instanceId}));}
function supportDisplay(collection,inventory,level){return collection.owned.map(s=>({...s,evolution:machineEvolutionAvailability('support',collection,inventory,s.instanceId,level),name:supportDefinition(s.supportId)?.name||s.supportId,unlockedSlots:collection.unlockedSlots,equippedSlot:collection.equipped.indexOf(s.instanceId)}));}

function machinePreview({kind,model}){
 const support=kind==='support'?supportDefinition(model.supportId):null;
 const id=kind==='mother'?model.shipId:(support?.shipModelId||support?.originShipId||model.shipModelId);
 const art=kind==='mother'?model.visual||model.art: support?.visual;
 return id?<div className="og-machine"><Fleet3DModelSlot kind={kind} id={id} rarity={model.rarita} side="enemy" name={model.name||id} art={art} detail/></div>:null;
}
function GameShell({nickname='Pilota',lang='en'}){
 const [state,setState]=useState(initialProgress),stateRef=useRef(state);stateRef.current=state;
 const [inventory,setInventory]=useState(readFleetInventory),[deck,setDeck]=useState(()=>readNextDeckSelection()||[]);
 const [ships,setShips]=useState(readShipCollection),[supports,setSupports]=useState(readSupportCollection);
 const [avatar,setAvatar]=useState(()=>localStorage.getItem('eclissi_avatar_3d')==='female'?'female':'male');
 const [page,setPage]=useState('village'),[region,setRegion]=useState(1),[hub,setHub]=useState('hangar'),[battleInfo,setBattleInfo]=useState(null),[notice,setNotice]=useState(''),[settings,setSettings]=useState(false),[starCelebration,setStarCelebration]=useState(null),[arenaFocus,setArenaFocus]=useState('weekly');
 const [language,setLanguage]=useState(()=>localStorage.getItem('eclissi_lang')||lang||'en'),[mute,setMute]=useState(()=>localStorage.getItem('eclissi_muted_sfx')==='true'),[haptics,setHaptics]=useState(hapticsEnabled);
 const committingRef=useRef(false),battleRef=useRef(null),[now,setNow]=useState(Date.now()),[saving,setSaving]=useState(false);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{if(!starCelebration)return;const timer=setTimeout(()=>setStarCelebration(null),5500);return()=>clearTimeout(timer);},[starCelebration]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(timer);},[notice]);
 useEffect(()=>{setCardTextLocale(language);localStorage.setItem('eclissi_lang',language);},[language]);
 useEffect(()=>{setMuteSFX(mute);localStorage.setItem('eclissi_muted_sfx',String(mute));},[mute]);
 useEffect(()=>{localStorage.setItem('eclissi_avatar_3d',avatar);},[avatar]);
 function saveState(next){const safe=writeProgression(next);stateRef.current=safe;setState(safe);return safe;}
 function refresh(){setInventory(readFleetInventory());setDeck(readNextDeckSelection()||[]);setShips(readShipCollection());setSupports(readSupportCollection());}
 useEffect(()=>{try{saveState(stateRef.current);}catch(e){setNotice(e.message);}},[]);
 const view=progressView(state,now);
 useEffect(()=>{
  if(state.repair&&!view.repair||state.daily.day!==view.daily.day){
   try{saveState(normalizeProgression(stateRef.current,now));}catch(e){setNotice(e.message);}
  }
 },[now]);
 const stars=useMemo(()=>Object.fromEntries(Object.entries(state.campaignStars||{}).map(([k,v])=>{const [p,l]=k.split(':');return ['P'+p+'_L'+l,v];})),[state.campaignStars]);
 const unlockedLevel=Array.from({length:10},(_,i)=>i+1).find(i=>!state.campaignWins[region+':'+i])||11;
 function saveDeck(next,inv=readFleetInventory()){const m=selectedMother();const result=saveNextDeckSelection(inv,m.shipId,combatLevelForRarity(m.shipId,m.rarita),next);if(!result.ok)throw Error(result.reason);setDeck(result.deck);}
 function onCommit(result){
  if(!result.ok||committingRef.current)return false;
  committingRef.current=true;setSaving(true);
  const keys=[FLEET_INVENTORY_KEY,NEXT_DECK_STORAGE_KEY,OVERHAUL_PROGRESSION_KEY],raw=keys.map(k=>localStorage.getItem(k));
  try{
   const oldChoice=stateRef.current.starterChoice;
   const inv=result.inventory?writeFleetInventory(result.inventory):readFleetInventory();
   if(!oldChoice&&result.state?.starterChoice&&result.deck)saveDeck(result.deck,inv);
   if(result.state)saveState(result.state);
   setInventory(inv);setNotice('Operazione completata');return true;
  }catch(e){
   // Restore exact previous snapshots if a multi-key local write fails.
   // No data is overwritten on a normal read, and no reward is granted twice.
   try{keys.forEach((k,i)=>{if(raw[i]===null)localStorage.removeItem(k);else localStorage.setItem(k,raw[i]);});refresh();}catch{}
   setNotice(e.message);return false;
  }finally{committingRef.current=false;setSaving(false);}
 }
 function pickMother(id){
  if(committingRef.current)return;
  const choice=chooseStarterMother(stateRef.current,id);if(!choice.ok){setNotice(choice.reason);return;}
  if(typeof ShipCollection.selectStarterMother!=='function'){setNotice('Selezione Madre non disponibile');return;}
  committingRef.current=true;
  const old=localStorage.getItem(ShipCollection.SHIP_COLLECTION_KEY);
  try{
   const selection=ShipCollection.selectStarterMother(readShipCollection(),id);
   const stored=writeShipCollection(selection.collection||selection);
   saveState(choice.state);setShips(stored);setNotice('Madre assegnata');
  }catch(e){
   try{if(old===null)localStorage.removeItem(ShipCollection.SHIP_COLLECTION_KEY);else localStorage.setItem(ShipCollection.SHIP_COLLECTION_KEY,old);}catch{}
   setNotice(e.message);
  }finally{committingRef.current=false;}
 }
 function evolveMachine(kind,id){
  if(committingRef.current)return false;
  const collection=kind==='mother'?readShipCollection():readSupportCollection();
  const r=evolveMachineWithCredits(kind,collection,readFleetInventory(),id,progressView(stateRef.current).level);
  if(!r.ok){setNotice(r.reason);return false;}
  committingRef.current=true;
  const key=kind==='mother'?ShipCollection.SHIP_COLLECTION_KEY:SUPPORT_COLLECTION_KEY;
  const old=localStorage.getItem(key),oldInv=localStorage.getItem(FLEET_INVENTORY_KEY);
  try{
   const stored=(kind==='mother'?writeShipCollection:writeSupportCollection)(r.collection);
   const inv=writeFleetInventory(r.inventory);
   if(kind==='mother')setShips(stored);else setSupports(stored);
   setInventory(inv);setNotice('Evoluzione '+r.next+' ottenuta');return true;
  }catch(e){
   try{old===null?localStorage.removeItem(key):localStorage.setItem(key,old);oldInv===null?localStorage.removeItem(FLEET_INVENTORY_KEY):localStorage.setItem(FLEET_INVENTORY_KEY,oldInv);refresh();}catch{}
   setNotice(e.message);return false;
  }finally{committingRef.current=false;}
 }
 function begin(mode,sector=null,competition=null){if(battleRef.current)return;try{const mother=selectedMother();if(!mother){setNotice('Seleziona una Macchina Madre');return;}const deckError=validateOfficialDeck(readNextDeckSelection(),{owned:readFleetInventory().owned});if(deckError){setNotice(deckError+' Modifica il mazzo nell’Hangar.');return;}const r=beginProgressionBattle(stateRef.current,{mode,motherId:mother.shipId,planetId:sector?.planetId,sectorLevel:sector?.sectorLevel,competition});if(!r.ok){setNotice(r.reason);return;}saveState(r.state);const info={mode,token:r.token,sector,competition,returnPage:page};battleRef.current=info;setBattleInfo(info);setPage('battle');setNotice('');}catch(e){setNotice(e.message);}}
 function ready(){const info=battleRef.current;if(!info)return;const r=confirmProgressionBattle(stateRef.current,info.token);if(r.ok)saveState(r.state);}
 function result(winner,meta){const info=battleRef.current;if(!info)return;const r=completeProgressionBattle(stateRef.current,info.token,{winner,telemetry:{...meta,...meta?.matchStats}});if(!r.ok){if(stateRef.current.settled.includes(info.token))return;throw Error(r.reason);}let progressed=r.state,inv=readFleetInventory();if(r.creditsEarned>0){const reward=claimFleetReward(inv,'progression:'+info.token,r.creditsEarned);if(reward.ok)inv=writeFleetInventory(reward.inventory);}if(r.bossVictory){const reward=claimBossCard(progressed,inv,r.bossVictory);if(reward.ok){progressed=reward.state;inv=writeFleetInventory(reward.inventory);}}saveState(progressed);
 if(r.starDelta?.count>0)setStarCelebration({...r.starDelta,nonce:Date.now()});
 setNotice('+'+r.xpEarned+' XP · +'+r.creditsEarned+' crediti'+(r.starDelta?.count?' · +'+r.starDelta.count+' ★':''));
 refresh();
 }
 function exitBattle(){const info=battleRef.current;const active=stateRef.current.activeBattle;if(active&&info&&active.token===info.token){const r=abandonProgressionBattle(stateRef.current,info.token);if(r.ok)saveState(r.state);}battleRef.current=null;setBattleInfo(null);refresh();setPage(info?.returnPage==='region'?'region':info?.returnPage==='arena'?'arena':'village');}
 function navigate(id){if(id==='arena'){setArenaFocus('weekly');setPage('arena');return;}if(id==='command'){refresh();setPage('command');return;}setHub(id==='shop'?'shop':id==='challenges'?'daily':'hangar');refresh();setPage('hub');}
 function enterRegion(p){
  if(!regionUnlocked(stateRef.current,p)){setNotice('Portale bloccato: sconfiggi il boss precedente');return;}
  setRegion(p);setPage('region');
 }
 const hubProps={state,inventory,deck,mothers:shipDisplay(ships,inventory,view.level),supports:supportDisplay(supports,inventory,view.level),onEvolveMachine:evolveMachine,starterMothers:starterMothers(),onChooseMother:pickMother,onCommit,onSaveDeck:d=>{try{saveDeck(d);}catch(e){setNotice(e.message);}},onEquipMother:id=>{try{setShips(writeShipCollection(equipShipCards(readShipCollection(),[id])));}catch(e){setNotice(e.message);}},onEquipSupport:(id,slot)=>{try{setSupports(writeSupportCollection(equipSupportInstance(readSupportCollection(),slot,id)));}catch(e){setNotice(e.message);}},renderMachine:machinePreview,onBack:()=>setPage('village'),initialTab:hub};
 if(page==='battle'&&battleInfo){const s=battleInfo.sector;return <div className="og-battle"><OfficialFleetBattle3D key={battleInfo.token} nickname={nickname} opponentNickname={battleInfo.mode==='pvp'?(battleInfo.competition==='daily'?'CPU · Sfida del giorno':'CPU · Sfida simulata'):''} gameMode={battleInfo.mode} sectorNumber={s?.globalSector||Math.max(1,Math.min(120,view.level))} bossPlanetId={s?.planetId??null} bossSectorLevel={s?.sectorLevel??null} displaySector={s?'Regione '+s.planetId+' · '+s.sectorLevel:battleInfo.competition==='daily'?'Sfida del giorno':''} onBattleReady={ready} onResult={result} onExit={exitBattle}/></div>}
 return <main className="overhaul-game-shell">
  <div className="og-top"><strong>{nickname}</strong><span>LV {view.level} · {state.xp} XP</span><span>Integrità {view.integrity}/{view.capacity}{view.repair?' · riparazione':''}</span><span>◈ {inventory.credits||0}</span><button onClick={()=>setSettings(true)} aria-label="Impostazioni">⚙</button></div>
  {!state.starterMotherChoice||!state.starterChoice||page==='hub'?<ProgressionHub key={!state.starterMotherChoice?'mother-starter':!state.starterChoice?'starter':hub} {...hubProps}/>:page==='region'?<Region3D planetId={region} avatar={avatar} unlockedLevel={unlockedLevel} stars={stars} starCelebration={starCelebration} starObjectives={()=>STAR_OBJECTIVE_LABELS} isChestClaimed={s=>state.claimed.includes('chest:'+s.planetId+':'+s.sectorLevel)} onBattle={s=>begin('adventure',s)} onOpenChest={s=>{const r=claimRegionChest(stateRef.current,readFleetInventory(),s);if(r.ok)onCommit(r);else setNotice(r.reason);}} onBack={()=>setPage('village')}/>:page==='command'?<ProgressionCommandCenter state={state} inventory={inventory} nickname={nickname} starCelebration={starCelebration} onCommit={onCommit} onBack={()=>setPage('village')} onEnterRegion={enterRegion} onChallenge={kind=>{setArenaFocus(kind);setPage('arena');}}/>:page==='arena'?<div className="og-arena"><h1>Arena</h1><p>Duelli contro il computer. Ogni incontro usa una integrità, nessun ingresso in crediti.</p>{view.repair&&<p role="status" className="og-repair-lock">Integrità esaurita · riparazione Madre {view.repair.motherId}: {Math.ceil(view.repairRemainingMs/1000)} s</p>}<article className={'og-arena-mode '+(arenaFocus==='weekly'?'selected':'')}><h2>PvP settimanale</h2><small>Classifica locale simulata · {view.competition.weeklyRecord.points} punti</small><button disabled={view.integrity<1||!!view.repair} onClick={()=>begin('pvp',null,'weekly')}>Sfida PvP simulata</button></article><article className={'og-arena-mode '+(arenaFocus==='daily'?'selected':'')}><small>Obiettivo del {view.competition.day}</small><h2>{view.competition.dailyChallenge.name}</h2><p>{view.competition.dailyChallenge.description}</p><small>Miglior risultato {view.competition.dailyRecord.best}/1000 · premi primi 3 a fine giorno</small><button disabled={view.integrity<1||!!view.repair} onClick={()=>begin('pvp',null,'daily')}>Affronta la sfida giornaliera</button></article><button onClick={()=>setPage('command')}>Classifiche al Centro Comando</button><button disabled title="Modalità in revisione; nessuna puntata reale">Scommesse virtuali · bilanciamento in corso</button><button onClick={()=>setPage('village')}>Torna al villaggio</button></div>:<Village3D nickname={nickname} avatar={avatar} onAvatarChange={setAvatar} maxUnlockedPlanet={view.lastUnlockedPlanet} xp={state.xp} unlockedPlanetIds={view.unlockedPlanetIds} portalPreviousBoss={view.portalPreviousBoss} onNavigate={navigate} onEnterRegion={enterRegion}/>}
  {notice&&<div role="status" className="og-notice" onClick={()=>setNotice('')}>{notice} <button aria-label="Chiudi">×</button></div>}
  {settings&&<div className="og-settings" role="dialog" aria-label="Impostazioni"><h2>Impostazioni</h2><label>Lingua carte <select value={language} onChange={e=>setLanguage(e.target.value)}><option value="it">Italiano</option><option value="en">English</option>{!['it','en'].includes(language)&&<option value={language}>{language} · testi carte in English</option>}</select></label><label><input type="checkbox" checked={!mute} onChange={e=>setMute(!e.target.checked)}/> Audio effetti</label><label><input type="checkbox" checked={haptics} onChange={e=>setHaptics(setHapticsEnabled(e.target.checked))}/> Vibrazione</label><button onClick={()=>setSettings(false)}>Chiudi</button></div>}
 </main>
}

class ProgressionSaveBoundary extends React.Component{
 constructor(props){super(props);this.state={error:null};}
 static getDerivedStateFromError(error){return {error};}
 render(){if(this.state.error)return <main className="overhaul-game-shell"><section className="og-arena" role="alert"><h1>Salvataggio non disponibile</h1><p>{this.state.error.message}</p><p>I dati esistenti sono conservati. Nessun ripristino automatico.</p><button onClick={()=>window.location.reload()}>Riprova</button></section></main>;return this.props.children;}
}
export default function OverhaulGameShell(props){return <ProgressionSaveBoundary><GameShell {...props}/></ProgressionSaveBoundary>;}
