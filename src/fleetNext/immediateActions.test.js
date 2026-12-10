import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,playImmediateFleetCard,playFleetCharacter,resolveFleetNextTurn,autoImmediateFleetAction} from './combat.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';
import {characters} from './launchCharacters.js';
import {CURRENT_WEAPON_CARDS} from './weaponRarityEvolutions.js';
import {isImmediateFleetCard} from './combat.js';
const characterId=Object.values(characters).find(c=>c.n===11)?.id;
function setup(){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:HP_SYNC_RULESET,
 newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:[],supportRosterB:[],seed:4032});
 b.sides.A.hand=['strategy-01','energy-ionic','ET-PLASMA-ATT-C'];
 b.sides.A.deck=['strategy-01','energy-ionic','ET-PLASMA-ATT-C'];
 for(const side of Object.values(b.sides)){side.componentElapsedSeconds=0;side.componentTimers=Object.fromEntries(['weapons','command','bridge'].map(k=>[k,{running:true,initialSeconds:100,remainingSeconds:100,expired:false}]));} return b;
}
test('immediate action preserves deadline, ply and owner; newly drawn cards playable',()=>{
 let b=setup(),deadline=b.deadlineMs;
 const id=b.sides.A.hand[0];
 let r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);
 b=r.battle;
 assert.equal(b.turn,'A');assert.equal(b.ply,0);assert.equal(b.deadlineMs,deadline);
 assert.equal(b.sides.A.hand.length,4);assert.equal(b.sides.A.discard.filter(x=>x===id).length,1);
 assert.deepEqual(b.sides.A.sequentialPlayed,[id]);
 r=playImmediateFleetCard(b,'A',b.sides.A.hand.lastIndexOf('energy-ionic'),{},2000);
 assert.equal(r.ok,true,r.reason);
 assert.equal(r.battle.deadlineMs,deadline);
 assert.equal(r.battle.sides.A.energyPile.length,1);
});
test('no second terrain or fourth action and rejected action consumes no card',()=>{
 let b=setup();
 for(const id of ['strategy-01','energy-ionic','ET-PLASMA-ATT-C']){
  const r=playImmediateFleetCard(b,'A',b.sides.A.hand.indexOf(id),{},1000);
  assert.equal(r.ok,true,r.reason);b=r.battle;
 }
 const snapshot=JSON.stringify(b.sides.A.hand);
 const r=playImmediateFleetCard(b,'A',0,{},1100);
 assert.equal(r.ok,false);assert.equal(JSON.stringify(r.battle.sides.A.hand),snapshot);
});
test('Stratega di flotta → pesca due → gioca una carta appena pescata',()=>{
 assert.ok(characterId,'Stratega non presente');
 let b=setup();b.sides.A.hand=[characterId,'strategy-01'];
 b.sides.A.deck=['strategy-01','ET-PLASMA-ATT-C','energy-ionic'];
 b.sides.A.priority=['energy-ionic','ET-PLASMA-ATT-C'];
 let r=playFleetCharacter(b,'A',0,{},1000);assert.equal(r.ok,true);b=r.battle;
 r=playImmediateFleetCard(b,'A',0,{},1100);assert.equal(r.ok,true,r.reason);b=r.battle;
 assert.deepEqual(b.sides.A.hand,['energy-ionic','ET-PLASMA-ATT-C']);
 r=playImmediateFleetCard(b,'A',0,{},1200);assert.equal(r.ok,true,r.reason);b=r.battle;
 assert.equal(b.sides.A.energyPile.length,1);
 assert.equal(b.ply,0);
 assert.equal(playImmediateFleetCard(b,'A',0,{},1300).ok,false);
});
test('end of turn clears ledger, does not replay immediate strategy, and changes owner once',()=>{
 let b=setup();
 const r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);b=r.battle;
 b.sides.A.deck=Array(10).fill("energy-ionic");
 const n=b.sides.A.discard.filter(x=>x==='strategy-01').length;
 const done=resolveFleetNextTurn(b,'A',{cards:[],pass:true},2000);
 assert.equal(done.ok,true,done.reason);
 assert.equal(done.battle.turn,'B');assert.equal(done.battle.ply,1);
 assert.equal(done.battle.sides.A.sequentialPlayed,undefined);
 assert.equal(done.battle.sides.A.discard.filter(x=>x==='strategy-01').length,n);
});

