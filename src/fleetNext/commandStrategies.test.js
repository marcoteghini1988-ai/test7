import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {card,cardFacePath} from './rules.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './combat.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';
import {applySystemCard,expireSystemCards,consumeCommandGuard} from './newCardEffects.js';
import {livingSkillSupports} from './supportAbilities.js';
import {localizedCardText} from '../cardTextPresentation.js';
import {strategyCardTextPath,cardTextBasePath} from '../cardTextAssets.js';
import {COMMAND_STRATEGY_IDS,isAnimatedStrategyCard} from '../strategyBattleTiming.js';
const roster=['r01','c04'].map(id=>({supportId:'support-model-'+id,instanceId:id,rarity:'Leggendaria'}));
const battle=()=>createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:HP_SYNC_RULESET,
 mode:'pvp',raritaA:'Leggendaria',raritaB:'Leggendaria',deckA:[],deckB:[],
 supportRosterA:roster,supportRosterB:roster,seed:920});
function play(b,id){
 b.sides[b.turn].hand=[id];
 return resolveFleetNextTurn(b,b.turn,{cards:[0],pass:true},1000+b.ply*1000);
}
for(const id of COMMAND_STRATEGY_IDS)test(id+' uses the real fronts and battle event',()=>{
 for(const path of [cardFacePath(id),cardTextBasePath(id)])
  assert.equal(readFileSync('public'+path).readUInt16BE(0),0xffd8);
 for(const lang of ['en','it']){
  assert.ok(localizedCardText(card(id),lang).description.length>40);
  assert.match(readFileSync('public'+strategyCardTextPath(id,lang),'utf8'),/<svg /);
 }
 const b=battle(),down=id.includes('minus');
 if(!down)applySystemCard(b.sides.A,card('sys-command-minus-l'),0,'B');
 const result=play(b,id),e=result.events.find(x=>x.kind==='strategy'&&x.cardId===id);
 assert.ok(isAnimatedStrategyCard(id));
 assert.equal(e.targetSide,down?'B':'A');
 assert.equal(e.after-e.before,(down?-1:1)*[15,20,30,40][e.tier-1]);
 if(down){
  const side=result.battle.sides.B;
  assert.equal(livingSkillSupports(side,'weapon-double',1).length,e.tier>=3?0:1);
  assert.equal(livingSkillSupports(side,'terrain-half',1).length,e.tier===4?0:1);
  assert.equal(livingSkillSupports(side,'weapon-double',2).length,1);
 }
});
test('Legendary prevents one suspension when the opponent plays Sabotage',()=>{
 const r=play(play(battle(),'sys-command-plus-l').battle,'sys-command-minus-l');
 assert.deepEqual(r.battle.sides.A.commandSuspended.slots,[0]);
 assert.equal(livingSkillSupports(r.battle.sides.A,'terrain-half',2).length,1);
});
for(const start of [0,1])test('one guard per owner cycle, starting on ply '+start,()=>{
 const side=battle().sides[start?'B':'A'];
 applySystemCard(side,card('sys-command-plus-e'),start);
 assert.equal(consumeCommandGuard(side,start),2);
 expireSystemCards(side,start+1);
 assert.equal(consumeCommandGuard(side,start+1),0);
 assert.equal(consumeCommandGuard(side,start+2),2);
 assert.equal(consumeCommandGuard(side,start+3),0);
 assert.equal(consumeCommandGuard(side,start+4),0);
});
