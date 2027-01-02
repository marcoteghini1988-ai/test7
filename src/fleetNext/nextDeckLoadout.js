import {STANDALONE_COMBO_CARDS,STANDALONE_COMBO_CARD_BY_ID} from './standaloneComboCatalog.js';
import {EXPANSION_WEAPON_CARDS,EXPANSION_WEAPON_BY_ID} from './robotExpansionCatalog.js';
import {approvedVillageView} from '../overhaul/villageProgression.js';
import {ROBOT_COMBO_CARDS,ROBOT_COMBO_BY_ID} from './robotComboCards.js';
import {GUARDIAN_COMBO_BY_ID} from '../overhaul/guardianComboCards.js';
import {characters,crew} from './launchCharacters.js';
// Eclissi Stellare — selezione delle nuove carte generiche del mazzo da 40.
// Non riattiva mai le vecchie carte ritirate o il mazzo storico archiviato.
// La selezione è conservata separatamente dall'inventario schema 4.
import {card,cardCopyLimit,eligibleExclusives} from './rules.js';
import {ELEMENTAL_COUNTER_BY_ID,ALL_COUNTER_CARDS} from './counterElementalCards.js';
import {NEXT_COMMON_CARD_BY_ID,NEXT_COMMON_CARDS,systemCardPaused} from './newCardRegistry.js';
import {APPROVED_STRATEGY_BY_ID,APPROVED_STRATEGY_CARDS} from './strategyCards.js';
import {ENERGY_CARDS,ENERGY_CARD_BY_ID,energyIdForRarity} from './energyCards.js';
import {evolveCardByRarityWithDuplicates} from './rarityDuplicateEvolution.js';
import {FUSION_SHIP_CARDS,FUSION_SHIP_CARD_BY_ID,FUSION_PAIR_BY_ID,canonicalFusionCardId} from './fusionShipCards.js';
import {FUSION_DENIAL_TRAPS,FUSION_DENIAL_TRAP_BY_ID} from './fusionDenialTrap.js';
import {DISCARD_WEAPONS,DISCARD_WEAPON_BY_ID} from './discardWeapon.js';
import {TEMP_SUPPORT_WEAPONS,TEMP_SUPPORT_WEAPON_BY_ID} from './temporarySupportWeapons.js';
import {APPROVED_BASE_WEAPONS,APPROVED_BASE_WEAPON_BY_ID} from './approvedBaseWeapons.js';
import {CONFIRMED_WEAPON_CARDS,CONFIRMED_WEAPON_BY_ID} from './confirmedWeaponCards.js';
import {MULTI_WEAPON_CARDS,MULTI_WEAPON_BY_ID} from './multiWeaponCards.js';
import {DESIGNED_WEAPON_CARDS,DESIGNED_WEAPON_BY_ID} from './designedWeaponCards.js';
import {CONFIRMED_TRANSFER_WEAPONS,CONFIRMED_TRANSFER_WEAPON_BY_ID} from './confirmedTransferredWeapons.js';
import {ALL_WEAPON_CARDS,ALL_WEAPON_BY_ID,CURRENT_WEAPON_CARDS,CURRENT_WEAPON_BY_ID,WEAPON_BASE_CARDS,EVOLVED_WEAPON_CARDS,
 weaponNextEvolution,weaponAtRarity} from './weaponRarityEvolutions.js';
import {SIPHON_ATTACKS,SIPHON_ATTACK_BY_ID} from './siphonAttacks.js';
import {ELEMENTAL_TERRAIN_CARDS,ELEMENTAL_TERRAIN_BY_ID,terrainNextRarity} from './elementalTerrainCards.js';

export const NEXT_DECK_LIMIT=40;
// Nessuna arma di prova equipaggiabile.
export const NEXT_TEMP_WEAPON_IDS=Object.freeze([]);
export const NEXT_NEW_WEAPON_CARDS=Object.freeze([...APPROVED_BASE_WEAPONS,
 ...CONFIRMED_WEAPON_CARDS,...MULTI_WEAPON_CARDS,...DESIGNED_WEAPON_CARDS,
 ...CONFIRMED_TRANSFER_WEAPONS]);
