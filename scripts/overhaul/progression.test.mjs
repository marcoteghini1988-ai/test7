import assert from 'node:assert/strict';
import {STARTER_DECKS,validateOfficialDeck} from '../../src/overhaul/starterDecks.js';
import {OFFICIAL_CARD_CATALOG,OFFICIAL_CARD_BY_ID,PACK_POOL_BY_RARITY,PREBUILT_DECKS,acquisitionFor,collectionSummary,LEVEL_CARD_REWARDS,SECRET_REGION_CARD_REWARDS} from '../../src/overhaul/progressionCatalog.js';
import {VIRTUAL_PACKS,buyVirtualPack,buyVirtualPrebuilt,RARITY_PLAYER_LEVELS} from '../../src/overhaul/progressionEconomy.js';
import * as P from '../../src/overhaul/progressionState.js';
import {BOSS_DECKS,buildBossDeck} from '../../src/overhaul/bossDecks.js';
let inventory={owned:{legacy:7},credits:100000,ships:[{instanceId:'old'}]};
const now=Date.parse('2026-12-04T09:00:00Z');
let s=P.createProgression({now});
assert.equal(s.integrity,4);
assert.equal(s.daily.objectives.length,3);
for(const d of Object.values(STARTER_DECKS)){assert.equal(validateOfficialDeck(d.cards,{rarity:'Comune'}),'');assert.equal(d.cards.length,40);}
let chosen=P.chooseStarterDeck(s,inventory,'balanced');assert(chosen.ok);s=chosen.state;inventory=chosen.inventory;assert.equal(inventory.owned.legacy,7);assert.equal(inventory.ships[0].instanceId,'old');assert.equal(P.chooseStarterDeck(s,inventory,'offensive').ok,false);
const pools=new Set(Object.values(PACK_POOL_BY_RARITY).flat());
assert.equal(pools.size,Object.values(PACK_POOL_BY_RARITY).flat().length);
for(const c of OFFICIAL_CARD_CATALOG)assert.equal(pools.has(c.id),acquisitionFor(c.id).kind==='pack');
for(const p of VIRTUAL_PACKS){const good=buyVirtualPack(inventory,p.id,RARITY_PLAYER_LEVELS[p.rarity],{random:()=>0});assert(good.ok);assert.equal(good.cards.length,p.size);assert.deepEqual(good.cards.map(id=>OFFICIAL_CARD_BY_ID[id].rarita),p.slots);assert.equal(good.inventory.credits,inventory.credits-p.price);assert(good.cards.every(id=>pools.has(id)));assert(!buyVirtualPack(inventory,p.id,RARITY_PLAYER_LEVELS[p.rarity]-1).ok);assert(!buyVirtualPack(inventory,p.id,NaN).ok);assert(!buyVirtualPack(inventory,p.id,100,{random:()=>1}).ok);}
const repeat=buyVirtualPack(inventory,'common-5',1,{random:()=>0});assert.equal(new Set(repeat.cards).size,1);assert.equal(repeat.inventory.owned[repeat.cards[0]],(inventory.owned[repeat.cards[0]]||0)+5);
for(const [r,d] of Object.entries(PREBUILT_DECKS)){assert.equal(validateOfficialDeck(d.cards,{rarity:r}),'');assert(d.exclusiveIds.every(id=>!pools.has(id)&&d.cards.includes(id)));assert(buyVirtualPrebuilt(inventory,r,100).ok);}
const bossDecks=Object.values(BOSS_DECKS);assert.equal(bossDecks.length,12);assert.equal(new Set(bossDecks.map(d=>JSON.stringify(d.cards||d))).size,12);
assert.equal(new Set(Object.values(P.MOTHER_REPAIR_MINUTES)).size,12);
assert.equal(P.canBeginBattle(s,{mode:'campaign',motherId:'N00',planetId:20,sectorLevel:1,now}).ok,false);
const f=P.beginProgressionBattle(s,{mode:'pvp',motherId:'N00',now});assert(f.ok);const back=P.refundUnstartedBattle(f.state,f.token,now);assert.equal(back.state.integrity,4);
const fight=(state,motherId,extra={})=>{const start=P.beginProgressionBattle(state,{motherId,now,mode:'pvp',...extra});assert(start.ok,start.reason);const confirmed=P.confirmProgressionBattle(start.state,start.token);assert(!P.refundUnstartedBattle(confirmed.state,start.token,now).ok);const result=P.completeProgressionBattle(confirmed.state,start.token,{winner:'player',telemetry:{rounds:8,remainingHpPct:.8,damageDealt:400},now});assert(result.ok);assert(!P.completeProgressionBattle(result.state,start.token,{winner:'player',now}).ok);return result.state;};
s=back.state;for(const m of ['N00','C01','R01','L04'])s=fight(s,m);
assert.equal(s.integrity,0);assert.equal(s.repair.motherId,'L04');assert.equal(s.repair.readyAt-now,17*60000);assert(!P.canBeginBattle(s,{motherId:'N00',mode:'pvp',now:now+16*60000}).ok);assert.equal(P.progressView(s,now+17*60000).integrity,4);
assert(s.xp>0);assert.equal(P.dayKeyRome(new Date('2026-12-03T23:30Z')),'2026-12-04');
const storage=new Map();const kv={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};assert.equal(P.readProgression(kv,{now}).integrity,4);assert.equal(storage.size,0);P.writeProgression(s,kv,now);assert.equal(P.readProgression(kv,{now}).xp,s.xp);storage.set(P.OVERHAUL_PROGRESSION_KEY,'bad');assert.throws(()=>P.readProgression(kv,{now}));assert.equal(storage.get(P.OVERHAUL_PROGRESSION_KEY),'bad');
const complete={...P.createProgression({now,legacyLevel:50,starterChosen:true}),campaignWins:{'1:3':true,'1:6':true,'1:9':true,'1:10':true}};
assert(!P.claimRegionChest(complete,inventory,{planetId:2,sectorLevel:3,now}).ok);
const chest=P.claimRegionChest(complete,inventory,{planetId:1,sectorLevel:3,now});assert(chest.ok);assert.equal(chest.inventory.owned[SECRET_REGION_CARD_REWARDS[1].cardId],1);assert(!P.claimRegionChest(chest.state,chest.inventory,{planetId:1,sectorLevel:3,now}).ok);
const boss=P.claimBossCard(complete,inventory,1,now);assert(boss.ok);assert(!P.claimBossCard(boss.state,boss.inventory,1,now).ok);
const level=P.claimLevelReward(complete,inventory,LEVEL_CARD_REWARDS[0].level,now);assert(level.ok);
for(const o of s.daily.objectives){const ready={...s,daily:{...s.daily,objectives:s.daily.objectives.map(q=>({...q,progress:q.target}))}};const claim=P.claimDailyReward(ready,inventory,o.id,now);assert(claim.ok);assert(!P.claimDailyReward(claim.state,claim.inventory,o.id,now).ok);}
assert.equal(collectionSummary(inventory.owned).total,OFFICIAL_CARD_CATALOG.length);
console.log('PASS progression: 3 starters, 12 boss decks, acquisition partition '+OFFICIAL_CARD_CATALOG.length+', 5 packs, 4 prebuilt, XP, integrity, 12 repair durations, daily, persistence, chests, boss and level prizes.');
import {createFleetNextBattle,autoFleetTurn} from '../../src/fleetNext/combat.js';
import {combatLevelForRarity} from '../../src/fleetNext/shipRarity.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {npcSupportRoster} from '../../src/fleetNext/supportCampaign.js';
for(const boss of Object.values(BOSS_DECKS)){
 const level=combatLevelForRarity(boss.shipId,boss.rarity);
 const b=createFleetNextBattle({shipA:'N00',shipB:boss.shipId,raritaA:'Comune',raritaB:boss.rarity,levelB:level,bossId:boss.planetId,deckA:STARTER_DECKS.balanced.cards,deckB:boss.cards,supportRosterA:[],supportRosterB:npcSupportRoster(boss.shipId,'campaign',10),newGeneratorCombat:true,ruleset:HP_SYNC_RULESET,seed:999});
 assert.equal(b.sides.A.hand.length+b.sides.A.deck.length,40);
 assert.equal(b.sides.B.hand.length+b.sides.B.deck.length,40);
 assert.doesNotThrow(()=>autoFleetTurn(b,'B'));
}
console.log('PASS real current combat engine: all 12 boss decks loaded, actual player and CPU 40 cards; CPU turn generation succeeds.');
