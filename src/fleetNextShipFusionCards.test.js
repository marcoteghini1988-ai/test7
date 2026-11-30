import test from 'node:test';
import assert from 'node:assert/strict';
import {FUSION_SHIP_CARDS,FUSION_SHIP_CARD_BY_ID,card,cardCopyLimit,cardRole} from './fleetNext/rules.js';
import {cardVisualFamily,cardCategoryLabel,cardCategoryColor} from './fleetNext/cardCategory.js';
import {localizedCardText} from './cardTextPresentation.js';
import {canSelectNewGeneric} from './fleetNext/nextDeckLoadout.js';
import {SUPPORT_CATALOG,supportModelIdFor} from './fleetNext/supportCatalog.js';
import {SUPPORT_SKILL_LABELS,skillCount} from './fleetNext/supportAbilities.js';
import {createFleetNextBattle,resolveFleetNextTurn,validateFleetTurn,
 fuseIndependentSupportWithShip,fusionShipUnavailableReason} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {SUPPORT_MAX_LEVEL} from './fleetNext/supportProgression.js';

const roster=()=>[
 {id:supportModelIdFor('N00'),instanceId:'official:n00',slot:0,level:SUPPORT_MAX_LEVEL},
 {id:supportModelIdFor('L02'),instanceId:'official:l02',slot:1,level:SUPPORT_MAX_LEVEL}
];
function fresh(){
 return createFleetNextBattle({
  shipA:'N00',levelA:1,shipB:'C01',levelB:1,
  deckA:[],deckB:[],supportRosterA:roster(),supportRosterB:[],
  ruleset:HP_SYNC_RULESET,mode:'pvp',seed:2026,nowMs:0
 });
}

test('Tredici Carte Navicella Fusione, una per ogni supporto ufficiale',()=>{
 assert.equal(FUSION_SHIP_CARDS.length,SUPPORT_CATALOG.length);
 assert.equal(new Set(FUSION_SHIP_CARDS.map(c=>c.fusionShipId)).size,SUPPORT_CATALOG.length);
 assert.equal(Object.keys(SUPPORT_SKILL_LABELS).length,15);
 for(const c of FUSION_SHIP_CARDS){
  assert.equal(FUSION_SHIP_CARD_BY_ID[c.id],c);
  assert.equal(card(c.id),c);
  assert.equal(c.effectSpec.type,'shipFusion');
  assert.equal(c.category,'Strategia');
  assert.equal(c.categoria,'Strategia');
  assert.equal(c.sottotipo,'Fusione');
  assert.equal(cardRole(c.id),'attack');
  assert.equal(cardVisualFamily(c),'strategy');
  assert.equal(cardCategoryLabel(c),'STRATEGIA');
  assert.equal(cardCategoryColor(c),'#ffb24d');
  for(const [locale,category] of [['it','STRATEGIA'],['en','STRATEGY']]){
   const localized=localizedCardText(c,locale);
   assert.equal(localized.category,category,c.id+' / '+locale);
   assert.ok(localized.name&&localized.description&&localized.rarity,c.id+' / '+locale);
  }
  assert.ok(c.fusionElementId&&c.fusionSkillId);
  assert.equal(cardCopyLimit(c.id),2);
  assert.equal(canSelectNewGeneric(c.id),true);
  assert.equal(c.nativeFace,true);
  assert.equal(c.acquisitionPending,true);
 }
});

test('Tutte le Carte Fusione sono Leggendarie e rappresentano il modello al livello MAX',()=>{
 const models=new Map(SUPPORT_CATALOG.map(s=>[s.shipModelId,s]));
 for(const c of FUSION_SHIP_CARDS){
  const model=models.get(c.fusionShipId);
  assert.ok(model,'Modello sorgente sconosciuto: '+c.fusionShipId);
  assert.equal(c.rarita,'Leggendaria');
  assert.equal(c.raritySource,'fusion-max');
  assert.equal(c.requiresMaxSupportLevel,true);
  assert.equal(c.fusionShipLevel,SUPPORT_MAX_LEVEL);
  assert.match(c.effectProposed,/Leggendaria/);
 }
});

test('Due carte fonde due supporti di madre qualsiasi, stessi HP e due abilità',()=>{
 const b=fresh(),side=b.sides.A;
 assert.equal(side.fusionLimit,2);
 assert.equal(side.escorts.length,2);
 const a=side.escorts[0],c=side.escorts[1];
 a.hp=Math.max(1,a.maxHp-2);
 c.hp=Math.max(1,c.maxHp-2);
 const firstStats=[a.hp,a.maxHp],secondStats=[c.hp,c.maxHp];
 const first=fuseIndependentSupportWithShip(side,'R01',0);
 assert.equal(first.ok,true,first.reason);
 assert.equal(first.fused.hp,firstStats[0]);
 assert.equal(first.fused.maxHp,firstStats[1]);
 assert.ok(first.fused.supportSkillIds.includes('regeneration'));
 assert.ok(first.fused.supportSkillIds.includes('weapon-double'));
 assert.deepEqual(first.fused.elements,['ionic','metallic']);
 const second=fuseIndependentSupportWithShip(side,'L04',1);
 assert.equal(second.ok,true,second.reason);
 assert.equal(second.fused.hp,secondStats[0]);
 assert.equal(second.fused.maxHp,secondStats[1]);
 assert.ok(second.fused.supportSkillIds.includes('reactive-poison'));
 assert.ok(second.fused.supportSkillIds.includes('capacitor'));
 assert.deepEqual(second.fused.elements,['gravity','refrigerant']);
 assert.equal(side.escorts.length,2);
 assert.equal(side.fusionsUsed,2);
 assert.ok(fusionShipUnavailableReason(side,'C02',null));
 assert.equal(skillCount(side,'reactive-poison'),1);
 assert.equal(skillCount(side,'capacitor'),1);
});

