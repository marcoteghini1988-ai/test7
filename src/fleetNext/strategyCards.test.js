import test from 'node:test';
import assert from 'node:assert/strict';
import {APPROVED_STRATEGY_CARDS,APPROVED_STRATEGY_FAMILIES} from './strategyCards.js';
import {card,cardRole} from './rules.js';
import {canSelectNewGeneric,buildNextBaseDeck,buyNextCommonCard} from './nextDeckLoadout.js';
import {createFleetNextBattle,resolveFleetNextTurn,validateFleetTurn,playImmediateFleetCard} from './combat.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';
import {fleetWeaponProjectiles} from '../maglioBattleVisuals.js';
import {CURRENT_WEAPON_CARDS} from './weaponRarityEvolutions.js';
import {localizedCardText} from '../cardTextPresentation.js';
import strategyEn from './strategyTexts.en.json' with {type:'json'};
import strategyIt from './strategyTexts.it.json' with {type:'json'};

const weapon='weapon-base-ionic-01';
const otherWeapon='weapon-base-ionic-02';
const plasmaWeapon='weapon-confirmed-plasma-nucleo';
const energy='energy-plasma';
const terrain='ET-PLASMA-ATT-C';
const character='ex-c01-01';
const fusion='fusion-ship-n00';

function slotted(id,slot,label){
 return {id:label,sourceCardId:id,source:label,slot,name:card(id).name,
  hp:80,maxHp:80,damageMode:card(id).effectSpec.damageMode,
  baseDamage:card(id).effectSpec.baseDamage,weaponElementId:card(id).effectSpec.elementId,
  deployedPly:0,untilPly:99,destroyed:false};
}
function battleWith(id){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:HP_SYNC_RULESET,
  raritaA:'Leggendaria',raritaB:'Leggendaria',mode:'pvp',deckA:[],deckB:[],
  supportRosterA:[],supportRosterB:[],seed:4032});
 const a=b.sides.A,z=b.sides.B;
 a.hand=[id,weapon,weapon,otherWeapon];
 a.deck=[weapon,energy,plasmaWeapon,character,fusion,otherWeapon,terrain,energy,weapon];
 a.discard=[weapon,terrain,otherWeapon,energy];
 z.hand=[otherWeapon,weapon];z.deck=[weapon,energy,otherWeapon,weapon,energy];
 z.discard=[energy,otherWeapon,weapon];
 a.machines=[slotted(weapon,0,'own-weapon')];
 z.machines=[slotted(otherWeapon,0,'other-weapon')];
 z.commander={id:character,source:'other-character',untilPly:99};
 z.defenses=[{id:'nx-c01-01',source:'other-defense',hidden:false,untilPly:99},
  {id:'nx-c01-01',source:'other-trap',hidden:true,untilPly:99}];
 z.defenseSlots=z.defenses.map(x=>x.id);
 z.energyPile=[{id:energy,remaining:1},{id:energy,remaining:1},
  {id:energy,remaining:1},{id:energy,remaining:1}];
 z.elementalCharges={plasma:4};
 for(const target of [a,z]){
  target.componentElapsedSeconds=0;
  target.componentTimers=Object.fromEntries(['weapons','command','bridge'].map((part,i)=>
   [part,{running:true,initialSeconds:100+i*20,remainingSeconds:100+i*20,expired:false}]));
 }
 a.escorts=[{id:'eligible-support',slot:0,hp:100,maxHp:100,supportRarity:'Leggendaria',
  supportLevel:5,linked:true,destroyed:false,fused:false}];
 b.terrain={id:'ET-PLASMA-ATT-C',cardId:terrain,owner:'A',startedPly:-1};
 return b;
}
const play=(b,cards=[0],choices={})=>resolveFleetNextTurn(b,b.turn,
 {cards,pass:true,strategyChoices:choices},b.ply*1000+1000);

