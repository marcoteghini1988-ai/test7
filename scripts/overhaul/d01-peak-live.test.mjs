import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn,resolvePreparedFleetTurn,sacrificeIndependentFleetSupport} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {stageRemainderEntry} from '../../src/overhaul/counterRemainderRules.js';
import {card,cardFacePath,cardPreviewFacePath} from '../../src/fleetNext/rules.js';
import {existsSync} from 'node:fs';
import {ALL_COUNTER_CARDS} from '../../src/fleetNext/counterElementalCards.js';
import {MOTHER_BALANCE_LIMITS} from '../../src/fleetNext/motherBalance.js';
import {chargeElementalEnergy} from '../../src/fleetNext/elementalAbilities.js';
import {SUPPORT_CATALOG} from '../../src/fleetNext/supportCatalog.js';
import {makePeakTrace,openPeakContact,peakLoss,closePeakContact,choosePeakTrace} from '../../src/overhaul/counterPeakAbsorption.js';
const other=w=>w==='A'?'B':'A',small='weapon-base-mineral-01',large='weapon-base-mineral-01-rarity-l';
const cards=['counter-d01-c','counter-d01-r','counter-d01-e','counter-d01-l'];
const reductions=[15,30,60,100];
const roster=(id,slot=0)=>({supportId:id,instanceId:'d01:'+id+':'+slot,slot,rarita:'Leggendaria'});
function game(actor='A',ra=[],rb=[],shipA='N00',shipB='C01'){
 const b=createFleetNextBattle({shipA,shipB,raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:ra,supportRosterB:rb,
  mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:1717,nowMs:0,robotAttackOverhaul:true,robotIndependentHits:false,newGeneratorCombat:true});
 b.turn=actor;b.ply=1;
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(16).fill('strategy-01');side.discard=[];side.ships[0].hp=1000;side.ships[0].maxHp=5000;}
 return b;
}
function arm(b,actor,id,seq=0){
 const owner=other(actor),entry=stageRemainderEntry(id,'d01-fixture-'+seq,owner,b.ply-1);
 b.sides[owner].defenses.push(entry);
 b.sides[owner].defenseSlots=b.sides[owner].defenses.map(d=>d.id);
 return b;
}
function play(b,actor,ids,opts={}){
 b.sides[actor].hand=ids;const o={cards:ids.map((_,i)=>i),pass:false,targetKind:'part',targetId:'weapons',partId:'weapons',...opts};
 const r=resolveFleetNextTurn(b,actor,o,b.turnStartedAtMs+1000);assert(r.ok,r.reason);return r;
}
const event=r=>r.events.find(e=>e.kind==='counter-effect'&&e.family==='D01'&&e.phase==='prevent');
const shots=r=>r.events.filter(e=>e.kind==='weapon-base-shot');
for(const who of ['A','B']){
 test(who+' each rarity uses actual largest, not weakest-first nor nominal; one event, true ledger',()=>{
  const base=play(game(who),who,[small,large]),standard=shots(base),loss=standard.map(e=>e.actualDamage);
  assert(loss[1]>loss[0]&&loss[0]>0);
  for(let i=0;i<cards.length;i++){
   const b=arm(game(who),who,cards[i]);const original=JSON.stringify(b);
   const r=play(b,who,[small,large]),actual=shots(r),ev=event(r),pct=reductions[i];
   assert(ev,cards[i]);const prevented=loss[1]-Math.round(loss[1]*(100-pct)/100);
   assert.equal(ev.amount,prevented);assert.equal(ev.originalDamage,loss[1]);assert.equal(ev.remainingDamage,loss[1]-prevented);
   assert.equal(actual[0].actualDamage,loss[0]);assert.equal(actual[1].actualDamage,loss[1]-prevented);
   assert.equal(r.events.filter(e=>e.family==='D01'&&e.phase==='prevent').length,1);
   assert.equal(r.battle.sides[other(who)].ships[0].hp,base.battle.sides[other(who)].ships[0].hp+prevented+ev.actualHealing);
   assert.equal(r.battle.sides[other(who)].ships[0].damageReceivedOnPly,base.battle.sides[other(who)].ships[0].damageReceivedOnPly-prevented);
   assert.equal(JSON.stringify({...b,sides:{...b.sides,[who]:{...b.sides[who],hand:[]}}}),original,'resolver must not mutate original battle');
  }
 });
 test(who+' equal contacts deterministic first; no double absorption for two D01 cards',()=>{
  const base=play(game(who),who,[small,small]);const loss=shots(base)[0].actualDamage;
  const b=arm(arm(game(who),who,'counter-d01-c'),who,'counter-d01-l',1);
  const r=play(b,who,[small,small]),actual=shots(r),ev=event(r);
  assert(ev);assert.equal(ev.cardId,'counter-d01-l');assert.equal(ev.contactOrdinal,0);
  assert.equal(actual[0].actualDamage,0);assert.equal(actual[1].actualDamage,loss);
  assert.equal(r.events.filter(e=>e.family==='D01'&&e.phase==='prevent').length,1);
 });
 test(who+' prevent true lethal damage before write and avoid KO',()=>{
  let b=game(who);b.sides[other(who)].ships[0].hp=10;
  const base=play(b,who,[large]);assert.equal(base.battle.phase,'finished');
  b=arm(game(who),who,'counter-d01-l');b.sides[other(who)].ships[0].hp=10;
  const r=play(b,who,[large]);assert.equal(event(r).amount,10);assert.equal(shots(r)[0].actualDamage,0);
  assert.equal(r.battle.phase,'playing');assert(r.battle.sides[other(who)].ships[0].hp>=10);
 });
 test(who+' blocked first hit excluded, second actual hit absorbed',()=>{
  let b=arm(game(who),who,'counter-d01-l'),owner=other(who);
  const trap=stageRemainderEntry('counter-t02-l','d01-first-block',owner,0);
  b.sides[owner].defenses.push(trap);b.sides[owner].defenseSlots.push(trap.id);
  const r=play(b,who,[small,large]);assert(event(r));assert.equal(shots(r)[0].actualDamage,0);assert.equal(shots(r)[1].actualDamage,0);
  assert.equal(r.events.filter(e=>e.family==='T02'&&e.phase==='reveal').length,1);
  assert.equal(event(r).amount,shots(play(game(who),who,[small,large]))[1].actualDamage);
 });
 test(who+' support target actual synchronized loss and exact weakest recovery cap',()=>{
  const defender=other(who),support=SUPPORT_CATALOG.find(c=>c.id==='support-model-n00')||SUPPORT_CATALOG[0];
  const fixture=()=>{const b=game(who,defender==='A'?[roster(support.id)]:[],defender==='B'?[roster(support.id)]:[]);
   const u=b.sides[defender].escorts[0];u.hp=5;u.maxHp=6;u.supportObservedHp=5;return {b,u};};
  const f=fixture(),order={targetKind:'escort',targetId:f.u.id};
  const base=play(f.b,who,[large],order);
  const g=fixture(),r=play(arm(g.b,who,'counter-d01-l'),who,[large],{targetKind:'escort',targetId:g.u.id}),ev=event(r);
  assert(ev);assert.equal(ev.targetId,g.u.id);assert.equal(ev.actualHealing,1);
  assert.equal(r.battle.sides[defender].escorts[0].hp,6);
  assert(r.battle.sides[defender].ships[0].hp>=base.battle.sides[defender].ships[0].hp);
 });
}
test('split rounding and fractional loss exact, stable tie, no overdraw',()=>{
 const j=makePeakTrace('A'),entry={id:cards[1],source:'test',reduction:30};
 let c=openPeakContact(j,entry,'B','x');peakLoss(c,'mother',7.4);peakLoss(c,'support',3.1);closePeakContact(c);
 c=openPeakContact(j,entry,'B','y');peakLoss(c,'mother',10.5);closePeakContact(c);
 const pick=choosePeakTrace(j);assert.equal(pick.key,'x');
 const run=makePeakTrace('A','commit',pick),a=openPeakContact(run,entry,'B','x');
 const x=peakLoss(a,'mother',7.4),y=peakLoss(a,'support',3.1),p=closePeakContact(a);
 assert.equal(Math.round((x+y+p)*10)/10,10.5);assert.equal(run.applied,1);assert.equal(p,3.1);
});

