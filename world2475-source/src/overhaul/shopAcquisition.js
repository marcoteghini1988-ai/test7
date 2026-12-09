// Provisional virtual-credit economy, isolated from combat and real money.
// Existing exclusive sources remain prerequisites for buying duplicate copies.
import {BOSS_DECKS} from './bossDecks.js';
import {OFFICIAL_CARD_BY_ID,acquisitionFor} from './progressionCatalog.js';
import {CARD_VIRTUAL_VALUES} from './progressionBalance.js';
import {RARITY_PLAYER_LEVELS} from './progressionEconomy.js';
import {totalCampaignStars} from './progressionStars.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
export const SINGLE_STAR_REQUIREMENTS=Object.freeze({Comune:10,Rara:35,Epica:100,Leggendaria:180});
const round5=x=>Math.ceil(x/5)*5;
const wallet=inv=>Math.max(0,Number(inv?.credits)||0);
const owns=(inv,id)=>(inv?.owned?.[id]||0)>0;
const unlockedSource=(id,inv,state)=>{
 const a=acquisitionFor(id);if(!a)return false;
 if(a.kind==='pack')return true;
 if(a.kind==='boss')return !!state?.campaignWins?.[a.planetId+':10']&&owns(inv,id);
 return owns(inv,id);
};
const gate=(ok,it,en)=>({ok,it,en});
export function singleShopOffer(id,inventory,state,level){
 const c=OFFICIAL_CARD_BY_ID[id];if(!c)return {...gate(false,'Carta inesistente','Unknown card'),price:0};
 const rarity=c.rarita,price=round5((CARD_VIRTUAL_VALUES[rarity]||0)*2.75),stars=SINGLE_STAR_REQUIREMENTS[rarity]||0;
 let a=gate(true,'Disponibile','Available');
 if(!Number.isInteger(level)||level<RARITY_PLAYER_LEVELS[rarity])a=gate(false,'Livello '+RARITY_PLAYER_LEVELS[rarity],'Level '+RARITY_PLAYER_LEVELS[rarity]);
 else if(!unlockedSource(id,inventory,state))a=gate(false,'Prima ottienila dalla fonte esclusiva','First obtain from the exclusive source');
 else if(totalCampaignStars(state?.campaignStars||{})<stars)a=gate(false,'Raggiungi '+stars+' stelle campagna','Earn '+stars+' campaign stars');
 else if((inventory?.owned?.[id]||0)>=999)a=gate(false,'Limite copie','Copy limit');
 else if(wallet(inventory)<price)a=gate(false,'Crediti insufficienti','Insufficient credits');
 return {...a,price,stars};
}
export const SHOP_BOSS_DECKS=Object.freeze(PHASE16A_CAMPAIGN_PLANETS.map(p=>{
 const d=BOSS_DECKS[p.id];return Object.freeze({...d,id:'boss-deck-'+p.id,name:p.name,price:round5(d.cards.reduce((s,id)=>s+(CARD_VIRTUAL_VALUES[OFFICIAL_CARD_BY_ID[id]?.rarita]||0),0)*1.1)});
}));
export function bossDeckShopOffer(id,inventory,state,level){
 const d=SHOP_BOSS_DECKS.find(d=>d.id===id);if(!d)return {...gate(false,'Mazzo inesistente','Unknown deck'),price:0};
 let a=gate(true,'Disponibile','Available');
 if(!state?.campaignWins?.[d.planetId+':10'])a=gate(false,'Sconfiggi il boss di '+d.name,'Defeat the boss of '+d.name);
 else if(!Number.isInteger(level)||level<RARITY_PLAYER_LEVELS[d.rarity])a=gate(false,'Livello '+RARITY_PLAYER_LEVELS[d.rarity],'Level '+RARITY_PLAYER_LEVELS[d.rarity]);
 else if(d.cards.some(id=>!unlockedSource(id,inventory,state)))a=gate(false,'Prima ottieni le carte esclusive mancanti','First obtain missing exclusive cards');
 else if(wallet(inventory)<d.price)a=gate(false,'Crediti insufficienti','Insufficient credits');
 else {const counts={};for(const id of d.cards)counts[id]=(counts[id]||0)+1;if(Object.entries(counts).some(([id,n])=>(inventory?.owned?.[id]||0)+n>999))a=gate(false,'Limite copie','Copy limit');}
 return {...a,price:d.price};
}
function buy(inventory,offer,ids,source){
 if(!offer.ok)return {ok:false,reason:offer.it,inventory};const owned={...(inventory.owned||{})};
 for(const id of ids)owned[id]=(owned[id]||0)+1;
 return {ok:true,inventory:{...inventory,owned,credits:wallet(inventory)-offer.price,collectionHistory:[...(inventory.collectionHistory||[]),{action:'virtual-shop',note:source,cards:[...ids]}].slice(-40)},price:offer.price,cards:[...ids]};
}
export const buyShopSingle=(inventory,state,level,id)=>buy(inventory,singleShopOffer(id,inventory,state,level),[id],id);
export function buyShopBossDeck(inventory,state,level,id){const d=SHOP_BOSS_DECKS.find(d=>d.id===id);return buy(inventory,bossDeckShopOffer(id,inventory,state,level),d?.cards||[],id);}
