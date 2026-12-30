import {STANDALONE_COMBO_ROWS} from './standaloneComboData.js';
import {FLEET_ELEMENTS} from './elementalAffinities.js';
const copies={Rara:4,Epica:3,Leggendaria:2};
export const STANDALONE_COMBO_CARDS=Object.freeze(STANDALONE_COMBO_ROWS.map(r=>{
 const element=FLEET_ELEMENTS[r.elementId],recipe=Object.freeze({placementEnergy:r.cost,placementTarget:{pick:'selected'},stages:[{turn:1,actions:[]}],standaloneCombo:true});
 const profile=Object.freeze({pattern:'robot-expansion-v1',expansion:true,standaloneCombo:true,finalNominal:true,damageMode:'designed-shot',familyId:r.id,rarita:r.rarity,durationTurns:1,expansionRecipe:recipe});
 return Object.freeze({id:r.id,weaponFamilyId:r.id,name:r.nameEn,nome:r.name,rarita:r.rarity,rarity:r.rarity,kind:'support',category:'Robot Attack',categoria:'Supporto',sottotipo:'Robot Attack Combo',standaloneCombo:true,elementId:r.elementId,visualKey:element.vfx,visualSymbol:element.symbol,nativeFace:true,playable:true,acquisitionPending:false,fixtureOnly:false,expansion:true,visualPending:false,maxCopiesPerDeck:copies[r.rarity],balancePending:false,weaponValuesNearFinal:true,expansionRecipe:recipe,attackName:r.attackName,effectProposed:r.it,description:r.en,effectSpec:Object.freeze({type:'deployMachine',hp:1,power:0,damageMode:'designed-shot',elementId:r.elementId,durationTurns:1,weaponProfile:profile,expansionRecipe:recipe})});
}));
export const STANDALONE_COMBO_CARD_BY_ID=Object.freeze(Object.fromEntries(STANDALONE_COMBO_CARDS.map(c=>[c.id,c])));
if(STANDALONE_COMBO_CARDS.length!==53||Object.keys(STANDALONE_COMBO_CARD_BY_ID).length!==53)throw Error('Incomplete standalone Combo catalog');
