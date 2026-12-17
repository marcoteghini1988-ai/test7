import {advanceApprovedPlayerXp,approvedCampaignBattleReward,playerXpThresholdForLevel,normalizeApprovedShopPackPurchases} from './progressionBalance.js';
import {SHIP_RARITIES,APPROVED_MOTHER_REPAIR_POLICY,approvedNaturalRepairUnitRecharge} from '../fleetNext/shipRarity.js';
// Single official progression model for the touch village.
// Numeric requirements are candidates until the final economy balance.
export const APPROVED_VILLAGE_TRACKS=Object.freeze({
 arena:Object.freeze({max:4,labels:['PvP normale','Sfide a puntata','PvP Arene + Sfida del Giorno','PvP Elite']}),
 shop:Object.freeze({max:5,labels:['Comune','Rara','Epica','Leggendaria','Banco scambi']}),
 hangar:Object.freeze({max:3,labels:['Postazione Madre','Primo Supporto','Secondo Supporto']}),
 deckSlots:Object.freeze({max:3,labels:['1 mazzo','2 mazzi','3 mazzi']}),
 motherSlots:Object.freeze({max:3,labels:['1 Madre','2 Madri','3 Madri']})
});
export const approvedBuildingUpgradeMinutes=targetLevel=>
 Number.isInteger(targetLevel)&&targetLevel>=2&&targetLevel<=20?180*2**(targetLevel-2):null;
const candidate=(xpLevel,minerals,minutes)=>Object.freeze({xpLevel,minerals,minutes});
export const VILLAGE_UPGRADE_CANDIDATES=Object.freeze({
 arena:Object.freeze([candidate(5,12,approvedBuildingUpgradeMinutes(2)),candidate(10,20,approvedBuildingUpgradeMinutes(3)),candidate(18,38,approvedBuildingUpgradeMinutes(4))]),
 shop:Object.freeze([candidate(8,15,approvedBuildingUpgradeMinutes(2)),candidate(20,24,approvedBuildingUpgradeMinutes(3)),candidate(32,42,approvedBuildingUpgradeMinutes(4))]),
 hangar:Object.freeze([candidate(5,12,approvedBuildingUpgradeMinutes(2)),candidate(12,22,approvedBuildingUpgradeMinutes(3))]),
 deckSlots:Object.freeze([candidate(6,10,3),candidate(14,25,10)]),
 motherSlots:Object.freeze([candidate(7,12,3),candidate(16,28,10)])
});
const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number.isInteger(n)?n:min));
const timestamp=n=>Number.isSafeInteger(n)&&n>=0;
export function normalizeApprovedVillage(raw,now=Date.now()){
 if(!timestamp(now))throw Error('Invalid village clock');
 const tracks=Object.fromEntries(Object.entries(APPROVED_VILLAGE_TRACKS).map(([id,def])=>{
  const old=raw?.tracks?.[id],level=clamp(old?.level,1,def.max),job=old?.job;
  if(!job||job.target!==level+1||job.target>def.max||!timestamp(job.startedAt)||!timestamp(job.readyAt)||job.readyAt<=job.startedAt)return [id,{level,job:null}];
  // Persistent candidate timers; do not retroactively complete a future-dated job.
  if(now>=job.readyAt)return [id,{level:job.target,job:null}];
  return [id,{level,job:{target:job.target,startedAt:job.startedAt,readyAt:job.readyAt}}];
 }));
 const savedDecks=Array.from({length:3},(_,i)=>{
  const deck=raw?.savedDecks?.[i];
  return Array.isArray(deck)&&deck.length<=40&&deck.every(id=>typeof id==='string'&&id.length<=120)?[...deck]:null;
 });
 const activeDeckSlot=clamp(raw?.activeDeckSlot,0,tracks.deckSlots.level-1);
 const mapFragments=Object.fromEntries(['mythic','treasure','keys'].map(id=>[id,[...new Set((Array.isArray(raw?.mapFragments?.[id])?raw.mapFragments[id]:[]).filter(x=>typeof x==='string'&&x.length<=120))]]));
 return {tracks,savedDecks,activeDeckSlot,mapFragments,dailyMissions:normalizeDailyMissions(raw?.dailyMissions,now),repairs:normalizeApprovedRepairs(raw?.repairs,now),treasures:normalizeApprovedTreasures(raw?.treasures),pendingCampaignResults:normalizeApprovedPendingResults(raw?.pendingCampaignResults),cryptStations:normalizeApprovedCryptStations(raw?.cryptStations,now),cryptPortalRevealed:raw?.cryptPortalRevealed===true,escalations:normalizeApprovedEscalations(raw?.escalations),playerProgress:normalizeApprovedPlayerProgress(raw?.playerProgress),specialCurrency:Number.isSafeInteger(raw?.specialCurrency)&&raw.specialCurrency>=0?Math.min(1e9,raw.specialCurrency):0,campaignEconomy:normalizeApprovedCampaignEconomy(raw?.campaignEconomy),shopPackPurchases:normalizeApprovedShopPackPurchases(raw?.shopPackPurchases,now)};
}
// Shop service levels may extend past the last inventory rarity.
export const approvedShopRarityForLevel=level=>SHIP_RARITIES[clamp(level,1,SHIP_RARITIES.length)-1];
export function approvedVillageView(inventory,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),{tracks}=village;
 return {village,arenaLevel:tracks.arena.level,shopLevel:tracks.shop.level,hangarLevel:tracks.hangar.level,
  shopRarity:approvedShopRarityForLevel(tracks.shop.level),
  supportBays:tracks.hangar.level-1,deckSlots:tracks.deckSlots.level,motherSlots:tracks.motherSlots.level,
  arenaModes:['normal',...(tracks.arena.level>=2?['wagers']:[]),...(tracks.arena.level>=3?['arenas','daily']:[]),...(tracks.arena.level>=4?['elite']:[])],
  activeDeck:village.savedDecks[village.activeDeckSlot]??null};
}
export function approvedVillageUpgradeOffer(inventory,id,playerLevel,now=Date.now(),plans=VILLAGE_UPGRADE_CANDIDATES){
 const village=normalizeApprovedVillage(inventory?.village,now),track=village.tracks[id],definition=APPROVED_VILLAGE_TRACKS[id];
 if(!track||!definition)return {ok:false,reason:'unknown',village};
 if(track.job)return {ok:false,reason:'working',village,track,remainingMs:Math.max(0,track.job.readyAt-now)};
 if(track.level>=definition.max)return {ok:false,reason:'max',village,track};
 const plan=plans[id]?.[track.level-1];
 if(!plan||!Number.isInteger(plan.xpLevel)||!Number.isInteger(plan.minerals)||!Number.isFinite(plan.minutes)||plan.minerals<=0||plan.minutes<=0)
  return {ok:false,reason:'balance_pending',village,track};
 const reason=!Number.isInteger(playerLevel)||playerLevel<plan.xpLevel?'xp':(inventory?.minerals||0)<plan.minerals?'minerals':'';
 return {ok:!reason,reason,village,track,plan:{...plan,target:track.level+1}};
}
export function startApprovedVillageUpgrade(inventory,id,playerLevel,now=Date.now(),plans=VILLAGE_UPGRADE_CANDIDATES){
 const offer=approvedVillageUpgradeOffer(inventory,id,playerLevel,now,plans);
 if(!offer.ok)return {ok:false,reason:offer.reason};
 const {plan,village}=offer;
 const next={...village,tracks:{...village.tracks,[id]:{level:offer.track.level,job:{target:plan.target,startedAt:now,readyAt:now+Math.round(plan.minutes*60000)}}}};
 return {ok:true,inventory:{...inventory,minerals:inventory.minerals-plan.minerals,village:next},spent:plan.minerals};
}

