export const STRATEGY_EFFECT_MS=3100;
export const SECOND_STRATEGY_NUMBERS=Object.freeze([11,12,14,21,22,23,24,25,26,27]);
export const isAnimatedStrategyCard=id=>/^strategy-(0[1-9]|10)$/.test(id||'')||
 SECOND_STRATEGY_NUMBERS.some(number=>id===`strategy-${number}`);
export const strategyAnimationMs=event=>event?.kind==='strategy-return'?3600:
 SECOND_STRATEGY_NUMBERS.some(number=>event?.cardId===`strategy-${number}`)?4200:
 STRATEGY_EFFECT_MS;
