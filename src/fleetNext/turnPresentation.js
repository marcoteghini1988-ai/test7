import {FLEET_TURN_SECONDS} from './rules.js';
import {maglioResolutionMs} from '../maglioBattleVisuals.js';
import {strategyAnimationMs,isAnimatedStrategyCard} from '../strategyBattleTiming.js';
import {shadowActions,shadowVariant,resolvedShadowTiming} from '../shadowBatchSpec.js';

export function fleetResolutionSequence(events=[],selectedCards=[]){
 const shown=Array.isArray(events)?events:[];
 const shadow=shadowActions(shown),hasShadow=shadow.length>0;
 const ordinaryEvents=hasShadow?shown.filter(e=>!shadowVariant(e?.cardId)):shown;
 const ordinaryCards=selectedCards.filter(entry=>{
  const id=typeof entry==='string'?entry:entry?.id;
  return !isAnimatedStrategyCard(id)&&!(hasShadow&&shadowVariant(id));
 });
 const weaponMs=maglioResolutionMs(ordinaryEvents,ordinaryCards);
 const strategyMs=shown.filter(e=>['strategy','strategy-return'].includes(e?.kind)&&isAnimatedStrategyCard(e?.cardId))
  .reduce((ms,event)=>ms+strategyAnimationMs(event),0);
 const trapMs=shown.some(e=>e?.kind==='trap-reveal')?4200:0;
 const ordinaryMs=Math.max(weaponMs,strategyMs,trapMs);
 // A mixed play finishes its other card reveals before the first Shadow reveal.
 const shadowOffsetMs=hasShadow?Math.max(ordinaryMs,ordinaryCards.length?2450:0):0;
 const minimum=shown.some(e=>e?.kind==='impact')?1600:650;
 const durationMs=Math.max(minimum,ordinaryMs,shadowOffsetMs+shadow.length*resolvedShadowTiming.end);
 return {durationMs,shadow,shadowOffsetMs,ordinaryCards,ordinaryEvents};
}
export function fleetResolutionFxMs(events=[],selectedCards=[]){
 return fleetResolutionSequence(events,selectedCards).durationMs;
}
export function releaseFleetTurnAfterEffects(battle,nowMs){
 if(!battle||battle.phase!=='playing')return battle;
 return {...battle,turnStartedAtMs:nowMs,supportSecondsProcessed:0,
  deadlineMs:nowMs+FLEET_TURN_SECONDS*1000};
}