export const APPROVED_MAPS=Object.freeze([
 Object.freeze({id:'campaign',name:'Mappa della Campagna',availableAtStart:true}),
 Object.freeze({id:'mythic',name:'Mappa della Mitica',availableAtStart:false}),
 Object.freeze({id:'treasure',name:'Mappa dei Tesori',availableAtStart:false}),
 Object.freeze({id:'keys',name:'Mappa delle Chiavi',availableAtStart:false})
]);
export function approvedMapArchive(inventory,requiredFragments={},now=Date.now()){
 const v=normalizeApprovedVillage(inventory?.village,now);
 return APPROVED_MAPS.map(map=>{
  const collected=v.mapFragments[map.id]||[],required=requiredFragments[map.id];
  return {...map,collected:collected.length,required:Array.isArray(required)&&required.length?required.length:null,
   complete:map.availableAtStart||Array.isArray(required)&&required.length>0&&required.every(id=>collected.includes(id))};
 });
}

/** Tre missioni personali, non la classifica giornaliera dell'Arena.
 * Clock locale solo per il gioco offline; il servizio online dovrà usare quello server.
 * Ricompense in minerale: valori candidati da bilanciare, non definitivi.
 */
export const APPROVED_DAILY_MISSIONS=Object.freeze([
 Object.freeze({id:'victory',label:'Vinci una battaglia',minerals:1}),
 Object.freeze({id:'mother-half',label:'Vinci con almeno il 50% dei PV della Madre',minerals:2}),
 Object.freeze({id:'half-intact',label:'Vinci con almeno metà dei Supporti schierati e metà dei componenti intatti',minerals:3})
]);
const dailyKey=now=>new Date(now).toISOString().slice(0,10);
function normalizeDailyMissions(raw,now){
 const day=dailyKey(now);
 // A rollback of the local clock must not reopen an already claimed day.
 const retainedDay=typeof raw?.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.day)&&raw.day>day?raw.day:day;
 if(raw?.day!==retainedDay)return {day:retainedDay,completed:[],claimed:[]};
 const completed=APPROVED_DAILY_MISSIONS.filter(m=>Array.isArray(raw.completed)&&raw.completed.includes(m.id)).map(m=>m.id);
 return {day:retainedDay,completed,claimed:completed.filter(id=>Array.isArray(raw.claimed)&&raw.claimed.includes(id))};
}
export function approvedDailyMissionStars(battle,initialSupportCount){
 const side=battle?.sides?.A,mother=side?.ships?.[0];
 if(battle?.phase!=='finished'||battle.winner!=='A'||!mother)return [false,false,false];
 const healthy=Number.isFinite(mother.hp)&&Number.isFinite(mother.maxHp)&&mother.maxHp>0&&mother.hp*2>=mother.maxHp;
 const components=['weapons','command','bridge'];
 const intactCount=components.filter(id=>{
  const timer=side.componentTimers?.[id],part=mother.parts?.find(p=>p.id===id);
  return timer&&timer.expired!==true&&timer.remainingSeconds>0&&(!part||(!part.destroyed&&part.hp>0));
 }).length;
 const surviving=(side.escorts||[]).filter(e=>!e.counterClone&&e.hp>0).length;
 const supportOk=Number.isInteger(initialSupportCount)&&initialSupportCount>=0&&initialSupportCount<=2&&surviving>=Math.ceil(initialSupportCount/2);
 return [true,!!healthy,supportOk&&intactCount>=Math.ceil(components.length/2)];
}
export function recordApprovedDailyMissionBattle(inventory,battle,initialSupportCount,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),state=village.dailyMissions;
 if(state.day!==dailyKey(now))return {ok:false,reason:'clock',inventory};
 const stars=approvedDailyMissionStars(battle,initialSupportCount);
 const completed=APPROVED_DAILY_MISSIONS.filter((m,i)=>state.completed.includes(m.id)||stars[i]).map(m=>m.id);
 return {ok:true,inventory:{...inventory,village:{...village,dailyMissions:{...state,completed}}},stars};
}
export function approvedDailyMissionView(inventory,now=Date.now()){
 const state=normalizeApprovedVillage(inventory?.village,now).dailyMissions;
 return APPROVED_DAILY_MISSIONS.map(m=>({...m,completed:state.completed.includes(m.id),claimed:state.claimed.includes(m.id)}));
}
export function claimApprovedDailyMission(inventory,id,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),state=village.dailyMissions,mission=APPROVED_DAILY_MISSIONS.find(m=>m.id===id);
 if(state.day!==dailyKey(now)||!mission||!state.completed.includes(id)||state.claimed.includes(id))return {ok:false,reason:'not_claimable',inventory};
 return {ok:true,inventory:{...inventory,minerals:Math.min(1e9,(inventory.minerals||0)+mission.minerals),village:{...village,dailyMissions:{...state,claimed:[...state.claimed,id]}}}};
}

