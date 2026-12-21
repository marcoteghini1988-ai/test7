import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn,playImmediateFleetCard,availableFleetTargets,protectingFleetUnits,validateFleetTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {supportModelIdFor} from './fleetNext/supportCatalog.js';
import {ELEMENTAL_COUNTER_CARDS,card,cardFacePath,cardPreviewFacePath,cardRole} from './fleetNext/rules.js';
import {validateEffectSpec,isTrapCard} from './fleetNext/simpleEffects.js';
import {projectFleetSlots} from './fleetNext/battlePresentation.js';
import {canSelectNewGeneric} from './fleetNext/nextDeckLoadout.js';
import {livingSkillSupports} from './fleetNext/supportAbilities.js';
const trap='trap-fusion-denial',weapon='weapon-base-ionic-01',double='weapon-confirmed-refrigerant-gemellata-rarity-e';
const roster=(ids=['N00','C03'])=>ids.map((model,slot)=>({id:supportModelIdFor(model),instanceId:'test'+slot,slot,rarita:'Leggendaria',level:1}));
const fresh=(supports=[],seed=1717)=>createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Epica',raritaB:'Epica',
 supportRosterA:roster(supports),supportRosterB:[],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,
 newGeneratorCombat:true,strategicNoDeterioration:true,seed,nowMs:0});
