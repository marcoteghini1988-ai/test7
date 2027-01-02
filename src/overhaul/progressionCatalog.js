import {FLEET_ELEMENTS} from '../fleetNext/elementalAffinities.js';
import {dedicatedComboInfo,pairedComboAcquisition,dedicatedPackDefinition,dedicatedPackPrice,dedicatedPackGroups,dedicatedPacksForShop} from '../fleetNext/pairedComboAcquisition.js';

import {APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_TEN_CAMPAIGN_ENCOUNTERS} from '../officialBossMotherShips.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';
// Single public acquisition partition for the playable launch catalog.
// No new card definitions; archivio legacy and non-playable cards are excluded.
import {card,cardCopyLimit} from '../fleetNext/rules.js';
import {NEXT_COMMON_AVAILABLE,canSelectNewGeneric,isApprovedPremadeEligible,isApprovedReservedPrebuiltCard,NEXT_CARD_COSTS,MAX_WEAPON_INVENTORY_COPIES} from '../fleetNext/nextDeckLoadout.js';
import {characterList} from '../fleetNext/launchCharacters.js';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {STARTER_CARD_IDS,validateOfficialDeck,APPROVED_TRAILFORGE_STARTER_DECKS} from './starterDecks.js';
import {prebuiltVirtualPrice,packVirtualPrice,shopPackVirtualPrice,normalizeApprovedShopPackPurchases} from './progressionBalance.js';
const canonical=[...new Map([...NEXT_COMMON_AVAILABLE,...characterList].map(c=>[c.id,card(c.id)||c])).values()]
 .filter(c=>canSelectNewGeneric(c.id)&&c.playable!==false&&!c.archiveOnly&&cardCopyLimit(c.id)>0);
