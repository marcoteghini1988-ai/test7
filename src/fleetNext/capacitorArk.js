import {CONFIRMED_CARD_BALANCE} from './confirmedCardBalance.js';

export const ARK_CHARGES=3;
export const arkArt=(_rarity,view,root='/assets')=>
 root+'/support-machines/capacitor-ark/legendary-'+view+'.webp';
export function arkLines(it){
 const percent=n=>(it?String(n).replace('.',','):String(n))+'%';
 const mother=percent(CONFIRMED_CARD_BALANCE.support.capacitorMotherDamagePercent);
 const support=percent(CONFIRMED_CARD_BALANCE.support.capacitorSupportDamagePercent);
 return it?[
  'Se attiva, accumula 1 carica alla fine',
  'di ogni tuo turno. A '+ARK_CHARGES+' le consuma tutte',
  'e colpisce il nemico. Il danno base è pari',
  'al '+mother+' degli HP massimi della Madre',
  'e al '+support+' di quelli di ciascun supporto.'
 ]:[
  'While active, the Ark gains 1 charge as',
  'each of your turns ends. At '+ARK_CHARGES+', it resets',
  'and hits the enemy fleet for base damage of',
  mother+' of the Mother Machine’s max HP',
  'and '+support+' of each support’s own max HP.'
 ];
}
