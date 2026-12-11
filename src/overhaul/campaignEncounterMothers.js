import {PREBOSS_CARDS} from './prebossCatalog.js';
const REGIONS=[{planetId:1,element:'ionic'},{planetId:2,element:'plasma'},{planetId:3,element:'refrigerant'},{planetId:6,element:'void'},{planetId:7,element:'metallic'},{planetId:8,element:'refrigerant'},{planetId:9,element:'mineral'},{planetId:11,element:'cryogenic'},{planetId:14,element:'aerial'},{planetId:17,element:'radiant'},{planetId:19,element:'mineral'},{planetId:20,element:'radiant'}];
// 108 encounter records, kept separately from the 30 fixed collectible model identities.
// The identifiers do not collide with the 12 Guardian relics or 3 player starters.
const names=[
 ['Muscorango|Mossback','Custode di Fronda|Frond Keeper','Seme Orbitale|Seed Orbiter','Rover di Brughiera|Moor Rover','Scudo Scarabeo|Scarab Shell','Aliante di Felce|Fern Glider','Porta Serra|Glasshaven','Cingolo di Radici|Root Crawler','Sentinella Rameo|Copperroot'],
 ['Cenere Vagante|Ash Wanderer','Mulo Vulcanico|Cinder Mule','Braciere Mobile|Brazier Runner','Scaglia di Lava|Lava Scale','Aliante Magmatico|Magma Glider','Cofano Incandescente|Ember Hood','Cervo di Scoria|Slag Stag','Ruota di Ossidiana|Obsidian Wheel','Custode della Forgia|Forge Keeper'],
 ['Medusa di Riva|Shore Jelly','Culla Corallina|Coral Cradle','Rocca Galleggiante|Floating Bastion','Nautilo Errante|Nautilus Rover','Tridente di Marea|Tide Walker','Bolla di Sorgente|Spring Bubble','Mollusco di Vetro|Glass Mollusc','Argine Mobile|Riverbank Rover','Sentinella Laguna|Lagoon Sentinel'],
 ['Manto di Crepuscolo|Twilight Mantle','Custode di Nebbia|Mist Keeper','Lince di Penombra|Dusky Lynx','Vela della Notte|Night Sail','Specchio Errante|Wandering Mirror','Mosaico di Ombra|Shadow Mosaic','Corazza Lunare|Moon Shell','Cervo di Bruma|Fog Stag','Vigile del Silenzio|Silent Watch'],
 ['Scarabocchio di Lega|Alloy Beetle','Turbina Errante|Turbine Runner','Cingolo di Acciaio|Steel Track','Porta Ingranaggi|Gear Carrier','Ottagono Corazzato|Alloy Octagon','Filo Magnetico|Magnet Thread','Ragno di Bronzo|Bronze Spider','Arco di Rame|Copper Arc','Vigile della Fonderia|Foundry Watch'],
 ['Spirale Ionica|Ion Spiral','Ala di Flusso|Current Wing','Voltaculla|Voltage Cradle','Pattino di Scintilla|Spark Skater','Ambra Condensata|Amber Charge','Faro Vagante|Wandering Beacon','Guglia Elettro|Electric Spire','Anello di Corrente|Current Ring','Custode del Circuito|Circuit Keeper'],
 ['Scudo Basalto|Basalt Shield','Rocevia|Rockway','Colonna Errante|Wandering Column','Guscio di Quarzo|Quartz Shell','Carro di Pietra|Stone Carrier','Mantello di Cava|Quarry Mantle','Cresta di Granito|Granite Crest','Camminatore di Selce|Flint Walker','Vigile della Roccia|Rock Watch'],
 ['Piuma di Neve|Snow Feather','Bolla di Brina|Frost Bubble','Cervo dei Ghiacci|Ice Stag','Aliante Cristallino|Crystal Glider','Guscio di Gelo|Frost Shell','Slitta di Aurora|Aurora Sled','Campana di Brina|Frost Bell','Colonna di Neve|Snow Column','Custode della Calotta|Glacier Keeper'],
 ['Vela d’Orizzonte|Horizon Sail','Spirale d’Aria|Air Spiral','Rondine Meccanica|Mechanical Swallow','Aquilone di Bronzo|Bronze Kite','Rocca Sospesa|Hovering Bastion','Soffio di Rame|Copper Breeze','Cervo del Vento|Wind Stag','Girante Celeste|Sky Rotor','Custode del Cielo|Sky Keeper'],
 ['Riflesso d’Oro|Golden Reflection','Ninfea Radiante|Radiant Lily','Lanterna di Sole|Sun Lantern','Vela Luminosa|Luminous Sail','Aureola Mobile|Halo Rover','Guglia del Giorno|Day Spire','Falena di Cristallo|Crystal Moth','Colonna Solare|Solar Column','Custode dell’Alba|Dawn Keeper'],
 ['Mulo di Arenaria|Sandstone Mule','Pietra Vagante|Wandering Stone','Corazza di Ambra|Amber Shell','Radice Minerale|Mineral Root','Cingolo di Giada|Jade Track','Bastione di Argilla|Clay Bastion','Cervo del Canyon|Canyon Stag','Mosaico Tectonico|Tectonic Mosaic','Custode del Deserto|Desert Keeper'],
 ['Bolla Prismatica|Prismatic Bubble','Aliante Perlaceo|Pearl Glider','Cerchio di Sorgente|Spring Ring','Lucerna Marina|Sea Lantern','Scudo di Corallo|Coral Shield','Vela di Vetro|Glass Sail','Nautilo Luminoso|Luminous Nautilus','Corona di Marea|Tide Crown','Custode del Prisma|Prism Keeper']
];
const characterPools=[[1,2,4,5,6,7],[3,8,9,10,12],[13,3,8,9,10,12]];
const rarityFor=(order,level)=>{const s=(order-1)*10+level;return s<31?'Comune':s<61?'Rara':'Epica';};
const HISTORICAL_ENCOUNTER_PROFILES=Object.freeze(REGIONS.flatMap((region,i)=>names[i].map((n,j)=>{
 const [it,en]=n.split('|'),sector=j+1,rarity=rarityFor(i+1,sector),tier=['Comune','Rara','Epica'].indexOf(rarity),characterNumber=characterPools[tier][(i*3+j)%characterPools[tier].length];
 return Object.freeze({id:'NPC-'+String(i+1).padStart(2,'0')+'-'+String(sector).padStart(2,'0'),planetId:region.planetId,sectorLevel:sector,order:i+1,nameIt:it,nameEn:en,element:region.element,rarity,collectible:false,canEvolve:false,hasExplorationPower:false,profile:'ordinary',characterId:'character-general-'+String(characterNumber).padStart(2,'0'),singleGeneratorAction:true,maxHp:(i===0?330+sector*5:[390,i===4?505:540,i<9?625+Math.max(0,i-6)*15:710+(i-9)*20][tier]+sector*7),attackPower:[22,30,40][tier]+Math.floor(sector/3),defensePercent:[4,7,10][tier]+Math.floor(sector/4),componentSeconds:{command:100+sector*4,weapons:125+sector*4,bridge:145+sector*4}});
})));
// Model choices were approved as thirty fixed cards. Encounter identity, character,
 // region, difficulty and all numeric profiles remain unchanged. No additional
 // boss affinity, acquisition or balancing decision is inferred here.