/* Arena online: deterministic rules for authoritative server integration.
 * The client must never settle a real multiplayer match or write a leaderboard.
 * The service must persist the ledger by authenticated player and week and
 * settle from a verified game outcome in one transaction. UTC Monday is a
 * provisional weekly boundary; it is not driven by the player's device clock.
 */
export const APPROVED_ELITE_MATCH_LIMIT=30;
export const APPROVED_ELITE_WIN_TROPHIES=Object.freeze([5,10,20,30]);
export const APPROVED_ARENA_MODE_RULES=Object.freeze({
 normal:Object.freeze({requiresLevel:1,matchBy:'playerLevel',repairsOnDefeat:true}),
 wagers:Object.freeze({requiresLevel:2}),
 arenas:Object.freeze({requiresLevel:3,asynchronous:true}),
 daily:Object.freeze({requiresLevel:3,preconfiguredDeck:true,competitive:true}),
 elite:Object.freeze({requiresLevel:4,weeklyMatches:APPROVED_ELITE_MATCH_LIMIT,perDayLimit:null,repairsOnDefeat:false})
});
export function approvedEliteTrophies(won,intactComponents){
 if(typeof won!=='boolean'||!Number.isInteger(intactComponents)||intactComponents<0||intactComponents>3)
  throw Error('Invalid verified Elite outcome');
 return won?APPROVED_ELITE_WIN_TROPHIES[intactComponents]:0;
}
export function approvedEliteWeekKey(serverNow){
 if(!timestamp(serverNow))throw Error('Invalid server clock');
 const date=new Date(serverNow);
 date.setUTCDate(date.getUTCDate()-((date.getUTCDay()+6)%7));
 return date.toISOString().slice(0,10);
}
export function createApprovedEliteWeek(serverNow){
 return {week:approvedEliteWeekKey(serverNow),matches:[]};
}
const validMatchId=id=>typeof id==='string'&&id.length>0&&id.length<=128;
export function reserveApprovedEliteMatch(week,matchId,serverNow){
 if(!validMatchId(matchId)||!week||week.week!==approvedEliteWeekKey(serverNow)||!Array.isArray(week.matches))return {ok:false,reason:'invalid_week_or_match',week};
 if(week.matches.some(m=>m.id===matchId))return {ok:false,reason:'duplicate',week};
 if(week.matches.length>=APPROVED_ELITE_MATCH_LIMIT)return {ok:false,reason:'weekly_limit',week};
 return {ok:true,week:{...week,matches:[...week.matches,{id:matchId,startedAt:serverNow,status:'pending'}]}};
}
export function settleApprovedEliteMatch(week,matchId,{won,intactComponents,abandoned=false}={}){
 const match=week?.matches?.find(m=>m.id===matchId);
 if(!match||match.status!=='pending')return {ok:false,reason:'not_pending',week};
 if(typeof abandoned!=='boolean')return {ok:false,reason:'invalid_outcome',week};
 if(abandoned){won=false;intactComponents=0;}
 let trophies;try{trophies=approvedEliteTrophies(won,intactComponents);}catch{return {ok:false,reason:'invalid_outcome',week};}
 return {ok:true,trophies,week:{...week,matches:week.matches.map(m=>m.id===matchId?{...m,status:'settled',won,intactComponents,trophies,abandoned}:m)}};
}
export function approvedEliteWeekSummary(week){
 const matches=week?.matches||[],settled=matches.filter(m=>m.status==='settled'),wins=settled.filter(m=>m.won).length;
 return {attacksUsed:matches.length,remaining:Math.max(0,APPROVED_ELITE_MATCH_LIMIT-matches.length),settled:settled.length,wins,
  winRate:settled.length?wins/settled.length:0,trophies:settled.reduce((sum,m)=>sum+m.trophies,0)};
}

/* PvP Arene: two independent weekly statistics; no real live duel.
 * All snapshot validation, matchmaking, settlement and prize issuance must run
 * on the authenticated game service. These are domain rules, not local rewards.
 */
