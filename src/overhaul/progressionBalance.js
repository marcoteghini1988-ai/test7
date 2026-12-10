// One place for provisional virtual-credit pacing. No payments or cash value.
export const CARD_VIRTUAL_VALUES=Object.freeze({Comune:32,Rara:75,Epica:220,Leggendaria:540});
const round5=n=>Math.round(n/5)*5;
export const packVirtualPrice=slots=>round5(slots.reduce((sum,r)=>sum+(CARD_VIRTUAL_VALUES[r]||0),0));
export const prebuiltVirtualPrice=rarity=>round5(40*CARD_VIRTUAL_VALUES[rarity]*.9);
export const EVOLUTION_CREDIT_COSTS=Object.freeze({Rara:25,Epica:60,Leggendaria:140});
export const DAILY_REWARD_CREDITS=Object.freeze({matches:75,campaign:55,pvp:55,wins:80,survival:90,damage:85,rounds:80});
export const repairVirtualCost=0; // timed repair, no unapproved credit fee
export function progressionBattleCredits({mode,winner,rounds=0,firstVictory=false,sector=1,boss=false}={}){
 if(!['campaign','adventure','pvp'].includes(mode)||!Number.isFinite(rounds)||rounds<1)return 0;
 const played=Math.max(1,Math.min(20,Math.floor(rounds))),region=Math.max(0,Math.min(11,Math.floor((Math.max(1,sector)-1)/10)));
 const win=winner==='A'||winner==='player';
 if(mode==='pvp')return win?75+Math.min(20,played):winner==='draw'?30+Math.min(15,played):12+Math.min(18,played*2);
 if(!win)return 12+Math.min(18,played);
 return firstVictory?90+region*3+(boss?90:0):35+region*2+(boss?20:0);
}
export const chestVirtualCredits=(sectorLevel,regionOrder=1)=>sectorLevel===3?45+Math.max(0,regionOrder-1)*3:sectorLevel===6?90+Math.max(0,regionOrder-1)*5:sectorLevel===9?140+Math.max(0,regionOrder-1)*8:0;
