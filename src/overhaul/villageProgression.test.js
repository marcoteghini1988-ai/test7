import {advanceHangarTrial} from '../fleetNext/collection.js';
import {collectionBattleOptions} from '../shipCollection.js';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedBuildingUpgradeMinutes,approvedShopRarityForLevel,VILLAGE_UPGRADE_CANDIDATES,APPROVED_VILLAGE_TRACKS,approvedVillageView,startApprovedVillageUpgrade,approvedVillageUpgradeOffer,approvedMapArchive,approvedDailyMissionStars,recordApprovedDailyMissionBattle,approvedDailyMissionView,claimApprovedDailyMission,APPROVED_ARENA_MODE_RULES,approvedEliteTrophies,approvedEliteWeekKey,createApprovedEliteWeek,reserveApprovedEliteMatch,settleApprovedEliteMatch,approvedEliteWeekSummary,APPROVED_ARENA_WEEKLY_THRESHOLDS,APPROVED_ARENA_MIN_WEEKLY_MATCHES,createApprovedArenaWeek,lockApprovedArenaDefense,selectApprovedArenaOpponent,recordApprovedArenaResult,approvedArenaThresholds,approvedArenaWeekSummary,APPROVED_DAILY_CHALLENGE_ATTEMPTS,APPROVED_DAILY_CHALLENGE_PRIZE_PLACES,createApprovedDailyChallenge,createApprovedDailyChallengePlayer,reserveApprovedDailyChallengeAttempt,settleApprovedDailyChallengeAttempt,bestApprovedDailyChallengeResult,approvedDailyChallengeRanking,compareApprovedDailyResults,APPROVED_REPAIR_UNIT_CAP,APPROVED_REPAIR_RECHARGE_MS,APPROVED_MOTHER_REPAIR_MINUTES_CANDIDATES,approvedMotherRepairMinutes,approvedRepairView,approvedMotherRepairStatus,recordApprovedMotherBattle,spendApprovedRepairUnit,grantApprovedRepairBonus,initializeApprovedPlayerProgress,approvedPlayerProgressView,settleApprovedCampaignEconomy,quoteApprovedAcceleration,spendApprovedAcceleration} from './villageProgression.js';
import {createFleetInventory,writeFleetInventory,readFleetInventory,purchaseApprovedVillageUpgrade,saveApprovedDailyMissionResult,redeemApprovedDailyMission,saveApprovedMotherBattleResult,redeemApprovedRepairUnit} from '../fleetNext/collection.js';
import {saveApprovedDeckSlot,selectApprovedDeckSlot,approvedBattleDeck} from '../fleetNext/nextDeckLoadout.js';
import {grantStarterDeck} from './starterDecks.js';
import {approvedCampaignBattleReward,advanceApprovedPlayerXp,playerXpThresholdForLevel,approvedMineralConversionCost,startApprovedMachineEvolution,quoteApprovedNormalPvpReward} from './progressionBalance.js';
import {APPROVED_TERRITORY_LAYOUTS,approvedCampaignAtlas,canStartApprovedCampaignEncounter} from './territoryNavigation.js';
import {approvedCryptView,startApprovedCryptRestoration,placeApprovedCryptMother,revealApprovedCryptPortal,APPROVED_CRYPT_RESTORATION_CANDIDATES,APPROVED_CRYPT_RESTORATION_HOURS} from './cryptProgression.js';
import {APPROVED_ESCALATION_SERIES,APPROVED_ESCALATION_REWARD_IDS,approvedEscalationView,startApprovedEscalationAttempt,reserveApprovedEscalationMatch,approvedEscalationBattleContext,settleApprovedEscalationMatch} from './escalationProgression.js';
import {APPROVED_SPECIAL_CAMPAIGN_CHESTS,APPROVED_TEN_CAMPAIGN_ENCOUNTERS,APPROVED_TEN_GUARDIAN_ROSTER,approvedSpecialChestKeys} from '../officialBossMotherShips.js';
import {approvedSpecialChestStatus,discoverApprovedSpecialChest,openApprovedSpecialChest,approvedSpecialChestRewardProfile,APPROVED_NORMAL_CAMPAIGN_CHESTS,approvedNormalChestStatus,discoverApprovedNormalChest,openApprovedNormalChest,APPROVED_TERRITORY_SECRETS,APPROVED_MAP_FRAGMENTS,APPROVED_MAP_REQUIRED_FRAGMENTS,grantApprovedMapFragments,discoverApprovedTerritorySecret,approvedCompletedMapDetails,approvedTerritoryDiary} from './campaignTreasures.js';
import {APPROVED_RESERVED_PREBUILT_IDS,NEXT_CARD_COSTS} from '../fleetNext/nextDeckLoadout.js';
import {stageApprovedFinishedCampaignBattle,settleApprovedFinishedCampaignResult,flushApprovedFinishedCampaignResults} from '../shipCampaignRewards.js';
import {OFFICIAL_CARD_CATALOG,categoryOf,acquisitionFor,approvedCardAcquisitionStatus,approvedWagerCardEligible,quoteApprovedCardWager,drawApprovedProgressionCards,approvedOrdinaryPackPool,APPROVED_DUPLICATE_EXCHANGE_RECIPES,quoteApprovedDuplicateExchange,exchangeApprovedDuplicateCards,APPROVED_SHOP_PACKS,quoteApprovedShopPack,purchaseApprovedShopPack,approvedShopDecks,quoteApprovedShopDeck,approvedReferenceDecks,quoteApprovedReferenceDeck} from './progressionCatalog.js';
import {readShipCollection,grantShipCard,writeShipCollection,equipApprovedCarriedMothers} from '../shipCollection.js';
import {createSupportCollection,grantSupportInstance,equipApprovedSupportInstance,approvedEquippedSupportRoster} from '../fleetNext/supportCollection.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const funded=()=>({...createFleetInventory(),minerals:1000,credits:50});
const done=(inventory,id,now=1000)=>{
 const started=startApprovedVillageUpgrade(inventory,id,99,now);
 assert.ok(started.ok,started.reason);
 const ready=started.inventory.village.tracks[id].job.readyAt;
 return {...started.inventory,village:approvedVillageView(started.inventory,ready).village};
};
test('Five approved levels, no avatar logic or accidental slot coupling',()=>{
 assert.deepEqual(Object.fromEntries(Object.entries(APPROVED_VILLAGE_TRACKS).map(([k,v])=>[k,v.max])),{arena:4,shop:5,hangar:3,deckSlots:3,motherSlots:3});
 const v=approvedVillageView(funded(),1000);assert.equal(v.shopRarity,'Comune');assert.equal(v.supportBays,0);
 assert.equal(v.deckSlots,1);assert.equal(v.motherSlots,1);assert.deepEqual(v.arenaModes,['normal']);
});
test('Independent timed upgrades spend mineral only and settle one level',()=>{
 const first=funded(),r=startApprovedVillageUpgrade(first,'deckSlots',99,1000);
 assert.ok(r.ok);assert.equal(r.inventory.credits,first.credits);assert.equal(r.inventory.minerals,first.minerals-r.spent);
 assert.equal(approvedVillageView(r.inventory,1001).deckSlots,1);
 assert.equal(approvedVillageUpgradeOffer(r.inventory,'deckSlots',99,1001).reason,'working');
 const v=approvedVillageView(r.inventory,r.inventory.village.tracks.deckSlots.job.readyAt);
 assert.equal(v.deckSlots,2);assert.equal(v.motherSlots,1);assert.equal(v.supportBays,0);
 const second=done({...r.inventory,village:v.village},'motherSlots',1000000);
 assert.equal(approvedVillageView(second,1e9).motherSlots,2);assert.equal(approvedVillageView(second,1e9).deckSlots,2);
 assert.equal(startApprovedVillageUpgrade(first,'shop',1,1000).reason,'xp');
 assert.equal(startApprovedVillageUpgrade({...first,minerals:0},'shop',99,1000).reason,'minerals');
});
test('Arena four levels and Shop/Hangar caps match approved unlocks',()=>{
 let inv=funded();
 inv=done(inv,'arena',1000);assert.deepEqual(approvedVillageView(inv,1e9).arenaModes,['normal','wagers']);
 inv=done(inv,'arena',2000);assert.deepEqual(approvedVillageView(inv,1e9).arenaModes,['normal','wagers','arenas','daily']);
 inv=done(inv,'arena',3000);assert.deepEqual(approvedVillageView(inv,1e9).arenaModes,['normal','wagers','arenas','daily','elite']);
 assert.equal(startApprovedVillageUpgrade(inv,'arena',99,1000).reason,'max');
 inv=done(inv,'shop',1000);assert.equal(approvedVillageView(inv,1e9).shopRarity,'Rara');
 inv=done(inv,'hangar',1000);assert.equal(approvedVillageView(inv,1e9).supportBays,1);
});
test('Buildings double the real work time per improvement and leave separate Assetto slots alone',()=>{
 assert.deepEqual([2,3,4,5].map(approvedBuildingUpgradeMinutes),[180,360,720,1440]);
 for(const [id,durations] of Object.entries({arena:[180,360,720],shop:[180,360,720],hangar:[180,360]})){
  assert.deepEqual(VILLAGE_UPGRADE_CANDIDATES[id].map(plan=>plan.minutes),durations);
  let inv=funded(),now=1e6;
  for(const [index,minutes] of durations.entries()){
   const job=startApprovedVillageUpgrade(inv,id,99,now);
   assert.ok(job.ok,job.reason);
   const readyAt=job.inventory.village.tracks[id].job.readyAt;
   assert.equal(readyAt-now,minutes*60000);
   assert.equal(approvedVillageView(job.inventory,readyAt-1).village.tracks[id].level,index+1);
   const v=approvedVillageView(job.inventory,readyAt).village;
   assert.equal(v.tracks[id].level,index+2);
   inv={...job.inventory,village:v};now=readyAt;
  }
 }
 assert.deepEqual(VILLAGE_UPGRADE_CANDIDATES.deckSlots.map(p=>p.minutes),[3,10]);
});
test('Machine evolutions have the same confirmed time schedule by destination rarity',()=>{
 assert.deepEqual([['Comune','Rara'],['Rara','Epica'],['Epica','Leggendaria']]
  .map(([from,to])=>startApprovedMachineEvolution(from,to,1000).readyAt-1000),
  [3,6,12].map(h=>h*3600000));
 assert.equal(startApprovedMachineEvolution('Comune','Epica',1000),null);
});
test('Persistent upgrade state and wallet survive reopening, without granting before clock',()=>{
 const s=storage();writeFleetInventory(funded(),s);
 const r=purchaseApprovedVillageUpgrade('deckSlots',99,s);assert.ok(r.ok);
 const reopened=readFleetInventory(s);
 assert.equal(reopened.minerals,1000-r.spent);
 assert.ok(reopened.village.tracks.deckSlots.job);
 assert.equal(approvedVillageView(reopened).deckSlots,1);
 assert.equal(approvedVillageView(reopened).motherSlots,1);
});
test('Saved deck slots preserve contents independently and require forty owned legal cards for battle',()=>{
 let inv=funded();const starter=grantStarterDeck(inv,'balanced',{motherId:'N00'});assert.ok(starter.ok);inv=starter.inventory;
 assert.equal(saveApprovedDeckSlot(inv,1,starter.deck,1000).ok,false);
 let result=saveApprovedDeckSlot(inv,0,starter.deck,1000);assert.ok(result.ok);
 inv=result.inventory;assert.equal(approvedBattleDeck(inv,1000).ok,true);
 inv=done(inv,'deckSlots',2000);result=saveApprovedDeckSlot(inv,1,starter.deck.slice(0,10),1e9);assert.ok(result.ok);
 inv=selectApprovedDeckSlot(result.inventory,1,1e9).inventory;
 assert.equal(approvedBattleDeck(inv,1e9).ok,false);
 inv=selectApprovedDeckSlot(inv,0,1e9).inventory;assert.deepEqual(approvedBattleDeck(inv,1e9).deck,starter.deck);
 assert.equal(approvedVillageView(inv,1e9).motherSlots,1);
});
test('Hangar trial advances one bay at a time with no currency or XP gate',()=>{
 const s=storage(),initial=readFleetInventory(s);
 for(const level of [1,2]){
  assert.equal(advanceHangarTrial(level,s).ok,true);
  assert.equal(advanceHangarTrial(level,s).ok,false);
  const saved=readFleetInventory(s);
  assert.equal(approvedVillageView(saved).supportBays,level);
  assert.equal(saved.minerals,initial.minerals);
  assert.deepEqual(saved.village.tracks.motherSlots,initial.village.tracks.motherSlots);
 }
 assert.equal(advanceHangarTrial(3,s).ok,false);
});
test('Carried Mothers and Support bays are separate and persist active choice',()=>{
 const s=storage();let ships=readShipCollection(s);ships=grantShipCard(grantShipCard(ships,'C01'),'C02');
 const ids=ships.cards.map(c=>c.instanceId);let inv=funded();
 assert.throws(()=>equipApprovedCarriedMothers(ships,inv,ids,ids[0],1000),/slot/);
 inv=done(done(inv,'motherSlots',1000),'motherSlots',2000);
 const equipped=equipApprovedCarriedMothers(ships,inv,ids,ids[2],1e9);
 assert.deepEqual(collectionBattleOptions(equipped).fleetIds,[ships.cards[2].shipId]);
 writeShipCollection(equipped,s);assert.equal(readShipCollection(s).loadout[0],ids[2]);assert.equal(readShipCollection(s).loadout.length,3);
 assert.equal(approvedVillageView(inv,1e9).deckSlots,1);
 let support=grantSupportInstance(createSupportCollection(),'support-model-n00');
 const unit=support.owned[0];assert.throws(()=>equipApprovedSupportInstance(support,inv,0,unit.instanceId,1e9),/bloccata/);
 inv=done(inv,'hangar',1000);support=equipApprovedSupportInstance(support,inv,0,unit.instanceId,1e9);
 assert.equal(approvedEquippedSupportRoster(support,inv,1e9).length,1);
 assert.equal(approvedVillageView(inv,1e9).motherSlots,3);
});

