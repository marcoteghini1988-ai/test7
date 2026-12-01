import {SHIP_RARITIES} from './fleetNext/shipRarity.js';

const rarityKey=Object.freeze({
 Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'
});

// In the official board the player sees the rear and the opponent the front.
// The two files are actual views, never a CSS flip of one side image.
export function linceSolareBattleArt(shipId,rarita,side,assetRoot='/assets'){
 if(shipId!=='C01'||!SHIP_RARITIES.includes(rarita)||!['player','enemy'].includes(side))
  return null;
 const view=side==='player'?'rear':'front';
 return `${assetRoot}/mother-machines/lince-solare/${rarityKey[rarita]}-${view}.png`;
}
