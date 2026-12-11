import {EVENT_HORIZON} from './fleetNext/officialMotherIds.js';
import {PREBOSS_CARDS} from './overhaul/prebossCatalog.js';
// Identita visiva e tattica della MADRE di ciascuno dei dodici boss UFFICIALI.
// Il modello non deve cambiare con la carta nave scelta dal giocatore:
// altrimenti cambiano firme dei vitali e armamenti del boss durante un replay.
// NON riguarda il motore legacy, il PvP o la plancia. Nessuna nave e donata.
import {PHASE16A_CAMPAIGN_PLANETS} from './newCombat/phase16ACatalog.js';
import {CAMPAIGN_SHIP_ORDER} from './fleetNext/progression.js';
import {getShipDefinition} from './fleetNext/shipCore.js';

// Ogni boss ha una madre diversa fra le dodici approvate.
// Le soglie provvisorie delle ricompense non modificano la sua identità.
export const OFFICIAL_BOSS_MOTHER_SHIPS=Object.freeze(Object.fromEntries(
 PHASE16A_CAMPAIGN_PLANETS.map((planet,index)=>{
  const shipId=CAMPAIGN_SHIP_ORDER[index];
  if(!getShipDefinition(shipId))throw new Error('Nave boss mancante nel catalogo: '+shipId);
  return [planet.id,shipId];
 })
));
if(new Set(Object.values(OFFICIAL_BOSS_MOTHER_SHIPS)).size!==PHASE16A_CAMPAIGN_PLANETS.length)
 throw new Error('Le dodici madri boss devono conservare identita di modello distinte');

export function officialBossMotherShip(planetId){
 const id=Number(planetId);
 return Number.isInteger(id)&&Object.hasOwn(OFFICIAL_BOSS_MOTHER_SHIPS,id)
  ?OFFICIAL_BOSS_MOTHER_SHIPS[id]:null;
}

// Roster and order approved on 11 December: one Guardian per combat element.
// The previous 12-planet runtime remains intact until Event Horizon and the
// 10-territory save/encounter migration are implemented together.
export const APPROVED_TEN_GUARDIAN_ROSTER=Object.freeze([
 {element:'ionic',planetId:1,motherId:'N00',name:'Voltillery'},
 {element:'plasma',planetId:2,motherId:'C01',name:'Lince Solare'},
 {element:'refrigerant',planetId:3,motherId:'C02',name:'Vespa di Vetro'},
 {element:'void',planetId:6,motherId:'C03',name:'Corvo a Impulsi'},
 {element:'metallic',planetId:7,motherId:'R01',name:'Falco Binario'},
 {element:'cryogenic',planetId:11,motherId:'E01',name:'Nefelarca'},
 {element:'aerial',planetId:14,motherId:'E02',name:'Vortiluce'},
 {element:'radiant',planetId:17,motherId:'L01',name:'Eclisse Reale'},
 {element:'mineral',planetId:19,motherId:'L03',name:'Titano Ossidiana'},
 {element:EVENT_HORIZON.element,planetId:null,motherId:EVENT_HORIZON.id,name:EVENT_HORIZON.name,nativeRarity:EVENT_HORIZON.rarity,designPending:!EVENT_HORIZON.releaseReady}
].map((entry,index)=>Object.freeze({...entry,order:index+1,bossEncounterId:'TEN-BOSS-'+entry.element.toUpperCase()})));
// Reserved, not deleted. Their existing assets and player ownership remain.
// Once the new campaign activates, the album only reveals them when released.
export const RESERVED_CAMPAIGN_MOTHER_IDS=Object.freeze(['R02','R04','L04']);
export const approvedGuardianForElement=element=>APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.element===element)||null;
export const isReservedCampaignMother=id=>RESERVED_CAMPAIGN_MOTHER_IDS.includes(id);
if(APPROVED_TEN_GUARDIAN_ROSTER.length!==10||
 new Set(APPROVED_TEN_GUARDIAN_ROSTER.map(x=>x.element)).size!==10||
 APPROVED_TEN_GUARDIAN_ROSTER.some(x=>x.motherId&&(!getShipDefinition(x.motherId)||isReservedCampaignMother(x.motherId)))||
 RESERVED_CAMPAIGN_MOTHER_IDS.some(id=>!getShipDefinition(id)))
 throw Error('Roster approvato dei dieci Guardiani incoerente');

