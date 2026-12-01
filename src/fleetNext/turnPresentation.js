// La plancia attende la fine degli effetti visivi prima di mostrare il turno seguente.
import {FLEET_TURN_SECONDS} from './rules.js';
import {maglioResolutionMs} from '../maglioBattleVisuals.js';
import {strategyAnimationMs,isAnimatedStrategyCard} from '../strategyBattleTiming.js';

export function fleetResolutionFxMs(events=[],selectedCards=[]){
 const shown=Array.isArray(events)?events:[];
 // La scoperta di una Trappola usa un'animazione di 4,2 secondi.
 const weaponMs=maglioResolutionMs(shown,selectedCards.filter(c=>
  !isAnimatedStrategyCard(typeof c==='string'?c:c?.id)));
 const strategyMs=shown.filter(e=>['strategy','strategy-return'].includes(e?.kind)&&
  isAnimatedStrategyCard(e?.cardId)).reduce((ms,event)=>ms+strategyAnimationMs(event),0);
 if(shown.some(e=>e?.kind==='trap-reveal'))return Math.max(4200,weaponMs,strategyMs);
 // Il punto d'impatto attuale resta visibile per 1,5 secondi.
 if(shown.some(e=>e?.kind==='impact'))return Math.max(1600,weaponMs,strategyMs);
 // Gli effetti passivi e le carte non offensive hanno una breve risoluzione.
 return Math.max(650,weaponMs,strategyMs);
}

export function releaseFleetTurnAfterEffects(battle,nowMs){
 if(!battle||battle.phase!=='playing')return battle;
 // Il limite di 30s parte dopo le animazioni, non alla conferma delle carte.
 // Anche il tempo delle passive a intervalli riparte solo dal turno visibile.
 return {...battle,turnStartedAtMs:nowMs,supportSecondsProcessed:0,
  deadlineMs:nowMs+FLEET_TURN_SECONDS*1000};
}