test('strategy with multiple choices waits; unique choice resolves without confirmation',()=>{
 let b=setup();b.sides.A.hand=['strategy-02','energy-ionic','ET-PLASMA-ATT-C'];
 const before=[...b.sides.A.hand];
 let r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,false);assert.match(r.reason,/Scelta necessaria/);
 assert.deepEqual(r.battle.sides.A.hand,before);
 r=playImmediateFleetCard(b,'A',0,{strategyChoices:{'strategy-02':{discard:'energy-ionic'}}},1000);
 assert.equal(r.ok,true,r.reason);assert.ok(r.battle.sides.A.discard.includes('energy-ionic'));
 b=setup();b.sides.A.hand=['strategy-02','energy-ionic'];
 r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);assert.ok(r.battle.sides.A.discard.includes('energy-ionic'));
});

test('base Robot Attack fires immediately once and does not repeat at end of turn',()=>{
 let b=setup();b.sides.A.hand=['weapon-base-ionic-01'];
 const initial=b.sides.B.ships[0].hp;
 const r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);
 assert.ok(r.battle.sides.B.ships[0].hp<initial);
 assert.equal(r.events.filter(e=>e.kind==='weapon-base-shot').length,1);
 assert.equal(r.battle.turn,'A');assert.equal(r.battle.ply,0);
 const hp=r.battle.sides.B.ships[0].hp;
 const done=resolveFleetNextTurn(r.battle,'A',{cards:[],pass:true},2000);
 assert.equal(done.ok,true,done.reason);
 assert.equal(done.battle.sides.B.ships[0].hp,hp);
 assert.equal(done.events.filter(e=>e.kind==='weapon-base-shot').length,0);
});

test('AI recalculates the hand between individual actions',()=>{
 let b=setup();b.turn='B';[b.sides.A,b.sides.B]=[b.sides.B,b.sides.A];b.sides.B.hand=['strategy-01'];
 b.sides.B.deck=['energy-ionic','energy-ionic'];
 const first=autoImmediateFleetAction(b,'B',1000);
 assert.ok(first);assert.equal(first.battle.sides.B.hand.length,2);
 const second=autoImmediateFleetAction(first.battle,'B',2000);
 assert.ok(second);assert.equal(second.battle.turn,'B');
 assert.equal(second.battle.sides.B.energyPile.length,1);
});

test('current immediate Robot Attack catalog executes or enforces real prerequisites on A/B',()=>{
 const candidates=CURRENT_WEAPON_CARDS.filter(c=>isImmediateFleetCard(c.id));
 assert.equal(candidates.length,310);
 for(const c of candidates)for(const who of ['A','B']){
  let b=setup();b.turn=who;
  b.sides[who].hand=[c.id];b.sides[who].deck=Array(10).fill('energy-ionic');
  const result=playImmediateFleetCard(b,who,0,{nextEclipseTurn:2,weaponFreezeSlot:0},1000);
  if(!result.ok){
   assert.match(result.reason,/Serve Cannone Binario|richiede Cannone di Bassa Marea|richiede un Personaggio attivo|Serve Boato Cosmico|Giocabile soltanto al terzo turno/,c.id);
   assert.equal(result.battle.sides[who].hand[0],c.id);
   continue;
  }
  assert.equal(result.battle.ply,b.ply,c.id);
  assert.equal(result.battle.deadlineMs,b.deadlineMs,c.id);
  assert.ok(result.events.some(e=>e.kind==='machine-deploy'&&e.cardId===c.id),c.id);
  const done=resolveFleetNextTurn(result.battle,who,{cards:[],pass:true},2000);
  assert.equal(done.ok,true,c.id+': '+done.reason);
  if(!result.events.some(e=>e.kind==='weapon-pending'))assert.ok(!done.events.some(e=>['weapon-base-shot','weapon-cryo-shot','weapon-multi-shot','weapon-designed-shot','weapon-provisional-shot','next-weapon-shot'].includes(e.kind)&&e.cardId===c.id),c.id);
 }
});

