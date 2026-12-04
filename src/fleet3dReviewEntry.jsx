import React from 'react';import {createRoot} from 'react-dom/client';
import OfficialFleetBattle3D from './OfficialFleetBattle3D.jsx';
import Fleet3DModelSlot from './Fleet3DModelSlot.jsx';
import {MOTHER_3D_IDS,SUPPORT_3D_IDS} from './fleet3dRegistry.js';
import {fleet3DRendererStats} from './fleet3dSharedRenderer.js';
import {nativeMotherRarity} from './fleetNext/shipRarity.js';
import {supportDesignFor} from './fleetNext/supportModelRegistry.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {motherMachineBattleArt} from './motherMachineArt.js';
import {escortArtwork} from './fleetBattleModels.js';
import './index.css';
const q=new URLSearchParams(location.search),ability=q.get('ability'),owner=q.get('owner')==='B'?'B':'A',id=MOTHER_3D_IDS.includes(q.get('id'))?q.get('id'):'N00',detail=q.get('detail'),type=q.get('kind')==='support'?'support':'mother',mid=q.get('model')||id;
const names={N00:'Voltillery',C01:'Lince Solare',C02:'Vespa di Vetro',C03:'Corvo a Impulsi',R01:'Falco Binario',R02:'Manta Ionica',R04:'Squalo del Vuoto',E01:'Nefelarca',E02:'Vortiluce',L01:'Eclisse Reale',L03:'Titano Ossidiana',L04:'Arca Astrale'};
const pairs=[['N00','C01'],['C02','C03'],['C04','R01'],['R02','E01'],['E03','L01'],['L02','L03'],['L04','N00'],['C01','C02'],['C03','C04'],['R01','R02'],['E01','E03'],['L01','L02']];
const pair=pairs[MOTHER_3D_IDS.indexOf(id)];const name=type==='support'?supportDesignFor(mid)?.name:names[mid];
const roster=side=>pair.map((sid,slot)=>({supportId:'support-model-'+sid.toLowerCase(),instanceId:'review-'+side+'-'+sid,slot,rarita:supportDesignFor(sid)?.rarita||'Comune'}));
const rarity=q.get('grade')||(type==='support'?supportDesignFor(mid)?.rarita:nativeMotherRarity(mid));
const decks=['weapon-confirmed-plasma-nucleo','energy-plasma','strategy-01','strategy-03','strategy-05',...Array(35).fill('strategy-01')];
function createReviewBattle(){const grade=nativeMotherRarity(id),b=createFleetNextBattle({shipA:id,shipB:id,raritaA:grade,raritaB:grade,supportRosterA:roster('A'),supportRosterB:roster('B'),deckA:decks,deckB:decks,mode:'pvp',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,nowMs:Date.now(),seed:2828});
 for(const side of Object.values(b.sides)){side.hand=['weapon-confirmed-plasma-nucleo','strategy-01','strategy-03','strategy-05','strategy-04','strategy-07','strategy-02'];const element=side.ships[0].element;for(let i=0;i<(pair.includes('R02')?4:2);i++)chargeElementalEnergy(side,element,'energy-'+element,{allowAnyElement:true});if(pair.includes('N00')||pair.includes('C01'))side.ships[0].hp=Math.round(side.ships[0].maxHp*.72);if(pair.includes('C01'))side.escorts.find(e=>e.shipModelId==='C01').hp=1;if(pair.includes('E03'))side.escorts.find(e=>e.shipModelId==='E03').hp=1;if(pair.includes('L03'))side.escorts.find(e=>e.shipModelId==='L03').hp=1;if(pair.includes('L04'))side.escorts.find(e=>e.shipModelId==='L04').supportCharge=2;}
 if(ability==='sacrifice')b.turn=owner;
 if(pair.includes('E01'))b.terrain={id:'T05',cardId:null,owner:null,expiresPly:null,source:'boss'};
 return b;}
document.body.style.cssText='margin:0;background:#050a12;color:#d5f5ff;font-family:system-ui;';const root=document.querySelector('#root');root.style.cssText='display:flex;flex-direction:column;align-items:center;min-height:100vh;';
const title=document.createElement('header');title.textContent=detail?`${name} · ${rarity} · MODELLO 3D`:`${names[id]} · ${pair.map(x=>supportDesignFor(x)?.name).join(' + ')}`;title.style.cssText='box-sizing:border-box;width:min(100%,900px);padding:10px 15px;font-weight:700;font-size:14px;text-align:center;';root.append(title);
const view=document.createElement('div');root.append(view);
window.fleet3DRendererStats=fleet3DRendererStats;
if(detail){view.style.cssText='width:min(100vw,900px);height:calc(100vh - 45px);background:radial-gradient(ellipse at 50% 45%,#274767,#0b192c 65%,#050913);display:flex;flex-direction:column;align-items:center;justify-content:center;';const side=detail==='rear'?'player':'enemy',art=type==='mother'?motherMachineBattleArt(mid,rarity,side):escortArtwork({shipModelId:mid,supportRarity:rarity},side);createRoot(view).render(<Fleet3DModelSlot kind={type} id={mid} rarity={rarity} side={side} art={art} name={name} detail/>)}
else{view.style.cssText='width:min(100vw,900px);height:min(calc(100vh - 45px),1600px);min-height:700px;';createRoot(view).render(<OfficialFleetBattle3D nickname="Player" opponentNickname="Opponent" gameMode="pvp" initialBattle={createReviewBattle()} reviewFleet3D reviewArena={q.get('arena')==='classic'?'classic':'wide'} reviewEnemyDelayMs={ability==='sacrifice'?24000:1500} reviewAutoSacrifice={ability==='sacrifice'&&owner==='B'} onExit={()=>{}} onResult={()=>{}}/>)}