export const APPROVED_ARENA_WEEKLY_THRESHOLDS=Object.freeze([25,50,75,90]);
export const APPROVED_ARENA_MIN_WEEKLY_MATCHES=10;
const arenaDirections=Object.freeze(['offense','defense']);
export function createApprovedArenaWeek(serverNow){
 return {week:approvedEliteWeekKey(serverNow),defense:null,offense:[],defenseResults:[]};
}
export function lockApprovedArenaDefense(week,formation,serverNow){
 if(!week||week.week!==approvedEliteWeekKey(serverNow))return {ok:false,reason:'wrong_week',week};
 if(week.defense)return {ok:false,reason:'already_locked',week};
 // The caller must additionally validate owned instances and legal deck on server.
 const {mother,supports,deck}=formation||{};
 const cardId=id=>typeof id==='string'&&id.length>0&&id.length<=120;
 if(!cardId(mother)||!Array.isArray(supports)||supports.length!==2||!supports.every(cardId)||new Set(supports).size!==2||!Array.isArray(deck)||deck.length!==40||!deck.every(cardId))
  return {ok:false,reason:'invalid_formation',week};
 return {ok:true,week:{...week,defense:{mother,supports:[...supports],deck:[...deck],lockedAt:serverNow}}};
}
export function selectApprovedArenaOpponent(candidates,attackerId,serverNow,serverRandom){
 const week=approvedEliteWeekKey(serverNow);
 const pool=(Array.isArray(candidates)?candidates:[]).filter(c=>validMatchId(c?.playerId)&&c.playerId!==attackerId&&c.week===week&&c.defense);
 const unique=pool.filter((c,i)=>pool.findIndex(x=>x.playerId===c.playerId)===i);
 if(!unique.length)return null;
 // Only server supplies a random draw and a pre-screened eligible pool.
 if(typeof serverRandom!=='function')throw Error('Server random required');
 const n=serverRandom();
 if(!Number.isFinite(n)||n<0||n>=1)throw Error('Invalid server random');
 return unique[Math.floor(n*unique.length)];
}
export function recordApprovedArenaResult(week,direction,{matchId,won}={}){
 if(!arenaDirections.includes(direction)||!validMatchId(matchId)||typeof won!=='boolean')return {ok:false,reason:'invalid_outcome',week};
 const key=direction==='offense'?'offense':'defenseResults',matches=week?.[key];
 if(!Array.isArray(matches)||direction==='defense'&&!week.defense)return {ok:false,reason:'invalid_week',week};
 // A single match is one result per player; no duplicate credits.
 if(matches.some(m=>m.id===matchId))return {ok:false,reason:'duplicate',week};
 return {ok:true,week:{...week,[key]:[...matches,{id:matchId,won}]}};
}
export function approvedArenaThresholds(wins,played){
 if(!Number.isInteger(played)||played<0||!Number.isInteger(wins)||wins<0||wins>played)throw Error('Invalid arena totals');
 const reached=played>0?APPROVED_ARENA_WEEKLY_THRESHOLDS.filter(p=>100*wins>=p*played):[];
 // Ten valid matches are required independently on each side. The backend
 // will award configured prizes once at week close, not on intermediate totals.
 const eligible=played>=APPROVED_ARENA_MIN_WEEKLY_MATCHES?reached:[];
 return {wins,played,winPercent:played?100*wins/played:0,reached,eligible};
}
export function approvedArenaWeekSummary(week){
 const summarize=matches=>approvedArenaThresholds(matches.filter(m=>m.won).length,matches.length);
 return {offense:summarize(week?.offense||[]),defense:summarize(week?.defenseResults||[])};
}

/* Competitive daily challenge: fixed daily preset and three attempts per player.
 * Trusted server owns the preset, match IDs, timestamps and validated outcomes.
 * This module does not award premium currency or pretend to provide live ranks.
 */
