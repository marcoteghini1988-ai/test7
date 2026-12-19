import {FLEET_INVENTORY_KEY,readFleetInventory,writeFleetInventory,claimFleetReward} from '../fleetNext/collection.js';
import {OFFICIAL_CARD_BY_ID,approvedCardAcquisitionStatus} from './progressionCatalog.js';
import {grantApprovedRepairBonus} from './villageProgression.js';
import {stageAccess} from './stagingAccess.js';
import {albumFront} from './LibraryRoom.jsx';
import {officialWeaponDisplayFacePath} from '../fleetNext/officialWeaponArt.js';
import {makeRoomLedger} from './stagedFulmineRewardCore.mjs';
let central;
const ledger=makeRoomLedger({
 active:()=>stageAccess()&&String(import.meta.env.BASE_URL).includes('/collaudo-gioco/'),
 read:()=>readFleetInventory(),
 write:n=>writeFleetInventory(n),
 creditFleet:claimFleetReward,repairFleet:grantApprovedRepairBonus,
 catalog:OFFICIAL_CARD_BY_ID,eligible:id=>approvedCardAcquisitionStatus(id).available,
 frontFor:id=>albumFront(id,'it')||officialWeaponDisplayFacePath(id),
 getCentral:()=>central||(central=window.CampagnaEconomia?.create?.('Fulmine',{register:false})),
 serialize:task=>navigator.locks?.request?navigator.locks.request(FLEET_INVENTORY_KEY,task):task(),
});
export function bindFulmineRoomPrizes(node,id){
 if(id!=='fulmine'||!stageAccess())return;
 node.fulmineRoomPrizes=Object.freeze({claim(room){
  if(node.hidden)return Promise.resolve({ok:false,reason:'scope'});
  try{
   const expected=['sinistra','centro','destra'].includes(room)&&node.contentDocument?.querySelector('dialog.f1-room[open][data-stanza="'+room+'"] .f1-world[data-sala="'+room+'"][data-fase=aperto]');
   if(!expected)return Promise.resolve({ok:false,reason:'scope'});
  }catch{return Promise.resolve({ok:false,reason:'scope'});}
  return ledger.claim(room).then(result=>{
   if(result?.ok)window.dispatchEvent(new Event('eclissi-shop-changed'));
   return result;
  });
 }});
}