// Approved mixed difficulty progression. Counts for individual regions are
// provisional until the final balance pass; no pre-boss is Legendary.
const prebossDistribution=[[7,1,1],[6,2,1],[5,3,1],[4,4,1],[3,5,1],[2,5,2],[1,5,3],[1,4,4],[1,3,5],[1,1,7]];
export const APPROVED_PREBOSS_RARITY_BY_TERRITORY=Object.freeze(prebossDistribution.map((counts,index)=>Object.freeze({
 order:index+1,element:APPROVED_TEN_GUARDIAN_ROSTER[index].element,
 rarities:Object.freeze(counts.flatMap((count,tier)=>Array(count).fill(['Comune','Rara','Epica'][tier])))
})));
export const approvedPrebossRarity=(order,encounterNumber)=>APPROVED_PREBOSS_RARITY_BY_TERRITORY[order-1]?.rarities[encounterNumber-1]||null;
if(APPROVED_PREBOSS_RARITY_BY_TERRITORY.some(x=>x.rarities.length!==9))throw Error('Ogni territorio deve contenere nove pre-boss');

// Every region uses its three native-element collectible pre-boss designs.
// Distinct encounter IDs, independent of collectible model IDs and old sector indexes.
export const APPROVED_TEN_CAMPAIGN_ENCOUNTERS=Object.freeze(APPROVED_PREBOSS_RARITY_BY_TERRITORY.flatMap(region=>
 region.rarities.map((rarity,index)=>{
  const model=PREBOSS_CARDS.find(c=>c.element===region.element&&c.rarity===rarity);
  if(!model)throw Error('Modello pre-boss mancante '+region.element+'/'+rarity);
  return Object.freeze({id:'TEN-'+region.element.toUpperCase()+'-'+String(index+1).padStart(2,'0'),
   order:region.order,sectorLevel:index+1,element:region.element,rarity,cardId:model.id,modelId:model.modelId,
   planetId:APPROVED_TEN_GUARDIAN_ROSTER[region.order-1].planetId});
 })));
if(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.length!==90||
 new Set(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.map(e=>e.id)).size!==90||
 new Set(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.map(e=>e.cardId)).size!==30||
 APPROVED_TEN_GUARDIAN_ROSTER.some(g=>new Set(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.element===g.element).map(e=>e.cardId)).size!==3))
 throw Error('Campagna approvata: 90 incontri e 30 macchine native obbligatori');

// Reward policy; amounts for each encounter await final economy balancing.
export const APPROVED_CAMPAIGN_VICTORY_REWARDS=Object.freeze({firstVictoryMineral:true,repeatVictoryMineral:false,repeatCredits:'reduced',repeatExperience:'reduced',repeatUniqueRewards:false,newMilestoneRewards:true,defeatExperience:'small',defeatCredits:0,defeatOtherRewards:false});

// Campaign progression counts verified, distinct encounter victories, never the
// largest sector index; this allows branching paths without premature boss unlock.
export function approvedTerritoryVictoryStatus(order,verifiedEncounterStars){
 const encounters=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===order);
 const stars=verifiedEncounterStars instanceof Map?id=>verifiedEncounterStars.get(id):id=>verifiedEncounterStars?.[id];
 const wins=encounters.filter(e=>[1,2,3].includes(stars(e.id))).map(e=>e.id);
 return {order,total:encounters.length,won:wins.length,wins,bossRevealed:encounters.length===9&&wins.length===9};
}