export const APPROVED_DAILY_CHALLENGE_ATTEMPTS=3;
export const APPROVED_DAILY_CHALLENGE_PRIZE_PLACES=3;
export const APPROVED_DAILY_CHALLENGE_CRITERIA=Object.freeze(['time','components','motherHp']);
export function createApprovedDailyChallenge(preset,serverNow){
 if(!timestamp(serverNow))throw Error('Invalid server clock');
 const {id,deck,opponentPresetId,criterion,seed}=preset||{};
 if(!validMatchId(id)||!validMatchId(opponentPresetId)||!Array.isArray(deck)||deck.length!==40||!deck.every(validMatchId)||!APPROVED_DAILY_CHALLENGE_CRITERIA.includes(criterion)||!Number.isSafeInteger(seed)||seed<=0)
  throw Error('Invalid daily preset');
 const day=dailyKey(serverNow);
 return Object.freeze({id,day,deck:Object.freeze([...deck]),opponentPresetId,criterion,seed});
}
export function createApprovedDailyChallengePlayer(challenge){
 return {day:challenge.day,challengeId:challenge.id,attempts:[]};
}
export function reserveApprovedDailyChallengeAttempt(player,challenge,matchId,serverNow){
 if(!validMatchId(matchId)||!timestamp(serverNow)||player?.day!==challenge?.day||player?.challengeId!==challenge?.id||challenge?.day!==dailyKey(serverNow)||!Array.isArray(player?.attempts))
  return {ok:false,reason:'invalid_day_or_challenge',player};
 if(player.attempts.some(a=>a.id===matchId))return {ok:false,reason:'duplicate',player};
 if(player.attempts.length>=APPROVED_DAILY_CHALLENGE_ATTEMPTS)return {ok:false,reason:'daily_limit',player};
 return {ok:true,player:{...player,attempts:[...player.attempts,{id:matchId,status:'pending',startedAt:serverNow}]},preset:challenge};
}
export function settleApprovedDailyChallengeAttempt(player,challenge,matchId,outcome,serverNow){
 const attempt=player?.attempts?.find(a=>a.id===matchId);
 if(!timestamp(serverNow)||player?.day!==challenge?.day||player?.challengeId!==challenge?.id||!attempt||attempt.status!=='pending')return {ok:false,reason:'not_pending',player};
 if(serverNow<attempt.startedAt)return {ok:false,reason:'invalid_time',player};
 const {won,elapsedMs,intactComponents,motherHp,motherMaxHp}=outcome||{};
 if(typeof won!=='boolean'||!Number.isSafeInteger(elapsedMs)||elapsedMs<0||!Number.isInteger(intactComponents)||intactComponents<0||intactComponents>3||!Number.isFinite(motherHp)||!Number.isFinite(motherMaxHp)||motherMaxHp<=0||motherHp<0||motherHp>motherMaxHp)
  return {ok:false,reason:'invalid_outcome',player};
 // Attempts count even on defeat, and only wins completed before the day closes
 // qualify for that day's leaderboard. A losing result never becomes best.
 const entry={...attempt,status:'settled',won:won&&dailyKey(serverNow)===challenge.day,elapsedMs,intactComponents,motherHp,motherMaxHp};
 return {ok:true,player:{...player,attempts:player.attempts.map(a=>a.id===matchId?entry:a)}};
}
export function compareApprovedDailyResults(a,b,criterion){
 const time=a.elapsedMs-b.elapsedMs,components=b.intactComponents-a.intactComponents,hp=b.motherHp/b.motherMaxHp-a.motherHp/a.motherMaxHp;
 const primary=criterion==='time'?time:criterion==='components'?components:criterion==='motherHp'?hp:null;
 if(primary===null)throw Error('Invalid criterion');
 // The day's primary criterion wins. At equal primary score the confirmed
 // tie-break order is battle time, surviving components, Mother HP fraction.
 return primary||time||components||hp;
}
export function bestApprovedDailyChallengeResult(player,challenge){
 if(player?.day!==challenge?.day||player?.challengeId!==challenge?.id)return null;
 return (player.attempts||[]).filter(a=>a.status==='settled'&&a.won).sort((a,b)=>compareApprovedDailyResults(a,b,challenge.criterion))[0]||null;
}
export function approvedDailyChallengeRanking(players,challenge){
 const entries=(players||[]).map(({playerId,player})=>({playerId,result:bestApprovedDailyChallengeResult(player,challenge)})).filter(x=>validMatchId(x.playerId)&&x.result);
 entries.sort((a,b)=>compareApprovedDailyResults(a.result,b.result,challenge.criterion));
 return entries.map((entry,i)=>({...entry,rank:i===0?1:entries.findIndex(x=>compareApprovedDailyResults(x.result,entry.result,challenge.criterion)===0)+1}));
 // Exact equality across every quality metric remains explicit; final prize
 // resolution, amounts and currency require the server and final balance.
}

/* Offline campaign repair state; online normal PvP must enforce the same rules
 * on the authoritative server. The durations below are balancing candidates
 * specific to each Mother and decrease as that Mother evolves.
 */
