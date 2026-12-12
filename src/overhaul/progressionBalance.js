// One place for provisional virtual-credit pacing. No payments or cash value.
export const CARD_VIRTUAL_VALUES=Object.freeze({Comune:32,Rara:75,Epica:220,Leggendaria:540});
const round5=n=>Math.round(n/5)*5;
export const packVirtualPrice=slots=>round5(slots.reduce((sum,r)=>sum+(CARD_VIRTUAL_VALUES[r]||0),0));
// Shop packs are random: protect the value of choosing a single card.
// Separate from strategic prebuilt-deck and legacy card values.
export const SHOP_PACK_CARD_VALUES=Object.freeze({Comune:32,Rara:75,Epica:160,Leggendaria:320});
export const shopPackVirtualPrice=slots=>round5(slots.reduce((sum,r)=>sum+(SHOP_PACK_CARD_VALUES[r]||0),0));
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

/* Approved campaign economy candidates; distinct from historical 12-planet
 * payouts. No credits/mineral on defeat; first victories only grant mineral.
 * Final values are tuning candidates, not real-money items.
 */
export const APPROVED_PLAYER_MAX_LEVEL=100;
export function playerXpThresholdForLevel(level){
 const n=Number(level)||1;
 return 120+n*45+Math.floor(Math.pow(n,1.3)*15);
}
export function advanceApprovedPlayerXp(progress,earned){
 if(!Number.isSafeInteger(earned)||earned<0)throw Error('Invalid XP');
 let level=Math.max(1,Math.min(APPROVED_PLAYER_MAX_LEVEL,Number.isInteger(progress?.level)?progress.level:1));
 let xp=Math.max(0,Number.isSafeInteger(progress?.xp)?progress.xp:0)+earned;
 while(level<APPROVED_PLAYER_MAX_LEVEL&&xp>=playerXpThresholdForLevel(level)){xp-=playerXpThresholdForLevel(level);level++;}
 if(level===APPROVED_PLAYER_MAX_LEVEL)xp=Math.min(xp,playerXpThresholdForLevel(level));
 return {level,xp};
}
export function approvedCampaignBattleReward({order,sectorLevel,boss=false,winner,firstVictory=false,firstPerfectBossVictory=false,rounds=1}={}){
 if(!Number.isInteger(order)||order<1||order>10||!Number.isInteger(sectorLevel)||sectorLevel<1||sectorLevel>10||!['A','B'].includes(winner))return null;
 const played=Math.max(1,Math.min(20,Math.floor(Number(rounds)||1)));
 if(winner==='B')return {xp:Math.max(5,Math.min(12,played)),credits:0,minerals:0,specialCurrency:0,bonusRepairs:0};
 const firstXp=120+order*50+sectorLevel*12+(boss?120:0);
 return {xp:firstVictory?firstXp:Math.floor(firstXp*.2),
  credits:progressionBattleCredits({mode:'campaign',winner:'A',rounds:played,firstVictory,sector:(order-1)*10+sectorLevel,boss}),
  minerals:firstVictory?3+Math.floor((order-1)/2):0,
  specialCurrency:firstPerfectBossVictory&&boss?1+Math.floor((order-1)/4):0,
  bonusRepairs:firstVictory&&boss&&[3,6,9].includes(order)?1:0};
}

/* The new campaign pays conversions in universal mineral, not the older
 * high virtual-credit table. Candidates align with the minimum progression. */
export const APPROVED_MINERAL_CONVERSION_COSTS=Object.freeze({
 mother:Object.freeze({Rara:12,Epica:24,Leggendaria:45}),
 support:Object.freeze({Rara:8,Epica:18,Leggendaria:32})
});
export const approvedMineralConversionCost=(kind,rarity)=>APPROVED_MINERAL_CONVERSION_COSTS[kind]?.[rarity]??null;

// Shared by Mothers and Supports; distinct from post-defeat recovery timers.
export const APPROVED_MACHINE_EVOLUTION_MINUTES=Object.freeze({Rara:180,Epica:360,Leggendaria:720});

const MACHINE_EVOLUTION_NEXT=Object.freeze({Comune:'Rara',Rara:'Epica',Epica:'Leggendaria'});
export function startApprovedMachineEvolution(from,to,now=Date.now()){
 if(!Object.hasOwn(MACHINE_EVOLUTION_NEXT,from)||MACHINE_EVOLUTION_NEXT[from]!==to||!Number.isSafeInteger(now)||now<0)return null;
 const readyAt=now+APPROVED_MACHINE_EVOLUTION_MINUTES[to]*60000;
 return Number.isSafeInteger(readyAt)?{from,to,startedAt:now,readyAt}:null;
}
export function normalizeApprovedMachineEvolution(raw,rarity){
 if(raw?.from!==rarity)return null;
 const safe=startApprovedMachineEvolution(raw.from,raw.to,raw.startedAt);
 return safe&&safe.readyAt===raw.readyAt?safe:null;
}

// One UTC game day, no renewal from moving the offline clock backwards.
export function normalizeApprovedShopPackPurchases(raw,now=Date.now()){
 const today=new Date(now).toISOString().slice(0,10);
 const stored=typeof raw?.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.day)?raw.day:'';
 const day=stored>today?stored:today;
 if(stored!==day||!raw.counts||typeof raw.counts!=='object'||Array.isArray(raw.counts))return {day,counts:{}};
 const counts=Object.fromEntries(Object.entries(raw.counts).filter(([id,n])=>/^shop-pack-[a-z0-9-]{1,48}$/.test(id)&&n===1));
 return {day,counts};
}

// Local reward rule for the future authoritative Normal PvP settlement.
// No amounts are defaulted until the economy values are agreed.
export const APPROVED_NORMAL_PVP_STAR_CURRENCIES=Object.freeze(['credits','buildingMaterials','minerals']);
export function quoteApprovedNormalPvpReward({won,stars}={},amounts){
 if(typeof won!=='boolean'||!Number.isInteger(stars)||stars<0||stars>3||(won?stars===0:stars!==0))return null;
 const result={credits:0,buildingMaterials:0,minerals:0};
 if(!won)return result;
 for(const currency of APPROVED_NORMAL_PVP_STAR_CURRENCIES.slice(0,stars)){
  const amount=amounts?.[currency];
  if(!Number.isSafeInteger(amount)||amount<1)return null;
  result[currency]=amount;
 }
 return result;
}
