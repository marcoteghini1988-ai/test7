// Reconciled active strategies, without reactivating archived or unapproved cards.
import {APPROVED_STRATEGY_CARDS,FUSION_SHIP_CARDS,NEXT_COMMON_CARDS,card,weaponNextEvolution} from '../fleetNext/rules.js';
import {TEMP_WEAPON_DURATION} from '../fleetNext/newCardEffects.js';
export const STRATEGY_CORE_CARDS=Object.freeze([...APPROVED_STRATEGY_CARDS]);
export const STRATEGY_FUSION_CARDS=Object.freeze([...FUSION_SHIP_CARDS]);
export const STRATEGY_SYSTEM_CARDS=Object.freeze(NEXT_COMMON_CARDS.filter(c=>c.effectSpec.type==='systemModifier'||c.effectSpec.type==='fieldReset'));
export const OVERHAUL_STRATEGY_CARDS=Object.freeze([...STRATEGY_CORE_CARDS,...STRATEGY_FUSION_CARDS,...STRATEGY_SYSTEM_CARDS]);
export const STRATEGY_CARD_IDS=Object.freeze(OVERHAUL_STRATEGY_CARDS.map(c=>c.id));
export const strategyCatalogCard=id=>OVERHAUL_STRATEGY_CARDS.find(c=>c.id===id)||null;
export const isOverhaulStrategy=id=>STRATEGY_CARD_IDS.includes(id);
// This effect was explicitly described in conversation. Its commercial name,
// rarity, artwork and hand-vs-field target were never fixed. The candidate is
// kept out of official catalog/deck/shop until those decisions are confirmed.
export const STRATEGY_INHERITANCE_CANDIDATE=Object.freeze({
 id:'strategy-inherit-robot-turns',family:'turn-inheritance',status:'approved-concept-details-pending',
 name:'Eredità dei turni (nome di lavoro)',rarity:null,playable:false,previewOnly:true,
 rulesIt:'Somma i turni delle carte Robot Attack nei tuoi scarti e aggiungili alla carta Robot Attack scelta.',
 openDecisions:Object.freeze(['nome','rarità','arte','bersaglio in mano o già nello slot','riutilizzo degli stessi scarti tra più attivazioni'])
});
export function robotPrintedTurns(id){
 const def=card(id),spec=def?.effectSpec;if(spec?.type!=='deployMachine')return 0;
 const n=TEMP_WEAPON_DURATION[id]??spec.durationTurns??1;
 return Number.isInteger(n)&&n>0?n:0;
}
export function strategyTurnInheritancePlan(battle,who,targetMachineId){
 const side=battle?.sides?.[who],ply=Number(battle?.ply);
 if(!side||!Number.isFinite(ply))return {ok:false,reason:'Flotta non disponibile'};
 const sourceCards=(side.discard||[]).map(id=>({id,turns:robotPrintedTurns(id)})).filter(c=>c.turns>0);
 const totalTurns=sourceCards.reduce((n,x)=>n+x.turns,0);
 const target=(side.machines||[]).find(m=>m.id===targetMachineId&&!m.destroyed&&!m.strategyVirtual&&!m.cardDiscarded&&
  m.hp>0&&Number.isFinite(m.untilPly)&&m.untilPly>ply&&Number.isInteger(m.slot)&&m.slot>=0&&m.slot<2&&robotPrintedTurns(m.sourceCardId)>0);
 if(!target)return {ok:false,reason:'Scegli un Robot Attack proprio attivo nello slot'};
 if(!totalTurns)return {ok:false,reason:'Nessun Robot Attack fisico negli scarti'};
 return {ok:true,targetMachineId:target.id,targetCardId:target.sourceCardId,targetSlot:target.slot,
  beforeUntilPly:target.untilPly,afterUntilPly:target.untilPly+2*totalTurns,totalTurns,sourceCards};
}
// Only for preview/explicit future reducer integration. No automatic activation,
// no change to catalog, hand, damage, rarity, energy or discard ownership.
export function applyStrategyTurnInheritance(battle,who,targetMachineId,{emit}={}){
 const plan=strategyTurnInheritancePlan(battle,who,targetMachineId);
 if(!plan.ok)return plan;
 const target=battle.sides[who].machines.find(m=>m.id===plan.targetMachineId);
 target.untilPly=plan.afterUntilPly;
 const fields={cardId:STRATEGY_INHERITANCE_CANDIDATE.id,who,...plan};
 return {...plan,event:emit?emit(battle,who,'strategy','Eredità dei turni · +'+plan.totalTurns+' turni',fields):{kind:'strategy',...fields}};
}
// Current confirmed evolution already supports no owned higher-rarity copy;
// this helper documents/queries the real current evolution relation.
export function strategyDuplicateEvolution(sourceId,hand){
 const target=weaponNextEvolution(sourceId);return target&&Array.isArray(hand)&&hand.filter(id=>id===sourceId).length>=2?target.id:null;
}
if(new Set(STRATEGY_CARD_IDS).size!==STRATEGY_CARD_IDS.length)throw Error('Duplicate Strategy card ID');