const legacyCatalog=Object.freeze(canonical.filter(c=>!c.expansion&&!c.comboPairId).sort((a,b)=>a.id.localeCompare(b.id)));
// Append expansions; never shift legacy album numbers or progression assignments.
export const OFFICIAL_CARD_CATALOG=Object.freeze([...legacyCatalog,...canonical.filter(c=>c.expansion&&!c.standaloneCombo).sort((a,b)=>a.id.localeCompare(b.id)),...canonical.filter(c=>c.standaloneCombo&&!/^standalone-combo-miste-(0[4-9]|1[0-2])$/.test(c.id)).sort((a,b)=>a.id.localeCompare(b.id)),...canonical.filter(c=>c.standaloneCombo&&/^standalone-combo-miste-(0[4-9]|1[0-2])$/.test(c.id)).sort((a,b)=>a.id.localeCompare(b.id)),...canonical.filter(c=>c.comboPairId).sort((a,b)=>a.id.localeCompare(b.id))]);
export const OFFICIAL_CARD_BY_ID=Object.freeze(Object.fromEntries(OFFICIAL_CARD_CATALOG.map(c=>[c.id,c])));
export function categoryOf(c){const raw=c?.kind==='character'?'Personaggio':c?.category||c?.categoria||'Altro';return ['Difesa','Trappola'].includes(raw)?'Counter':raw;}
const starterSet=new Set(STARTER_CARD_IDS);
const allocated=new Set(OFFICIAL_CARD_CATALOG.filter(c=>c.pool==='boss'||c.acquisition==='boss_victory').map(c=>c.id));
const choose=(rarity,category,n=1)=>{
 const found=legacyCatalog.filter(c=>c.rarita===rarity&&categoryOf(c)===category&&!allocated.has(c.id)&&!starterSet.has(c.id));
 if(found.length<n)throw Error('Acquisition pool insufficient: '+rarity+' '+category);
 const selected=found.slice(0,n).map(c=>c.id);selected.forEach(id=>allocated.add(id));return selected;
};
export const PREBUILT_EXCLUSIVE_IDS=Object.freeze(Object.fromEntries(SHIP_RARITIES.map(r=>[r,Object.freeze([
 ...choose(r,'Robot Attack',1),...choose(r,'Strategia',1),...choose(r,'Terreno',1)
])])));
export const LEVEL_CARD_REWARDS=Object.freeze([5,10,16,22,28,34,40,46].map((level,i)=>Object.freeze({
 level,cardId:choose(SHIP_RARITIES[Math.floor(i/2)],i%2===0?'Robot Attack':'Terreno',1)[0]
})));
export const SECRET_REGION_CARD_REWARDS=Object.freeze(Object.fromEntries(PHASE16A_CAMPAIGN_PLANETS.map((p,i)=>[
 p.id,Object.freeze({planetId:p.id,sectorLevel:3,cardId:choose(SHIP_RARITIES[Math.floor(i/3)],'Terreno',1)[0]})
])));
// Additional unique card rewards from the aggregate campaign star map.
export const CAMPAIGN_STAR_REWARDS=Object.freeze([
 {stars:3,kind:'credits',credits:90},{stars:10,kind:'pack',packId:'common-5'},
 {stars:20,kind:'card',cardId:choose('Comune','Counter')[0]},
 {stars:35,kind:'pack',packId:'rare-5'},{stars:60,kind:'credits',credits:250},
 {stars:90,kind:'card',cardId:choose('Rara','Counter')[0]},
 {stars:120,kind:'pack',packId:'epic-5'},
 {stars:180,kind:'card',cardId:choose('Epica','Counter')[0]},
 {stars:240,kind:'pack',packId:'legendary-10'},
 {stars:300,kind:'card',cardId:choose('Leggendaria','Counter')[0]},
 {stars:360,kind:'credits',credits:1500}
].map(Object.freeze));
const starMap=new Map(CAMPAIGN_STAR_REWARDS.filter(r=>r.kind==='card').map(r=>[r.cardId,r.stars]));
const prebuiltMap=new Map(Object.entries(PREBUILT_EXCLUSIVE_IDS).flatMap(([r,ids])=>ids.map(id=>[id,r])));
const levelMap=new Map(LEVEL_CARD_REWARDS.map(x=>[x.cardId,x.level]));
const chestSet=new Set(Object.values(SECRET_REGION_CARD_REWARDS).map(x=>x.cardId));
export function acquisitionFor(id){
 const pair=pairedComboAcquisition(id);if(pair)return {...pair,label:(pair.type==='combinata'?'Pacchetto Combinata (coppia completa)':'Pacchetto Combo')+' · '+(pair.shopElement?'Shop '+FLEET_ELEMENTS[pair.shopElement].name:'Shop Home')};
 const c=OFFICIAL_CARD_BY_ID[id];if(!c)return null;
 if(c.pool==='boss'||c.acquisition==='boss_victory')return {kind:'boss',planetId:c.planetId,label:'Vittoria contro il boss'};
 if(starterSet.has(id))return {kind:'pack',starter:true,label:'Pacchetti (anche mazzi di partenza)'};
 if(prebuiltMap.has(id))return {kind:'prebuilt',rarity:prebuiltMap.get(id),label:'Esclusiva mazzo predefinito'};
 if(levelMap.has(id))return {kind:'reward',level:levelMap.get(id),label:'Ricompensa progressione'};
 if(starMap.has(id))return {kind:'stars',stars:starMap.get(id),label:'Ricompensa stelle campagna'};
 if(chestSet.has(id))return {kind:'hidden',label:'Esplorazione — scoperta segreta'};
 return {kind:'pack',label:'Pacchetti'};
}
export const PACK_POOL_BY_RARITY=Object.freeze(Object.fromEntries(SHIP_RARITIES.map(r=>[
 r,Object.freeze(OFFICIAL_CARD_CATALOG.filter(c=>c.rarita===r&&acquisitionFor(c.id).kind==='pack'&&!c.comboPairId).map(c=>c.id))
])));
export const PREBUILT_DECKS=Object.freeze(Object.fromEntries(SHIP_RARITIES.map((rarity,i)=>{
 const ids=[...PREBUILT_EXCLUSIVE_IDS[rarity]],counts=Object.fromEntries(ids.map(id=>[id,1]));
 const selected=PACK_POOL_BY_RARITY[rarity].map(id=>OFFICIAL_CARD_BY_ID[id]).filter(c=>!c.expansion);
 const add=(category,goal,predicate=()=>true,matchGoal=false)=>{
  const pool=selected.filter(c=>categoryOf(c)===category&&predicate(c));let tries=0;
  while(ids.filter(id=>categoryOf(OFFICIAL_CARD_BY_ID[id])===category&&(!matchGoal||predicate(OFFICIAL_CARD_BY_ID[id]))).length<goal&&tries<pool.length*6&&ids.length<40){
   const c=pool[tries++%pool.length];if((counts[c.id]||0)>=cardCopyLimit(c.id))continue;
   ids.push(c.id);counts[c.id]=(counts[c.id]||0)+1;
  }
 };
 // Three starter elements in every ready deck, independently of chosen
 // Mother; later players can exchange cards to suit their boss Mother.
 const starterElements=['plasma','cryogenic','refrigerant'];
 for(const element of starterElements)add('Energia',4,c=>c.elementId===element,true);
 add('Energia',12);
 for(const element of starterElements)add('Robot Attack',4,c=>c.elementId===element,true);
 add('Robot Attack',13);
 add('Counter',5);add('Strategia',5);
 for(const element of starterElements){if(ids.filter(id=>categoryOf(OFFICIAL_CARD_BY_ID[id])==='Terreno').length>=3)break;add('Terreno',1,c=>c.elementId===element&&c.variant==='equilibrato',true);}
 add('Terreno',3);add('Personaggio',2);
 // Exactly 40; fill with real cards under official copy limits.
 for(let n=0;ids.length<40&&n<selected.length*6;n++){const c=selected[n%selected.length];if((counts[c.id]||0)>=cardCopyLimit(c.id))continue;ids.push(c.id);counts[c.id]=(counts[c.id]||0)+1;}
 const error=validateOfficialDeck(ids,{rarity});if(error)throw Error('Prebuilt '+rarity+': '+error);
 return [rarity,Object.freeze({id:'prebuilt-'+rarity,rarity,cards:Object.freeze(ids),exclusiveIds:PREBUILT_EXCLUSIVE_IDS[rarity],price:prebuiltVirtualPrice(rarity)})];
})));
export function collectionAlbum(owned={}){
 return OFFICIAL_CARD_CATALOG.map(c=>Object.freeze({id:c.id,name:c.name||c.nome||c.id,rarity:c.rarita,
  category:categoryOf(c),elementId:c.elementId||null,owned:Math.max(0,Number(owned[c.id])||0),
  acquisition:acquisitionFor(c.id)}));
}
export function collectionSummary(owned={}){
 const total=OFFICIAL_CARD_CATALOG.length,obtained=OFFICIAL_CARD_CATALOG.filter(c=>(owned[c.id]||0)>0).length;
 return {total,obtained,missing:total-obtained,percentage:Math.round(obtained*100/Math.max(total,1))};
}

