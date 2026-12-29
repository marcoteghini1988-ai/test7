import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,playImmediateFleetCard,resolveFleetNextTurn,availableFleetTargets,validateFleetTurn} from './combat.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';
import {EXPANSION_WEAPON_CARDS,EXPANSION_WEAPON_BY_ID} from './robotExpansionCatalog.js';
import {supportModelIdFor} from './supportCatalog.js';
const roster=['N00','C03'].map((m,slot)=>({id:supportModelIdFor(m),instanceId:'test'+slot,slot,rarita:'Leggendaria',level:1}));
function fixture(def,supported=false,flag=true){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',ruleset:HP_SYNC_RULESET,robotExpansionReview:flag,robotAttackOverhaul:true,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:supported?roster:[],supportRosterB:supported?roster:[],seed:4032});
 const side=b.sides.A;
 side.hand=[def.id];side.deck=['energy-ionic'];side.elementalCharges={[def.elementId]:30};
 for(const s of Object.values(b.sides)){
  s.ships[0].hp=s.ships[0].maxHp=10000;
  for(const t of s.escorts)t.hp=t.maxHp=10000;
  s.componentElapsedSeconds=0;s.componentTimers=Object.fromEntries(['weapons','command','bridge'].map(k=>[k,{running:true,initialSeconds:100,remainingSeconds:100,expired:false}]));
 }
 return b;
}
function orderFor(b,d,extras={}){
 const t=availableFleetTargets(b.sides.B,b.ply).find(t=>!t.blocked&&(t.kind==='part'||t.kind==='escort'));
 return {targetKind:t.kind,targetId:t.id,expansionChoices:{[d.id]:{distribution:'same',optionalEnergy:true,supportId:b.sides.A.escorts[0]?.id}},...extras};
}
const volley=(events,id)=>events.filter(e=>e.kind==='weapon-designed-shot'&&e.cardId===id);
const packets=(events,id)=>volley(events,id).flatMap(e=>e.impacts||[]);
function endTurn(b,order={}){
 const r=resolveFleetNextTurn(b,b.turn,{cards:[],pass:true,...order},b.turnStartedAtMs+1000);
 assert.equal(r.ok,true,r.reason);return r;
}
test('all 554 approved editions through native immediate and complete turn transactions, fixed duration and damage cap',()=>{
 const stats={scenarios:0,valid:0,legalityRejects:0,packets:0,closedTurns:0},covered=new Set();
 for(const def of EXPANSION_WEAPON_CARDS)for(const supported of [false,true]){
  const b=fixture(def,supported),order=orderFor(b,def);
  stats.scenarios++;
  let r=playImmediateFleetCard(b,'A',0,order,1000);
  if(!r.ok){assert.match(r.reason,/Bersaglio Robot Attack non disponibile/);stats.legalityRejects++;continue;}
  stats.valid++;covered.add(def.id);
  const duration=def.effectSpec.durationTurns,m=r.battle.sides.A.machines.find(m=>m.sourceCardId===def.id);
  assert.ok(m,def.id);assert.equal(m.untilPly,2*duration,def.id);
  const es=[...r.events];let next=r.battle;
  for(let n=0;n<duration*2;n++){r=endTurn(next,order);next=r.battle;es.push(...r.events);stats.closedTurns++;}
  const ps=packets(es,def.id);stats.packets+=ps.length;
  assert.ok(ps.reduce((n,x)=>n+x.nominalDamage,0)<=def.expansionRecipe.maxNominalDamageLifetime,def.id);
  const stages=volley(es,def.id);
  assert.equal(new Set(stages.map(e=>e.ply)).size,stages.length,def.id+' repeated stage');
  assert.ok(stages.every(e=>e.ply%2===0&&e.expansionTurn===e.ply/2+1&&e.expansionTurn<=duration));
  assert.ok(ps.every(p=>p.projectileEmitted&&p.nominalDamage>0&&p.actualDamage>=0&&['part','escort'].includes(p.targetKind)));
  assert.equal(next.sides.A.machines.some(m=>m.sourceCardId===def.id),false,def.id+' expired');
 }
 assert.equal(covered.size,554);console.log(stats);
});
test('all fixture-only card editions reject without explicit opt-in and preserve original hand/energy',()=>{
 for(const def of EXPANSION_WEAPON_CARDS){
  const b=fixture(def,false,false),order=orderFor(b,def),before=JSON.stringify(b.sides.A);
  const r=playImmediateFleetCard(b,'A',0,order,1000);assert.equal(r.ok,false,def.id);
  assert.equal(JSON.stringify(b.sides.A),before);
  assert.match(validateFleetTurn(b,'A',{cards:[0],pass:true,...order}),/collaudo privato|Bersaglio/);
 }
});
test('placement cost fails with no energy, spends physical charge once and leaves exact stage duration',()=>{
 const id='draft-ghiaccio-base-14',d=EXPANSION_WEAPON_BY_ID[id],b=fixture(d);
 b.sides.A.elementalCharges={};let r=playImmediateFleetCard(b,'A',0,orderFor(b,d),1000);
 assert.equal(r.ok,false);
 b.sides.A.elementalCharges={[d.elementId]:1};b.sides.A.energyPile=['energy-'+d.elementId];
 r=playImmediateFleetCard(b,'A',0,orderFor(b,d),1000);
 assert.equal(r.ok,true,r.reason);assert.equal(r.battle.sides.A.elementalCharges[d.elementId]||0,0);
 assert.equal(r.battle.sides.A.energyPile.length,0);assert.ok(r.battle.sides.A.discard.includes('energy-'+d.elementId));
 assert.deepEqual(packets(r.events,id).map(p=>p.nominalDamage),[16,16,16]);
 assert.equal(new Set(packets(r.events,id).map(p=>p.groupId)).size,1);
});
test('charging-only first and third turn, then exact remembered target and damage on second/fourth own turns',()=>{
 const id='draft-ghiaccio-base-21',d=EXPANSION_WEAPON_BY_ID[id],b=fixture(d,true);
 const order=orderFor(b,d);const r=playImmediateFleetCard(b,'A',0,order,1000);assert.equal(r.ok,true,r.reason);
 const all=[...r.events];let next=r.battle;const chosen=order.targetId;
 const second=b.sides.B.escorts[1].id;
 for(let n=0;n<8;n++){const q=endTurn(next,{targetKind:'escort',targetId:second});all.push(...q.events);next=q.battle;}
 assert.deepEqual(volley(all,id).filter(v=>v.projectileEmitted).map(v=>[v.expansionTurn,v.impacts[0].targetId,v.impacts[0].nominalDamage]),[[2,chosen,80],[4,chosen,55]]);
});
test('Ventaglio requires player choice; same and distinct route separate real contacts',()=>{
 const id='draft-terra-ventaglio-arenaria',d=EXPANSION_WEAPON_BY_ID[id],b=fixture(d,true),base=orderFor(b,d);
 assert.equal(playImmediateFleetCard(b,'A',0,{...base,expansionChoices:{}},1000).ok,false);
 for(const choice of ['same','distinct']){
  const r=playImmediateFleetCard(b,'A',0,{...base,expansionChoices:{[id]:{distribution:choice}}},1000);assert.equal(r.ok,true,r.reason);
  const ps=packets(r.events,id);assert.equal(ps.length,2);assert.equal(new Set(ps.map(p=>p.targetId)).size,choice==='same'?1:2);
 }
});
test('new physical energy rule never fires from only previously stored charges; can fire once when new Energy played',()=>{
 const id='draft-fulmine-base-17',d=EXPANSION_WEAPON_BY_ID[id],b=fixture(d,true);
 b.sides.A.hand=['energy-ionic',id];const order=orderFor(b,d);
 const noFresh=playImmediateFleetCard(b,'A',1,order,1000);assert.equal(noFresh.ok,true,noFresh.reason);assert.equal(packets(noFresh.events,id).length,0);
 const fresh=playImmediateFleetCard(b,'A',0,{},1000);assert.equal(fresh.ok,true,fresh.reason);
 const fired=playImmediateFleetCard(fresh.battle,'A',fresh.battle.sides.A.hand.indexOf(id),order,2000);assert.equal(fired.ok,true,fired.reason);
 assert.equal(packets(fired.events,id).length,2);
 const closed=endTurn(fired.battle,order);assert.equal(packets(closed.events,id).length,0);
});
test('all 554 editions on actual B-side turn with/without Supports, independent of legacy timing flag',()=>{
 const covered=new Set(),stats={scenarios:0,valid:0,legalityRejects:0,packets:0,closedTurns:0};
 for(const d of EXPANSION_WEAPON_CARDS)for(const supported of [false,true]){
  let b=fixture(d,supported);
  // Real A turn ends before B enters, do not synthesize a ply or bypass turn logic.
  b.sides.A.hand=['energy-ionic'];b.sides.A.elementalCharges={};b=endTurn(b).battle;
  const start=b.ply;assert.equal(b.turn,'B');
  b.robotAttackOverhaul=supported;
  b.sides.B.hand=[d.id];b.sides.B.elementalCharges={[d.elementId]:30};
  const target=availableFleetTargets(b.sides.A,b.ply).find(t=>!t.blocked&&(t.kind==='part'||t.kind==='escort'));
  const order={targetKind:target.kind,targetId:target.id,expansionChoices:{[d.id]:{distribution:'same',optionalEnergy:true,supportId:b.sides.B.escorts[0]?.id}}};
  stats.scenarios++;
  let r=playImmediateFleetCard(b,'B',0,order,b.turnStartedAtMs+1000);
  if(!r.ok){assert.match(r.reason,/Bersaglio Robot Attack non disponibile/);stats.legalityRejects++;continue;}
  stats.valid++;covered.add(d.id);const duration=d.effectSpec.durationTurns;
  assert.equal(r.battle.sides.B.machines.find(m=>m.sourceCardId===d.id)?.untilPly,start+duration*2);
  const es=[...r.events];let next=r.battle;
  for(let n=0;n<duration*2;n++){r=endTurn(next,order);next=r.battle;es.push(...r.events);stats.closedTurns++;}
  const ps=packets(es,d.id);stats.packets+=ps.length;
  assert.ok(ps.reduce((n,x)=>n+x.nominalDamage,0)<=d.expansionRecipe.maxNominalDamageLifetime,d.id);
  assert.ok(volley(es,d.id).every(e=>e.who==='B'&&(e.ply-start)%2===0&&e.expansionTurn===(e.ply-start)/2+1));
  assert.equal(next.sides.B.machines.some(m=>m.sourceCardId===d.id),false);
 }
 assert.equal(covered.size,554);console.log(stats);
});
test('rejected distribution and energy placement do not consume card, slot or energy',()=>{
 for(const id of ['draft-terra-ventaglio-arenaria','draft-ghiaccio-base-14']){
  const d=EXPANSION_WEAPON_BY_ID[id],b=fixture(d,true);b.sides.A.elementalCharges={};const before=structuredClone(b.sides.A);
  const order={...orderFor(b,d),expansionChoices:{}},r=playImmediateFleetCard(b,'A',0,order,1000);
  assert.equal(r.ok,false);assert.deepEqual(r.battle.sides.A.hand,before.hand);assert.deepEqual(r.battle.sides.A.elementalCharges,before.elementalCharges);assert.deepEqual(r.battle.sides.A.machines,before.machines);
 }
});
test('all 554 editions against a real D11 deflection, no HP/status generated from blocked hits',()=>{
 let rejected=0,covered=0,blocked=0;
 for(const d of EXPANSION_WEAPON_CARDS){
  let legal=false;
  for(const supported of [false,true]){
   const b=fixture(d,supported),order=orderFor(b,d);
   b.sides.B.defenses=[{id:'counter-d11-l',source:'review-deflect',counterFamily:'D11',threshold:100000,untilPly:30,activatedPly:-1}];
   const r=playImmediateFleetCard(b,'A',0,order,1000);
   if(!r.ok){rejected++;continue;}legal=true;
   let next=r.battle;const all=[...r.events];for(let n=0;n<d.effectSpec.durationTurns*2;n++){const q=endTurn(next,order);next=q.battle;all.push(...q.events);}
   const ps=packets(all,d.id);blocked+=ps.length;
   assert.ok(ps.every(p=>p.actualDamage===0),d.id+' blocked contact damaged');
   assert.ok(!all.some(e=>['robot-expansion-shield','robot-expansion-heal','robot-expansion-weaken','robot-expansion-virtual-energy'].includes(e.kind)),d.id+' generated status despite block');
  }
  if(legal)covered++;
 }
 assert.equal(covered,554);console.log({deflectedCovered:covered,deflectionPackets:blocked,legalityRejects:rejected});
});
