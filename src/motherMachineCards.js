import {eventHorizonMachineFields} from './eventHorizonFaces.js';
import {combatLevelForRarity,motherCombatStatsForRarity} from './fleetNext/shipRarity.js';
import {activeFleetElements} from './fleetNext/elementalAffinities.js';
import cardTextEn from './fleetNext/cardTexts.en.json' with {type:'json'};
import cardTextIt from './fleetNext/cardTexts.it.json' with {type:'json'};
import {STRATEGIC_NO_DRAIN_BALANCE} from './fleetNext/strategicNoDrainBalance.js';
import {motherMachineModel} from './motherMachineArt.js';
export {hasMotherMachineCard,motherMachineCardAsset} from './motherMachineArt.js';

// The raster asset contains only art, approved frame geometry and the two
// emblems. Words and numeric values stay outside it for EN/IT localization.
const rarityInk=Object.freeze({Comune:'#C9D8E1',Rara:'#F3D0AA',Epica:'#E7EDF5',Leggendaria:'#F5FAFF'});
const generatorShots=Object.freeze({
 en:Object.freeze(['2 ENERGY CARDS  ·  Quick shot, 1 target','4 ENERGY CARDS  ·  Charged shot, 1 target']),
 it:Object.freeze(['2 CARTE ENERGIA  ·  Colpo rapido, 1 bersaglio','4 CARTE ENERGIA  ·  Colpo caricato, 1 bersaglio'])
});
const statLines=Object.freeze({
 en:(hp,attack,defense)=>`HP ${hp}   ·   ATK ${attack}   ·   DEF ${defense}%`,
 it:(hp,attack,defense)=>`HP ${hp}   ·   ATT ${attack}   ·   DIF ${defense}%`
});
const translations=Object.freeze({
 en:Object.freeze({
  name:'VOLTILLERY',element:'LIGHTNING',category:'MOTHER MACHINE',
  rarity:Object.freeze({Comune:'COMMON',Rara:'RARE',Epica:'EPIC',Leggendaria:'LEGENDARY'}),
  stats:(hp,attack,defense)=>`HP ${hp}   •   ATK ${attack}   •   DEF ${defense}%`,
  basic:Object.freeze([
   'CENTRAL CANNON',...generatorShots.en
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
   'CANNONE CENTRALE',...generatorShots.it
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
  stats:statLines.en,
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
  stats:statLines.it,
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

function vespaText(locale,element,launcher,emitter){
 const shots=generatorShots[locale];
 const basic=Object.freeze([launcher,...shots]);
 const enhanced=Object.freeze([`${launcher} + ${emitter}`,...shots]);
 return Object.freeze({name:'VESPA DI VETRO',element,category:translations[locale].category,
  rarity:translations[locale].rarity,stats:statLines[locale],basic,epic:enhanced,legendary:enhanced});
}
function multiWeaponText(locale,name,elementNames,...weapons){
 const effects=Object.freeze([...weapons,...generatorShots[locale]]);
 return Object.freeze({name,elementNames,weaponCount:weapons.length,
  category:translations[locale].category,rarity:translations[locale].rarity,stats:statLines[locale],
  basic:effects,epic:effects,legendary:effects});
}
const cardTexts=Object.freeze({
 N00:translations,C01:linceTranslations,
 C02:Object.freeze({
  en:vespaText('en','WATER','PRISM LAUNCHER','DORSAL EMITTER'),
  it:vespaText('it','ACQUA','LANCIATORE PRISMA','EMETTITORE DORSALE')
 }),
 C03:Object.freeze({
  en:multiWeaponText('en','CORVO A IMPULSI',cardTextEn.elements,'GREEN GATLING  ·  DART BURSTS','TWILIGHT ARC  ·  CURVING VIOLET SHARDS'),
  it:multiWeaponText('it','CORVO A IMPULSI',cardTextIt.elements,'MITRAGLIA VERDE  ·  RAFFICHE DI DARDI','ARCO CREPUSCOLO  ·  SCHEGGE VIOLA AD ARCO')
 }),
 R01:Object.freeze({
  en:multiWeaponText('en','FALCO BINARIO',cardTextEn.elements,
   'TWIN BATTERY  ·  ALTERNATING CRIMSON LASERS','DIAMOND BARREL  ·  CHARGED PRISMATIC SHOT'),
  it:multiWeaponText('it','FALCO BINARIO',cardTextIt.elements,
   'BATTERIA GEMELLA  ·  LASER CREMISI ALTERNATI','CANNA DIAMANTE  ·  PROIETTILE PRISMATICO')
 }),
 R02:Object.freeze({
  en:multiWeaponText('en','MANTA IONICA',cardTextEn.elements,
   'ION ARC  ·  BRANCHING GREEN LIGHTNING','INCROCIAVOLTA DISCHARGER  ·  CROSSING VIOLET ARC'),
  it:multiWeaponText('it','MANTA IONICA',cardTextIt.elements,
   'ARCO IONICO  ·  SAETTE VERDI RAMIFICATE','SCARICATORE INCROCIAVOLTA  ·  LAMPO VIOLA INCROCIATO')
 }),
 L04:Object.freeze({
  en:multiWeaponText('en','ASTRAL ARK',cardTextEn.elements,
   'CRIMSON STAR  ·  CRIMSON FIREBALL','DIAMOND LIGHT  ·  GOLDEN STAR FRAGMENTS',
   'FLORA ORB  ·  EXPLODING GREEN ORB','VOID ARK  ·  BLACK PORTAL WITH FOUR RAYS'),
  it:multiWeaponText('it','ARCA ASTRALE',cardTextIt.elements,
   'STELLA CREMISI  ·  BOLIDE CREMISI','LUCE DI QUADRI  ·  FRAMMENTI STELLARI DORATI',
   'SFERA FLORA  ·  SFERA VERDE ESPLOSIVA','ARCA DEL VUOTO  ·  PORTALE NERO CON QUATTRO RAGGI')
 }),
 L03:Object.freeze({
  en:multiWeaponText('en','OBSIDIAN TITAN',cardTextEn.elements,'TITAN CANNON  ·  INCANDESCENT PROJECTILE','BLACK HOWITZER  ·  SHOCK WAVE'),
  it:multiWeaponText('it','TITANO OSSIDIANA',cardTextIt.elements,'CANNONE TITANO  ·  PROIETTILE INCANDESCENTE','OBICE NERO  ·  ONDA D’URTO')
 }),
 L01:Object.freeze({
  en:multiWeaponText('en','ROYAL ECLIPSE',cardTextEn.elements,
   'ROYAL CROWN  ·  RED-GOLD PHOTON RAIN','DIAMOND BREAK  ·  CRYSTAL METEOR',
   'GREEN CYCLONE  ·  SWIRLING GREEN SPARKS','ECLIPSE JUDGMENT  ·  TRIPLE-SPIRAL BEAM'),
  it:multiWeaponText('it','ECLISSE REALE',cardTextIt.elements,
   'CORONA REALE  ·  PIOGGIA DI FOTONI ROSSO-ORO','ROTTURA DEI DIAMANTI  ·  METEORITE DI CRISTALLI',
   'CICLONE VERDE  ·  TURBINE DI SCINTILLE VERDI','GIUDIZIO ECLISSI  ·  RAGGIO A TRE SPIRALI')
 }),
 E02:Object.freeze({
  en:multiWeaponText('en','VORTILUCE',cardTextEn.elements,
   'DARK RAIN  ·  VIOLET ENERGY STARS','GREEN WAVES  ·  PARALLEL ENERGY WAVES','MAGNETIC RUPTURE  ·  RED-VIOLET BEAM'),
  it:multiWeaponText('it','VORTILUCE',cardTextIt.elements,
   'PIOGGIA SCURA  ·  STELLE DI ENERGIA VIOLA','ONDE VERDI  ·  ONDE DI ENERGIA A PETTINE','ROTTURA MAGNETICA  ·  RAGGIO ROSSO-VIOLA')
 }),
 E01:Object.freeze({
  en:multiWeaponText('en','NEFELARCA',cardTextEn.elements,
   'SOLAR CORONA  ·  RED PLASMA FAN','PRISMATIC CORE  ·  FACETED LIGHT','VECTOR ARC  ·  GREEN-GOLD LIGHTNING'),
  it:multiWeaponText('it','NEFELARCA',cardTextIt.elements,
   'CORONA SOLARE  ·  VENTAGLIO DI PLASMA ROSSO','NUCLEO PRISMATICO  ·  FACCE LUMINOSE','ARCO VETTORIALE  ·  SCARICA VERDE E ORO')
 }),
 R04:Object.freeze({
  en:multiWeaponText('en','SQUALO DEL VUOTO',cardTextEn.elements,
   'MINERAL LANCE  ·  SILVER CRYSTALS','ABYSSAL CANNON  ·  GREEN ORBIT'),
  it:multiWeaponText('it','SQUALO DEL VUOTO',cardTextIt.elements,
   'LANCIA MINERALE  ·  CRISTALLI ARGENTATI','CANNONE ABISSALE  ·  ORBITA VERDE')
 })
});

export function motherMachineCardFields(shipId,rarita,locale='en'){
 const model=motherMachineModel(shipId,rarita);
 if(!model)return null;
 if(shipId==="L-GRAVITY")return eventHorizonMachineFields(rarita,locale);
 const catalog=cardTexts[shipId];
 const t=Object.hasOwn(catalog,locale)?catalog[locale]:catalog.en;
 const baseStats=motherCombatStatsForRarity(rarita,shipId);
 // The official no-drain battle grants Common mothers 15% more HP. Print
 // the HP the player actually sees in that battle, without changing damage.
 const stats=Object.freeze({...baseStats,
  maxHp:Math.round(baseStats.maxHp*STRATEGIC_NO_DRAIN_BALANCE.motherHpMultiplier[rarita])});
 const color=rarityInk[rarita];
 const field=(text,y,size,normal=false,maxWidth=2600)=>({text,y,size,color,normal,maxWidth});
 const lines=rarita==='Leggendaria'?t.legendary:rarita==='Epica'?t.epic:t.basic;
 const element=t.elementNames?activeFleetElements(shipId,combatLevelForRarity(shipId,rarita))
  .map(id=>t.elementNames[id].toUpperCase()).join(' · '):t.element;
 const upgraded=rarita==='Epica'||rarita==='Leggendaria';
 const shotSize=shipId==='C01'&&upgraded?67:66;
 // R04 uses its approved blank plaques, with slightly different vertical positions.
 const r04=shipId==='R04';
 const r04Tier=rarita==='Leggendaria'?[444,738,2865,3210,4375]:
  rarita==='Epica'?[340,660,2795,3165,4370]:[340,660,2815,3165,4370];
 const effect=t.weaponCount===4?
  [...lines.slice(0,4).map((line,i)=>field(line,3344+i*109,73)),
   field(lines[4],3831,70,true),field(lines[5],3950,70,true)]:
  t.weaponCount===3?
  [field(lines[0],3410,75),field(lines[1],3540,75),field(lines[2],3670,75),
   field(lines[3],3830,70,true),field(lines[4],3955,70,true)]:
  t.weaponCount===2?
  [field(lines[0],3472,75,false,2350),field(lines[1],3630,75,false,2350),
   field(lines[2],3803,66,true,2400),field(lines[3],3938,66,true,2400)]:
  shipId==='N00'&&rarita==='Leggendaria'?
  [field(lines[0],3465,76),field(lines[1],3666,69),field(lines[2],3868,62,true)]:
  shipId==='N00'&&rarita==='Epica'?
   [field(lines[0],3465,78),field(lines[1],3608,63,true),
    field(lines[2],3770,73),field(lines[3],3896,62,true)]:
   [field(lines[0],3500,upgraded?77:91),field(lines[1],3712,shotSize,true),
    field(lines[2],3880,shotSize,true)];
 return Object.freeze({name:t.name,elementId:model.elementId,element,
  rarity:t.rarity[rarita],category:t.category,
  stats,
  fields:Object.freeze([
   field(t.name,r04?r04Tier[0]:452,132,false,1600),
   {...field(element,r04?r04Tier[1]:726,74,false,1250),color:model.elementInk},
   field(t.category,r04?r04Tier[2]:2928,83,false,970),
   field(t.stats(stats.maxHp,stats.attackPower,stats.defensePercent),r04?r04Tier[3]:t.weaponCount===4?3185:t.weaponCount===3?3220:3250,94),
   ...effect,
   field(t.rarity[rarita],r04?r04Tier[4]:4249,102,false,850)
  ])});
}

export function motherDisplayName(ship,locale='en'){
 if(!Object.hasOwn(cardTexts,ship.id))return ship.name;
 const catalog=cardTexts[ship.id];
 return (locale==='it'?catalog.it:catalog.en).name;
}
