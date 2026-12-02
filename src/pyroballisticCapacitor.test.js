import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolvePreparedFleetTurn} from './fleetNext/combat.js';
import {card} from './fleetNext/rules.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {chargeElementalEnergy,chargedElementalEnergy} from './fleetNext/elementalAbilities.js';
import {projectMachineBerths} from './fleetNext/battlePresentation.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {localizedCardText,cardTextRemainingEnergy} from './cardTextPresentation.js';
import {createMaglioReviewBattle} from '../scripts/maglioReviewBattle.js';
import {officialWeaponFacePath} from './fleetNext/officialWeaponArt.js';

const family='weapon-designed-plasma-condensatore-pirobalistico';
const variants=[family,family+'-rarity-e',family+'-rarity-l'];
const nominal=[[18,30,42],[43,71,100],[61,102,141]];
const other=who=>who==='A'?'B':'A';
function battle(who='A'){
 let b=createFleetNextBattle({shipA:'C01',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,
  newGeneratorCombat:true,strategicNoDeterioration:true,deckA:[],deckB:[],seed:291126,nowMs:0});
 for(const side of Object.values(b.sides)){
  side.hand=[];side.deck=Array(30).fill('energy-plasma');side.discard=[];
  side.ships[0].hp=side.ships[0].maxHp=5000;
 }
 if(who==='B')b=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},1000).battle;
 return b;
}
function fuel(side,ids){for(const id of ids)assert.ok(chargeElementalEnergy(side,'plasma',id));}
function shot(b,who,id,slot=0,order={}){
 if(slot===1)b.sides[who].machines.push({id:'occupied-slot',slot:0,hp:1,maxHp:1,power:0,deployedPly:-10,untilPly:99});
 b.sides[who].hand=[id];
 const result=resolvePreparedFleetTurn(b,who,{cards:[0],pass:true,...order},b.turnStartedAtMs+1000);
 assert.ok(result.ok,result.reason);
 return {...result,event:result.events.find(e=>e.kind==='weapon-designed-shot'&&e.cardId===id)};
}

test('Every rarity spends actual Fire charges, keeps its damage values and works in both slots and sides',()=>{
 const cases=[
  {ids:[],tier:0,left:0,discard:[]},
  {ids:['energy-plasma'],tier:1,left:0,discard:['energy-plasma']},
  {ids:['energy-plasma','energy-plasma'],tier:2,left:0,discard:['energy-plasma','energy-plasma']},
  {ids:['energy-plasma-r'],tier:2,left:0,discard:['energy-plasma-r']},
  {ids:['energy-plasma-e'],tier:2,left:1,discard:[]},
  {ids:['energy-plasma-l'],tier:2,left:2,discard:[]},
  {ids:['energy-plasma-r','energy-plasma-r'],tier:2,left:2,discard:['energy-plasma-r']}
 ];
 for(const [i,id]of variants.entries()){
  assert.deepEqual(WEAPON_NEAR_FINAL_BY_ID[id].effectSpec.weaponProfile.damages,nominal[i]);
  assert.equal(card(id).effectSpec.weaponProfile.energyCostPerTier,1);
  assert.equal(card(id).effectSpec.durationTurns,1);
  for(const who of ['A','B'])for(const slot of [0,1])for(const c of cases){
   const b=battle(who);fuel(b.sides[who],c.ids);
   const before=structuredClone(b),r=shot(b,who,id,slot),e=r.event,side=r.battle.sides[who];
   assert.ok(e,id);assert.equal(e.hitCount,1);assert.equal(e.machineSlot,slot);
   assert.equal(e.energyTier,c.tier);assert.equal(e.energyConsumed,c.tier);assert.equal(e.energySpent,c.tier);
   assert.equal(e.impacts[0].nominalDamage,card(id).effectSpec.weaponProfile.damages[c.tier]);
   assert.ok(e.actualDamage>0);assert.equal(chargedElementalEnergy(side,'plasma'),c.left);
   assert.deepEqual(side.discard.filter(id=>id.startsWith('energy-')),c.discard);
   assert.equal(e.energyContributions.reduce((n,c)=>n+c.consumed,0),c.tier);
   assert.equal(side.energyPile.reduce((n,c)=>n+(typeof c==='string'?1:c.remaining),0),c.left);
   assert.deepEqual(r.battle.sides[other(who)].energyPile,before.sides[other(who)].energyPile);
   assert.deepEqual(b.sides[who].energyPile,before.sides[who].energyPile,'The input battle is immutable');
  }
 }
});