// Le Combo sono un catalogo aggiuntivo; nessuna evoluzione o acquisto automatico.
export const NEXT_WEAPON_COLLECTION_CARDS=Object.freeze([...CURRENT_WEAPON_CARDS,...EXPANSION_WEAPON_CARDS]);
export const NEXT_STANDALONE_COMBO_COLLECTION_CARDS=STANDALONE_COMBO_CARDS;
export const NEXT_ROBOT_COMBO_COLLECTION_CARDS=ROBOT_COMBO_CARDS;
// L'array storico resta di 69 carte per compatibilita' con i salvataggi.
// Il registro acquistabile comprende 73 originali e 162 evoluzioni.
export const NEXT_NEW_WEAPON_BY_ID=Object.freeze({...CURRENT_WEAPON_BY_ID,...EXPANSION_WEAPON_BY_ID,...STANDALONE_COMBO_CARD_BY_ID});
export const MAX_WEAPON_INVENTORY_COPIES=12; // distinti dal limite di copie nel mazzo
if(NEXT_NEW_WEAPON_CARDS.length!==69||WEAPON_BASE_CARDS.length!==73||
 EVOLVED_WEAPON_CARDS.length!==162||Object.keys(ALL_WEAPON_BY_ID).length!==235)
 throw Error('Progressione delle carte Robot Attack non disponibile');
export const NEXT_DECK_STORAGE_KEY='eclissi_next_cards_40_v1';
export const NEXT_CARD_COSTS=Object.freeze({
 Comune:50,Rara:110,Epica:220,Leggendaria:440
}); // Prezzi provvisori: bilanciamento finale dopo le meccaniche.

