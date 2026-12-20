import {FLEET_INVENTORY_KEY,readFleetInventory,writeFleetInventory,claimFleetReward} from '../fleetNext/collection.js';
import {OFFICIAL_CARD_BY_ID,approvedCardAcquisitionStatus} from './progressionCatalog.js';
import {grantApprovedRepairBonus} from './villageProgression.js';
import {stageAccess} from './stagingAccess.js';
import {albumFront} from './LibraryRoom.jsx';
import {officialWeaponDisplayFacePath} from '../fleetNext/officialWeaponArt.js';
import {makeRoomLedger,rewardKey,QUERVALDISSIO} from './stagedFulmineRewardCore.mjs';
let central;
const ledger=makeRoomLedger({
 active:()=>stageAccess()&&String(import.meta.env.BASE_URL).includes('/collaudo-gioco/'),
 read:()=>readFleetInventory(),
 write:n=>writeFleetInventory(n),
 creditFleet:claimFleetReward,repairFleet:grantApprovedRepairBonus,
 catalog:OFFICIAL_CARD_BY_ID,eligible:id=>approvedCardAcquisitionStatus(id).available,
 frontFor:id=>id===QUERVALDISSIO?import.meta.env.BASE_URL+'fulmine/frammento/quervaldissio.webp':albumFront(id,'it')||officialWeaponDisplayFacePath(id),
 getCentral:()=>central||(central=window.CampagnaEconomia?.create?.('Fulmine',{register:false})),
 serialize:task=>navigator.locks?.request?navigator.locks.request(FLEET_INVENTORY_KEY,task):task(),
});
export function bindFulmineRoomPrizes(node,id){
 if(id!=='fulmine'||!stageAccess())return;
 node.fulmineRoomPrizes=Object.freeze({claimed(room){return ['sinistra','centro','quarta'].includes(room)&&readFleetInventory().claimedRewards.includes(rewardKey(room));},claim(room){
  if(node.hidden)return Promise.resolve({ok:false,reason:'scope'});
  try{
   const chamber=room;
   const expected=['sinistra','centro','quarta'].includes(room)&&node.contentDocument?.querySelector('dialog.f1-room[open][data-stanza="'+chamber+'"] .f1-world[data-sala="'+chamber+'"][data-fase=aperto]');
   if(!expected||node.contentWindow?.VolteraEconomia?.lockOpen(chamber)!==true)return Promise.resolve({ok:false,reason:'scope'});
  }catch{return Promise.resolve({ok:false,reason:'scope'});}
  return ledger.claim(room).then(result=>{
   if(result?.ok)window.dispatchEvent(new Event('eclissi-shop-changed'));
   return result;
  });
 }});
}
