import {EVENT_HORIZON} from './fleetNext/officialMotherIds.js';
import {motherCombatStatsForRarity,SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {motherPanelData} from './motherPanelData.js';
const root=(import.meta.env?.VITE_ASSET_ROOT||((import.meta.env?.BASE_URL||'/')+'assets')).replace(/\/+$/,'');
// The production release's older common asset pin predates these four approved faces.
// This fixed pin contains byte-identical copies of the current original art. Offline paths remain local.
const faceRoot=root.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/3eba50c514bfe0c212ac690123667e8730fe7da0/public/assets':root;
export const hasEventHorizonFace=id=>EVENT_HORIZON.releaseReady&&/^mother-L-GRAVITY-[0-3]$/.test(id);
export const eventHorizonArt=id=>hasEventHorizonFace(id)?faceRoot+'/mother-cards/event-horizon/'+SHIP_RARITIES[Number(id.at(-1))]+'.png':null;
export function eventHorizonFields(id,locale='it'){
 if(!hasEventHorizonFace(id))return null;
 const it=locale==='it',tier=Number(id.at(-1)),rarity=SHIP_RARITIES[tier],stats=motherCombatStatsForRarity(rarity,EVENT_HORIZON.id);
 const primary=`HP ${stats.maxHp} · ${it?'ATT':'ATK'} ${stats.attackPower} · ${it?'DIF':'DEF'} ${stats.defensePercent}%`;
 const p=motherPanelData(EVENT_HORIZON.id,locale),c=p.components;
 const lines=[c[0].label+' '+c[0].value+' · '+c[1].label+' '+c[1].value,c[2].label+' '+c[2].value,...p.shots.map((s,i)=>s.label+': '+s.cost+' · '+[17,34][i]+'% HP'),it?'Ricarica: 1 / 2 turni propri':'Cooldown: 1 / 2 own turns'];
 return {name:it?'NUCLEO DEL COLLASSO':'COLLAPSE CORE',category:it?'MACCHINA MADRE':'MOTHER MACHINE',context:it?'GRAVITÀ':'GRAVITY',primary,lines,description:[primary,...lines].join(' · '),locale:it?'it':'en',fixed:true,tier,rarity:(it?SHIP_RARITIES:['Common','Rare','Epic','Legendary'])[tier].toUpperCase(),glyph:'M32 4L46 27L58 34L56 52L46 52L44 45L32 51L20 45L18 52L8 52L6 34L18 27ZM32 16L25 32L32 41L39 32Z',accent:'#C8A6FF',labelColor:'#C8A6FF',miniPrimary:primary};
}
export function eventHorizonMachineFields(rarity,locale){
 const fields=eventHorizonFields('mother-L-GRAVITY-'+SHIP_RARITIES.indexOf(rarity),locale);
 if(!fields)return null;
 return {name:fields.name,elementId:'gravity',element:fields.context,rarity:fields.rarity,category:fields.category,stats:motherCombatStatsForRarity(rarity,EVENT_HORIZON.id),fields:[]};
}
