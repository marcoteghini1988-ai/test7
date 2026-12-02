import {FLEET_ELEMENTS} from './elementalAffinities.js';
const ranks=['Rara','Epica','Leggendaria'],suffix=['','-rarity-e','-rarity-l'];
const designs=[
 {id:'light-prism-deflector',name:'Lancia a Deflessione Prismatica',damage:[34,62,90],redirect:[.5,.65,.8]},
 {id:'light-photon-weave',name:'Lancia a Trama Fotonica',damage:[32,58,86],shield:[15,25,35]},
];
export const LIGHT_WEAPON_FAMILIES=Object.fromEntries(designs.map(d=>[d.id,ranks.map((rarita,i)=>{
 const p={familyId:d.id,slug:d.id,pattern:'next-'+d.id,nextBalanced:true,finalNominal:true,rarita,durationTurns:1,baseDamage:d.damage[i],...(d.redirect?{redirectFactor:d.redirect[i]}:{veilHp:d.shield[i]})};
 const description=d.redirect?'Con un Personaggio attivo, un colpo bloccato si devia una volta su un altro bersaglio valido per il '+Math.round(p.redirectFactor*100)+'% del danno. Si applicano le difese.':'Con un Personaggio attivo, un colpo a segno concede al supporto vivo con meno HP un velo da '+p.veilHp+' HP fino al prossimo turno proprio.';
 return {id:d.id+suffix[i],weaponFamilyId:d.id,originRarity:'Rara',evolutionStage:i,evolutionOf:i?d.id+suffix[i-1]:undefined,
 isWeaponEvolution:i>0,name:d.name,nome:d.name,rarity:rarita,rarita,kind:'support',category:'Robot Attack',categoria:'Supporto',sottotipo:'Robot Attack',
 elementId:'radiant',visualKey:FLEET_ELEMENTS.radiant.vfx,visualSymbol:FLEET_ELEMENTS.radiant.symbol,nativeFace:true,visualPending:false,playable:true,acquisitionPending:false,maxCopiesPerDeck:4-i,balancePending:true,effectProposed:description,
 effectSpec:{type:'deployMachine',hp:1,power:0,damageMode:'designed-shot',elementId:'radiant',durationTurns:1,weaponProfile:p}};
})]));
export const LIGHT_WEAPONS=Object.values(LIGHT_WEAPON_FAMILIES).flat();
export const LIGHT_WEAPONS_BY_ID=Object.fromEntries(LIGHT_WEAPONS.map(c=>[c.id,c]));
