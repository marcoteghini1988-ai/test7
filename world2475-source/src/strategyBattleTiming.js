export const STRATEGY_EFFECT_MS=3100;
export const SECOND_STRATEGY_NUMBERS=Object.freeze([11,12,14,21,22,23,24,25,26,27]);
export const THIRD_STRATEGY_IDS=Object.freeze([
 ...[28,29,30,31,32,33].map(n=>`strategy-${n}`),
 ...['c','r','e','l'].map(t=>`strategy-34-${t}`)
]);
export const FOURTH_STRATEGY_IDS=Object.freeze([
 ...[35,36,37,38].flatMap(n=>['c','r','e','l'].map(t=>'strategy-'+n+'-'+t)),
 'strategy-39','strategy-40'
]);
export const COMMAND_STRATEGY_IDS=Object.freeze(['minus','plus'].flatMap(sign=>
 ['c','r','e','l'].map(tier=>'sys-command-'+sign+'-'+tier)));
export const isAnimatedStrategyCard=id=>COMMAND_STRATEGY_IDS.includes(id)||FOURTH_STRATEGY_IDS.includes(id)||/^strategy-(0[1-9]|10)$/.test(id||'')||
 SECOND_STRATEGY_NUMBERS.some(number=>id===`strategy-${number}`)||
 THIRD_STRATEGY_IDS.includes(id);
export const strategyAnimationMs=event=>event?.cardId==='strategy-inherit-robot-turns'?3900:FOURTH_STRATEGY_IDS.includes(event?.cardId)?3600:
 event?.kind==='strategy-return'?
 (event?.cardId?.startsWith('strategy-34-')?4100:3600):
 THIRD_STRATEGY_IDS.includes(event?.cardId)?
 (event.cardId==='strategy-32'?5400:4900):
 SECOND_STRATEGY_NUMBERS.some(number=>event?.cardId===`strategy-${number}`)?4200:
 STRATEGY_EFFECT_MS;