export const APPROVED_REPAIR_UNIT_CAP=APPROVED_MOTHER_REPAIR_POLICY.naturalUnitsCap;
export const APPROVED_REPAIR_RECHARGE_MS=APPROVED_MOTHER_REPAIR_POLICY.unitRechargeMinutes*60000;
const motherRepairRarities=['Comune','Rara','Epica','Leggendaria'];
export const APPROVED_MOTHER_REPAIR_MINUTES_CANDIDATES=Object.freeze(Object.fromEntries(Object.entries({
 trailforge:[5,4,3,2],N00:[9,7,5,3],C01:[12,9,6,4],C02:[10,8,5,3],C03:[14,11,8,5],
 R01:[18,14,10,7],E01:[22,18,13,9],E02:[20,16,12,8],L01:[28,23,18,13],
 L03:[30,25,20,15],'L-GRAVITY':[34,28,24,19],
 R02:[17,13,9,6],R04:[19,15,11,7],L04:[29,24,19,14]
}).map(([id,times])=>[id,Object.freeze(times)])));
export function approvedMotherRepairMinutes(shipId,rarity){
 const n=motherRepairRarities.indexOf(rarity),times=Object.hasOwn(APPROVED_MOTHER_REPAIR_MINUTES_CANDIDATES,shipId)?APPROVED_MOTHER_REPAIR_MINUTES_CANDIDATES[shipId]:null;
 return n>=0&&times?times[n]:null;
}
function normalizeApprovedRepairs(raw,now){
 const savedUnits=Number.isInteger(raw?.units)?clamp(raw.units,0,APPROVED_REPAIR_UNIT_CAP):APPROVED_REPAIR_UNIT_CAP;
 const bonus=Number.isSafeInteger(raw?.bonus)&&raw.bonus>=0?raw.bonus:0;
 const {naturalUnits:units,nextRechargeAt}=approvedNaturalRepairUnitRecharge(savedUnits,timestamp(raw?.nextRechargeAt)?raw.nextRechargeAt:null,now);
 const jobs=Object.fromEntries(Object.entries(raw?.jobs||{}).filter(([id,j])=>validMatchId(id)&&approvedMotherRepairMinutes(j?.shipId,j?.rarity)!==null&&timestamp(j?.readyAt)&&j.readyAt>now)
  .map(([id,j])=>[id,{shipId:j.shipId,rarity:j.rarity,readyAt:j.readyAt}]));
 // An old job already has a deadline. Never turn it back into pending damage.
 const damaged=Object.fromEntries(Object.entries(raw?.damaged||{})
  .filter(([id,d])=>validMatchId(id)&&!Object.hasOwn(raw?.jobs||{},id)&&approvedMotherRepairMinutes(d?.shipId,d?.rarity)!==null)
  .map(([id,d])=>[id,{shipId:d.shipId,rarity:d.rarity}]));
 const settled=[...new Set((Array.isArray(raw?.settled)?raw.settled:[]).filter(validMatchId))].slice(-512);
 const bonusClaims=[...new Set((Array.isArray(raw?.bonusClaims)?raw.bonusClaims:[]).filter(validMatchId))].slice(-4000);
 return {units,bonus,nextRechargeAt,jobs,damaged,settled,bonusClaims};
}
export function approvedRepairView(inventory,now=Date.now()){
 return normalizeApprovedVillage(inventory?.village,now).repairs;
}
export function approvedMotherRepairStatus(inventory,instanceId,now=Date.now()){
 const repairs=approvedRepairView(inventory,now),job=Object.hasOwn(repairs.jobs,instanceId)?repairs.jobs[instanceId]:null;
 const damaged=Object.hasOwn(repairs.damaged,instanceId);
 return {damaged,available:!job&&!damaged,remainingMs:job?Math.max(0,job.readyAt-now):0,job};
}
export function recordApprovedMotherBattle(inventory,{mode,instanceId,shipId,rarity,matchId,won}={},now=Date.now()){
 // Elite/Escalation and isolated online Arena modes do not consume ordinary repair units.
 if(!['campaign','normal'].includes(mode))return {ok:true,inventory,ignored:true};
 if(!validMatchId(instanceId)||!validMatchId(matchId)||typeof won!=='boolean')return {ok:false,reason:'invalid_outcome',inventory};
 const minutes=approvedMotherRepairMinutes(shipId,rarity);
 if(minutes===null)return {ok:false,reason:'duration_pending',inventory};
 const village=normalizeApprovedVillage(inventory?.village,now),repairs=village.repairs;
 if(repairs.settled.includes(matchId))return {ok:true,inventory,duplicate:true};
 const damaged={...repairs.damaged};
 if(!won&&!Object.hasOwn(repairs.jobs,instanceId)&&!Object.hasOwn(damaged,instanceId)){
  damaged[instanceId]={shipId,rarity};
 }
 return {ok:true,inventory:{...inventory,village:{...village,repairs:{...repairs,damaged,settled:[...repairs.settled,matchId].slice(-512)}}}};
}
export function spendApprovedRepairUnit(inventory,instanceId,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),repairs=village.repairs;
 if(!Object.hasOwn(repairs.damaged,instanceId))return {ok:false,reason:'not_damaged',inventory};
 if(!repairs.units)return {ok:false,reason:'no_repair_units',inventory};
 const damaged={...repairs.damaged},source=damaged[instanceId];
 delete damaged[instanceId];
 const readyAt=now+approvedMotherRepairMinutes(source.shipId,source.rarity)*60000;
 const jobs={...repairs.jobs,[instanceId]:{...source,readyAt}};
 const nextRechargeAt=repairs.nextRechargeAt??now+APPROVED_REPAIR_RECHARGE_MS;
 return {ok:true,inventory:{...inventory,village:{...village,repairs:{...repairs,units:repairs.units-1,nextRechargeAt,jobs,damaged}}}};
}

export function grantApprovedRepairBonus(inventory,rewardId,amount,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),repairs=village.repairs;
 if(!validMatchId(rewardId)||!Number.isSafeInteger(amount)||amount<1||repairs.bonusClaims.includes(rewardId)||!Number.isSafeInteger(repairs.bonus+amount))
  return {ok:false,reason:'invalid_or_claimed_reward',inventory};
 return {ok:true,inventory:{...inventory,village:{...village,repairs:{...repairs,bonus:repairs.bonus+amount,bonusClaims:[...repairs.bonusClaims,rewardId].slice(-4000)}}}};
}

function normalizeApprovedTreasures(raw){
 const ids=value=>[...new Set((Array.isArray(value)?value:[]).filter(id=>typeof id==='string'&&id.length>0&&id.length<=120))];
 return {discoveredChests:ids(raw?.discoveredChests),openedChests:ids(raw?.openedChests),discoveredSecrets:ids(raw?.discoveredSecrets)};
}

