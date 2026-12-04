import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn,resolvePreparedFleetTurn,sacrificeIndependentFleetSupport} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {stageRemainderEntry} from '../../src/overhaul/counterRemainderRules.js';
import {ROBOT_CATALOG,robotPlan} from '../../src/overhaul/robotBalance.js';
import {card,cardFacePath,cardPreviewFacePath} from '../../src/fleetNext/rules.js';
import {existsSync} from 'node:fs';
import {ALL_COUNTER_CARDS} from '../../src/fleetNext/counterElementalCards.js';
import {chargeElementalEnergy} from '../../src/fleetNext/elementalAbilities.js';
const other=w=>w==='A'?'B':'A',trap='counter-t17-e',attacker='weapon-base-mineral-01',weak='weapon-base-mineral-01',strong='weapon-base-mineral-01-rarity-l';
const support=(id,slot=0)=>({supportId:id,instanceId:'t17-'+id+'-'+slot,slot,rarita:'Leggendaria'});
function game(actor='A',{overhaul=false,ra=[],rb=[]}={}){
 const b=createFleetNextBattle({shipA:'N00',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:ra,supportRosterB:rb,
  mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:1717,nowMs:0,robotAttackOverhaul:overhaul,robotIndependentHits:false,newGeneratorCombat:true,strategicNoDeterioration:true});
 b.turn=actor;b.ply=1;
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(35).fill('strategy-01');s.discard=[];s.ships[0].hp=5000;s.ships[0].maxHp=5000;}
 return b;
}
function arm(b,owner,id=trap,source=id){
 const d=stageRemainderEntry(id,source,owner,b.ply-1);
 b.sides[owner].defenses.push(d);b.sides[owner].defenseSlots=b.sides[owner].defenses.map(x=>x.id);return b;
}
function play(b,who,ids=[],opts={}){
 b.sides[who].hand=[...ids];
 const foe=b.sides[other(who)],guard=foe.escorts.find(u=>u.hp>0&&!u.destroyed);
 const order=guard?{targetKind:'escort',targetId:guard.id,partId:'weapons'}:{targetKind:'part',targetId:'weapons',partId:'weapons'};
 const r=resolveFleetNextTurn(b,who,{pass:false,cards:ids.map((_,i)=>i),...order,...opts},b.turnStartedAtMs+1000);
 assert(r.ok,r.reason);return r;
}
const result=r=>r.events.find(e=>e.family==='T17'&&e.phase==='apply');
const reveals=r=>r.events.filter(e=>e.family==='T17'&&e.phase==='reveal');
const impacts=(r,who)=>r.events.filter(e=>e.kind==='impact'&&e.who===who);
const attackEvents=(r,who)=>r.events.filter(e=>e.who===who&&['weapon-base-shot','weapon-cryo-shot','weapon-multi-shot','weapon-designed-shot','weapon-provisional-shot','next-weapon-shot','weapon-discard','weapon-sequence','weapon-escort'].includes(e.kind));
const family=k=>ROBOT_CATALOG.find(c=>(c.effectSpec.weaponProfile?.slug||c.effectSpec.weaponProfile?.pattern||c.effectSpec.damageMode)===k);
for(const who of ['A','B']){
 const owner=other(who);
 test(who+' real original hit remains; weakest physical own hand one-turn fires and goes to discard',()=>{
  const b=arm(game(who),owner);b.sides[owner].hand=[strong,weak];
  const base=play(game(who),who,[attacker]),r=play(b,who,[attacker]),e=result(r);
  assert(e,JSON.stringify(r.events));assert.equal(e.triggerCardId,weak);assert.equal(e.targetWho,owner);
  assert.equal(r.battle.sides[owner].ships[0].hp,base.battle.sides[owner].ships[0].hp);
  assert(impacts(r,who)[0].damage>0);assert(impacts(r,owner)[0].damage>0);
  assert.equal(reveals(r).length,1);assert(r.events.indexOf(impacts(r,who)[0])<r.events.indexOf(reveals(r)[0]));
  assert(r.battle.sides[owner].hand.includes(strong));assert(!r.battle.sides[owner].hand.includes(weak));
  assert(r.battle.sides[owner].discard.includes(weak));assert(r.battle.sides[owner].discard.includes(trap));
  assert(!r.battle.sides[owner].machines.some(m=>m.sourceCardId===weak));
  assert(!e.retained);assert.equal(r.battle.ply,b.ply+1);assert.equal(r.battle.turn,owner);
 });
 test(who+' real duration 2: immediate stage 1 then next owner turn stage 2, no other slot fires',()=>{
  const b=arm(game(who,{overhaul:true}),owner);
  b.sides[owner].hand=[weak];
  const old={id:'old-ra',slot:1,sourceCardId:strong,hp:1,maxHp:1,damageMode:'base-shot',baseDamage:99,power:1,
   weaponElementId:'mineral',deployedPly:b.ply-2,untilPly:b.ply+8};
  b.sides[owner].machines=[old];
  let r=play(b,who,[attacker]),e=result(r);assert(e&&e.retained,JSON.stringify(r.events));
  assert(!attackEvents(r,owner).some(x=>x.machineId===old.id));
  const selected=r.battle.sides[owner].machines.find(m=>m.sourceCardId===weak);
  assert.equal(selected.deployedPly,b.ply-1);assert.equal(selected.untilPly,b.ply+3);
  r=play(r.battle,owner,[],{pass:true});assert(attackEvents(r,owner).some(x=>x.machineId===selected.id&&x.actualDamage>0));
  r=play(r.battle,who,[],{pass:true});assert(!r.battle.sides[owner].machines.some(m=>m.id===selected.id));
  assert.equal(r.battle.sides[owner].discard.filter(x=>x===weak).length,1);
 });
 test(who+' no slot or no immediate legal candidate leaves T17 covered and intact',()=>{
  const options=[['slots',()=>{const b=game(who);b.sides[owner].machines=[0,1].map(slot=>({id:'occ'+slot,sourceCardId:strong,slot,hp:1,maxHp:1,deployedPly:0,untilPly:20,damageMode:'base-shot',baseDamage:99,power:1}));return b},[weak]],
   ['freeze',()=>{const b=game(who);b.sides[owner].weaponSlotLocks={0:20,1:20};return b},[weak]],
   ['no legal',()=>game(who),['strategy-01','energy-ionic',family('implosore-singolarita').id,family('eclissi-quantistica').id,family('tenebre-infinite').id,family('proiettore-olografico').id,family('storm-capacitor').id]]];
  for(const [name,setup,hand]of options){
   const b=arm(setup(),owner);b.sides[owner].hand=hand;const r=play(b,who,[attacker]);
   assert(!result(r)&&!reveals(r).length,name);assert(r.battle.sides[owner].defenses.some(d=>d.id===trap&&d.hidden),name);
   assert(hand.every(id=>r.battle.sides[owner].hand.includes(id)),name);
  }
 });
 test(who+' no recursion: opposing T17 stays covered after response and only one chosen RA fires',()=>{
  const b=arm(arm(game(who),owner),who);b.sides[owner].hand=[weak];b.sides[who].hand=[attacker];
  const r=play(b,who,[attacker]);assert(result(r));assert.equal(reveals(r).length,1);
  assert(r.battle.sides[who].defenses.some(d=>d.id===trap&&d.hidden));
 });
 test(who+' incoming first or D01 full mitigation means no T17 on blocked/zero hit',()=>{
  for(const protect of ['counter-t02-l','counter-d01-l']){
   const b=arm(arm(game(who),owner),owner,protect);b.sides[owner].hand=[weak];
   const r=play(b,who,[attacker]);assert(!result(r));assert(!reveals(r).length);
   assert(r.battle.sides[owner].defenses.some(d=>d.id===trap&&d.hidden));assert(r.battle.sides[owner].hand.includes(weak));
  }
 });
 test(who+' first real hit followed by lethal counter stops future original Robot Attack shot',()=>{
  const b=arm(game(who),owner);b.sides[owner].hand=[strong];b.sides[who].ships[0].hp=10;
  const r=play(b,who,[attacker,strong]);assert(result(r));assert.equal(r.battle.winner,owner);
  assert.equal(r.battle.phase,'finished');assert.equal(attackEvents(r,who).length,1);
  assert(impacts(r,who)[0].damage>0);assert(impacts(r,owner)[0].damage>0);
 });
}
for(const who of ['A','B']){
 const owner=other(who);
 test(who+' every collectible Robot Attack variant uses canonical immediate mode or safely remains in hand',()=>{
  const ownSupports=[support('support-model-c04',0),support('support-model-c03',1)];
  const noImmediate=new Set(['high-tide','thermal-coupler','storm-capacitor','convertitore-cinetico','proiettore-olografico','eclissi-quantistica','massa-inerziale','implosore-singolarita','tenebre-infinite']);
  const tally={played:0,ineligible:0};
  for(const c of ROBOT_CATALOG){
   const s=c.effectSpec,p=s.weaponProfile||{},key=p.slug||p.pattern||s.damageMode;
   const b=arm(game(who,{ra:who==='A'?ownSupports:[],rb:who==='B'?ownSupports:[]}),owner);
   const react=b.sides[owner],atk=b.sides[who];
   react.hand=[c.id];react.discard=['strategy-01','strategy-02'];atk.discard=['strategy-01','strategy-02'];
   react.commander={id:'gen-216',source:'fixture',untilPly:100};
   const el=s.elementId||p.elementId||'ionic';
   for(let i=0;i<4;i++)chargeElementalEnergy(react,el,'energy-'+el,{allowAnyElement:true});
   let r;
   try{r=play(b,who,[attacker]);}catch(error){throw Error(c.id+' ['+key+']: '+error.message);}
   const e=result(r);
   if(noImmediate.has(key)){
    assert(!e,c.id+' no immediate autonomous shot');assert(r.battle.sides[owner].hand.includes(c.id),c.id);tally.ineligible++;
   }else{
    assert(e,c.id+' expected canonical shot ['+key+']');assert.equal(e.triggerCardId,c.id);assert(e.projectileCount>0&&e.nominalDamage>0,c.id);
    assert.equal(reveals(r).length,1,c.id);assert(!r.battle.sides[owner].hand.includes(c.id),c.id);tally.played++;
   }
  }
  assert.equal(tally.played+tally.ineligible,310);console.log(who,'T17 actual catalogue coverage',JSON.stringify(tally));
 });
 test(who+' paid elemental shot spends normal physical stored Energy, no fresh energy fabricated',()=>{
  const b=arm(game(who),owner),c=family('sismico-tettonico'),react=b.sides[owner];
  react.hand=[family('storm-capacitor').id,c.id];
  for(let i=0;i<2;i++)chargeElementalEnergy(react,'mineral','energy-mineral',{allowAnyElement:true});
  const r=play(b,who,[attacker]),e=result(r);assert(e);assert.equal(e.triggerCardId,c.id);
  assert.equal(r.battle.sides[owner].energyPile.length,0);
  assert(r.events.some(x=>x.who===owner&&x.kind==='next-weapon-energy'&&x.energySpent===2));
  assert(r.battle.sides[owner].hand.includes(family('storm-capacitor').id));
 });
 test(who+' same nominal tie picks first physical hand position, not lexicographic card ID',()=>{
  const basic=ROBOT_CATALOG.filter(c=>c.effectSpec.damageMode==='base-shot');
  let pair=null;for(const a of basic){const z=basic.find(x=>x.id>a.id&&x.effectSpec.baseDamage===a.effectSpec.baseDamage);if(z){pair=[z,a];break;}}
  assert(pair);
  const b=arm(game(who),owner);b.sides[owner].hand=pair.map(c=>c.id);
  const r=play(b,who,[attacker]);assert(result(r));assert.equal(result(r).triggerCardId,pair[0].id);
 });
}
for(const who of ['A','B']){
 const owner=other(who);
 test(who+' real prior owner turn Low Tide/Boato token enables required immediate combo, no artificial base fallback',()=>{
  const pairs=[['low-tide','high-tide'],['boato-cosmico','convertitore-cinetico']];
  for(const [prior,next] of pairs){
   const a=family(prior),z=family(next),b=arm(game(owner),owner);
   let r=play(b,owner,[a.id]);assert(r.battle.turn===who);
   r.battle.sides[owner].hand=[z.id];
   r=play(r.battle,who,[attacker]);const e=result(r);assert(e,next+' '+JSON.stringify(r.events));assert.equal(e.triggerCardId,z.id);
   assert(e.projectileCount>0&&e.nominalDamage>0);
   assert(!r.battle.sides[owner].hand.includes(z.id));
   const state=r.battle.sides[owner];
   if(next==='high-tide')assert.equal(state.provisionalWeaponStatus.lowTide,null);
   else assert.equal(state.nextBoato.used,true);
  }
 });
 test(who+' Coupler normal prerequisite active Binary; preserves actual autonomous shot and healing',()=>{
  const a=family('binary-overload'),c=family('thermal-coupler');
  let r=play(arm(game(owner),owner),owner,[a.id]);
  r.battle.sides[owner].hand=[c.id];
  r=play(r.battle,who,[attacker]);const e=result(r);assert(e);assert.equal(e.triggerCardId,c.id);
  assert(attackEvents(r,owner).some(x=>x.cardId===c.id&&x.actualDamage>0));
  assert(!attackEvents(r,owner).some(x=>x.cardId===a.id));
  assert(e.retained);
 });
 test(who+' hidden T02 cannot steer ranking; chosen weakest still fires normally and is blocked',()=>{
  const b=arm(arm(game(who),owner),who,'counter-t02-l');b.sides[owner].hand=[strong,weak];
  const r=play(b,who,[attacker]),e=result(r);
  assert(e);assert.equal(e.triggerCardId,weak);assert.equal(e.amount,0);assert(e.projectileCount>0);
  assert(r.events.some(x=>x.family==='T02'&&x.phase==='reveal'));assert(r.battle.sides[owner].hand.includes(strong));
 });
 test(who+' actual enemy Robot Lock can remove forced card, no fallback to stronger hand card',()=>{
  const b=arm(arm(game(who),owner),who,'counter-t14-l');b.sides[owner].hand=[strong,weak];
  const r=play(b,who,[attacker]),e=result(r);assert(e);assert.equal(e.triggerCardId,weak);assert.equal(e.projectileCount,0);
  assert(r.events.some(x=>x.family==='T14'&&x.phase==='reveal'));assert(r.battle.sides[owner].discard.includes(weak));
  assert(r.battle.sides[owner].hand.includes(strong));assert(!attackEvents(r,owner).length);
 });
 test(who+' real Generator hit triggers single reaction; no free Mother salvo',()=>{
  const b=arm(game(who),owner);b.sides[owner].hand=[weak];
  const s=b.sides[who],el=s.ships[0].element;for(let i=0;i<2;i++)chargeElementalEnergy(s,el,'energy-'+el,{allowAnyElement:true});
  const r=resolvePreparedFleetTurn(b,who,{cards:[],pass:false,targetKind:'part',targetId:'weapons',partId:'weapons',activateElemental:true},1000);
  assert(r.ok&&result(r));assert(r.events.some(e=>e.who===who&&e.kind==='generator-shot'));
  assert(!r.events.some(e=>e.who===owner&&e.kind==='generator-shot'));
  assert.equal(attackEvents(r,owner).length,1);
 });
 test(who+' committed capacitor and standalone sacrifice are real incoming hit events',()=>{
  const capacitor=support('support-model-l04'),sacrifice=support('support-model-l01');
  const build=s=>{const b=arm(game(who,{ra:who==='A'?[s]:[],rb:who==='B'?[s]:[]}),owner);b.sides[owner].hand=[weak];return b;};
  let b=build(capacitor);b.sides[who].escorts[0].supportCharge=2;
  let r=play(b,who,[],{pass:true});assert(result(r));assert(r.events.some(e=>e.kind==='support-lightning'&&e.who===who));
  b=build(sacrifice);r=sacrificeIndependentFleetSupport(b,who,b.sides[who].escorts[0].id,1000);
  assert(r.ok&&result(r));assert(r.damage>0);assert(r.events.some(e=>e.who===who&&e.kind==='support-sacrifice'));
  assert.equal(r.battle.ply,b.ply);assert.equal(r.battle.turn,who);
 });
}

