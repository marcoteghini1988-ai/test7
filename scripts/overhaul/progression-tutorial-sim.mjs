// Repeatable, real engine calibration, no battle mutations or synthetic wins.
// Nine Mother/style combinations × nine seeds × four early difficulty stages.
import assert from 'node:assert/strict';
import {starterTutorialOpponent} from '../../src/overhaul/starterTutorialCpu.js';
import {STARTER_DECKS,starterDeckForMother,validateOfficialDeck} from '../../src/overhaul/starterDecks.js';
import {STARTER_MOTHERS} from '../../src/overhaul/starterMotherData.js';
import {createFleetNextBattle,autoFleetTurn,resolvePreparedFleetTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
const seeds=[7,99,333,587,1234,8787,1821,2047,4444],results=[];
for(const sectorNumber of [1,2,4,7]){
 const stage={sectorNumber,win:0,loss:0,draw:0,roundSum:0,combos:[]};
 for(const model of STARTER_MOTHERS)for(const style of Object.keys(STARTER_DECKS)){
  const row={mother:model.id,style,win:0,loss:0,draw:0,roundSum:0};
  for(const seed of seeds){
   const op=starterTutorialOpponent({mode:'adventure',sectorNumber,playerMotherId:model.id,seed});
   assert(op);assert.equal(validateOfficialDeck(op.deck,{rarity:'Comune'}),'');
   assert.equal(starterTutorialOpponent({mode:'adventure',sectorNumber:10,playerMotherId:model.id,seed,boss:true}),null);
   assert.equal(starterTutorialOpponent({mode:'adventure',sectorNumber:11,playerMotherId:model.id,seed}),null);
   const deckA=starterDeckForMother(style,model.id).cards;
   let b=createFleetNextBattle({shipA:model.id,shipB:op.shipId,raritaA:'Comune',raritaB:'Comune',supportRosterA:[],supportRosterB:[],deckA,deckB:op.deck,mode:'adventure',planetId:1,sectorNumber,newGeneratorCombat:true,strategicNoDeterioration:true,robotAttackOverhaul:true,ruleset:HP_SYNC_RULESET,seed,nowMs:0});
   assert.equal(b.sides.A.ships[0].maxHp,model.maxHp);
   for(let n=0;n<102&&b.phase!=='finished';n++){
    const r=resolvePreparedFleetTurn(b,b.turn,autoFleetTurn(b,b.turn),b.turnStartedAtMs+500);
    assert(r.ok,r.reason);b=r.battle;
   }
   assert.equal(b.phase,'finished');
   const kind=b.winner==='A'?'win':b.winner==='B'?'loss':'draw';row[kind]++;stage[kind]++;
   row.roundSum+=b.round;stage.roundSum+=b.round;
  }
  row.avgRounds=row.roundSum/seeds.length;stage.combos.push(row);
 }
 stage.avgRounds=stage.roundSum/(stage.win+stage.loss+stage.draw);results.push(stage);
}
console.log(JSON.stringify({test:'actual auto-v-auto beginning-stage calibration',seeds,results},null,2));