test('Four map archive entries, only campaign is available before configured fragments',()=>{
 const inv=funded();const maps=approvedMapArchive(inv,{},1000);
 assert.deepEqual(maps.map(m=>m.id),['campaign','mythic','treasure','keys']);
 assert.deepEqual(maps.filter(m=>m.complete).map(m=>m.id),['campaign']);
 inv.village.mapFragments.mythic=['a','a'];
 assert.equal(approvedMapArchive(inv,{mythic:['a','b']},1000).find(m=>m.id==='mythic').complete,false);
 inv.village.mapFragments.mythic.push('b');
 assert.equal(approvedMapArchive(inv,{mythic:['a','b']},1000).find(m=>m.id==='mythic').complete,true);
});
test('Approved village is mounted by real App Home and same-origin bridge connects buildings',()=>{
 const app=readFileSync(new URL('../App.tsx',import.meta.url),'utf8');
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 const bridge=readFileSync(new URL('../../public/world2475/scripts/overhaul/helios-home.html',import.meta.url),'utf8');
 assert.match(app,/step === 'home'[^\n]*&& \(\s*<ApprovedVillageHome\b/);
 assert.match(home,/panel==='arenaUpgrade'\?<VillageUpgradeControl track="arena" playerLevel=\{effectiveLevel\}/);
 assert.match(home,/panel==='arenaInfo'[\s\S]*APPROVED_VILLAGE_TRACKS\.arena\.labels/);
 assert.match(bridge,/button\.classList\.contains\('enter'\)\)enter\.click\(\)/);
 assert.match(bridge,/building:button\.classList\.contains\('up'\)\?'arenaUpgrade':'arenaInfo'/);
 assert.match(home,/event.origin!==window.location.origin/);
 assert.match(home,/event.source!==frame.current\?\.contentWindow/);
 assert.match(home,/ApprovedAssettoPanel/);assert.match(home,/const inMarket=panel==='shop'/);
 assert.match(home,/inMarket[?]<ShopTrialRoom words=/);
 assert.doesNotMatch(home,/ApprovedShopVillagePanel/);
 assert.match(home,/ApprovedHangarPanel/);
 assert.doesNotMatch(home,/exploration-avatar|roadRoute/);
 assert.match(bridge,/eclissi:open-building/);assert.match(bridge,/event.source!==window.parent/);
});

const finished=(hp=50,components=2,escorts=[1,0],winner='A')=>({phase:'finished',winner,sides:{A:{
 ships:[{hp,maxHp:100,parts:['weapons','command','bridge'].map((id,i)=>({id,hp:i<components?100:0,destroyed:i>=components}))}],
 componentTimers:Object.fromEntries(['weapons','command','bridge'].map((id,i)=>[id,{remainingSeconds:i<components?30:0,expired:i>=components}])),
 escorts:escorts.map(hp=>({hp}))
}}});
test('Identical daily objectives use victory, half Mother HP and half intact components and deployed Supports',()=>{
 assert.deepEqual(approvedDailyMissionStars(finished(),2),[true,true,true]);
 assert.deepEqual(approvedDailyMissionStars(finished(49),2),[true,false,true]);
 assert.deepEqual(approvedDailyMissionStars(finished(50,1),2),[true,true,false]);
 assert.deepEqual(approvedDailyMissionStars(finished(50,2,[0,0]),2),[true,true,false]);
 assert.deepEqual(approvedDailyMissionStars(finished(50,2,[]),0),[true,true,true]);
 assert.deepEqual(approvedDailyMissionStars(finished(50,2,[0]),1),[true,true,false]);
 assert.deepEqual(approvedDailyMissionStars(finished(100,3,[1,1],'B'),2),[false,false,false]);
});
test('Personal daily reward is earned, persisted, redeemable once and resets next day',()=>{
 const s=storage();writeFleetInventory(funded(),s);
 assert.equal(redeemApprovedDailyMission('mother-half',s).ok,false);
 assert.ok(saveApprovedDailyMissionResult(finished(),2,s).ok);
 assert.ok(approvedDailyMissionView(readFleetInventory(s)).every(m=>m.completed));
 const r=redeemApprovedDailyMission('mother-half',s);assert.ok(r.ok);
 assert.equal(readFleetInventory(s).minerals,1002);
 assert.equal(redeemApprovedDailyMission('mother-half',s).ok,false);
 assert.ok(saveApprovedDailyMissionResult(finished(),2,s).ok);
 assert.equal(redeemApprovedDailyMission('mother-half',s).ok,false);
 const future=Date.now()+86400000;
 assert.ok(approvedDailyMissionView(readFleetInventory(s),future).every(m=>!m.completed&&!m.claimed));
 const futureResult=recordApprovedDailyMissionBattle(readFleetInventory(s),finished(),2,future);
 assert.equal(claimApprovedDailyMission(futureResult.inventory,'victory',Date.now()).ok,false);
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 const battle=readFileSync(new URL('../OfficialFleetBattle3D.jsx',import.meta.url),'utf8');
 assert.match(home,/panel==='events'\?<ApprovedDailyMissionsPanel/);
 assert.match(battle,/stageApprovedFinishedCampaignBattle\(session,battle\)/);
});

test('Elite trophy table and the confirmed 30 weekly attacks, including defeats and abandonment',()=>{
 assert.equal(APPROVED_ARENA_MODE_RULES.normal.matchBy,'playerLevel');
 assert.equal(APPROVED_ARENA_MODE_RULES.normal.repairsOnDefeat,true);
 assert.equal(APPROVED_ARENA_MODE_RULES.elite.repairsOnDefeat,false);
 assert.equal(APPROVED_ARENA_MODE_RULES.elite.perDayLimit,null);
 assert.deepEqual([3,2,1,0].map(n=>approvedEliteTrophies(true,n)),[30,20,10,5]);
 assert.equal(approvedEliteTrophies(false,3),0);
 assert.throws(()=>approvedEliteTrophies(true,4));
 const now=Date.UTC(2026,11,7,12),next=now+7*86400000;let week=createApprovedEliteWeek(now);
 assert.equal(approvedEliteWeekKey(now),'2026-12-07');
 for(let i=0;i<30;i++){
  const started=reserveApprovedEliteMatch(week,'m'+i,now);assert.ok(started.ok);
  week=started.week;
 }
 assert.equal(reserveApprovedEliteMatch(week,'m0',now).reason,'duplicate');
 assert.equal(reserveApprovedEliteMatch(week,'extra',now).reason,'weekly_limit');
 assert.equal(reserveApprovedEliteMatch(week,'extra',next).ok,false);
 assert.equal(settleApprovedEliteMatch(week,'m0',{won:true,intactComponents:4}).ok,false);
 const won=settleApprovedEliteMatch(week,'m0',{won:true,intactComponents:3});assert.ok(won.ok);assert.equal(won.trophies,30);
 assert.equal(settleApprovedEliteMatch(won.week,'m0',{won:true,intactComponents:3}).ok,false);
 const lost=settleApprovedEliteMatch(won.week,'m1',{won:false,intactComponents:1});assert.equal(lost.trophies,0);
 const abandon=settleApprovedEliteMatch(lost.week,'m2',{abandoned:true});assert.equal(abandon.trophies,0);
 assert.deepEqual(approvedEliteWeekSummary(abandon.week),{attacksUsed:30,remaining:0,settled:3,wins:1,winRate:1/3,trophies:30});
 assert.equal(reserveApprovedEliteMatch(createApprovedEliteWeek(next),'new',next).ok,true);
 const panel=readFileSync(new URL('./VillagePanels.jsx',import.meta.url),'utf8');
 assert.match(panel,/APPROVED_ELITE_WIN_TROPHIES\[n\]/);
});

test('PvP Arene holds a weekly defense formation and chooses a random distinct eligible opponent',()=>{
 const now=Date.UTC(2026,11,7,12),next=now+7*86400000;
 const week=createApprovedArenaWeek(now),formation={mother:'mother-a',supports:['support-a','support-b'],deck:Array(40).fill('card-a')};
 assert.equal(lockApprovedArenaDefense(week,{...formation,supports:['support-a']},now).ok,false);
 assert.equal(lockApprovedArenaDefense(week,formation,next).ok,false);
 const set=lockApprovedArenaDefense(week,formation,now);assert.ok(set.ok);
 formation.deck[0]='changed';assert.equal(set.week.defense.deck[0],'card-a');
 assert.equal(lockApprovedArenaDefense(set.week,formation,now).reason,'already_locked');
 const pool=[{...set.week,playerId:'player-a'},{...set.week,playerId:'player-b'},{...set.week,playerId:'player-c'},{...set.week,playerId:'old',week:'2026-11-30'}];
 assert.equal(selectApprovedArenaOpponent(pool,'player-a',now,()=>0).playerId,'player-b');
 assert.equal(selectApprovedArenaOpponent(pool,'player-a',now,()=>.99).playerId,'player-c');
 assert.equal(selectApprovedArenaOpponent([], 'player-a',now,()=>0),null);
});
test('Four exact PvP Arene thresholds and independent offense and defense results',()=>{
 assert.deepEqual(APPROVED_ARENA_WEEKLY_THRESHOLDS,[25,50,75,90]);
 assert.equal(APPROVED_ARENA_MIN_WEEKLY_MATCHES,10);
 assert.deepEqual(approvedArenaThresholds(0,0).eligible,[]);
 assert.deepEqual(approvedArenaThresholds(1,1).eligible,[]);
 assert.deepEqual(approvedArenaThresholds(9,9).eligible,[]);
 assert.deepEqual(approvedArenaThresholds(3,12).eligible,[25]);
 assert.deepEqual(approvedArenaThresholds(5,10).eligible,[25,50]);
 assert.deepEqual(approvedArenaThresholds(9,12).eligible,[25,50,75]);
 assert.deepEqual(approvedArenaThresholds(9,10).eligible,[25,50,75,90]);
 assert.deepEqual(approvedArenaThresholds(17,19).eligible,[25,50,75]);
 const now=Date.UTC(2026,11,7,12);let week=createApprovedArenaWeek(now);
 assert.equal(recordApprovedArenaResult(week,'defense',{matchId:'d1',won:true}).ok,false);
 week=lockApprovedArenaDefense(week,{mother:'a',supports:['b','c'],deck:Array(40).fill('card')},now).week;
 for(let i=0;i<12;i++){
  week=recordApprovedArenaResult(week,'offense',{matchId:'o'+i,won:i<9}).week;
  if(i<9)week=recordApprovedArenaResult(week,'defense',{matchId:'d'+i,won:i<3}).week;
 }
 assert.deepEqual(approvedArenaWeekSummary(week).defense.eligible,[]);
 for(let i=9;i<12;i++)week=recordApprovedArenaResult(week,'defense',{matchId:'d'+i,won:false}).week;
 assert.equal(recordApprovedArenaResult(week,'offense',{matchId:'o0',won:true}).reason,'duplicate');
 assert.deepEqual(approvedArenaWeekSummary(week).offense.eligible,[25,50,75]);
 assert.deepEqual(approvedArenaWeekSummary(week).defense.eligible,[25]);
 const panel=readFileSync(new URL('./VillagePanels.jsx',import.meta.url),'utf8');
 assert.match(panel,/APPROVED_ARENA_WEEKLY_THRESHOLDS\.map/);
});