for(const who of ['A','B']){
 const owner=other(who);
 test(who+' actual T17 covered placement remains private, then real reveal & EN/IT asset registry',()=>{
  assert(card(trap).playable&&ALL_COUNTER_CARDS.some(c=>c.id===trap));
  for(const path of [cardFacePath(trap),cardPreviewFacePath(trap)])assert(existsSync(new URL('../../public'+path,import.meta.url)));
  for(const lang of ['en','it'])for(const pre of ['', 'preview/'])assert(existsSync(new URL('../../public/assets/counter-cards/'+pre+lang+'/'+trap+'.webp',import.meta.url)));
  let r=play(game(owner),owner,[trap],{pass:true});
  assert(r.events.some(e=>e.kind==='trap-set'&&!e.cardId));assert(!r.events.some(e=>e.family==='T17'&&e.phase==='reveal'));
  assert(r.battle.sides[owner].defenses.some(d=>d.id===trap&&d.hidden));r.battle.sides[owner].hand=[weak];
  r=play(r.battle,who,[attacker]);assert(result(r));assert.equal(result(r).triggerCardId,weak);
  assert.equal(reveals(r).length,1);assert(r.battle.sides[owner].discard.includes(trap));
 });
 test(who+' anti-trap T21 can negate T17 without revealing selected private hand RA',()=>{
  const b=arm(arm(game(who),owner),who,'counter-t21-trap-l');b.sides[owner].hand=[strong,weak];
  const r=play(b,who,[attacker]);assert(!result(r));
  const cancelled=r.events.find(e=>e.family==='T17'&&e.action==='trap-negated');
  assert(cancelled&&cancelled.negated);assert(!cancelled.triggerCardId);
  assert(!r.events.some(e=>e.family==='T17'&&(e.targetId===weak||e.triggerCardId===weak||e.cardId===weak)));
  assert(r.battle.sides[owner].hand.includes(weak));assert(r.battle.sides[owner].hand.includes(strong));
  assert(r.battle.sides[owner].discard.includes(trap));assert(r.battle.sides[who].discard.includes('counter-t21-trap-l'));
 });
 test(who+' anti-RA T21 cancels only public selected physical play, no fallback and no damage',()=>{
  const b=arm(arm(game(who),owner),who,'counter-t21-weapon-l');b.sides[owner].hand=[strong,weak];
  const r=play(b,who,[attacker]),e=result(r);assert(e&&e.triggerCardId===weak&&e.projectileCount===0);
  assert(r.events.some(x=>x.family==='T21'&&x.phase==='reveal'));assert(r.battle.sides[owner].discard.includes(weak));
  assert(r.battle.sides[owner].hand.includes(strong));assert(!attackEvents(r,owner).length);
 });
 test(who+' D01 trace and T17 together: weaker real contact triggers one response; stronger later hit absorbed',()=>{
  const b=arm(arm(game(who),owner),owner,'counter-d01-l');b.sides[owner].hand=[weak];
  const r=play(b,who,[attacker,strong]);assert(result(r));assert.equal(reveals(r).length,1);
  const peak=r.events.find(e=>e.family==='D01'&&e.phase==='prevent');assert(peak);
  const shots=attackEvents(r,who);assert.equal(shots.length,2);assert(shots[0].actualDamage>0);assert.equal(shots[1].actualDamage,0);
 });
}
for(const who of ['A','B']){
 const owner=other(who);
 test(who+' persistent charged-core stage and fresh Energy timing stay on owner calendar',()=>{
  const c=family('growing-thunder-core'),b=arm(game(who),owner);b.sides[owner].hand=[c.id];
  let r=play(b,who,[attacker]);assert(result(r)?.retained);const first=attackEvents(r,owner).find(e=>e.cardId===c.id);
  assert.equal(first.coreChargeStage,1);
  r=play(r.battle,owner,['energy-ionic']);
  const second=attackEvents(r,owner).find(e=>e.cardId===c.id);
  assert(second);assert.equal(second.coreChargeStage,2);assert.equal(second.energySpent,1);assert.equal(second.coreChargeBroken,false);
 });
 test(who+' Low Tide T17 charge belongs to previous virtual owner activation, High Tide works at next real turn',()=>{
  const a=family('low-tide'),z=family('high-tide'),b=arm(game(who),owner);b.sides[owner].hand=[a.id];
  let r=play(b,who,[attacker]);assert(result(r)?.retained);
  assert.equal(r.battle.sides[owner].provisionalWeaponStatus.lowTide.ply,b.ply-1);
  r=play(r.battle,owner,[z.id]);const e=attackEvents(r,owner).find(x=>x.cardId===z.id);
  assert(e&&e.actualDamage>0);assert.equal(r.battle.sides[owner].provisionalWeaponStatus.lowTide,null);
 });
 test(who+' carried T19 extra duration remains exactly on the physical chosen card',()=>{
  const b=arm(game(who,{overhaul:true}),owner);b.sides[owner].hand=[weak];
  b.sides[owner].counterRemainderHandDurations={[weak]:2};
  let r=play(b,who,[attacker]);assert(result(r)?.retained);
  const chosen=r.battle.sides[owner].machines.find(m=>m.sourceCardId===weak);assert.equal(chosen.robotExtraTurns,2);
  let repeated=0;
  for(let i=0;i<4;i++){
   r=play(r.battle,owner,[],{pass:true});
   if(attackEvents(r,owner).some(e=>e.machineId===chosen.id))repeated++;
   r=play(r.battle,who,[],{pass:true});
  }
  assert.equal(repeated,3);assert.equal(r.battle.sides[owner].discard.filter(x=>x===weak).length,1);
 });
 test(who+' lethal incoming hit cannot revive or retaliate from defeated Mother',()=>{
  const b=arm(game(who),owner);b.sides[owner].hand=[weak];b.sides[owner].ships[0].hp=1;
  const r=play(b,who,[attacker]);assert.equal(r.battle.winner,who);assert(!result(r));assert(!reveals(r).length);
 });
}