const modelFor=(element,rarity)=>PREBOSS_CARDS.find(c=>c.element===element&&c.rarity===rarity);
const sourceById=new Map(HISTORICAL_ENCOUNTER_PROFILES.map(e=>[e.id,e]));
export const PREBOSS_BATTLE_PROFILES=Object.freeze(PREBOSS_CARDS.map(card=>{
 const source=sourceById.get(card.modelId);
 if(!source)throw Error('Missing approved pre-boss model '+card.modelId);
 return Object.freeze({...source,id:card.id,modelId:card.modelId,modelRarity:source.rarity,
  cardId:card.id,nameIt:card.name.it,nameEn:card.name.en,element:card.element,rarity:card.rarity,
  attackName:card.attack,collectible:true});
}));
// Repeat the regional model for most encounters. A small number of guests
// of the same fixed rarity fills the remaining catalog elements in each phase
// (including Gravity), without changing the boss, territory or terrain theme.
// This is an opponent assignment, not a new damage/HP balance.
const assignments=new Map();
for(const rarity of ['Comune','Rara','Epica']){
 const phase=HISTORICAL_ENCOUNTER_PROFILES.filter(e=>e.rarity===rarity);
 const regional=new Set(phase.map(e=>e.element));
 const guests=PREBOSS_CARDS.filter(c=>c.rarity===rarity&&!regional.has(c.element));
 let guestIndex=0;
 for(const e of phase){
  const local=modelFor(e.element,rarity);
  const chosen=e.sectorLevel%3===0&&guestIndex<guests.length?guests[guestIndex++]:local;
  if(!chosen)throw Error('No approved fixed model for '+e.element+'/'+rarity);
  assignments.set(e.id,chosen);
 }
 if(guestIndex!==guests.length)throw Error('Unassigned approved pre-boss models');
}
export const CAMPAIGN_ENCOUNTER_MOTHERS=Object.freeze(HISTORICAL_ENCOUNTER_PROFILES.map(e=>{
 const card=assignments.get(e.id),source=sourceById.get(card.modelId);
 return Object.freeze({...e,regionElement:e.element,element:card.element,modelId:card.modelId,
  modelRarity:source.rarity,cardId:card.id,nameIt:card.name.it,nameEn:card.name.en,attackName:card.attack});
}));
const profiles=new Map([...CAMPAIGN_ENCOUNTER_MOTHERS,...PREBOSS_BATTLE_PROFILES].map(e=>[e.id,e]));
export function campaignEncounterMother(planetId,level){return CAMPAIGN_ENCOUNTER_MOTHERS.find(x=>x.planetId===Number(planetId)&&x.sectorLevel===Number(level))||null;}
export const campaignEncounterMotherById=id=>profiles.get(id)||null;
// The route identifies the encounter by the canonical global sector; a stale
// planet or local level from the UI must not select a different region.
export function campaignEncounterForSession({mode,sectorNumber,planetId=null,sectorLevel=null}={}){
 if(!['campaign','adventure'].includes(mode)||!Number.isInteger(sectorNumber)||sectorNumber<1||sectorNumber>120)return null;
 const order=Math.floor((sectorNumber-1)/10)+1,level=(sectorNumber-1)%10+1;
 if(level===10||(sectorLevel!=null&&Number(sectorLevel)!==level))return null;
 const region=REGIONS[order-1];if(planetId!=null&&Number(planetId)!==region.planetId)return null;
 return campaignEncounterMother(region.planetId,level);
}

// Approved acquisition: only a verified three-star victory unlocks the fixed
// pre-boss model in the Shop. Pass authoritative encounterId → star count,
// not a client-supplied win flag. Replay can improve the best result.
// The ten-territory roster will supply its encounter list after migration.
export function unlockedPrebossShopCards(verifiedEncounterStars,encounters=CAMPAIGN_ENCOUNTER_MOTHERS){
 const known=new Set(PREBOSS_CARDS.map(c=>c.id));
 const stars=verifiedEncounterStars instanceof Map?id=>verifiedEncounterStars.get(id):id=>verifiedEncounterStars?.[id];
 return [...new Set(encounters.filter(e=>stars(e.id)===3&&known.has(e.cardId)).map(e=>e.cardId))];
}
