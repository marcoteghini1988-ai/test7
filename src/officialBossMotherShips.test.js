// Convalida la nuova identita delle dodici madri boss soltanto nella plancia
// simultanea ufficiale: nessuna modifica al legacy, inventario o layout.
import test from 'node:test';
import assert from 'node:assert/strict';
import {PHASE1_CATALOG} from './phase1FleetCatalog.js';
import {PHASE16A_CAMPAIGN_PLANETS} from './newCombat/phase16ACatalog.js';
import {SHIP_CAMPAIGN_UNLOCKS} from './shipCampaignRewards.js';
import {shipsUnlockableBeforeSector} from './officialBossProgressionAudit.js';
import {OFFICIAL_BOSS_MOTHER_SHIPS,officialBossMotherShip} from './officialBossMotherShips.js';
import {FIRST_PLANET_RIVAL_SHIPS,officialEarlyCampaignRivalShip} from './officialEarlyCampaignRivals.js';
import {officialBattleSetup} from './officialBattleSetup.js';
import {officialBossEncounter} from './officialBossEncounter.js';
import {createSpecialCollection} from './specialDeckBuilder.js';
import {chooseCampaignMotherRival,prepareMotherDuelOptions} from './campaignMotherRival.js';
import {fleetCompatibility} from './mathDuelEngine.js';
const specials=createSpecialCollection();
function ownedShip(shipId,level){
 return {cards:[{instanceId:'owned:'+shipId,shipId,level}],loadout:['owned:'+shipId]};
}