const dailyPreset=(criterion='time')=>({id:'daily-1',deck:Array(40).fill('card'),opponentPresetId:'ai-opponent',criterion,seed:42});
const dailyOutcome=(elapsedMs,intactComponents=2,motherHp=50,won=true)=>({won,elapsedMs,intactComponents,motherHp,motherMaxHp:100});
test('Competitive daily challenge uses identical fixed preset, only three attempts and a single best victory',()=>{
 const now=Date.UTC(2026,11,11,12),next=now+86400000;
 assert.equal(APPROVED_DAILY_CHALLENGE_ATTEMPTS,3);assert.equal(APPROVED_DAILY_CHALLENGE_PRIZE_PLACES,3);
 const raw=dailyPreset(),challenge=createApprovedDailyChallenge(raw,now);
 raw.deck[0]='different';assert.equal(challenge.deck[0],'card');assert.ok(Object.isFrozen(challenge.deck));
 let player=createApprovedDailyChallengePlayer(challenge);
 assert.equal(reserveApprovedDailyChallengeAttempt(player,challenge,'late',next).ok,false);
 for(let i=0;i<3;i++){
  const r=reserveApprovedDailyChallengeAttempt(player,challenge,'m'+i,now);assert.ok(r.ok);assert.equal(r.preset,challenge);
  player=r.player;
 }
 assert.equal(reserveApprovedDailyChallengeAttempt(player,challenge,'m0',now).reason,'duplicate');
 assert.equal(reserveApprovedDailyChallengeAttempt(player,challenge,'m3',now).reason,'daily_limit');
 player=settleApprovedDailyChallengeAttempt(player,challenge,'m0',dailyOutcome(300),now+400).player;
 player=settleApprovedDailyChallengeAttempt(player,challenge,'m1',dailyOutcome(100,3,100,false),now+400).player;
 player=settleApprovedDailyChallengeAttempt(player,challenge,'m2',dailyOutcome(200),now+400).player;
 assert.equal(bestApprovedDailyChallengeResult(player,challenge).id,'m2');
 assert.equal(settleApprovedDailyChallengeAttempt(player,challenge,'m2',dailyOutcome(1),now+400).ok,false);
});
test('Daily ranking depends on the configured metric, preserves ties and excludes late wins',()=>{
 const now=Date.UTC(2026,11,11,12);
 for(const criterion of ['time','components','motherHp']){
  const challenge=createApprovedDailyChallenge(dailyPreset(criterion),now);
  const make=(id,outcome,end=now+1000)=>{
   let p=createApprovedDailyChallengePlayer(challenge);
   p=reserveApprovedDailyChallengeAttempt(p,challenge,id,now).player;
   return settleApprovedDailyChallengeAttempt(p,challenge,id,outcome,end).player;
  };
  const players=[{playerId:'alice',player:make('a',dailyOutcome(200,3,90))},{playerId:'bob',player:make('b',dailyOutcome(100,1,10))},{playerId:'carol',player:make('c',dailyOutcome(200,3,90))},{playerId:'late',player:make('d',dailyOutcome(1,3,100),now+86400000)}];
  const ranked=approvedDailyChallengeRanking(players,challenge);
  assert.equal(ranked.length,3);
  assert.equal(ranked[0].playerId,criterion==='time'?'bob':'alice');
  assert.deepEqual(ranked.map(r=>r.rank),criterion==='time'?[1,2,2]:[1,1,3]);
 }
 const panel=readFileSync(new URL('./VillagePanels.jsx',import.meta.url),'utf8');
 assert.match(panel,/APPROVED_DAILY_CHALLENGE_ATTEMPTS/);
});

test('Daily challenge ties compare quality in confirmed order and use it for best attempt',()=>{
 const fast=dailyOutcome(100,1,50),slow=dailyOutcome(200,1,90);
 assert.ok(compareApprovedDailyResults(fast,slow,'components')<0);
 assert.ok(compareApprovedDailyResults(dailyOutcome(100,3,50),dailyOutcome(100,2,90),'time')<0);
 assert.ok(compareApprovedDailyResults(dailyOutcome(100,2,90),dailyOutcome(100,2,50),'components')<0);
 assert.ok(compareApprovedDailyResults(dailyOutcome(300,1,90),dailyOutcome(100,3,50),'motherHp')<0);
 assert.equal(compareApprovedDailyResults(dailyOutcome(100,2,50),dailyOutcome(100,2,50),'time'),0);
 const now=Date.UTC(2026,11,11,12),challenge=createApprovedDailyChallenge(dailyPreset('components'),now);
 let p=createApprovedDailyChallengePlayer(challenge);
 p=reserveApprovedDailyChallengeAttempt(p,challenge,'slow',now).player;
 p=reserveApprovedDailyChallengeAttempt(p,challenge,'fast',now).player;
 p=settleApprovedDailyChallengeAttempt(p,challenge,'slow',slow,now+1000).player;
 p=settleApprovedDailyChallengeAttempt(p,challenge,'fast',fast,now+1000).player;
 assert.equal(bestApprovedDailyChallengeResult(p,challenge).id,'fast');
});

test('Virtual card stakes exclude unique, reserved and unresolved cards and award only different cards of same rarity and category',()=>{
 const eligible=OFFICIAL_CARD_CATALOG.filter(c=>approvedWagerCardEligible(c.id));
 const first=eligible.find(c=>eligible.filter(x=>x.rarita===c.rarita&&categoryOf(x)===categoryOf(c)).length>=4);
 assert.ok(first);
 const group=eligible.filter(c=>c.rarita===first.rarita&&categoryOf(c)===categoryOf(first));
 const other=eligible.find(c=>c.rarita!==first.rarita||categoryOf(c)!==categoryOf(first));
 const inv={owned:{[first.id]:2,[group[1].id]:1,[other.id]:1}};
 const one=quoteApprovedCardWager(inv,[first.id]);assert.ok(one.ok);
 const two=quoteApprovedCardWager(inv,[first.id,group[1].id]);assert.ok(two.ok);
 assert.equal(two.rarity,first.rarita);assert.equal(two.category,categoryOf(first));
 assert.ok(two.rewardCandidates.length>=2);
 assert.ok(two.rewardCandidates.every(id=>id!==first.id&&id!==group[1].id&&approvedWagerCardEligible(id)));
 assert.ok(two.rewardCandidates.every(id=>{const c=eligible.find(x=>x.id===id);return c.rarita===first.rarita&&categoryOf(c)===categoryOf(first);}));
 assert.ok(quoteApprovedCardWager(inv,[first.id,first.id]).ok);
 assert.equal(quoteApprovedCardWager(inv,[group[1].id,group[1].id]).reason,'not_owned');
 assert.equal(quoteApprovedCardWager(inv,[first.id,other.id]).reason,'same_rarity_and_category');
 assert.equal(quoteApprovedCardWager(inv,[first.id,first.id,first.id]).reason,'one_or_two_cards');
 const protectedCards=OFFICIAL_CARD_CATALOG.filter(c=>!approvedCardAcquisitionStatus(c.id).available||acquisitionFor(c.id)?.kind!=='pack');
 assert.ok(protectedCards.length>0);
 assert.ok(protectedCards.every(c=>!approvedWagerCardEligible(c.id)));
 const unique=protectedCards[0];
 assert.equal(quoteApprovedCardWager({owned:{[unique.id]:10}},[unique.id]).reason,'protected_card');
 assert.equal(quoteApprovedCardWager({owned:{'unknown-mythic':1}},['unknown-mythic']).reason,'protected_card');
});

