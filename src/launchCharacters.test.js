import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {characters,crew,bosses,activeNumber,characterByNumber as by,supportFactor} from './fleetNext/launchCharacters.js';
import {beforeAttacks,characterDamage,defenseFactor,installCharacter,recover,hiddenMother,chaosOptions,turnLimit} from './fleetNext/characterEffects.js';
import {createFleetNextBattle,resolveFleetNextTurn,resolvePreparedFleetTurn,autoFleetTurn,playFleetCharacter} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {validateEffectSpec,describeEffect} from './fleetNext/simpleEffects.js';
import {chargeElementalEnergy,spendElementalEnergy} from './fleetNext/elementalAbilities.js';
import {generatorAttackPreview,commitGeneratorFiring} from './fleetNext/motherGeneratorBalance.js';
import {cardCopyLimit,cardFacePath} from './fleetNext/rules.js';
import {normalizeFleetInventory,readFleetInventory} from './fleetNext/collection.js';
import {buyNextCommonCard,buildNextBaseDeck} from './fleetNext/nextDeckLoadout.js';
import {claimBossCharacterFromVictory} from './bossCharacterRewards.js';
import {suspendZone} from './fleetNext/fieldRemoval.js';
const E='energy-ionic',S='strategy-01';
function game(extra={}){
 return createFleetNextBattle({shipA:'N00',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:[],deckB:[],supportRosterA:[],supportRosterB:[],
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0,...extra});
}
function play(b,n,o={}){
 const i=b.sides.A.hand.push(by[n].id)-1;
 const r=playFleetCharacter(b,'A',i,o,10+b.ply*100);
 assert.ok(r.ok,n);assert.equal(r.battle.deadlineMs,b.deadlineMs);return r.battle;
}
function next(b,order={}){
 const r=resolveFleetNextTurn(b,b.turn,{cards:[],pass:true,...order},100*(1+b.ply));
 assert.ok(r.ok,r.reason);return r.battle;
}
test('14 crew, only 12 earned trophies, legacy save preserved',()=>{
 assert.equal(Object.keys(crew).length,14);assert.equal(Object.keys(bosses).length,12);
 let inventory=normalizeFleetInventory({schema:4,owned:{'gen-216':2},credits:1e5});
 assert.equal(inventory.retiredOwned['gen-216'],2);
 for(const d of Object.values(crew)){
  const r=buyNextCommonCard(inventory,d.id);assert.ok(r.ok);inventory=r.inventory;
 }
 const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
 for(const d of Object.values(bosses)){
  assert.equal(cardCopyLimit(d.id),1);
  assert.equal(buyNextCommonCard(inventory,d.id).ok,false);
  const input={winner:'player',mode:'campaign',sectorNumber:d.sector,bossPlanetId:d.planetId};
  assert.equal(claimBossCharacterFromVictory({...input,winner:'enemy'},storage).granted,false);
  assert.equal(claimBossCharacterFromVictory(input,storage).type,d.id);
  assert.equal(claimBossCharacterFromVictory(input,storage).granted,false);
  assert.equal(readFleetInventory(storage).owned[d.id],1);
  inventory.owned[d.id]=1;
 }
 const ids=Object.keys(characters);
 assert.deepEqual(buildNextBaseDeck(inventory,'N00',1,ids).baseDeck,ids);
});
for(const d of Object.values(characters))test('art, play, duration and slot '+d.id,()=>{
 assert.equal(validateEffectSpec(d.effectSpec),null);
 assert.equal(describeEffect(d),d.effetto);
 for(const suffix of ['','-en','-it']){
  const name=String(d.n).padStart(2,'0')+suffix+'.webp';
  assert.equal(readFileSync(new URL('../public/assets/launch-characters/'+name,import.meta.url)).toString('ascii',8,12),'WEBP');
 }
 assert.ok(cardFacePath(d.id).includes('launch-characters'));
 let b=game({deckA:[d.id]});b.sides.A.deck=Array(40).fill(E);
 b=next(b,{cards:[0]});assert.equal(activeNumber(b.sides.A),d.turns?d.n:0);
 if(d.turns)assert.equal(b.sides.A.commander.untilPly,2*d.turns);
 for(let i=1;i<2*d.turns;i++)b=next(b);
 assert.equal(b.sides.A.commander,null);
 assert.ok(b.sides.A.discard.includes(d.id));
});
test('manual immediate recovery and replacement preserve play counts',()=>{
 let b=game();b.sides.A.discard=[S];b=play(b,5,{strategy:S});
 assert.ok(b.sides.A.hand.includes(S));assert.equal(turnLimit(b.sides.A),2);
 b=next(next(b));b=play(b,1);b=next(next(b));b=play(b,8);
 assert.equal(activeNumber(b.sides.A),8);assert.ok(b.sides.A.discard.includes(by[1].id));
});
test('component recovery persists and each wreck can be used only once',()=>{
 let b=game();const s=b.sides.A;s.escorts=[{id:'wreck',slot:0,hp:0,destroyed:true}];
 s.componentTimers.weapons.remainingSeconds=70;
 installCharacter(b,'A',by[6].id,{part:'weapons'});
 assert.equal(s.componentTimers.weapons.remainingSeconds,90);
 installCharacter(b,'A',by[6].id,{part:'weapons'});
 assert.equal(s.componentTimers.weapons.remainingSeconds,90);
 installCharacter(b,'A',by[3].id,{part:'weapons',donor:'command'});
 assert.equal(s.componentTimers.weapons.remainingSeconds,285);
 assert.equal(s.componentTimers.command.expired,true);
 installCharacter(b,'A',by[2].id,{part:'command'});
 assert.equal(s.componentTimers.command.remainingSeconds,15);
 s.escorts=[];b=next(b);
 assert.equal(b.sides.A.componentTimers.weapons.remainingSeconds,285-b.strategicSecondsPerTurn);
});
test('master converts, recharges once, then pays half price',()=>{
 const b=play(game(),14),s=b.sides.A;
 for(let i=0;i<3;i++)chargeElementalEnergy(s,'ionic',E,{allowAnyElement:true});
 beforeAttacks(b,'A',{character:{pay:0,convert:1,element:'plasma'}},[]);
 assert.equal(s.elementalCharges.plasma,1);
 assert.ok(spendElementalEnergy(s,'plasma',1));assert.equal(s.energyPile.length,2);
 assert.ok(spendElementalEnergy(s,'plasma',1));assert.equal(s.energyPile.length,1);
 const p=generatorAttackPreview(s,true);assert.equal(p.physicalCardsCost,1);
 assert.ok(commitGeneratorFiring(s,p));assert.equal(s.energyPile.length,0);
});
test('strategist uses saved order immediately, skips missing cards and does not draw',()=>{
 let b=game({priorityA:['missing',S,E]});b.sides.A.deck=[E,E,S];
 b=play(b,11);assert.deepEqual(b.sides.A.deck,[S,E,E]);assert.equal(b.sides.A.hand.length,0);
});
test('Tavren pays for play four, Irelvo does not',()=>{
 for(const n of [34,42]){
  let b=game();b.sides.A.hand=[E,E,E,S];b.sides.A.deck=Array(8).fill(E);
  b=play(b,n);const o={cards:[0,1,2],character:{sacrifice:S}};
  assert.equal(turnLimit(b.sides.A,[E,E,E],o),3);
  b=next(b,o);assert.equal(b.sides.A.discard.includes(S),n===34);
 }
});
test('Vamor recycles own discards and boosts exactly one Mother hit',()=>{
 const b=play(game(),40),s=b.sides.A,foe=b.sides.B;
 s.discard=[E,S,E];beforeAttacks(b,'A',{character:{recycle:true}},[]);
 assert.deepEqual(s.deck.slice(-3),[E,S,E]);
 const hit=mother=>characterDamage(b,{who:'A',counterMotherShot:mother},foe,100);
 assert.equal(hit(false),100);assert.equal(hit(true),120);assert.equal(hit(true),100);
});
test('Hydra and Odelio recover once per lost support',()=>{
 for(const n of [38,41]){
  const b=game(),s=b.sides.A;
  s.escorts=[0,1].map(slot=>({id:'x'+slot,slot,hp:0,destroyed:true}));
  s.discard=Array(10).fill(E);
  installCharacter(b,'A',by[n].id);recover(b,'A',{},[]);
  assert.equal(s.hand.length,n===38?4:6);
  assert.equal(hiddenMother(s),n===38);
  if(n===41){s.commander.step=5;assert.equal(defenseFactor(s),.8);}
 }
});
test('fixed Boss suspension, AI turns and no consecutive Chaos repeats',()=>{
 for(const d of Object.values(bosses)){
  let b=game({mode:'campaign',bossId:d.planetId,deckB:[E,E,E,E],deckA:[E,E,E,E]});
  assert.equal(b.sides.B.commander.id,d.id);const until=b.sides.B.commander.untilPly;
  suspendZone(b,'A','character',4);
  assert.equal(activeNumber(b.sides.B),0);

  for(let i=0;i<8&&b.phase==='playing';i++){
   const last=b.sides.B.commander?.lastChaos;
   const r=resolvePreparedFleetTurn(b,b.turn,autoFleetTurn(b,b.turn),100*(1+b.ply));
   assert.ok(r.ok,r.reason);b=r.battle;
   if(Number(d.planetId)===1&&b.ply>=until)assert.equal(b.sides.B.commander,null);else assert.equal(b.sides.B.commander.id,d.id);
   if(b.turn==='A'&&b.sides.A.chaos)assert.notEqual(b.sides.A.chaos.id,last);
  }
 }
});
test('real Generator resolution applies modifiers, cooldown and recharge',()=>{
 function shoot(n){
  const b=game(),s=b.sides.A;s.hand=n?[by[n].id]:[];
  s.discard=Array(3).fill(E);
  for(let i=0;i<(n===8?1:2);i++)chargeElementalEnergy(s,'ionic',E,{allowAnyElement:true});
  const r=resolveFleetNextTurn(b,'A',{partId:'weapons',cards:n?[0]:[],activateElemental:true,character:{recycle:true}},100);
  assert.ok(r.ok,r.reason);return r;
 }
 const plain=shoot(0),hp=plain.shot.damage;
 assert.ok(hp>0);assert.equal(shoot(8).shot.damage,hp);
 assert.equal(shoot(9).battle.sides.A.energyPile.length,1);
 assert.equal(shoot(36).battle.sides.A.generatorReadyAtTurn,plain.battle.sides.A.generatorReadyAtTurn-1);
 assert.equal(shoot(37).shot.damage,Math.round(hp*1.05));
 assert.equal(shoot(40).shot.damage,Math.round(hp*1.2));
});
test('healers target live units and coordinator stops at support loss',()=>{
 const b=game(),s=b.sides.A,m=s.ships[0];
 m.hp=Math.floor(m.maxHp/2);
 const bank=[0,1].map(slot=>({id:'s'+slot,slot,hp:10,maxHp:100}));
 s.escorts=bank;
 installCharacter(b,'A',by[10].id);assert.equal(supportFactor(s),1.25);
 bank[1].hp=0;recover(b,'A',{},[]);bank[1].hp=10;assert.equal(supportFactor(s),1);
 installCharacter(b,'A',by[31].id);beforeAttacks(b,'A',{character:{heal:bank[1].id}},[]);
 assert.deepEqual(bank.map(x=>x.hp),[10,15]);
 installCharacter(b,'A',by[41].id);beforeAttacks(b,'A',{character:{heal:bank[0].id,heal2:bank[1].id}},[]);
 assert.deepEqual(bank.map(x=>x.hp),[15,20]);
});
test('shield operator adds two plies only to the first temporary defense',()=>{
 let b=play(game(),4);b.sides.A.hand=['counter-d06-c'];
 b=next(b,{cards:[0]});assert.equal(b.sides.A.defenses[0].untilPly,8);
 assert.equal(b.sides.A.commander.extended,true);
});
test('the launch starter can heal, and a dead bridge prevents play',()=>{
 let b=game();const m=b.sides.A.ships[0];m.hp=100;
 b=next(play(b,1));assert.equal(b.sides.A.ships[0].hp,100+Math.round(m.maxHp*.03));
 b=next(b);b.sides.A.hand=[by[2].id];b.sides.A.componentTimers.bridge.expired=true;
 assert.equal(playFleetCharacter(b,'A',0,{},300).ok,false);
});