test('Dodici boss: una madre autentica diversa per pianeta e mai la nave in premio sullo stesso boss',()=>{
 assert.equal(PHASE16A_CAMPAIGN_PLANETS.length,12);
 assert.equal(Object.keys(OFFICIAL_BOSS_MOTHER_SHIPS).length,12);
 const distinct=new Set();
 for(const [index,planet] of PHASE16A_CAMPAIGN_PLANETS.entries()){
  const sector=(index+1)*10;
  const target=officialBossMotherShip(planet.id);
  const encounter=officialBossEncounter({mode:'adventure',sectorNumber:sector,
   planetId:planet.id,sectorLevel:10});
  assert.equal(encounter.motherShipId,target,'identita dell\'incontro deve dichiarare la nave');
  const available=shipsUnlockableBeforeSector(sector);
  assert.equal(target,PHASE1_CATALOG.ships[index].id,
   planet.name+' utilizza la madre canonica del proprio pianeta');
  assert.ok(available.includes('N00'),'la nave iniziale resta utilizzabile');
  assert.ok(PHASE1_CATALOG.ships.some(ship=>ship.id===target),planet.name);
  assert.ok(!distinct.has(target),'ogni boss mantiene una nave diversa');
  distinct.add(target);
  const sameSector=SHIP_CAMPAIGN_UNLOCKS.find(item=>item.sector===sector);
  assert.notEqual(target,sameSector?.shipId,'la ricompensa non precede il KO boss');
 }
 assert.equal(distinct.size,12);
 for(const bad of [null,0,5,21,1000,'nonna',undefined])
  assert.equal(officialBossMotherShip(bad),null);
});
test('Modello boss, firme e armi indipendenti da scelta della madre, livello e seed giocatore',()=>{
 const owned=PHASE1_CATALOG.ships.map(ship=>ship.id);
 let setups=0;
 for(const [index,planet]of PHASE16A_CAMPAIGN_PLANETS.entries()){
  const sector=(index+1)*10;
  const fixed=officialBossMotherShip(planet.id);
  let reference=null;
  for(const shipId of owned){
   for(const level of [1,5]){
    const created=officialBattleSetup({mode:'adventure',sectorNumber:sector,
     bossPlanetId:planet.id,bossSectorLevel:10,
     shipCollection:ownedShip(shipId,level),specialCollection:specials,
     nowMs:100,seed:171});
    const side=created.battle.sides.B;
    assert.equal(side.shipId,fixed,planet.name+' '+shipId+' L'+level);
    assert.equal(created.shipB,fixed);
    assert.equal(created.battle.arenaId,'boss_'+planet.id);
    assert.equal(side.bossPlanetId,planet.id);
    assert.equal(side.bossNumericDeck.id,planet.deck);
    const data={weapons:side.weapons.map(w=>w.id),signatures:Object.fromEntries(
     Object.entries(side.defense.parts).map(([id,part])=>[id,part.signature]))};
    if(reference===null)reference=data;
    else assert.deepEqual(data,reference,'identita tecnica del boss invariata');
    setups++;
   }
  }
 }
 assert.equal(setups,12*12*2);
});
test('La campagna Terra 1-9 non anticipa mai navi e usa copie starter NPC autentiche',()=>{
 assert.deepEqual(FIRST_PLANET_RIVAL_SHIPS,[
  'N00','N00','N00','C01','C01','C01','C02','C02','C02']);
 for(let sector=1;sector<=9;sector++){
  const expected=FIRST_PLANET_RIVAL_SHIPS[sector-1];
  assert.equal(officialEarlyCampaignRivalShip({mode:'adventure',sectorNumber:sector,planetId:1}),expected);
  const available=shipsUnlockableBeforeSector(sector);
  assert.ok(available.includes(expected));
  const setup=officialBattleSetup({mode:'adventure',sectorNumber:sector,
   bossPlanetId:1,bossSectorLevel:sector,shipCollection:ownedShip('N00',1),
   specialCollection:specials,nowMs:100,seed:171});
  assert.equal(setup.shipB,expected);
  assert.equal(setup.battle.sides.B.bossExclusive??null,null);
  const enemy=setup.battle.sides.B.special;
  assert.deepEqual([...enemy.hand,...enemy.deck].map(card=>card.type).sort(),
   [...specials.loadout].sort(),'il nemico non ha Scanner/contromisure gratis');
 }
 for(const args of [
  {mode:'pvp',sectorNumber:3,planetId:1},
  {mode:'adventure',sectorNumber:10,planetId:1},
  {mode:'adventure',sectorNumber:3,planetId:6},
  {mode:'adventure',sectorNumber:0,planetId:1},
  {mode:'adventure',sectorNumber:1.5,planetId:1}
 ])assert.equal(officialEarlyCampaignRivalShip(args),null);
});
test('La 3D legacy mantiene il proprio algoritmo di compatibilita e non riceve madri canoniche',()=>{
 const selected=chooseCampaignMotherRival('C03',1,10,1,10);
 const configured=prepareMotherDuelOptions({fleetIds:['C03'],shipLevel:1},{
  mode:'adventure',globalSector:10,planetId:1,planetSector:10});
 assert.equal(configured.enemyFleetIds[0],selected.shipId);
 assert.ok(fleetCompatibility(['C03'],configured.enemyFleetIds,1,
  configured.shipLevels,configured.enemyShipLevels).compatible);
 assert.equal(officialBossMotherShip(1),'N00',
  'il boss della Terra mantiene la madre canonica, indipendente dall’algoritmo legacy');
});

 
test('Approved ten-Guardian settlement: true victory grants one Mother, not Support, and persists shop unlock',async()=>{
 const {APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_TEN_CAMPAIGN_ENCOUNTERS}=await import('./officialBossMotherShips.js');
 const {claimApprovedGuardianVictory,approvedGuardianUnlockedSupportModels}=await import('./shipCampaignRewards.js');
 const {readShipCollection}=await import('./shipCollection.js');
 const {readSupportCollection}=await import('./fleetNext/supportCollection.js');
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const guard=APPROVED_TEN_GUARDIAN_ROSTER[1];
 const stars=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===2).map(e=>[e.id,1]));
 const result={mode:'campaign',encounterId:guard.bossEncounterId,motherId:guard.motherId,winner:'A'};
 assert.equal((await claimApprovedGuardianVictory({...result,winner:'B'},stars,storage)).granted,false);
 assert.equal((await claimApprovedGuardianVictory(result,{},storage)).granted,false);
 const first=await claimApprovedGuardianVictory(result,stars,storage);
 assert.equal(first.granted,true);
 assert.equal(readShipCollection(storage).cards.filter(c=>c.shipId===guard.motherId).length,1);
 assert.equal(readSupportCollection(storage).owned.length,0);
 assert.deepEqual(approvedGuardianUnlockedSupportModels(readShipCollection(storage)),['C01']);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,false);
 assert.equal(readShipCollection(storage).cards.filter(c=>c.shipId===guard.motherId).length,1);
 const gravity=APPROVED_TEN_GUARDIAN_ROSTER.at(-1);
 assert.equal(gravity.designPending,false);
 assert.equal((await claimApprovedGuardianVictory({mode:'campaign',encounterId:gravity.bossEncounterId,motherId:gravity.motherId,winner:'A'},Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===10).map(e=>[e.id,3])),storage)).granted,true);
 assert.equal(readShipCollection(storage).cards.find(c=>c.shipId===gravity.motherId)?.rarita,'Comune');
});