// Forty fixed opponent decks, NOT Shop merchandise, plus three player starters.
// The 90 ordinary opponents are grouped in three runs of three per territory.
// Each run has a native-element strategy and card tiers that follow the actual
// machine rarity progression. Numerical tuning remains a balance candidate.
const archetypes=Object.freeze({
 assault:Object.freeze({label:'Assalto',counts:{'Robot Attack':18,Energia:8,Counter:6,Strategia:4,Terreno:3,Personaggio:1},terrain:'offensivo'}),
 defense:Object.freeze({label:'Difesa',counts:{'Robot Attack':12,Energia:8,Counter:10,Strategia:6,Terreno:3,Personaggio:1},terrain:'difensivo'}),
 control:Object.freeze({label:'Controllo',counts:{'Robot Attack':14,Energia:8,Counter:7,Strategia:7,Terreno:3,Personaggio:1},terrain:'equilibrato'})
});
const regionStyles=Object.freeze({
 ionic:['assault','control','defense'],plasma:['assault','defense','control'],refrigerant:['defense','control','assault'],
 void:['control','defense','assault'],metallic:['assault','defense','control'],cryogenic:['defense','assault','control'],
 aerial:['control','assault','defense'],radiant:['control','defense','assault'],mineral:['defense','control','assault'],gravity:['control','assault','defense']
});
const bossRoles=['control','assault','assault','control','assault','defense','assault','control','defense','control'];
const rarityRank=r=>SHIP_RARITIES.indexOf(r);
const regionGroupRarity=(order,group)=>{
 const ranks=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===order&&Math.floor((e.sectorLevel-1)/3)===group)
  .map(e=>rarityRank(e.rarity)).sort((a,b)=>a-b);
 return SHIP_RARITIES[ranks[1]];
};
const roleWeight=(c,category,style)=>{
 const spec=c.effectSpec||{},p=spec.weaponProfile||{};
 const pattern=[spec.damageMode,p.pattern,p.slug,c.counterFamily,c.name,c.descriptionIt,c.effectProposed].filter(Boolean).join(' ').toLowerCase();
 if(category==='Robot Attack'){
  const damage=Number(p.baseDamage??spec.baseDamage??0),duration=Number(spec.durationTurns??p.durationTurns??1);
  if(style==='assault')return Math.min(15,damage/12)+(duration===1?8:0)+(/multi|salvo|raffica|burst|area/.test(pattern)?7:0);
  if(style==='defense')return (duration>1?10:0)+(/guard|shield|heal|cura|difesa|recuper|prote/.test(pattern)?15:0);
  return (/energia|enemy|avvers|slot|counter|control|blocc|scart|tempo|riduc|sospend/.test(pattern)?15:0)+(duration>1?6:0);
 }
 if(category==='Counter'){
  if(style==='defense')return (c.counterMode==='open'?8:0)+(/guard|shield|corazza|absorb|assorb|heal|cura|prote/.test(pattern)?12:0);
  if(style==='control')return (c.counterMode==='covered'?8:0)+(/lock|block|blocc|sigillo|steal|ruba|sospend|annull|tempo/.test(pattern)?12:0);
  return /retali|reprisal|contratt|danno|damage/.test(pattern)?12:0;
 }
 if(category==='Strategia'){
  if(style==='assault')return /robot|attacco|pesca|draw|arma/.test(pattern)?10:0;
  if(style==='defense')return /cura|heal|difesa|repair|recuper|prote/.test(pattern)?10:0;
  return /annull|sospend|blocc|scart|energia|rimo|tempo/.test(pattern)?10:0;
 }
 return 0;
};
function makeApprovedReferenceDeck({id,element,style,rarityCap,order,group=null,guardian=null,shopPlan=null,territoryMarket=false}){
 const plan=shopPlan||archetypes[style],max=rarityRank(rarityCap),counts={},cards=[];
 const ordinary=legacyCatalog.filter(c=>c.pool!=='boss'&&c.acquisition!=='boss_victory'&&isApprovedPremadeEligible(c.id)&&rarityRank(c.rarita)>=0);
 const pool=ordinary.filter(c=>rarityRank(c.rarita)<=max);
 const score=(c,category)=> (c.elementId===element?100:territoryMarket&&(!c.elementId||c.elementId==='neutral')?70:0)+roleWeight(c,category,style)+rarityRank(c.rarita)*2+
  (category==='Terreno'&&c.variant===plan.terrain?36:0);
 const add=c=>{if(!c||(counts[c.id]||0)>=cardCopyLimit(c.id))return false;counts[c.id]=(counts[c.id]||0)+1;cards.push(c.id);return true;};
 const ranked=(rows,category)=>rows.slice().sort((a,b)=>score(b,category)-score(a,category)||a.id.localeCompare(b.id));
 const capacity=rows=>rows.reduce((n,c)=>n+Math.max(0,cardCopyLimit(c.id)-(counts[c.id]||0)),0);
 const fillFrom=(rows,target,start,category)=>{
  const candidates=ranked(rows,category);
  for(let pass=0;cards.length-start<target&&pass<5;pass++)for(const c of candidates){
   if(cards.length-start>=target)break;
   if((counts[c.id]||0)<=pass)add(c);
  }
 };
 const fill=(category,n)=>{
  if(!n)return;
  const candidates=pool.filter(c=>categoryOf(c)===category),themed=candidates.filter(c=>c.elementId===element),start=cards.length;
  const nativeTarget=territoryMarket?n:category==='Energia'?Math.min(n,4):category==='Robot Attack'?Math.ceil(n*.65):category==='Terreno'?n:0;
  // Guarantee the physical matching Energy and native attacks first.
  if(nativeTarget){
   const wanted=Math.min(nativeTarget,capacity(themed));
   if(max>0){
    const lower=themed.filter(c=>rarityRank(c.rarita)<max);
    fillFrom(lower,Math.min(Math.ceil(wanted*.5),capacity(lower)),start,category);
   }
   fillFrom(themed,wanted,start,category);
  }
  // Progression decks mix lower editions with a bounded number at the current
  // cap; skill/affinity matters, not just sorting everything by highest rarity.
  if(max>0){
   const lower=candidates.filter(c=>rarityRank(c.rarita)<max);
   fillFrom(lower,Math.min(n,Math.max(cards.length-start,Math.ceil(n*.6))),start,category);
  }
  fillFrom(candidates,n,start,category);
  if(cards.length-start!==n)throw Error('Approved opponent deck incomplete '+id+' '+category);
 };
 const composition=guardian?{...plan.counts,Strategia:plan.counts.Strategia+1,Personaggio:0}:plan.counts;
 for(const [category,n] of Object.entries(composition))fill(category,n);
 // Only advanced ordinary opponents receive one or two individual
 // Legendary cards, never a whole Legendary deck.
 const legendaryBudget=!shopPlan&&!guardian&&order>=7?(order>=9?2:1):0;
 for(let n=0;n<legendaryBudget;n++){
  const candidates=ranked(ordinary.filter(c=>categoryOf(c)==='Robot Attack'&&c.rarita==='Leggendaria'&&c.elementId===element&&(counts[c.id]||0)<cardCopyLimit(c.id)),'Robot Attack');
  const at=cards.findIndex(id=>categoryOf(OFFICIAL_CARD_BY_ID[id])==='Robot Attack'&&OFFICIAL_CARD_BY_ID[id].rarita!=='Leggendaria');
  if(at<0||!candidates.length)throw Error('Missing advanced native Legendary '+id);
  counts[cards[at]]--;cards[at]=candidates[0].id;counts[cards[at]]=(counts[cards[at]]||0)+1;
 }
 const error=validateOfficialDeck(cards);
 if(error||cards.some(id=>!isApprovedPremadeEligible(id)))throw Error('Approved opponent deck '+id+': '+(error||'reserved card'));
 return Object.freeze({id,name:guardian?guardian.name+' · Mazzo Guardiano':plan.label+' · '+element,element,style,rarityCap,order,group,legendaryBudget,
  kind:shopPlan?'shop':guardian?'boss':'strategic',npcOnly:!shopPlan,bossEncounterId:guardian?.bossEncounterId||null,
  cards:Object.freeze(cards)});
}
let approvedReferenceDeckCache=null;
export function approvedReferenceDecks(){
 if(approvedReferenceDeckCache)return approvedReferenceDeckCache;
 const starters=Object.values(APPROVED_TRAILFORGE_STARTER_DECKS).map(d=>Object.freeze({...d,id:'starter-'+d.id,kind:'starter',npcOnly:false,rarityCap:'Comune',cards:d.cards}));
 const strategic=APPROVED_TEN_GUARDIAN_ROSTER.flatMap(g=>regionStyles[g.element].map((style,group)=>makeApprovedReferenceDeck({id:'strategic-'+g.element+'-'+style,element:g.element,style,order:g.order,group,rarityCap:regionGroupRarity(g.order,group)})));
 const boss=APPROVED_TEN_GUARDIAN_ROSTER.map((g,i)=>{
  const native=nativeMotherRarity(g.motherId)||g.nativeRarity||'Leggendaria';
  const cap=SHIP_RARITIES[Math.max(rarityRank(native),rarityRank(regionGroupRarity(g.order,2)))];
  return makeApprovedReferenceDeck({id:'guardian-deck-'+g.element,element:g.element,style:bossRoles[i],order:g.order,rarityCap:cap,guardian:g});
 });
 const all=[...starters,...strategic,...boss];
 if(all.length!==43||new Set(all.map(d=>d.id)).size!==43||all.some(d=>d.cards.length!==40||d.cards.some(id=>!isApprovedPremadeEligible(id))))throw Error('Approved 43 deck registry invalid');
 approvedReferenceDeckCache=Object.freeze(all);
 return approvedReferenceDeckCache;
}
export function approvedOpponentDeckForEncounter(encounter){
 if(!encounter)return null;
 const decks=approvedReferenceDecks();
 if(encounter.kind==='boss')return decks.find(d=>d.kind==='boss'&&d.bossEncounterId===encounter.id)||null;
 if(encounter.kind!=='preboss'||!Number.isInteger(encounter.sectorLevel)||encounter.sectorLevel<1||encounter.sectorLevel>9)return null;
 const group=Math.floor((encounter.sectorLevel-1)/3);
 return decks.find(d=>d.kind==='strategic'&&d.element===encounter.element&&d.order===encounter.order&&d.group===group)||null;
}
 
