import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SUPPORT_CATALOG,LEGACY_SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {supportHpAtLevel} from './fleetNext/supportProgression.js';
import {sacrificeIndependentFleetSupport,createFleetSide,createFleetNextBattle,resolveFleetNextTurn,
 fuseIndependentSupportWithShip,timeoutFleetTurn,validateFleetTurn} from './fleetNext/combat.js';
import {SUPPORT_SKILL_LABELS,SUPPORT_SKILL_ASSIGNMENTS,
 skillCount,trapsSuppressed,terrainHalf,terrainImmunity,
 effectiveSupportEnergyCost,supportSpecialBoost,supportNormalBoost,
 supportWeaponCardBoost,settleIndependentSupportDamage,
 advanceIndependentSupportTime,resolveIndependentSupportOwnTurn} from './fleetNext/supportAbilities.js';

const select=(skill,slot=0)=>{
 const def=SUPPORT_CATALOG.find(x=>x.skillId===skill)||
  LEGACY_SUPPORT_CATALOG.find(x=>x.skillId===skill);
 assert.ok(def,skill);
 return {id:def.id,instanceId:'copy-'+skill+'-'+slot,slot,level:1};
};
const battle=(skillA=null,skillB=null)=>createFleetNextBattle({
 shipA:'N00',levelA:20,shipB:'C02',levelB:18,
 deckA:[],deckB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,seed:2026,nowMs:0,
 supportRosterA:skillA?[select(skillA)]:[],
 supportRosterB:skillB?[select(skillB)]:[]
});

test('Tredici modelli ufficiali e quindici abilità tecniche legacy ancora riconosciute',()=>{
 assert.equal(SUPPORT_CATALOG.length,13);
 assert.equal(Object.keys(SUPPORT_SKILL_LABELS).length,15);
 assert.equal(Object.keys(SUPPORT_SKILL_ASSIGNMENTS).length,12);
 assert.equal(new Set(SUPPORT_CATALOG.map(x=>x.skillId)).size,13);
 const first=select('regeneration');
 const side=createFleetSide('N00',1,[],100,{},[
  first,{...first,slot:1,instanceId:'second'}]);
 assert.equal(side.escorts.length,2);
 assert.equal(skillCount(side,'regeneration',0),2);
 assert.equal(side.escorts[0].parentShipId,null);
});

test('Bonus distinti: arma, attacco normale, Attacco Speciale e sconto solo su Attacco Speciale',()=>{
 const weapon=battle('weapon-double').sides.A;
 const normal=battle('normal-boost').sides.A;
 const special=battle('special-boost').sides.A;
 const discount=battle('energy-discount').sides.A;
 assert.equal(supportWeaponCardBoost(weapon,2,0),4);
 assert.equal(supportWeaponCardBoost(normal,2,0),2);
 assert.equal(supportNormalBoost(normal,4,0),5);
 assert.equal(supportSpecialBoost(normal,4,0),4);
 assert.equal(supportSpecialBoost(special,4,0),5);
 assert.equal(supportNormalBoost(special,4,0),4);
 assert.equal(effectiveSupportEnergyCost(discount,{kind:'attack',cost:4},0),3);
 assert.equal(effectiveSupportEnergyCost(discount,{kind:'effect',cost:4},0),4);
 assert.equal(effectiveSupportEnergyCost(discount,{kind:'attack',cost:1},0),1);
});

test('Trappole nemiche piazzabili ma inattive; immunità terreni e dimezzamento distinti',()=>{
 const b=battle('trap-silence');
 b.sides.B.defenses=[{hidden:true,id:'trap',trigger:'terrain'}];
 assert.equal(trapsSuppressed(b,b.sides.B),true);
 assert.equal(b.sides.B.defenses.length,1);
 b.sides.A.escorts[0].destroyed=true;
 assert.equal(trapsSuppressed(b,b.sides.B),false);
 assert.equal(b.sides.B.defenses.length,1);
 const half=battle('terrain-half'),immune=battle('terrain-immunity');
 assert.equal(terrainHalf(half.sides.A,0),false);
 assert.equal(terrainImmunity(half.sides.A,0),false);
 assert.equal(terrainImmunity(immune.sides.A,0),true);
});