test('Il supporto non MAX impedisce la fusione e non consuma la carta',()=>{
 const battle=fresh(),side=battle.sides.A;
 side.escorts[0].supportLevel=SUPPORT_MAX_LEVEL-1;
 side.escorts[1].supportLevel=SUPPORT_MAX_LEVEL-1;
 side.hand=['fusion-ship-r01'];side.deck=[];
 const before=JSON.stringify(battle);
 assert.match(fusionShipUnavailableReason(side,'R01',0),/livello MAX/);
 assert.match(fusionShipUnavailableReason(side,'R01',1),/livello MAX/);
 assert.match(fusionShipUnavailableReason(side,'R01',null),/livello MAX/);
 const denied=fuseIndependentSupportWithShip(side,'R01',0);
 assert.equal(denied.ok,false);
 const attempted=resolveFleetNextTurn(battle,'A',{cards:[0],fusionSlot:0,pass:true},100);
 assert.equal(attempted.ok,false);
 assert.equal(JSON.stringify(battle),before,'Fusione negata senza mutare carte, HP e slot');
});

test('La Carta Fusione può scegliere soltanto lo slot che ha raggiunto MAX',()=>{
 const b=fresh(),side=b.sides.A;
 side.escorts[0].supportLevel=SUPPORT_MAX_LEVEL-1;
 assert.equal(fusionShipUnavailableReason(side,'C02',1),'');
 assert.match(fusionShipUnavailableReason(side,'C02',0),/MAX/);
 const result=fuseIndependentSupportWithShip(side,'C02');
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.fused.slot,1);
 assert.equal(side.escorts[0].fused,false);
 assert.equal(side.escorts[1].fused,true);
});

test('La carta Fusione funziona davvero nella mano senza Centralina materna',()=>{
 const b=fresh();
 const a=b.sides.A;
 assert.equal(a.ships[0].parts.some(p=>p.id==='command'),false);
 a.hand=['fusion-ship-r01'];
 a.deck=[];
 const initial=a.escorts[0];
 const hp=initial.hp,maxHp=initial.maxHp;
 const result=resolveFleetNextTurn(b,'A',{cards:[0],fusionSlot:0,pass:true},100);
 assert.equal(result.ok,true,result.reason);
 const after=result.battle.sides.A;
 assert.equal(after.fusionsUsed,1);
 assert.equal(after.escorts.length,2);
 assert.equal(after.escorts[0].hp,hp);
 assert.equal(after.escorts[0].maxHp,maxHp);
 assert.ok(after.escorts[0].supportSkillIds.includes('weapon-double'));
 assert.ok(result.events.some(e=>e.kind==='fusion'&&e.cardId==='fusion-ship-r01'));
 const bpass=resolveFleetNextTurn(result.battle,'B',{cards:[],pass:true},200);
 assert.equal(bpass.ok,true,bpass.reason);
 bpass.battle.sides.A.hand=['fusion-ship-l04'];
 bpass.battle.sides.A.deck=[];
 const second=resolveFleetNextTurn(bpass.battle,'A',{cards:[0],fusionSlot:1,pass:true},300);
 assert.equal(second.ok,true,second.reason);
 assert.equal(second.battle.sides.A.escorts.length,2);
 assert.equal(second.battle.sides.A.fusionsUsed,2);
});

test('La Fusione si gioca nello slot Strategia insieme alle Strategie numerate',()=>{
 const battle=fresh(),side=battle.sides.A;
 side.hand=['strategy-31','strategy-39','fusion-ship-r01'];side.deck=[];
 const order={cards:[0,1,2],fusionSlot:0,pass:true};
 assert.equal(validateFleetTurn(battle,'A',order),null);
 const result=resolveFleetNextTurn(battle,'A',order,100);
 assert.equal(result.ok,true,result.reason);
 assert.equal(result.battle.sides.A.fusionsUsed,1);
 assert.deepEqual(result.battle.sides.A.attackSlots,
  ['strategy-31','strategy-39','fusion-ship-r01']);
 assert.ok(result.events.some(e=>e.kind==='fusion'&&e.cardId==='fusion-ship-r01'));
});