test('strategy 40 takes effect immediately and permits extra actions in the same turn',()=>{
 let b=setup();b.sides.A.hand=['strategy-40','energy-ionic','energy-ionic','energy-ionic','energy-ionic'];
 for(let i=0;i<5;i++){
  const r=playImmediateFleetCard(b,'A',0,{},1000+i);
  assert.equal(r.ok,true,r.reason);b=r.battle;
 }
 assert.equal(b.sides.A.sequentialPlayed.length,5);
 const done=resolveFleetNextTurn(b,'A',{cards:[],pass:true},2000);
 assert.equal(done.ok,true);assert.equal(done.battle.sides.A.sequentialPlayed,undefined);
});
test('choice strategies preview exact draws, compatible pairs and distinct discard copies',()=>{
 let b=setup();b.sides.A.hand=['strategy-05'];b.sides.A.deck=['energy-ionic','strategy-01','ET-PLASMA-ATT-C'];
 let r=playImmediateFleetCard(b,'A',0,{},1000);assert.equal(r.ok,false);
 r=playImmediateFleetCard(b,'A',0,{strategyChoices:{'strategy-05':{index:1}}},1000);
 assert.equal(r.ok,true,r.reason);assert.deepEqual(r.battle.sides.A.hand,['energy-ionic','ET-PLASMA-ATT-C']);
 b=setup();b.sides.A.hand=['strategy-22'];b.sides.A.deck=['weapon-base-ionic-01','energy-ionic','energy-plasma'];
 r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);assert.deepEqual(r.battle.sides.A.hand,['weapon-base-ionic-01','energy-ionic']);
 b=setup();b.sides.A.hand=['strategy-23'];b.sides.A.discard=['energy-ionic','ET-PLASMA-ATT-C'];
 r=playImmediateFleetCard(b,'A',0,{strategyChoices:{'strategy-23':{pick:'energy-ionic',second:'energy-ionic'}}},1000);
 assert.equal(r.ok,false);assert.equal(r.battle.sides.A.discard.length,2);
 r=playImmediateFleetCard(b,'A',0,{strategyChoices:{'strategy-23':{pick:'energy-ionic'}}},1000);
 assert.equal(r.ok,true,r.reason);assert.deepEqual(r.battle.sides.A.hand,['energy-ionic','ET-PLASMA-ATT-C']);
});
test('strategy 32 reveals and resolves every current Robot Attack without a second turn',()=>{
 for(const c of CURRENT_WEAPON_CARDS){
  let b=setup();b.sides.A.hand=['strategy-32'];
  b.sides.A.deck=['energy-ionic',c.id,'strategy-01','strategy-07','strategy-28'];
  const r=playImmediateFleetCard(b,'A',0,{},1000);
  assert.equal(r.ok,true,c.id);
  assert.equal(r.battle.ply,b.ply,c.id);
  assert.equal(r.battle.deadlineMs,b.deadlineMs,c.id);
  assert.ok(!r.battle.sides.A.machines.some(m=>m.strategyVirtual),c.id);
  assert.ok(r.battle.sides.A.discard.includes(c.id),c.id);
  assert.ok(!r.battle.sides.A.nextEclipsePending,c.id);
  assert.ok(r.events.some(e=>e.cardId===c.id&&e.actualDamage>0),c.id);
 }
});
test('strategy 32 does not re-fire a virtual Robot Attack blocked by a Counter',()=>{
 let b=setup();b.sides.A.hand=['strategy-32'];
 b.sides.A.deck=['energy-ionic','weapon-base-ionic-01','strategy-01','strategy-07','strategy-28'];
 b.sides.B.defenses=[{id:'counter-d11-l',source:'test-deflect',counterFamily:'D11',threshold:100000,untilPly:4,activatedPly:-1}];
 const hp=b.sides.B.ships[0].hp;
 const r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);
 assert.equal(r.battle.sides.B.ships[0].hp,hp);
 assert.equal(r.events.filter(e=>e.kind==='weapon-base-shot').length,1);
 assert.equal(r.events.filter(e=>e.kind==='strategy-weapon-shot').length,0);
 assert.ok(!r.battle.sides.A.machines.some(m=>m.strategyVirtual));
});
test('all general characters install immediately or request a genuine initial choice',async()=>{
 const {playImmediateFleetCharacter,characterInitialChoices}=await import('./combat.js');
 for(const def of Object.values(characters).filter(c=>c.n<=14))for(const who of ['A','B']){
  let b=setup();b.turn=who;b.sides[who].hand=[def.id];
  let choice={};
  for(const key of characterInitialChoices(b,who,def.id,choice).map(p=>p.key)){
   const p=characterInitialChoices(b,who,def.id,choice).find(p=>p.key===key);
   if(p)choice[key]=p.values[0];
  }
  const r=playImmediateFleetCharacter(b,who,0,{character:choice},1000);
  assert.equal(r.ok,true,def.id+': '+r.reason);
  assert.equal(r.battle.deadlineMs,b.deadlineMs);
  assert.equal(r.battle.turn,who);
  assert.equal(r.battle.sides[who].characterPlayed,def.id);
 }
});
test('all 40 Energy and 120 Terrain cards commit without switching player or resetting timer',async()=>{
 const {ENERGY_CARDS,ELEMENTAL_TERRAIN_CARDS,SHIP_CONFIGS}=await import('./rules.js');
 const {activeFleetElements}=await import('./elementalAffinities.js');
 for(const def of [...ENERGY_CARDS,...ELEMENTAL_TERRAIN_CARDS])for(const who of ['A','B']){
  const energy=def.effectSpec.type==='energy';
  const ship=energy?Object.keys(SHIP_CONFIGS).find(id=>activeFleetElements(id,99).includes(def.elementId)):null;
  let b=setup();b.turn=who;
  if(energy&&ship){b.sides[who].ships[0].id=ship;b.sides[who].ships[0].level=99;}
  b.sides[who].hand=[def.id];
  const r=playImmediateFleetCard(b,who,0,{},1000);
  if(energy&&!ship){assert.equal(r.ok,false,def.id);continue;}
  assert.equal(r.ok,true,def.id+' '+who+': '+r.reason);
  assert.equal(r.battle.deadlineMs,b.deadlineMs);
  assert.equal(r.battle.turn,who);
  if(energy)assert.equal((r.battle.sides[who].energyPile[0].id||r.battle.sides[who].energyPile[0]),def.id);
  else assert.equal(r.battle.terrain.cardId,def.id);
 }
});
test('turn-dependent effects are prepared instantly and resolve only when the count or combination is known',()=>{
 const solar='weapon-design-20261126-radiant-concentrazione-solare';
 let b=setup();b.sides.A.hand=[solar,'energy-ionic','ET-PLASMA-ATT-C'];
 let r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,true,r.reason);assert.ok(r.events.some(e=>e.kind==='weapon-pending'));
 assert.ok(!r.events.some(e=>e.kind==='next-weapon-shot'));
 b=r.battle;
 for(const id of ['energy-ionic','ET-PLASMA-ATT-C']){r=playImmediateFleetCard(b,'A',b.sides.A.hand.indexOf(id),{},1100);assert.equal(r.ok,true,r.reason);b=r.battle;}
 r=resolveFleetNextTurn(b,'A',{cards:[],pass:true},2000);
 assert.equal(r.ok,true,r.reason);
 const hits=r.events.filter(e=>e.kind==='next-weapon-shot'&&e.cardId===solar);
 assert.equal(hits.length,1);assert.equal(hits[0].impacts[0].nominalDamage,60);
 const rock='weapon-design-20261126-mineral-macigni-tettonici',collector='weapon-design-20261126-mineral-collettore-frammenti';
 b=setup();b.sides.B.ships[0].hp=b.sides.B.ships[0].maxHp=1000;b.sides.A.hand=[rock,collector];
 for(const id of [rock,collector]){r=playImmediateFleetCard(b,'A',b.sides.A.hand.indexOf(id),{},1000);assert.equal(r.ok,true,r.reason);b=r.battle;}
 r=resolveFleetNextTurn(b,'A',{cards:[],pass:true},2000);
 assert.ok(r.events.some(e=>e.kind==='next-weapon-fragments-caught'));
 assert.equal(r.events.filter(e=>e.kind==='next-weapon-shot'&&e.cardId===rock).length,1);
 assert.equal(r.events.filter(e=>e.kind==='next-weapon-shot'&&e.cardId===collector).length,1);
});
test('support fusion commits immediately in slot prepared before battle',async()=>{
 const {FUSION_CARD_ID,fusionPairId}=await import('./fusionShipCards.js');
 const {supportModelIdFor}=await import('./supportCatalog.js');
 const roster=['N00','C03'].map((m,slot)=>({id:supportModelIdFor(m),instanceId:'test'+slot,slot,rarita:'Leggendaria',level:1}));
 const pairId=fusionPairId('C03','C01'),plan={slot:1,instanceId:'test1',primary:'C03',donor:'C01',pairId};
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:roster,supportRosterB:roster,preparedFusionsA:[plan],preparedFusionsB:[plan],fusionUnlockedA:['C03','C01'],fusionUnlockedB:['C03','C01'],seed:4032});
 for(const who of ['A','B']){const state=structuredClone(b);state.turn=who;state.sides[who].hand=[FUSION_CARD_ID,pairId];const r=playImmediateFleetCard(state,who,0,{},1000);assert.ok(r.ok,r.reason);assert.equal(r.battle.turn,who);assert.equal(r.battle.deadlineMs,state.deadlineMs);assert.ok(r.battle.sides[who].escorts.find(e=>e.slot===1)?.fused);assert.equal(r.battle.sides[who].escorts.find(e=>e.slot===0)?.fused,false);}
});
test('every active system Strategy commits immediately; field reset does not undo resolved damage',async()=>{
 const {NEXT_COMMON_CARDS}=await import('./rules.js');
 const {supportModelIdFor}=await import('./supportCatalog.js');
 const roster=['N00','C03'].map((m,slot)=>({id:supportModelIdFor(m),instanceId:'test'+slot,slot,rarita:'Leggendaria',level:1}));
 for(const def of NEXT_COMMON_CARDS)for(const who of ['A','B']){
  let b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:roster,supportRosterB:roster,seed:4032});
  b.turn=who;b.sides[who].hand=[def.id];
  const hp=b.sides.A.ships[0].hp;
  const r=playImmediateFleetCard(b,who,0,{},1000);
  if(!r.ok){assert.match(r.reason,/non è presente sulla nave/,def.id);continue;}
  assert.equal(r.battle.turn,who,def.id);assert.equal(r.battle.deadlineMs,b.deadlineMs,def.id);
  if(def.effectSpec.type==='fieldReset'){assert.equal(r.battle.sides.A.ships[0].hp,hp);assert.ok(r.events.some(e=>e.kind==='field-reset'));}
 }
});
test('ordinary Robot Attack waits only for a genuine target and timeout never consumes it',async()=>{
 const {supportModelIdFor}=await import('./supportCatalog.js');
 const {timeoutFleetTurn}=await import('./combat.js');
 const roster=['N00','C03'].map((m,slot)=>({id:supportModelIdFor(m),instanceId:'test'+slot,slot,rarita:'Leggendaria',level:1}));
 let b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:[],supportRosterB:roster,seed:4032});
 b.sides.A.hand=['weapon-base-ionic-01'];b.sides.A.deck=Array(10).fill('energy-ionic');
 let r=playImmediateFleetCard(b,'A',0,{},1000);
 assert.equal(r.ok,false);assert.match(r.reason,/Scegli un bersaglio/);
 assert.equal(r.battle.sides.A.hand[0],'weapon-base-ionic-01');
 const target=b.sides.B.escorts[1];
 r=playImmediateFleetCard(b,'A',0,{targetKind:'escort',targetId:target.id},1000);
 assert.equal(r.ok,true,r.reason);assert.ok(r.battle.sides.B.escorts[1].hp<target.hp);
 const late=playImmediateFleetCard(b,'A',0,{targetKind:'escort',targetId:target.id},b.deadlineMs);
 assert.equal(late.ok,false);assert.equal(late.battle.sides.A.hand[0],'weapon-base-ionic-01');
 const timeout=timeoutFleetTurn(b,b.deadlineMs,{cards:[],pass:true});
 assert.equal(timeout.ok,true);assert.equal(timeout.battle.turn,'B');
 assert.ok(timeout.battle.sides.A.hand.includes('weapon-base-ionic-01'));
});