test('Rigenerazione a 0,1 HP/s durante il turno nemico e tick idempotenti',()=>{
 const b=battle(null,'regeneration');
 b.sides.B.ships[0].hp=1;
 const tick=advanceIndependentSupportTime(b,10000);
 assert.equal(tick.changed,true);
 assert.equal(tick.battle.sides.B.ships[0].hp,2);
 assert.equal(advanceIndependentSupportTime(tick.battle,10000).changed,false);
 assert.equal(advanceIndependentSupportTime(tick.battle,15000).battle.sides.B.ships[0].hp,2.5);
 assert.equal(b.sides.B.ships[0].hp,1);
});

test('Veleno reattivo avviato dopo ferita, per il prossimo turno del colpevole',()=>{
 const b=battle('reactive-poison','last-shield');
 b.turn='B';b.ply=1;
 const source=b.sides.A.escorts[0];
 source.hp--;
 const notes=settleIndependentSupportDamage(b,'B');
 assert.ok(notes.some(e=>e.kind==='support-poison'));
 assert.equal(source.poisonReadyPly,3);
 b.ply=3;b.turn='B';b.turnStartedAtMs=0;b.supportSecondsProcessed=0;
 const m=b.sides.B.ships[0].hp,e=b.sides.B.escorts[0].hp;
 const tick=advanceIndependentSupportTime(b,10000);
 assert.equal(tick.battle.sides.B.ships[0].hp,m-1);
 assert.equal(tick.battle.sides.B.escorts[0].hp,e-1);
});

test('Scudiera resistente: HP scalati per rarita e cura alla distruzione una sola volta',()=>{
 const b=battle('last-shield'),mother=b.sides.A.ships[0],e=b.sides.A.escorts[0];
 assert.equal(e.maxHp,supportHpAtLevel(50,e.supportLevel));
 mother.hp=1;e.hp=0;e.destroyed=true;
 const notes=settleIndependentSupportDamage(b,'B');
 assert.equal(notes.length,1);
 assert.equal(mother.hp,Math.min(mother.maxHp,26));
 assert.equal(settleIndependentSupportDamage(b,'B').length,0);
});

test('Pioggia di fulmini alla distruzione elimina Attacchi e Personaggio avversari',()=>{
 const b=battle('death-storm');
 b.sides.B.attackSlots=['a1','a2'];b.sides.B.commander={id:'ex-c02-01'};
 const e=b.sides.A.escorts[0];e.hp=0;e.destroyed=true;
 const notes=settleIndependentSupportDamage(b,'B');
 assert.equal(notes[0].clearedAttacks,2);
 assert.equal(notes[0].clearedCharacter,true);
 assert.equal(b.sides.B.commander,null);
 assert.deepEqual(b.sides.B.attackSlots,[]);
});

test('La Fenice aggiunge due carte Comuni anche oltre quattro cariche',()=>{
 const b=battle('death-energy'),side=b.sides.A;
 side.elementalCharges={ionic:7};
 side.energyPile=['energy-ionic'];
 side.escorts[0].hp=0;side.escorts[0].destroyed=true;
 const events=settleIndependentSupportDamage(b,'B');
 assert.equal(events[0].charge,2);
 assert.equal(side.elementalCharges.ionic,9);
 assert.deepEqual(side.energyPile,Array(3).fill('energy-ionic'));
});

test('Condensatore: al terzo proprio turno scarica fulmini, mai uno sparo per turno',()=>{
 const b=battle('capacitor','last-shield'),before=b.sides.B.ships[0].hp;
 assert.equal(resolveIndependentSupportOwnTurn(b,'A').length,0);
 b.ply=2;assert.equal(resolveIndependentSupportOwnTurn(b,'A').length,0);
 b.ply=4;
 assert.ok(resolveIndependentSupportOwnTurn(b,'A').some(e=>e.kind==='support-lightning'));
 assert.equal(b.sides.B.ships[0].hp,before-1);
});

