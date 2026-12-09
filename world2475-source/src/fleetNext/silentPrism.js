import {SHIP_RARITIES} from './shipRarity.js';

const grades=['common','rare','epic','legendary'];
const rank=r=>Math.max(0,SHIP_RARITIES.indexOf(r));
export const prismBlocks=(support,trap)=>rank(support)>=rank(trap);
export const silentPrismArt=(rarity,view,root='/assets')=>
 root+'/support-machines/prisma-silente/'+grades[rank(rarity)]+'-'+view+'.webp';

export function prismLines(rarity,it=false){
 const i=rank(rarity);
 return it?[
  'Finché è attivo, blocca le trappole',
  ['avversarie Comuni.','avversarie Comuni e Rare.','avversarie fino alla rarità Epica.','avversarie di ogni rarità.'][i],
  'Le trappole bloccate restano coperte.'
 ]:[
  'While active, blocks enemy traps',
  ['of Common rarity.','of Common or Rare rarity.','of Epic rarity or lower.','of any rarity.'][i],
  'Blocked traps stay face down.'
 ];
}