test('Mother recovery candidates are model-specific and decrease with conversion rarity',()=>{
 assert.equal(APPROVED_REPAIR_UNIT_CAP,4);assert.equal(APPROVED_REPAIR_RECHARGE_MS,3600000);
 assert.notEqual(approvedMotherRepairMinutes('N00','Comune'),approvedMotherRepairMinutes('C01','Comune'));
 for(const times of Object.values(APPROVED_MOTHER_REPAIR_MINUTES_CANDIDATES)){
  assert.ok(times.every((t,i)=>i===0||t<times[i-1]));
 }
 assert.equal(approvedMotherRepairMinutes('unknown','Comune'),null);
});
test('Defeated Mothers require a manual repair; Elite and Escalation do not touch this state',()=>{
 const now=Date.now();let inv=funded();
 const a={mode:'campaign',instanceId:'ship:N00',shipId:'N00',rarity:'Comune',matchId:'match-1',won:false};
 const b={...a,instanceId:'ship:C01',shipId:'C01',matchId:'match-2'};
 assert.equal(approvedRepairView(inv,now).units,4);
 inv=recordApprovedMotherBattle(inv,a,now).inventory;inv=recordApprovedMotherBattle(inv,b,now).inventory;
 assert.equal(approvedRepairView(inv,now).units,4);
 assert.equal(approvedMotherRepairStatus(inv,a.instanceId,now).available,false);
 assert.equal(approvedMotherRepairStatus(inv,b.instanceId,now).available,false);
 assert.equal(approvedMotherRepairStatus(inv,'ship:C02',now).available,true);
 const end=now+approvedMotherRepairMinutes('N00','Comune')*60000;
 assert.equal(approvedMotherRepairStatus(inv,a.instanceId,end).damaged,true);
 assert.equal(approvedMotherRepairStatus(inv,a.instanceId,end).job,null);
 assert.equal(approvedMotherRepairStatus(inv,b.instanceId,end).available,false);
 assert.equal(recordApprovedMotherBattle(inv,a,now+1000).duplicate,true);
 inv=spendApprovedRepairUnit(inv,b.instanceId,now+1000).inventory;
 const deadline=now+1000+approvedMotherRepairMinutes('C01','Comune')*60000;
 assert.equal(approvedMotherRepairStatus(inv,b.instanceId,now+1000).job.readyAt,deadline);
 assert.equal(approvedMotherRepairStatus(inv,b.instanceId,deadline).available,true);
 const legacy=structuredClone(inv);delete legacy.village.repairs.damaged;
 assert.equal(approvedMotherRepairStatus(legacy,b.instanceId,now+2000).job.readyAt,deadline);
 assert.equal(approvedRepairView(inv,now+1000).units,3);
 assert.equal(spendApprovedRepairUnit(inv,b.instanceId,now+1000).ok,false);
 assert.equal(recordApprovedMotherBattle(inv,{...a,mode:'elite',matchId:'e1'},now+1000).ignored,true);
 assert.equal(recordApprovedMotherBattle(inv,{...a,mode:'escalation',matchId:'e2'},now+1000).ignored,true);
 const win=recordApprovedMotherBattle(inv,{...a,instanceId:'ship:C02',shipId:'C02',matchId:'win',won:true},now+1000);
 assert.equal(approvedMotherRepairStatus(win.inventory,'ship:C02',now+1000).available,true);
});
test('Four repair units recharge one by one; bonus reserve does not change natural capacity and persists',()=>{
 const now=Date.now();let inv=funded();
 for(let i=0;i<4;i++){
  inv=recordApprovedMotherBattle(inv,{mode:'campaign',instanceId:'ship:N00:'+i,shipId:'N00',rarity:'Comune',matchId:'m'+i,won:false},now+i).inventory;
  inv=spendApprovedRepairUnit(inv,'ship:N00:'+i,now+i).inventory;
 }
 assert.equal(approvedRepairView(inv,now+4).units,0);
 assert.equal(approvedRepairView(inv,now+APPROVED_REPAIR_RECHARGE_MS).units,1);
 assert.equal(approvedRepairView(inv,now+2*APPROVED_REPAIR_RECHARGE_MS).units,2);
 assert.equal(approvedRepairView(inv,now+5*APPROVED_REPAIR_RECHARGE_MS).units,4);
 inv=grantApprovedRepairBonus(inv,'chest-one',2,now+4).inventory;
 assert.equal(grantApprovedRepairBonus(inv,'chest-one',2,now+4).ok,false);
 inv=recordApprovedMotherBattle(inv,{mode:'normal',instanceId:'ship:N00',shipId:'N00',rarity:'Comune',matchId:'normal-one',won:false},now+4).inventory;
 assert.equal(spendApprovedRepairUnit(inv,'ship:N00',now+4).ok,false);
 assert.equal(approvedRepairView(inv,now+4).bonus,2);assert.equal(approvedRepairView(inv,now+4).units,0);
 const s=storage();writeFleetInventory(funded(),s);
 assert.ok(saveApprovedMotherBattleResult({mode:'campaign',instanceId:'ship:N00',shipId:'N00',rarity:'Comune',matchId:'persist',won:false},s).ok);
 assert.equal(approvedMotherRepairStatus(readFleetInventory(s),'ship:N00').available,false);
 assert.ok(redeemApprovedRepairUnit('ship:N00',s).ok);
 assert.ok(approvedMotherRepairStatus(readFleetInventory(s),'ship:N00').job);
 assert.equal(redeemApprovedRepairUnit('ship:N00',s).ok,false);
 assert.equal(approvedRepairView(readFleetInventory(s)).units,3);
 const battle=readFileSync(new URL('../OfficialFleetBattle3D.jsx',import.meta.url),'utf8'),panel=readFileSync(new URL('./VillagePanels.jsx',import.meta.url),'utf8');
 assert.match(battle,/approvedMotherRepairStatus\(inventory,owned.instanceId\)/);
 assert.match(battle,/settleApprovedFinishedCampaignResult\(staged.matchId\)/);
 assert.match(panel,/redeemApprovedRepairUnit\(c.instanceId\)/);
});

test('Ten distinct territory layouts use the ninety existing encounters and require all nine wins to reveal boss',()=>{
 assert.equal(APPROVED_TERRITORY_LAYOUTS.length,10);
 assert.equal(new Set(APPROVED_TERRITORY_LAYOUTS.flatMap(r=>r.nodes.map(n=>n.id))).size,90);
 assert.equal(new Set(APPROVED_TERRITORY_LAYOUTS.map(r=>r.scene)).size,10);
 const inv=funded(),collection={approvedEncounterBestStars:{},approvedGuardianClaims:[],cards:[]};
 const first=APPROVED_TERRITORY_LAYOUTS[0],second=APPROVED_TERRITORY_LAYOUTS[1];
 let atlas=approvedCampaignAtlas(collection,inv);
 assert.deepEqual(atlas.filter(r=>r.unlocked).map(r=>r.order),[1]);
 assert.ok(canStartApprovedCampaignEncounter(collection,inv,first.nodes[0].id));
 assert.equal(canStartApprovedCampaignEncounter(collection,inv,first.nodes[1].id),null);
 assert.equal(canStartApprovedCampaignEncounter(collection,inv,second.nodes[0].id),null);
 assert.equal(canStartApprovedCampaignEncounter(collection,inv,first.bossEncounterId),null);
 for(const node of first.nodes.slice(0,8))collection.approvedEncounterBestStars[node.id]=1;
 atlas=approvedCampaignAtlas(collection,inv);assert.equal(atlas[0].won,8);assert.equal(atlas[0].bossVisible,false);
 collection.approvedEncounterBestStars[first.nodes[8].id]=1;
 assert.ok(canStartApprovedCampaignEncounter(collection,inv,first.bossEncounterId));
 collection.approvedGuardianClaims.push(first.bossEncounterId);
 collection.cards.push({shipId:APPROVED_TEN_GUARDIAN_ROSTER[0].motherId});
 assert.equal(approvedCampaignAtlas(collection,inv)[1].unlocked,false);
 const repaired={...inv,village:{...inv.village,cryptStations:{[first.element]:{restored:true,motherPlaced:true}}}};
 atlas=approvedCampaignAtlas(collection,repaired);assert.equal(atlas[1].unlocked,true);
 assert.deepEqual(atlas[1].nodes.filter(n=>n.available).map(n=>n.id),second.nodes.slice(0,2).map(n=>n.id));
 assert.ok(canStartApprovedCampaignEncounter(collection,repaired,second.nodes[1].id));
 collection.approvedEncounterBestStars[second.nodes[1].id]=1;
 assert.ok(canStartApprovedCampaignEncounter(collection,repaired,second.nodes[3].id));
 assert.equal(canStartApprovedCampaignEncounter(collection,repaired,second.nodes[2].id),null);
});
test('Castle guards jointly gate its rooms and first area remains replayable after unlock',()=>{
 const inv=funded(),collection={approvedEncounterBestStars:{},approvedGuardianClaims:[],cards:[]};
 for(const territory of APPROVED_TERRITORY_LAYOUTS.slice(0,3)){
  collection.approvedGuardianClaims.push(territory.bossEncounterId);
  collection.cards.push({shipId:APPROVED_TEN_GUARDIAN_ROSTER[territory.order-1].motherId});
  for(const node of territory.nodes)collection.approvedEncounterBestStars[node.id]=1;
 }
 const cryptStations=Object.fromEntries(APPROVED_TERRITORY_LAYOUTS.slice(0,3).map(t=>[t.element,{restored:true,motherPlaced:true}]));
 const repaired={...inv,village:{...inv.village,cryptStations}},castle=APPROVED_TERRITORY_LAYOUTS[3];
 assert.ok(canStartApprovedCampaignEncounter(collection,repaired,castle.nodes[0].id));
 assert.ok(canStartApprovedCampaignEncounter(collection,repaired,castle.nodes[1].id));
 collection.approvedEncounterBestStars[castle.nodes[0].id]=1;
 assert.equal(canStartApprovedCampaignEncounter(collection,repaired,castle.nodes[2].id),null);
 collection.approvedEncounterBestStars[castle.nodes[1].id]=1;
 assert.ok(canStartApprovedCampaignEncounter(collection,repaired,castle.nodes[2].id));
 assert.ok(canStartApprovedCampaignEncounter(collection,repaired,APPROVED_TERRITORY_LAYOUTS[0].nodes[0].id));
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 const battle=readFileSync(new URL('../OfficialFleetBattle3D.jsx',import.meta.url),'utf8');
 assert.match(home,/approvedEncounterId=\{battleId\}/);
 assert.match(battle,/canStartApprovedCampaignEncounter\(ships,inventory,approvedEncounterId\)/);
});

test('Ten fixed cross-territory key holders, three stars only, no map prerequisite',()=>{
 const chests=APPROVED_SPECIAL_CAMPAIGN_CHESTS,encounters=APPROVED_TEN_CAMPAIGN_ENCOUNTERS;
 assert.equal(chests.length,10);assert.equal(new Set(chests.map(c=>c.guardianEncounterId)).size,10);
 assert.equal(new Set(chests.map(c=>c.keyId)).size,10);
 assert.ok(chests.every(c=>encounters.find(e=>e.id===c.guardianEncounterId)?.element!==c.element&&!c.mapRequired));
 assert.ok(chests.every(c=>encounters.find(e=>e.id===c.discoveryEncounterId)?.element===c.element));
 const stars=Object.fromEntries(chests.map(c=>[c.guardianEncounterId,2]));
 assert.deepEqual(approvedSpecialChestKeys(stars),[]);
 stars[chests[0].guardianEncounterId]=3;
 assert.deepEqual(approvedSpecialChestKeys(stars),[chests[0].keyId]);
});
test('Special chests require real discovery and exact key; mixed level-capped rewards persist once',()=>{
 const now=Date.now(),chest=APPROVED_SPECIAL_CAMPAIGN_CHESTS[0],first=APPROVED_TERRITORY_LAYOUTS[0];
 let inv=funded();const collection={approvedEncounterBestStars:{},approvedGuardianClaims:[]};
 assert.equal(discoverApprovedSpecialChest(inv,collection,chest.chestId,chest.discoveryEncounterId,now).ok,false);
 for(const node of first.nodes)collection.approvedEncounterBestStars[node.id]=1;
 assert.equal(discoverApprovedSpecialChest(inv,collection,chest.chestId,first.nodes[0].id,now).ok,false);
 const discovered=discoverApprovedSpecialChest(inv,collection,chest.chestId,chest.discoveryEncounterId,now);assert.ok(discovered.ok);
 inv=discovered.inventory;
 assert.equal(openApprovedSpecialChest(inv,collection,chest.chestId,{now,playerLevel:30}).reason,'missing_key');
 collection.approvedEncounterBestStars[chest.guardianEncounterId]=3;
 assert.equal(approvedSpecialChestStatus(inv,collection,now)[0].keyOwned,true);
 assert.equal(approvedSpecialChestRewardProfile(chest,1).maxRarity,'Comune');
 assert.equal(approvedSpecialChestRewardProfile(chest,99).maxRarity,'Rara');
 const configured=APPROVED_SPECIAL_CAMPAIGN_CHESTS;
 assert.ok(new Set(configured.map(c=>c.rewardKind)).size>=3);
 assert.ok(configured.every(c=>c.rewardCardId===null));
 const opened=openApprovedSpecialChest(inv,collection,chest.chestId,{now,playerLevel:99,random:()=>.99});assert.ok(opened.ok);
 assert.ok(opened.rewards.cards.length>1);
 assert.ok(opened.rewards.cards.every(id=>!APPROVED_RESERVED_PREBUILT_IDS.includes(id)));
 assert.ok(opened.rewards.cards.every(id=>['Comune','Rara'].includes(OFFICIAL_CARD_CATALOG.find(c=>c.id===id).rarita)));
 assert.ok(opened.inventory.minerals>inv.minerals);
 const s=storage();writeFleetInventory(opened.inventory,s);const reloaded=readFleetInventory(s);
 assert.ok(opened.rewards.cards.every(id=>reloaded.owned[id]>=1));
 assert.ok(reloaded.village.treasures.openedChests.includes(chest.chestId));
 assert.equal(openApprovedSpecialChest(reloaded,collection,chest.chestId,{now,playerLevel:99}).reason,'already_opened');
 const early=openApprovedSpecialChest(inv,collection,chest.chestId,{now,playerLevel:1,random:()=>.99});
 assert.ok(early.rewards.cards.every(id=>OFFICIAL_CARD_CATALOG.find(c=>c.id===id).rarita==='Comune'));
});

