import {ROBOT_ATTACK_FRONTS} from '../robotAttackArt.js';
import {SHADOW_WEAPON_FRONTS} from './shadowWeaponArt.js';
import {CORE_TARGETING_CARD_IDS} from '../coreTargetingSpec.js';
import {FAN_FRAGMENT_CARD_IDS} from '../fanFragmentSpec.js';
import {THERMAL_FIRE_CARD_IDS} from '../thermalFireSpec.js';
import {BATCH_WEAPON_CARD_IDS} from '../weaponBatchSpec.js';
import {FIRE_OVERLOAD_CARD_IDS} from '../fireOverloadSpec.js';
import redWeaponFronts from './redWeaponFronts.json' with {type:'json'};
const ASSET_ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export const OFFICIAL_WEAPON_FRONT_BY_ID=Object.freeze({
 ...SHADOW_WEAPON_FRONTS,
 ...Object.fromEntries(CORE_TARGETING_CARD_IDS.map(id=>[id,`${ASSET_ROOT}/fleet-weapon-fronts/${id}.png`])),
 ...Object.fromEntries(FAN_FRAGMENT_CARD_IDS.map(id=>[id,`${ASSET_ROOT}/fleet-weapon-fronts/${id}.png`])),
 ...Object.fromEntries(THERMAL_FIRE_CARD_IDS.map(id=>[id,`${ASSET_ROOT}/fleet-weapon-fronts/${id}.png`])),
 ...Object.fromEntries(FIRE_OVERLOAD_CARD_IDS.map(id=>[id,`${ASSET_ROOT}/fleet-weapon-fronts/${id}.png`])),
 ...Object.fromEntries(BATCH_WEAPON_CARD_IDS.filter(id=>!Object.hasOwn(ROBOT_ATTACK_FRONTS,id)).map(id=>[id,`${ASSET_ROOT}/fleet-weapon-fronts/${id}.png`])),
 ...ROBOT_ATTACK_FRONTS
});
export const officialWeaponFacePath=id=>OFFICIAL_WEAPON_FRONT_BY_ID[id]||null;
// Gli originali restano verificabili; si usa una variante PNG solo dopo che
// la pipeline ha materializzato e verificato il fronte con pannello rosso.
const redFrontIds=new Set(redWeaponFronts);
export function officialWeaponDisplayFacePath(id){
 if(Object.hasOwn(ROBOT_ATTACK_FRONTS,id))return ROBOT_ATTACK_FRONTS[id];
 return redFrontIds.has(id)&&officialWeaponFacePath(id)?`${ASSET_ROOT}/fleet-weapon-fronts-red/${id}.png`:officialWeaponFacePath(id);
}