function eclipseBattle(){
 const b=createFleetNextBattle({shipA:'N00',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:[],deckB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0,
  newGeneratorCombat:true,strategicNoDeterioration:true,
  supportRosterA:[{...select('sacrifice'),rarita:'Leggendaria'}],
  supportRosterB:[{...select('death-energy'),rarita:'Epica'}]});
 b.sides.A.hand=['energy-ionic','sys-weapons-plus-c'];
 return b;
}
test('Sacrifice at 12s bypasses escorts, preserves turn, hand and deadline',()=>{
 const b=eclipseBattle(),e=b.sides.A.escorts[0];
 assert.equal(e.maxHp,180);
 e.hp=143;
 assert.equal(sacrificeIndependentFleetSupport(b,'A',e.id,12000).ok,false);
 e.hp=144;
 const result=sacrificeIndependentFleetSupport(b,'A',e.id,12000);
 assert.ok(result.ok,result.reason);
 const after=result.battle;
 assert.equal(after.sides.B.ships[0].hp,775);
 assert.equal(after.sides.B.escorts[0].hp,130);
 assert.equal(after.sides.A.escorts[0].destroyed,true);
 assert.equal(after.turn,'A');assert.equal(after.ply,b.ply);
 assert.equal(after.deadlineMs,30000);assert.deepEqual(after.sides.A.hand,b.sides.A.hand);
 assert.equal(sacrificeIndependentFleetSupport(after,'A',e.id,12500).ok,false);
 assert.equal(e.destroyed,false);
 const end=timeoutFleetTurn(after,30000,{cards:[0,1],pass:true});
 assert.ok(end.ok,end.reason);
 assert.equal(end.battle.sides.A.elementalCharges.ionic,1);
 assert.ok(!end.events.some(x=>x.kind==='support-sacrifice'));
});
test('Only during the owner’s 30 seconds, never queued or automatic',()=>{
 const b=eclipseBattle(),id=b.sides.A.escorts[0].id;
 for(const clock of [-1,30000,30001,NaN])
  assert.equal(sacrificeIndependentFleetSupport(b,'A',id,clock).ok,false);
 assert.ok(sacrificeIndependentFleetSupport(b,'A',id,29999).ok);
 assert.equal(sacrificeIndependentFleetSupport(b,'B',id,1).ok,false);
 for(const sacrificeEscortId of [id,undefined]){
  const result=timeoutFleetTurn(b,30000,{cards:[],pass:true,sacrificeEscortId});
  assert.ok(result.ok,result.reason);
  assert.equal(result.battle.sides.A.escorts[0].destroyed,false);
  assert.ok(!result.events.some(e=>e.kind==='support-sacrifice'));
 }
});
test('No sacrifice without the ability, or while disabled',()=>{
 const b=battle('regeneration');
 assert.equal(sacrificeIndependentFleetSupport(b,'A',b.sides.A.escorts[0].id,1).ok,false);
 const a=eclipseBattle(),e=a.sides.A.escorts[0];e.disabledUntilPly=2;
 assert.equal(sacrificeIndependentFleetSupport(a,'A',e.id,1000).ok,false);
});
test('Lethal sacrifice wins immediately',()=>{
 const b=eclipseBattle();b.sides.B.ships[0].hp=100;
 const r=sacrificeIndependentFleetSupport(b,'A',b.sides.A.escorts[0].id,15000);
 assert.equal(r.battle.phase,'finished');assert.equal(r.battle.winner,'A');
 assert.equal(r.battle.finishedAtMs,15000);
});

test('Supporto pescata: ripristino a sette e carta extra al successivo turno proprio',()=>{
 const b=battle('extra-draw');
 b.sides.A.hand=[];b.sides.A.deck=Array(12).fill('energy-ionic');
 const done=resolveFleetNextTurn(b,'A',{cards:[],pass:true},0);
 assert.equal(done.ok,true,done.reason);
 assert.equal(done.battle.sides.A.hand.length,7);
 const next=resolveFleetNextTurn(done.battle,'B',{cards:[],pass:true},1);
 assert.equal(next.battle.sides.A.hand.length,8);
 assert.equal(next.battle.sides.A.deck.length,4);
});

