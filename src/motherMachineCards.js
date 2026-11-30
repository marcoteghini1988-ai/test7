import {motherCombatStatsForRarity,SHIP_RARITIES} from './fleetNext/shipRarity.js';

// The raster asset contains only art, approved frame geometry and the two
// emblems. Words and numeric values stay outside it for EN/IT localization.
const rarityKey=Object.freeze({Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'});
const rarityInk=Object.freeze({Comune:'#C9D8E1',Rara:'#F3D0AA',Epica:'#E7EDF5',Leggendaria:'#F5FAFF'});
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

export const hasMotherMachineCard=(shipId,rarita)=>shipId==='N00'&&SHIP_RARITIES.includes(rarita);
export const motherMachineCardAsset=(shipId,rarita,assetRoot='/assets')=>
 hasMotherMachineCard(shipId,rarita)?`${assetRoot}/mother-cards/voltillery/${rarityKey[rarita]}-text-base.png`:null;

export function motherMachineCardFields(shipId,rarita,locale='en'){
 if(!hasMotherMachineCard(shipId,rarita))return null;
 const t=translations[locale]||translations.en;
 const stats=motherCombatStatsForRarity(rarita,shipId);
 const color=rarityInk[rarita];
 const field=(text,y,size,normal=false,maxWidth=2600)=>({text,y,size,color,normal,maxWidth});
 const lines=rarita==='Leggendaria'?t.legendary:rarita==='Epica'?t.epic:t.basic;
 const effect=rarita==='Leggendaria'?
  [field(lines[0],3465,76),field(lines[1],3666,69),field(lines[2],3868,62,true)]:
  rarita==='Epica'?
   [field(lines[0],3465,78),field(lines[1],3608,63,true),
    field(lines[2],3770,73),field(lines[3],3896,62,true)]:
   [field(lines[0],3500,91),field(lines[1],3712,66,true),
    field(lines[2],3880,66,true)];
 return Object.freeze({name:t.name,elementId:'ionic',element:t.element,
  rarity:t.rarity[rarita],category:t.category,
  stats:Object.freeze({...stats}),
  fields:Object.freeze([
   field(t.name,452,132,false,1600),
   {...field(t.element,726,74,false,1250),color:'#9CEFFF'},
   field(t.category,2928,83,false,970),
   field(t.stats(stats.maxHp,stats.attackPower,stats.defensePercent),3250,94),
   ...effect,
   field(t.rarity[rarita],4249,102,false,850)
  ])});
}