function play(b,ids=[],order={}){
 const who=b.turn;b.scouting=null;b.sides[who].hand=ids;
 // Keep played cards in discard when checking duration.
 b.sides[who].deck=Array(8).fill('gen-216');
 const r=resolveFleetNextTurn(b,who,{cards:ids.map((_,i)=>i),pass:true,
 targetKind:'part',targetId:'weapons',partId:'weapons',...order},b.ply*1000+100);
 assert.ok(r.ok,r.reason);return r;
}
const effects=(r,family,action)=>r.events.filter(e=>e.kind==='counter-effect'&&e.family===family&&e.action===action);
const activate=(family,rarity='l',b=fresh(),order={})=>play(b,['counter-'+family.toLowerCase()+'-'+rarity],order).battle;
const shoot=(b,ids=[weapon],order={})=>play(b,ids,{pass:false,...order});
test('Counter elemental catalog has ten distinct families, thirteen rarities already routable',()=>{
 assert.equal(ELEMENTAL_COUNTER_CARDS.length,13);
 assert.equal(new Set(ELEMENTAL_COUNTER_CARDS.map(c=>c.counterFamily)).size,10);
 for(const c of ELEMENTAL_COUNTER_CARDS){
  assert.equal(card(c.id),c);assert.equal(cardRole(c.id),'defense');
  assert.equal(isTrapCard(c),false);assert.equal(validateEffectSpec(c.effectSpec),null);
  assert.ok(canSelectNewGeneric(c.id));assert.match(cardFacePath(c.id),/counter-cards\/en\//);
  assert.equal(cardPreviewFacePath(c.id),(c.rarita==='Leggendaria'?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/fb2bee6cbec6034261456d4681b5b4849c69886d/asset-sources/prisma64/':'/assets/counter-cards/defenses40/')+c.id+".webp");
 }
});
test('D06 successful Mother attack applies next-turn burn; RA does not reapply',()=>{
 let b=activate('D06');const initial=b.sides.B.ships[0].hp;
 let r=shoot(b,['energy-plasma','energy-plasma'],{activateElemental:true});
 assert.equal(effects(r,'D06','burn').length,1);assert.equal(r.battle.sides.B.ships[0].hp,initial);
 assert.equal(r.battle.sides.B.elementalCounterBurn.ticks,2);
 r=play(r.battle);assert.equal(effects(r,'D06','burn')[0].amount,40);
 assert.equal(r.battle.sides.B.ships[0].hp,initial-40);
 r=shoot(r.battle);assert.equal(effects(r,'D06','burn').length,0);
 r=play(r.battle);assert.equal(effects(r,'D06','burn')[0].amount,40);
 assert.equal(r.battle.sides.B.ships[0].hp,initial-80);
 assert.equal(r.battle.sides.B.elementalCounterBurn,undefined);
});
test('D07 successful robot hit freezes its vacated slot on its next turn',()=>{
 let b=activate('D07');let r=shoot(b);
 const lock=effects(r,'D07','freeze')[0];assert.ok(lock);assert.ok(r.shot.damage>0);
 b=play(r.battle).battle;assert.ok(b.sides.B.weaponSlotLocks[lock.targetSlot]>b.ply);
 r=shoot(b);assert.ok(r.battle.sides.B.weaponSlotLocks[lock.targetSlot]===lock.remaining);
});
test('D08 selected support is non-targetable, unlinked and passive off; restores at end of enemy turn',()=>{
 const b=fresh(['N00','C03']),s=b.sides.A.escorts[0],id=s.id,hp=s.hp;
 let r=play(b,['counter-d08-e'],{counterSupportId:id});
 assert.ok(effects(r,'D08','hide').length);
 const a=r.battle.sides.A;
 assert.ok(!availableFleetTargets(a,r.battle.ply).some(t=>t.id===id));
 assert.ok(!protectingFleetUnits(a,r.battle.ply).some(t=>t.id===id));
 assert.equal(livingSkillSupports(a,'regeneration',r.battle.ply).length,0);
 r=play(r.battle);
 assert.equal(effects(r,'D08','restore')[0].targetId,id);
 assert.equal(r.battle.sides.A.escorts[0].hp,hp);
 assert.equal(r.battle.sides.A.escorts[0].linked,true);
});
test('D09 each actual impact, not each card, removes five seconds',()=>{
 let b=activate('D09'); const r=shoot(b,[double,double]);
 assert.equal(effects(r,'D09','shock').length,4);
 assert.equal(r.battle.sides.B.nextCommandExtraSeconds,20);
 assert.ok(r.shot.damage>0);
});
test('D09 no second cut for attacks deflected by D11 before HP damage',()=>{
 const b=play(fresh(),['counter-d09-l','counter-d11-l']).battle,r=shoot(b);
 assert.equal(effects(r,'D11','deflect').length,1);
 assert.equal(effects(r,'D09','shock').length,0);
 assert.equal(r.battle.sides.B.nextCommandExtraSeconds,undefined);
});
test('D10 wall persists, loses ×4 only to fire and metal, blocks machine damage until broken',()=>{
 const b=activate('D10');const hp=b.sides.A.ships[0].hp;
 let r=shoot(b,['weapon-confirmed-metallic-maglio']);
 const hit=effects(r,'D10','wall-damage')[0];
 assert.equal(hit.multiplier,4);assert.equal(hit.amount,4*hit.prevented);
 assert.equal(r.battle.sides.A.ships[0].hp,hp);
 assert.equal(r.battle.sides.A.defenses[0].wallHp,500-hit.amount);
 r=play(r.battle);
 const wall=r.battle.sides.A.defenses[0];assert.ok(wall.wallHp>0);
 wall.wallHp=1;
 r=shoot(r.battle,['weapon-base-ionic-01']);
 assert.equal(effects(r,'D10','wall-damage')[0].phase,'destroy');
 assert.ok(r.shot.damage>0);assert.ok(!r.battle.sides.A.defenses.length);
});
test('D11 deflects separate low hits but allows stronger hit',()=>{
 let b=activate('D11'),r=shoot(b,[double]);
 assert.equal(effects(r,'D11','deflect').length,2);assert.equal(r.shot.damage,0);
 b=play(r.battle).battle;
 r=shoot(b,['weapon-confirmed-refrigerant-compression-rarity-e']);
 assert.equal(effects(r,'D11','deflect').length,0);assert.ok(r.shot.damage>0);
});
test('D12 reveals current and newly set trap without changing covered gameplay state',()=>{
 let b=play(fresh(),[]).battle;
 b=play(b,[trap]).battle;
 let r=play(b,['counter-d12-e']);
 assert.equal(effects(r,'D12','reveal')[0].revealedCardId,trap);
 assert.equal(effects(r,'D12','reveal')[0].actualSlot,2);
 assert.ok(r.battle.sides.B.defenses[0].hidden);
 assert.equal(projectFleetSlots(r.battle.sides.B,[],'B','A')[2].id,trap);
 r=play(r.battle,[trap]);
 assert.equal(effects(r,'D12','reveal').length,1);
 assert.equal(effects(r,'D12','reveal')[0].actualSlot,1);
 assert.equal(r.battle.sides.B.defenses.length,2);
 assert.ok(r.battle.sides.B.defenses.every(x=>x.hidden&&x.publicRevealed));
});
test('D13 seals before same-turn Fusion; enemy trap stays armed, is active next own turn',()=>{
 let b=play(fresh(['N00','C03']),[]).battle;
 b=play(b,[trap]).battle;
 let r=play(b,['counter-d13-l','fusion-ship-r01'],{fusionSlot:0});
 assert.ok(effects(r,'D13','seal').length);assert.equal(r.battle.sides.A.fusionsUsed,1);
 assert.equal(r.battle.sides.B.defenses[0].id,trap);
 assert.ok(!r.events.some(e=>e.kind==='trap-reveal'));
 b=play(r.battle).battle;
 r=play(b,['fusion-ship-l04'],{fusionSlot:1});
 assert.ok(r.events.some(e=>e.kind==='trap-reveal'&&e.cardId===trap));
});
test('D14 chooses lowest current HP and reduces only hits to that fixed machine',()=>{
 let b=fresh(['N00','C03']);
 const weak=[...b.sides.A.escorts].sort((a,z)=>a.hp-z.hp)[0];
 const other=b.sides.A.escorts.find(u=>u!==weak);
 b=activate('D14','c',b);
 assert.equal(b.sides.A.defenses[0].targetId,weak.id);
 const r=shoot(b,[weapon],{targetKind:'escort',targetId:weak.id});
 assert.ok(effects(r,'D14','armor').some(e=>e.phase==='prevent'&&e.amount>0));
 const neutral=activate('D14','c',fresh(['N00','C03']));
 const hit=shoot(neutral,[weapon],{targetKind:'escort',targetId:other.id});
 assert.equal(effects(hit,'D14','armor').length,0);
});
test('D15 secretly selects an allied living support, absorbs first hit and is reselected deterministically',()=>{
 let b=fresh(['N00','C03']);
 const activated=play(b,['counter-d15-l']);b=activated.battle;
 const targetId=b.sides.A.defenses[0].secretReplica;
 assert.ok(b.sides.A.escorts.some(e=>e.id===targetId));
 assert.ok(!JSON.stringify(activated.events).includes(targetId));
 const r=shoot(b,[double],{targetKind:'escort',targetId});
 assert.equal(effects(r,'D15','illusion-hit').length,1);assert.ok(r.shot.escortDamage>0);
 let repeats=false;
 for(let seed=1;seed<=16;seed++){
  const a=activate('D15','l',fresh(['N00','C03'],seed));
  const first=a.sides.A.defenses[0].secretReplica;
  const after=play(play(a).battle).battle;
  if(after.sides.A.defenses[0].secretReplica===first) repeats=true;
 }
 assert.ok(repeats,'selection does not force alternation');
});
test('D06 lethal burn occurs at turn boundary and ends the battle before the victim can play',()=>{
 let b=activate('D06');let r=shoot(b,['energy-plasma','energy-plasma'],{activateElemental:true});
 r.battle.sides.B.ships[0].hp=20;
 r=play(r.battle);
 assert.equal(r.battle.sides.B.ships[0].hp,0);
 assert.equal(r.battle.phase,'finished');assert.equal(r.battle.winner,'A');
 assert.equal(effects(r,'D06','burn')[0].amount,20);
});
test('D07 occupied persistent robot loses its second turn while frozen and naturally expires',()=>{
 let r=shoot(activate('D07'),['weapon-confirmed-cryogenic-pistoni']);
 const slot=effects(r,'D07','freeze')[0].targetSlot;
 assert.ok(r.battle.sides.B.machines.some(m=>m.slot===slot));
 let b=play(r.battle).battle;
 assert.ok(b.sides.B.weaponSlotLocks[slot]>b.ply);
 r=shoot(b,[]);
 assert.equal(r.shot.damage,0);
 r=play(r.battle);
 assert.ok(!r.battle.sides.B.machines.some(m=>m.slot===slot));
});
test('D08 a sweeping Robot Attack misses the submerged support but reaches other targets',()=>{
 const b=fresh(['N00','C03']),s=b.sides.A.escorts[0];
 const placed=activate('D08','e',b,{counterSupportId:s.id});
 const r=shoot(placed,['weapon-confirmed-cryogenic-obice-polare'],{targetKind:'escort',targetId:b.sides.A.escorts[1].id});
 assert.equal(r.battle.sides.A.escorts[0].hp,s.hp);
 assert.ok(r.battle.sides.A.escorts[1].hp< b.sides.A.escorts[1].hp);
 assert.ok(r.events.some(e=>e.kind==='impact'));
});
test('D12 revealed enemy trap still fires on the covered trigger',()=>{
 let b=play(fresh(['N00','C03']),[]).battle;
 b=play(b,[trap]).battle;
 const r=play(b,['counter-d12-e','fusion-ship-r01'],{fusionSlot:0});
 assert.ok(effects(r,'D12','reveal').length);
 assert.ok(r.events.some(e=>e.kind==='trap-reveal'&&e.cardId===trap));
 assert.equal(r.battle.sides.A.fusionsUsed,0);
});

test('Counter placement is immediate, covered trap remains secret and D08 requires real choice',()=>{
 let b=fresh(['N00','C03']);
 const deadline=b.deadlineMs;
 b.sides.A.hand=['counter-d08-e',trap];
 let r=playImmediateFleetCard(b,'A',0,{},100);
 assert.equal(r.ok,false);assert.equal(r.battle.sides.A.hand.length,2);
 const id=b.sides.A.escorts[1].id;
 r=playImmediateFleetCard(b,'A',0,{counterSupportId:id},100);
 assert.equal(r.ok,true,r.reason);
 assert.equal(r.battle.deadlineMs,deadline);assert.equal(r.battle.turn,'A');
 assert.equal(effects(r,'D08','hide')[0].targetId,id);
 b=r.battle;
 r=playImmediateFleetCard(b,'A',0,{},200);
 assert.equal(r.ok,true,r.reason);
 assert.ok(r.battle.sides.A.defenses.some(d=>d.id===trap&&d.hidden));
 assert.equal(r.events.filter(e=>e.kind==='trap-set').length,1);
 assert.ok(!r.events.some(e=>e.cardId===trap));
});
test('all 138 active Counter variants arm immediately on both sides',async()=>{
 const {ALL_COUNTER_CARDS}=await import('./fleetNext/rules.js');
 assert.equal(ALL_COUNTER_CARDS.length,138);
 for(const c of ALL_COUNTER_CARDS)for(const who of ['A','B']){
  let b=fresh(c.counterFamily==='D18'?['N00']:['N00','C03']);
  if(who==='B'){[b.sides.A,b.sides.B]=[b.sides.B,b.sides.A];b.turn='B';}
  b.sides[who].hand=[c.id];
  const r=playImmediateFleetCard(b,who,0,{counterSupportId:b.sides[who].escorts[0]?.id},100);
  assert.equal(r.ok,true,c.id+' '+who+': '+r.reason);
  assert.equal(r.battle.turn,who,c.id);
  assert.equal(r.battle.deadlineMs,b.deadlineMs,c.id);
  assert.ok(r.battle.sides[who].defenses.some(d=>d.id===c.id),c.id);
 }
});