for(const who of ['A','B']){
 test(who+' generator only: physical Energy spent and cooldown persists after peak protection',()=>{
  const setup=()=>{const b=game(who),side=b.sides[who],el=side.ships[0].element;for(let i=0;i<2;i++)chargeElementalEnergy(side,el,'energy-'+el,{allowAnyElement:true});return b};
  const order={cards:[],pass:false,activateElemental:true,targetKind:'part',targetId:'weapons',partId:'weapons'};
  const base=resolvePreparedFleetTurn(setup(),who,order,1000),r=resolvePreparedFleetTurn(arm(setup(),who,'counter-d01-l'),who,order,1000);
  assert(base.ok&&r.ok);assert(base.events.some(e=>e.kind==='generator-shot'));assert(r.events.some(e=>e.kind==='generator-shot'));
  const d=base.shot.damage;assert(d>0);assert.equal(event(r).amount,d);assert.equal(r.shot.damage,0);
  assert.equal(r.battle.sides[who].energyPile.length,0);
  assert.equal(r.battle.sides[other(who)].ships[0].hp,1000+event(r).actualHealing);
 });
 test(who+' committed Arca Condensatrice direct support lightning included, post-hit heal exact',()=>{
  const capacitor=roster('support-model-l04'),target=roster('support-model-c04');
  const setup=()=>{const b=game(who,who==='A'?[capacitor]:[target],who==='B'?[capacitor]:[target]);b.sides[who].escorts[0].supportCharge=2;const u=b.sides[other(who)].escorts[0];u.hp=40.3;u.maxHp=100;u.supportObservedHp=u.hp;return b;};
  const base=play(setup(),who,[],{pass:true}),r=play(arm(setup(),who,'counter-d01-l'),who,[],{pass:true}),ev=event(r);
  const lightning=base.events.find(e=>e.kind==='support-lightning');assert(lightning);assert(ev);
  assert.equal(ev.originalDamage,Math.max(lightning.motherDamage,lightning.supportDamage));
  const sum=s=>s.ships[0].hp+s.escorts.reduce((n,u)=>n+u.hp,0);
  assert.equal(Math.round((sum(r.battle.sides[other(who)])-sum(base.battle.sides[other(who)]))*10)/10,Math.round((ev.amount+ev.actualHealing)*10)/10);
  assert.equal(r.battle.sides[who].escorts[0].supportCharge,0);
 });
 test(who+' standalone instant sacrifice excluded, D01 remains active for later committed attacks',()=>{
  const sac=roster('support-model-l01');
  const setup=()=>game(who,who==='A'?[sac]:[],who==='B'?[sac]:[]);
  const plain=setup(),protectedBattle=arm(setup(),who,'counter-d01-l'),sid=plain.sides[who].escorts[0].id;
  const base=sacrificeIndependentFleetSupport(plain,who,sid,1000),r=sacrificeIndependentFleetSupport(protectedBattle,who,sid,1000);
  assert(base.ok&&r.ok);assert(base.damage>0);assert.equal(r.damage,base.damage);assert(!event(r));
  assert(r.battle.sides[other(who)].defenses.some(d=>d.id==='counter-d01-l'));
 });
 test(who+' Royal shared contact sums both support+mother slices, prevents both as one hit',()=>{
  const supports=[roster('support-model-c04',0),roster('support-model-c03',1)],foe=other(who);
  const setup=()=>{const b=game(who,foe==='A'?supports:[],foe==='B'?supports:[],foe==='A'?'L01':'N00',foe==='B'?'L01':'C01');
   const def=b.sides[foe],[first,second]=def.escorts;
   for(const u of [first,second]){u.hp=100;u.maxHp=250;u.supportObservedHp=100;}
   def.defenses.push({id:'nx-l01-08',source:'royal-shared',hidden:false,untilPly:10,royalBastionEscortId:first.id});
   def.defenseSlots=[...def.defenseSlots,'nx-l01-08'];return b;
  };
  const baseBattle=setup(),b=arm(setup(),who,'counter-d01-l');
  const sum=s=>s.ships[0].hp+s.escorts.reduce((n,u)=>n+u.hp,0);
  const totalBefore=sum(baseBattle.sides[foe]),target=baseBattle.sides[foe].escorts[0].id;
  const base=play(baseBattle,who,[large],{targetKind:'escort',targetId:target}),r=play(b,who,[large],{targetKind:'escort',targetId:target}),ev=event(r);
  assert(base.events.some(e=>e.kind==='royal-split'));assert(r.events.some(e=>e.kind==='royal-split'));assert(ev);
  assert.equal(ev.originalDamage,totalBefore-sum(base.battle.sides[foe]));
  assert.equal(sum(r.battle.sides[foe]),totalBefore+ev.actualHealing);
  assert.equal(r.events.filter(e=>e.family==='D01'&&e.phase==='prevent').length,1);
 });
}

