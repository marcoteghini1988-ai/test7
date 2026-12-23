import {normalizeApprovedMachineEvolution} from './overhaul/progressionBalance.js';
import {approvedVillageView} from './overhaul/villageProgression.js';
import {APPROVED_STARTER_MOTHER,isTrailforge} from './overhaul/starterMotherData.js';
import {EVENT_HORIZON,isEventHorizon} from './fleetNext/officialMotherIds.js';
import {getShipDefinition, validFleet} from './fleetNext/shipCore.js';
import {shipMaxLevel} from './fleetNext/progression.js';
import {nativeMotherRarity,rarityFromLegacyLevel,isShipRarity,
 rarityIndex,nextShipRarity,RARITY_DUPLICATE_COPIES,collectibleMotherMinimumRarity} from './fleetNext/shipRarity.js';

export const SHIP_COLLECTION_KEY = 'eclissi_ship_collection';
const SCHEMA_VERSION = 1;
const STARTER = 'N00';
const pendingMother=id=>(isEventHorizon(id)&&!EVENT_HORIZON.releaseReady)||(isTrailforge(id)&&!APPROVED_STARTER_MOTHER.playable);

function newCard(cards, shipId, rarita = nativeMotherRarity(shipId)) {
  const baseId = `ship:${shipId}`;
  let instanceId = baseId;
  for (let n = 2; cards.some(card => card.instanceId === instanceId); n++) {
    instanceId = `${baseId}:${n}`;
  }
  return {instanceId, shipId, level: 1, rarita};
}

function resolveLoadout(cards, loadout) {
  return loadout.map(id => cards.find(card => card.instanceId === id));
}

function normalizeCollection(saved,now=Date.now()) {
  if (saved !== null && (typeof saved !== 'object' || Array.isArray(saved) ||
      (saved.schemaVersion !== undefined && saved.schemaVersion !== SCHEMA_VERSION))) {
    throw new Error('Formato della collezione non supportato');
  }
  const cards = [],evolved=[];
  for (const entry of Array.isArray(saved?.cards) ? saved.cards : []) {
    if (!getShipDefinition(entry?.shipId)) continue;
    const minimum = collectibleMotherMinimumRarity(entry.shipId);
    const migrated = isShipRarity(entry.rarita) ? entry.rarita :
      rarityFromLegacyLevel(entry.shipId,entry.level);
    const rarita=rarityIndex(migrated)>=rarityIndex(minimum)?migrated:minimum;
    const card = newCard(cards, entry.shipId,rarita);
    if (typeof entry.instanceId === 'string' && entry.instanceId.trim() &&
        !cards.some(c => c.instanceId === entry.instanceId)) {
      card.instanceId = entry.instanceId;
    }
    card.level = Number.isInteger(entry.level) ? Math.max(1, Math.min(shipMaxLevel(entry.shipId), entry.level)) : 1;
    const job=normalizeApprovedMachineEvolution(entry.evolution,rarita);
    if(job&&now>=job.readyAt){card.rarita=job.to;evolved.push(card.shipId+':'+job.from);}
    else if(job)card.evolution=job;
    cards.push(card);
  }
  if (!cards.some(card => card.shipId === STARTER)) cards.unshift(newCard(cards, STARTER));

  const fleet = [],approvedAssetto=saved?.approvedAssetto===true;
  for (const card of resolveLoadout(cards, Array.isArray(saved?.loadout) ? saved.loadout : [])) {
    if (card && !pendingMother(card.shipId) && (approvedAssetto?(fleet.length<3&&!fleet.some(x=>x.shipId===card.shipId)):validFleet([...fleet, card].map(c => c.shipId)))) fleet.push(card);
  }
  if (!fleet.length) fleet.push(cards.find(card => card.shipId === STARTER));
  const next={schemaVersion: SCHEMA_VERSION, cards, loadout: fleet.map(card => card.instanceId)};
  if(approvedAssetto)next.approvedAssetto=true;
  if(saved?.approvedEncounterBestStars&&typeof saved.approvedEncounterBestStars==='object'&&!Array.isArray(saved.approvedEncounterBestStars))
    next.approvedEncounterBestStars=Object.fromEntries(Object.entries(saved.approvedEncounterBestStars).filter(([id,stars])=>/^TEN-[A-Z]+-0[1-9]$/.test(id)&&[1,2,3].includes(stars)));
  if(Array.isArray(saved?.approvedGuardianClaims))next.approvedGuardianClaims=[...new Set(saved.approvedGuardianClaims.filter(x=>typeof x==='string'&&/^TEN-BOSS-[A-Z]+$/.test(x)))];
  if(Array.isArray(saved?.discoveredRarities)||evolved.length)next.discoveredRarities=[...new Set([...(Array.isArray(saved?.discoveredRarities)?saved.discoveredRarities:[]).filter(x=>typeof x==='string'&&x.length<100),...evolved])];
  return next;
}

