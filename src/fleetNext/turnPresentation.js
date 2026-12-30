import {lightSequence,lightDescriptor} from '../lightBattleSequence.js';
import {FLEET_TURN_SECONDS} from './rules.js';
import {gravitySequence} from '../gravityBattleSequence.js';
import {fleetWeaponProjectiles,weaponVisualCards,weaponShotStartMs,maglioResolutionMs,weaponEffectProfile} from '../maglioBattleVisuals.js';
import {strategyAnimationMs,isAnimatedStrategyCard} from '../strategyBattleTiming.js';
import {counterVisualSequence} from '../counterBattleVisuals.js';
import {shadowActions,shadowVariant,resolvedShadowTiming} from '../shadowBatchSpec.js';

export function fleetResolutionSequence(events=[],selectedCards=[],battle=null,result=null){
 const shown=Array.isArray(events)?events:[];
 const gravity=gravitySequence(shown,battle?.sides,battle?.turn,result,battle?.ply);
 const other=gravity.used.size?shown.filter(e=>!gravity.used.has(e.cardId)&&
  !(gravity.absorbed.has(e.cardId)&&!(e.actualDamage>0))):shown;
 const extraRevealIds=[...new Set(gravity.actions.filter(a=>a.type!=='hold').flatMap(a=>
  [a.shownId,a.absorbedCardId].filter(Boolean)))];
 const shadow=shadowActions(other),hasShadow=shadow.length>0;
 const light=lightSequence(other);
 const remaining=other.filter(e=>!light.used.has(e));
 const ordinaryEvents=hasShadow?remaining.filter(e=>!shadowVariant(e?.cardId)):remaining;
 const ordinaryCards=selectedCards.filter(entry=>{
  const id=typeof entry==='string'?entry:entry?.id;
  return !isAnimatedStrategyCard(id)&&!(hasShadow&&shadowVariant(id));
 });
 for(const a of light.actions)if(!extraRevealIds.includes(a.cardId))extraRevealIds.push(a.cardId);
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
 const otherEnd=Math.max(ordinaryMs,shadowEnd,gravityOffset+gravity.duration);
 const lightCards=light.actions.length?weaponVisualCards(fleetWeaponProjectiles(ordinaryEvents),ordinaryCards,ordinaryEvents,extraRevealIds):[];
 const lightOffset=light.actions.length?Math.max(otherEnd,weaponShotStartMs(lightCards.length)+100):0;
 let tail=0,prelude=0;
 for(const a of light.actions){
  if(a.phase==='copy'&&!lightDescriptor(a.copiedCardId)){
   a.at=prelude-lightOffset;
   prelude+=a.duration;
  }else{a.at=tail;tail+=a.duration;}
 }
 const baseDuration=Math.max(minimum,otherEnd,prelude,lightOffset+tail);
 const ordinaryShots=fleetWeaponProjectiles(ordinaryEvents);
 const shotPrelude=weaponShotStartMs(weaponVisualCards(ordinaryShots,ordinaryCards,ordinaryEvents,extraRevealIds).length,ordinaryShots);
 const contacts=ordinaryShots.map(shot=>({
  cardId:shot.cardId,who:shot.who,at:shotPrelude+(shot.delayMs||0)+(weaponEffectProfile(shot.cardId,shot)?.flightMs||470)
 }));
 const counter=counterVisualSequence(shown,baseDuration,contacts);
 const durationMs=Math.max(baseDuration,counter.durationMs);
 return {durationMs,counterActions:counter.actions,lightActions:light.actions,lightOffset,shadow,shadowOffsetMs,ordinaryCards,ordinaryEvents,extraRevealIds,gravityOffset,gravityActions:gravity.actions};
}
export function fleetResolutionFxMs(events=[],selectedCards=[]){
 return fleetResolutionSequence(events,selectedCards).durationMs;
}
export function releaseFleetTurnAfterEffects(battle,nowMs){
 if(!battle||battle.phase!=='playing')return battle;
 return {...battle,turnStartedAtMs:nowMs,supportSecondsProcessed:0,
  deadlineMs:nowMs+FLEET_TURN_SECONDS*1000};
}
