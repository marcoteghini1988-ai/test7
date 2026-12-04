import test from 'node:test';
import assert from 'node:assert/strict';
import {card,cardRole} from './fleetNext/rules.js';
import {GENERIC_COUNTER_CARDS} from './fleetNext/counterGenericCards.js';
import {validateEffectSpec} from './fleetNext/simpleEffects.js';
import {activateElementalCounter,counterPreventImpact,counterRobotPlayed} from './fleetNext/counterElementalEffects.js';
import {createFleetNextBattle,validateFleetTurn,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
const fresh=()=>createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Epica',raritaB:'Epica',deckA:[],deckB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,nowMs:0});
const emit=(b,who,kind,text,detail)=>({who,kind,text,...detail});
function activate(b,id){const d={id,source:id};b.sides.A.defenses.push(d);activateElementalCounter(b,'A',d,card(id).effectSpec,{},[],emit);return d;}
function hit(b,unit,kind='part',amount=100){return counterPreventImpact(b,{who:'B'},[],emit,b.sides.A,kind,unit,amount);}
test('15 approved variants across eight generic families are catalogued correctly',()=>{
 const approved=GENERIC_COUNTER_CARDS.filter(c=>!c.previewOnly);assert.equal(approved.length,15);
 for(const c of approved){assert.equal(card(c.id),c);assert.equal(cardRole(c.id),'defense');assert.equal(validateEffectSpec(c.effectSpec),null);assert.equal(c.previewOnly,undefined);}
});
test('Adaptive plating distinguishes targets and leaves each first hit unmodified',()=>{
 const b=fresh();activate(b,'counter-d04-e');b.ply=1;
 const a=b.sides.A,mother=a.ships[0],escort={id:'support-01',slot:0};
 assert.equal(hit(b,mother),100);assert.equal(hit(b,mother),50);assert.equal(hit(b,escort,'escort'),100);assert.equal(hit(b,escort,'escort'),50);
 b.ply=3;assert.equal(hit(b,mother),100);
});
test('Degrading armor follows a five-turn HP reduction schedule, both rarities',()=>{
 for(const [id,start] of [['counter-d05-e',25],['counter-d05-l',30]]){
  const b=fresh();activate(b,id);for(let i=0;i<5;i++){b.ply=1+i*2;assert.equal(hit(b,b.sides.A.ships[0]),100-start+i*5);}
  b.ply=11;assert.equal(hit(b,b.sides.A.ships[0]),100);
 }
});
test('Progressive deflection works only for the Mother, 1/2/3 hits, even with no Supports',()=>{
 for(const [grade,percentage] of [['c',10],['r',30],['e',60],['l',100]]){
  const b=fresh();activate(b,'counter-d17-'+grade);
  for(let i=1;i<=3;i++){b.ply=2*i-1;assert.equal(hit(b,{id:'support',slot:0},'escort'),100);for(let k=1;k<=4;k++)assert.equal(hit(b,b.sides.A.ships[0]),k<=i?100-percentage:100);}
 }
});
test('Reactive regeneration heals every living machine once per new Robot Attack, capped at max',()=>{
 for(const [grade,heal] of [['c',10],['r',12],['e',15],['l',20]]){
 const b=fresh();activate(b,'counter-d23-'+grade);b.ply=1;const m=b.sides.A.ships[0];m.hp=Math.round(m.maxHp/2);
 const before=m.hp;const events=[];counterRobotPlayed(b,'B','weapon-base-ionic-01',events,emit);
 assert.equal(m.hp,Math.min(m.maxHp,before+Math.round(m.maxHp*heal/100)));assert.equal(events[0].healedUnits.filter(e=>e.kind==='part').length,1);
 m.hp=m.maxHp-1;counterRobotPlayed(b,'B','weapon-base-ionic-01',events,emit);assert.equal(m.hp,m.maxHp);
 }
});
test('Restriction counts real editorial category (Energy, Strategy and Robot Attack differ)',()=>{
 let b=fresh();b.sides.A.hand=['counter-d22-e'];let r=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},100);assert.ok(r.ok,r.reason);b=r.battle;
 b.sides.B.hand=['energy-plasma','weapon-base-ionic-01','strategy-01'];
 assert.doesNotMatch(validateFleetTurn(b,'B',{cards:[0,1,2],pass:true})||'',/Restrizione tattica/);
 b.sides.B.hand=['weapon-base-ionic-01','weapon-base-ionic-01'];assert.match(validateFleetTurn(b,'B',{cards:[0,1],pass:true})||'',/Restrizione tattica/);
});
