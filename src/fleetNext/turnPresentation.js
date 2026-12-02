import {FLEET_TURN_SECONDS} from './rules.js';
import {gravitySequence} from '../gravityBattleSequence.js';
import {fleetWeaponProjectiles,weaponVisualCards,weaponShotStartMs,maglioResolutionMs} from '../maglioBattleVisuals.js';
import {strategyAnimationMs,isAnimatedStrategyCard} from '../strategyBattleTiming.js';
import {shadowActions,shadowVariant,resolvedShadowTiming} from '../shadowBatchSpec.js';

export function fleetResolutionSequence(events=[],selectedCards=[],battle=null,result=null){
 const shown=Array.isArray(events)?events:[];
 const gravity=gravitySequence(shown,battle?.sides,battle?.turn,result,battle?.ply);
 const other=gravity.used.size?shown.filter(e=>!gravity.used.has(e.cardId)&&
  !(gravity.absorbed.has(e.cardId)&&!(e.actualDamage>0))):shown;
 const extraRevealIds=[...new Set(gravity.actions.filter(a=>a.type!=='hold').flatMap(a=>
  [a.shownId,a.absorbedCardId].filter(Boolean)))];
 const shadow=shadowActions(other),hasShadow=shadow.length>0;
 const ordinaryEvents=hasShadow?other.filter(e=>!shadowVariant(e?.cardId)):other;
 const ordinaryCards=selectedCards.filter(entry=>{
  const id=typeof entry==='string'?entry:entry?.id;
  return !isAnimatedStrategyCard(id)&&!(hasShadow&&shadowVariant(id));
 });
 const weaponMs=maglioResolutionMs(ordinaryEvents,ordinaryCards,extraRevealIds);
 const strategyMs=shown.filter(e=>['strategy','strategy-return'].includes(e?.kind)&&isAnimatedStrategyCard(e?.cardId))
  .reduce((ms,event)=>ms+strategyAnimationMs(event),0);
 const trapMs=shown.some(e=>e?.kind==='trap-reveal')?4200:0;
 const ordinaryMs=Math.max(weaponMs,strategyMs,trapMs);
 // A mixed play finishes its other card reveals before the first Shadow reveal.
 const shadowOffsetMs=hasShadow?Math.max(ordinaryMs,ordinaryCards.length?2450:0):0;
 const minimum=shown.some(e=>e?.kind==='impact')?1600:650;
 const shadowEnd=shadowOffsetMs+shadow.length*resolvedShadowTiming.end;
 const reveals=gravity.actions.length?weaponVisualCards(fleetWeaponProjectiles(ordinaryEvents),ordinaryCards,ordinaryEvents,extraRevealIds):[];
 const gravityOffset=gravity.actions.length?Math.max(ordinaryMs,shadowEnd,reveals.length?weaponShotStartMs(reveals.length):0):0;
 const durationMs=Math.max(minimum,ordinaryMs,shadowEnd,gravityOffset+gravity.duration);
 return {durationMs,shadow,shadowOffsetMs,ordinaryCards,ordinaryEvents,extraRevealIds,gravityOffset,gravityActions:gravity.actions};
}
export function fleetResolutionFxMs(events=[],selectedCards=[]){
 return fleetResolutionSequence(events,selectedCards).durationMs;
}
export function releaseFleetTurnAfterEffects(battle,nowMs){
 if(!battle||battle.phase!=='playing')return battle;
 return {...battle,turnStartedAtMs:nowMs,supportSecondsProcessed:0,
  deadlineMs:nowMs+FLEET_TURN_SECONDS*1000};
}
