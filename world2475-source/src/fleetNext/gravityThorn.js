import {CONFIRMED_CARD_BALANCE} from './confirmedCardBalance.js';

export const thornArt=(_rarity,view,root='/assets')=>
 root+'/support-machines/gravity-thorn/legendary-'+view+'.webp';

export function thornLines(it){
 const percent=n=>(it?n.toFixed(2).replace('.',','):n.toFixed(2))+'%';
 const mother=percent(CONFIRMED_CARD_BALANCE.support.poisonMotherPercentPerSecond);
 const support=percent(CONFIRMED_CARD_BALANCE.support.poisonSupportPercentPerSecond);
 return it?[
  'Se sopravvive al danno, avvelena il nemico',
  'nel suo turno successivo. Finché la Spina',
  'è attiva, ogni secondo la Madre nemica',
  'perde lo '+mother+' dei propri HP massimi',
  'e ogni supporto lo '+support+' dei propri.'
 ]:[
  'If this support survives enemy damage,',
  'it poisons the enemy on their next turn.',
  'While it remains active, each second',
  'their Mother Machine loses '+mother+' of its max HP',
  'and each support loses '+support+' of its own.'
 ];
}
