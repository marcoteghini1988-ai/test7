// Permanent duplicate crafting was withdrawn on 11 December.
// Higher editions are distinct collectible cards obtained directly via their
// approved Shop, pack, chest or event channels. This compatibility entry point
// fails closed for old saved UI callers, never consumes or grants a card.
export const CARD_RARITY_EVOLUTION_RULE=Object.freeze({
 enabled:false,requiredCopies:null,consumedCopies:0,grantsNextRarityCopy:false,
 directAcquisitionOfHigherRarityPossible:true
});
export function evolveCardByRarityWithDuplicates(_inventory,_source,_findDestination){
 return {ok:false,reason:'Evoluzione a copie rimossa: ottieni la rarità direttamente nel gioco'};
}
