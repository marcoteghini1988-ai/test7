import React,{useEffect,useMemo,useRef,useState} from 'react';
import Village3D from './Village3D.jsx';
import Region3D from './Region3D.jsx';
import ProgressionHub from './ProgressionHub.jsx';
import OfficialFleetBattle3D from '../OfficialFleetBattle3D.jsx';
import Fleet3DModelSlot from '../Fleet3DModelSlot.jsx';
import {readFleetInventory,writeFleetInventory,fleetRewardForBattle,claimFleetReward} from '../fleetNext/collection.js';
import {readShipCollection,writeShipCollection,equipShipCards} from '../shipCollection.js';
import {readSupportCollection,writeSupportCollection,equipSupportInstance} from '../fleetNext/supportCollection.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {readNextDeckSelection,saveNextDeckSelection} from '../fleetNext/nextDeckLoadout.js';
import {combatLevelForRarity} from '../fleetNext/shipRarity.js';
import {readProgression,writeProgression,progressView,beginProgressionBattle,confirmProgressionBattle,completeProgressionBattle,abandonProgressionBattle,adoptExistingStarter,claimRegionChest,claimBossCard} from './progressionState.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {setCardTextLocale} from '../cardTextLocale.js';
import {hapticsEnabled,setHapticsEnabled} from '../weaponHaptics.js';
import {validateOfficialDeck} from './starterDecks.js';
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
function initialProgress(){let s=readProgression(localStorage,{legacy:legacy()});if(!s.starterChoice){const adopted=adoptExistingStarter(s,readNextDeckSelection(),readFleetInventory());if(adopted.ok)s=adopted.state;}if(s.activeBattle){const recovery=abandonProgressionBattle(s,s.activeBattle.token);if(recovery.ok)s=recovery.state;}return s;}
function machinePreview({kind,model}){const id=kind==='mother'?model.shipId:(supportDefinition(model.supportId)?.shipId||supportDefinition(model.supportId)?.originShipId||model.shipModelId);return id?<div className="og-machine"><Fleet3DModelSlot kind={kind} id={id} rarity={model.rarita} side="enemy" name={model.name||id} detail/></div>:null;}
export default function OverhaulGameShell({nickname='Pilota',lang='en'}){
 const [state,setState]=useState(initialProgress),stateRef=useRef(state);stateRef.current=state;
 const [inventory,setInventory]=useState(readFleetInventory),[deck,setDeck]=useState(()=>readNextDeckSelection()||[]);
 const [ships,setShips]=useState(readShipCollection),[supports,setSupports]=useState(readSupportCollection);
 const [avatar,setAvatar]=useState(()=>localStorage.getItem('eclissi_avatar_3d')==='female'?'female':'male');
 const [page,setPage]=useState('village'),[region,setRegion]=useState(1),[hub,setHub]=useState('hangar'),[battleInfo,setBattleInfo]=useState(null),[notice,setNotice]=useState(''),[settings,setSettings]=useState(false);
 const [language,setLanguage]=useState(()=>localStorage.getItem('eclissi_lang')||lang||'en'),[mute,setMute]=useState(()=>localStorage.getItem('eclissi_muted_sfx')==='true'),[haptics,setHaptics]=useState(hapticsEnabled);
 const committingRef=useRef(false),battleRef=useRef(null),[now,setNow]=useState(Date.now()),[saving,setSaving]=useState(false);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{setCardTextLocale(language);localStorage.setItem('eclissi_lang',language);},[language]);
 useEffect(()=>{setMuteSFX(mute);localStorage.setItem('eclissi_muted_sfx',String(mute));},[mute]);
 useEffect(()=>{localStorage.setItem('eclissi_avatar_3d',avatar);},[avatar]);
 function saveState(next){const safe=writeProgression(next);stateRef.current=safe;setState(safe);return safe;}
 function refresh(){setInventory(readFleetInventory());setDeck(readNextDeckSelection()||[]);setShips(readShipCollection());setSupports(readSupportCollection());}
 useEffect(()=>{try{saveState(stateRef.current);}catch(e){setNotice(e.message);}},[]);
 const view=progressView(state,now);
 const stars=useMemo(()=>Object.fromEntries(Object.keys(state.campaignWins||{}).map(k=>{const [p,l]=k.split(':');return ['P'+p+'_L'+l,[true,false,false]];})),[state.campaignWins]);
 const unlockedLevel=Array.from({length:10},(_,i)=>i+1).find(i=>!state.campaignWins[region+':'+i])||11;
 function saveDeck(next,inv=readFleetInventory()){const m=selectedMother();const result=saveNextDeckSelection(inv,m.shipId,combatLevelForRarity(m.shipId,m.rarita),next);if(!result.ok)throw Error(result.reason);setDeck(result.deck);}
 function onCommit(result){if(!result.ok||committingRef.current)return;committingRef.current=true;setSaving(true);try{const oldChoice=stateRef.current.starterChoice;let inv=result.inventory?writeFleetInventory(result.inventory):readFleetInventory();if(!oldChoice&&result.state?.starterChoice&&result.deck)saveDeck(result.deck,inv);if(result.state)saveState(result.state);setInventory(inv);setNotice('Operazione completata');}catch(e){setNotice(e.message);}finally{committingRef.current=false;setSaving(false);}}
 function begin(mode,sector=null){if(battleRef.current)return;try{const mother=selectedMother();const deckError=validateOfficialDeck(readNextDeckSelection(),{owned:readFleetInventory().owned});if(deckError){setNotice(deckError+' Modifica il mazzo nell’Hangar.');return;}const r=beginProgressionBattle(stateRef.current,{mode,motherId:mother.shipId,planetId:sector?.planetId,sectorLevel:sector?.sectorLevel});if(!r.ok){setNotice(r.reason);return;}saveState(r.state);const info={mode,token:r.token,sector,returnPage:page};battleRef.current=info;setBattleInfo(info);setPage('battle');setNotice('');}catch(e){setNotice(e.message);}}
 function ready(){const info=battleRef.current;if(!info)return;const r=confirmProgressionBattle(stateRef.current,info.token);if(r.ok)saveState(r.state);}
 function result(winner,meta){const info=battleRef.current;if(!info)return;const r=completeProgressionBattle(stateRef.current,info.token,{winner,telemetry:{...meta,...meta?.matchStats}});if(!r.ok)return;let progressed=r.state,inv=readFleetInventory();if(info.mode==='pvp'){const reward=claimFleetReward(inv,'progression:'+info.token,fleetRewardForBattle({winner:winner==='player'?'A':'B',mode:'pvp'}));if(reward.ok)inv=writeFleetInventory(reward.inventory);}if(r.bossVictory){const reward=claimBossCard(progressed,inv,r.bossVictory);if(reward.ok){progressed=reward.state;inv=writeFleetInventory(reward.inventory);}}saveState(progressed);setNotice('+'+r.xpEarned+' XP');refresh();}
 function exitBattle(){const info=battleRef.current;const active=stateRef.current.activeBattle;if(active&&info&&active.token===info.token){const r=abandonProgressionBattle(stateRef.current,info.token);if(r.ok)saveState(r.state);}battleRef.current=null;setBattleInfo(null);refresh();setPage(info?.returnPage==='region'?'region':'village');}
 function navigate(id){if(id==='arena'){setPage('arena');return;}setHub(id==='shop'?'shop':id==='challenges'?'daily':'hangar');refresh();setPage('hub');}
 const hubProps={state,inventory,deck,mothers:ships.cards,supports:supports.owned,onCommit,onSaveDeck:d=>{try{saveDeck(d);}catch(e){setNotice(e.message);}},onEquipMother:id=>{try{setShips(writeShipCollection(equipShipCards(readShipCollection(),[id])));}catch(e){setNotice(e.message);}},onEquipSupport:(id,slot)=>{try{setSupports(writeSupportCollection(equipSupportInstance(readSupportCollection(),slot,id)));}catch(e){setNotice(e.message);}},renderMachine:machinePreview,onBack:()=>setPage('village'),initialTab:hub};
 if(page==='battle'&&battleInfo){const s=battleInfo.sector;return <div className="og-battle"><OfficialFleetBattle3D key={battleInfo.token} nickname={nickname} opponentNickname={battleInfo.mode==='pvp'?'CPU · Sfida simulata':''} gameMode={battleInfo.mode} sectorNumber={s?.globalSector||Math.max(1,Math.min(120,view.level))} bossPlanetId={s?.planetId??null} bossSectorLevel={s?.sectorLevel??null} displaySector={s?'Regione '+s.planetId+' · '+s.sectorLevel:''} onBattleReady={ready} onResult={result} onExit={exitBattle}/></div>}
 return <main className="overhaul-game-shell">
  <div className="og-top"><strong>{nickname}</strong><span>LV {view.level} · {state.xp} XP</span><span>Integrità {view.integrity}/{view.capacity}{view.repair?' · riparazione':''}</span><span>◈ {inventory.credits||0}</span><button onClick={()=>setSettings(true)} aria-label="Impostazioni">⚙</button></div>
  {!state.starterChoice||page==='hub'?<ProgressionHub key={!state.starterChoice?'starter':hub} {...hubProps}/>:page==='region'?<Region3D planetId={region} avatar={avatar} unlockedLevel={unlockedLevel} stars={stars} isChestClaimed={s=>state.claimed.includes('chest:'+s.planetId+':'+s.sectorLevel)} onBattle={s=>begin('adventure',s)} onOpenChest={s=>{const r=claimRegionChest(stateRef.current,readFleetInventory(),s);if(r.ok)onCommit(r);else setNotice(r.reason);}} onBack={()=>setPage('village')}/>:page==='arena'?<div className="og-arena"><h1>Arena</h1><p>Duello contro il computer, senza costo d'ingresso in crediti.</p><button onClick={()=>begin('pvp')}>Sfida PvP simulata</button><button disabled title="Modalità in revisione; nessuna puntata reale">Scommesse virtuali · bilanciamento in corso</button><button onClick={()=>setPage('village')}>Torna al villaggio</button></div>:<Village3D nickname={nickname} avatar={avatar} onAvatarChange={setAvatar} maxUnlockedPlanet={view.lastUnlockedPlanet} xp={state.xp} portalRequirements={view.portalRequirements} onNavigate={navigate} onEnterRegion={p=>{setRegion(p);setPage('region');}}/>}
  {notice&&<div role="status" className="og-notice" onClick={()=>setNotice('')}>{notice} <button aria-label="Chiudi">×</button></div>}
  {settings&&<div className="og-settings" role="dialog" aria-label="Impostazioni"><h2>Impostazioni</h2><label>Lingua carte <select value={language} onChange={e=>setLanguage(e.target.value)}><option value="it">Italiano</option><option value="en">English</option>{!['it','en'].includes(language)&&<option value={language}>{language} · testi carte in English</option>}</select></label><label><input type="checkbox" checked={!mute} onChange={e=>setMute(!e.target.checked)}/> Audio effetti</label><label><input type="checkbox" checked={haptics} onChange={e=>setHaptics(setHapticsEnabled(e.target.checked))}/> Vibrazione</label><button onClick={()=>setSettings(false)}>Chiudi</button></div>}
 </main>
}
