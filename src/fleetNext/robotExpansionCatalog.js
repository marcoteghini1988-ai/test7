// Approved 554 Robot Attack editions, eligible for ordinary acquisition.
import rows from './robotExpansionData.json' with {type:'json'};
import {FLEET_ELEMENTS} from './elementalAffinities.js';
const copies={Comune:5,Rara:4,Epica:3,Leggendaria:2};
function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
export const EXPANSION_EDITION_ROWS=freeze(rows);
export const EXPANSION_EDITION_BY_ID=Object.freeze(Object.fromEntries(rows.map(r=>[r.id,r])));
export const EXPANSION_WEAPON_CARDS=freeze(rows.map(r=>{
 const element=FLEET_ELEMENTS[r.elementId],recipe=r.recipe;
 const profile={pattern:'robot-expansion-v1',expansion:true,finalNominal:true,damageMode:'designed-shot',familyId:r.familyId,rarita:r.rarity,durationTurns:r.durationTurns,signatureId:r.signatureId,expansionRecipe:recipe};
 return {id:r.id,weaponFamilyId:r.familyId,evolutionStage:r.evolutionStage,isWeaponEvolution:!!r.evolutionOf,evolutionOf:r.evolutionOf,originRarity:r.originRarity,name:r.nameEn,nome:r.name,rarita:r.rarity,rarity:r.rarity,kind:'support',category:'Robot Attack',categoria:'Supporto',sottotipo:'Robot Attack',elementId:r.elementId,visualKey:element.vfx,visualSymbol:element.symbol,nativeFace:true,playable:!!recipe,acquisitionPending:false,fixtureOnly:false,expansion:true,visualPending:false,maxCopiesPerDeck:copies[r.rarity],balancePending:false,weaponValuesNearFinal:true,expansionRecipe:recipe,attackName:r.attackName,effectProposed:r.italian.attackText,description:r.english?.description||r.italian.attackText,effectSpec:{type:'deployMachine',hp:1,power:0,damageMode:'designed-shot',elementId:r.elementId,durationTurns:r.durationTurns,weaponProfile:profile,expansionRecipe:recipe}};
}));
export const EXPANSION_WEAPON_BY_ID=Object.freeze(Object.fromEntries(EXPANSION_WEAPON_CARDS.map(c=>[c.id,c])));
export const EXPANSION_WEAPON_FAMILIES=Object.freeze(Object.fromEntries(EXPANSION_WEAPON_CARDS.filter(c=>!c.isWeaponEvolution).map(c=>[c.id,Object.freeze(EXPANSION_WEAPON_CARDS.filter(x=>x.weaponFamilyId===c.id))])));
if(EXPANSION_WEAPON_CARDS.length!==554||Object.keys(EXPANSION_WEAPON_BY_ID).length!==554||Object.keys(EXPANSION_WEAPON_FAMILIES).length!==209)throw Error('Incomplete Robot Attack expansion');