for(const who of ['A','B']){
 test(who+' actual per-ply cap beats nominally stronger later attack; freed cap used only after selected contact',()=>{
  const setup=()=>{const b=game(who),m=b.sides[other(who)].ships[0];m.damageReceivedPly=b.ply;m.damageReceivedOnPly=Math.ceil(m.maxHp*MOTHER_BALANCE_LIMITS.maxMotherDamagePerPlyPercent/100)-5;return b;};
  const base=play(setup(),who,[small,large]),r=play(arm(setup(),who,'counter-d01-l'),who,[small,large]),ev=event(r);
  const e0=shots(base)[0],e1=shots(base)[1];assert(e0.actualDamage>=e1.actualDamage);assert(e0.actualDamage>0);assert.equal(ev.contactOrdinal,0);
  assert.equal(ev.amount,e0.actualDamage);assert.equal(shots(r)[0].actualDamage,0);assert(shots(r)[1].actualDamage>e1.actualDamage);
 });
 test(who+' true independent multi-hit selects one real sub-hit, not aggregate Robot Attack',()=>{
  const setup=()=>{const b=game(who);b.robotIndependentHits=true;return b;};
  const base=play(setup(),who,[large]),r=play(arm(setup(),who,'counter-d01-l'),who,[large]);
  const x=base.events.find(e=>e.kind==='weapon-multi-shot'&&e.independentOverhaul),y=r.events.find(e=>e.kind==='weapon-multi-shot'&&e.independentOverhaul);
  assert(x&&y);const largest=Math.max(...x.impacts.map(h=>h.actualDamage));
  assert(x.impacts.length>1&&largest>0);
  assert.equal(event(r).amount,largest);assert.equal(y.impacts.length,x.impacts.length);
  assert.equal(y.actualDamage,x.actualDamage-largest);
  assert.equal(y.impacts.filter(h=>h.actualDamage===0).length,x.impacts.filter(h=>h.actualDamage===0).length+1);
 });
}

