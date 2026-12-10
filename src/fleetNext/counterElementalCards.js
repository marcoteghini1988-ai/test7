import {REMAINING_COUNTERS} from '../overhaul/counterRemainderCatalog.js';
import {GENERIC_COUNTER_CARDS} from './counterGenericCards.js';
// First approved Counter batch. Numerical balance remains provisional.
const family = (id, code, element, elementId, name, nome, turns, description, descriptionIt, extra={}) =>
 Object.freeze({
  id:'counter-'+id.toLowerCase()+'-'+code.toLowerCase(),name,nome,
  category:'Counter',categoria:'Counter',sottotipo:'Counter scoperta',kind:'defense',
  counterMode:'open',counterFamily:id,rarita:({C:'Comune',R:'Rara',E:'Epica',L:'Leggendaria'})[code],
  element,elementId,playable:true,nativeFace:true,
  description,descriptionIt,effectProposed:descriptionIt,
  effectSpec:Object.freeze({type:'elementalCounter',family:id,element,elementId,turns,...extra})
 });
export const ELEMENTAL_COUNTER_CARDS=Object.freeze([
 ...[['C',10],['R',20],['E',30],['L',40]].map(([code,burn])=>
 family('D06',code,'fire','plasma','Ember Reprisal','Corazza ardente',3,
  'For 3 enemy turns, each successful enemy Mother attack burns it for '+burn+' HP on each of its next 2 turns. Refreshes, does not stack.',
  'Per 3 turni avversari, ogni attacco riuscito della Madre nemica la brucia per '+burn+' HP nei suoi prossimi 2 turni. Rinnova senza accumulare.',{burn})),
 family('D07','L','ice','cryogenic','Cryogenic Lock','Congelamento criogenico',3,
  'For 3 enemy turns, each successful enemy Robot Attack freezes its slot during the next enemy turn. Its initial hit lands normally.',
  'Per 3 turni avversari, ogni Robot Attack nemica che colpisce congela il suo slot nel turno avversario successivo. Il colpo iniziale va a segno.'),
 family('D08','E','water','refrigerant','Tidal Sanctuary','Rifugio di marea',1,
  'For 1 enemy turn, one chosen Support is submerged: it cannot be targeted and its protection and ability are suspended.',
  'Per 1 turno avversario, immerge un Supporto scelto: non è bersagliabile e perde temporaneamente copertura e passiva.'),
 family('D09','L','lightning','ionic','Electrified Barrier','Barriera elettrificata',3,
  'For 3 enemy turns, each damaging enemy hit subtracts 5 seconds from the enemy Mother command timer.',
  'Per 3 turni avversari, ogni singolo impatto con danno sottrae 5 secondi alla Centralina nemica.',{seconds:5,balancePending:true}),
 family('D10','L','earth','mineral','Stone Bastion','Muro di pietra',null,
  'A wall with 500 HP protects the whole field until destroyed. Fire and Metal deal quadruple damage to the wall only.',
  'Un muro da 500 HP protegge tutto il campo fino alla distruzione. Fuoco e Metallo infliggono danno quadruplo al solo muro.',{wallHp:500,balancePending:true}),
 family('D11','L','wind','aerial','Aerodynamic Barrier','Barriera aerodinamica',2,
  'For 2 enemy turns, deflects each single hit of 50 HP or less. Stronger hits pass.',
  'Per 2 turni avversari, devia interamente ogni singolo impatto di 50 HP o meno. I colpi superiori passano.',{threshold:50,balancePending:true}),
 family('D12','E','light','radiant','Reveal Field','Campo di rivelazione',2,
  'For 2 turns, reveals present and newly set enemy traps without disabling or triggering them.',
  'Per 2 turni rivela le trappole nemiche presenti e successive, senza disarmarle né attivarle.',{balancePending:true}),
 family('D13','L','gravity','gravity','Gravitic Seal','Blocco gravitazionale',0,
  'For the rest of this turn, enemy traps cannot flip or activate.',
  'Fino alla fine di questo turno, le trappole avversarie non possono girarsi né attivarsi.'),
 family('D14','C','metal','metallic','Forged Shell','Corazza metallica',2,
  'For 2 enemy turns, the allied living machine with the lowest current HP receives 5% less damage.',
  'Per 2 turni avversari, la macchina alleata viva con meno HP attuali riceve il 5% di danni in meno.',{reduction:5,balancePending:true}),
 family('D15','L','shadow','void','Umbral Replica','Illusione oscura',3,
  'Each of the next 3 enemy turns, an illusion secretly copies a random living allied Support and absorbs its first hit in full.',
  'Per 3 turni avversari, a ogni turno un’illusione copia in segreto un Supporto vivo casuale e assorbe completamente il primo colpo rivolto a esso.')
]);
// Only families with passing real-engine integration enter the preview registry.
export const IMPLEMENTED_REMAINDER_FAMILIES=Object.freeze(['D01','D02','D16','D20','D24','D25','T01','T02','T03','T04','T09','T10','T11','T15','T16','T17','T18','T19','D21','T05','T06','T07','T08','T12','T13','T14','T20','T21','T22','T23','T24','T25','T26']);
export const IMPLEMENTED_REMAINDER_COUNTER_CARDS=Object.freeze(REMAINING_COUNTERS.filter(c=>IMPLEMENTED_REMAINDER_FAMILIES.includes(c.counterFamily)).map(c=>Object.freeze({...c,kind:'defense',playable:true,previewOnly:false})));
export const ALL_COUNTER_CARDS=Object.freeze([...ELEMENTAL_COUNTER_CARDS,...GENERIC_COUNTER_CARDS,...IMPLEMENTED_REMAINDER_COUNTER_CARDS]);
export const ELEMENTAL_COUNTER_BY_ID=Object.freeze(Object.fromEntries(ALL_COUNTER_CARDS.map(c=>[c.id,c])));
export const isElementalCounterSpec=s=>s?.type==='elementalCounter'&&ALL_COUNTER_CARDS.some(c=>
 c.counterFamily===s.family&&c.effectSpec.elementId===s.elementId&&c.effectSpec.turns===s.turns&&
 c.effectSpec.burn===s.burn&&c.effectSpec.wallHp===s.wallHp&&c.effectSpec.threshold===s.threshold&&
 c.effectSpec.reduction===s.reduction&&c.effectSpec.seconds===s.seconds&&c.effectSpec.decay===s.decay&&c.effectSpec.heal===s.heal);