export function writeShipCollection(collection,storage=globalThis.localStorage){
  const value=normalizeCollection(collection);
  storage.setItem(SHIP_COLLECTION_KEY,JSON.stringify(value));
  return value;
}

export function readShipCollection(storage = globalThis.localStorage,now=Date.now()) {
  return normalizeCollection(JSON.parse(storage.getItem(SHIP_COLLECTION_KEY)),now);
}

// Read the current snapshot at each write. Inventory, levels and equipment
// share one storage entry, so a failed write cannot save only part of a change.
export async function updateShipCollection(change, storage = globalThis.localStorage) {
  function commit() {
    const raw = storage.getItem(SHIP_COLLECTION_KEY);
    const next = normalizeCollection(change(normalizeCollection(JSON.parse(raw))));
    const payload = JSON.stringify(next);
    if (payload !== raw) storage.setItem(SHIP_COLLECTION_KEY, payload);
    return next;
  }
  const locks = typeof window === 'undefined' ? null : window.navigator.locks;
  return locks ? locks.request(SHIP_COLLECTION_KEY, commit) : commit();
}

export function grantShipCard(collection, shipId,rarita=nativeMotherRarity(shipId)) {
  if (pendingMother(shipId)) throw new Error('Madre non ancora rilasciata');
  if (!getShipDefinition(shipId)) throw new Error('Modello di nave sconosciuto');
  if(!isShipRarity(rarita)||rarityIndex(rarita)<rarityIndex(collectibleMotherMinimumRarity(shipId)))throw Error('Rarità della Madre non valida');
  if (collection.cards.some(card => card.shipId === shipId)) return collection;
  return {...collection, cards: [...collection.cards, newCard(collection.cards, shipId,rarita)]};
}