test('all approved Strategy variants are registered, collectible and executable in a battle',()=>{
 assert.equal(APPROVED_STRATEGY_FAMILIES.length,34);
 assert.equal(APPROVED_STRATEGY_CARDS.length,49);
 assert.equal(new Set(APPROVED_STRATEGY_CARDS.map(c=>c.id)).size,49);
 assert.ok(!APPROVED_STRATEGY_CARDS.some(c=>c.id==='strategy-41'));
 for(const def of APPROVED_STRATEGY_CARDS){
  assert.equal(card(def.id),def,def.id);
  assert.equal(cardRole(def.id),'attack',def.id);
  assert.ok(canSelectNewGeneric(def.id),def.id);
  const purchase=buyNextCommonCard({owned:{},credits:1000},def.id);
  assert.equal(purchase.ok,true,`${def.id} can be acquired`);
  assert.equal(purchase.inventory.owned[def.id],1);
  assert.equal(buildNextBaseDeck({owned:{[def.id]:1}},'N00',1,[def.id]).discarded.length,0,def.id);
  const b=battleWith(def.id);
  const result=play(b);
  assert.equal(result.ok,true,`${def.id}: ${result.reason||''}`);
  assert.ok(result.events.some(e=>e.kind==='strategy'&&e.cardId===def.id),def.id);
 }
});

test('all Strategy names, effects, categories and rarities are readable in English and Italian',()=>{
 for(const def of APPROVED_STRATEGY_CARDS){
  for(const locale of ['en','it']){
   const text=localizedCardText(def,locale);
   assert.ok(text?.name&&text?.description&&text?.category&&text?.rarity,
    `${def.id} / ${locale}`);
   assert.ok(!text.description.includes('{'),`${def.id} / ${locale}`);
   const source=locale==='en'?strategyEn:strategyIt;
   if(def.id==='strategy-inherit-robot-turns'){assert.equal(text.name,locale==='it'?'Eredità dei Turni':'Arsenal Turn Inheritance');continue;}
   assert.equal(text.name,source.names?.[def.effectSpec.number]||
    source.name.replace('{number}',String(def.effectSpec.number).padStart(2,'0')));
  }
 }
 assert.match(localizedCardText(card('strategy-38-c'),'en').description,/1 physical Energy card\./);
 assert.match(localizedCardText(card('strategy-34-c'),'it').description,/1 turno avversario/);
});

test('Strategy 40 permits playing the full hand for one turn, then the ordinary limit returns',()=>{
 const b=battleWith('strategy-40');
 b.sides.A.hand=['strategy-40','strategy-01','strategy-03','strategy-07','strategy-28','strategy-31','strategy-39'];
 b.sides.A.discard=[];
 const played=play(b,[0,1,2,3,4,5,6]);
 assert.equal(played.ok,true,played.reason);
 assert.equal(played.events.filter(e=>e.kind==='strategy').length,7);
 const next=played.battle;
 const opponent=play(next,[]);
 assert.equal(opponent.ok,true,opponent.reason);
 const a=opponent.battle;
 a.sides.A.hand=['strategy-01','strategy-03','strategy-07','strategy-28'];
 assert.match(validateFleetTurn(a,'A',{cards:[0,1,2,3],pass:true}),/tre carte/);
});

test('Strategy 25 swaps slotted Weapons and returns each to its owner after the opposing turn',()=>{
 const start=battleWith('strategy-25');
 const first=play(start);
 assert.equal(first.ok,true,first.reason);
 assert.equal(first.battle.sides.A.machines[0].id,'other-weapon');
 assert.equal(first.battle.sides.B.machines[0].id,'own-weapon');
 const second=play(first.battle,[]);
 assert.equal(second.ok,true,second.reason);
 assert.equal(second.battle.sides.A.machines[0].id,'own-weapon');
 assert.equal(second.battle.sides.B.machines[0].id,'other-weapon');
});