for(const who of ['A','B']){
 test(who+' each rarity real card placement, visible activation, effect expiry and full EN/IT assets',()=>{
  const owner=other(who);
  for(let i=0;i<cards.length;i++){
   const id=cards[i],b=game(owner);
   assert(card(id).playable&&ALL_COUNTER_CARDS.some(c=>c.id===id));
   const paths=[cardFacePath(id),cardPreviewFacePath(id)];
   for(const path of paths)assert(path&&existsSync(new URL('../../public'+path,import.meta.url)));
   for(const lang of ['en','it'])for(const pre of ['', 'preview/'])assert(existsSync(new URL('../../public/assets/counter-cards/'+pre+lang+'/'+id+'.webp',import.meta.url)));
   let r=play(b,owner,[id],{pass:true});
   assert(r.events.some(e=>e.kind==='counter-effect'&&e.family==='D01'&&e.phase==='activate'&&e.who===owner));
   assert(r.battle.sides[owner].defenses.some(d=>d.id===id));
   r=play(r.battle,who,[small,large]);assert(event(r));
   assert.equal(event(r).cardId,id);
   assert(!r.battle.sides[owner].defenses.some(d=>d.id===id));
   assert(r.battle.sides[owner].discard.includes(id));
  }
 });
 test(who+' no committed hit: no artificial heal/event, card naturally expires',()=>{
  const owner=other(who),b=game(owner);
  let r=play(b,owner,['counter-d01-l'],{pass:true});
  const before=r.battle.sides[owner].ships[0].hp;
  r=play(r.battle,who,[],{pass:true});
  assert(!event(r));assert.equal(r.battle.sides[owner].ships[0].hp,before);
  assert(r.battle.sides[owner].discard.includes('counter-d01-l'));
 });
}