export function nextExclusiveCount(shipId,level){
 return eligibleExclusives(shipId,level).filter(c=>c.playable!==false&&
  !c.id.startsWith('prog-fusion-'))
  .reduce((n,c)=>n+(c.maxCopiesInAutoPackageDraft||1),0);
}
export function nextGenericCapacity(shipId,level){
 return Math.max(0,NEXT_DECK_LIMIT-nextExclusiveCount(shipId,level));
}
export function readNextDeckSelection(storage=globalThis.localStorage){
 try {
  const raw=storage?.getItem(NEXT_DECK_STORAGE_KEY);
  if(raw==null)return null; // non ancora configurato: usa le carte possedute
  const value=JSON.parse(raw);
  if(!Array.isArray(value)||value.length>NEXT_DECK_LIMIT||
   value.some(id=>typeof id!=='string'||id.length>120))return null;
  return value.map(id=>id==='gen-216'?'character-general-01':id==='trap-fusion-denial'?'counter-t05-l':canonicalFusionCardId(id));
 } catch{return null;}
}
export function canSelectNewGeneric(id){
 if(systemCardPaused(id))return false;
 const def=card(id);
 return !!def&&!def.shipId&&def.playable!==false&&
  ((!!GUARDIAN_COMBO_BY_ID[id]&&!GUARDIAN_COMBO_BY_ID[id].balancePending||Object.hasOwn(ELEMENTAL_COUNTER_BY_ID,id)||Object.hasOwn(APPROVED_STRATEGY_BY_ID,id)||Object.hasOwn(NEXT_COMMON_CARD_BY_ID,id)||
  Object.hasOwn(ENERGY_CARD_BY_ID,id)||Object.hasOwn(FUSION_SHIP_CARD_BY_ID,id)||Object.hasOwn(FUSION_PAIR_BY_ID,id)||
   Object.hasOwn(FUSION_DENIAL_TRAP_BY_ID,id)||Object.hasOwn(DISCARD_WEAPON_BY_ID,id)||
   Object.hasOwn(TEMP_SUPPORT_WEAPON_BY_ID,id)||Object.hasOwn(NEXT_NEW_WEAPON_BY_ID,id)||Object.hasOwn(ROBOT_COMBO_BY_ID,id)||Object.hasOwn(APPROVED_BASE_WEAPON_BY_ID,id)||Object.hasOwn(CONFIRMED_WEAPON_BY_ID,id)||Object.hasOwn(MULTI_WEAPON_BY_ID,id)||Object.hasOwn(DESIGNED_WEAPON_BY_ID,id)||Object.hasOwn(CONFIRMED_TRANSFER_WEAPON_BY_ID,id)||Object.hasOwn(SIPHON_ATTACK_BY_ID,id)||
   Object.hasOwn(ELEMENTAL_TERRAIN_BY_ID,id))||
  NEXT_TEMP_WEAPON_IDS.includes(id)||!!characters[id]);
}
export function buildNextBaseDeck(inventory,shipId,level,selection=null){
 const owned=inventory?.owned||{},capacity=nextGenericCapacity(shipId,level);
 const raw=Array.isArray(selection)?selection:
  Object.entries(owned).flatMap(([id,n])=>Array(Math.min(Math.max(0,n|0),cardCopyLimit(id))).fill(id));
 const baseDeck=[],used={},discarded=[];
 for(const id of raw){
  const limit=cardCopyLimit(id);
  if(!canSelectNewGeneric(id)||!(owned[id]>0)||baseDeck.length>=capacity||
   (used[id]||0)>=Math.min(limit,owned[id])){
   discarded.push(id);continue;
  }
  used[id]=(used[id]||0)+1;
  baseDeck.push(id);
 }
 return {baseDeck,capacity,exclusiveCount:nextExclusiveCount(shipId,level),
  total:baseDeck.length+nextExclusiveCount(shipId,level),
  complete:baseDeck.length===capacity,discarded};
}
export function validateNextDeckSelection(inventory,shipId,level,ids){
 if(!Array.isArray(ids)||ids.length>NEXT_DECK_LIMIT)return 'Mazzo non valido';
 const result=buildNextBaseDeck(inventory,shipId,level,ids);
 if(result.discarded.length)return 'Carta non posseduta, oltre il limite di copie o di posti disponibili';
 return '';
}
export function saveNextDeckSelection(inventory,shipId,level,ids,storage=globalThis.localStorage){
 const error=validateNextDeckSelection(inventory,shipId,level,ids);
 if(error)return {ok:false,reason:error};
 try {
  storage.setItem(NEXT_DECK_STORAGE_KEY,JSON.stringify(ids));
  return {ok:true,deck:[...ids]};
 }catch(e){return {ok:false,reason:e?.message||'Impossibile salvare il mazzo'};}
}
export function buyNextCommonCard(inventory,id){
 if(STANDALONE_COMBO_CARD_BY_ID[id]||ROBOT_COMBO_BY_ID[id])return {ok:false,reason:'Disponibile soltanto nei pacchetti dedicati'};
 if(systemCardPaused(id))return {ok:false,reason:'Carta temporaneamente sospesa'};
 if(FUSION_SHIP_CARD_BY_ID[id]||FUSION_PAIR_BY_ID[id])return {ok:false,reason:'Acquisizione Fusione ancora da definire'};
 const def=crew[id]||ELEMENTAL_COUNTER_BY_ID[id]||APPROVED_STRATEGY_BY_ID[id]||NEXT_COMMON_CARD_BY_ID[id]||ENERGY_CARD_BY_ID[id]||FUSION_SHIP_CARD_BY_ID[id]||NEXT_NEW_WEAPON_BY_ID[id];
 if(!def)return {ok:false,reason:'Carta non acquistabile'};
 // La disponibilità nello Shop delle Energie superiori è ancora da decidere.
 if(ENERGY_CARD_BY_ID[id]&&def.rarita!=='Comune')
  return {ok:false,reason:'Acquisizione della rarità Energia da definire nello Shop'};
 const cost=NEXT_CARD_COSTS[def.rarita];
 if(!Number.isInteger(cost))return {ok:false,reason:'Prezzo non valido'};
 const owned=Math.max(0,Math.floor(inventory?.owned?.[id]||0));
 if(owned>=(NEXT_NEW_WEAPON_BY_ID[id]?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(id)))
  return {ok:false,reason:'Limite massimo di copie già possedute'};
 if((inventory?.credits||0)<cost)return {ok:false,reason:'Crediti insufficienti'};
 const next={...inventory,owned:{...inventory.owned,[id]:owned+1},
  credits:inventory.credits-cost};
 return {ok:true,inventory:next,cost,copies:owned+1};
}
// Legacy compatibility: permanent crafting is disabled by rarityDuplicateEvolution.
// Preserve exported names for old callers and tests; never consume copies.
export const TERRAIN_EVOLUTION_COSTS=Object.freeze({Rara:null,Epica:null,Leggendaria:null});
// Higher rarity cards are separate editions obtained directly.
export function evolveNextTerrainWithDuplicates(inventory,id){
 const terrain=ELEMENTAL_TERRAIN_BY_ID[id];
 if(!terrain)return {ok:false,reason:'Terreno inesistente'};
 return evolveCardByRarityWithDuplicates(inventory,terrain,next=>
  ELEMENTAL_TERRAIN_CARDS.find(c=>c.elementId===terrain.elementId&&
   c.variant===terrain.variant&&c.rarita===next));
}
// Energy editions remain valid; this old acquisition path is disabled.
export function evolveNextEnergyWithDuplicates(inventory,id){
 const energy=ENERGY_CARD_BY_ID[id];
 if(!energy)return {ok:false,reason:'Carta Energia inesistente'};
 return evolveCardByRarityWithDuplicates(inventory,energy,next=>
  ENERGY_CARD_BY_ID[energyIdForRarity(energy.elementId,next)]);
}
export function evolveNextWeaponWithDuplicates(inventory,id){
 const source=NEXT_NEW_WEAPON_BY_ID[id];
 if(!source)return {ok:false,reason:'Carta Robot Attack inesistente'};
 return evolveCardByRarityWithDuplicates(inventory,source,next=>{
  const destination=weaponNextEvolution(source.id);
  return destination?.rarita===next?destination:null;
 });
}