// A reserved or Combo edition is never automatically assigned to a channel.
// Normal cards remain eligible for direct rarity acquisition; channel
// overrides for the reserved catalogue must be supplied by later decisions.
export function approvedCardAcquisitionStatus(id){
 const pair=pairedComboAcquisition(id);if(pair)return pair;
 if(isApprovedReservedPrebuiltCard(id))return {kind:'pending-special',available:false};
 if(!isApprovedPremadeEligible(id)||!OFFICIAL_CARD_BY_ID[id]||(OFFICIAL_CARD_BY_ID[id].pool==='boss'||OFFICIAL_CARD_BY_ID[id].acquisition==='boss_victory'))return {kind:'dedicated',available:false};
 return {kind:'ordinary',available:true};
}
// Compatibility caller: these encounter decks are never granted or sold.
export function quoteApprovedReferenceDeck(_inventory,_deckId,_context={}){
 return {ok:false,reason:'Mazzo riservato agli avversari della campagna, non acquistabile'};
}
 
export function approvedOrdinaryPackPool(rarity,market){
 if(!SHIP_RARITIES.includes(rarity))return [];
 return OFFICIAL_CARD_CATALOG.filter(c=>c.rarita===rarity&&(!market||c.elementId===market.element)&&!dedicatedComboInfo(c.id)&&approvedCardAcquisitionStatus(c.id).available).map(c=>c.id);
}
export function approvedOrdinarySinglePool(rarity,market){return approvedOrdinaryPackPool(rarity,market);}
export function quoteApprovedSingleCard(inventory,id,shopRarity,market){
 if(dedicatedComboInfo(id))return {ok:false,reason:'Disponibile soltanto nei pacchetti dedicati'};
 const c=OFFICIAL_CARD_BY_ID[id];
 if(!c||!approvedCardAcquisitionStatus(id).available||(market&&c.elementId!==market.element))return {ok:false,reason:'Canale di acquisizione speciale da definire'};
 if(!SHIP_RARITIES.includes(shopRarity)||rarityRank(shopRarity)<rarityRank(c.rarita))return {ok:false,reason:'Rarità Shop bloccata'};
 const price=market?.price(NEXT_CARD_COSTS[c.rarita])??NEXT_CARD_COSTS[c.rarita],copies=inventory?.owned?.[id]||0;
 const cap=categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(id);
 if(!Number.isInteger(price)||price<1||!Number.isFinite(inventory?.credits)||inventory.credits<price)return {ok:false,reason:'Crediti insufficienti'};
 if(copies>=cap)return {ok:false,reason:'Limite inventario raggiunto'};
 return {ok:true,price,cardId:id,inventory:{...inventory,credits:inventory.credits-price,owned:{...inventory.owned,[id]:copies+1}}};
}

