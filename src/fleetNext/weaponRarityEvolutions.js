// Evoluzioni delle Carte Arma: stessa identita', stessa meccanica, rarita' crescente.
// Valori delle evoluzioni consolidati per la nuova battaglia (22 novembre 2026).
// Non genera immagini, non modifica le armi originali e non allunga i turni.
// Trifase I/II/III sono tre carte in SEQUENZA di combattimento, ognuna con
// una sua evoluzione di rarita': i due concetti sono intenzionalmente distinti.
import {NEXT_BALANCED_WEAPON_CARDS,NEXT_BALANCED_BY_ID,NEXT_BALANCED_FAMILIES} from './nextBalancedWeapons.js';
import {WIND_SPECIAL_WEAPONS,WIND_SPECIAL_BY_ID,WIND_SPECIAL_EVOLUTIONS} from './windSpecialWeapons.js';
import {APPROVED_BASE_WEAPONS} from './approvedBaseWeapons.js';
import {CONFIRMED_WEAPON_CARDS} from './confirmedWeaponCards.js';
import {MULTI_WEAPON_CARDS} from './multiWeaponCards.js';
import {DESIGNED_WEAPON_CARDS} from './designedWeaponCards.js';
import {CONFIRMED_TRANSFER_WEAPONS} from './confirmedTransferredWeapons.js';
import {DISCARD_WEAPONS} from './discardWeapon.js';
import {TEMP_SUPPORT_WEAPONS} from './temporarySupportWeapons.js';
import {SHIP_RARITIES} from './shipRarity.js';
import {MOTHER_RARITY_SCALING} from './motherBalance.js';
import {withApprovedWeaponSalvo} from './approvedWeaponSalvos.js';
import {scaleObject,description,weaponPrintCandidate,weaponStrategicPrintCandidate}
 from './weaponBalanceCalibration.js';
import waterCompletionRows from './waterCompletionCards20261201.json' with {type:'json'};

// Per mantenere una simile durata negli scontri alla pari, la potenza nominale
// segue gli HP delle navi, NON il tempo del timer. Non e' un moltiplicatore
// automatico alla partita: crea valori distinti sulle singole carte.
const HP_SCALE=Object.freeze(Object.fromEntries(SHIP_RARITIES.map((r,i)=>
 [r,MOTHER_RARITY_SCALING[i].hp])));
const COPIES=Object.freeze({Comune:5,Rara:4,Epica:3,Leggendaria:2});
const SUFFIX=Object.freeze({Rara:'r',Epica:'e',Leggendaria:'l'});
const withApprovedSalvo=withApprovedWeaponSalvo;
export const WEAPON_BASE_CARDS=Object.freeze([
 ...APPROVED_BASE_WEAPONS,...CONFIRMED_WEAPON_CARDS,...MULTI_WEAPON_CARDS,
 ...DESIGNED_WEAPON_CARDS,...CONFIRMED_TRANSFER_WEAPONS,
 ...DISCARD_WEAPONS,...TEMP_SUPPORT_WEAPONS
].map(withApprovedSalvo));
function evolveOne(base,rarita,previousId){
 const index=SHIP_RARITIES.indexOf(base.rarita),next=SHIP_RARITIES.indexOf(rarita);
 if(index<0||next<=index)throw Error('Evoluzione arma non valida '+base.id);
 // Fattore HP originario. I coefficienti WEAPON_RARITY_POWER rimangono
 // esclusivamente nella matrice diagnostica fino al collaudo delle nuove regole.
 const factor=HP_SCALE[rarita]/HP_SCALE[base.rarita];
 const spec=Object.freeze(scaleObject(base.effectSpec,factor));
 const id=base.id+'-rarity-'+SUFFIX[rarita];
 const maxCopies=base.maxCopiesPerDeck===1?1:COPIES[rarita];
 return withApprovedSalvo({...base,id,name:base.name,nome:base.name,rarita,
  rarity:rarita,weaponFamilyId:base.id,originRarity:base.rarita,
  evolutionOf:previousId,evolutionStage:next-index,isWeaponEvolution:true,
  playable:true,nativeFace:true,acquisitionPending:false,balancePending:false,
  weaponValuesNearFinal:true,
  maxCopiesPerDeck:maxCopies,effectSpec:spec,
  effectProposed:description(base,spec),
  visualBrief:(base.visualBrief||'Arma '+base.name)+
   ' Evoluzione '+rarita+': armamento piu potente, stessa funzione e stesso elemento.'
 });
}
export const EVOLVED_WEAPON_CARDS=Object.freeze(WEAPON_BASE_CARDS.flatMap(base=>{
 const start=SHIP_RARITIES.indexOf(base.rarita);
 if(start<0)throw Error('Rarita di origine non valida: '+base.id);
 let previousId=base.id;
 return SHIP_RARITIES.slice(start+1).map(r=>{
  const evolved=evolveOne(base,r,previousId);previousId=evolved.id;return evolved;
 });
}));
export const ALL_WEAPON_CARDS=Object.freeze([...WEAPON_BASE_CARDS,...EVOLVED_WEAPON_CARDS]);
export const ALL_WEAPON_BY_ID=Object.freeze(Object.fromEntries(ALL_WEAPON_CARDS.map(c=>[c.id,c])));
 // Un catalogo separato di valori candidati da mostrare prima della grafica.
 // Non altera ALL_WEAPON_CARDS, usato dagli attuali combattimenti e test.
 export const WEAPON_PRINT_CANDIDATES=Object.freeze(ALL_WEAPON_CARDS.map(weaponPrintCandidate));
 export const WEAPON_PRINT_CANDIDATE_BY_ID=Object.freeze(Object.fromEntries(
  WEAPON_PRINT_CANDIDATES.map(card=>[card.id,card])
 ));
