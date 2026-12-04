// Visual-only receipt built from an ALREADY committed transaction. It has no
// random draws, wallet mutations, grant functions, or replayable claim action.
import {OFFICIAL_CARD_BY_ID} from './progressionCatalog.js';
const value=n=>Math.max(0,Math.trunc(Number(n)||0));
export function rewardPresentation(result,before,{mode='reward',title='Ricompensa',rarity=null,sourceId=null}={}){
 if(!result?.ok||!result.inventory)return null;
 const beforeCredits=value(before?.credits),afterCredits=value(result.inventory.credits);
 const seen={...(before?.owned||{})};
 const cards=(result.cards||[]).map((id,index)=>{
  const previous=value(seen[id]);seen[id]=previous+1;
  return Object.freeze({id,index,rarity:OFFICIAL_CARD_BY_ID[id]?.rarita||'Comune',duplicate:previous>0,copies:previous+1});
 });
 return Object.freeze({mode,title,rarity,sourceId,beforeCredits,afterCredits,debit:Math.max(0,beforeCredits-afterCredits),awardedCredits:Math.max(0,afterCredits-beforeCredits),cards:Object.freeze(cards)});
}
