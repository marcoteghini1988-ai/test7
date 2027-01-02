import {pairedComboHas,pairedComboFacePath} from './pairedComboMedia.js';
import {standaloneComboHas,standaloneComboFrontPath} from './standaloneComboMedia.js';
import {hasEnergy40Front} from './energy40Fronts.js';
import {hasExpansionFront,expansionFrontPath} from './robotExpansionFronts.js';
import {hasCounter40Front} from './counter40Fronts.js';
import {hasD02Front} from './counterD02Fronts.js';
import {hasStrategyFront} from './strategyFrontRegistry.js';
import {fullBleedArt,hasLegendaryFront} from './legendaryFronts.js';
import metalWords from './fleetNext/metalCardTexts.json' with {type:'json'};
import lightWords from './fleetNext/lightCardTexts.json' with {type:'json'};
import waterWords from './fleetNext/waterCardTexts.json' with {type:'json'};
import lightningWords from './fleetNext/lightningCardTexts.json' with {type:'json'};
import earthWords from './fleetNext/earthCardTexts.json' with {type:'json'};
import gravityWords from './fleetNext/gravityCardTexts.json' with {type:'json'};
import {robotAttackBasePath} from './robotAttackArt.js';
import {SHADOW_TEXT_BASES} from './fleetNext/shadowWeaponArt.js';
import {WATER_WEAPON_CARD_IDS} from './waterWeaponSpec.js';
import {ICE_WEAPON_CARD_IDS} from './iceWeaponSpec.js';
import {WIND_APPROVED_CARD_IDS} from './windCardText.js';
import {CORE_TARGETING_CARD_IDS} from './coreTargetingSpec.js';
import {FAN_FRAGMENT_CARD_IDS} from './fanFragmentSpec.js';
import {THERMAL_FIRE_CARD_IDS} from './thermalFireSpec.js';
import {BATCH_WEAPON_CARD_IDS} from './weaponBatchSpec.js';
import {FIRE_OVERLOAD_CARD_IDS} from './fireOverloadSpec.js';
import {PROBE_HAMMER_CARD_IDS} from './probeHammerSpec.js';
import {CORE_FAMILY} from './coreThunderSpec.js';
import {STORM_CAPACITOR_CARD_IDS} from './stormCapacitorSpec.js';
import {COMMAND_LANCE_CARD_IDS} from './commandLanceSpec.js';
export const LOCALIZED_WEAPON_CARD_IDS=Object.freeze([CORE_FAMILY,CORE_FAMILY+'-rarity-e',CORE_FAMILY+'-rarity-l',...PROBE_HAMMER_CARD_IDS,...COMMAND_LANCE_CARD_IDS,...STORM_CAPACITOR_CARD_IDS,...BATCH_WEAPON_CARD_IDS,...FIRE_OVERLOAD_CARD_IDS,...THERMAL_FIRE_CARD_IDS,...FAN_FRAGMENT_CARD_IDS,...CORE_TARGETING_CARD_IDS,...WATER_WEAPON_CARD_IDS,...ICE_WEAPON_CARD_IDS,...WIND_APPROVED_CARD_IDS,...Object.keys(SHADOW_TEXT_BASES)]);
import {COMMAND_STRATEGY_IDS,FOURTH_STRATEGY_IDS} from './strategyBattleTiming.js';
export const APPROVED_STRATEGY_CARD_IDS=Object.freeze([
 ...COMMAND_STRATEGY_IDS, ...FOURTH_STRATEGY_IDS,
 ...Array.from({length:10},(_,i)=>'strategy-'+String(i+1).padStart(2,'0')),
 ...['21','22','25','31','32','34-c','34-r','34-e','34-l'].map(number=>'strategy-'+number)
]);
export const robotAttackWords=Object.freeze({...gravityWords,...earthWords,...lightningWords,...waterWords,...lightWords,...metalWords});
export const hasCardTextLayer=id=>pairedComboHas(id)||standaloneComboHas(id)||hasExpansionFront(id)||hasLegendaryFront(id)||hasEnergy40Front(id)||hasCounter40Front(id)||hasD02Front(id)||hasStrategyFront(id)||Object.hasOwn(robotAttackWords,id)||LOCALIZED_WEAPON_CARD_IDS.includes(id)||APPROVED_STRATEGY_CARD_IDS.includes(id);
const ASSET_ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export function robotAttackTextPath(id,locale){
 if(Object.hasOwn(robotAttackWords,id)||WIND_APPROVED_CARD_IDS.includes(id)||
  (Object.hasOwn(SHADOW_TEXT_BASES,id)&&robotAttackBasePath(id)))
  return ASSET_ROOT+'/fleet-weapon-fronts/robot-attack/text/'+locale+'/'+id+'.svg';
 return null;
}
export const gravityCardTextPath=(id,locale)=>Object.hasOwn(gravityWords,id)?robotAttackTextPath(id,locale):null;
export const strategyCardTextPath=(id,locale)=>APPROVED_STRATEGY_CARD_IDS.includes(id)?ASSET_ROOT+'/strategy-cards/text/'+locale+'/'+id+'.svg':null;
export function cardTextBasePath(id){
 if(pairedComboHas(id))return pairedComboFacePath(id);
 if(standaloneComboHas(id))return standaloneComboFrontPath(id);
 if(hasExpansionFront(id))return expansionFrontPath(id);
 if(hasLegendaryFront(id)||hasEnergy40Front(id)||hasCounter40Front(id)||hasD02Front(id)||hasStrategyFront(id))return fullBleedArt(id);
 const robot=robotAttackBasePath(id);
 if(robot)return robot;
 if(Object.hasOwn(SHADOW_TEXT_BASES,id))return SHADOW_TEXT_BASES[id];
 if(APPROVED_STRATEGY_CARD_IDS.includes(id))return ASSET_ROOT+'/strategy-cards/'+id+'-text-base.jpg';
 return LOCALIZED_WEAPON_CARD_IDS.includes(id)?ASSET_ROOT+'/fleet-weapon-fronts/'+id+'-text-base.png':null;
}
export const CARD_TEXT_REGIONS=Object.freeze([{left:680,top:350,width:1710,height:210},{left:1090,top:2855,width:892,height:140},
 {left:440,top:3140,width:2195,height:930},{left:1110,top:4180,width:852,height:140}]);