// Approved Crypt progression. The caller supplies persisted, verified progress
// keyed by native element; owning a Mother alone is not a campaign victory.
// Restoration is paid with collected in-game resources and takes time (costs and duration TBD).
// This is a pure planned-campaign rule, not a live-save migration or payment.
export const APPROVED_CRYPT_RESTORATION_SOURCE='collected_game_resources';
export const APPROVED_CRYPT_RESTORATION_MODE='timed_work';
export function approvedCryptProgress(verifiedProgress){
 const read=element=>verifiedProgress instanceof Map?verifiedProgress.get(element):verifiedProgress?.[element];
 let precedingCompleted=true;
 const stations=APPROVED_TEN_GUARDIAN_ROSTER.map(guardian=>{
  const record=read(guardian.element)||{};
  const territoryUnlocked=precedingCompleted;
  const bossDefeated=record.bossDefeated===true;
  const restored=bossDefeated&&record.restored===true;
  const motherPlaced=restored&&record.motherPlaced===true;
  const completed=territoryUnlocked&&motherPlaced;
  precedingCompleted=completed;
  return {order:guardian.order,element:guardian.element,territoryUnlocked,bossDefeated,restored,motherPlaced,completed};
 });
 return {stations,completedCount:stations.filter(s=>s.completed).length,secretTerritoryUnlocked:stations.every(s=>s.completed)};
}

// Approved Escalation attempt policy: a fixed roster of three distinct
// Mother instances, with no repairs or replacements until the attempt ends.
// The server/persistence caller must verify roster ownership and battle outcomes.
export const APPROVED_ESCALATION_RULES=Object.freeze({seriesCount:3,seriesAccess:'all_unlocked_with_secret_territory',encountersPerSeries:7,motherCount:3,motherSelection:'any_surviving_carried_mother_before_each_encounter',deckCount:3,deckSelection:'any_carried_deck_before_each_encounter',deckBoundToMother:false,editDeckDuringAttempt:false,pauseBetweenEncounters:true,resumePreservesAttempt:true,recoveryWhilePaused:false,restoreSupportsBetweenEncounters:true,repairAllowed:false,replaceRosterAllowed:false});
export function approvedEscalationAttemptStatus(lockedMotherIds,verifiedDestroyedMotherIds=[]){
 if(!Array.isArray(lockedMotherIds)||lockedMotherIds.length!==APPROVED_ESCALATION_RULES.motherCount||
  lockedMotherIds.some(id=>typeof id!=='string'||!id.trim())||new Set(lockedMotherIds).size!==3||
  !Array.isArray(verifiedDestroyedMotherIds)||verifiedDestroyedMotherIds.some(id=>!lockedMotherIds.includes(id)))
  throw Error('Escalation roster/results invalid');
 const lost=new Set(verifiedDestroyedMotherIds);
 const available=lockedMotherIds.filter(id=>!lost.has(id));
 return {available,destroyed:lockedMotherIds.filter(id=>lost.has(id)),restartRequired:available.length===0,repairAllowed:false};
}

export const APPROVED_CAMPAIGN_CHEST_RULES=Object.freeze({normalOpenLimit:1,specialOpenLimit:1,respawn:false});

