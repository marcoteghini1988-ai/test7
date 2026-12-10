// Four secret Strategy cards, isolated from all ordinary acquisition pools.
// The planned fourth echo of Gravity is summon-only: the fixed value 125 is
// a review placeholder, not yet an official collectible Mother profile.
import {LEGENDARY_MOTHER_PROFILES} from '../fleetNext/motherBalance.js';
import {FLEET_ELEMENT_IDENTITIES} from '../fleetNext/elementalAffinities.js';
const entries=[
 ['C01','plasma',null],['E02','aerial',null],['N00','ionic',null],
 ['C02','refrigerant',null],['E01','cryogenic',null],['L03','mineral',null],
 ['L01','radiant',null],['C03','void',null],['R01','metallic',null],
 ['guardian-gravity-echo','gravity',125]
];
export const GUARDIAN_COMBO_MOTHERS=Object.freeze(entries.map(([id,element,provisionalAttack])=>{
 if(provisionalAttack==null&&!FLEET_ELEMENT_IDENTITIES[id]?.includes(element))throw Error('Wrong Mother affinity '+id);
 return Object.freeze({id,element,attackPower:provisionalAttack??LEGENDARY_MOTHER_PROFILES[id].attackPower,
  ...(provisionalAttack!=null?{summonOnly:true,provisional:true}:{})});
}));
const definitions=[
 ['storm','Storm of Three','Tempesta dei Tre',0,3,false],
 ['frost','Frozen Cataclysm','Cataclisma Glaciale',3,6,false],
 ['eclipse','Eclipse of Steel','Eclissi d’Acciaio',6,9,false],
 ['convergence','Convergence of Ten','Convergenza dei Dieci',0,10,true]
];
export const GUARDIAN_COMBO_CARDS=Object.freeze(definitions.map(([key,name,nome,start,end,mythic])=>{
 const summons=Object.freeze(GUARDIAN_COMBO_MOTHERS.slice(start,end)),nominalDamage=summons.reduce((n,m)=>n+m.attackPower,0);
 return Object.freeze({id:'strategy-guardian-combo-'+key,name,nome,kind:'attack',category:'Strategia',categoria:'Strategia',
  rarita:'Leggendaria',displayRarity:mythic?'Mitica':'Leggendaria',mythic,playable:true,nativeFace:true,maxCopiesPerDeck:1,
  specialAcquisitionPending:true,balancePending:mythic,effectProposed:'Summon '+summons.length+' distinct Mother Machine echoes. One combined attack deals their summed base attack without Energy.',
  effectSpec:Object.freeze({type:'guardianCombo',key,summons,nominalDamage,energyCost:0,mythic})});
}));
export const GUARDIAN_COMBO_BY_ID=Object.freeze(Object.fromEntries(GUARDIAN_COMBO_CARDS.map(c=>[c.id,c])));
export const guardianComboCard=id=>GUARDIAN_COMBO_BY_ID[id]||null;
const assetRoot=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export const guardianComboFacePath=(id,locale='en',preview=false)=>guardianComboCard(id)?assetRoot+'/guardian-combo/'+(preview?'preview/':'')+(locale==='it'?'it':'en')+'/'+id+'.webp':null;