test('Plancia ufficiale aggiorna gli HP al secondo e rende il Sacrificio cliccabile',()=>{
 const ui=readFileSync(new URL('./OfficialFleetBattle3D.jsx',import.meta.url),'utf8');
 // La plancia usa un solo orologio per supporti e tre componenti.
 assert.match(ui,/advanceFleetCombatTime\(current,timestamp\)/);
 assert.doesNotMatch(ui,/preparedSacrifice/);
 assert.match(ui,/SACRIFICA ORA/);
 assert.match(ui,/sacrificeIndependentFleetSupport\(battle,'A'/);
 assert.match(ui,/actualEnergyCost=effectiveSupportEnergyCost/);
});


test('La fusione con una carta-navicella conserva entrambe le passive senza sommare HP',()=>{
 const b=createFleetNextBattle({
  shipA:'C01',levelA:1,shipB:'N00',levelB:20,deckA:[],deckB:[],
  mode:'pvp',ruleset:HP_SYNC_RULESET,seed:98,nowMs:0,
  supportRosterA:[{id:'support-l04-01',instanceId:'arka-energy',slot:0,level:5}], // Arca Astrale MAX
  supportRosterB:[]
 });
 const side=b.sides.A, original=side.escorts[0];
 original.hp=Math.max(1,original.maxHp-3);
 const before={hp:original.hp,maxHp:original.maxHp};
 const result=fuseIndependentSupportWithShip(side,'L04',0,0);
 assert.equal(result.ok,true,result.reason);
 assert.equal(side.escorts.length,1);
 assert.deepEqual(result.fused.supportSkillIds,['death-energy','capacitor']);
 assert.equal(result.fused.hp,before.hp);
 assert.equal(result.fused.maxHp,before.maxHp);
 assert.equal(skillCount(side,'death-energy',0),1);
 assert.equal(skillCount(side,'capacitor',0),1);
 assert.equal(result.fused.supportObservedHp,result.fused.hp);
 result.fused.hp=0;result.fused.destroyed=true;
 const notes=settleIndependentSupportDamage(b,'B');
 assert.ok(notes.some(event=>event.skillId==='death-energy'));
 assert.equal(side.elementalCharges[side.ships[0].element],2);
});

test('Prisma: all 16 rarity pairs on either side and the strongest operational copy',()=>{
 const rarities=['Comune','Rara','Epica','Leggendaria'];
 const b=battle('trap-silence','trap-silence');
 for(const owner of ['A','B']){
  const defender=b.sides[owner], opponent=b.sides[owner==='A'?'B':'A'];
  const prism=opponent.escorts[0];
  for(const [i,support] of rarities.entries()){
   prism.supportRarity=support;
   for(const [j,trap] of rarities.entries())assert.equal(trapsSuppressed(b,defender,trap),i>=j);
  }
  prism.supportRarity='Rara';
  const extra={...prism,supportRarity:'Epica',slot:1};
  opponent.escorts.push(extra);
  assert.equal(trapsSuppressed(b,defender,'Epica'),true);
  assert.equal(trapsSuppressed(b,defender,'Leggendaria'),false);
  extra.fused=true;
  assert.equal(trapsSuppressed(b,defender,'Leggendaria'),true);
  for(const key of ['jammedUntilPly','silencedUntilPly','disabledUntilPly']){
   extra[key]=b.ply+1;
   assert.equal(trapsSuppressed(b,defender,'Epica'),false);
   delete extra[key];
  }
  extra.linked=false;
  assert.equal(trapsSuppressed(b,defender,'Epica'),false);
  assert.equal(trapsSuppressed(b,defender,'Rara'),true);
  opponent.escorts.pop();
 }
});
