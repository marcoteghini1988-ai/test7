import {FLEET_INVENTORY_KEY,readFleetInventory,writeFleetInventory,claimFleetReward} from '../fleetNext/collection.js';
import {OFFICIAL_CARD_BY_ID,approvedCardAcquisitionStatus,categoryOf} from './progressionCatalog.js';
import {grantApprovedRepairBonus} from './villageProgression.js';
import {stageAccess} from './stagingAccess.js';
import {albumFront} from './LibraryRoom.jsx';
import {officialWeaponDisplayFacePath} from '../fleetNext/officialWeaponArt.js';
import {makePrismLedger,identifiers} from './stagedLucePrismCore.mjs';
const stage=()=>stageAccess()&&String(import.meta.env.BASE_URL).includes('/collaudo-gioco/');
const ledger=makePrismLedger({
 active:stage,read:readFleetInventory,write:writeFleetInventory,creditFleet:claimFleetReward,repairFleet:grantApprovedRepairBonus,category:categoryOf,
 catalog:OFFICIAL_CARD_BY_ID,eligible:id=>approvedCardAcquisitionStatus(id).available,frontFor:id=>albumFront(id,'it')||officialWeaponDisplayFacePath(id),
 serialize:task=>navigator.locks?.request?navigator.locks.request(FLEET_INVENTORY_KEY,task):task(),
});
export function bindLuceRoomPrizes(node,id){
 if(id!=='luce'||!stage()||node.luceRoomPrizes)return;
 node.luceRoomPrizes=Object.freeze({claimed:ledger.claimed,preview(prize){
  if(!identifiers.includes(prize)||prize.startsWith('profilo-')||node.hidden||!node.isConnected)return {ok:false,reason:'scope'};
  try{
   const dialog=node.contentDocument?.querySelector('dialog[data-luce-prismi][data-luce-anteprima="true"][open][data-luce-premio="'+prize+'"]');
   if(!dialog||dialog.dataset.stanza!==prize)return {ok:false,reason:'scope'};
  }catch{return {ok:false,reason:'scope'};}
  return ledger.preview(prize);
 },claim(prize){
  if(!identifiers.includes(prize)||node.hidden||!node.isConnected)return Promise.resolve({ok:false,reason:'scope'});
  try{
   const kind=prize.startsWith('profilo-')?'scelte':'prismi';
   const room=node.contentDocument?.querySelector('dialog[data-luce-'+kind+'][open][data-luce-premio="'+prize+'"]');
   if(!room||(kind==='prismi'&&(room.dataset.stanza!==prize||room.dataset.luceAnteprima==='true')))return Promise.resolve({ok:false,reason:'scope'});
  }catch{return Promise.resolve({ok:false,reason:'scope'});}
  return ledger.claim(prize).then(r=>{if(r?.ok)window.dispatchEvent(new Event('eclissi-shop-changed'));return r;});
 }});
}