test('Finished campaign journal survives closing before reward settlement and replays exactly once',async()=>{
 const now=Date.now(),s=storage(),node=APPROVED_TERRITORY_LAYOUTS[0].nodes[0];
 writeFleetInventory(funded(),s);
 const initial=finished(100,3,[100,100]);initial.phase='playing';initial.sides.B={ships:[{id:node.cardId}]};
 const session={approvedEncounterId:node.id,approvedMotherInstance:{instanceId:'ship:N00',shipId:'N00',rarity:'Comune'},battle:initial};
 const battle=finished(75,3,[100,100]);battle.sides.B={ships:[{id:node.cardId}]};battle.startedAtMs=now-1000;battle.finishedAtMs=now;battle.seed=42;
 const staged=stageApprovedFinishedCampaignBattle(session,battle,s,now);assert.ok(staged.ok);
 assert.equal(readFleetInventory(s).village.pendingCampaignResults.length,1);
 assert.equal(readShipCollection(s).approvedEncounterBestStars?.[node.id]||0,0);
 // Simulate closing before asynchronous reward transaction and opening again.
 const results=await flushApprovedFinishedCampaignResults(s);assert.equal(results.length,1);assert.ok(results[0].ok);
 assert.equal(readShipCollection(s).approvedEncounterBestStars[node.id],3);
 const after=readFleetInventory(s);assert.equal(after.village.pendingCampaignResults.length,0);
 assert.ok(after.village.repairs.settled.includes(staged.matchId));
 assert.ok(approvedDailyMissionView(after).every(m=>m.completed));
 assert.equal((await settleApprovedFinishedCampaignResult(staged.matchId,s)).alreadySettled,true);
 assert.equal(stageApprovedFinishedCampaignBattle(session,battle,s,now).alreadySettled,true);
 assert.deepEqual(await flushApprovedFinishedCampaignResults(s),[]);
 const source=readFileSync(new URL('../OfficialFleetBattle3D.jsx',import.meta.url),'utf8');
 assert.match(source,/useLayoutEffect\(\(\)=>\{/);
 assert.match(source,/await ensureApprovedFinishedSettlement\(\)/);
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 assert.match(home,/flushApprovedFinishedCampaignResults\(\)/);
});

test('Normal chests open without keys only once and can grant a fixed map puzzle fragment',()=>{
 const now=Date.now(),region=APPROVED_TERRITORY_LAYOUTS[0],collection={approvedEncounterBestStars:Object.fromEntries(region.nodes.map(n=>[n.id,1])),approvedGuardianClaims:[]};
 const chest=APPROVED_NORMAL_CAMPAIGN_CHESTS.find(c=>c.element===region.element&&c.rewardKind==='pack');
 let inv=funded();
 assert.equal(APPROVED_NORMAL_CAMPAIGN_CHESTS.length,20);
 assert.equal(openApprovedNormalChest(inv,collection,chest.chestId,{now,playerLevel:1}).reason,'not_discovered');
 inv=discoverApprovedNormalChest(inv,collection,chest.chestId,chest.discoveryEncounterId,now).inventory;
 const opened=openApprovedNormalChest(inv,collection,chest.chestId,{now,playerLevel:99,random:()=>.99});
 assert.ok(opened.ok);assert.ok(opened.rewards.cards.every(id=>OFFICIAL_CARD_CATALOG.find(c=>c.id===id).rarita==='Comune'));
 assert.equal(opened.rewards.fragments.length,1);
 assert.ok(approvedNormalChestStatus(opened.inventory,collection,now).find(c=>c.chestId===chest.chestId).opened);
 assert.equal(openApprovedNormalChest(opened.inventory,collection,chest.chestId,{now}).reason,'already_opened');
});
test('Three fixed map puzzles require every fragment, mixed sources, no Mythic code, diary survives discovery',()=>{
 const now=Date.now(),region=APPROVED_TERRITORY_LAYOUTS[0],collection={approvedEncounterBestStars:Object.fromEntries(region.nodes.map(n=>[n.id,1])),approvedGuardianClaims:[]};
 const secret=APPROVED_TERRITORY_SECRETS[0],initial=funded();
 assert.equal(APPROVED_MAP_FRAGMENTS.length,30);
 assert.equal(new Set(APPROVED_MAP_FRAGMENTS.map(p=>p.id)).size,30);
 for(const map of ['mythic','treasure','keys']){
  const pieces=APPROVED_MAP_FRAGMENTS.filter(p=>p.map===map);
  assert.equal(pieces.length,10);
  assert.equal(new Set(pieces.map(p=>p.sourceKind)).size,3);
  assert.equal(approvedCompletedMapDetails(initial,map,now),null);
 }
 assert.equal(discoverApprovedTerritorySecret(initial,collection,secret.id,'wrong',now).ok,false);
 const found=discoverApprovedTerritorySecret(initial,collection,secret.id,secret.encounterId,now);
 assert.ok(found.ok);assert.equal(found.granted.length,1);
 assert.equal(approvedTerritoryDiary(found.inventory,now)[0].id,secret.id);
 assert.equal(discoverApprovedTerritorySecret(found.inventory,collection,secret.id,secret.encounterId,now).alreadyDiscovered,true);
 let inv=found.inventory;
 for(const part of APPROVED_MAP_FRAGMENTS){
  inv=grantApprovedMapFragments(inv,part.sourceKind,part.sourceId,now).inventory;
 }
 assert.ok(approvedMapArchive(inv,APPROVED_MAP_REQUIRED_FRAGMENTS,now).every(m=>m.complete));
 assert.equal(approvedCompletedMapDetails(inv,'mythic',now).length,10);
 assert.ok(approvedCompletedMapDetails(inv,'mythic',now).every(x=>Object.keys(x).sort().join(',')==='element,label,locationId'));
 assert.equal(approvedCompletedMapDetails(inv,'treasure',now).length,30);
 assert.equal(approvedCompletedMapDetails(inv,'keys',now).length,10);
 const part=APPROVED_MAP_FRAGMENTS[0];
 assert.deepEqual(grantApprovedMapFragments(inv,part.sourceKind,part.sourceId,now).granted,[]);
 const s=storage();writeFleetInventory(inv,s);const reopened=readFleetInventory(s);
 assert.ok(approvedMapArchive(reopened,APPROVED_MAP_REQUIRED_FRAGMENTS,now).every(m=>m.complete));
 assert.equal(approvedTerritoryDiary(reopened,now)[0].id,secret.id);
 const settlement=readFileSync(new URL('../shipCampaignRewards.js',import.meta.url),'utf8');
 assert.match(settlement,/grantApprovedMapFragments\(daily.inventory,'battle',approved.id\)/);
});

test('First Crypt pedestal is ready; paid restoration requires victory, time, Mineral and placement',()=>{
 assert.deepEqual(APPROVED_CRYPT_RESTORATION_HOURS,[0,3,24,44,65,86,106,127,147,168]);
 const now=Date.now(),[first,g]=APPROVED_TEN_GUARDIAN_ROSTER;
 const stock=funded(),collection={approvedGuardianClaims:[],cards:[]};
 assert.equal(placeApprovedCryptMother(stock,collection,first.element,now).ok,false);
 collection.approvedGuardianClaims.push(first.bossEncounterId);
 assert.equal(placeApprovedCryptMother(stock,collection,first.element,now).ok,false);
 collection.cards.push({shipId:first.motherId});
 assert.equal(startApprovedCryptRestoration(stock,collection,first.element,now).reason,'already_restored');
 const free=placeApprovedCryptMother(stock,collection,first.element,now);
 assert.ok(free.ok);const inv=free.inventory;
 assert.equal(inv.minerals,stock.minerals);
 assert.equal(approvedCryptView(inv,collection,now).stations[1].territoryUnlocked,true);
 assert.equal(startApprovedCryptRestoration(inv,collection,g.element,now).reason,'guardian_not_defeated');
 collection.approvedGuardianClaims.push(g.bossEncounterId);collection.cards.push({shipId:g.motherId});
 assert.equal(startApprovedCryptRestoration({...inv,minerals:0},collection,g.element,now).reason,'minerals');
 const started=startApprovedCryptRestoration(inv,collection,g.element,now);assert.ok(started.ok);
 const paid=started.inventory,ready=now+3*3600000;
 assert.equal(paid.minerals,inv.minerals-APPROVED_CRYPT_RESTORATION_CANDIDATES[1].minerals);
 assert.equal(startApprovedCryptRestoration(paid,collection,g.element,now+1).reason,'working');
 assert.equal(placeApprovedCryptMother(paid,collection,g.element,ready-1).ok,false);
 const s=storage();writeFleetInventory(paid,s);const reopened=readFleetInventory(s);
 assert.equal(approvedCryptView(reopened,collection,ready).stations[2].territoryUnlocked,false);
 const placed=placeApprovedCryptMother(reopened,collection,g.element,ready);
 assert.ok(placed.ok);assert.equal(placed.inventory.minerals,paid.minerals);
 assert.equal(approvedCampaignAtlas(collection,placed.inventory)[2].unlocked,true);
 assert.equal(placeApprovedCryptMother(placed.inventory,collection,g.element,ready).alreadyPlaced,true);
});
test('Portal cannot appear before all ten restored and installed stations; reveal persists and cannot be repeated',()=>{
 let now=Date.now(),inv=funded(),collection={approvedGuardianClaims:[],cards:[]};
 for(const g of APPROVED_TEN_GUARDIAN_ROSTER){
  assert.equal(revealApprovedCryptPortal(inv,collection,now).ok,false);
  collection.approvedGuardianClaims.push(g.bossEncounterId);collection.cards.push({shipId:g.motherId});
  if(g.order>1){
   const work=startApprovedCryptRestoration(inv,collection,g.element,now);assert.ok(work.ok);
   now=work.inventory.village.cryptStations[g.element].job.readyAt;inv=work.inventory;
  }
  const placed=placeApprovedCryptMother(inv,collection,g.element,now);assert.ok(placed.ok);inv=placed.inventory;
 }
 const complete=approvedCryptView(inv,collection,now);assert.equal(complete.completedCount,10);assert.equal(complete.secretTerritoryUnlocked,true);assert.equal(complete.portalRevealed,false);
 const reveal=revealApprovedCryptPortal(inv,collection,now);assert.ok(reveal.ok);
 const s=storage();writeFleetInventory(reveal.inventory,s);const reopened=readFleetInventory(s);
 assert.equal(approvedCryptView(reopened,collection,now).portalRevealed,true);
 assert.equal(revealApprovedCryptPortal(reopened,collection,now).alreadyRevealed,true);
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 assert.match(home,/crypt.secretTerritoryUnlocked/);assert.match(home,/ApprovedCryptPanel/);
});

function escalationFixture(){
 const starter=grantStarterDeck(funded(),'balanced',{motherId:'N00'});assert.ok(starter.ok);
 const iv=starter.inventory,all=APPROVED_TEN_GUARDIAN_ROSTER.map(g=>({instanceId:'ship:'+g.motherId,shipId:g.motherId,rarita:g.nativeRarity||({N:'Comune',C:'Comune',R:'Rara',E:'Epica',L:'Leggendaria'})[g.motherId[0]]}));
 const collection={cards:all,loadout:all.slice(0,3).map(m=>m.instanceId),approvedGuardianClaims:APPROVED_TEN_GUARDIAN_ROSTER.map(g=>g.bossEncounterId)};
 const tracks={...iv.village.tracks,motherSlots:{level:3,job:null},deckSlots:{level:3,job:null},hangar:{level:3,job:null}};
 const inv={...iv,village:{...iv.village,tracks,savedDecks:[...Array(3)].map(()=>[...starter.deck]),
  cryptStations:Object.fromEntries(APPROVED_TEN_GUARDIAN_ROSTER.map(g=>[g.element,{restored:true,motherPlaced:true,job:null}])),cryptPortalRevealed:true}};
 let support=grantSupportInstance(createSupportCollection(),'support-model-n00');
 support=equipApprovedSupportInstance(support,inv,0,support.owned[0].instanceId);
 return {inv,collection,support};
}
test('All three Escalations unlock together with seven progressive encounters and locked independent selections',()=>{
 const now=Date.now(),{inv,collection,support}=escalationFixture();
 assert.equal(APPROVED_ESCALATION_SERIES.length,3);
 assert.equal(new Set(APPROVED_ESCALATION_SERIES.flatMap(s=>s.encounters.map(e=>e.id))).size,21);
 assert.equal(new Set(APPROVED_ESCALATION_REWARD_IDS).size,3);
 assert.ok(APPROVED_ESCALATION_SERIES.every(s=>s.encounters.length===7&&s.encounters[0].rarity==='Comune'&&s.encounters[6].rarity==='Leggendaria'));
 assert.equal(approvedEscalationView(inv,collection,now).unlocked,true);
 let started=startApprovedEscalationAttempt(inv,collection,support,1,now);assert.ok(started.ok);
 const a=started.attempt;assert.equal(a.mothers.length,3);assert.equal(a.decks.length,3);assert.equal(a.supports.length,1);
 assert.equal(startApprovedEscalationAttempt(started.inventory,collection,support,1,now).resume,true);
 const selected=reserveApprovedEscalationMatch(started.inventory,collection,1,a.mothers[1].instanceId,2,42,now);assert.ok(selected.ok);
 const ctx=approvedEscalationBattleContext(selected.inventory,collection,1,selected.pending.id,now);
 assert.equal(ctx.mother.instanceId,a.mothers[1].instanceId);assert.deepEqual(ctx.deck,a.decks[2]);assert.equal(ctx.supports.length,1);
 const lost=settleApprovedEscalationMatch(selected.inventory,collection,1,selected.pending.id,'B',now);assert.ok(lost.ok);
 assert.equal(lost.attempt.nextIndex,0);assert.deepEqual(lost.attempt.destroyed,[a.mothers[1].instanceId]);
 assert.equal(reserveApprovedEscalationMatch(lost.inventory,collection,1,a.mothers[1].instanceId,0,42,now).ok,false);
 assert.equal(settleApprovedEscalationMatch(lost.inventory,collection,1,selected.pending.id,'B',now).ok,false);
 const s=storage();writeFleetInventory(lost.inventory,s);const reopened=readFleetInventory(s);
 assert.deepEqual(approvedEscalationView(reopened,collection,now).series[0].attempt.destroyed,[a.mothers[1].instanceId]);
 let current=reopened;
 for(let i=0;i<7;i++){
  const reserve=reserveApprovedEscalationMatch(current,collection,1,a.mothers[0].instanceId,i%3,90+i,now+i);assert.ok(reserve.ok);
  const context=approvedEscalationBattleContext(reserve.inventory,collection,1,reserve.pending.id,now+i);
  assert.equal(context.supports.length,1);
  const won=settleApprovedEscalationMatch(reserve.inventory,collection,1,reserve.pending.id,'A',now+i);assert.ok(won.ok);
  current=won.inventory;
 }
 assert.equal(approvedEscalationView(current,collection,now).series[0].attempt.status,'completed');
 const reward=APPROVED_ESCALATION_SERIES[0].rewardCardId;assert.equal(current.owned[reward],1);
 assert.equal(approvedRepairView(current,now).units,4);assert.equal(Object.keys(approvedRepairView(current,now).jobs).length,0);
 writeFleetInventory(current,s);
 const replay=startApprovedEscalationAttempt(readFleetInventory(s),collection,support,1,now+1000);
 assert.ok(replay.ok,replay.reason);
 assert.equal(replay.attempt.nextIndex,0);
 assert.deepEqual(replay.attempt.destroyed,[]);
 assert.equal(replay.inventory.owned[reward],1);
 current=replay.inventory;
 for(let i=0;i<7;i++){
  const t=now+1000+i;
  const next=reserveApprovedEscalationMatch(current,collection,1,replay.attempt.mothers[0].instanceId,0,500+i,t);
  assert.ok(next.ok,next.reason);
  const completed=settleApprovedEscalationMatch(next.inventory,collection,1,next.pending.id,'A',t);
  assert.ok(completed.ok,completed.reason);assert.equal(completed.rewardCardId,null);
  current=completed.inventory;
 }
 assert.equal(approvedEscalationView(current,collection,now+2000).series[0].attempt.status,'completed');
 assert.equal(current.owned[reward],1);
 const decks=current.village.savedDecks.map(d=>[...d]);decks[0][0]=reward;
 assert.equal(startApprovedEscalationAttempt({...current,village:{...current.village,savedDecks:decks}},collection,support,2,now).reason,'three_legal_decks_without_reward_cards');
 writeFleetInventory(current,s);assert.equal(readFleetInventory(s).owned[reward],1);
});
test('Losing three distinct Mothers ends only that Escalation attempt, restart resets it but pause does not',()=>{
 const now=Date.now(),{inv,collection,support}=escalationFixture();
 let current=startApprovedEscalationAttempt(inv,collection,support,2,now).inventory;
 const roster=approvedEscalationView(current,collection,now).series[1].attempt.mothers;
 for(let i=0;i<3;i++){
  const r=reserveApprovedEscalationMatch(current,collection,2,roster[i].instanceId,0,20+i,now+i);assert.ok(r.ok);
  current=settleApprovedEscalationMatch(r.inventory,collection,2,r.pending.id,'B',now+i).inventory;
 }
 const ended=approvedEscalationView(current,collection,now).series[1].attempt;
 assert.equal(ended.status,'failed');assert.equal(ended.destroyed.length,3);assert.equal(ended.nextIndex,0);
 const restarted=startApprovedEscalationAttempt(current,collection,support,2,now+10);
 assert.ok(restarted.ok);assert.deepEqual(restarted.attempt.destroyed,[]);assert.equal(restarted.attempt.nextIndex,0);
 const home=readFileSync(new URL('./ApprovedVillageHome.jsx',import.meta.url),'utf8');
 const battle=readFileSync(new URL('../OfficialFleetBattle3D.jsx',import.meta.url),'utf8');
 assert.match(home,/gameMode="escalation"/);assert.match(battle,/approvedEscalationBattleContext\(/);assert.match(battle,/ensureEscalationSettlement\(/);
});

test('Card album includes earned Legendary Guardians and a separately concealed Mythic code service',()=>{
 assert.ok(!APPROVED_ESCALATION_REWARD_IDS.includes('strategy-guardian-combo-convergence'));
 const album=readFileSync(new URL('../ShipCollectionPanels.jsx',import.meta.url),'utf8');
 const book=readFileSync(new URL('./CollectionBook.jsx',import.meta.url),'utf8');
 assert.match(album,/GUARDIAN_COMBO_CARDS.filter\(x=>!x.mythic\)/);
 assert.match(album,/includeMystery mysteryEntry=\{mysteryEntry\}/);
 assert.match(album,/onRedeemMythic\(mythicCode.trim\(\)\)/);
 assert.match(album,/typeof onRedeemMythic!=='function'/);
 assert.match(book,/data-mystery-entry=\{mysteryEntry\?\.owned>0\?'revealed':'concealed'\}/);
});

test('Campaign economy rewards first victories only once, reduced repeat wins, defeat gives only small XP',()=>{
 const now=Date.now(),source=APPROVED_TEN_CAMPAIGN_ENCOUNTERS[0],encounter={...source,kind:'preboss',motherId:source.cardId};
 const entry={matchId:'first',encounterId:encounter.id,enemyMotherId:encounter.motherId,winner:'A',rounds:8};
 let inv=funded();
 const first=settleApprovedCampaignEconomy(inv,entry,encounter,now);assert.ok(first.ok);assert.equal(first.firstVictory,true);
 assert.ok(first.reward.minerals>0&&first.reward.credits>0&&first.reward.xp>0);
 assert.equal(first.inventory.minerals,inv.minerals+first.reward.minerals);
 assert.equal(settleApprovedCampaignEconomy(first.inventory,entry,encounter,now).duplicate,true);
 const repeat=settleApprovedCampaignEconomy(first.inventory,{...entry,matchId:'repeat'},encounter,now);
 assert.equal(repeat.firstVictory,false);assert.equal(repeat.reward.minerals,0);
 assert.ok(repeat.reward.credits<first.reward.credits&&repeat.reward.xp<first.reward.xp);
 const loss=settleApprovedCampaignEconomy(repeat.inventory,{...entry,matchId:'loss',winner:'B'},encounter,now);
 assert.equal(loss.reward.credits,0);assert.equal(loss.reward.minerals,0);assert.ok(loss.reward.xp>0&&loss.reward.xp<repeat.reward.xp);
 assert.equal(loss.inventory.credits,repeat.inventory.credits);assert.equal(loss.inventory.minerals,repeat.inventory.minerals);
 const s=storage();writeFleetInventory(loss.inventory,s);
 assert.equal(readFleetInventory(s).village.campaignEconomy.firstWins.length,1);
 assert.equal(readFleetInventory(s).village.campaignEconomy.settled.length,3);
});
test('Candidate full campaign XP and mineral progression covers mandatory Crypt and high-level unlocks',()=>{
 let progress={level:1,xp:0},minerals=0,credits=0,special=0,bonus=0;
 for(let order=1;order<=10;order++)for(let sectorLevel=1;sectorLevel<=10;sectorLevel++){
  const r=approvedCampaignBattleReward({order,sectorLevel,boss:sectorLevel===10,winner:'A',firstVictory:true,rounds:8});
  progress=advanceApprovedPlayerXp(progress,r.xp);minerals+=r.minerals;credits+=r.credits;special+=r.specialCurrency;bonus+=r.bonusRepairs;
 }
 assert.ok(progress.level>=32);
 assert.ok(minerals>APPROVED_CRYPT_RESTORATION_CANDIDATES.reduce((n,p)=>n+p.minerals,0));
 assert.ok(credits>0&&bonus>0);
 assert.equal(special,0,'Ordinary campaign wins do not pay rare currency');
 const allPerfect=Array.from({length:10},(_,i)=>approvedCampaignBattleReward({
  order:i+1,sectorLevel:10,boss:true,winner:'A',firstPerfectBossVictory:true
 })).reduce((sum,r)=>sum+r.specialCurrency,0);
 assert.equal(allPerfect,18);
 const inv=funded(),initialized=initializeApprovedPlayerProgress(inv,8,50);
 assert.equal(approvedPlayerProgressView(initialized.inventory).level,8);
 assert.equal(approvedPlayerProgressView(initialized.inventory).xp,50);
 assert.equal(initializeApprovedPlayerProgress(initialized.inventory,1,0).alreadyInitialized,true);
 assert.equal(playerXpThresholdForLevel(1),180);
});

test('Shop packs draw five random cards with the exact base or mixed rarity recipe and charge only Credits',()=>{
 const inv={...funded(),credits:10000};
 const rarities=result=>result.cards.map(id=>OFFICIAL_CARD_CATALOG.find(c=>c.id===id).rarita);
 assert.equal(APPROVED_SHOP_PACKS.length,6);
 for(const pack of APPROVED_SHOP_PACKS.filter(p=>p.kind==='base')){
  const result=purchaseApprovedShopPack(inv,pack.id,pack.rarity,()=>0);
  assert.ok(result.ok,result.reason);
  assert.deepEqual(rarities(result),Array(5).fill(pack.rarity));
  assert.equal(result.inventory.credits,inv.credits-pack.price);
  assert.equal(result.inventory.minerals,inv.minerals);
 }
 for(const [id,locked,unlocked,slots] of [
  ['shop-pack-mixed-common','Comune','Rara',['Comune','Comune','Comune','Comune','Rara']],
  ['shop-pack-mixed-rare','Rara','Epica',['Rara','Rara','Rara','Epica','Epica']]
 ]){
  assert.equal(quoteApprovedShopPack(inv,id,locked).ok,false);
  assert.equal(quoteApprovedShopPack({...inv,credits:0},id,unlocked).ok,false);
  const a=purchaseApprovedShopPack(inv,id,unlocked,()=>0),b=purchaseApprovedShopPack(inv,id,unlocked,()=>.999);
  assert.ok(a.ok,a.reason);assert.ok(b.ok,b.reason);
  assert.deepEqual(rarities(a),slots);assert.deepEqual(rarities(b),slots);assert.notDeepEqual(a.cards,b.cards);
  assert.ok(a.cards.every(card=>!APPROVED_RESERVED_PREBUILT_IDS.includes(card)));
  assert.equal(a.inventory.credits,inv.credits-a.pack.price);
  assert.equal(a.inventory.minerals,inv.minerals);
  assert.equal(a.inventory.packsOpened,inv.packsOpened+1);
  assert.ok(a.pack.price>APPROVED_SHOP_PACKS.find(p=>p.kind==='base'&&p.rarity===a.pack.rarity).price);
  const s=storage();writeFleetInventory(a.inventory,s);assert.equal(readFleetInventory(s).credits,a.inventory.credits);
  let attempts=0;const bad=purchaseApprovedShopPack(inv,id,unlocked,()=>++attempts===3?1:0);
  assert.equal(bad.ok,false);assert.equal(bad.inventory,inv);
 }
});

test('Campaign Mineral pays for the actual Crypt and basic facilities with an evolution budget left over',()=>{
 let earned=0;
 for(let order=1;order<=10;order++)for(let sectorLevel=1;sectorLevel<=10;sectorLevel++)
  earned+=approvedCampaignBattleReward({order,sectorLevel,boss:sectorLevel===10,winner:'A',firstVictory:true}).minerals;
 const crypt=APPROVED_CRYPT_RESTORATION_CANDIDATES.reduce((sum,p)=>sum+p.minerals,0);
 const sumTrack=id=>VILLAGE_UPGRADE_CANDIDATES[id].reduce((sum,p)=>sum+p.minerals,0);
 const facilities=['shop','hangar','deckSlots','motherSlots'].reduce((sum,id)=>sum+sumTrack(id),0);
 assert.deepEqual([earned,crypt,facilities,earned-crypt-facilities],[500,272,190,38]);
 assert.ok(earned-crypt-facilities>=approvedMineralConversionCost('mother','Rara')+approvedMineralConversionCost('mother','Epica'));
 assert.equal(crypt+facilities+sumTrack('arena')-earned,32,'optional competitive upgrades may draw on side rewards');
});

test('Normal PvP rewards accumulate by stars and never pay the rare offer currency',()=>{
 const demo={credits:15,buildingMaterials:4,minerals:2};
 assert.deepEqual(quoteApprovedNormalPvpReward({won:false,stars:0},demo),{credits:0,buildingMaterials:0,minerals:0});
 assert.deepEqual(quoteApprovedNormalPvpReward({won:true,stars:1},demo),{credits:15,buildingMaterials:0,minerals:0});
 assert.deepEqual(quoteApprovedNormalPvpReward({won:true,stars:2},demo),{credits:15,buildingMaterials:4,minerals:0});
 assert.deepEqual(quoteApprovedNormalPvpReward({won:true,stars:3},demo),demo);
 assert.equal(quoteApprovedNormalPvpReward({won:false,stars:3},demo),null);
 assert.equal(quoteApprovedNormalPvpReward({won:true,stars:3}),null);
});

test('Pack prices preserve a discount for randomness and fit the first-victory Credit budget',()=>{
 const packs=Object.fromEntries(APPROVED_SHOP_PACKS.map(p=>[p.id,p]));
 assert.deepEqual(APPROVED_SHOP_PACKS.map(p=>p.price),[160,375,800,1600,205,545]);
 for(const pack of APPROVED_SHOP_PACKS){
  const targetingCost=pack.slots.reduce((sum,r)=>sum+NEXT_CARD_COSTS[r],0);
  assert.ok(pack.price<targetingCost,'a random pack must cost less than buying its slots by choice');
 }
 let total=0;const at={};
 for(let order=1;order<=10;order++)for(let sectorLevel=1;sectorLevel<=10;sectorLevel++){
  total+=approvedCampaignBattleReward({order,sectorLevel,boss:sectorLevel===10,winner:'A',firstVictory:true}).credits;
  if(sectorLevel===10)at[order]=total;
 }
 assert.deepEqual([at[1],at[2],at[5],at[10]],[990,2010,5250,11250]);
 const earlyBasket=2*packs['shop-pack-0'].price+packs['shop-pack-1'].price
  +packs['shop-pack-mixed-common'].price+2*NEXT_CARD_COSTS.Rara;
 assert.equal(at[2]-earlyBasket,890);
 assert.ok(packs['shop-pack-3'].price<at[10]*.15);
});

test('Only mixed and base Legendary Shop packs consume an independent daily purchase allowance',()=>{
 const now=Date.now(),before={...funded(),credits:50000};
 const take=(inv,id,at=now)=>purchaseApprovedShopPack(inv,id,'Leggendaria',()=>0,at);
 let inv=before;
 for(const id of ['shop-pack-mixed-common','shop-pack-mixed-rare','shop-pack-3']){
  const first=take(inv,id);assert.ok(first.ok,first.reason);
  const retry=take(first.inventory,id);assert.equal(retry.ok,false);assert.equal(retry.inventory,first.inventory);
  inv=first.inventory;
 }
 const saved=storage();writeFleetInventory(inv,saved);inv=readFleetInventory(saved);
 for(const id of ['shop-pack-mixed-common','shop-pack-mixed-rare','shop-pack-3']){
  assert.equal(take(inv,id,now-86400000).ok,false);
  assert.ok(take(inv,id,now+86400000).ok);
 }
 for(const id of ['shop-pack-0','shop-pack-1','shop-pack-2']){
  const first=take(inv,id);assert.ok(first.ok,first.reason);
  const repeat=take(first.inventory,id);assert.ok(repeat.ok,repeat.reason);
 }
 const earned=drawApprovedProgressionCards(inv,5,'Leggendaria',()=>.99);
 assert.ok(earned.ok&&earned.cards.length===5);
 assert.deepEqual(earned.inventory.village.shopPackPurchases,inv.village.shopPackPurchases);
});

test('A higher Shop service level preserves all four card rarities and existing pack stock',()=>{
 assert.deepEqual([1,2,3,4,5].map(approvedShopRarityForLevel),['Comune','Rara','Epica','Leggendaria','Leggendaria']);
 for(const pack of APPROVED_SHOP_PACKS)assert.ok(quoteApprovedShopPack({...funded(),credits:50000},pack.id,approvedShopRarityForLevel(5)).ok);
});
test('Duplicate exchanges use exact recipes, preserve saved decks, and cannot charge for a failed draw',()=>{
 assert.deepEqual(APPROVED_DUPLICATE_EXCHANGE_RECIPES,{
  Comune:{Comune:2},Rara:{Comune:2,Rara:1},Epica:{Rara:2,Epica:1},Leggendaria:{Epica:2,Leggendaria:1}
 });
 const [common,another]=approvedOrdinaryPackPool('Comune').filter(approvedWagerCardEligible);
 const [rare]=approvedOrdinaryPackPool('Rara').filter(approvedWagerCardEligible);
 assert.ok(common&&another&&rare);
 const inv={...funded(),owned:{[common]:3,[another]:1,[rare]:2}};
 const cards=[common,common,rare],opts={shopLevel:5,rewardPolicy:'prefer_unowned'};
 assert.equal(quoteApprovedDuplicateExchange(inv,'Rara',cards,{...opts,shopLevel:4}).ok,false);
 assert.equal(quoteApprovedDuplicateExchange(inv,'Rara',[common,another,rare],opts).ok,false);
 const reserved={...inv,village:{...inv.village,savedDecks:[[common,common],null,null]}};
 assert.equal(quoteApprovedDuplicateExchange(reserved,'Rara',cards,opts).ok,false);
 const invalid=exchangeApprovedDuplicateCards(inv,'Rara',cards,opts,()=>1);
 assert.equal(invalid.ok,false);assert.equal(invalid.inventory,inv);
 const result=exchangeApprovedDuplicateCards(inv,'Rara',cards,opts,()=>0);
 assert.ok(result.ok,result.reason);
 assert.equal(result.inventory.owned[common],1);assert.equal(result.inventory.owned[rare],1);
 assert.equal(inv.owned[rare],2);assert.notEqual(result.rewardId,rare);
 assert.equal(OFFICIAL_CARD_CATALOG.find(c=>c.id===result.rewardId).rarita,'Rara');
 assert.equal(result.inventory.credits,inv.credits);
 assert.equal(result.inventory.minerals,inv.minerals);
});

test('Shop decks are 12 distinct tactical player configurations, no NPC deck can be sold',()=>{
 const decks=approvedShopDecks(),signature=d=>[...d.cards].sort().join('|'),npc=approvedReferenceDecks();
 assert.equal(decks.length,12);assert.equal(new Set(decks.map(signature)).size,12);
 assert.ok(decks.every(d=>!d.npcOnly&&d.kind==='shop'&&d.cards.length===40&&!npc.some(n=>signature(n)===signature(d))));
 assert.ok(decks.every(d=>d.cards.every(id=>!APPROVED_RESERVED_PREBUILT_IDS.includes(id)&&approvedCardAcquisitionStatus(id).available)));
 const inv={...funded(),credits:100000},deck=decks[0],enemy=npc.find(d=>d.npcOnly);
 assert.equal(quoteApprovedReferenceDeck(inv,enemy.id).ok,false);
 assert.equal(quoteApprovedShopDeck(inv,enemy.id,'Leggendaria').ok,false);
 assert.equal(quoteApprovedShopDeck(inv,decks.find(d=>d.rarityCap==='Leggendaria').id,'Comune').ok,false);
 const buy=quoteApprovedShopDeck(inv,deck.id,'Comune');
 assert.ok(buy.ok);assert.ok(buy.price>0);assert.equal(buy.inventory.credits,inv.credits-buy.price);
 assert.equal(quoteApprovedShopDeck(buy.inventory,deck.id,'Comune').price,0);
 assert.ok(saveApprovedDeckSlot(buy.inventory,0,[...deck.cards]).ok);
});

test('Ready-deck prices honor actual missing singles for every starter and preserve free preparation',()=>{
 const empty={...funded(),credits:100000,owned:{}},decks=approvedShopDecks();
 const getRarity=id=>OFFICIAL_CARD_CATALOG.find(c=>c.id===id).rarita;
 const quote=(inv,d)=>quoteApprovedShopDeck(inv,d.id,'Leggendaria');
 assert.equal(quote(empty,decks.find(d=>d.rarityCap==='Comune')).price,1150);
 for(const starterId of ['balanced','offensive','defensive']){
  const starter=grantStarterDeck(empty,starterId,{motherId:'trailforge'});
  assert.ok(starter.ok,starter.reason);const inv=starter.inventory;
  const prices=[];
  for(const d of decks){
   const quoted=quote(inv,d);
   assert.ok(quoted.ok,quoted.reason);
   const left={...inv.owned},missing=[];
   for(const id of d.cards)if(left[id]>0)left[id]--;else missing.push(id);
   const singles=missing.reduce((total,id)=>total+NEXT_CARD_COSTS[getRarity(id)],0);
   assert.equal(quoted.missingCount,missing.length);
   assert.ok(quoted.price<=singles*.9);
   if(missing.length){
    const id=missing[0];
    const richer={...inv,owned:{...inv.owned,[id]:(inv.owned[id]||0)+1}};
    assert.ok(quote(richer,d).price<=quoted.price);
   }
   assert.equal(quote(quoted.inventory,d).price,0);
   if(d.rarityCap==='Comune')prices.push(quoted.price);
  }
  console.log('Common ready-deck prices for '+starterId+': '+prices.join(', '));
 }
 const legendaryDeck=decks.find(d=>d.cards.some(id=>getRarity(id)==='Leggendaria'));
 assert.ok(legendaryDeck);
 const last=legendaryDeck.cards.find(id=>getRarity(id)==='Leggendaria');
 const full=quote(empty,legendaryDeck).inventory;
 const oneMissing={...full,owned:{...full.owned,[last]:full.owned[last]-1}};
 assert.equal(quote(oneMissing,legendaryDeck).price,395);
});

test('Crypt acceleration is priced for long work without touching timers or handing out an immediate full skip',()=>{
 const now=1000,element=APPROVED_TEN_GUARDIAN_ROSTER.at(-1).element;
 const make=(hours,specialCurrency)=>({...funded(),village:{specialCurrency,cryptStations:{
  [element]:{restored:false,motherPlaced:false,job:{startedAt:now,readyAt:now+hours*3600000}}
 }}});
 const early=quoteApprovedAcceleration(make(3,2),'crypt',element,now);
 assert.equal(early.cost,4);assert.equal(early.ok,false);
 const last=make(168,18),full=quoteApprovedAcceleration(last,'crypt',element,now);
 assert.equal(full.cost,28);assert.equal(full.ok,false);
 assert.equal(full.job.readyAt-now,168*3600000);
 const later=quoteApprovedAcceleration(last,'crypt',element,now+60*3600000);
 assert.equal(later.cost,18);assert.ok(later.ok);
 const near=quoteApprovedAcceleration(last,'crypt',element,now+168*3600000-60000);
 assert.equal(near.cost,1);
});

test('Special currency acceleration completes only paid ordinary jobs, never Escalation losses',()=>{
 const now=Date.now(),base=funded();let inv={...base,village:{...base.village,specialCurrency:19}};
 const started=startApprovedVillageUpgrade(inv,'hangar',99,now);assert.ok(started.ok);inv=started.inventory;
 const quote=quoteApprovedAcceleration(inv,'upgrade','hangar',now);assert.ok(quote.ok);assert.equal(quote.cost,12);
 const accelerated=spendApprovedAcceleration(inv,'upgrade','hangar',now);assert.ok(accelerated.ok);
 assert.equal(approvedVillageView(accelerated.inventory,now).hangarLevel,2);
 assert.equal(accelerated.inventory.minerals,inv.minerals);
 inv=accelerated.inventory;
 const loss=recordApprovedMotherBattle(inv,{mode:'campaign',instanceId:'ship:N00',shipId:'N00',rarity:'Comune',matchId:'accelerate-loss',won:false},now);
 inv=loss.inventory;
 inv=spendApprovedRepairUnit(inv,'ship:N00',now).inventory;
 const repaired=spendApprovedAcceleration(inv,'motherRepair','ship:N00',now);assert.equal(repaired.ok,false);
 assert.equal(repaired.inventory,inv);
 assert.equal(approvedMotherRepairStatus(repaired.inventory,'ship:N00',now).available,false);
 assert.equal(approvedRepairView(repaired.inventory,now).units,3);
 inv=repaired.inventory;
 const [first,guardian]=APPROVED_TEN_GUARDIAN_ROSTER,collection={approvedGuardianClaims:[first.bossEncounterId,guardian.bossEncounterId],cards:[{shipId:first.motherId},{shipId:guardian.motherId}]};
 inv=placeApprovedCryptMother(inv,collection,first.element,now).inventory;
 const startedCrypt=startApprovedCryptRestoration(inv,collection,guardian.element,now);assert.ok(startedCrypt.ok);
 const restored=spendApprovedAcceleration(startedCrypt.inventory,'crypt',guardian.element,now);assert.ok(restored.ok);
 const state=approvedCryptView(restored.inventory,collection,now);
 assert.equal(state.stations[1].restored,true);assert.equal(state.stations[1].motherPlaced,false);assert.equal(state.stations[2].territoryUnlocked,false);
 assert.equal(spendApprovedAcceleration(restored.inventory,'escalation','ship:N00',now).ok,false);
 assert.equal(approvedPlayerProgressView(restored.inventory).specialCurrency,3);
});

test('Approved mineral conversion uses affordable mineral candidates, not old credit scale',()=>{
 assert.deepEqual(['Rara','Epica','Leggendaria'].map(r=>approvedMineralConversionCost('mother',r)),[12,24,45]);
 assert.deepEqual(['Rara','Epica','Leggendaria'].map(r=>approvedMineralConversionCost('support',r)),[8,18,32]);
 assert.equal(approvedMineralConversionCost('mother','Comune'),null);
 const mother=readFileSync(new URL('../shipRarityShop.js',import.meta.url),'utf8');
 const support=readFileSync(new URL('../fleetNext/supportShop.js',import.meta.url),'utf8');
 assert.match(mother,/approvedMineralConversionCost\('mother',quote.to\)/);
 assert.match(support,/approvedMineralConversionCost\('support',quote.to\)/);
});

test('Rare currency needs one genuine three-star Guardian victory and pays once, even after reopening',()=>{
 const now=Date.now(),guardian=APPROVED_TEN_GUARDIAN_ROSTER[0];
 const boss={...guardian,id:guardian.bossEncounterId,kind:'boss',sectorLevel:10};
 const award=(inv,matchId,stars,winner='A')=>settleApprovedCampaignEconomy(inv,{
  matchId,encounterId:boss.id,enemyMotherId:boss.motherId,winner,stars,rounds:8
 },boss,now);
 const a=award(funded(),'guardian-a',[true,true,false]);
 assert.ok(a.ok&&a.firstVictory);assert.equal(a.reward.specialCurrency,0);assert.ok(a.reward.credits>0&&a.reward.minerals>0);
 const b=award(a.inventory,'guardian-b',[true,false,true]);
 assert.ok(b.ok);assert.equal(b.reward.specialCurrency,0);
 const loss=award(b.inventory,'guardian-loss',[true,true,true],'B');
 assert.ok(loss.ok);assert.equal(loss.reward.specialCurrency,0);
 const c=award(loss.inventory,'guardian-c',[true,true,true]);
 assert.ok(c.ok);assert.equal(c.firstVictory,false);assert.equal(c.reward.specialCurrency,1);
 const s=storage();writeFleetInventory(c.inventory,s);
 const reopened=readFleetInventory(s);
 assert.equal(reopened.village.specialCurrency,1);
 assert.equal(award(reopened,'guardian-c',[true,true,true]).duplicate,true);
 assert.equal(award(reopened,'guardian-d',[true,true,true]).reward.specialCurrency,0);
 const legacy={...reopened,village:{...reopened.village,campaignEconomy:{firstWins:[boss.id],settled:[]}}};
 assert.equal(award(legacy,'guardian-legacy',[true,true,true]).reward.specialCurrency,0);
});

test('Campaign stays recoverable after optional mineral spending without credit conversion or an earmark',()=>{
 const now=Date.now(),first=APPROVED_TEN_GUARDIAN_ROSTER[0],second=APPROVED_TEN_GUARDIAN_ROSTER[1];
 const collection={cards:[],approvedGuardianClaims:[],approvedEncounterBestStars:{}};
 let inv=createFleetInventory(),clock=now;
 for(const guardian of [first,second]){
  const encounters=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===guardian.order)
   .map(e=>({...e,kind:'preboss',motherId:e.cardId}));
  encounters.push({...guardian,id:guardian.bossEncounterId,kind:'boss',sectorLevel:10});
  for(const e of encounters){
   const won=settleApprovedCampaignEconomy(inv,{matchId:'campaign:'+e.id,encounterId:e.id,enemyMotherId:e.motherId,winner:'A',rounds:8},e,clock);
   assert.ok(won.ok);inv=won.inventory;
   if(e.kind==='preboss')collection.approvedEncounterBestStars[e.id]=1;
  }
  collection.approvedGuardianClaims.push(guardian.bossEncounterId);
  collection.cards.push({shipId:guardian.motherId});
  if(guardian===first){
   const placed=placeApprovedCryptMother(inv,collection,first.element,clock);
   assert.ok(placed.ok);inv=placed.inventory;
  }
 }
 const level=approvedPlayerProgressView(inv,1,0,clock).level;assert.equal(level,11);
 for(const track of ['hangar','deckSlots','motherSlots','shop']){
  const upgrade=startApprovedVillageUpgrade(inv,track,level,clock);
  assert.ok(upgrade.ok);inv=upgrade.inventory;
 }
 assert.equal(inv.minerals,11);
 // Model the cost of the optional Rare Support conversion in this balance simulation.
 inv={...inv,minerals:inv.minerals-approvedMineralConversionCost('support','Rara')};
 assert.equal(inv.minerals,3);
 assert.equal(startApprovedCryptRestoration(inv,collection,second.element,clock).reason,'minerals');
 const prior=APPROVED_TEN_CAMPAIGN_ENCOUNTERS[0],encounter={...prior,kind:'preboss',motherId:prior.cardId};
 const replay=settleApprovedCampaignEconomy(inv,{matchId:'replay-to-recover',encounterId:encounter.id,enemyMotherId:encounter.motherId,winner:'A',rounds:8},encounter,clock);
 assert.ok(replay.ok);assert.equal(replay.reward.minerals,0);
 const mission=recordApprovedDailyMissionBattle(replay.inventory,finished(50),2,clock);
 const half=claimApprovedDailyMission(mission.inventory,'mother-half',clock);
 assert.ok(half.ok);
 const redeemed=claimApprovedDailyMission(half.inventory,'half-intact',clock);
 assert.ok(redeemed.ok);assert.equal(redeemed.inventory.minerals,8);
 assert.equal(redeemed.inventory.credits,replay.inventory.credits);
 const start=startApprovedCryptRestoration(redeemed.inventory,collection,second.element,clock);assert.ok(start.ok);
 const placed=placeApprovedCryptMother(start.inventory,collection,second.element,start.inventory.village.cryptStations[second.element].job.readyAt);
 assert.ok(placed.ok);assert.equal(placed.inventory.minerals,0);
 assert.equal(approvedCampaignAtlas(collection,placed.inventory)[2].unlocked,true);
});

test('A Shop 4 il banco è il prossimo servizio e non viene acquistato senza preventivo',()=>{
 const saved={...funded(),village:{tracks:{shop:{level:4,job:null}}}};
 assert.equal(approvedVillageView(saved).shopRarity,'Leggendaria');
 assert.equal(approvedVillageUpgradeOffer(saved,'shop',99).reason,'balance_pending');
 assert.equal(startApprovedVillageUpgrade(saved,'shop',99).ok,false);
 assert.equal(approvedBuildingUpgradeMinutes(5),1440);
});

test('Home market saves a paid draw once and retains its reveal state through unrelated inventory writes',()=>{
 const store=storage();
 const inv=writeFleetInventory({...createFleetInventory(),credits:4000},store);
 assert.equal(inv.market,undefined);
 const id='shop-pack-mixed-common';
 const draw=purchaseApprovedShopPack(inv,id,'Rara',()=>.4);
 assert.ok(draw.ok);
 const pack={id,stage:'cards',cards:draw.cards.map(id=>({id,fresh:false})),turned:[1,4]};
 const paid=writeFleetInventory({...draw.inventory,market:{revision:1,pack}},store);
 assert.equal(paid.credits,inv.credits-APPROVED_SHOP_PACKS.find(p=>p.id===id).price);
 writeFleetInventory({...readFleetInventory(store),minerals:7},store);
 const resumed=readFleetInventory(store);
 assert.deepEqual(resumed.market.pack,pack);
 assert.deepEqual(resumed.owned,paid.owned);
 assert.equal(resumed.credits,paid.credits);
 assert.equal(quoteApprovedShopPack(resumed,id,'Rara').ok,false);
 const broken=writeFleetInventory({...resumed,market:{revision:2,pack:{...pack,cards:[]}}},store);
 assert.equal(broken.market.pack,null);
 assert.deepEqual(broken.owned,paid.owned);
 assert.equal(broken.credits,paid.credits);
});
