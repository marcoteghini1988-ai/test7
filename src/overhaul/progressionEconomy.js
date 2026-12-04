// Virtual credit economy only. No real-money purchases, cash conversion or wagering.
// All numeric values below are a provisional, centralized balancing proposal.
import {SHIP_RARITIES,rarityIndex} from '../fleetNext/shipRarity.js';
import {packVirtualPrice} from './progressionBalance.js';
import {PACK_POOL_BY_RARITY,PREBUILT_DECKS,OFFICIAL_CARD_BY_ID,acquisitionFor} from './progressionCatalog.js';
export const RARITY_PLAYER_LEVELS=Object.freeze({Comune:1,Rara:8,Epica:20,Leggendaria:32});
export function rarityUnlockedAtPlayerLevel(level=1){
 return [...SHIP_RARITIES].reverse().find(r=>level>=RARITY_PLAYER_LEVELS[r])||'Comune';
}
const pack=(id,name,rarities)=>Object.freeze({id,name,price:packVirtualPrice(rarities),slots:Object.freeze(rarities),
 rarity:SHIP_RARITIES[Math.max(...rarities.map(r=>rarityIndex(r)))],size:rarities.length});
export const VIRTUAL_PACKS=Object.freeze([
 pack('common-5','Rifornimento Comune',Array(5).fill('Comune')),
 pack('rare-5','Dotazione Rara',Array(5).fill('Rara')),
 pack('mixed-5','Squadriglia Comune/Rara',['Comune','Comune','Comune','Rara','Rara']),
 pack('epic-5','Avanguardia Epica',['Comune','Rara','Rara','Comune','Epica']),
 pack('legendary-10','Flotta Leggendaria',['Comune','Comune','Rara','Rara','Rara','Epica','Epica','Rara','Comune','Leggendaria'])
]);
const packById=Object.freeze(Object.fromEntries(VIRTUAL_PACKS.map(p=>[p.id,p])));
const MAX_OWNED=999;
const wallet=inv=>Math.max(0,Math.min(1e9,Math.trunc(Number(inv?.credits)||0)));
const appendHistory=(inventory,entry)=>[...(inventory.collectionHistory||[]),entry].slice(-40);
function grantCopies(inventory,ids){
 const owned={...(inventory.owned||{})};
 for(const id of ids){if(!OFFICIAL_CARD_BY_ID[id])throw Error('Carta inesistente '+id); const n=Math.max(0,Math.floor(Number(owned[id])||0));if(n>=MAX_OWNED)return {ok:false,reason:'Limite di copie raggiunto'};owned[id]=n+1;}
 return {ok:true,owned};
}
export function buyVirtualPack(inventory,packId,playerLevel,{random=Math.random}={}){
 const def=packById[packId];
 if(!def)return {ok:false,reason:'Pacchetto inesistente',inventory};
 if(!Number.isInteger(playerLevel)||playerLevel<RARITY_PLAYER_LEVELS[def.rarity])return {ok:false,reason:'Rarità non sbloccata con XP',inventory};
 if(wallet(inventory)<def.price)return {ok:false,reason:'Crediti virtuali insufficienti',inventory};
 return openPack(inventory,def,def.price,'virtual-pack',random);
}
// A campaign reward is free and is awarded by a separate single-use ledger;
// unlike Shop acquisition it does not need the Shop rarity unlock.
export function grantVirtualRewardPack(inventory,packId,{random=Math.random}={}){
 const def=packById[packId];if(!def)return {ok:false,inventory,reason:'Pacchetto ricompensa inesistente'};
 return openPack(inventory,def,0,'star-reward-pack',random);
}
function openPack(inventory,def,price,historyAction,random){
 // Every slot is selected independently. Duplicates are intentional. If all
 // candidates of a slot have capped inventory, the whole purchase is rejected.
 const transient={...(inventory.owned||{})},cards=[];
 for(const rarity of def.slots){
  const pool=PACK_POOL_BY_RARITY[rarity].filter(id=>(transient[id]||0)<MAX_OWNED);
  if(!pool.length)return {ok:false,reason:'Tutte le copie del grado sono al limite',inventory};
  let r;try{r=Number(random());}catch{return {ok:false,reason:'Estrazione non disponibile',inventory};}
  if(!Number.isFinite(r)||r<0||r>=1)return {ok:false,reason:'Estrazione non valida',inventory};
  const id=pool[Math.floor(r*pool.length)];cards.push(id);transient[id]=(Number(transient[id])||0)+1;
 }
 const next={...inventory,owned:transient,credits:wallet(inventory)-price,
  packsOpened:Math.max(0,Math.floor(Number(inventory.packsOpened)||0))+1,
  collectionHistory:appendHistory(inventory,{action:historyAction,note:def.id,cards:[...cards]})};
 return {ok:true,inventory:next,cards,price,rarities:[...def.slots]};
}
export function buyVirtualPrebuilt(inventory,rarity,playerLevel){
 const def=PREBUILT_DECKS[rarity];if(!def)return {ok:false,reason:'Mazzo inesistente',inventory};
 if(!Number.isInteger(playerLevel)||playerLevel<RARITY_PLAYER_LEVELS[rarity])return {ok:false,reason:'Rarità non sbloccata con XP',inventory};
 if(wallet(inventory)<def.price)return {ok:false,reason:'Crediti virtuali insufficienti',inventory};
 const result=grantCopies(inventory,def.cards);if(!result.ok)return {...result,inventory};
 return {ok:true,inventory:{...inventory,owned:result.owned,credits:wallet(inventory)-def.price,
  collectionHistory:appendHistory(inventory,{action:'virtual-deck',note:def.id})},deck:[...def.cards],price:def.price,cards:[...def.cards]};
}
export function grantExclusiveCard(inventory,id,source){
 const to=acquisitionFor(id);if(!to||to.kind!==source||source==='pack'||source==='prebuilt')return {ok:false,reason:'Fonte carta errata',inventory};
 // A unique unlock is not a repeatable card farm, and preserves prior ownership.
 const owned={...(inventory.owned||{})};const already=(owned[id]||0)>0;owned[id]=Math.max(1,owned[id]||0);
 return {ok:true,already,inventory:{...inventory,owned},cards:already?[]:[id]};
}
export function grantVirtualCredits(inventory,amount){
 if(!Number.isSafeInteger(amount)||amount<0)throw Error('Crediti virtuali non validi');
 return {...inventory,credits:Math.min(1e9,wallet(inventory)+amount)};
}
