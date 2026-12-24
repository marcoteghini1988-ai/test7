import {motherCombatStatsForRarity} from './fleetNext/shipRarity.js';
import {STRATEGIC_NO_DRAIN_BALANCE} from './fleetNext/strategicNoDrainBalance.js';
import {motherPanelData} from './motherPanelData.js';
const ids=new Set(['mother-R01-0','mother-E01-0','mother-E01-1','mother-E02-0','mother-E02-1']);
export const hasGuardianCommonFace=id=>ids.has(id);
const root=(import.meta.env?.VITE_ASSET_ROOT||((import.meta.env?.BASE_URL||'/')+'assets')).replace(/\/+$/,'');
export const guardianCommonArt=id=>hasGuardianCommonFace(id)?root+'/guardian-common-faces/'+id+'.webp':null;
export function guardianCommonFields(id,locale='it'){
 if(!hasGuardianCommonFace(id))return null;
 const it=locale==='it',shipId=id.split('-')[1],tier=Number(id.split('-')[2]),rarity=tier===1?'Rara':'Comune',stats=motherCombatStatsForRarity(rarity,shipId);
 const hp=Math.round(stats.maxHp*STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarity]);
 const primary=`HP ${hp}   ·   ${it?'ATT':'ATK'} ${stats.attackPower}   ·   ${it?'DIF':'DEF'} ${stats.defensePercent}%`;
 const p=motherPanelData(shipId,locale),components=p.components;
 const lines=it?[components[0].label+' '+components[0].value+' · '+components[1].label+' '+components[1].value+' ·',components[2].label+' '+components[2].value,...p.shots.map(s=>s.label+': '+s.cost)]:[components[0].label+' '+components[0].value+' · '+components[1].label+' '+components[1].value+' · Control','Unit '+components[2].value,...p.shots.map(s=>s.label+': '+s.cost)];
 return {name:shipId==='E02'?'VORTILUCE':shipId==='E01'?'NEFELARCA':'FALCO BINARIO',category:it?'MACCHINA MADRE':'MOTHER MACHINE',context:shipId==='E02'?(it?'VENTO':'WIND'):shipId==='E01'?(it?'GHIACCIO':'ICE'):(it?'METALLO':'METAL'),primary,lines,description:[primary,...lines].join(' · '),locale:it?'it':'en',fixed:true,tier,rarity:tier===1?(it?'RARA':'RARE'):(it?'COMUNE':'COMMON'),glyph:'M32 4L46 27L58 34L56 52L46 52L44 45L32 51L20 45L18 52L8 52L6 34L18 27ZM32 16L25 32L32 41L39 32Z',accent:'#78cae9',labelColor:'#78cae9',miniPrimary:primary};
}