test('a Weapon destroyed during Strategy 25 returns to its real owner’s discard',()=>{
 const result=play(battleWith('strategy-25'));
 assert.equal(result.ok,true,result.reason);
 const b=result.battle,borrowed=b.sides.B.machines.find(m=>m.id==='own-weapon');
 borrowed.hp=0;borrowed.destroyed=true;borrowed.cardDiscarded=true;
 b.sides.B.discard.push(weapon);
 const returned=play(b,[]);
 assert.equal(returned.ok,true,returned.reason);
 assert.ok(!returned.battle.sides.A.machines.some(m=>m.id==='own-weapon'));
 assert.ok(returned.battle.sides.A.discard.includes(weapon));
 assert.equal(returned.battle.sides.B.discard.filter(id=>id===weapon).length,1,
  'only the original pre-existing discard remains on the opponent');
});

test('Strategy 32 fires revealed Weapons by the battle resolver, then moves them to discard',()=>{
 const b=battleWith('strategy-32');
 b.sides.A.machines=[];
 b.sides.A.deck=[weapon,energy,plasmaWeapon,character,terrain,otherWeapon];
 const original=b.sides.B.ships[0].hp;
 const result=play(b);
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.events.some(e=>e.kind==='weapon-base-shot'||e.kind==='weapon-designed-shot'),
  'revealed Weapons have fired');
 assert.ok(result.battle.sides.B.ships[0].hp<original);
 assert.equal(result.battle.sides.A.machines.filter(m=>m.strategyVirtual).length,0);
 assert.ok([...result.battle.sides.A.energyPile.map(e=>e.id),...result.battle.sides.A.discard,
  ...result.battle.sides.A.hand,...result.battle.sides.A.deck]
  .includes(energy),'revealed Energy remains in its pile or was spent by a Weapon');
});

test('Strategy 32 also fires Weapons whose ordinary use requires preparation or an extra cost',()=>{
 for(const id of ['weapon-memory-plasma','weapon-sequence-1',
  'weapon-design-20261126-mineral-sismico-tettonico']){
  const b=battleWith('strategy-32');
  b.sides.A.machines=[];b.sides.B.machines=[];
  b.terrain={id:null};
  b.sides.A.deck=[energy,id,character,terrain,fusion,otherWeapon];
  const old=b.sides.B.ships[0].hp;
  const result=play(b);
  assert.equal(result.ok,true,result.reason);
  assert.ok(result.battle.sides.B.ships[0].hp<old,`${id} fired after reveal`);
  assert.ok(result.events.some(e=>e.kind==='strategy-weapon-shot'&&e.cardId===id),id);
  assert.ok(fleetWeaponProjectiles(result.events).some(fx=>fx.cardId===id&&fx.fires),
   `${id} has a battle projectile`);
  assert.ok(result.battle.sides.A.discard.includes(id),`${id} moved to discard`);
 }
});

test('Strategy 32 produces a real immediate hit with every current Weapon variant',()=>{
 for(const def of CURRENT_WEAPON_CARDS){
  const b=battleWith('strategy-32');
  b.sides.A.machines=[];b.sides.B.machines=[];b.sides.B.escorts=[];
  b.terrain={id:null};
  b.sides.A.deck=[energy,def.id,character,terrain,fusion,'strategy-01'];
  const old=b.sides.B.ships[0].hp,result=play(b);
  assert.equal(result.ok,true,`${def.id}: ${result.reason||''}`);
  assert.ok(result.battle.sides.B.ships[0].hp<old,def.id);
  assert.ok(result.battle.sides.A.machines.every(m=>!m.strategyVirtual),def.id);
 }
});

test('Strategy 38 physically discards Energy and removes its remaining charges at each rarity',()=>{
 for(const [suffix,count] of [['c',1],['r',2],['e',3],['l',4]]){
  const result=play(battleWith(`strategy-38-${suffix}`));
  assert.equal(result.ok,true,result.reason);
  assert.equal(result.battle.sides.B.energyPile.length,4-count);
  assert.equal(result.battle.sides.B.elementalCharges.plasma||0,4-count);
 }
});

