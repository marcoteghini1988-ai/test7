import {TERRAIN_OVERHAUL_CARD_IDS,terrainOverhaulText,terrainOverhaulProfile} from '../../src/overhaul/terrainOverhaul.js';
console.log(JSON.stringify(TERRAIN_OVERHAUL_CARD_IDS.map(id=>{
 const p=terrainOverhaulProfile(id);return {id,key:p.key,badge:p.element.badge,mode:p.mode,en:terrainOverhaulText(id,'en'),it:terrainOverhaulText(id,'it')};
})));