export const counterNextRarity=id=>{
 const source=ELEMENTAL_COUNTER_BY_ID[id];
 const next={Comune:'Rara',Rara:'Epica',Epica:'Leggendaria'}[source?.rarita];
 return ALL_COUNTER_CARDS.find(c=>c.counterFamily===source?.counterFamily&&c.rarita===next)||null;
};
export function evolveNextCounterWithDuplicates(inventory,id){
 const source=ELEMENTAL_COUNTER_BY_ID[id];
 if(!source)return {ok:false,reason:'Carta Counter inesistente'};
 return evolveCardByRarityWithDuplicates(inventory,source,next=>{
  const destination=counterNextRarity(id);return destination?.rarita===next?destination:null;
 });
}
export const NEXT_COMMON_AVAILABLE=Object.freeze([...NEXT_COMMON_CARDS,...APPROVED_STRATEGY_CARDS,
 ...ENERGY_CARDS,
 ...NEXT_WEAPON_COLLECTION_CARDS,...STANDALONE_COMBO_CARDS,...ROBOT_COMBO_CARDS,...SIPHON_ATTACKS,...ELEMENTAL_TERRAIN_CARDS,...ALL_COUNTER_CARDS]);

// Exact, user-approved 80 identities excluded from every new premade deck.
// Acquisition channel assignment is deliberately pending (do not grant them).
const reservedStrategyIds=[
 'strategy-06','strategy-10','strategy-12','strategy-24','strategy-25','strategy-26','strategy-28','strategy-31','strategy-32','strategy-33',
 'strategy-34-l','strategy-35-l','strategy-36-l','strategy-37-l','strategy-38-l','strategy-40','strategy-inherit-robot-turns'
];
const reservedCounterLegendaries=new Set(['D01','D02','D07','D09','D10','D11','D13','D15','D17','D18','D21','D23','T01','T02','T03','T05','T09','T14','T15','T16','T19','T20','T22','T23','T25','T26','T21']);
const reservedCounterEpics=new Set(['D16','D19','D22','D24','D25','T04','T24']);
const reservedCounterIds=ALL_COUNTER_CARDS.filter(c=>c.rarita==='Leggendaria'&&reservedCounterLegendaries.has(c.counterFamily)||c.rarita==='Epica'&&reservedCounterEpics.has(c.counterFamily)).map(c=>c.id);
const reservedWeaponFamilies=[
 'weapon-designed-plasma-sistema-binario','weapon-designed-plasma-accoppiatore-termofagico',
 'weapon-designed-refrigerant-bassa-marea','weapon-designed-refrigerant-alta-marea',
 'weapon-designed-cryogenic-ago-inverno-nero','weapon-designed-ionic-giudizio-temporale',
 'weapon-design-20261126-mineral-tempeste-silicee','weapon-design-20261126-aerial-vortici-ciclonici','weapon-design-20261126-aerial-spinta-eolica',
 'weapon-design-20261126-radiant-replicatore-olografico','weapon-design-20261126-radiant-proiettore-olografico',
 'weapon-design-20261126-void-eclissi-quantistica','weapon-design-20261126-void-inversione-vitale',
 'weapon-designed-metallic-frantumatore-induzione','weapon-design-20261126-gravity-implosore-singolarita'
];
const reservedWeaponIds=reservedWeaponFamilies.map(id=>weaponAtRarity(id,'Leggendaria')?.id).filter(Boolean);
export const APPROVED_RESERVED_PREBUILT_IDS=Object.freeze([...new Set([...reservedStrategyIds,...reservedCounterIds,...reservedWeaponIds])]);
export const APPROVED_RESERVED_PREBUILT_COUNTS=Object.freeze({strategy:reservedStrategyIds.length,counter:reservedCounterIds.length,robotAttack:reservedWeaponIds.length});
const reservedPrebuiltSet=new Set(APPROVED_RESERVED_PREBUILT_IDS);
export const isApprovedReservedPrebuiltCard=id=>reservedPrebuiltSet.has(id);
export const isApprovedPremadeEligible=id=>canSelectNewGeneric(id)&&!reservedPrebuiltSet.has(id)&&!ROBOT_COMBO_BY_ID[id]&&!GUARDIAN_COMBO_BY_ID[id];

