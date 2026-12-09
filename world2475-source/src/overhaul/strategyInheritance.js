import {card} from '../fleetNext/rules.js';
import {TEMP_WEAPON_DURATION} from '../fleetNext/newCardEffects.js';
import {robotPlan,extendRobotAttackTurns} from './robotBalance.js';
import {STRATEGY_TURN_INHERITANCE_ID} from './strategyInheritanceCard.js';
export function robotPrintedTurns(id){
 const def=card(id),spec=def?.effectSpec;if(spec?.type!=='deployMachine')return 0;
 // Original duration, not the redistributed preview duration or runtime bonus.
 const n=TEMP_WEAPON_DURATION[id]??robotPlan(id)?.originalTurns??spec.weaponProfile?.durationTurns??spec.durationTurns??1;
 return Number.isInteger(n)&&n>0?n:0;
}
export function strategyInheritanceTargets(battle,who){
 const side=battle?.sides?.[who],ply=Number(battle?.ply);
 if(!side||!Number.isFinite(ply))return [];
 return (side.machines||[]).filter(m=>!m.destroyed&&!m.strategyVirtual&&!m.cardDiscarded&&
  m.hp>0&&Number.isFinite(m.untilPly)&&m.untilPly>ply&&Number.isInteger(m.slot)&&m.slot>=0&&m.slot<2&&
  (!m.strategyOriginalOwner||m.strategyOriginalOwner===who)&&robotPrintedTurns(m.sourceCardId)>0);
}
export function strategyTurnInheritancePlan(battle,who,targetMachineId){
 const side=battle?.sides?.[who],ply=Number(battle?.ply);
 if(!side||!Number.isFinite(ply))return {ok:false,reason:'Flotta non disponibile'};
 const sourceCards=(side.discard||[]).map(id=>({id,turns:robotPrintedTurns(id)})).filter(c=>c.turns>0);
 const totalTurns=sourceCards.reduce((n,x)=>n+x.turns,0);
 const target=strategyInheritanceTargets(battle,who).find(m=>m.id===targetMachineId);
 if(!target)return {ok:false,reason:'Scegli un Robot Attack proprio attivo nello slot'};
 if(!totalTurns)return {ok:false,reason:'Nessun Robot Attack fisico negli scarti'};
 return {ok:true,targetMachineId:target.id,targetCardId:target.sourceCardId,targetSlot:target.slot,
  beforeUntilPly:target.untilPly,afterUntilPly:target.untilPly+2*totalTurns,totalTurns,sourceCards};
}
export function strategyInheritanceUnavailable(battle,who){
 const first=strategyInheritanceTargets(battle,who)[0];return strategyTurnInheritancePlan(battle,who,first?.id).reason||'';
}
// Explicitly finite phases retain the chosen slot, not a new free activation.
export function robotInheritedTurnLimitation(id){
 const p=card(id)?.effectSpec?.weaponProfile,s=p?.slug||p?.pattern;
 return new Set(['binary-overload','low-tide','implosore-singolarita','tempeste-silicee','eclissi-quantistica','tenebre-infinite']).has(s)?
  ' · fase unica non ripetuta':null;
}
export function strategyInheritanceChoice(battle,who){
 return [{key:'machine',label:'Robot Attack proprio a cui aggiungere i turni',options:strategyInheritanceTargets(battle,who).map(m=>({value:m.id,label:`Slot ${m.slot+1}: ${m.name||card(m.sourceCardId)?.nome||m.sourceCardId} · ${Math.ceil((m.untilPly-battle.ply)/2)} turni${robotInheritedTurnLimitation(m.sourceCardId)||''}`}))}];
}
export function applyStrategyTurnInheritance(battle,who,targetMachineId,{emit}={}){
 const plan=strategyTurnInheritancePlan(battle,who,targetMachineId);
 if(!plan.ok)return plan;
 const target=battle.sides[who].machines.find(m=>m.id===plan.targetMachineId);
 extendRobotAttackTurns(target,plan.totalTurns,battle.ply);
 const fields={cardId:STRATEGY_TURN_INHERITANCE_ID,who,...plan};
 return {...plan,event:emit?emit(battle,who,'strategy','Eredità dei turni · +'+plan.totalTurns+' turni',fields):{kind:'strategy',...fields}};
}