test('temporary suppression returns a Weapon after the chosen number of opponent turns',()=>{
 for(const [suffix,turns] of [['c',1],['r',2],['e',3]]){
  let b=battleWith(`strategy-34-${suffix}`);
  let result=play(b);assert.equal(result.ok,true,result.reason);b=result.battle;
  assert.equal(b.sides.B.machines.length,0);
  for(let turn=0;turn<turns;turn++){
   result=play(b,[]);assert.equal(result.ok,true,result.reason);b=result.battle;
   assert.equal(b.sides.B.machines.some(m=>m.id==='other-weapon'),turn===turns-1);
   if(turn<turns-1){result=play(b,[]);assert.equal(result.ok,true,result.reason);b=result.battle;}
  }
 }
 const permanent=play(battleWith('strategy-34-l'));
 assert.equal(permanent.ok,true,permanent.reason);
 assert.equal(permanent.battle.sides.B.machines.length,0);
 assert.ok(permanent.battle.sides.B.discard.includes(otherWeapon));
});

test('draw, sacrifice, peek, search, recover and hand exchange change real card zones',()=>{
 let result=play(battleWith('strategy-01'));
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(energy));

 result=play(battleWith('strategy-02'),[0],{'strategy-02':{discard:otherWeapon}});
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.sides.A.discard.filter(x=>x===otherWeapon).length,2);

 result=play(battleWith('strategy-03'),[0],{'strategy-03':{index:3}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(character));

 result=play(battleWith('strategy-04'));
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.sides.A.discard.filter(x=>x===weapon).length,0);

 result=play(battleWith('strategy-05'),[0],{'strategy-05':{index:1}});
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.sides.A.discard.filter(x=>x===energy).length,2);

 result=play(battleWith('strategy-06'),[0],{'strategy-06':{discard:otherWeapon,pick:fusion}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(fusion));
 assert.equal(result.battle.sides.A.discard.filter(x=>x===otherWeapon).length,2);

 result=play(battleWith('strategy-09'));
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.some(id=>card(id)?.isWeaponEvolution));

 result=play(battleWith('strategy-10'),[0],{'strategy-10':{index:1}});
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.sides.B.hand.length,1);

 for(const [number,found] of [[11,character],[21,plasmaWeapon],[29,fusion]]){
  result=play(battleWith('strategy-'+String(number).padStart(2,'0')),[0],
   {['strategy-'+String(number).padStart(2,'0')]:{pick:found}});
  assert.equal(result.ok,true,result.reason);
  assert.ok(result.battle.sides.A.hand.includes(found),`Strategy ${number} searched ${found}`);
 }

 result=play(battleWith('strategy-12'),[0],{'strategy-12':{discard:otherWeapon,index:1}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.B.hand.includes(otherWeapon));
 assert.ok(result.battle.sides.A.hand.filter(id=>id===weapon).length>=3);
 assert.equal(result.events.find(e=>e.kind==='strategy').opponentCard,weapon);

 result=play(battleWith('strategy-14'));
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(terrain));

 result=play(battleWith('strategy-22'),[0],{'strategy-22':{weapon:plasmaWeapon,energy}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(plasmaWeapon),JSON.stringify({event:result.events.find(e=>e.kind==='strategy'),hand:result.battle.sides.A.hand}));
 assert.ok(result.battle.sides.A.hand.includes(energy));

 result=play(battleWith('strategy-23'),[0],{'strategy-23':{pick:otherWeapon,second:terrain}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(terrain));
 assert.equal(result.battle.sides.B.hand.length,4);

 result=play(battleWith('strategy-26'),[0],{'strategy-26':{pick:otherWeapon}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(otherWeapon));
 assert.equal(result.battle.sides.B.discard.includes(otherWeapon),false);
});

test('Strategy 33 shortens active component timers by the physical discarded Energy count',()=>{
 const b=battleWith('strategy-33');
 b.sides.A.discard=[energy,energy,energy,energy];
 b.sides.B.discard=[energy,energy,energy];
 const result=play(b);
 assert.equal(result.ok,true,result.reason);
 for(const who of ['A','B']){
  const timers=result.battle.sides[who].componentTimers;
  assert.equal(timers.weapons.initialSeconds,70);
  assert.equal(timers.command.initialSeconds,120);
 }
 const effect=result.events.find(e=>e.kind==='strategy');
 assert.equal(effect.seconds,30);
});

test('Strategy 35–37 suspend the intended field zones and legendary variants discard them',()=>{
 for(const [number,field,predicate] of [
  [35,'defenses',d=>!d.hidden],
  [36,'defenses',d=>d.hidden],
  [37,'commander',()=>true]
 ])for(const suffix of ['c','r','e','l']){
  const result=play(battleWith(`strategy-${number}-${suffix}`));
  assert.equal(result.ok,true,result.reason);
  const side=result.battle.sides.B;
  assert.equal(field==='commander'?!!side.commander:side.defenses.some(predicate),false,
   `Strategy ${number}-${suffix} removed its target`);
  assert.equal((side.strategySuspensions||[]).length,suffix==='l'?0:1);
 }
});

test('Strategy 40 never restores an Arsenale slot lost to component expiry',()=>{
 const b=battleWith('strategy-40');
 b.sides.A.componentTimers.weapons={running:true,initialSeconds:0,remainingSeconds:0,expired:true};
 b.sides.A.hand=['strategy-40','strategy-01','strategy-03'];
 assert.match(validateFleetTurn(b,'A',{cards:[0,1,2],pass:true}),/Arsenale/);
});

test('a sacrifice Strategy cannot consume a card already selected for the same turn',()=>{
 for(const [id,hand] of [
  ['strategy-02',['strategy-02','strategy-01']],
  ['strategy-06',['strategy-06','strategy-01']],
  ['strategy-12',['strategy-12','strategy-01']],
  ['strategy-09',['strategy-09',weapon,weapon]]
 ]){
  const b=battleWith(id);b.sides.A.hand=hand;
  assert.match(validateFleetTurn(b,'A',{cards:hand.map((_,i)=>i),pass:true}),
   /richiede una carta|due Armi identiche/,id);
 }
});

test('Strategies 8 and 31 boost a real Weapon hit, while 39 neutralizes both mother matchups',()=>{
 const withSupport=enabled=>{
  const b=battleWith('strategy-08');
  b.terrain={id:null};
  b.sides.B.escorts=[{id:'enemy-support',slot:0,hp:200,maxHp:200,
   element:'ionic',linked:true,destroyed:false}];
  const r=resolveFleetNextTurn(b,'A',{cards:enabled?[0]:[],pass:true,
   targetKind:'escort',targetId:'enemy-support',escortSlot:0,
   strategyChoices:{'strategy-08':{machine:'own-weapon'}}},1000);
  assert.equal(r.ok,true,r.reason);
  return 200-r.battle.sides.B.escorts[0].hp;
 };
 assert.ok(withSupport(true)>withSupport(false),'Support receives boosted Weapon damage');

 const withWeaponBoost=enabled=>{
  const b=battleWith('strategy-31');
  b.terrain={id:null};
  const r=play(b,enabled?[0]:[]);
  assert.equal(r.ok,true,r.reason);
  return r.events.find(e=>e.kind==='weapon-base-shot')?.actualDamage||0;
 };
 assert.ok(withWeaponBoost(true)>withWeaponBoost(false),'first Weapon shot gains 20 HP');

 const duel=enabled=>{
  const b=createFleetNextBattle({shipA:'N00',shipB:'L01',
   raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,
   mode:'pvp',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[]});
  b.terrain={id:null};b.sides.A.hand=['strategy-39'];b.sides.B.hand=[];
  const a=resolveFleetNextTurn(b,'A',{
   cards:enabled?[0]:[],pass:false,targetKind:'part',targetId:'weapons',partId:'weapons'
  },1000);
  assert.equal(a.ok,true,a.reason);
  const opponent=resolveFleetNextTurn(a.battle,'B',{
   cards:[],pass:false,targetKind:'part',targetId:'weapons',partId:'weapons'
  },2000);
  assert.equal(opponent.ok,true,opponent.reason);
  return {own:a.shot.damage,opponent:opponent.shot.damage};
 };
 const normal=duel(false),neutral=duel(true);
 assert.ok(neutral.own>normal.own,JSON.stringify({normal,neutral}));
 assert.ok(neutral.opponent<normal.opponent,JSON.stringify({normal,neutral}));
});

test('shared Terrain can be replayed or removed and borrowed cards return to their owner',()=>{
 let b=battleWith('strategy-27');
 b.terrain={id:null};
 let result=play(b);
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.terrain.id,terrain);
 assert.equal(result.battle.terrain.owner,'A');

 result=play(battleWith('strategy-30'));
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.terrain.id,null);
 assert.equal(result.battle.sides.A.discard.filter(id=>id===terrain).length,2);

 const unique='weapon-base-mineral-01';
 b=battleWith('strategy-26');b.sides.B.discard.push(unique);
 result=play(b,[0],{'strategy-26':{pick:unique}});
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.A.hand.includes(unique));
 assert.ok(!result.battle.sides.B.discard.includes(unique));
 result=play(result.battle,[]);assert.equal(result.ok,true,result.reason);
 b=result.battle;
 b.sides.A.hand.splice(b.sides.A.hand.indexOf(unique),1);
 b.sides.A.discard.push(unique);
 result=play(b,[]);
 assert.equal(result.ok,true,result.reason);
 assert.ok(result.battle.sides.B.discard.includes(unique));
 assert.ok(!result.battle.sides.A.discard.includes(unique));
});