// Three real saved decks, independent of the three carried Mothers.
export function saveApprovedDeckSlot(inventory,slot,cards,now=Date.now()){
 const view=approvedVillageView(inventory,now);
 if(!Number.isInteger(slot)||slot<0||slot>=view.deckSlots)return {ok:false,reason:'Slot mazzo bloccato'};
 if(!Array.isArray(cards)||cards.length>NEXT_DECK_LIMIT)return {ok:false,reason:'Massimo 40 carte'};
 const used={};
 for(const id of cards){
  used[id]=(used[id]||0)+1;
  if(!canSelectNewGeneric(id)||used[id]>cardCopyLimit(id)||used[id]>(inventory.owned?.[id]||0))return {ok:false,reason:'Carta non posseduta o oltre limite: '+id};
 }
 const savedDecks=view.village.savedDecks.map((deck,i)=>i===slot?[...cards]:deck);
 return {ok:true,inventory:{...inventory,village:{...view.village,savedDecks}}};
}
export function selectApprovedDeckSlot(inventory,slot,now=Date.now()){
 const view=approvedVillageView(inventory,now);
 if(!Number.isInteger(slot)||slot<0||slot>=view.deckSlots)return {ok:false,reason:'Slot mazzo bloccato'};
 return {ok:true,inventory:{...inventory,village:{...view.village,activeDeckSlot:slot}}};
}
export function approvedBattleDeck(inventory,now=Date.now()){
 const view=approvedVillageView(inventory,now),deck=view.activeDeck;
 if(!Array.isArray(deck)||deck.length!==NEXT_DECK_LIMIT)return {ok:false,reason:'Completa il mazzo selezionato con 40 carte'};
 if(deck.some(systemCardPaused))return {ok:false,reason:'Sabotaggio Generatore sospeso. Sostituisci le carte sospese in Assetto prima del duello.'};
 const result=saveApprovedDeckSlot(inventory,view.village.activeDeckSlot,deck,now);
 return result.ok?{ok:true,deck:[...deck],slot:view.village.activeDeckSlot}:result;
}
