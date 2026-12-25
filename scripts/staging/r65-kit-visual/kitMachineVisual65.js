import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {SUPPORT_MODEL_BY_SHIP_ID} from '../fleetNext/supportModelRegistry.js';
import {SHIP_RARITIES,rarityIndex} from '../fleetNext/shipRarity.js';
import {supportSprite25D,prebossSprite25D} from '../fleet25dPresentation.js';
import {escortArtwork} from '../fleetBattleModels.js';
import {motherMachineBattleArt} from '../motherMachineArt.js';
import {officialMachineModelPath} from './officialMachineModels.js';
// Same approved branch priority and same rarity artwork as native WorkshopBay.
// A removed/pending/invalid edition does not borrow another machine or rarity.
export function kitMachineVisual65(kind,unit,root='/assets'){
 const rarity=unit?.rarita;if(!SHIP_RARITIES.includes(rarity))return null;
 const support=kind==='support'?supportDefinition(unit.supportId):null;
 const id=kind==='mother'?unit.shipId:kind==='support'?support?.shipModelId:null;
 if(!id)return null;
 if(kind==='support'){
  const def=SUPPORT_MODEL_BY_SHIP_ID[id];
  if(!def||rarityIndex(rarity)<rarityIndex(def.rarita))return null;
 }
 const sprite=kind==='mother'?prebossSprite25D(id,rarity,'enemy',root):supportSprite25D(id,rarity,unit.supportId,'enemy',root);
 const art=sprite?.art||(kind==='mother'?motherMachineBattleArt(id,rarity,'enemy',root):escortArtwork({shipModelId:id,supportRarity:rarity},'enemy',root));
 const glb=sprite?null:officialMachineModelPath(kind,id,rarity,root);
 if(!art&&!glb)return null;
 return {id,rarity,art:art||null,glb:glb||null,mode:glb?'model':'sprite'};
}