const validStars=stars=>Array.isArray(stars)&&stars.length===3&&stars.every(x=>typeof x==='boolean');
function normalizeApprovedPendingResults(raw){
 return [...new Map((Array.isArray(raw)?raw:[]).filter(r=>r&&validMatchId(r.matchId)&&validMatchId(r.encounterId)&&validMatchId(r.enemyMotherId)&&validMatchId(r.instanceId)&&['A','B'].includes(r.winner)&&timestamp(r.finishedAt)&&validStars(r.stars)&&validStars(r.dailyStars)&&approvedMotherRepairMinutes(r.shipId,r.rarity)!==null).map(r=>[r.matchId,{matchId:r.matchId,encounterId:r.encounterId,enemyMotherId:r.enemyMotherId,instanceId:r.instanceId,shipId:r.shipId,rarity:r.rarity,winner:r.winner,finishedAt:r.finishedAt,rounds:Number.isInteger(r.rounds)&&r.rounds>0?r.rounds:1,stars:[...r.stars],dailyStars:[...r.dailyStars]}])).values()];
}
export function queueApprovedCampaignResult(inventory,result,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),validated=normalizeApprovedPendingResults([result])[0];
 if(!validated||validated.finishedAt>now)return {ok:false,reason:'invalid_result',inventory};
 if(village.pendingCampaignResults.some(r=>r.matchId===validated.matchId))return {ok:true,inventory,alreadyQueued:true};
 return {ok:true,inventory:{...inventory,village:{...village,pendingCampaignResults:[...village.pendingCampaignResults,validated]}}};
}
export function removeApprovedCampaignResult(inventory,matchId,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now);
 return {...inventory,village:{...village,pendingCampaignResults:village.pendingCampaignResults.filter(r=>r.matchId!==matchId)}};
}
export function recordApprovedDailyMissionStars(inventory,stars,finishedAt,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),state=village.dailyMissions;
 if(!validStars(stars)||!timestamp(finishedAt))return {ok:false,reason:'invalid_stars',inventory};
 if(state.day!==dailyKey(now)||dailyKey(finishedAt)!==state.day)return {ok:true,inventory,expired:true};
 const completed=APPROVED_DAILY_MISSIONS.filter((m,i)=>state.completed.includes(m.id)||stars[i]).map(m=>m.id);
 return {ok:true,inventory:{...inventory,village:{...village,dailyMissions:{...state,completed}}}};
}

function normalizeApprovedCryptStations(raw,now){
 return Object.fromEntries(Object.entries(raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}).filter(([element])=>/^[a-z]+$/.test(element)&&element.length<=20).map(([element,state])=>{
  const job=state?.job,validJob=job&&timestamp(job.startedAt)&&timestamp(job.readyAt)&&job.readyAt>job.startedAt;
  const restored=state?.restored===true||validJob&&now>=job.readyAt;
  return [element,{restored:Boolean(restored),motherPlaced:Boolean(restored&&state?.motherPlaced===true),
   job:!restored&&validJob?{startedAt:job.startedAt,readyAt:job.readyAt}:null}];
 }));
}

function normalizeApprovedEscalations(raw){
 const result={};
 for(const series of [1,2,3]){
  const a=raw?.[series];
  if(!a||!validMatchId(a.id)||!['active','failed','completed'].includes(a.status)||!Number.isInteger(a.nextIndex)||a.nextIndex<0||a.nextIndex>7||
   !Array.isArray(a.mothers)||a.mothers.length!==3||!a.mothers.every(m=>validMatchId(m?.instanceId)&&validMatchId(m?.shipId)&&motherRepairRarities.includes(m.rarita))||
   new Set(a.mothers.map(m=>m.instanceId)).size!==3||new Set(a.mothers.map(m=>m.shipId)).size!==3||
   !Array.isArray(a.decks)||a.decks.length!==3||!a.decks.every(d=>Array.isArray(d)&&d.length===40&&d.every(validMatchId)))continue;
  const mothers=a.mothers.map(m=>({instanceId:m.instanceId,shipId:m.shipId,rarita:m.rarita}));
  const destroyed=[...new Set((Array.isArray(a.destroyed)?a.destroyed:[]).filter(id=>mothers.some(m=>m.instanceId===id)))];
  if(a.status==='completed'&&a.nextIndex!==7||a.status==='failed'&&destroyed.length!==3||a.status==='active'&&(a.nextIndex===7||destroyed.length===3))continue;
  const supports=(Array.isArray(a.supports)?a.supports:[]).filter(s=>validMatchId(s?.supportId)&&validMatchId(s?.instanceId)&&motherRepairRarities.includes(s.rarita)&&Number.isInteger(s.level)&&[0,1].includes(s.slot)).slice(0,2).map(s=>({...s}));
  const serial=Number.isInteger(a.serial)&&a.serial>=0?a.serial:0,p=a.pending;
  const pending=a.status==='active'&&p&&validMatchId(p.id)&&p.index===a.nextIndex&&mothers.some(m=>m.instanceId===p.motherId)&&!destroyed.includes(p.motherId)&&Number.isInteger(p.deckIndex)&&p.deckIndex>=0&&p.deckIndex<3&&Number.isSafeInteger(p.seed)&&p.seed>0&&timestamp(p.startedAt)?{id:p.id,index:p.index,motherId:p.motherId,deckIndex:p.deckIndex,seed:p.seed,startedAt:p.startedAt}:null;
  result[series]={id:a.id,series,status:a.status,nextIndex:a.nextIndex,mothers,decks:a.decks.map(d=>[...d]),supports,destroyed,serial,pending};
 }
 return result;
}

