import {FLEET_INVENTORY_KEY,readFleetInventory,writeFleetInventory,claimFleetReward} from '../fleetNext/collection.js';
import {grantApprovedRepairBonus} from './villageProgression.js';
import {stageAccess} from './stagingAccess.js';
import {grantConchigliaCarico} from './stagedConchigliaWalletCore.mjs';
const stage=()=>stageAccess()&&String(import.meta.env.BASE_URL).includes('/collaudo-gioco/');
const claim=()=>grantConchigliaCarico({read:readFleetInventory,write:writeFleetInventory,credit:claimFleetReward,repair:grantApprovedRepairBonus});
export function bindConchigliaWallet(node,id){
 if(id!=='acqua'||!stage()||node.conchigliaWallet)return;
 node.conchigliaWallet=Object.freeze({
  async claimCarico(){
   if(node.hidden||!node.isConnected)return {ok:false,reason:'scope'};
   let room;
   try{room=node.contentDocument?.querySelector('#camera-della-conchiglia[open][data-room="3"][data-carico-in-riscossione="true"]');}catch{}
   if(!room)return {ok:false,reason:'scope'};
   const result=navigator.locks?.request?await navigator.locks.request(FLEET_INVENTORY_KEY,claim):claim();
   if(result?.ok)window.dispatchEvent(new Event('eclissi-shop-changed'));
   return result;
  }
 });
}