test('automatic strategies resolve without ending the turn for both sides',()=>{
 const automatic=new Set([1,7,28,30,31,33,34,35,36,37,38,39]);
 for(const def of APPROVED_STRATEGY_CARDS.filter(c=>automatic.has(c.effectSpec.number))){
  for(const who of ['A','B']){
   const b=battleWith(def.id);
   if(who==='B'){[b.sides.A,b.sides.B]=[b.sides.B,b.sides.A];b.turn='B';}
   const deadline=b.deadlineMs;
   const result=playImmediateFleetCard(b,who,0,{},1000);
   assert.equal(result.ok,true,def.id+' '+who+': '+result.reason);
   assert.equal(result.battle.turn,who);
   assert.equal(result.battle.ply,b.ply);
   assert.equal(result.battle.deadlineMs,deadline);
   assert.equal(result.events.filter(e=>e.kind==='strategy'&&e.cardId===def.id).length,1,def.id);
   assert.deepEqual(result.battle.sides[who].sequentialPlayed,[def.id]);
  }
 }
});
test('all 49 active Strategy cards can commit through the immediate transaction',async()=>{
 const {strategyChoicePrompts}=await import('./strategyEffects.js');
 for(const def of APPROVED_STRATEGY_CARDS)for(const who of ['A','B']){
  const b=battleWith(def.id);
  if(who==='B'){[b.sides.A,b.sides.B]=[b.sides.B,b.sides.A];b.turn='B';}
  const choice={};
  for(const key of strategyChoicePrompts(b,who,def,[0],choice).map(p=>p.key)){
   const p=strategyChoicePrompts(b,who,def,[0],choice).find(p=>p.key===key);
   if(p?.options.length)choice[key]=p.options[0].value;
  }
  const r=playImmediateFleetCard(b,who,0,{strategyChoices:{[def.id]:choice}},1000);
  assert.equal(r.ok,true,def.id+' '+who+': '+r.reason);
  assert.equal(r.battle.deadlineMs,b.deadlineMs,def.id);
  assert.equal(r.battle.turn,who,def.id);
  assert.equal(r.events.filter(e=>e.kind==='strategy'&&e.cardId===def.id).length,1,def.id);
 }
});