function normalizeApprovedPlayerProgress(raw){
 if(!raw||!Number.isInteger(raw.level)||raw.level<1||!Number.isSafeInteger(raw.xp)||raw.xp<0)return null;
 return advanceApprovedPlayerXp(raw,0);
}
function normalizeApprovedCampaignEconomy(raw){
 const ids=value=>[...new Set((Array.isArray(value)?value:[]).filter(validMatchId))];
 const firstWins=ids(raw?.firstWins).filter(id=>/^TEN-/.test(id));
 // In legacy saves first boss wins already paid the bonus. Keep those
 // balances and do not award the same boss twice after the new rule.
 const bossPerfectRewards=ids(Array.isArray(raw?.bossPerfectRewards)?raw.bossPerfectRewards:firstWins).filter(id=>/^TEN-BOSS-[A-Z]+$/.test(id));
 return {firstWins,bossPerfectRewards,settled:ids(raw?.settled).slice(-4000)};
}
export function initializeApprovedPlayerProgress(inventory,legacyLevel=1,legacyXp=0,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now);
 if(village.playerProgress)return {ok:true,inventory,alreadyInitialized:true};
 const progress=advanceApprovedPlayerXp({level:Math.max(1,Math.floor(Number(legacyLevel)||1)),xp:Math.max(0,Math.floor(Number(legacyXp)||0))},0);
 return {ok:true,inventory:{...inventory,village:{...village,playerProgress:progress}}};
}
export function approvedPlayerProgressView(inventory,fallbackLevel=1,fallbackXp=0,now=Date.now()){
 const v=normalizeApprovedVillage(inventory?.village,now),progress=v.playerProgress||advanceApprovedPlayerXp({level:fallbackLevel,xp:fallbackXp},0);
 return {...progress,nextXp:playerXpThresholdForLevel(progress.level),specialCurrency:v.specialCurrency};
}
export function settleApprovedCampaignEconomy(inventory,entry,encounter,now=Date.now()){
 if(!validMatchId(entry?.matchId)||entry.encounterId!==encounter?.id||entry.enemyMotherId!==encounter?.motherId||!['A','B'].includes(entry.winner))return {ok:false,reason:'invalid_outcome',inventory};
 const village=normalizeApprovedVillage(inventory?.village,now),ledger=village.campaignEconomy;
 if(ledger.settled.includes(entry.matchId))return {ok:true,inventory,duplicate:true};
 const firstVictory=entry.winner==='A'&&!ledger.firstWins.includes(encounter.id);
 const boss=encounter.kind==='boss';
 const firstPerfectBossVictory=boss&&entry.winner==='A'&&validStars(entry.stars)&&entry.stars.every(star=>star===true)&&!ledger.bossPerfectRewards.includes(encounter.id);
 const reward=approvedCampaignBattleReward({order:encounter.order,sectorLevel:encounter.sectorLevel,boss,winner:entry.winner,firstVictory,firstPerfectBossVictory,rounds:entry.rounds});
 if(!reward)return {ok:false,reason:'invalid_reward',inventory};
 const playerProgress=advanceApprovedPlayerXp(village.playerProgress||{level:1,xp:0},reward.xp);
 const next={...inventory,credits:Math.min(1e9,(inventory.credits||0)+reward.credits),minerals:Math.min(1e9,(inventory.minerals||0)+reward.minerals),
  village:{...village,playerProgress,specialCurrency:Math.min(1e9,village.specialCurrency+reward.specialCurrency),
   campaignEconomy:{firstWins:firstVictory?[...ledger.firstWins,encounter.id]:ledger.firstWins,bossPerfectRewards:firstPerfectBossVictory?[...ledger.bossPerfectRewards,encounter.id]:ledger.bossPerfectRewards,settled:[...ledger.settled,entry.matchId].slice(-4000)}}};
 if(reward.bonusRepairs){const bonus=grantApprovedRepairBonus(next,'campaign-bonus:'+encounter.id,reward.bonusRepairs,now);return {ok:true,inventory:bonus.ok?bonus.inventory:next,reward,firstVictory};}
 return {ok:true,inventory:next,reward,firstVictory};
}

/* Ordinary upgrades and recoveries stay at one unit per 15 minutes.
 * Crypt restoration is priced separately on its much longer timescale.
 * The quoted price falls with remaining work; never accelerates Escalation.
 */
export const APPROVED_ACCELERATION_MINUTES_PER_UNIT=15;
export const APPROVED_CRYPT_ACCELERATION_HOURS_PER_UNIT=6;
export const APPROVED_CRYPT_ACCELERATION_MIN_FULL_COST=4;
export function quoteApprovedAcceleration(inventory,kind,id,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now);
 let job;
 if(kind==='upgrade')job=village.tracks[id]?.job;
 else if(kind==='crypt')job=village.cryptStations[id]?.job;
 else if(kind==='motherRepair')return {ok:false,reason:'balance_pending',inventory};
 else return {ok:false,reason:'invalid_acceleration',inventory};
 if(!job||job.readyAt<=now)return {ok:false,reason:'no_active_job',inventory};
 const remainingMs=job.readyAt-now;
 const fullMs=job.readyAt-job.startedAt;
 const rate=kind==='crypt'?Math.min(APPROVED_CRYPT_ACCELERATION_HOURS_PER_UNIT*3600000,fullMs/APPROVED_CRYPT_ACCELERATION_MIN_FULL_COST)
  :APPROVED_ACCELERATION_MINUTES_PER_UNIT*60000;
 const cost=Math.max(1,Math.ceil(remainingMs/rate));
 return {ok:village.specialCurrency>=cost,reason:village.specialCurrency>=cost?'':'special_currency',village,cost,remainingMs,job};
}
export function spendApprovedAcceleration(inventory,kind,id,now=Date.now()){
 const quote=quoteApprovedAcceleration(inventory,kind,id,now);
 if(!quote.ok)return {...quote,inventory};
 const {village,job,cost}=quote;let next={...village,specialCurrency:village.specialCurrency-cost};
 if(kind==='upgrade')next.tracks={...village.tracks,[id]:{level:job.target,job:null}};
 else if(kind==='crypt')next.cryptStations={...village.cryptStations,[id]:{restored:true,motherPlaced:false,job:null}};
 return {ok:true,cost,inventory:{...inventory,village:next}};
}
