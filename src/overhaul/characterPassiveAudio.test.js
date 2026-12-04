import {test} from 'node:test';import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn,playFleetCharacter} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {SUPPORT_CATALOG} from '../fleetNext/supportCatalog.js';
import {characterByNumber as by} from '../fleetNext/launchCharacters.js';
import {characterEffectEvent,installCharacter,beforeAttacks,endCharacterTurn,beginCharacterTurn,characterDamage,extendDefense,recover} from '../fleetNext/characterEffects.js';
import {utilityCuesForEvents} from './cardUtilityAudio.js';
const effect=(events,action)=>events.find(e=>e.kind==='character-effect'&&e.action===action);
function game({supports=false}={}){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,supportRosterA:supports?[{supportId:SUPPORT_CATALOG[0].id,instanceId:'char-passive-a',slot:0,rarita:'Leggendaria'}]:[],supportRosterB:[],deckA:[],deckB:[],mode:'pvp',seed:12,nowMs:0});
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(25).fill('gen-216');s.discard=[];}
 return b;
}
function play(b,n,choice={}){
 b.sides.A.hand=[by[n].id];const r=playFleetCharacter(b,'A',0,choice,b.turnStartedAtMs+100);assert.ok(r.ok,n);return r;
}
function turn(b,order={}){
 const r=resolveFleetNextTurn(b,b.turn,{cards:[],pass:true,...order},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);return r;
}
test('real healing event only when actual HP gained; capped no-op silent',()=>{
 let b=game();const m=b.sides.A.ships[0];m.hp-=100;
 let r=play(b,1);const before=r.battle.sides.A.ships[0].hp,max=r.battle.sides.A.ships[0].maxHp;
 r=turn(r.battle);const e=effect(r.events,'fleet-healed');assert.ok(e);assert.equal(e.amount,Math.round(max*.03));assert.equal(r.battle.sides.A.ships[0].hp-before,e.amount);
 assert.deepEqual(utilityCuesForEvents(r.events).filter(j=>j.id===by[1].id).map(j=>j.phase),['effect']);
 b=play(game(),1).battle;r=turn(b);assert.equal(effect(r.events,'fleet-healed'),undefined);
});
test('immediate repair metadata and untriggered installation are truthful',()=>{
 const b=game(),s=b.sides.A;s.componentTimers.weapons.remainingSeconds=60;
 const r=play(b,2,{part:'weapons'}),e=r.events.find(x=>x.kind==='card'&&x.cardId===by[2].id);
 assert.equal(e.phase,'activate');assert.deepEqual(e.effects,[{action:'component-repaired',component:'weapons',secondsRestored:15}]);
 const full=play(game(),2,{part:'weapons'}),f=full.events.find(x=>x.cardId===by[2].id);
 assert.deepEqual(f.effects,[]);
 assert.deepEqual(utilityCuesForEvents(full.events,{directCharacter:true}).map(j=>j.phase),['activate']);
});
test('actual reconstruction includes committed count and timer, not hidden discarded card identity',()=>{
 const b=game(),s=b.sides.A;s.componentTimers.weapons.remainingSeconds=2;
 const r=play(b,13,{part:'weapons'}),result=turn(r.battle),event=effect(result.events,'component-reconstructed');
 assert.ok(event);assert.equal(event.discardedCount,1);assert.equal(event.step,1);assert.ok(event.secondsRestored>0);
 assert.equal(Object.hasOwn(event,'discardedId'),false);assert.equal(Object.hasOwn(event,'deck'),false);
});
test('energy conversion only cues valid committed conversion and never discloses hidden IDs',()=>{
 const b=game(),s=b.sides.A;s.energyPile=['energy-ionic','energy-ionic'];s.elementalCharges={ionic:2};
 const r=play(b,12),result=turn(r.battle,{character:{pay:0,convert:1,element:'plasma'}}),event=effect(result.events,'energy-converted');
 assert.ok(event);assert.equal(event.fromElement,'ionic');assert.equal(event.toElement,'plasma');assert.equal(event.convertedCharges,1);
 assert.equal(result.battle.sides.A.elementalCharges.plasma,1);assert.equal(result.battle.sides.A.energyPile.length,1);
 const no=play(game(),12);assert.equal(effect(turn(no.battle,{character:{pay:0,convert:1,element:'plasma'}}).events,'energy-converted'),undefined);
});
test('support sacrifice, discard recycle and private recovery use actual amounts',()=>{
 let b=game({supports:true}),r=play(b,32),support=r.battle.sides.A.escorts[0],before=support.hp;
 let result=turn(r.battle,{pass:false,targetKind:'part',targetId:'weapons',character:{support:support.id}});
 let e=effect(result.events,'support-sacrifice');assert.ok(e);assert.equal(e.targetId,support.id);assert.equal(e.amount,before-result.battle.sides.A.escorts[0].hp);
 b=game();b.sides.A.discard=['energy-ionic','strategy-01','gen-216'];r=play(b,40);result=turn(r.battle,{character:{recycle:true}});
 e=effect(result.events,'discard-recycled');assert.ok(e);assert.equal(e.count,3);assert.equal(e.ids,undefined);
 b=game();b.sides.A.escorts=[{id:'wreck0',slot:0,hp:0,maxHp:100,destroyed:true}];b.sides.A.discard=['energy-ionic','strategy-01'];
 r=play(b,38);e=effect(r.events,'discard-recovered');assert.ok(e);assert.equal(e.count,2);assert.equal(e.recoveredIds,undefined);
 assert.ok(utilityCuesForEvents(r.events,{directCharacter:true}).some(j=>j.phase==='effect'));
});
test('progression and Chaos have real commit events, no capped boost or leaked choices',()=>{
 let b=game(),r=play(b,37);let a=turn(r.battle),opp=turn(a.battle);
 let e=effect(opp.events,'progression-boost');assert.ok(e);assert.equal(e.attackPercent,10);assert.equal(e.defensePercent,4);
 const capped=game();installCharacter(capped,'A',by[37].id);capped.sides.A.commander.step=20;const events=[];beginCharacterTurn(capped,events);assert.equal(effect(events,'progression-boost'),undefined);
 b=game();r=play(b,39);a=turn(r.battle);e=effect(a.events,'chaos-applied');assert.ok(e);assert.equal(e.targetWho,'B');assert.equal(e.choice,undefined);assert.equal(e.index,undefined);assert.equal(e.knownCards,undefined);
});
test('optional exact combat hooks emit only when a modifier or opened defense actually triggers',()=>{
 const b=game(),s=b.sides.A;installCharacter(b,'A',by[40].id);s.commander.boost=true;
 const events=[];assert.equal(characterDamage(b,{who:'A',counterMotherShot:false},b.sides.B,100,events),100);assert.equal(events.length,0);
 assert.equal(characterDamage(b,{who:'A',counterMotherShot:true},b.sides.B,100,events),120);
 assert.equal(effect(events,'attack-modifier').nominalBonus,20);assert.equal(characterDamage(b,{who:'A',counterMotherShot:true},b.sides.B,100,events),100);assert.equal(events.length,1);
 const d=game();installCharacter(d,'A',by[4].id);const side=d.sides.A;side.defenses=[{id:'counter-d06-c',source:'d',hidden:false,untilPly:4}];
 assert.deepEqual(extendDefense(side,'d'),{cardId:by[4].id,defenseCardId:'counter-d06-c',extraPlies:2,untilPly:6});assert.equal(extendDefense(side,'d'),undefined);
});
test('event metadata strips hidden cards; privately committed effects are silent to opponent',()=>{
 const b=game(),events=[];
 const e=characterEffectEvent(b,'B',events,by[35].id,'private-scout',{count:3,hiddenCardId:'secret',deck:['secret'],hand:['hidden'],kind:'wrong',cardId:'wrong'},{privateTo:'B'});
 assert.equal(e.cardId,by[35].id);assert.equal(e.kind,'character-effect');assert.equal(e.privateTo,'B');assert.equal(e.hiddenCardId,undefined);assert.equal(e.deck,undefined);assert.equal(e.hand,undefined);
 assert.equal(utilityCuesForEvents(events,{viewer:'A'}).length,0);assert.equal(utilityCuesForEvents(events,{viewer:'B'})[0].phase,'effect');
});
test('real Generator modifier metadata covers cost, recharge, cooldown and actual attack boost',()=>{
 const run=n=>{const b=game(),s=b.sides.A;s.hand=[by[n].id];s.discard=Array(3).fill('energy-ionic');
  const count=n===8?1:2;s.energyPile=Array(count).fill('energy-ionic');s.elementalCharges={ionic:count};
  return turn(b,{cards:[0],pass:false,activateElemental:true,targetKind:'part',targetId:'weapons',character:{recycle:true}});
 };
 let r=run(8),e=effect(r.events,'generator-discount');assert.equal(e.originalCost,2);assert.equal(e.actualCost,1);
 r=run(9);e=effect(r.events,'generator-recharge');assert.equal(e.recoverCount,1);assert.equal(r.events.filter(x=>x.action==='generator-recharge').length,1);
 r=run(14);assert.equal(effect(r.events,'generator-discount').actualCost,2);assert.ok(effect(r.events,'generator-recharge'));
 r=run(36);e=effect(r.events,'generator-cooldown');assert.equal(e.originalCooldown,1);assert.equal(e.actualCooldown,0);
 r=run(37);assert.ok(effect(r.events,'attack-modifier').nominalBonus>0);
 r=run(40);assert.ok(effect(r.events,'discard-recycled'));assert.ok(effect(r.events,'attack-modifier').nominalBonus>0);
 const no=play(game(),9);assert.equal(effect(turn(no.battle).events,'generator-recharge'),undefined);
});
test('actual open Defense extension and fourth play are emitted once, no hidden sacrifice ID',()=>{
 let b=play(game(),4).battle;b.sides.A.hand=['counter-d06-c'];let r=turn(b,{cards:[0]}),e=effect(r.events,'defense-extended');
 assert.ok(e);assert.equal(e.extraPlies,2);assert.equal(e.defenseCardId,'counter-d06-c');
 for(const n of [34,42]){
  b=play(game(),n).battle;b.sides.A.hand=['energy-ionic','energy-ionic','energy-ionic','strategy-01'];
  r=turn(b,{cards:[0,1,2],character:{sacrifice:'strategy-01'}});e=effect(r.events,'fourth-play');
  assert.ok(e,n);assert.equal(e.count,4);assert.equal(e.discardedCount,n===34?1:0);assert.equal(e.sacrificedId,undefined);
 }
});
test('actual vulnerable elemental contact resolved by Toxic Matriarch',()=>{
 const b=createFleetNextBattle({shipA:'C01',shipB:'E01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],mode:'pvp',seed:2});
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');}
 installCharacter(b,'B',by[33].id);
 b.sides.A.energyPile=['energy-plasma','energy-plasma'];b.sides.A.elementalCharges={plasma:2};
 const r=turn(b,{pass:false,activateElemental:true,targetKind:'part',targetId:'weapons'}),e=effect(r.events,'elemental-vulnerability-prevented');
 assert.ok(e);assert.equal(e.who,'B');assert.equal(e.fromElement,'plasma');assert.equal(e.toElement,'cryogenic');
});
import {advanceIndependentSupportTime} from '../fleetNext/supportAbilities.js';
function coordinated(side='A',first='support-model-r01'){
 const roster=[first,'support-model-c01'].map((supportId,slot)=>({supportId,instanceId:'coord-'+side+'-'+slot,slot,rarita:'Leggendaria'}));
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,supportRosterA:side==='A'?roster:[],supportRosterB:side==='B'?roster:[],deckA:[],deckB:[],mode:'pvp',seed:32,nowMs:0});
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(25).fill('gen-216');}
 installCharacter(b,side,by[10].id);return b;
}
test('Coordinator cue requires actual boosted Robot Attack or passive HP increment; repeat timed pulses coalesce',()=>{
 let b=coordinated();b.sides.A.hand=['weapon-base-ionic-01-rarity-l'];
 let r=turn(b,{cards:[0]}),e=effect(r.events,'support-coordination');assert.ok(e);assert.ok(e.amount>0);assert.ok(e.nominalBonus>0);
 b=coordinated('A');b.sides.A.escorts[1].hp=0;b.sides.A.escorts[1].destroyed=true;b.sides.A.hand=['weapon-base-ionic-01-rarity-l'];
 r=turn(b,{cards:[0]});assert.equal(effect(r.events,'support-coordination'),undefined);
 b=coordinated('B','support-model-n00');b.sides.B.ships[0].hp-=200;
 const first=advanceIndependentSupportTime(b,1000),boost=effect(first.events,'support-coordination');
 assert.ok(boost);assert.ok(boost.amount>0);assert.equal(boost.who,'B');
 const second=advanceIndependentSupportTime(first.battle,2000);assert.equal(effect(second.events,'support-coordination'),undefined,'one cue per active continuous effect');
 const capped=coordinated('B','support-model-n00');assert.equal(effect(advanceIndependentSupportTime(capped,1000).events,'support-coordination'),undefined);
});