/* Arena card stakes are game-only inventory items, never money or cash value.
 * Only cards confirmed to be repeatably obtainable qualify. Unique rewards,
 * Guardian/Mystic cards, one-off rewards, pending reserved cards and combos
 * remain protected. When acquisition channels are finalized, eligibility may
 * expand only for explicitly repeatable cards.
 */
export function approvedWagerCardEligible(id){
 const c=OFFICIAL_CARD_BY_ID[id],status=approvedCardAcquisitionStatus(id),acquisition=acquisitionFor(id);
 return Boolean(c&&!dedicatedComboInfo(id)&&status.available&&acquisition?.kind==='pack'&&!c.unique&&!c.oneTime&&!c.archiveOnly&&c.playable!==false);
}
const wagerCopyCap=c=>categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(c.id);
export function quoteApprovedCardWager(inventory,cardIds){
 if(!Array.isArray(cardIds)||cardIds.length<1||cardIds.length>2)return {ok:false,reason:'one_or_two_cards'};
 if(!cardIds.every(approvedWagerCardEligible))return {ok:false,reason:'protected_card'};
 const cards=cardIds.map(id=>OFFICIAL_CARD_BY_ID[id]),rarity=cards[0].rarita,category=categoryOf(cards[0]);
 if(!cards.every(c=>c.rarita===rarity&&categoryOf(c)===category))return {ok:false,reason:'same_rarity_and_category'};
 const counts=Object.fromEntries([...new Set(cardIds)].map(id=>[id,cardIds.filter(x=>x===id).length]));
 if(!Object.entries(counts).every(([id,n])=>Number.isInteger(inventory?.owned?.[id])&&inventory.owned[id]>=n))return {ok:false,reason:'not_owned'};
 const rewardCandidates=OFFICIAL_CARD_CATALOG.filter(c=>approvedWagerCardEligible(c.id)&&c.rarita===rarity&&categoryOf(c)===category&&!counts[c.id]&&(inventory?.owned?.[c.id]||0)<wagerCopyCap(c)).map(c=>c.id);
 if(rewardCandidates.length<cardIds.length)return {ok:false,reason:'insufficient_distinct_rewards'};
 return {ok:true,rarity,category,stake:[...cardIds],counts,rewardCandidates};
}