// Le copie sono fisiche: due duplicate della STESSA rarità vengono
// consumate, una copia rimane nell'album e nasce una carta superiore.
export function grantShipCopy(collection,shipId,rarita=nativeMotherRarity(shipId)){
  const minimum=collectibleMotherMinimumRarity(shipId);
  if(pendingMother(shipId))throw Error('Madre non ancora rilasciata');
  if(!getShipDefinition(shipId)||!isShipRarity(rarita)||
    rarityIndex(rarita)<rarityIndex(minimum))
    throw Error('Modello o rarità della madre non validi');
  return {...collection,cards:[...collection.cards,newCard(collection.cards,shipId,rarita)]};
}
export function evolveMotherWithDuplicates(collection,instanceId){
  const chosen=collection.cards.find(c=>c.instanceId===instanceId);
  if(!chosen)throw Error('Carta madre da evolvere non posseduta');
  if(chosen.evolution)throw Error('Evoluzione già in corso');
  const next=nextShipRarity(chosen.rarita);
  if(!next)throw Error('La madre è già Leggendaria');
  const same=collection.cards.filter(c=>c.shipId===chosen.shipId&&c.rarita===chosen.rarita&&!c.evolution);
  if(same.length<RARITY_DUPLICATE_COPIES)
    throw Error('Servono tre copie della stessa madre e rarità');
  const materials=same.filter(c=>c.instanceId!==chosen.instanceId).slice(0,RARITY_DUPLICATE_COPIES-1);
  const consumed=new Set(materials.map(c=>c.instanceId));
  let result={...collection,cards:collection.cards.filter(c=>!consumed.has(c.instanceId)),
    loadout:collection.loadout.map(id=>consumed.has(id)?chosen.instanceId:id)};
  result=grantShipCopy(result,chosen.shipId,next);
  return result;
}
// Approved rule: sequential conversion of the selected owned Mother, not duplicate crafting.
// A quote is a pure projection; the future Shop must charge its approved cost
// atomically before persisting the returned collection. Never call this to grant a free upgrade.
export function planMotherRarityConversion(collection,instanceId,shopRarity){
  const chosen=collection.cards.find(c=>c.instanceId===instanceId);
  if(!chosen)return {ok:false,reason:'Madre non posseduta'};
  if(chosen.evolution)return {ok:false,reason:'Evoluzione già in corso'};
  const next=nextShipRarity(chosen.rarita);
  if(!next)return {ok:false,reason:'La Madre è già Leggendaria'};
  if(!isShipRarity(shopRarity)||rarityIndex(shopRarity)<rarityIndex(next))
    return {ok:false,reason:'La rarità successiva non è ancora sbloccata nello Shop'};
  const discoveredRarities=[...new Set([...(collection.discoveredRarities||[]),
    chosen.shipId+':'+chosen.rarita,chosen.shipId+':'+next])];
  return {ok:true,requiresPayment:true,from:chosen.rarita,to:next,instanceId,
    collection:{...collection,cards:collection.cards.map(c=>c.instanceId===instanceId?{...c,rarita:next}:c),discoveredRarities}};
}
export function motherRarityDiscovered(collection,shipId,rarita){
  return collection.cards.some(c=>c.shipId===shipId&&c.rarita===rarita)||
    (collection.discoveredRarities||[]).includes(shipId+':'+rarita);
}
export function upgradeShipCard(collection, instanceId, level) {
  const card = collection.cards.find(entry => entry.instanceId === instanceId);
  if (!card || !Number.isInteger(level) || level < card.level || level > shipMaxLevel(card.shipId) || level > card.level + 1) {
    throw new Error('Potenziamento della Macchina Madre non valido');
  }
  if (level === card.level) return collection;
  return {...collection, cards: collection.cards.map(entry =>
    entry === card ? {...entry, level} : entry)};
}

export function equipShipCards(collection, loadout) {
  const fleet = resolveLoadout(collection.cards, loadout);
  if (fleet.some(card => !card || pendingMother(card.shipId)) || !validFleet(fleet.map(card => card.shipId))) {
    throw new Error('La flotta deve contenere da una a tre carte possedute e al massimo due navi specializzate per seme.');
  }
  return {...collection, loadout: [...loadout]};
}

export function collectionBattleOptions(collection) {
  const fleet = resolveLoadout(collection.cards, collection.approvedAssetto?collection.loadout.slice(0,1):collection.loadout);
  return {
    fleetIds: fleet.map(card => card.shipId),
    shipLevels: Object.fromEntries(fleet.map(card => [card.shipId, card.level])),
  };
}

export function equipApprovedCarriedMothers(collection,inventory,instanceIds,activeId,now=Date.now()){
 const {motherSlots}=approvedVillageView(inventory,now);
 if(!Array.isArray(instanceIds)||instanceIds.length<1||instanceIds.length>motherSlots||new Set(instanceIds).size!==instanceIds.length||!instanceIds.includes(activeId))throw Error('Assetto Madri non valido o slot bloccato');
 const cards=resolveLoadout(collection.cards,instanceIds);
 if(cards.some(c=>!c||pendingMother(c.shipId))||new Set(cards.map(c=>c.shipId)).size!==cards.length)throw Error('Seleziona Madri possedute, distinte e rilasciate');
 return {...collection,approvedAssetto:true,loadout:[activeId,...instanceIds.filter(x=>x!==activeId)]};
}
