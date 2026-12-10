import {fusionPairArtPath} from './fleetNext/fusionShipCards.js';
import {scytheArt} from './fleetNext/windShear.js';
import {arkArt} from './fleetNext/capacitorArk.js';
import {titanArt} from './fleetNext/stormTitan.js';
import {thornArt} from './fleetNext/gravityThorn.js';
import {eclipseArt} from './fleetNext/sacrificialEclipse.js';
import {phoenixArt} from './fleetNext/energyPhoenix.js';
import {nebulaArt} from './fleetNext/nebulaShield.js';
import {relayArt} from './fleetNext/ionRelay.js';
import {binariaArt} from './fleetNext/binaria.js';
import {cartasondaArt} from './fleetNext/cartasonda.js';
import {silentPrismArt} from './fleetNext/silentPrism.js';
import {eliovetroArt} from './fleetNext/eliovetro.js';
import {risanestroArt,escortRarity} from './fleetNext/risanestro.js';
import {supportDesignFor,officialSupportShipFor} from './fleetNext/supportModelRegistry.js';

function supportArtwork(id,side,assetRoot,rarity){
 const model=officialSupportShipFor(id);
 if(model==='N00')return risanestroArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='C01')return eliovetroArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='C02')return silentPrismArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='C03')return cartasondaArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='R01')return binariaArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='R02')return relayArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='E01')return nebulaArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='E03')return phoenixArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='L01')return eclipseArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='L02')return thornArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='L03')return titanArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='L04')return arkArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 if(model==='C04')return scytheArt(rarity,side==='enemy'?'front':'rear',assetRoot);
 const design=supportDesignFor(model);
 if(!design)return null;
 // Use the support's own collection illustration, also for the fusion partner.
 return `${assetRoot}/escorts/${design.templateMotherId}_escort_${design.originSlot+1}.svg`;
}

export function escortArtwork(escort,side,assetRoot='/assets'){
 if(escort?.fusionPairCardId)return fusionPairArtPath(escort.fusionPairCardId);
 return supportArtwork(escort?.shipModelId||escort?.originShipId,side,assetRoot,escortRarity(escort))||escort?.visual||null;
}

export function fusedEscortArtwork(escort,side,assetRoot='/assets'){
 if(escort?.fusionPairCardId)return null;
 const primary=escort?.shipModelId||escort?.originShipId;
 const id=escort?.fused&&escort.fusionModelIds?.find(model=>model!==primary);
 return id?supportArtwork(id,side,assetRoot,'Leggendaria'):null;
}