// Numeri nominali quasi definitivi delle 235 Armi per la battaglia strategica.
// Identita' e vecchi salvataggi restano intatti, la grafica non viene cambiata.
export const WEAPON_STRATEGIC_PRINT_CANDIDATES=Object.freeze(
 ALL_WEAPON_CARDS.map(weaponStrategicPrintCandidate));
export const WEAPON_STRATEGIC_PRINT_BY_ID=Object.freeze(Object.fromEntries(
 WEAPON_STRATEGIC_PRINT_CANDIDATES.map(c=>[c.id,c])
));
// Alias ufficiale: la plancia usa gia' questi valori per visualizzare i numeri.
export const WEAPON_NEAR_FINAL_VALUES=WEAPON_STRATEGIC_PRINT_CANDIDATES;
export const WEAPON_NEAR_FINAL_BY_ID=Object.freeze({...WEAPON_STRATEGIC_PRINT_BY_ID,...NEXT_BALANCED_BY_ID,...WIND_SPECIAL_BY_ID});
// I fronti Acqua in revisione riportano i valori della matrice strategica.
// La partita deve usare proprio quegli HP: il vecchio profilo provvisorio
// era piu' basso per Bassa/Alta Marea e per l'Ariete evoluto.
const WATER_COMPLETION_IDS=new Set(waterCompletionRows.map(row=>row.id));
const currentWeapon=weapon=>WATER_COMPLETION_IDS.has(weapon.id)?WEAPON_NEAR_FINAL_BY_ID[weapon.id]:weapon;
for(const row of waterCompletionRows){
 const p=WEAPON_NEAR_FINAL_BY_ID[row.id]?.effectSpec?.weaponProfile;
 if(!p||row.baseDamage!=null&&p.baseDamage!==row.baseDamage||
  row.damagePerDiscard!=null&&p.damagePerDiscard!==row.damagePerDiscard||
  row.maxDamage!=null&&p.maxDamage!==row.maxDamage||
  row.damageTiers&&row.damageTiers.some((n,i)=>p.damages?.[i]!==n))
  throw Error('Carta Acqua differente dal fronte stampato: '+row.id);
}
// La matrice storica 235 resta riproducibile; il catalogo corrente usa gli HP stampati.
export const CURRENT_WEAPON_CARDS=Object.freeze([...ALL_WEAPON_CARDS.map(currentWeapon),...NEXT_BALANCED_WEAPON_CARDS,...WIND_SPECIAL_WEAPONS]);
export const CURRENT_WEAPON_BY_ID=Object.freeze(Object.fromEntries(CURRENT_WEAPON_CARDS.map(c=>[c.id,c])));
export const WEAPON_EVOLUTION_FAMILIES=Object.freeze(Object.fromEntries(
 WEAPON_BASE_CARDS.map(base=>[base.id,Object.freeze([
  base,...EVOLVED_WEAPON_CARDS.filter(c=>c.weaponFamilyId===base.id)
 ].map(currentWeapon))
 ])
));
export const weaponFamily=id=>{
 const c=CURRENT_WEAPON_BY_ID[id];return c?(WEAPON_EVOLUTION_FAMILIES[c.weaponFamilyId||c.id]||NEXT_BALANCED_FAMILIES[c.weaponFamilyId||c.id]||WIND_SPECIAL_EVOLUTIONS[c.weaponFamilyId||c.id]):null;
};
export const weaponAtRarity=(id,rarita)=>weaponFamily(id)?.find(c=>c.rarita===rarita)||null;
export const weaponNextEvolution=id=>{
 const f=weaponFamily(id),c=CURRENT_WEAPON_BY_ID[id];if(!f||!c)return null;
 const next=SHIP_RARITIES[SHIP_RARITIES.indexOf(c.rarita)+1];
 return next?f.find(w=>w.rarita===next)||null:null;
};
if(WEAPON_BASE_CARDS.length!==73||EVOLVED_WEAPON_CARDS.length!==162||
 ALL_WEAPON_CARDS.length!==235||Object.keys(ALL_WEAPON_BY_ID).length!==235||
 Object.keys(WEAPON_EVOLUTION_FAMILIES).length!==73||
 WEAPON_BASE_CARDS.some(c=>!weaponAtRarity(c.id,'Leggendaria')))
 throw Error('Progressione delle 73 famiglie di Armi non completa');
