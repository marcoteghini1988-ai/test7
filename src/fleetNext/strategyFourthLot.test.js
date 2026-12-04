import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {card,cardFacePath} from './rules.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';
import {createFleetNextBattle,resolvePreparedFleetTurn,validateFleetTurn} from './combat.js';
import {cardTextBasePath,strategyCardTextPath} from '../cardTextAssets.js';
import {localizedCardText} from '../cardTextPresentation.js';
import {strategyCardScene} from '../strategyCardRoutes.js';
import {FOURTH_STRATEGY_IDS,isAnimatedStrategyCard,strategyAnimationMs} from '../strategyBattleTiming.js';

const other=who=>who==='A'?'B':'A';
function setup(who,id){
 const b=createFleetNextBattle({shipA:'N00',shipB:'L01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  mode:'pvp',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,seed:135,
  deckA:[],deckB:[],supportRosterA:[],supportRosterB:[]});
 b.terrain={id:null};
 for(const s of Object.values(b.sides)){
  s.hand=[];s.discard=[];s.deck=Array(40).fill('strategy-01');
 }
 b.turn=who;
 b.sides[who].hand=[id];
 return b;
}
function play(b,cards=[],extra={}){
 const order={pass:true,cards,...extra};
 assert.ok(!validateFleetTurn(b,b.turn,order),validateFleetTurn(b,b.turn,order));
 const result=resolvePreparedFleetTurn(b,b.turn,order,1000*(1+b.ply));
 assert.equal(result.ok,true,result.reason);
 return result;
}
function motion(r,id,kind='strategy'){
 const events=r.events.filter(e=>e.kind===kind&&e.cardId===id);
 assert.equal(events.length,1);
 const event=events[0], scene=strategyCardScene(event);
 for(const route of scene.routes)
  assert.ok((route.delay+route.duration)*1000<strategyAnimationMs(event));
 return {event,...scene};
}
const asset=p=>readFileSync(new URL('../../public'+p,import.meta.url));
test('18 official fronts with matching EN/IT layers and catalog data',()=>{
 assert.equal(FOURTH_STRATEGY_IDS.length,18);
 for(const id of FOURTH_STRATEGY_IDS){
  assert.ok(isAnimatedStrategyCard(id));
  assert.ok(asset(cardFacePath(id)).length>50000);
  assert.ok(asset(cardTextBasePath(id)).length>100000);
  for(const locale of ['it','en']){
   const d=localizedCardText(card(id),locale);
   const svg=asset(strategyCardTextPath(id,locale)).toString();
   const lines=Array.from(svg.matchAll(/<text [^>]+>([^<]+)<\/text>/g),m=>m[1]);
   assert.equal(lines[0],d.name.toUpperCase());
   assert.equal(lines.slice(10,-1).join(' '),d.description);
   assert.equal(lines.at(-1),d.rarity.toUpperCase());
  }
 }
});
for(const who of ['A','B']){
 const enemy=other(who);
 for(const id of FOURTH_STRATEGY_IDS.filter(id=>/^strategy-3[5-7]/.test(id))){
  test(who+' '+id+' removes only its target and preserves residual lifetime',()=>{
   const {tier,number}=card(id).effectSpec;
   const b=setup(who,id),s=b.sides[enemy];
   assert.ok(validateFleetTurn(b,who,{cards:[0],pass:true}));
   const target={id:['nx-c02-03','trap-fusion-denial','gen-216'][number-35],source:'target',untilPly:2};
   if(number===36)target.hidden=true;
   if(number===37)s.commander=target;
   else s.defenses=[target];
   const untouched={id:'nx-c02-04',source:'unrelated',hidden:number===35,untilPly:99};
   s.defenses.push(untouched);
   for(const field of ['protections','reactions'])
    s[field].push({source:'target',remaining:25,untilPly:2,kind:'guard'});
   const current=r=>r.battle.sides[enemy];
   const active=r=>number===37?current(r).commander:current(r).defenses.find(x=>x.source==='target');
   let r=play(b,[0]);const scene=motion(r,id);
   assert.equal(scene.routes.length,1);
   assert.equal(scene.routes[0].hidden,number===36);
   if(number===36)assert.ok(!JSON.stringify(scene).includes(target.id));
   for(let ply=1;ply<2*tier;ply++){
    assert.ok(!active(r));
    assert.ok(current(r).defenses.some(x=>x.source==='unrelated'));
    assert.ok(!current(r).protections.some(x=>x.source==='target'));
    assert.ok(!current(r).reactions.some(x=>x.source==='target'));
    assert.equal(current(r).discard.filter(x=>x===target.id).length,tier===4?1:0);
    r=play(r.battle);
   }
   if(tier===4){
    assert.ok(!active(r));assert.deepEqual(scene.routes[0].to,scene.p.enemyDiscard);
   }else{
    assert.equal(active(r).untilPly-r.battle.ply,2);
    for(const field of ['protections','reactions'])
     assert.equal(current(r)[field].find(x=>x.source==='target').untilPly-r.battle.ply,2);
    const returned=motion(r,id,'strategy-return');
    assert.deepEqual(returned.routes[0].to,scene.routes[0].from);
    if(number===36)assert.ok(!JSON.stringify(returned).includes(target.id));
   }
  });
 }
 for(const [i,t] of [...'crel'].entries())test(who+' Energy siphon '+t,()=>{
  const id='strategy-38-'+t;
  for(const size of [1,5]){
   const b=setup(who,id),s=b.sides[enemy];
   assert.ok(validateFleetTurn(b,who,{cards:[0],pass:true}));
   s.energyPile=[{id:'energy-plasma-l',elementId:'plasma',remaining:2},
    ...Array(size-1).fill('energy-ionic')];
   s.elementalCharges={plasma:2,ionic:size-1};
   const r=play(b,[0]),after=r.battle.sides[enemy],count=t==='l'?size:Math.min(i+1,size);
   assert.equal(after.energyPile.length,size-count);
   assert.equal(after.elementalCharges.plasma||0,0);
   assert.equal(after.elementalCharges.ionic||0,size-count);
   assert.deepEqual(after.discard,['energy-plasma-l',...Array(count-1).fill('energy-ionic')]);
   const scene=motion(r,id);
   assert.deepEqual(scene.routes.map(route=>route.id),after.discard);
   for(const route of scene.routes)assert.deepEqual(route.to,scene.p.enemyDiscard);
  }
 });
 test(who+' neutralizes both generator shots, then expires',()=>{
  function duel(enabled){
   const b=setup(who,'strategy-39');
   for(const s of Object.values(b.sides)){
    s.energyPile=['energy-ionic','energy-ionic'];s.elementalCharges={ionic:2};
   }
   const fire={activateElemental:true,pass:false,targetKind:'part',partId:'weapons',targetId:'weapons'};
   const first=play(b,enabled?[0]:[],fire);
   const second=play(first.battle,[],fire);
   if(enabled){
    motion(first,'strategy-39');
    assert.equal(second.battle.sides[who].strategyNeutralMatchupUntilPly,second.battle.ply);
   }
   return {[who]:first.shot.damage,[enemy]:second.shot.damage};
  }
  const normal=duel(false),neutral=duel(true);
  assert.ok(neutral.A>normal.A&&neutral.B<normal.B,JSON.stringify({normal,neutral}));
 });
 test(who+' unlocks the full hand until end of turn, respecting disabled slots',()=>{
  const b=setup(who,'strategy-40');
  b.sides[who].hand.push(...Array(7).fill('strategy-39'));
  const indices=b.sides[who].hand.map((_,i)=>i);
  const r=play(b,indices);
  assert.equal(motion(r,'strategy-40').event.selectedCount,8);
  assert.equal(r.events.filter(e=>e.kind==='strategy').length,8);
  const next=play(r.battle).battle;
  next.sides[who].hand=Array(4).fill('strategy-39');
  assert.match(validateFleetTurn(next,who,{cards:[0,1,2,3],pass:true}),/tre carte/);
  b.sides[who].componentTimers={weapons:{expired:true}};
  assert.match(validateFleetTurn(b,who,{cards:indices,pass:true}),/Arsenale/);
 });
}
test('two returning defenses cannot displace each other',()=>{
 const b=setup('A','strategy-35-c');
 b.sides.B.defenses=[1,2].map(n=>({id:'nx-c02-03',source:'shield'+n,untilPly:5}));
 const r=play(play(b,[0]).battle);
 assert.deepEqual(r.battle.sides.B.defenses.map(d=>d.source),['shield1','shield2']);
 assert.ok(!r.battle.sides.B.discard.includes('nx-c02-03'));
});
test('Robot Attack damage of the same element as the mother stays unchanged',()=>{
 function damage(enabled){
  const b=setup('A','strategy-39');
  const id='weapon-base-ionic-01',spec=card(id).effectSpec;
  b.sides.A.machines=[{sourceCardId:id,id:'robot',slot:0,hp:80,maxHp:80,
   damageMode:spec.damageMode,baseDamage:spec.baseDamage,weaponElementId:spec.elementId,
   deployedPly:0,untilPly:10}];
  const r=play(b,enabled?[0]:[],{pass:false,partId:'weapons',targetKind:'part',targetId:'weapons'});
  return b.sides.B.ships[0].hp-r.battle.sides.B.ships[0].hp;
 }
 assert.ok(damage(false)>0);
 assert.equal(damage(true),damage(false));
});
test('a trap played from hand stays covered and armed on return',()=>{
 const b=setup('B','trap-fusion-denial');
 b.sides.A.hand=['strategy-36-c'];
 const armed=play(b,[0]).battle;
 const suspended=play(armed,[0]).battle;
 assert.equal(suspended.sides.B.defenses.length,0);
 const r=play(suspended),trap=r.battle.sides.B.defenses[0];
 assert.equal(trap.id,'trap-fusion-denial');
 assert.equal(trap.trigger,'shipFusion');
 assert.equal(trap.hidden,true);
 assert.equal(trap.untilPly,null);
 assert.equal(motion(r,'strategy-36-c','strategy-return').routes[0].hidden,true);
});
test('a deployed Character keeps its scheduled repeat after suspension',()=>{
 const b=setup('B','gen-216');
 b.sides.A.hand=['strategy-37-c'];
 const armed=play(b,[0]).battle;
 const scheduled=armed.sides.B.commander.repeatAtPly;
 const suspended=play(armed,[0]).battle;
 assert.equal(suspended.sides.B.commander,null);
 const restored=play(suspended).battle.sides.B.commander;
 assert.equal(restored.id,'gen-216');
 assert.equal(restored.repeatAtPly,scheduled+2);
 assert.equal(restored.repeatsRemaining,1);
});