test('Approved ten-Guardian settlement: persist single-match three-star pre-boss entitlement',async()=>{
 const {APPROVED_TEN_CAMPAIGN_ENCOUNTERS}=await import('./officialBossMotherShips.js');
 const {recordApprovedPrebossVictory,approvedPrebossShopEntitlements}=await import('./shipCampaignRewards.js');
 const {readShipCollection}=await import('./shipCollection.js');
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const e=APPROVED_TEN_CAMPAIGN_ENCOUNTERS[0],r={mode:'campaign',encounterId:e.id,enemyMotherId:e.cardId,winner:'A'};
 assert.equal((await recordApprovedPrebossVictory({...r,enemyMotherId:'wrong',stars:[true,true,true]},storage)).ok,false);
 assert.equal((await recordApprovedPrebossVictory({...r,stars:[true,true,false]},storage)).firstVictory,true);
 assert.equal((await recordApprovedPrebossVictory({...r,stars:[true,false,true]},storage)).newPerfect,false);
 assert.deepEqual(approvedPrebossShopEntitlements(readShipCollection(storage)),[]);
 assert.equal((await recordApprovedPrebossVictory({...r,stars:[true,true,true]},storage)).newPerfect,true);
 assert.deepEqual(approvedPrebossShopEntitlements(readShipCollection(storage)),[e.cardId]);
 assert.equal((await recordApprovedPrebossVictory({...r,stars:[true,true,true]},storage)).newPerfect,false);
 assert.deepEqual(approvedPrebossShopEntitlements(readShipCollection(storage)),[e.cardId]);
});

test('Approved ten-Guardian settlement: all 90 encounter identities enter actual engine with fixed native models',async()=>{
 const {APPROVED_TEN_CAMPAIGN_ENCOUNTERS,APPROVED_TEN_GUARDIAN_ROSTER,approvedCampaignEncounterForBattle,approvedCampaignBattleStars}=await import('./officialBossMotherShips.js');
 const {createFleetNextBattle}=await import('./fleetNext/combat.js');
 const {buildApprovedCampaignNpcDeck}=await import('./fleetNext/npcDeck.js');
 const {card}=await import('./fleetNext/rules.js');
 const {HP_SYNC_RULESET}=await import('./fleetNext/hpSynchronization.js');
 const {combatLevelForRarity}=await import('./fleetNext/shipRarity.js');
 for(const row of APPROVED_TEN_CAMPAIGN_ENCOUNTERS){
  const e=approvedCampaignEncounterForBattle(row.id,{});
  assert.equal(e.motherId,row.cardId);
  const deck=buildApprovedCampaignNpcDeck(e,combatLevelForRarity(e.motherId,e.rarity),e.rarity,1988);
  const legendary=deck.filter(id=>card(id)?.rarita==='Leggendaria').length;
  assert.ok(e.order>=7?(legendary>=1&&legendary<=2):legendary===0,e.id+' mixed rarity');
  assert.equal(deck.length,40,e.id);
  const battle=createFleetNextBattle({shipA:'N00',shipB:e.motherId,raritaA:'Comune',raritaB:e.rarity,deckA:[],deckB:deck,supportRosterA:[],supportRosterB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'campaign'});
  assert.equal(battle.sides.B.ships[0].element,e.element,e.id);
  assert.equal(battle.sides.B.ships[0].id,e.motherId,e.id);
 }
 const guard=APPROVED_TEN_GUARDIAN_ROSTER[0];
 assert.equal(approvedCampaignEncounterForBattle(guard.bossEncounterId,{}),null);
 const all=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===1).map(e=>[e.id,1]));
 assert.equal(approvedCampaignEncounterForBattle(guard.bossEncounterId,all).motherId,'N00');
 const testBattle=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Comune',raritaB:'Comune',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'campaign'});
 testBattle.phase='finished';testBattle.winner='A';
 assert.deepEqual(approvedCampaignBattleStars(testBattle),[true,true,true]);
 testBattle.sides.A.componentTimers.weapons.expired=true;
 assert.deepEqual(approvedCampaignBattleStars(testBattle),[true,false,true]);
});

