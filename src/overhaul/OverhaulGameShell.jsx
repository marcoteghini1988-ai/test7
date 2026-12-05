import React,{useEffect,useMemo,useRef,useState} from 'react';
import Village3D from './Village3D.jsx';
import Region3D from './Region3D.jsx';
import WorldInterior from './WorldInterior.jsx';
import {HangarScene} from './HangarPrototype.jsx';
import ProgressionHub,{CardTile} from './ProgressionHub.jsx';
import ProgressionRewardAnimation,{rewardCue} from './ProgressionRewardAnimation.jsx';
import {rewardPresentation} from './progressionRewardPresentation.js';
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
import {supportDefinition,SUPPORT_CATALOG} from '../fleetNext/supportCatalog.js';
import {readNextDeckSelection,saveNextDeckSelection,NEXT_DECK_STORAGE_KEY} from '../fleetNext/nextDeckLoadout.js';
import {combatLevelForRarity} from '../fleetNext/shipRarity.js';
import {readProgression,writeProgression,normalizeProgression,regionUnlocked,OVERHAUL_PROGRESSION_KEY,progressView,beginProgressionBattle,confirmProgressionBattle,completeProgressionBattle,abandonProgressionBattle,adoptExistingStarter,chooseStarterMother,claimRegionChest,claimBossCard} from './progressionState.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {setCardTextLocale} from '../cardTextLocale.js';
import {hapticsEnabled,setHapticsEnabled} from '../weaponHaptics.js';
import {validateOfficialDeck} from './starterDecks.js';
import {machineEvolutionAvailability,evolveMachineWithCredits} from './progressionMachineEvolution.js';
import {setMuteSFX,setMuteBGM,playWorldScene,stopWorldScene} from '../audio.js';
import './OverhaulGameShell.css';
const readReviewFlag=()=>new URLSearchParams(window.location.search).get('review')==='1';
const allPlanetIds=PHASE16A_CAMPAIGN_PLANETS.map(p=>p.id);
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
function initialProgress(review=false){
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
 if(s.activeBattle&&!review){const recovery=abandonProgressionBattle(s,s.activeBattle.token);if(recovery.ok)s=recovery.state;}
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
 const [reviewMode,setReviewMode]=useState(readReviewFlag);
 const [state,setState]=useState(()=>initialProgress(reviewMode)),stateRef=useRef(state);stateRef.current=state;
 const [inventory,setInventory]=useState(readFleetInventory),[deck,setDeck]=useState(()=>readNextDeckSelection()||[]);
 const [ships,setShips]=useState(readShipCollection),[supports,setSupports]=useState(readSupportCollection);
 const [avatar,setAvatar]=useState(()=>localStorage.getItem('eclissi_avatar_3d')==='female'?'female':'male');
 const [page,setPage]=useState('village'),[region,setRegion]=useState(1),[hub,setHub]=useState('hangar'),[battleInfo,setBattleInfo]=useState(null),[notice,setNotice]=useState(''),[settings,setSettings]=useState(false),[starCelebration,setStarCelebration]=useState(null),[arenaFocus,setArenaFocus]=useState('weekly'),[regionReward,setRegionReward]=useState(null);
 const [location,setLocation]=useState('hangar'),[worldModal,setWorldModal]=useState(null),[villageStart,setVillageStart]=useState({x:2.6,z:8.3}),[focusMachine,setFocusMachine]=useState(null);
 const [language,setLanguage]=useState(()=>localStorage.getItem('eclissi_lang')||lang||'en'),[mute,setMute]=useState(()=>localStorage.getItem('eclissi_muted_sfx')==='true'),[muteMusic,setMuteMusic]=useState(()=>localStorage.getItem('eclissi_muted_bgm')==='true'),[haptics,setHaptics]=useState(hapticsEnabled);
 const committingRef=useRef(false),battleRef=useRef(null),regionRewardLock=useRef(false),regionRewardTimer=useRef(null),[now,setNow]=useState(Date.now()),[saving,setSaving]=useState(false);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{if(!starCelebration)return;const timer=setTimeout(()=>setStarCelebration(null),5500);return()=>clearTimeout(timer);},[starCelebration]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(timer);},[notice]);
 useEffect(()=>{setCardTextLocale(language);if(!reviewMode)localStorage.setItem('eclissi_lang',language);},[language,reviewMode]);
 useEffect(()=>{setMuteSFX(mute);},[mute]);
 useEffect(()=>{setMuteBGM(muteMusic);},[muteMusic]);
 useEffect(()=>{if(!reviewMode)localStorage.setItem('eclissi_avatar_3d',avatar);},[avatar,reviewMode]);
 const worldScene=page==='region'?'region:'+region:page==='battle'&&battleInfo?(battleInfo.mode==='pvp'?'pvp':battleInfo.sector?.sectorLevel===10?'boss:'+battleInfo.sector.planetId:'battle'):'village';
 useEffect(()=>{try{playWorldScene(worldScene);}catch{}},[worldScene]);
 useEffect(()=>()=>{try{stopWorldScene();}catch{}clearTimeout(regionRewardTimer.current);},[]);
 function saveState(next,{audio=false}={}){
  if(reviewMode)throw Error('Anteprima: salvataggio disattivato');
  const previous=stateRef.current;
  const safe=writeProgression(next);stateRef.current=safe;setState(safe);
  if(audio&&!previous.repair&&safe.repair)rewardCue('reward:repair-start');
  if(audio&&previous.repair&&!safe.repair)rewardCue('reward:repair-complete');
  return safe;
 }
 function refresh(){setInventory(readFleetInventory());setDeck(readNextDeckSelection()||[]);setShips(readShipCollection());setSupports(readSupportCollection());}
 useEffect(()=>{if(reviewMode)return;try{saveState(stateRef.current);}catch(e){setNotice(e.message);}},[]);
 const view=progressView(state,now);
 useEffect(()=>{
  if(!reviewMode&&(state.repair&&!view.repair||state.daily.day!==view.daily.day)){
   try{saveState(normalizeProgression(stateRef.current,now),{audio:true});}catch(e){setNotice(e.message);}
  }
 },[now]);
 const stars=useMemo(()=>Object.fromEntries(Object.entries(state.campaignStars||{}).map(([k,v])=>{const [p,l]=k.split(':');return ['P'+p+'_L'+l,v];})),[state.campaignStars]);
 const unlockedLevel=Array.from({length:10},(_,i)=>i+1).find(i=>!state.campaignWins[region+':'+i])||11;
 function saveDeck(next,inv=readFleetInventory()){if(reviewMode)throw Error('Anteprima: salvataggio disattivato');const m=selectedMother();const result=saveNextDeckSelection(inv,m.shipId,combatLevelForRarity(m.shipId,m.rarita),next);if(!result.ok)throw Error(result.reason);setDeck(result.deck);}
 function onCommit(result){
  if(reviewMode||!result.ok||committingRef.current)return false;
  committingRef.current=true;setSaving(true);
  const keys=[FLEET_INVENTORY_KEY,NEXT_DECK_STORAGE_KEY,OVERHAUL_PROGRESSION_KEY],raw=keys.map(k=>localStorage.getItem(k));
  try{
   const oldChoice=stateRef.current.starterChoice;
   const inv=result.inventory?writeFleetInventory(result.inventory):readFleetInventory();
   if(!oldChoice&&result.state?.starterChoice&&result.deck)saveDeck(result.deck,inv);
   if(result.state)saveState(result.state,{audio:true});
   setInventory(inv);setNotice('Operazione completata');return true;
  }catch(e){
   // Restore exact previous snapshots if a multi-key local write fails.
   // No data is overwritten on a normal read, and no reward is granted twice.
   try{keys.forEach((k,i)=>{if(raw[i]===null)localStorage.removeItem(k);else localStorage.setItem(k,raw[i]);});refresh();}catch{}
   setNotice(e.message);return false;
  }finally{committingRef.current=false;setSaving(false);}
 }
 function pickMother(id){
  if(reviewMode||committingRef.current)return;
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
  if(reviewMode||committingRef.current)return false;
  if(kind==='mother'&&stateRef.current.repair&&readShipCollection().cards.find(m=>m.instanceId===id)?.shipId===stateRef.current.repair.motherId){setNotice('Completa la riparazione della Madre prima di evolverla');return false;}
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
 function begin(mode,sector=null,competition=null){if(reviewMode){setNotice('Anteprima mappe: nessun combattimento o premio reale');return;}if(battleRef.current)return;try{const mother=selectedMother();if(!mother){setNotice('Seleziona una Macchina Madre');return;}const deckError=validateOfficialDeck(readNextDeckSelection(),{owned:readFleetInventory().owned});if(deckError){setNotice(deckError+' Modifica il mazzo nell’Hangar.');return;}const r=beginProgressionBattle(stateRef.current,{mode,motherId:mother.shipId,motherInstanceId:mother.instanceId,motherRarity:mother.rarita,planetId:sector?.planetId,sectorLevel:sector?.sectorLevel,competition});if(!r.ok){setNotice(r.reason);return;}saveState(r.state);const info={mode,token:r.token,sector,competition,returnPage:page};battleRef.current=info;setBattleInfo(info);setPage('battle');setNotice('');}catch(e){setNotice(e.message);}}
 function ready(){const info=battleRef.current;if(!info)return;const r=confirmProgressionBattle(stateRef.current,info.token);if(r.ok)saveState(r.state);}
 function result(winner,meta){const info=battleRef.current;if(!info)return;const r=completeProgressionBattle(stateRef.current,info.token,{winner,telemetry:{...meta,...meta?.matchStats}});if(!r.ok){if(stateRef.current.settled.includes(info.token))return;throw Error(r.reason);}let progressed=r.state,inv=readFleetInventory();if(r.creditsEarned>0){const reward=claimFleetReward(inv,'progression:'+info.token,r.creditsEarned);if(reward.ok)inv=writeFleetInventory(reward.inventory);}if(r.bossVictory){const reward=claimBossCard(progressed,inv,r.bossVictory);if(reward.ok){progressed=reward.state;inv=writeFleetInventory(reward.inventory);}}saveState(progressed,{audio:true});
 if(r.starDelta?.count>0)setStarCelebration({...r.starDelta,nonce:Date.now()});
 setNotice('+'+r.xpEarned+' XP · +'+r.creditsEarned+' crediti'+(r.starDelta?.count?' · +'+r.starDelta.count+' ★':''));
 refresh();
 }
 function exitBattle(){const info=battleRef.current;const active=stateRef.current.activeBattle;if(active&&info&&active.token===info.token){const r=abandonProgressionBattle(stateRef.current,info.token);if(r.ok)saveState(r.state,{audio:true});}battleRef.current=null;setBattleInfo(null);refresh();setWorldModal(null);setPage(info?.returnPage==='region'?'region':info?.returnPage==='interior'?'interior':'village');}
 function navigate(id,spawn){if(spawn)setVillageStart(spawn);refresh();setLocation(id);setWorldModal(null);setPage('interior');}
 function leaveInterior(){setWorldModal(null);setPage('village');}
 function interactInterior(id){const key=typeof id==='string'?id:id?.id;
  if(key==='exit'){leaveInterior();return;}
  if(location==='arena'){setArenaFocus(key==='arena-daily'?'daily':'weekly');setWorldModal('arena');return;}
  if(location==='command'){setWorldModal('command');return;}
  if(location==='challenges'){setHub('daily');setWorldModal('hub');return;}
  if(location==='shop'){setHub('shop');setWorldModal('hub');return;}
  if(typeof id==='object'&&id?.kind&&id.model){setFocusMachine(id);setWorldModal('machine');return;}
  setHub(key==='deck'?'deck':key==='evolution'?'evolution':key==='album'?'album':'hangar');setWorldModal('hub');
 }
 function enterRegion(p,spawn){
  if(!allPlanetIds.includes(Number(p))||!reviewMode&&!regionUnlocked(stateRef.current,p)){setNotice('Portale bloccato: sconfiggi il boss precedente');return;}
  if(spawn)setVillageStart(spawn);setWorldModal(null);setRegion(Number(p));setPage('region');
 }
 function toggleReview(enabled){
  if(battleRef.current||reviewMode===enabled)return;
  const url=new URL(window.location.href);if(enabled)url.searchParams.set('review','1');else url.searchParams.delete('review');
  window.history.replaceState(window.history.state,'',url.toString());
  clearTimeout(regionRewardTimer.current);regionRewardLock.current=false;setRegionReward(null);setStarCelebration(null);
  setReviewMode(enabled);setWorldModal(null);setPage('village');setNotice('');
  if(!enabled){
   try{const live=initialProgress(false);const safe=writeProgression(live);stateRef.current=safe;setState(safe);refresh();}
   catch(e){setNotice(e.message);}
  }
 }
 function openRegionChest(sector){
  if(reviewMode||regionRewardLock.current)return;
  const before=readFleetInventory(),r=claimRegionChest(stateRef.current,before,sector);
  if(!r.ok){setNotice(r.reason);return;}
  const receipt=rewardPresentation(r,before,{mode:'chest',title:'Forziere · settore '+sector.sectorLevel,sourceId:'region:'+sector.planetId+':'+sector.sectorLevel});
  regionRewardLock.current=true;
  if(!onCommit(r)){regionRewardLock.current=false;return;}
  rewardCue('reward:chest');
  regionRewardTimer.current=setTimeout(()=>setRegionReward(receipt),window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:650);
 }
 const hubProps={state,inventory,deck,mothers:shipDisplay(ships,inventory,view.level).map(m=>view.repair?.motherId===m.shipId&&m.evolution&&!m.evolution.fixed?{...m,evolution:{...m.evolution,ok:false,reason:'Riparazione in corso'}}:m),supports:supportDisplay(supports,inventory,view.level),onEvolveMachine:evolveMachine,starterMothers:starterMothers(),onChooseMother:pickMother,onCommit,onSaveDeck:d=>{try{saveDeck(d);}catch(e){setNotice(e.message);}},onEquipMother:id=>{if(reviewMode)return;try{setShips(writeShipCollection(equipShipCards(readShipCollection(),[id])));}catch(e){setNotice(e.message);}},onEquipSupport:(id,slot)=>{if(reviewMode)return;try{setSupports(writeSupportCollection(equipSupportInstance(readSupportCollection(),slot,id)));}catch(e){setNotice(e.message);}},renderMachine:machinePreview,onBack:()=>setPage('village'),readOnly:reviewMode,initialTab:hub};
 if(page==='battle'&&battleInfo){const s=battleInfo.sector;return <div className="og-battle"><OfficialFleetBattle3D key={battleInfo.token} nickname={nickname} opponentNickname={battleInfo.mode==='pvp'?(battleInfo.competition==='daily'?'CPU · Sfida del giorno':'CPU · Sfida simulata'):''} gameMode={battleInfo.mode} sectorNumber={s?.globalSector||Math.max(1,Math.min(120,view.level))} bossPlanetId={s?.planetId??null} bossSectorLevel={s?.sectorLevel??null} displaySector={s?'Regione '+s.planetId+' · '+s.sectorLevel:battleInfo.competition==='daily'?'Sfida del giorno':''} onBattleReady={ready} onResult={result} onExit={exitBattle}/></div>}
 const onboarding=!reviewMode&&(!state.starterMotherChoice||!state.starterChoice);
 const activeMother=hubProps.mothers.find(m=>m.equipped);
 const activeFleet=[...(activeMother?[{kind:'mother',model:activeMother.shipId,rarity:activeMother.rarita,label:activeMother.name,instanceId:activeMother.instanceId}]:[]),...hubProps.supports.filter(m=>m.equippedSlot>=0).sort((a,b)=>a.equippedSlot-b.equippedSlot).map(m=>({kind:'support',model:supportDefinition(m.supportId)?.shipModelId||supportDefinition(m.supportId)?.originShipId||m.shipModelId,rarity:m.rarita,label:m.name,instanceId:m.instanceId,slot:m.equippedSlot})).filter(m=>m.model)];
 const contextualTabs=location==='hangar'?(hub==='deck'||hub==='album'?['deck','album']:['hangar','evolution']):location==='shop'?['shop']:['daily'];
 const closeModal=()=>{setWorldModal(null);setFocusMachine(null);};
 const machineDef=focusMachine?(focusMachine.kind==='mother'?ShipCore.getShipDefinition(focusMachine.model):SUPPORT_CATALOG.find(x=>x.shipModelId===focusMachine.model)):null;
 const modalContent=worldModal==='machine'&&focusMachine?<section className="og-machine-inspect"><small>{focusMachine.kind==='mother'?'MACCHINA MADRE':'MACCHINA DI SUPPORTO'} · {focusMachine.rarity}</small><h1>{machineDef?.name||machineDef?.nome||focusMachine.label}</h1><div className="og-inspect-model"><Fleet3DModelSlot kind={focusMachine.kind} id={focusMachine.model} rarity={focusMachine.rarity} side="enemy" name={focusMachine.label} art={machineDef?.visual} detail/></div><p>{machineDef?.descriptionIt||machineDef?.role||machineDef?.ruolo||'Macchina equipaggiata nella baia.'}</p><button onClick={()=>{setHub('hangar');setWorldModal('hub');}}>Gestisci macchine</button></section>:worldModal==='hub'?<ProgressionHub key={hub} {...hubProps} initialTab={hub} contextual allowedTabs={contextualTabs} onBack={closeModal}/>:worldModal==='command'?<ProgressionCommandCenter readOnly={reviewMode} state={state} inventory={inventory} nickname={nickname} starCelebration={starCelebration} onCommit={onCommit} onBack={closeModal} onEnterRegion={enterRegion} onChallenge={kind=>{setLocation('arena');setArenaFocus(kind);setWorldModal('arena');setPage('interior');}}/>:<div className="og-arena"><h1>Arena</h1><p>Duelli contro il computer. Ogni incontro usa una integrità, nessun ingresso in crediti.</p>{view.repair&&<p role="status" className="og-repair-lock">Integrità esaurita · riparazione Madre {view.repair.motherId}: {Math.ceil(view.repairRemainingMs/1000)} s</p>}<article className={'og-arena-mode '+(arenaFocus==='weekly'?'selected':'')}><h2>PvP settimanale</h2><small>Classifica locale simulata · {view.competition.weeklyRecord.points} punti</small><button disabled={reviewMode||view.integrity<1||!!view.repair} onClick={()=>begin('pvp',null,'weekly')}>Sfida PvP simulata</button></article><article className={'og-arena-mode '+(arenaFocus==='daily'?'selected':'')}><small>Obiettivo del {view.competition.day}</small><h2>{view.competition.dailyChallenge.name}</h2><p>{view.competition.dailyChallenge.description}</p><small>Miglior risultato {view.competition.dailyRecord.best}/1000 · premi primi 3 a fine giorno</small><button disabled={reviewMode||view.integrity<1||!!view.repair} onClick={()=>begin('pvp',null,'daily')}>Affronta la sfida giornaliera</button></article><button onClick={()=>setWorldModal('command')}>Classifiche al Centro Comando</button><article className="og-arena-mode"><h2>Modalità Banco in revisione</h2><p>Modalità sospesa: le vecchie risorse del Banco e il costo di ingresso non sono compatibili con i nuovi crediti e l’integrità condivisa.</p><button disabled title="Disponibile solo dopo la revisione delle regole di gioco">Non disponibile</button><small>Nessuna puntata, pagamento o ricompensa attiva.</small></article><button onClick={()=>setWorldModal(null)}>Torna nell’arena</button></div>;
 return <main className={'overhaul-game-shell'+(!onboarding?' og-immersive':'')}>
  <div className="og-top"><strong>{nickname}</strong><span>LV {view.level} · {state.xp} XP</span><span>Integrità {view.integrity}/{view.capacity}{view.repair?' · riparazione':''}</span><span>◈ {inventory.credits||0}</span><button className="og-review-toggle" aria-pressed={reviewMode} aria-label={reviewMode?'Esci da anteprima mappe':'Attiva anteprima mappe'} onClick={()=>toggleReview(!reviewMode)} title="Visita libera delle mappe">◎</button><button onClick={()=>setSettings(true)} aria-label="Impostazioni">⚙</button></div>
  {onboarding?<ProgressionHub key={!state.starterMotherChoice?'mother-starter':'starter'} {...hubProps}/>:page==='region'?<Region3D reviewMode={reviewMode} planetId={region} avatar={avatar} unlockedLevel={unlockedLevel} stars={stars} starCelebration={starCelebration} starObjectives={()=>STAR_OBJECTIVE_LABELS} isChestClaimed={s=>state.claimed.includes('chest:'+s.planetId+':'+s.sectorLevel)} onBattle={s=>begin('adventure',s)} onOpenChest={openRegionChest} onBack={()=>setPage('village')} paused={settings||!!regionReward}/>:page==='interior'?(location==='hangar'?<HangarScene avatar={avatar} fleet={reviewMode&&!activeFleet.length?undefined:activeFleet} reviewMode={reviewMode} repair={view.repair} onBack={leaveInterior} onInteract={interactInterior} paused={!!worldModal||settings}/>:<WorldInterior key={location} type={location} avatar={avatar} onBack={leaveInterior} onInteract={interactInterior} paused={!!worldModal||settings}/>):<Village3D reviewMode={reviewMode} nickname={nickname} avatar={avatar} onAvatarChange={setAvatar} maxUnlockedPlanet={reviewMode?allPlanetIds.at(-1):view.lastUnlockedPlanet} unlockedPlanetIds={reviewMode?allPlanetIds:view.unlockedPlanetIds} onNavigate={navigate} onEnterRegion={enterRegion} start={villageStart} paused={settings}/>}
  {worldModal&&!onboarding&&<div className="og-world-modal" role="dialog" aria-modal="true"><div className="og-world-modal-inner"><button className="og-modal-close" aria-label="Chiudi finestra" onClick={closeModal}>Chiudi ×</button>{modalContent}</div></div>}
  {regionReward&&<ProgressionRewardAnimation receipt={regionReward} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={()=>{regionRewardLock.current=false;setRegionReward(null);}}/>}
  {notice&&<div role="status" className="og-notice" onClick={()=>setNotice('')}>{notice} <button aria-label="Chiudi">×</button></div>}
  {settings&&<div className="og-settings" role="dialog" aria-label="Impostazioni"><h2>Impostazioni</h2><label>Lingua carte <select value={language} onChange={e=>setLanguage(e.target.value)}><option value="it">Italiano</option><option value="en">English</option>{!['it','en'].includes(language)&&<option value={language}>{language} · testi carte in English</option>}</select></label><label><input type="checkbox" checked={!muteMusic} onChange={e=>setMuteMusic(!e.target.checked)}/> Audio musica</label><label><input type="checkbox" checked={!mute} onChange={e=>setMute(!e.target.checked)}/> Audio effetti</label><label><input type="checkbox" checked={haptics} onChange={e=>setHaptics(reviewMode?e.target.checked:setHapticsEnabled(e.target.checked))}/> Vibrazione</label><button onClick={()=>{setSettings(false);toggleReview(!reviewMode);}}>{reviewMode?'Esci da anteprima mappe':'Attiva anteprima mappe'}</button><button onClick={()=>setSettings(false)}>Chiudi</button></div>}
 </main>
}

class ProgressionSaveBoundary extends React.Component{
 constructor(props){super(props);this.state={error:null};}
 static getDerivedStateFromError(error){return {error};}
 render(){if(this.state.error)return <main className="overhaul-game-shell"><section className="og-arena" role="alert"><h1>Salvataggio non disponibile</h1><p>{this.state.error.message}</p><p>I dati esistenti sono conservati. Nessun ripristino automatico.</p><button onClick={()=>window.location.reload()}>Riprova</button></section></main>;return this.props.children;}
}
export default function OverhaulGameShell(props){return <ProgressionSaveBoundary><GameShell {...props}/></ProgressionSaveBoundary>;}
