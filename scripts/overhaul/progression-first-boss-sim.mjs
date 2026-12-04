// Actual first boss only, printed Soreno duration and real calibrated deck.
// No runtime mutation or forced outcomes. Keep separate from 324 tutorial runs.
import assert from 'node:assert/strict';
import {STARTER_MOTHERS} from '../../src/overhaul/starterMotherData.js';
import {STARTER_DECKS,starterDeckForMother,validateOfficialDeck} from '../../src/overhaul/starterDecks.js';
import {buildBossDeck} from '../../src/overhaul/bossDecks.js';
import {createFleetNextBattle,autoFleetTurn,resolvePreparedFleetTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
const seeds=[7,99,333,587,1234,8787],result={win:0,loss:0,draw:0,roundSum:0,combos:[]};
for(const m of STARTER_MOTHERS)for(const style of Object.keys(STARTER_DECKS)){
 const row={mother:m.id,style,win:0,loss:0,draw:0,roundSum:0};
 for(const seed of seeds){
  const deckB=buildBossDeck(1,{shipId:'N00',rarity:'Comune',level:1,supportRoster:[],seed});
  assert.equal(validateOfficialDeck(deckB,{rarity:'Comune'}),'');
  let b=createFleetNextBattle({shipA:m.id,shipB:'N00',raritaA:'Comune',raritaB:'Comune',supportRosterA:[],supportRosterB:[],deckA:starterDeckForMother(style,m.id).cards,deckB,mode:'adventure',planetId:1,bossId:1,sectorNumber:10,newGeneratorCombat:true,strategicNoDeterioration:true,robotAttackOverhaul:true,ruleset:HP_SYNC_RULESET,seed,nowMs:0});
  assert.equal(b.sides.B.commander.id,'boss-character-1');
  assert.equal(b.sides.B.commander.untilPly,6,'Soreno must follow the printed 3 own turns');
  for(let n=0;n<102&&b.phase!=='finished';n++){const r=resolvePreparedFleetTurn(b,b.turn,autoFleetTurn(b,b.turn),b.turnStartedAtMs+500);assert(r.ok,r.reason);b=r.battle;}
  assert.equal(b.phase,'finished');const kind=b.winner==='A'?'win':b.winner==='B'?'loss':'draw';result[kind]++;row[kind]++;result.roundSum+=b.round;row.roundSum+=b.round;
 }
 row.avgRounds=row.roundSum/seeds.length;result.combos.push(row);
}
result.avgRounds=result.roundSum/(result.win+result.loss+result.draw);
console.log(JSON.stringify({test:'actual first boss Soreno, printed duration and calibrated canonical deck',seeds,result},null,2));