test('Partial cards and mixed elements pay only the real Fire charges and report the exact cards consumed',()=>{
 const b=battle();fuel(b.sides.A,['energy-plasma-r','energy-plasma']);
 b.sides.A.energyPile[0].remaining=1;b.sides.A.elementalCharges.plasma=2;
 b.sides.A.energyPile.unshift({id:'energy-refrigerant-l',elementId:'refrigerant',remaining:4});
 b.sides.A.elementalCharges.refrigerant=4;
 const r=shot(b,'A',family),e=r.event;
 assert.equal(e.energyConsumed,2);
 assert.deepEqual(e.energyContributions.map(c=>({id:c.cardId,index:c.pileIndex,before:c.beforeCharges,after:c.afterCharges,spent:c.consumed,discarded:c.discarded})),[
  {id:'energy-plasma-r',index:1,before:1,after:0,spent:1,discarded:true},
  {id:'energy-plasma',index:2,before:1,after:0,spent:1,discarded:true}
 ]);
 assert.deepEqual(r.battle.sides.A.energyPile,[{id:'energy-refrigerant-l',elementId:'refrigerant',remaining:4}]);
 assert.equal(chargedElementalEnergy(r.battle.sides.A,'refrigerant'),4);
});

test('A defense blocks damage but does not refund the charge cost of a launched shot',()=>{
 for(const who of ['A','B'])for(const id of variants){
  const b=battle(who),enemy=b.sides[other(who)];fuel(b.sides[who],['energy-plasma-r']);
  enemy.defenses.push({id:'gen-227',source:'capacitor-defense',hidden:false,untilPly:99});
  enemy.protections.push({id:'gen-227',source:'capacitor-defense',kind:'protect',target:'part',partId:'weapons',remaining:1,untilPly:99});
  const r=shot(b,who,id);
  assert.equal(r.event.actualDamage,0);assert.equal(r.event.impacts[0].defenseBlocked,true);
  assert.equal(r.event.energyConsumed,2);assert.deepEqual(r.battle.sides[who].energyPile,[]);
  assert.ok(r.battle.sides[who].discard.includes('energy-plasma-r'));
 }
});

test('Disabled firing never consumes or discards fuel',()=>{
 for(const who of ['A','B'])for(const id of variants)for(const flag of ['fireBlocked','fireDisabledUntil']){
  const b=battle(who);fuel(b.sides[who],['energy-plasma-r']);
  b.sides[who][flag]=flag==='fireBlocked'?true:99;
  const r=shot(b,who,id);
  assert.equal(r.event?.energyConsumed||0,0);assert.equal(r.event?.actualDamage||0,0);
  assert.equal(chargedElementalEnergy(r.battle.sides[who],'plasma'),2);
  assert.deepEqual(r.battle.sides[who].energyPile,b.sides[who].energyPile);
  assert.equal(r.battle.sides[who].discard.includes('energy-plasma-r'),false);
 }
});

test('Two Capacitors share the real reserve instead of each using the same charges',()=>{
 const b=battle();fuel(b.sides.A,['energy-plasma-e']);b.sides.A.hand=[family,family];
 const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:true},1000);assert.ok(r.ok,r.reason);
 const shots=r.events.filter(e=>e.kind==='weapon-designed-shot'&&e.cardId===family);
 assert.deepEqual(shots.map(e=>e.energyConsumed),[2,1]);
 assert.deepEqual(shots.map(e=>e.impacts[0].nominalDamage),[42,30]);
 assert.equal(chargedElementalEnergy(r.battle.sides.A,'plasma'),0);
 assert.deepEqual(r.battle.sides.A.energyPile,[]);
 assert.equal(r.battle.sides.A.discard.filter(id=>id==='energy-plasma-e').length,1);
});

test('Energy played in the same turn can fund the Capacitor, regardless of card selection order',()=>{
 for(const ids of [[family,'energy-plasma-r'],['energy-plasma-r',family]]){
  const b=battle();b.sides.A.hand=ids;
  const r=resolvePreparedFleetTurn(b,'A',{cards:[0,1],pass:true},1000);assert.ok(r.ok,r.reason);
  const e=r.events.find(e=>e.cardId===family&&e.kind==='weapon-designed-shot');
  assert.equal(e.energyConsumed,2);assert.equal(e.impacts[0].nominalDamage,42);
  assert.deepEqual(r.battle.sides.A.energyPile,[]);
 }
});

test('Mounted damage preview counts charges, while the other energy-tier family keeps its existing rule',()=>{
 const b=battle();fuel(b.sides.A,['energy-plasma-r']);
 const def=card(family),m={id:'preview',sourceCardId:family,slot:0,hp:1,maxHp:1,deployedPly:0,
  weaponElementId:'plasma',damageMode:'designed-shot',weaponProfile:def.effectSpec.weaponProfile};
 b.sides.A.machines=[m];
 const full=projectMachineBerths(b.sides.A,[],b.ply)[0].nominalDamage;
 b.sides.A.energyPile[0].remaining=1;b.sides.A.elementalCharges.plasma=1;
 const middle=projectMachineBerths(b.sides.A,[],b.ply)[0].nominalDamage;
 assert.ok(full>middle,'One Rare Energy card must display the maximum charge tier');
 assert.equal(card('weapon-designed-refrigerant-ariete-fosse').effectSpec.weaponProfile.energyCostPerTier,undefined);
});

