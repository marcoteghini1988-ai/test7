import test from 'node:test';import assert from 'node:assert/strict';
import {createFleetNextBattle,resolvePreparedFleetTurn,playImmediateFleetCard} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {stageRemainderEntry} from '../../src/overhaul/counterRemainderRules.js';
import {chargeElementalEnergy} from '../../src/fleetNext/elementalAbilities.js';
const other=w=>w==='A'?'B':'A';
function make(actor,cardId,n=2){let b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,seed:1717,nowMs:0});b.turn=actor;b.ply=1;for(const side of Object.values(b.sides))side.deck=Array(16).fill('strategy-01');const atk=b.sides[actor],def=b.sides[other(actor)],el=atk.ships[0].element;for(let i=0;i<n;i++)chargeElementalEnergy(atk,el,'energy-'+el,{allowAnyElement:true});if(cardId){const d=stageRemainderEntry(cardId,'pilot-trap',other(actor),0);d.rarita='Leggendaria';def.defenses=[d];def.defenseSlots=[d.id];}return b;}
function resolve(b,who){return resolvePreparedFleetTurn(b,who,{cards:[],pass:false,activateElemental:true,targetKind:'part',targetId:'weapons',partId:'weapons'},1000);}
for(const actor of ['A','B']){
 test(actor+' D02 reduces real elemental damage, not unrelated element',()=>{const plain=make(actor),el=plain.sides[actor].ships[0].element,base=resolve(plain,actor);assert.ok(base.ok,base.reason);let own=make(actor,'counter-d02-'+el+'-l'),wrong=make(actor,'counter-d02-gravity-l');const r=resolve(own,actor),r2=resolve(wrong,actor);assert.ok(r.ok,r.reason);assert.equal(r.battle.sides[other(actor)].ships[0].hp,own.sides[other(actor)].ships[0].hp);assert.ok(r.events.some(e=>e.family==='D02'&&e.action==='elemental-aegis'));assert.equal(r2.battle.sides[other(actor)].ships[0].hp,base.battle.sides[other(actor)].ships[0].hp);});
 test(actor+' T02 first impact discarded, actual 0 damage',()=>{let b=make(actor,'counter-t02-l'),r=resolve(b,actor);assert.ok(r.ok,r.reason);assert.equal(r.battle.sides[other(actor)].ships[0].hp,b.sides[other(actor)].ships[0].hp);assert.equal(r.battle.sides[other(actor)].defenses.length,0);assert.ok(r.battle.sides[other(actor)].discard.includes('counter-t02-l'));assert.ok(r.events.some(e=>e.family==='T02'&&e.action==='first-absorption'));});
 test(actor+' T03 heavy generator cancelled with spent energy and cooldown; quick unaffected',()=>{let b=make(actor,'counter-t03-l',4),r=resolve(b,actor);assert.ok(r.ok,r.reason);assert.equal(r.battle.sides[other(actor)].ships[0].hp,b.sides[other(actor)].ships[0].hp);assert.equal(r.battle.sides[actor].energyPile.length,0);assert.ok(r.events.some(e=>e.kind==='generator-shot'&&e.generatorTier==='heavy'));assert.ok(r.events.some(e=>e.family==='T03'));assert.ok(r.battle.sides[other(actor)].discard.includes('counter-t03-l'));const q=make(actor,'counter-t03-l',2),s=resolve(q,actor);assert.ok(s.ok,s.reason);assert.ok(s.battle.sides[other(actor)].ships[0].hp<q.sides[other(actor)].ships[0].hp);assert.equal(s.battle.sides[other(actor)].defenses.length,1);});
}
for(const defender of ['A','B'])for(const [id,mode] of [['counter-d02-ionic-l','open'],['counter-t02-l','covered'],['counter-t03-l','covered']]){
 test(defender+' actual card activation from hand '+id,()=>{
  let b=make(defender);b.ply=0;b.sides[defender].hand=[id];const r=resolvePreparedFleetTurn(b,defender,{cards:[0],targetKind:'part',targetId:'weapons',partId:'weapons'},500);
  assert.equal(r.ok,true,r.reason);const d=r.battle.sides[defender].defenses.find(x=>x.id===id);assert.ok(d);assert.equal(!!d.hidden,mode==='covered');assert.equal(r.battle.sides[defender].hand.includes(id),false);
  if(mode==='covered'){assert.ok(r.events.some(e=>e.kind==='trap-set'));assert.ok(!r.events.some(e=>e.kind==='trap-set'&&e.cardId===id));}
  else assert.ok(r.events.some(e=>e.family==='D02'&&e.phase==='activate'));
 });
}
import {card} from '../../src/fleetNext/rules.js';
import {ALL_WEAPON_CARDS} from '../../src/fleetNext/weaponRarityEvolutions.js';
import {validateFleetTurn} from '../../src/fleetNext/combat.js';
const setTrap=(b,owner,id)=>{const d=stageRemainderEntry(id,'armed',owner,0);b.sides[owner].defenses=[d];b.sides[owner].defenseSlots=[id];};
const play=(b,w,ids,extra={})=>{b.sides[w].hand=ids;return resolvePreparedFleetTurn(b,w,{cards:ids.map((_,i)=>i),targetKind:'part',targetId:'weapons',partId:'weapons',...extra},1000);};
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T06 cancels real Terrain, existing shared Terrain remains',()=>{
  let b=make(actor);b.terrain={id:'ET-IONIC-ATT-C',cardId:'ET-IONIC-ATT-C',source:'player',owner,expiresPly:null};setTrap(b,owner,'counter-t06-l');const old=b.terrain,r=play(b,actor,['ET-PLASMA-ATT-C']);assert.equal(r.ok,true,r.reason);
  assert.ok(r.events.some(e=>e.family==='T06'));assert.equal(r.battle.terrain?.cardId,old?.cardId);assert.ok(r.battle.sides[actor].discard.includes('ET-PLASMA-ATT-C'));
 });
 test(actor+' T07 cancels targeted search; T08 cancels hand strategy',()=>{
  let b=make(actor);setTrap(b,owner,'counter-t07-e');b.sides[actor].deck=['strategy-01','fusion-ship-universal','strategy-02',...Array(12).fill('strategy-01')];b.sides[actor].hand=['strategy-06','strategy-02'];
  const r=resolvePreparedFleetTurn(b,actor,{cards:[0],strategyChoices:{'strategy-06':{discard:'strategy-02',pick:'fusion-ship-universal'}},targetKind:'part',targetId:'weapons'},1000);assert.ok(r.events.some(e=>e.family==='T07'));assert.ok(r.battle.sides[actor].deck.includes('fusion-ship-universal')||r.battle.sides[actor].hand.includes('fusion-ship-universal'));assert.ok(r.battle.sides[actor].discard.includes('strategy-06'));assert.ok(!r.events.some(e=>e.kind==='strategy'&&e.cardId==='strategy-06'));
  b=make(actor);setTrap(b,owner,'counter-t08-e');b.sides[owner].hand=['strategy-02'];const q=play(b,actor,['strategy-10']);assert.ok(q.events.some(e=>e.family==='T08'));assert.ok(!q.events.some(e=>e.kind==='strategy'&&e.cardId==='strategy-10'));assert.ok(q.battle.sides[owner].hand.includes('strategy-02'));
 });
 test(actor+' T21 actual Strategy/Open Counter/Terrain cancel by rarity',()=>{
  for(const [cat,id] of [['strategy','strategy-01'],['defense','counter-d04-e'],['terrain','ET-PLASMA-ATT-C']]){
   const b=make(actor);setTrap(b,owner,'counter-t21-'+cat+'-l');const r=play(b,actor,[id]);assert.equal(r.ok,true,r.reason);assert.ok(r.events.some(e=>e.family==='T21'&&e.triggerCardId===id),JSON.stringify(r.events));assert.ok(r.battle.sides[actor].discard.includes(id)); 
  }
  const b=make(actor);setTrap(b,owner,'counter-t21-defense-c');const r=play(b,actor,['counter-d04-e']);assert.ok(!r.events.some(e=>e.family==='T21'));assert.ok(r.battle.sides[actor].defenses.some(d=>d.id==='counter-d04-e'));
 });
 test(actor+' T14 real just-played Robot Attack removed before fire or locks its slot',()=>{
  const b=make(actor),el=b.sides[actor].ships[0].element;const c=ALL_WEAPON_CARDS.find(x=>x.effectSpec?.elementId===el&&x.effectSpec?.type==='deployMachine'&&x.playable!==false);assert.ok(c);
  for(const grade of ['c','l']){let t=make(actor);setTrap(t,owner,'counter-t14-'+grade);const r=play(t,actor,[c.id]);assert.equal(r.ok,true,r.reason);assert.ok(r.events.some(e=>e.family==='T14'),JSON.stringify(r.events));assert.ok(!r.events.some(e=>e.cardId===c.id&&e.actualDamage>0));if(grade==='l'){assert.ok(!r.battle.sides[actor].machines.some(m=>m.sourceCardId===c.id));assert.ok(r.battle.sides[actor].discard.includes(c.id));}else assert.ok(Object.values(r.battle.sides[actor].weaponSlotLocks||{}).some(x=>x>t.ply));}
 });
 test(actor+' T24 triggers on exactly three successful plays, next turn allows four',()=>{
  let b=make(actor);setTrap(b,owner,'counter-t24-e');b.sides[actor].hand=['strategy-01','counter-d04-e','ET-PLASMA-ATT-C'];b.sides[actor].deck=['strategy-02','strategy-05','strategy-10','strategy-11'];
  const r=resolvePreparedFleetTurn(b,actor,{cards:[0,1,2],targetKind:'part',targetId:'weapons'},1000);assert.equal(r.ok,true,r.reason);assert.ok(r.events.some(e=>e.family==='T24'),JSON.stringify(r.events));assert.equal(r.battle.sides[owner].counterRemainderTacticalPly,r.battle.ply);
  const bb=r.battle;bb.sides[owner].hand=['strategy-01','counter-d04-e','ET-PLASMA-ATT-C','counter-d06-c'];let reason=validateFleetTurn(bb,owner,{cards:[0,1,2,3],targetKind:'part',targetId:'weapons'});assert.equal(reason,null);
 });
}
const fusionBattle=actor=>{
 const roster=[{id:'support-model-n00',instanceId:'test-n00',slot:0,rarita:'Leggendaria',level:1},{id:'support-model-c03',instanceId:'test-c03',slot:1,rarita:'Leggendaria',level:1}];
 let b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:roster,supportRosterB:roster.map(x=>({...x,instanceId:x.instanceId+'-B'})),preparedFusionsA:[{slot:0,instanceId:'test-n00',primary:'N00',donor:'C01',pairId:'fusion-pair-c01-n00'}],preparedFusionsB:[{slot:0,instanceId:'test-n00-B',primary:'N00',donor:'C01',pairId:'fusion-pair-c01-n00'}],fusionUnlockedA:['N00','C01'],fusionUnlockedB:['N00','C01'],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,seed:1717,nowMs:0});
 b.turn=actor;b.ply=1;for(const side of Object.values(b.sides))side.deck=Array(16).fill('strategy-01');return b;
};
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T05 cancels genuine compatible fusion, original support not replaced',()=>{
  const b=fusionBattle(actor);setTrap(b,owner,'counter-t05-l');const ids=b.sides[actor].escorts.map(e=>e.id);b.sides[actor].hand=['fusion-ship-universal','fusion-pair-c01-n00'];const r=playImmediateFleetCard(b,actor,0,{},1000);assert.equal(r.ok,true,r.reason);assert.ok(r.events.some(e=>e.family==='T05'),JSON.stringify(r.events));assert.deepEqual(r.battle.sides[actor].escorts.map(e=>e.id),ids);assert.ok(!r.events.some(e=>e.kind==='fusion'));
 });
 test(actor+' D21 borrows exactly one compatible Fusion and rejects enemy Fusion',()=>{
  const b=fusionBattle(actor);b.sides[owner].discard=['fusion-ship-universal','fusion-ship-universal'];b.sides[actor].hand=['counter-d21-l'];b.sides[actor].deck.push('fusion-pair-c01-n00');const r=playImmediateFleetCard(b,actor,0,{},1000);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='D21'&&e.action==='fusion-borrow'),JSON.stringify(r.events));assert.equal(r.battle.sides[actor].hand.filter(id=>id.startsWith('fusion-ship-')).length,1);assert.ok(r.battle.sides[actor].strategyBorrowed?.some(x=>x.id==='fusion-ship-universal'&&x.owner===owner));assert.ok(r.battle.sides[owner].discard.includes('fusion-ship-universal'));
  const bb=r.battle;bb.turn=owner;bb.ply++;bb.sides[owner].hand=['fusion-ship-universal','fusion-pair-c01-n00'];assert.match(validateFleetTurn(bb,owner,{cards:[0],fusionSlot:0,targetKind:'escort',targetId:bb.sides[actor].escorts[0].id})||'',/Fusione bloccata/);
 });
 test(actor+' T21 character and Robot Attack variants cancel genuine activation',()=>{
  for(const [cat,id] of [['character','character-general-01'],['weapon',ALL_WEAPON_CARDS.find(c=>c.effectSpec.elementId===make(actor).sides[actor].ships[0].element&&c.effectSpec.type==='deployMachine').id]]){
   const b=make(actor);setTrap(b,owner,'counter-t21-'+cat+'-l');const r=play(b,actor,[id]);assert.ok(r.events.some(e=>e.family==='T21'&&e.triggerCardId===id),JSON.stringify(r.events));assert.ok(!r.battle.sides[actor].machines.some(m=>m.sourceCardId===id));assert.notEqual(r.battle.sides[actor].commander?.id,id);
  }
 });
}
for(const actor of ['A','B']){
 test(actor+' T22 converts actual Terrain effect without altering physical card identity',()=>{
  const b=make(actor),owner=other(actor);setTrap(b,owner,'counter-t22-l');
  // choose terrain of an element different from trap owner's mother
  const target=b.sides[owner].ships[0].element,id=target==='plasma'?'ET-IONIC-ATT-C':'ET-PLASMA-ATT-C';
  const r=play(b,actor,[id]);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T22'&&e.action==='terrain-mutation'),JSON.stringify(r.events));assert.equal(r.battle.terrain.cardId,id);assert.ok(r.battle.terrain.displayCardId);assert.equal(card(r.battle.terrain.displayCardId).elementId,target);assert.equal(card(r.battle.terrain.displayCardId).rarita,card(id).rarita);assert.equal(card(r.battle.terrain.displayCardId).attackPercent,card(id).attackPercent);
 });
}
for(const actor of ['A','B']){
 test(actor+' T13 terminates actual reactivation on later turn not initial hit',()=>{
  const b=make(actor);b.robotAttackOverhaul=true;const owner=other(actor);setTrap(b,owner,'counter-t13-e');const id=actor==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo';
  const r=play(b,actor,[id]);assert.ok(r.ok,r.reason);assert.ok(!r.events.some(e=>e.family==='T13'));assert.ok(r.events.some(e=>e.cardId===id&&e.actualDamage>0));assert.ok(r.battle.sides[actor].machines.some(m=>m.sourceCardId===id));
  const bb=r.battle;bb.turn=actor;bb.ply=b.ply+2;bb.sides[actor].hand=[];bb.turnStartedAtMs=1000;bb.deadlineMs=31000;
  const q=resolvePreparedFleetTurn(bb,actor,{cards:[],targetKind:'part',targetId:'weapons',partId:'weapons'},1300);
  assert.ok(q.ok,q.reason);assert.ok(q.events.some(e=>e.family==='T13'),JSON.stringify(q.events));assert.ok(!q.battle.sides[actor].machines.some(m=>m.sourceCardId===id));
 });
}
import {activeNumber} from '../../src/fleetNext/launchCharacters.js';
import {generatorAttackPreview,spendGeneratorPhysicalCards} from '../../src/fleetNext/motherGeneratorBalance.js';
import {spendElementalEnergy,canChargeElementalEnergy} from '../../src/fleetNext/elementalAbilities.js';
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' D16 genuine card play locks opponent Energy insertion/consume/Generator and unlocks on expiry',()=>{
  const b=make(actor),r=play(b,actor,['counter-d16-e']);assert.ok(r.events.some(e=>e.family==='D16'));const bb=r.battle,side=bb.sides[owner],el=side.ships[0].element;assert.equal(side.counterEnergyLocked,true);const prev=side.energyPile.length;
  assert.equal(chargeElementalEnergy(side,el,'energy-'+el,{allowAnyElement:true}),false);assert.equal(spendElementalEnergy(side,el,1),false);assert.equal(spendGeneratorPhysicalCards(side,2),null);assert.equal(generatorAttackPreview(side,true).ready,false);assert.equal(side.energyPile.length,prev);
  side.hand=['energy-'+el];assert.match(validateFleetTurn(bb,owner,{cards:[0],targetKind:'part',targetId:'weapons'})||'',/Energia bloccata/);
  // normal opposing turns advance expiry while stored Energy stays untouched.
  let cur=bb;for(let i=0;i<3;i++){const w=cur.turn;cur.sides[w].hand=[];const v=resolvePreparedFleetTurn(cur,w,{cards:[],pass:true,targetKind:'part',targetId:'weapons'},1400+i*300);assert.ok(v.ok,v.reason);cur=v.battle;}
  assert.equal(cur.sides[owner].counterEnergyLocked,undefined);assert.ok(canChargeElementalEnergy(cur.sides[owner],el));
 });
 test(actor+' D20 existing/new launch Character duration counts but benefit suspended',()=>{
  const b=make(actor);b.sides[owner].commander={id:'character-general-01',source:'previous',untilPly:8,repeatsRemaining:0,kind:'launch'};let r=play(b,actor,['counter-d20-e']);assert.ok(r.events.some(e=>e.family==='D20'));let bb=r.battle;assert.equal(activeNumber(bb.sides[owner]),0);assert.equal(bb.sides[owner].commander.id,'character-general-01');
  r=play(bb,owner,['character-general-01']);assert.ok(r.ok);assert.equal(r.battle.sides[owner].commander.id,'character-general-01');assert.equal(activeNumber(r.battle.sides[owner]),0);assert.ok(r.events.some(e=>e.cardId==='character-general-01'&&e.text.includes('sospeso')));
 });
 test(actor+' D24 prevents actual discard recovery but permits normal discard and mandatory refill',()=>{
  const b=make(actor),r=play(b,actor,['counter-d24-e']);assert.ok(r.events.some(e=>e.family==='D24'));const bb=r.battle,side=bb.sides[owner];assert.equal(side.counterDiscardLocked,true);side.discard=['strategy-01','strategy-02'];side.hand=['strategy-24'];assert.match(validateFleetTurn(bb,owner,{cards:[0],targetKind:'part',targetId:'weapons'})||'',/Scarti sigillati/);
  side.hand=['character-general-05'];const old=side.discard.slice(),q=play(bb,owner,['character-general-05']);assert.ok(q.ok);assert.ok(old.every(id=>q.battle.sides[owner].discard.includes(id))); // immediate Character #5 recovery blocked
  const cur=q.battle;cur.sides[cur.turn].deck=[];cur.sides[cur.turn].hand=[];cur.sides[cur.turn].discard=['strategy-01','strategy-02'];const normal=resolvePreparedFleetTurn(cur,cur.turn,{cards:[],pass:true},2100);assert.ok(normal.ok);assert.ok(normal.battle.sides[cur.turn].hand.length>0);
 });
}
import {playFleetCharacter} from '../../src/fleetNext/combat.js';
for(const actor of ['A','B']){
 test(actor+' T21 cancels immediate Character UI path without replacing active Character',()=>{
  const b=make(actor);b.sides[actor].hand=['character-general-01'];b.sides[actor].commander={id:'character-general-04',source:'old',untilPly:8,kind:'launch'};setTrap(b,other(actor),'counter-t21-character-l');
  const r=playFleetCharacter(b,actor,0,{},500);assert.ok(r.ok);assert.ok(r.events.some(e=>e.family==='T21'));assert.equal(r.battle.sides[actor].commander.id,'character-general-04');assert.ok(r.battle.sides[actor].discard.includes('character-general-01'));
 });
 test(actor+' T12 prevents genuine direct Mother hit through live supports, area support hits remain',()=>{
  const b=fusionBattle(actor),owner=other(actor);setTrap(b,owner,'counter-t12-e');const id='weapon-designed-plasma-lanciafiamme-ventaglio';
  const r=play(b,actor,[id],{targetKind:'escort',targetId:b.sides[owner].escorts[0].id});assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T12'&&e.action==='false-target'),JSON.stringify(r.events));assert.ok(r.events.some(e=>e.cardId===id&&e.actualDamage>0));assert.ok(r.battle.sides[owner].discard.includes('counter-t12-e'));
 });
}
for(const actor of ['A','B'])test(actor+' T20 revives actually destroyed Support to 10% HP without resurrecting Mother or repeating death passive',()=>{
 const b=fusionBattle(actor),owner=other(actor),u=b.sides[owner].escorts[0];u.hp=1;u.supportObservedHp=1;
 const a=b.sides[actor],el=a.ships[0].element;for(let i=0;i<4;i++)chargeElementalEnergy(a,el,'energy-'+el,{allowAnyElement:true});
 setTrap(b,owner,'counter-t20-l');const r=resolvePreparedFleetTurn(b,actor,{cards:[],activateElemental:true,targetKind:'escort',targetId:u.id},1000);
 assert.ok(r.ok,r.reason);const revived=r.battle.sides[owner].escorts.find(e=>e.id===u.id);
 assert.ok(r.events.some(e=>e.family==='T20'&&e.action==='emergency-revival'),JSON.stringify(r.events));assert.equal(revived.hp,Math.max(1,Math.round(revived.maxHp*.10)));assert.equal(revived.destroyed,false);assert.equal(revived.supportDeathResolved,true);
});
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T04 actual Support hit redirects to weakest living attacker Support, original takes no damage',()=>{
  const b=fusionBattle(actor),a=b.sides[actor],d=b.sides[owner],el=a.ships[0].element;
  for(let i=0;i<2;i++)chargeElementalEnergy(a,el,'energy-'+el,{allowAnyElement:true});setTrap(b,owner,'counter-t04-e');const hp=d.escorts[0].hp,aHp=a.ships[0].hp;
  const r=resolvePreparedFleetTurn(b,actor,{cards:[],activateElemental:true,targetKind:'escort',targetId:d.escorts[0].id},1000);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T04'&&e.action==='ricochet-impact'),JSON.stringify(r.events));assert.equal(r.battle.sides[owner].escorts[0].hp,hp);assert.ok(r.battle.sides[actor].ships[0].hp<aHp||r.battle.sides[actor].escorts.some((e,i)=>e.hp<a.escorts[i].hp));
 });
 test(actor+' T10 mirrors actual discard recovery; no duplicates introduced',()=>{
  const b=make(actor);setTrap(b,owner,'counter-t10-e');b.sides[actor].discard=['strategy-02'];b.sides[owner].discard=['strategy-05'];
  const r=play(b,actor,['strategy-24'],{strategyChoices:{'strategy-24':{pick:'strategy-02'}}});assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T10'));assert.ok(r.battle.sides[actor].hand.includes('strategy-02'));assert.ok(r.battle.sides[owner].hand.includes('strategy-05'));assert.ok(!r.battle.sides[owner].discard.includes('strategy-05'));
 });
 test(actor+' T11 retaliates on actual forced discard, not voluntary discard',()=>{
  const b=make(actor),d=b.sides[owner];setTrap(b,owner,'counter-t11-e');chargeElementalEnergy(d,d.ships[0].element,'energy-'+d.ships[0].element,{allowAnyElement:true});
  b.sides[actor].hand=['strategy-38-l','strategy-02'];const r=resolvePreparedFleetTurn(b,actor,{cards:[0],targetKind:'part',targetId:'weapons'},1000);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T11'));assert.ok(r.battle.sides[actor].discard.includes('strategy-02'));assert.equal(r.battle.sides[owner].energyPile.length,0);
 });
 test(actor+' T18 steals actual Strategy weapon boost into weakest own next Robot Attack',()=>{
  const b=make(actor);setTrap(b,owner,'counter-t18-e');const id=owner==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo';
  b.sides[owner].machines=[{id:'counter-boost-target',slot:0,hp:100,maxHp:100,sourceCardId:id,deployedPly:0,untilPly:8,damageMode:'base-shot',baseDamage:40,power:1}];
  const r=play(b,actor,['strategy-31']);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T18'));assert.equal(r.battle.sides[actor].strategyWeaponBoost,undefined);assert.equal(r.battle.sides[owner].machines[0].counterRemainderBoost,20);
 });
}
import {chargedElementalEnergy,totalElementalEnergy,matchingPhysicalEnergyCharges} from '../../src/fleetNext/elementalAbilities.js';
import {mortarAmmunition,consumeMortarEnergy} from '../../src/fleetNext/confirmedAdvancedWeaponMechanics.js';
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T09 steals genuine Rare Energy into one conserved neutral physical card, usable across elements',()=>{
  const b=make(actor),a=b.sides[actor],d=b.sides[owner],el=a.ships[0].element,id='energy-'+el+'-r',before=totalElementalEnergy(a);setTrap(b,owner,'counter-t09-l');
  const r=play(b,actor,[id]);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T09'));const dst=r.battle.sides[owner],src=r.battle.sides[actor],entry=dst.energyPile.find(e=>e?.counterNeutral);
  assert.equal(totalElementalEnergy(src),before);assert.equal(entry.id,id);assert.equal(entry.remaining,2);assert.equal(dst.elementalCharges.neutral,2);assert.equal(totalElementalEnergy(dst),2);assert.equal(chargedElementalEnergy(dst,'plasma'),2);assert.equal(chargedElementalEnergy(dst,'gravity'),2);assert.equal(mortarAmmunition(dst,'per-charge'),2);
  assert.equal(consumeMortarEnergy(dst,'per-charge').used,1);assert.equal(dst.elementalCharges.neutral,1);assert.ok(spendElementalEnergy(dst,'gravity',1));assert.equal(totalElementalEnergy(dst),0);assert.equal(dst.energyPile.length,0);assert.ok(dst.discard.includes(id));
 });
 test(actor+' T19 clones real newly deployed original duration into strongest hand RA, next actual deployment inherits turns',()=>{
  const b=make(actor),id=actor==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo',mine=owner==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo';b.robotAttackOverhaul=true;setTrap(b,owner,'counter-t19-l');b.sides[owner].hand=[mine];
  const r=play(b,actor,[id]);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T19'));let amount=r.battle.sides[owner].counterRemainderHandDurations[mine];assert.ok(amount>=1);const bb=r.battle;const q=play(bb,owner,[mine]);assert.ok(q.ok,q.reason);const added=q.battle.sides[owner].machines.find(m=>m.sourceCardId===mine);assert.ok(added);assert.equal(added.robotExtraTurns,amount);assert.equal(q.battle.sides[owner].counterRemainderHandDurations[mine],undefined);
 });
 test(actor+' T16 copies resolved actual Strategy until next owner turn then removes exactly one battle-only copy',()=>{
  const b=make(actor);setTrap(b,owner,'counter-t16-l');b.sides[owner].deck=Array(16).fill('strategy-02');
  const r=play(b,actor,['strategy-01']);assert.ok(r.ok);assert.ok(r.events.some(e=>e.family==='T16'));const bb=r.battle;assert.ok(bb.sides[owner].hand.includes('strategy-01'));assert.equal(bb.sides[owner].counterEphemeralCards.length,1);
  const q=play(bb,owner,['strategy-01']);assert.ok(q.ok,q.reason);assert.ok(q.events.some(e=>e.kind==='strategy'&&e.cardId==='strategy-01'));assert.equal(q.battle.sides[owner].counterEphemeralCards,undefined);assert.ok(![...q.battle.sides[owner].hand,...q.battle.sides[owner].deck,...q.battle.sides[owner].discard].includes('strategy-01'));
 });
}
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T25 actual universal clone: Robot Attack, Character, Strategy, open Defense',()=>{
  const id=actor==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo';
  for(const c of [id,'character-general-01','strategy-01','counter-d04-e']){
   const b=make(actor);b.robotAttackOverhaul=true;setTrap(b,owner,'counter-t25-l');b.sides[owner].deck=Array(16).fill('strategy-02');const r=play(b,actor,[c]);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T25'&&e.triggerCardId===c),JSON.stringify(r.events));const s=r.battle.sides[owner];
   if(c.startsWith('weapon-'))assert.ok(s.machines.some(m=>m.sourceCardId===c&&m.counterCreated&&m.deployedPly===r.battle.ply));
   else if(c.startsWith('character-'))assert.equal(s.commander?.id,c);
   else if(c.startsWith('counter-'))assert.ok(s.defenses.some(d=>d.id===c&&d.counterCreated));
   else assert.ok(r.events.some(e=>e.kind==='strategy'&&e.cardId===c&&e.who===owner));
  }
 });
 test(actor+' T26 clones actual RA with +40%, fires from copy on next owner turn',()=>{
  const b=make(actor);b.robotAttackOverhaul=true;const id=actor==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo';setTrap(b,owner,'counter-t26-l');
  const r=play(b,actor,[id]);assert.ok(r.ok);assert.ok(r.events.some(e=>e.family==='T26'));const bb=r.battle,m=bb.sides[owner].machines.find(x=>x.counterCreated);assert.equal(m.counterCloneBoostPercent,40);assert.ok(bb.sides[actor].machines.some(x=>x.sourceCardId===id));
  const q=play(bb,owner,[],{});assert.ok(q.ok,q.reason);assert.ok(q.events.some(e=>e.who===owner&&e.machineId===m.id&&e.actualDamage>0),JSON.stringify(q.events));
 });
}
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T01 swaps stronger genuine firing RA with weaker active RA, both physically restore at end next owner turn',()=>{
  const b=make(actor);b.robotAttackOverhaul=true;setTrap(b,owner,'counter-t01-l');
  const low='weapon-base-ionic-01',high='weapon-base-ionic-01-rarity-l';
  // Deploy own weaker RA on the preceding own turn, then set the trap.
  b.turn=owner;b.ply=0;b.sides[owner].defenses=[];let f=play(b,owner,[low]);assert.ok(f.ok);let bb=f.battle;bb.sides[owner].machines[0].untilPly=12;setTrap(bb,owner,'counter-t01-l');bb.turn=actor;bb.ply=1;
  const r=play(bb,actor,[high]);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T01'),JSON.stringify(r.events));assert.ok(r.battle.sides[actor].machines.some(m=>m.sourceCardId===low));assert.ok(r.battle.sides[owner].machines.some(m=>m.sourceCardId===high));assert.ok(r.events.some(e=>e.who===actor&&e.cardId===low&&e.actualDamage>0));
  const q=play(r.battle,owner,[]);assert.ok(q.ok);assert.ok(q.events.some(e=>e.family==='T01'&&e.phase==='release'));assert.ok(q.battle.sides[owner].machines.some(m=>m.sourceCardId===low));assert.ok(q.battle.sides[actor].machines.some(m=>m.sourceCardId===high)||q.battle.sides[actor].discard.includes(high));assert.equal(q.battle.counterSwapRecord,undefined);
 });
}
for(const actor of ['A','B']){
 test(actor+' T23 actual heavy Generator followed by owner quick response (even with four cards), normal cost and cooldown',()=>{
  const b=make(actor,'counter-t23-l',4),owner=other(actor),side=b.sides[owner],el=side.ships[0].element;for(let i=0;i<4;i++)chargeElementalEnergy(side,el,'energy-'+el,{allowAnyElement:true});
  const r=resolve(b,actor);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T23'));assert.ok(r.events.some(e=>e.kind==='generator-shot'&&e.who===actor&&e.generatorTier==='heavy'));assert.ok(r.events.some(e=>e.kind==='generator-shot'&&e.who===owner&&e.generatorTier==='quick'&&e.counterResponse));assert.equal(r.battle.sides[owner].energyPile.length,2);assert.ok(r.battle.sides[owner].generatorReadyAtTurn>0);assert.ok(r.battle.sides[actor].ships[0].hp<b.sides[actor].ships[0].hp);assert.ok(r.battle.sides[owner].ships[0].hp<b.sides[owner].ships[0].hp);
 });
}
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T21 trap cancels actual revealed T02, damage lands; placement not canceled',()=>{
  const b=make(actor,'counter-t02-l');setTrap(b,actor,'counter-t21-trap-l');
  const r=resolve(b,actor);assert.ok(r.ok,r.reason);
  assert.ok(r.events.some(e=>e.family==='T21'&&e.cancelCategory==='trap'&&e.triggerCardId==='counter-t02-l'),JSON.stringify(r.events));
  assert.ok(r.events.some(e=>e.family==='T02'&&e.negated));
  assert.ok(r.battle.sides[owner].ships[0].hp<b.sides[owner].ships[0].hp);
  assert.ok(r.battle.sides[actor].discard.includes('counter-t21-trap-l'));
  assert.ok(r.battle.sides[owner].discard.includes('counter-t02-l'));
  const weaker=make(actor,'counter-t02-l');setTrap(weaker,actor,'counter-t21-trap-c');
  const q=resolve(weaker,actor);assert.ok(q.ok);assert.ok(!q.events.some(e=>e.family==='T21'));assert.equal(q.battle.sides[owner].ships[0].hp,weaker.sides[owner].ships[0].hp);
  const place=make(actor);setTrap(place,owner,'counter-t21-trap-l');const z=play(place,actor,['counter-t02-l']);assert.ok(z.ok);assert.ok(!z.events.some(e=>e.family==='T21'));assert.ok(z.battle.sides[actor].defenses.some(d=>d.id==='counter-t02-l'));
 });
 test(actor+' T15 reflects actual legendary Robot Attack removal only with legal equivalent target',()=>{
  const b=make(actor);setTrap(b,owner,'counter-t15-l');
  const mine=actor==='A'?'weapon-base-ionic-01':'weapon-confirmed-plasma-nucleo',theirs=actor==='A'?'weapon-confirmed-plasma-nucleo':'weapon-base-ionic-01';
  b.sides[actor].machines=[{id:'own-ra',slot:0,hp:80,maxHp:80,sourceCardId:mine,deployedPly:0,untilPly:8,damageMode:'base-shot',baseDamage:30,power:1}];
  b.sides[owner].machines=[{id:'enemy-ra',slot:0,hp:80,maxHp:80,sourceCardId:theirs,deployedPly:0,untilPly:8,damageMode:'base-shot',baseDamage:30,power:1}];
  const r=play(b,actor,['strategy-34-l']);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T15'),JSON.stringify(r.events));
  assert.ok(r.battle.sides[owner].machines.some(m=>m.id==='enemy-ra'));assert.ok(!r.battle.sides[actor].machines.some(m=>m.id==='own-ra'));assert.ok(r.battle.sides[actor].discard.includes(mine));
 });
}
for(const actor of ['A','B']){
 const owner=other(actor);
 test(actor+' T21 finite counter-counter chain resolves last legal trap and preserves original absorption',()=>{
  const b=make(actor,'counter-t02-l');setTrap(b,actor,'counter-t21-trap-l');
  b.sides[owner].defenses.push(stageRemainderEntry('counter-t21-trap-l','second-armed',owner,0));
  const r=resolve(b,actor);assert.ok(r.ok,r.reason);
  assert.equal(r.events.filter(e=>e.family==='T21').length,2);
  assert.equal(r.events.filter(e=>e.family==='T21'&&e.negated).length,1);
  assert.equal(r.battle.sides[owner].ships[0].hp,b.sides[owner].ships[0].hp);
  assert.equal(r.battle.sides[owner].defenses.length,0);
  assert.equal(r.battle.sides[actor].defenses.length,0);
 });
 test(actor+' T21 truly cancels T25 clone, including transaction preview/commit',()=>{
  const b=make(actor);setTrap(b,owner,'counter-t25-l');setTrap(b,actor,'counter-t21-trap-l');
  const r=play(b,actor,['strategy-01']);assert.ok(r.ok,r.reason);
  assert.ok(r.events.some(e=>e.family==='T21'&&e.triggerCardId==='counter-t25-l'));
  assert.ok(r.events.some(e=>e.family==='T25'&&e.negated));
  assert.ok(!r.events.some(e=>e.kind==='strategy'&&e.cardId==='strategy-01'&&e.who===owner));
  assert.ok(r.battle.sides[owner].discard.includes('counter-t25-l'));
 });
}