// One unique key and special chest per territory. Marco approved a fixed,
// cross-territory, non-sequential distribution. Rewards are mixed and capped
// by the relevant difficulty/level, not ten guaranteed Legendary cards.
// Rows map chest territory order to [key-holder territory order, encounter].
const CROSS_TERRITORY_KEY_HOLDERS=Object.freeze([[4,7],[7,5],[1,8],[9,9],[2,6],[10,8],[5,9],[3,5],[6,7],[8,9]]);
const SPECIAL_CHEST_DISCOVERY_NODES=Object.freeze([4,5,6,8,4,7,6,5,7,9]); // placement candidates until authored scenes
const SPECIAL_CHEST_REWARD_KINDS=Object.freeze(['pack','single','pack','resources','pack','single','pack','resources','pack','single']); // candidate mix, final economy pass
export const APPROVED_SPECIAL_CAMPAIGN_CHESTS=Object.freeze(APPROVED_TEN_GUARDIAN_ROSTER.map((g,i)=>{
 const [holderOrder,holderSector]=CROSS_TERRITORY_KEY_HOLDERS[i];
 const holder=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(e=>e.order===holderOrder&&e.sectorLevel===holderSector);
 if(!holder||holder.element===g.element)throw Error('Invalid cross-territory key guardian');
 return Object.freeze({order:g.order,element:g.element,chestId:'TEN-CHEST-'+g.element.toUpperCase(),keyId:'TEN-KEY-'+g.element.toUpperCase(),
  requiredStars:3,mapRequired:false,guardianMustBeInDifferentTerritory:true,guardianEncounterId:holder.id,
  discoveryEncounterId:APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(e=>e.order===g.order&&e.sectorLevel===SPECIAL_CHEST_DISCOVERY_NODES[i]).id,
  rewardKind:SPECIAL_CHEST_REWARD_KINDS[i],rewardStage:Math.max(g.order,holderOrder),rewardCardId:null});
}));

// Award only configured keys from verified best SINGLE-match three-star wins in a different
// territory. Map ownership is intentionally not an input; distinct IDs are
// returned, for idempotent persistence by the caller.
export function approvedSpecialChestKeys(verifiedEncounterStars,chests=APPROVED_SPECIAL_CAMPAIGN_CHESTS){
 const stars=id=>verifiedEncounterStars instanceof Map?verifiedEncounterStars.get(id):verifiedEncounterStars?.[id];
 const byId=new Map(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.map(e=>[e.id,e]));
 return [...new Set(chests.filter(c=>{
  const encounter=byId.get(c.guardianEncounterId);
  return encounter&&encounter.element!==c.element&&stars(encounter.id)===3;
 }).map(c=>c.keyId))];
}

// Preserve the best star count from one verified completed victory; never OR
// objectives from different matches. Legacy cumulative displays are not proof.
export function approvedBestSingleMatchStars(previousBest,verifiedMatchStars){
 if(![0,1,2,3].includes(previousBest)||!Array.isArray(verifiedMatchStars)||
  verifiedMatchStars.length!==3||verifiedMatchStars.some(s=>typeof s!=='boolean'))
  throw Error('Invalid verified single-match star result');
 const result=verifiedMatchStars[0]?verifiedMatchStars.filter(Boolean).length:0;
 return Math.max(previousBest,result);
}

// Explicit entry for the new touch campaign. Encounter ID and collectible
// battle model are different; the old 120-sector resolver remains untouched.
export function approvedCampaignEncounterForBattle(encounterId,verifiedStars){
 const ordinary=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(e=>e.id===encounterId);
 if(ordinary)return {...ordinary,kind:'preboss',motherId:ordinary.cardId};
 const guardian=APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.bossEncounterId===encounterId);
 if(!guardian||guardian.designPending||!approvedTerritoryVictoryStatus(guardian.order,verifiedStars).bossRevealed)return null;
 return {...guardian,kind:'boss',id:guardian.bossEncounterId,sectorLevel:10};
}
// New campaign stars are independent objectives of one actual victory.
export function approvedCampaignBattleStars(battle){
 const side=battle?.sides?.A,mother=side?.ships?.[0];
 const won=battle?.phase==='finished'&&battle.winner==='A'&&!!mother;
 const intact=won&&['weapons','command','bridge'].every(id=>{
  const timer=side.componentTimers?.[id],part=mother.parts?.find(p=>p.id===id);
  return timer&&timer.expired!==true&&timer.remainingSeconds>0&&(!part||(!part.destroyed&&part.hp>0));
 });
 return [won,!!intact,!!(won&&mother.maxHp>0&&mother.hp/mother.maxHp>=.5)];
}