test('English and Italian descriptions use current damages and explain charges and exhausted cards',()=>{
 for(const id of variants)for(const locale of ['en','it']){
  const c=WEAPON_NEAR_FINAL_BY_ID[id],text=localizedCardText(c,locale);
  assert.ok(text.description.includes(c.effectSpec.weaponProfile.damages.join(' / ')));
  assert.match(text.description,locale==='en'?/spends 0 \/ 1 \/ 2 Fire Energy charges/:/0 \/ 1 \/ 2 cariche Energia Fuoco/);
  assert.match(text.description,locale==='en'?/Only exhausted cards are discarded/:/Solo le carte esaurite vanno negli scarti/);
 }
 assert.equal(cardTextRemainingEnergy(1,'en'),'1 charge remaining');
 assert.equal(cardTextRemainingEnergy(2,'it'),'2 cariche rimanenti');
});

function installed(b,id=family){
 const s=card(id).effectSpec;
 return {id:'installed-capacitor',sourceCardId:id,slot:0,hp:1,maxHp:1,power:1,
  deployedPly:b.ply,untilPly:b.ply+2,damageMode:'designed-shot',weaponElementId:'plasma',
  weaponProfile:structuredClone(s.weaponProfile)};
}
test('Locked, silenced or destroyed installed weapons do not spend charges',()=>{
 for(const mode of ['locked','disabled','silenced','destroyed']){
  const b=battle();fuel(b.sides.A,['energy-plasma-r']);const m=installed(b);b.sides.A.machines=[m];
  if(mode==='locked')b.sides.A.weaponSlotLocks={0:99};
  if(mode==='disabled')m.disabledUntilPly=99;
  if(mode==='silenced')m.jammedUntilPly=99;
  if(mode==='destroyed'){m.hp=0;m.destroyed=true;}
  const r=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},1000);assert.ok(r.ok,r.reason);
  assert.equal(r.events.some(e=>e.cardId===family&&e.energyConsumed>0),false,mode);
  assert.deepEqual(r.battle.sides.A.energyPile,b.sides.A.energyPile,mode);
  assert.equal(chargedElementalEnergy(r.battle.sides.A,'plasma'),2,mode);
 }
});
test('A previously saved Capacitor profile also adopts the approved cost',()=>{
 const b=battle();fuel(b.sides.A,['energy-plasma-r']);const m=installed(b);
 delete m.weaponProfile.energyCostPerTier;b.sides.A.machines=[m];
 const r=resolvePreparedFleetTurn(b,'A',{cards:[],pass:true},1000);assert.ok(r.ok,r.reason);
 const e=r.events.find(e=>e.cardId===family&&e.kind==='weapon-designed-shot');
 assert.equal(e.energyConsumed,2);assert.equal(e.impacts[0].nominalDamage,42);
 assert.equal(chargedElementalEnergy(r.battle.sides.A,'plasma'),0);
});
test('The reserved mothership attack cannot spend the charges already used by the Capacitor',()=>{
 const b=battle();fuel(b.sides.A,['energy-plasma','energy-plasma']);
 const r=shot(b,'A',family,0,{pass:false,activateElemental:true,targetKind:'part',targetId:'weapons',partId:'weapons'});
 assert.equal(r.event.energyConsumed,2);
 assert.equal(r.events.some(e=>e.kind==='generator-shot'),false);
 assert.ok(r.events.some(e=>e.kind==='generator-skip'&&e.reason==='charging'));
 assert.deepEqual(r.battle.sides.A.energyPile,[]);
});
test('The live review fixture uses real charge cards and each approved Robot Attack front',()=>{
 for(const id of variants)for(const [capacitorFuel,left]of [['none',0],['common',0],['rare',0],['epic',1],['legendary',2],['two-rare',2]]){
  let b=createMaglioReviewBattle({cardId:id,capacitorFuel,slot:1,nowMs:0});
  assert.equal(officialWeaponFacePath(id),`/assets/fleet-weapon-fronts/robot-attack/${id}.webp`,'The live fixture must use the prepared native HD front');
  for(const who of ['A','B']){
   assert.equal(b.sides[who].ships[0].id,'C01');
   b.sides[who].hand=[id];
   const r=resolvePreparedFleetTurn(b,who,{cards:[0],pass:true},b.turnStartedAtMs+1000);
   assert.ok(r.ok,r.reason);
   assert.equal(chargedElementalEnergy(r.battle.sides[who],'plasma'),left);
   b=r.battle;
  }
 }
});

