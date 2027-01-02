import test from 'node:test';import assert from 'node:assert/strict';
import {createFleetNextBattle,playImmediateFleetCard,resolveFleetNextTurn,availableFleetTargets,validateFleetTurn} from './combat.js';
import {HP_SYNC_RULESET} from './hpSynchronization.js';import {STANDALONE_COMBO_CARDS} from './standaloneComboCatalog.js';
import {STANDALONE_COMBO_BY_ID} from './standaloneComboData.js';import {chargeElementalEnergy} from './elementalAbilities.js';import {supportModelIdFor} from './supportCatalog.js';import {card} from './rules.js';
const roster=(w,n)=>['C02','C03'].slice(0,n).map((m,slot)=>({id:supportModelIdFor(m),instanceId:'combo-'+w+'-'+slot,slot,rarita:'Comune'}));
function fixture(id,w='A',n=2,r=2){
 let b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Comune',raritaB:'Comune',ruleset:HP_SYNC_RULESET,robotExpansionReview:true,robotEnergyReview:true,robotAttackOverhaul:true,robotIndependentHits:true,newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',supportRosterA:roster('A',w==='A'?r:n),supportRosterB:roster('B',w==='A'?n:r),deckA:[],deckB:[],seed:61230});
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=[];s.energyPile=[];s.elementalCharges={};s.generatorReadyAtTurn=999;s.ships[0].hp=s.ships[0].maxHp=10000;for(const e of s.escorts){e.hp=e.maxHp=10000;e.skill={requires:[],action:'none'};e.supportSkillId=null;e.supportSkillIds=[];}}
 if(w==='B'){const q=resolveFleetNextTurn(b,'A',{cards:[],pass:true},b.turnStartedAtMs+100);assert.ok(q.ok,q.reason);b=q.battle;}
 b.sides[w].hand=[id];return b;
}
const order=(b,w)=>{const t=availableFleetTargets(b.sides[w==='A'?'B':'A'],b.ply).find(t=>!t.blocked&&['escort','part'].includes(t.kind));return {targetKind:t.kind,targetId:t.id};};
const emit=(b,w,id)=>playImmediateFleetCard(b,w,b.sides[w].hand.indexOf(id),order(b,w),b.turnStartedAtMs+100);
const combo=(r,id)=>r.events.find(e=>e.kind==='weapon-designed-shot'&&e.cardId===id&&e.standaloneCombo);
const hp=b=>Object.values(b.sides).map(s=>[s.ships[0].hp,...s.escorts.map(x=>x.hp)]);
const charge=(b,w,c,n)=>{for(let i=0;i<n;i++)assert.ok(chargeElementalEnergy(b.sides[w],c.elementId,'energy-'+c.elementId,{allowAnyElement:true}));};
test('all 53 standalone combos resolve through native one-card transactions, each side / 0,1,2 enemy guards; no fabricated contacts',()=>{
 let scenarios=0,contacts=0;const failures=[];
 for(const c of STANDALONE_COMBO_CARDS.filter(c=>!(c.id.startsWith('standalone-combo-miste-')&&Number(c.id.split('-').at(-1))>=4)))for(const w of ['A','B'])for(const n of [0,1,2]){
  try{const b=fixture(c.id,w,n);charge(b,w,c,c.expansionRecipe.placementEnergy);const oldHp=hp(b),q=emit(b,w,c.id);assert.ok(q.ok,q.reason);const e=combo(q,c.id);assert.ok(e,'no event');assert.equal(q.battle.sides[w].sequentialPlayed.filter(x=>x===c.id).length,1);assert.equal(q.battle.sides[w].machines.filter(x=>x.sourceCardId===c.id).length,1);assert.ok(!q.battle.sides[w].hand.includes(c.id));assert.equal(q.battle.sides[w].energyPile.length,0);assert.equal(e.actualDamage,e.impacts.reduce((sum,h)=>sum+h.actualDamage,0));assert.equal(e.impacts.length,e.hitCount);assert.ok(e.contributions.every(z=>z.role==='prepare'?!z.contacts:z.role==='attack'?z.contacts?.length:true));assert.ok(e.impacts.every(x=>x.targetKind===(n?'escort':'part')&&x.nominalDamage>0&&x.projectileEmitted));assert.ok(e.impacts.every(x=>x.elementId===c.elementId),'Mixed final damage element mismatch');assert.ok(new Set(e.contributions.map(x=>x.contributor)).size===e.contributions.length,'duplicate contributor');assert.ok(e.impacts.length>0);const post=hp(q.battle);const k=w==='A'?1:0;assert.equal(oldHp[k].reduce((a,v,i)=>a+v-post[k][i],0),e.actualDamage,'native HP discrepancy');let next=q.battle;for(let i=0;i<2;i++){const f=resolveFleetNextTurn(next,next.turn,{cards:[],pass:true},next.turnStartedAtMs+100);assert.ok(f.ok,f.reason);assert.ok(!combo(f,c.id),'repeated same card');next=f.battle;}assert.ok(!next.sides[w].machines.some(x=>x.sourceCardId===c.id));scenarios++;contacts+=e.impacts.length;
  }catch(e){failures.push([c.id,w,n,e.message]);}
 }
 console.log({scenarios,contacts,failures:failures.slice(0,30)});assert.equal(failures.length,0);assert.equal(scenarios,318);
});
test('four-robot volcano has three harmless prep beats and exactly one damage contact',()=>{const id='standalone-combo-fuoco-05',b=fixture(id);charge(b,'A',card(id),2);const q=emit(b,'A',id),e=combo(q,id);assert.ok(q.ok,q.reason);assert.deepEqual(e.contributions.map(x=>x.role),['prepare','prepare','prepare','attack']);assert.deepEqual(e.impacts.map(x=>x.nominalDamage),[155]);});
test('cold two-charge Combo: one common cannot activate; two commons or one rare pay in three or two ordinary plays',()=>{
 const id='standalone-combo-fuoco-05';for(const ids of [['energy-plasma'],['energy-plasma','energy-plasma'],['energy-plasma-r']]){
  let b=fixture(id);b.sides.A.hand=[...ids,id];for(let i=0;i<ids.length;i++){const q=playImmediateFleetCard(b,'A',0,{},b.turnStartedAtMs+100);assert.ok(q.ok,q.reason);b=q.battle;}
  const old=JSON.stringify(b.sides.A),r=emit(b,'A',id);
  if(ids.length===1&&ids[0]==='energy-plasma'){assert.equal(r.ok,false);assert.equal(JSON.stringify(r.battle.sides.A),old);assert.ok(!combo(r,id));continue;}
  assert.ok(r.ok,r.reason);assert.ok(combo(r,id));assert.equal(r.battle.sides.A.sequentialPlayed.length,ids.length+1);assert.equal(r.battle.sides.A.energyPile.length,0);const spent=r.events.find(e=>e.kind==='robot-expansion-cost'&&e.cardId===id);assert.equal(spent.energyContributions.reduce((n,x)=>n+x.consumed,0),2);assert.equal(spent.energyContributions.length,ids.length);
 }
});
import {activateElementalCounter} from './counterElementalEffects.js';
function installCounter(b,w,id){const side=b.sides[w],entry={id,source:id};side.defenses.push(entry);activateElementalCounter(b,w,entry,card(id).effectSpec,{},[],(x,who,kind,text,detail)=>({who,kind,text,...detail}));}
test('D04 and D25 respect actual standalone hits without treating setup as a legacy combination',()=>{
 for(const id of ['standalone-combo-fuoco-05','standalone-combo-fuoco-01']){
  const b=fixture(id,'A',0);charge(b,'A',card(id),card(id).expansionRecipe.placementEnergy);
  const base=emit(b,'A',id);assert.ok(base.ok,base.reason);const a=combo(base,id);
  for(const counter of ['counter-d04-e','counter-d25-e']){
   const x=structuredClone(b);installCounter(x,'B',counter);const q=emit(x,'A',id);assert.ok(q.ok,q.reason);const e=combo(q,id);assert.ok(e);
   if(counter.includes('d25')||id.endsWith('05'))assert.deepEqual(e.impacts.map(p=>p.actualDamage),a.impacts.map(p=>p.actualDamage));
   else{assert.equal(e.impacts[0].actualDamage,a.impacts[0].actualDamage);assert.ok(e.impacts[1].actualDamage<a.impacts[1].actualDamage);}
  }
 }
});
test('D23 heals once per played standalone card, not per contributor or hit',()=>{
 for(const id of ['standalone-combo-fuoco-05','standalone-combo-fulmine-05']){
  const b=fixture(id,'A',0);charge(b,'A',card(id),card(id).expansionRecipe.placementEnergy);b.sides.B.ships[0].hp=5000;installCounter(b,'B','counter-d23-l');const q=emit(b,'A',id);assert.ok(q.ok,q.reason);const heals=q.events.filter(e=>e.family==='D23'&&e.healedUnits);assert.equal(heals.length,1,JSON.stringify(q.events));assert.equal(heals[0].healedUnits.filter(u=>u.kind==='part').length,1);
 }
});
import {stageRemainderEntry} from '../overhaul/counterRemainderRules.js';
test('standalone invalid target, full locked slots and T14 pre-launch interruption do not emit any combo impacts',()=>{
 const id='standalone-combo-fuoco-05';const b=fixture(id,'A',2);charge(b,'A',card(id),2);
 const invalid=playImmediateFleetCard(b,'A',0,{targetKind:'part',targetId:'weapons'},b.turnStartedAtMs+100);assert.equal(invalid.ok,false);assert.equal(invalid.battle.sides.A.hand[0],id);assert.ok(!combo(invalid,id));
 const locked=structuredClone(b);locked.sides.A.weaponSlotLocks={0:locked.ply+2,1:locked.ply+2};const l=emit(locked,'A',id);assert.equal(l.ok,false);assert.ok(!combo(l,id));assert.equal(l.battle.sides.A.energyPile.length,2);
 for(const c of ['counter-t14-c','counter-t14-l']){const q=structuredClone(b);q.sides.B.defenses.push(stageRemainderEntry(c,c,'B',q.ply-1));const r=emit(q,'A',id);assert.ok(r.ok,r.reason);assert.ok(r.events.some(e=>e.family==='T14'&&e.action==='robot-lock'),JSON.stringify(r.events));assert.ok(!combo(r,id));assert.deepEqual(hp(r.battle),hp(q));assert.equal(r.battle.sides.A.sequentialPlayed.filter(x=>x===id).length,1);assert.equal(r.battle.sides.A.energyPile.length,0);}
});