/** Shared ordinary random rewards for free game packs and treasure payouts.
 * All weights are balancing candidates; special reserved cards never leak
 * through this ordinary pool. The caller commits rewards and claim together.
 */
export const APPROVED_REWARD_RARITY_WEIGHTS=Object.freeze([55,28,12,5]);
export function drawApprovedProgressionCards(inventory,count,maxRarity,random=Math.random){
 const max=SHIP_RARITIES.indexOf(maxRarity);
 if(!Number.isInteger(count)||count<0||count>20||max<0||typeof random!=='function')return {ok:false,reason:'invalid_reward',inventory};
 const next={...inventory,owned:{...inventory.owned}},cards=[];
 const draw=()=>{const n=random();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Invalid random draw');return n;};
 for(let i=0;i<count;i++){
  const tiers=SHIP_RARITIES.slice(0,max+1).map((rarity,rank)=>({weight:APPROVED_REWARD_RARITY_WEIGHTS[rank],
   pool:approvedOrdinaryPackPool(rarity).filter(id=>{const c=OFFICIAL_CARD_BY_ID[id];return c&&(next.owned[id]||0)<wagerCopyCap(c);})})).filter(t=>t.pool.length);
  if(!tiers.length)break;
  const total=tiers.reduce((sum,t)=>sum+t.weight,0);let pick=draw()*total,chosen=tiers.at(-1);
  for(const tier of tiers){pick-=tier.weight;if(pick<0){chosen=tier;break;}}
  const id=chosen.pool[Math.floor(draw()*chosen.pool.length)];next.owned[id]=(next.owned[id]||0)+1;cards.push(id);
 }
 return {ok:true,inventory:next,cards,undelivered:count-cards.length};
}

/* Free in-game currency Shop packs. A candidate five-card pack guarantees
 * one card of its advertised rarity, then mixed draws no higher than that.
 * No ordinary pack can contain any of the reserved/event-only IDs.
 */
const shopPack=(id,rarity,kind,slots)=>Object.freeze({
 id,rarity,kind,slots:Object.freeze(slots),count:slots.length,dailyLimit:kind==='mixed'||rarity==='Leggendaria'?1:null,
 minShopRarity:slots.reduce((max,r)=>rarityRank(r)>rarityRank(max)?r:max,'Comune'),
 price:shopPackVirtualPrice(slots)
});
export const APPROVED_SHOP_PACKS=Object.freeze([
 ...SHIP_RARITIES.map((rarity,i)=>shopPack('shop-pack-'+i,rarity,'base',Array(5).fill(rarity))),
 shopPack('shop-pack-mixed-common','Comune','mixed',['Comune','Comune','Comune','Comune','Rara']),
 shopPack('shop-pack-mixed-rare','Rara','mixed',['Rara','Rara','Rara','Epica','Epica'])
]);
export const approvedShopPacksForMarket=market=>[...APPROVED_SHOP_PACKS,...dedicatedPacksForShop(market)];
export const approvedShopPackDefinition=id=>APPROVED_SHOP_PACKS.find(p=>p.id===id)||dedicatedPackDefinition(id);
function quoteDedicatedPack(inventory,entry,shopRarity,market){
 const pack={...entry,price:dedicatedPackPrice(entry,market)},fail=reason=>({ok:false,reason,inventory});
 if(!SHIP_RARITIES.includes(shopRarity)||rarityRank(shopRarity)<rarityRank(pack.rarity))return fail('Si sblocca con la rarità '+pack.rarity);
 const groups=dedicatedPackGroups(pack,market).filter(ids=>ids.every(id=>OFFICIAL_CARD_BY_ID[id]&&(inventory.owned?.[id]||0)<wagerCopyCap(OFFICIAL_CARD_BY_ID[id])));
 if(!groups.length)return fail('Nessun pacchetto completo disponibile in questo Shop');
 if(!Number.isFinite(inventory?.credits)||inventory.credits<pack.price)return fail('Crediti insufficienti');
 return {ok:true,pack,groups};
}
export function quoteApprovedShopPack(inventory,packId,shopRarity,now=Date.now(),market){
 const special=dedicatedPackDefinition(packId);if(special)return quoteDedicatedPack(inventory,special,shopRarity,market);
 const entry=APPROVED_SHOP_PACKS.find(p=>p.id===packId);
 const pack=entry&&market?{...entry,price:market.price(entry.price)}:entry;
 if(!pack||!SHIP_RARITIES.includes(shopRarity)||rarityRank(shopRarity)<rarityRank(pack.minShopRarity))
  return {ok:false,reason:pack?'Si sblocca con la rarità '+pack.minShopRarity:'Pacchetto non disponibile',inventory};
 if(!Number.isFinite(inventory?.credits)||inventory.credits<pack.price)return {ok:false,reason:'Crediti insufficienti',inventory};
 const daily=normalizeApprovedShopPackPurchases(inventory?.village?.shopPackPurchases,now);
 if(pack.dailyLimit&&(daily.counts[pack.id]||0)>=pack.dailyLimit)return {ok:false,reason:'Limite di oggi raggiunto',inventory};
 const pools={},required={};
 for(const rarity of pack.slots)required[rarity]=(required[rarity]||0)+1;
 for(const [rarity,n] of Object.entries(required)){
  const pool=approvedOrdinaryPackPool(rarity,market),available=pool.filter(id=>(inventory.owned?.[id]||0)<wagerCopyCap(OFFICIAL_CARD_BY_ID[id]));
  const capacity=available.reduce((total,id)=>total+wagerCopyCap(OFFICIAL_CARD_BY_ID[id])-(inventory.owned?.[id]||0),0);
  if(capacity<n)return {ok:false,reason:'Non ci sono abbastanza carte '+rarity+' disponibili per il pacchetto completo',inventory};
  pools[rarity]=available;
 }
 return {ok:true,pack,pools,daily};
}
export function purchaseApprovedShopPack(inventory,packId,shopRarity,random=Math.random,now=Date.now(),market){
 const quote=quoteApprovedShopPack(inventory,packId,shopRarity,now,market);
 if(!quote.ok)return quote;
 if(quote.pack.kind==='dedicated'){
  const n=random();if(!Number.isFinite(n)||n<0||n>=1)return {ok:false,reason:'Estrazione non valida',inventory};
  const cards=quote.groups[Math.floor(n*quote.groups.length)];
  if(!cards)return {ok:false,reason:'Pacchetto non disponibile',inventory};
  const owned={...inventory.owned};for(const id of cards)owned[id]=(owned[id]||0)+1;
  return {ok:true,pack:quote.pack,cards:[...cards],inventory:{...inventory,owned,credits:inventory.credits-quote.pack.price,packsOpened:(inventory.packsOpened||0)+1}};
 }
 const owned={...inventory.owned},cards=[];
 for(const rarity of quote.pack.slots){
  const pool=quote.pools[rarity].filter(id=>(owned[id]||0)<wagerCopyCap(OFFICIAL_CARD_BY_ID[id]));
  const n=random();
  if(!Number.isFinite(n)||n<0||n>=1)return {ok:false,reason:'Estrazione non valida',inventory};
  const id=pool[Math.floor(n*pool.length)];
  if(!id)return {ok:false,reason:'Pacchetto non disponibile',inventory};
  owned[id]=(owned[id]||0)+1;cards.push(id);
 }
 const village=quote.pack.dailyLimit?{...inventory.village,shopPackPurchases:{day:quote.daily.day,counts:{...quote.daily.counts,[quote.pack.id]:1}}}:inventory.village;
 return {ok:true,pack:quote.pack,cards,inventory:{...inventory,village,owned,credits:inventory.credits-quote.pack.price,packsOpened:(inventory.packsOpened||0)+1}};
}

/* Separate candidate player Shop templates, never the 40 NPC/boss decks.
 * 3 tactical roles per unlocked rarity; altered category ratios keep the
 * purchasable builds genuinely distinct from campaign opponent lists.
 */
const shopPlans=Object.freeze({
 assault:Object.freeze({label:'Assalto operativo',counts:{'Robot Attack':16,Energia:10,Counter:6,Strategia:4,Terreno:3,Personaggio:1},terrain:'offensivo'}),
 defense:Object.freeze({label:'Bastione tattico',counts:{'Robot Attack':10,Energia:10,Counter:11,Strategia:5,Terreno:3,Personaggio:1},terrain:'difensivo'}),
 control:Object.freeze({label:'Controllo strategico',counts:{'Robot Attack':12,Energia:10,Counter:8,Strategia:6,Terreno:3,Personaggio:1},terrain:'equilibrato'})
});
const shopElements=[['metallic','ionic','refrigerant'],['plasma','void','aerial'],['cryogenic','mineral','radiant'],['gravity','metallic','ionic']];
let approvedShopDeckCache=null;
const territoryShopDeckCache=new Map();
export function approvedShopDecks(market){
 if(market?territoryShopDeckCache.has(market.element):approvedShopDeckCache)return market?territoryShopDeckCache.get(market.element):approvedShopDeckCache;
 const styles=['assault','defense','control'];
 const all=SHIP_RARITIES.flatMap((rarityCap,i)=>styles.map((style,j)=>makeApprovedReferenceDeck({
  id:'shop-deck-'+i+'-'+style,element:market?.element??shopElements[i][j],style,rarityCap,order:1,shopPlan:shopPlans[style],territoryMarket:!!market
 })));
 const signature=cards=>[...cards].sort().join('|'),npc=new Set(approvedReferenceDecks().map(d=>signature(d.cards)));
 if(all.length!==12||new Set(all.map(d=>signature(d.cards))).size!==12||all.some(d=>npc.has(signature(d.cards))||d.cards.some(id=>!approvedCardAcquisitionStatus(id).available)))
  throw Error('Invalid separate Shop deck catalogue');
 const frozen=Object.freeze(all);
 if(market)territoryShopDeckCache.set(market.element,frozen);else approvedShopDeckCache=frozen;
 return frozen;
}
export function quoteApprovedShopDeck(inventory,deckId,shopRarity,market){
 const deck=approvedShopDecks(market).find(d=>d.id===deckId);
 if(!deck||!SHIP_RARITIES.includes(shopRarity)||rarityRank(shopRarity)<rarityRank(deck.rarityCap))return {ok:false,reason:'Mazzo non disponibile nel livello Shop',inventory};
 const counts=Object.fromEntries([...new Set(deck.cards)].map(id=>[id,deck.cards.filter(x=>x===id).length]));
 const missing=Object.fromEntries(Object.entries(counts).map(([id,n])=>[id,Math.max(0,n-(inventory.owned?.[id]||0))]).filter(([,n])=>n));
 const slots=Object.entries(missing).flatMap(([id,n])=>Array(n).fill(OFFICIAL_CARD_BY_ID[id].rarita));
 // Preserve affordable existing starters while making a ready deck always
 // preferable to paying the full selectable single-card price for its gaps.
 const historical=Math.round(packVirtualPrice(slots)*.9/5)*5;
 const singles=slots.reduce((sum,r)=>sum+NEXT_CARD_COSTS[r],0);
 const rawPrice=Math.min(historical,Math.floor(singles*.9/5)*5);
 const price=market?.price(rawPrice)??rawPrice;
 if((inventory.credits||0)<price)return {ok:false,reason:'Crediti insufficienti',price,deck,missingCount:slots.length,inventory};
 const owned={...inventory.owned};
 for(const [id,n] of Object.entries(missing))owned[id]=(owned[id]||0)+n;
 return {ok:true,deck,price,missingCount:slots.length,inventory:{...inventory,credits:inventory.credits-price,owned}};
}

// Fourth Shop upgrade: only surplus, ordinary cards can be exchanged.
export const APPROVED_DUPLICATE_EXCHANGE_RECIPES=Object.freeze({
 Comune:Object.freeze({Comune:2}),
 Rara:Object.freeze({Comune:2,Rara:1}),
 Epica:Object.freeze({Rara:2,Epica:1}),
 Leggendaria:Object.freeze({Epica:2,Leggendaria:1})
});
export function approvedDuplicateExchangeSpare(inventory,id){
 if(!approvedWagerCardEligible(id))return 0;
 const owned=inventory?.owned?.[id];
 if(!Number.isSafeInteger(owned)||owned<2)return 0;
 const decks=Array.isArray(inventory?.village?.savedDecks)?inventory.village.savedDecks:[];
 const required=Math.max(1,...decks.map(deck=>Array.isArray(deck)?deck.filter(c=>c===id).length:0));
 return Math.max(0,owned-required);
}
export function quoteApprovedDuplicateExchange(inventory,rarity,cardIds,{shopLevel,rewardPolicy,market}={}){
 const fail=reason=>({ok:false,reason,inventory});
 if(!Number.isSafeInteger(shopLevel)||shopLevel<5)return fail('Sblocca gli scambi al livello 5 dello Shop');
 if(!['any','prefer_unowned'].includes(rewardPolicy))return fail('Criterio di estrazione da definire');
 if(!Object.hasOwn(APPROVED_DUPLICATE_EXCHANGE_RECIPES,rarity))return fail('Rarità non valida');
 const recipe=APPROVED_DUPLICATE_EXCHANGE_RECIPES[rarity];
 if(!Array.isArray(cardIds)||cardIds.length!==Object.values(recipe).reduce((a,b)=>a+b,0))return fail('Completa la ricetta');
 if(!cardIds.every(approvedWagerCardEligible))return fail('Carta non scambiabile');
 const inputs=new Map(),types=new Map();
 for(const id of cardIds){
  const r=OFFICIAL_CARD_BY_ID[id].rarita;
  inputs.set(id,(inputs.get(id)||0)+1);types.set(r,(types.get(r)||0)+1);
 }
 if(Object.entries(recipe).some(([r,n])=>types.get(r)!==n))return fail('Rarità dei doppioni non valide');
 if([...inputs].some(([id,n])=>approvedDuplicateExchangeSpare(inventory,id)<n))return fail('Non bastano i doppioni liberi: si conserva l’ultima copia e quelle nei mazzi');
 const eligible=approvedOrdinaryPackPool(rarity,market).filter(id=>{
  if(inputs.has(id)||!approvedWagerCardEligible(id))return false;
  const copies=inventory.owned?.[id]||0;
  return copies<wagerCopyCap(OFFICIAL_CARD_BY_ID[id]);
 });
 if(!eligible.length)return fail('Nessuna carta disponibile per lo scambio');
 const missing=eligible.filter(id=>!inventory.owned[id]);
 return {ok:true,rarity,inputs:[...inputs],eligible:rewardPolicy==='prefer_unowned'&&missing.length?missing:eligible};
}
export function exchangeApprovedDuplicateCards(inventory,rarity,cardIds,options={},random=Math.random){
 const quote=quoteApprovedDuplicateExchange(inventory,rarity,cardIds,options);
 if(!quote.ok)return quote;
 const n=random();
 if(!Number.isFinite(n)||n<0||n>=1)return {ok:false,reason:'Estrazione non valida',inventory};
 const rewardId=quote.eligible[Math.floor(n*quote.eligible.length)],owned={...inventory.owned};
 for(const [id,count] of quote.inputs)owned[id]-=count;
 owned[rewardId]=(owned[rewardId]||0)+1;
 return {ok:true,rewardId,inventory:{...inventory,owned}};
}
