import {campaignEncounterMotherById} from './overhaul/campaignEncounterMothers.js';
import {nativeMotherRarity,collectibleMotherMinimumRarity,rarityIndex} from './fleetNext/shipRarity.js';

import {EVENT_HORIZON} from './fleetNext/officialMotherIds.js';
const rarityKeys=Object.freeze({Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'});
const models=Object.freeze({
 ...(EVENT_HORIZON.releaseReady?{"L-GRAVITY":Object.freeze({folder:"event-horizon",elementId:"gravity",elementInk:"#C8A6FF",battleViews:true})}:{}),
 N00:Object.freeze({folder:'voltillery',elementId:'ionic',elementInk:'#9CEFFF',battleViews:true}),
 C01:Object.freeze({folder:'lince-solare',elementId:'plasma',elementInk:'#FFBD76',battleViews:true}),
 C02:Object.freeze({folder:'vespa-di-vetro',elementId:'refrigerant',elementInk:'#9EEAF4',battleViews:true}),
 C03:Object.freeze({folder:'corvo-a-impulsi',elementId:'void',elementInk:'#EBDCFB',battleViews:true}),
 R01:Object.freeze({folder:'falco-binario',elementId:'metallic',elementInk:'#EFF7FC',battleViews:true}),
 R02:Object.freeze({folder:'manta-ionica',elementId:'ionic',elementInk:'#9CEFFF',battleViews:true,losslessWebpTiers:Object.freeze(['epic','legendary'])}),
 L04:Object.freeze({folder:'arca-astrale',elementId:'refrigerant',elementInk:'#9EEAF4',battleViews:true,losslessWebpTiers:Object.freeze(['legendary'])}),
 L03:Object.freeze({folder:'titano-ossidiana',elementId:'mineral',elementInk:'#FFE1AC',battleViews:true,losslessWebpTiers:Object.freeze(['legendary'])}),
 L01:Object.freeze({folder:"eclisse-reale",elementId:"radiant",elementInk:"#FFE9AC",battleViews:true,losslessWebpTiers:Object.freeze(["legendary"])}),
 E02:Object.freeze({folder:'vortiluce',elementId:'aerial',elementInk:'#AFFFE3',battleViews:true,losslessWebpTiers:Object.freeze(['epic','legendary'])}),
 E01:Object.freeze({folder:'nefelarca',elementId:'cryogenic',elementInk:'#ADF1FF',battleViews:true,losslessWebpTiers:Object.freeze(['epic','legendary'])}),
 R04:Object.freeze({folder:'squalo-del-vuoto',elementId:'void',elementInk:'#EBDCFB',battleViews:true,losslessWebpTiers:Object.freeze(['rare','epic','legendary'])})
});

export function motherMachineModel(shipId,rarita){
 const npc=campaignEncounterMotherById(shipId);
 if(npc)return npc.rarity===rarita?{folder:npc.modelId,elementId:npc.element,elementInk:'#DCEFFF',battleViews:true}:null;
 if(!Object.hasOwn(models,shipId))return null;
 return rarityIndex(rarita)>=rarityIndex(collectibleMotherMinimumRarity(shipId))?models[shipId]:null;
}

// Older saves and level-based previews can omit the rarity.
export function motherPresentationRarity(id,rarity){
 return motherMachineModel(id,rarity)?rarity:nativeMotherRarity(id);
}

export const hasMotherMachineCard=(shipId,rarita)=>!!motherMachineModel(shipId,rarita);

export function motherMachineCardAsset(shipId,rarita,assetRoot='/assets'){
 if(campaignEncounterMotherById(shipId))return null;
 const model=motherMachineModel(shipId,rarita);
 if(shipId==='L-GRAVITY'&&model)return assetRoot+'/mother-cards/event-horizon/'+rarita+'.png';
 if(shipId==='N00'&&model)return assetRoot+'/mother-cards/voltillery-ram/'+rarita+'.png';
 if(shipId==='R01'&&rarita==='Comune')return assetRoot+'/guardian-common-faces/mother-R01-0.webp';
 if(['E01','E02'].includes(shipId)&&['Comune','Rara'].includes(rarita))return assetRoot+'/guardian-common-faces/mother-'+shipId+'-'+rarityIndex(rarita)+'.webp';
 const key=rarityKeys[rarita];
 const ext=model?.losslessWebpTiers?.includes(key)?'webp':'png';
 return model?`${assetRoot}/mother-cards/${model.folder}/${key}-text-base.${ext}`:null;
}

export function motherMachineBattleArt(shipId,rarita,side,assetRoot='/assets'){
 const npc=campaignEncounterMotherById(shipId);
 if(npc&&npc.rarity===rarita&&['player','enemy'].includes(side))return `${assetRoot}/authored-npc-mothers/concepts/${npc.modelId}${side==='player'?'-rear':''}.webp`;
 const model=motherMachineModel(shipId,rarita);
 if(!model?.battleViews||(side!=='player'&&side!=='enemy'))return null;
 const view=side==='player'?'rear':'front';
 return `${assetRoot}/mother-machines/${model.folder}/${rarityKeys[rarita]}-${view}.png`;
}
