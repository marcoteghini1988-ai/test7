import {SHIP_RARITIES} from './shipRarity.js';

export const scoutingDepth=r=>Math.max(1,SHIP_RARITIES.indexOf(r)+1);
export const cartasondaArt=(rarity,view,root='/assets')=>
 root+'/support-machines/cartasonda/'+['common','rare','epic','legendary'][scoutingDepth(rarity)-1]+'-'+view+'.webp';

export function scoutingLines(rarity,it=false){
 const n=scoutingDepth(rarity);
 return it?[
  'Se attivo, all’inizio del tuo turno,',
  n===1?'pesca 1 carta extra.':'scegli 1 carta tra le prime '+n+' del mazzo.',
  n===1?'Puoi giocarla subito.':'Metti le altre in fondo al mazzo.'
 ]:[
  'While active, at the start of your turn,',
  n===1?'draw 1 extra card.':'take 1 of the top '+n+' cards of your deck.',
  n===1?'You can play it immediately.':'Put the rest on the bottom of your deck.'
 ];
}
