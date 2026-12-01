import {motherCombatStatsForRarity,SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {STRATEGIC_NO_DRAIN_BALANCE} from './fleetNext/strategicNoDrainBalance.js';

// The raster asset contains only art, approved frame geometry and the two
// emblems. Words and numeric values stay outside it for EN/IT localization.
const rarityKey=Object.freeze({Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'});
const rarityInk=Object.freeze({Comune:'#C9D8E1',Rara:'#F3D0AA',Epica:'#E7EDF5',Leggendaria:'#F5FAFF'});
const motherCardModels=Object.freeze({
 N00:Object.freeze({folder:'voltillery',elementId:'ionic'}),
 C01:Object.freeze({folder:'lince-solare',elementId:'plasma'})
});
const translations=Object.freeze({
 en:Object.freeze({
  name:'VOLTILLERY',element:'LIGHTNING',category:'MOTHER MACHINE',
  rarity:Object.freeze({Comune:'COMMON',Rara:'RARE',Epica:'EPIC',Leggendaria:'LEGENDARY'}),
  stats:(hp,attack,defense)=>`HP ${hp}   •   ATK ${attack}   •   DEF ${defense}%`,
  basic:Object.freeze([
   'CENTRAL CANNON',
   '2 ENERGY CARDS  ·  Quick shot, 1 target',
   '4 ENERGY CARDS  ·  Charged shot, 1 target'
  ]),
  epic:Object.freeze([
   'CENTRAL CANNON  ·  1 TARGET',
   '2 cards quick / 4 cards charged',
   'TWIN ARC  ·  4 ENERGY CARDS',
   'Up to 2 targets'
  ]),
  legendary:Object.freeze([
   'CENTRAL CANNON  ·  2 / 4 ENERGY CARDS',
   'COUPLED DISCHARGE  ·  4 ENERGY CARDS',
   'Cannon hits one target; arcs strike a second.'
  ])
 }),
 it:Object.freeze({
  name:'VOLTILLERY',element:'FULMINE',category:'MACCHINA MADRE',
  rarity:Object.freeze({Comune:'COMUNE',Rara:'RARA',Epica:'EPICA',Leggendaria:'LEGGENDARIA'}),
  stats:(hp,attack,defense)=>`HP ${hp}   •   ATT ${attack}   •   DIF ${defense}%`,
  basic:Object.freeze([
   'CANNONE CENTRALE',
   '2 CARTE ENERGIA  ·  Colpo rapido, 1 bersaglio',
   '4 CARTE ENERGIA  ·  Colpo caricato, 1 bersaglio'
  ]),
  epic:Object.freeze([
   'CANNONE CENTRALE  ·  1 BERSAGLIO',
   '2 carte rapido / 4 carte caricato',
   'DOPPIO ARCO  ·  4 CARTE ENERGIA',
   'Fino a 2 bersagli'
  ]),
  legendary:Object.freeze([
   'CANNONE CENTRALE  ·  2 / 4 CARTE ENERGIA',
   'SCARICA COMBINATA  ·  4 CARTE ENERGIA',
   'Cannone sul primo bersaglio; archi sul secondo.'
  ])
 })
});
const linceTranslations=Object.freeze({
 en:Object.freeze({
  name:'LINCE SOLARE',element:'FIRE',category:'MOTHER MACHINE',
  rarity:Object.freeze({Comune:'COMMON',Rara:'RARE',Epica:'EPIC',Leggendaria:'LEGENDARY'}),
  stats:(hp,attack,defense)=>`HP ${hp}   ·   ATK ${attack}   ·   DEF ${defense}%`,
  basic:Object.freeze([
   'RED PULSE LASER',
   '2 ENERGY CARDS  ·  Quick pulse, 1 target',
   '4 ENERGY CARDS  ·  Charged pulse, 1 target'
  ]),
  epic:Object.freeze([
   'RED PULSE LASER + HEAT EMITTER',
   '2 cards: quick pulse, 1 target',
   '4 cards: charged strike, 1 target'
  ]),
  legendary:Object.freeze([
   'RED PULSE LASER + SOLAR EMITTER',
   '2 cards: quick pulse, 1 target',
   '4 cards: twin-beam strike, 1 target'
  ])
 }),
 it:Object.freeze({
  name:'LINCE SOLARE',element:'FUOCO',category:'MACCHINA MADRE',
  rarity:Object.freeze({Comune:'COMUNE',Rara:'RARA',Epica:'EPICA',Leggendaria:'LEGGENDARIA'}),
  stats:(hp,attack,defense)=>`HP ${hp}   ·   ATT ${attack}   ·   DIF ${defense}%`,
  basic:Object.freeze([
   'LASER ROSSO PULSATO',
   '2 CARTE ENERGIA  ·  Impulso rapido, 1 bersaglio',
   '4 CARTE ENERGIA  ·  Impulso caricato, 1 bersaglio'
  ]),
  epic:Object.freeze([
   'LASER ROSSO + EMETTITORE TERMICO',
   '2 carte: impulso rapido, 1 bersaglio',
   '4 carte: colpo caricato, 1 bersaglio'
  ]),
  legendary:Object.freeze([
   'LASER ROSSO + EMETTITORE SOLARE',
   '2 carte: impulso rapido, 1 bersaglio',
   '4 carte: doppio raggio, 1 bersaglio'
  ])
 })
});

export const hasMotherMachineCard=(shipId,rarita)=>!!motherCardModels[shipId]&&SHIP_RARITIES.includes(rarita);
export const motherMachineCardAsset=(shipId,rarita,assetRoot='/assets')=>
 hasMotherMachineCard(shipId,rarita)?`${assetRoot}/mother-cards/${motherCardModels[shipId].folder}/${rarityKey[rarita]}-text-base.png`:null;

export function motherMachineCardFields(shipId,rarita,locale='en'){
 if(!hasMotherMachineCard(shipId,rarita))return null;
 const lince=shipId==='C01';
 const catalog=lince?linceTranslations:translations;
 const t=catalog[locale]||catalog.en;
 const baseStats=motherCombatStatsForRarity(rarita,shipId);
 // The official no-drain battle grants Common mothers 15% more HP. Print
 // the HP the player actually sees in that battle, without changing damage.
 const stats=Object.freeze({...baseStats,
  maxHp:Math.round(baseStats.maxHp*STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarita])});
 const color=rarityInk[rarita];
 const field=(text,y,size,normal=false,maxWidth=2600)=>({text,y,size,color,normal,maxWidth});
 const lines=rarita==='Leggendaria'?t.legendary:rarita==='Epica'?t.epic:t.basic;
 const effect=lince?
  [field(lines[0],3500,rarita==='Epica'?77:rarita==='Leggendaria'?77:91),
   field(lines[1],3712,rarita==='Comune'||rarita==='Rara'?66:67,true),
   field(lines[2],3880,rarita==='Comune'||rarita==='Rara'?66:67,true)]:
  rarita==='Leggendaria'?
  [field(lines[0],3465,76),field(lines[1],3666,69),field(lines[2],3868,62,true)]:
  rarita==='Epica'?
   [field(lines[0],3465,78),field(lines[1],3608,63,true),
    field(lines[2],3770,73),field(lines[3],3896,62,true)]:
   [field(lines[0],3500,91),field(lines[1],3712,66,true),
    field(lines[2],3880,66,true)];
 return Object.freeze({name:t.name,elementId:motherCardModels[shipId].elementId,element:t.element,
  rarity:t.rarity[rarita],category:t.category,
  stats,
  fields:Object.freeze([
   field(t.name,452,132,false,1600),
   {...field(t.element,726,74,false,1250),color:lince?'#FFBD76':'#9CEFFF'},
   field(t.category,2928,83,false,970),
   field(t.stats(stats.maxHp,stats.attackPower,stats.defensePercent),3250,94),
   ...effect,
   field(t.rarity[rarita],4249,102,false,850)
  ])});
}