test('Approved ten-Guardian settlement: Shop purchases and conversions spend the right resource',async()=>{
 const {APPROVED_TEN_CAMPAIGN_ENCOUNTERS,APPROVED_TEN_GUARDIAN_ROSTER}=await import('./officialBossMotherShips.js');
 const {claimApprovedGuardianVictory,recordApprovedPrebossVictory}=await import('./shipCampaignRewards.js');
 const {readShipCollection,writeShipCollection,equipShipCards,motherRarityDiscovered}=await import('./shipCollection.js');
 const {readFleetInventory,writeFleetInventory}=await import('./fleetNext/collection.js');
 const {purchaseApprovedMotherConversion,purchaseApprovedPrebossCard}=await import('./shipRarityShop.js');
 const {purchaseApprovedSupportBase,purchaseApprovedSupportConversion}=await import('./fleetNext/supportShop.js');
 const {readSupportCollection,writeSupportCollection,equippedSupportRoster,supportRarityDiscovered}=await import('./fleetNext/supportCollection.js');
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 writeFleetInventory({...readFleetInventory(storage),credits:10000,minerals:10000},storage);
 const e=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(x=>x.order===2&&x.rarity==='Comune');
 assert.equal(purchaseApprovedPrebossCard(e.cardId,'Leggendaria',storage).ok,false);
 assert.equal(purchaseApprovedSupportBase('support-model-c01','Leggendaria',storage).ok,false);
 await recordApprovedPrebossVictory({mode:'campaign',winner:'A',encounterId:e.id,enemyMotherId:e.cardId,stars:[true,true,true]},storage);
 const pre=purchaseApprovedPrebossCard(e.cardId,'Leggendaria',storage);
 assert.equal(pre.ok,true);assert.equal(pre.inventory.owned[e.cardId],1);
 assert.equal(purchaseApprovedPrebossCard(e.cardId,'Leggendaria',storage).ok,false);
 const guard=APPROVED_TEN_GUARDIAN_ROSTER[1],stars=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(x=>x.order===2).map(x=>[x.id,1]));
 await claimApprovedGuardianVictory({mode:'campaign',winner:'A',encounterId:guard.bossEncounterId,motherId:guard.motherId},stars,storage);
 const mother=readShipCollection(storage).cards.find(x=>x.shipId===guard.motherId);
 assert.equal(purchaseApprovedMotherConversion(mother.instanceId,'Comune',storage).ok,false);
 let before=readFleetInventory(storage);
 const now=Date.now();
 const assembled=equipShipCards(readShipCollection(storage),[mother.instanceId]);
 writeShipCollection(assembled,storage);
 const up=purchaseApprovedMotherConversion(mother.instanceId,'Rara',storage,now);
 assert.equal(up.ok,true);assert.equal(up.instanceId,mother.instanceId);
 assert.equal(up.inventory.credits,before.credits);
 assert.equal(up.inventory.minerals,before.minerals-up.price);
 assert.ok(motherRarityDiscovered(up.collection,guard.motherId,'Comune'));
 const motherReady=now+3*3600000;
 assert.equal(up.evolution.readyAt,motherReady);
 const motherDuring=readShipCollection(storage,motherReady-1);
 assert.equal(motherDuring.loadout[0],mother.instanceId);
 assert.equal(motherDuring.cards.find(x=>x.instanceId===mother.instanceId).rarita,'Comune');
 assert.equal(motherRarityDiscovered(motherDuring,guard.motherId,'Rara'),false);
 assert.equal(purchaseApprovedMotherConversion(mother.instanceId,'Leggendaria',storage,now+1).ok,false);
 assert.equal(readFleetInventory(storage).minerals,up.inventory.minerals);
 const motherAfter=readShipCollection(storage,motherReady);
 assert.equal(motherAfter.loadout[0],mother.instanceId);
 assert.equal(motherAfter.cards.find(x=>x.instanceId===mother.instanceId).rarita,'Rara');
 assert.ok(motherRarityDiscovered(motherAfter,guard.motherId,'Comune'));
 const support=purchaseApprovedSupportBase('support-model-c01','Rara',storage);
 assert.equal(support.ok,true);assert.equal(support.rarita,'Comune');
 before=readFleetInventory(storage);
 writeSupportCollection({...readSupportCollection(storage),unlockedSlots:1,equipped:[support.instanceId,null]},storage);
 const sup=purchaseApprovedSupportConversion(support.instanceId,'Rara',storage,now);
 assert.equal(sup.ok,true);assert.equal(sup.instanceId,support.instanceId);
 assert.equal(sup.inventory.credits,before.credits);assert.equal(sup.inventory.minerals,before.minerals-sup.price);
 assert.ok(supportRarityDiscovered(sup.collection,'support-model-c01','Comune'));
 assert.equal(sup.evolution.readyAt,now+3*3600000);
 const supportDuring=readSupportCollection(storage,sup.evolution.readyAt-1);
 assert.equal(equippedSupportRoster(supportDuring)[0].rarita,'Comune');
 assert.equal(supportRarityDiscovered(supportDuring,'support-model-c01','Rara'),false);
 assert.equal(purchaseApprovedSupportConversion(support.instanceId,'Leggendaria',storage,now+1).ok,false);
 assert.equal(readFleetInventory(storage).minerals,sup.inventory.minerals);
 const supportAfter=readSupportCollection(storage,sup.evolution.readyAt);
 assert.equal(supportAfter.equipped[0],support.instanceId);
 assert.equal(supportAfter.owned.find(x=>x.instanceId===support.instanceId).rarita,'Rara');
 assert.ok(supportRarityDiscovered(supportAfter,'support-model-c01','Comune'));
});
