// Reconciled active strategies, without reactivating archived or unapproved cards.
import {APPROVED_STRATEGY_CARDS,FUSION_SHIP_CARDS,NEXT_COMMON_CARDS,card,weaponNextEvolution} from '../fleetNext/rules.js';
import {STRATEGY_TURN_INHERITANCE_CARD} from './strategyInheritanceCard.js';
export * from './strategyInheritance.js';
export const STRATEGY_CORE_CARDS=Object.freeze([...APPROVED_STRATEGY_CARDS]);
export const STRATEGY_FUSION_CARDS=Object.freeze([...FUSION_SHIP_CARDS]);
export const STRATEGY_SYSTEM_CARDS=Object.freeze(NEXT_COMMON_CARDS.filter(c=>c.effectSpec.type==='systemModifier'||c.effectSpec.type==='fieldReset'));
export const OVERHAUL_STRATEGY_CARDS=Object.freeze([...STRATEGY_CORE_CARDS,...STRATEGY_FUSION_CARDS,...STRATEGY_SYSTEM_CARDS]);
export const STRATEGY_CARD_IDS=Object.freeze(OVERHAUL_STRATEGY_CARDS.map(c=>c.id));
export const strategyCatalogCard=id=>OVERHAUL_STRATEGY_CARDS.find(c=>c.id===id)||null;
export const isOverhaulStrategy=id=>STRATEGY_CARD_IDS.includes(id);
export const STRATEGY_INHERITANCE_CANDIDATE=STRATEGY_TURN_INHERITANCE_CARD; // compatibility alias, now active
// Current confirmed evolution already supports no owned higher-rarity copy;
// this helper documents/queries the real current evolution relation.
export function strategyDuplicateEvolution(sourceId,hand){
 const target=weaponNextEvolution(sourceId);return target&&Array.isArray(hand)&&hand.filter(id=>id===sourceId).length>=2?target.id:null;
}
if(new Set(STRATEGY_CARD_IDS).size!==STRATEGY_CARD_IDS.length)throw Error('Duplicate Strategy card ID');
