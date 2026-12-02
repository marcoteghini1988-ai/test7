import {SHIP_RARITIES} from './fleetNext/shipRarity.js';

const rarityKeys=Object.freeze({Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'});
const models=Object.freeze({
 N00:Object.freeze({folder:'voltillery',elementId:'ionic',elementInk:'#9CEFFF',battleViews:false}),
 C01:Object.freeze({folder:'lince-solare',elementId:'plasma',elementInk:'#FFBD76',battleViews:true}),
 C02:Object.freeze({folder:'vespa-di-vetro',elementId:'refrigerant',elementInk:'#9EEAF4',battleViews:true}),
 C03:Object.freeze({folder:'corvo-a-impulsi',elementId:'void',elementInk:'#EBDCFB',battleViews:true})
});

export function motherMachineModel(shipId,rarita){
 return Object.hasOwn(models,shipId)&&SHIP_RARITIES.includes(rarita)?models[shipId]:null;
}

export const hasMotherMachineCard=(shipId,rarita)=>!!motherMachineModel(shipId,rarita);

export function motherMachineCardAsset(shipId,rarita,assetRoot='/assets'){
 const model=motherMachineModel(shipId,rarita);
 return model?`${assetRoot}/mother-cards/${model.folder}/${rarityKeys[rarita]}-text-base.png`:null;
}

export function motherMachineBattleArt(shipId,rarita,side,assetRoot='/assets'){
 const model=motherMachineModel(shipId,rarita);
 if(!model?.battleViews||(side!=='player'&&side!=='enemy'))return null;
 const view=side==='player'?'rear':'front';
 return `${assetRoot}/mother-machines/${model.folder}/${rarityKeys[rarita]}-${view}.png`;
}
