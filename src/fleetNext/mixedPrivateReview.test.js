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
test('nine mixed combos resolve through native one-card transactions, each side / 0,1,2 enemy guards; no fabricated contacts',()=>{
 let scenarios=0,contacts=0;const failures=[];
 for(const c of STANDALONE_COMBO_CARDS.filter(c=>Number(c.id.split('-').at(-1))>=4&&c.id.startsWith('standalone-combo-miste-')))for(const w of ['A','B'])for(const n of [0,1,2]){
  try{const b=fixture(c.id,w,n);charge(b,w,c,c.expansionRecipe.placementEnergy);const oldHp=hp(b),q=emit(b,w,c.id);assert.ok(q.ok,q.reason);const e=combo(q,c.id);assert.ok(e,'no event');assert.equal(q.battle.sides[w].sequentialPlayed.filter(x=>x===c.id).length,1);assert.equal(q.battle.sides[w].machines.filter(x=>x.sourceCardId===c.id).length,1);assert.ok(!q.battle.sides[w].hand.includes(c.id));assert.equal(q.battle.sides[w].energyPile.length,0);assert.equal(e.actualDamage,e.impacts.reduce((sum,h)=>sum+h.actualDamage,0));assert.equal(e.impacts.length,e.hitCount);assert.ok(e.contributions.every(z=>z.role==='prepare'?!z.contacts:z.role==='attack'?z.contacts?.length:true));assert.ok(e.impacts.every(x=>x.targetKind===(n?'escort':'part')&&x.nominalDamage>0&&x.projectileEmitted));assert.ok(e.impacts.every(x=>x.elementId===STANDALONE_COMBO_BY_ID[c.id].beats.find(z=>z.contributor===x.contributor).elementId));assert.ok(new Set(e.contributions.map(x=>x.contributor)).size===e.contributions.length,'duplicate contributor');assert.ok(e.impacts.length>0);const post=hp(q.battle);const k=w==='A'?1:0;assert.equal(oldHp[k].reduce((a,v,i)=>a+v-post[k][i],0),e.actualDamage,'native HP discrepancy');let next=q.battle;for(let i=0;i<2;i++){const f=resolveFleetNextTurn(next,next.turn,{cards:[],pass:true},next.turnStartedAtMs+100);assert.ok(f.ok,f.reason);assert.ok(!combo(f,c.id),'repeated same card');next=f.battle;}assert.ok(!next.sides[w].machines.some(x=>x.sourceCardId===c.id));scenarios++;contacts+=e.impacts.length;
  }catch(e){failures.push([c.id,w,n,e.message]);}
 }
 console.log({scenarios,contacts,failures:failures.slice(0,30)});assert.equal(failures.length,0);assert.equal(scenarios,54);
});

test('new defensive combo does not stack shields',()=>{let id='standalone-combo-miste-07';for(let prior of [0,16,40]){let b=fixture(id,'A',2);charge(b,'A',card(id),1);let ally=b.sides.A.escorts[0];ally.hp=5000;if(prior)ally.robotExpansionShield={amount:prior,untilPly:b.ply+2,cardId:'old'};let res=emit(b,'A',id),event=combo(res,id);assert.ok(res.ok,res.reason);let shield=event.contributions.find(c=>c.role==='shield');assert.equal(shield.resultingShield,Math.max(28,prior));assert.equal(shield.actualShield,Math.max(28-prior,0));assert.equal(event.impacts.length,1);}});
test('Crosta Ardente has conditional second contact after threshold',()=>{let id='standalone-combo-miste-06';let b=fixture(id,'A',0);b.sides.B.ships[0].hp=5020;let r=emit(b,'A',id);assert.ok(r.ok,r.reason);let e=combo(r,id);assert.equal(e.impacts.length,2);});
