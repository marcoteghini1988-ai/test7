import {newComboAsset} from './newComboAssetRoot.js';
import {ROBOT_COMBO_BY_ID,robotComboPairFor} from './fleetNext/robotComboCards.js';
import {FLEET_ELEMENTS} from './fleetNext/elementalAffinities.js';
import {normalizeCardTextLocale,getCardTextLocale} from './cardTextLocale.js';
export const pairedComboHas=id=>Object.hasOwn(ROBOT_COMBO_BY_ID,id);
export function pairedComboFacePath(id,language=getCardTextLocale()){return pairedComboHas(id)?newComboAsset('pairs/faces/'+normalizeCardTextLocale(language)+'/'+id+'.webp'):null;}
const enElement={ionic:'Lightning',plasma:'Fire',refrigerant:'Water',cryogenic:'Ice',aerial:'Wind',mineral:'Earth',metallic:'Metal',radiant:'Light',void:'Shadow',gravity:'Gravity'};
const enRarity={Epica:'Epic',Leggendaria:'Legendary'};
export function pairedComboFields(id,language=getCardTextLocale()){
 const c=ROBOT_COMBO_BY_ID[id],p=robotComboPairFor(id);if(!c||!p)return null;
 const locale=normalizeCardTextLocale(language),it=locale==='it',mate=ROBOT_COMBO_BY_ID[c.comboMateId],name=it?c.nome:c.name;
 const cost=(it?'Coppia: ':'Pair: ')+p.cost+(it?' Energia':' Energy')+(p.cost?' '+(it?FLEET_ELEMENTS[p.costElement].name:enElement[p.costElement]):'');
 const description=(p.mode==='synergy'?(it?'Da sola: '+c.effectSpec.weaponProfile.baseDamage+' HP, senza Energia. ':'Solo: '+c.effectSpec.weaponProfile.baseDamage+' HP, no Energy. '):(it?'Solo in coppia. ':'Pair only. '))+(it?'Con '+mate.nome+' nello stesso turno: '+p.name+'. '+p.descriptionIt:'With '+mate.name+' in the same turn: '+p.nameEn+'. '+p.description)+' '+cost;
 return {name,locale,category:'ROBOT ATTACK',context:it?c.attackName:c.attackNameEn,primary:'ATK '+(p.mode==='synergy'?c.effectSpec.weaponProfile.baseDamage:p.damage)+' HP',description,lines:[],cost,duration:it?'1 turno':'1 turn',tier:p.rarity==='Epica'?2:3,rarity:(it?p.rarity:enRarity[p.rarity]).toUpperCase(),accent:'#FF594C',labelColor:'#FF594C',combo:true,pairBaked:true,patch:pairedComboFacePath(id,locale),fixed:true};
}

// Authored elemental flight/contact rasters are already approved building blocks.
// Each physical half has a distinct solo audio identity; one shared bonus cue per pair.
const visuals=Object.freeze({
 s01:['acqua-01','fulmine-arc','fulmine-arc'],s02:['fuoco-02','vento-03','vento-09'],
 s03:['acqua-05','ghiaccio-06','ghiaccio-08'],s04:['terra-02','metallo-02','metallo-07'],
 s05:['ghiaccio-08','vento-06','vento-03'],s06:['ombra-04','metallo-07','metallo-02'],
 s07:['fuoco-07','terra-04','terra-05'],s08:['luce-09','acqua-09','acqua-01'],
 s09:['gravita-05','vento-09','vento-06'],s10:['fulmine-arc','ombra-04','ombra-04'],
 b01:[null,null,'fulmine-arc'],b02:[null,null,'gravita-06'],b03:[null,null,'ghiaccio-08'],
 b04:[null,null,'vento-03'],b05:[null,null,'acqua-09'],b06:[null,null,'ombra-04'],
 b07:[null,null,'gravita-05'],b08:[null,null,'metallo-07'],b09:[null,null,'fulmine-arc'],
 b10:[null,null,'gravita-06']
});
export function pairedComboVisual(id,phase='combo'){
 const c=ROBOT_COMBO_BY_ID[id];if(!c)return null;return visuals[c.comboPairId]?.[phase==='solo'?id.endsWith('-a')?0:1:2]||null;
}
export function pairedComboCueKey(id,phase){const c=ROBOT_COMBO_BY_ID[id];return c?(phase==='solo'?id:'pair-'+c.comboPairId):null;}
export function pairedComboCueUrl(id,role,phase){const key=pairedComboCueKey(id,role);return key?newComboAsset('pairs/audio/'+key+'-'+phase+'.mp3'):null;}

import {standaloneRasterUrl,preloadStandaloneRasters} from './standaloneComboMedia.js';
export function preloadPairedCombo(id){const c=ROBOT_COMBO_BY_ID[id];if(!c)return Promise.resolve([]);const v=[...new Set([pairedComboVisual(id,'solo'),pairedComboVisual(id,'combo')].filter(Boolean))];const urls=v.flatMap(key=>['flight','contact'].map(phase=>standaloneRasterUrl(key,phase)));if(c.comboPairId==='s04')urls.push(standaloneRasterUrl('metallo-guard','contact'));return preloadStandaloneRasters(urls);}
