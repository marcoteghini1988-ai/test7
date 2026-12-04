// Fully approved rule; named family intentionally does not occupy rejected number 41.
export const STRATEGY_TURN_INHERITANCE_ID='strategy-inherit-robot-turns';
export const STRATEGY_TURN_INHERITANCE_NUMBER='inherit-robot-turns';
export const STRATEGY_TURN_INHERITANCE_CARD=Object.freeze({
 id:STRATEGY_TURN_INHERITANCE_ID,name:'Arsenal Turn Inheritance',nome:'Eredità dei Turni',
 category:'Strategia',categoria:'Strategia',kind:'attack',rarita:'Leggendaria',
 playable:true,nativeFace:true,maxCopiesPerDeck:2,
 effectProposed:'Add all original turns of your discarded Robot Attack cards to one chosen active allied Robot Attack card. Each physical copy counts; the cards stay in discard. Required costs and unique phases are unchanged.',
 effectSpec:Object.freeze({type:'approvedStrategy',number:STRATEGY_TURN_INHERITANCE_NUMBER})
});
