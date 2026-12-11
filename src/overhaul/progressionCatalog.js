import {ROBOT_COMBO_BY_ID} from '../fleetNext/robotComboCards.js';
import {APPROVED_TEN_GUARDIAN_ROSTER} from '../officialBossMotherShips.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';
// Single public acquisition partition for the playable launch catalog.
// No new card definitions; archivio legacy and non-playable cards are excluded.
import {card,cardCopyLimit} from '../fleetNext/rules.js';
import {NEXT_COMMON_AVAILABLE,canSelectNewGeneric,isApprovedPremadeEligible,isApprovedReservedPrebuiltCard,NEXT_CARD_COSTS,MAX_WEAPON_INVENTORY_COPIES} from '../fleetNext/nextDeckLoadout.js';
import {characterList} from '../fleetNext/launchCharacters.js';
import {SHIP_RARITIES} from '../fleetNext/shipRarity.js';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {STARTER_CARD_IDS,validateOfficialDeck,APPROVED_TRAILFORGE_STARTER_DECKS} from './starterDecks.js';
import {prebuiltVirtualPrice} from './progressionBalance.js';
const canonical=[...new Map([...NEXT_COMMON_AVAILABLE,...characterList].map(c=>[c.id,card(c.id)||c])).values()]
 .filter(c=>canSelectNewGeneric(c.id)&&c.playable!==false&&!c.archiveOnly&&cardCopyLimit(c.id)>0);
export const OFFICIAL_CARD_CATALOG=Object.freeze(canonical.sort((a,b)=>a.id.localeCompare(b.id)));
export const OFFICIAL_CARD_BY_ID=Object.freeze(Object.fromEntries(OFFICIAL_CARD_CATALOG.map(c=>[c.id,c])));
export function categoryOf(c){const raw=c?.kind==='character'?'Personaggio':c?.category||c?.categoria||'Altro';return ['Difesa','Trappola'].includes(raw)?'Counter':raw;}
const starterSet=new Set(STARTER_CARD_IDS);
const allocated=new Set(OFFICIAL_CARD_CATALOG.filter(c=>c.pool==='boss'||c.acquisition==='boss_victory').map(c=>c.id));
const choose=(rarity,category,n=1)=>{
 const found=OFFICIAL_CARD_CATALOG.filter(c=>c.rarita===rarity&&categoryOf(c)===category&&!allocated.has(c.id)&&!starterSet.has(c.id));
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
 r,Object.freeze(OFFICIAL_CARD_CATALOG.filter(c=>c.rarita===r&&acquisitionFor(c.id).kind==='pack').map(c=>c.id))
])));
export const PREBUILT_DECKS=Object.freeze(Object.fromEntries(SHIP_RARITIES.map((rarity,i)=>{
 const ids=[...PREBUILT_EXCLUSIVE_IDS[rarity]],counts=Object.fromEntries(ids.map(id=>[id,1]));
 const selected=PACK_POOL_BY_RARITY[rarity].map(id=>OFFICIAL_CARD_BY_ID[id]);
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

// Approved 43 reference decks; actual card IDs, not estimates. This new
// catalogue is used by the touch-campaign Shop after activation. Contents are
// balance candidates, not released rewards or final prices.
const archetypes=Object.freeze({
 assault:Object.freeze({label:'Assalto',counts:{'Robot Attack':18,Energia:8,Counter:6,Strategia:4,Terreno:3,Personaggio:1},terrain:'offensivo'}),
 defense:Object.freeze({label:'Difesa',counts:{'Robot Attack':12,Energia:8,Counter:10,Strategia:6,Terreno:3,Personaggio:1},terrain:'difensivo'}),
 control:Object.freeze({label:'Controllo',counts:{'Robot Attack':14,Energia:8,Counter:7,Strategia:7,Terreno:3,Personaggio:1},terrain:'equilibrato'})
});
const bossRoles=['control','assault','assault','control','assault','defense','assault','control','defense','control'];
const rarityRank=r=>SHIP_RARITIES.indexOf(r);
function makeApprovedReferenceDeck({id,element,style,rarityCap='Rara',guardian=null}){
 const plan=archetypes[style],max=rarityRank(rarityCap),counts={},cards=[];
 const pool=OFFICIAL_CARD_CATALOG.filter(c=>c.pool!=='boss'&&c.acquisition!=='boss_victory'&&isApprovedPremadeEligible(c.id)&&rarityRank(c.rarita)>=0&&rarityRank(c.rarita)<=max);
 const score=(c,category)=> (c.elementId===element?100:0)+rarityRank(c.rarita)*3+
  (category==='Terreno'&&c.variant===plan.terrain?30:0)+
  (category==='Counter'&&style==='defense'&&c.counterMode==='open'?5:0)+
  (category==='Counter'&&style==='control'&&c.counterMode==='covered'?5:0);
 const add=c=>{if(!c||(counts[c.id]||0)>=cardCopyLimit(c.id))return false;counts[c.id]=(counts[c.id]||0)+1;cards.push(c.id);return true;};
 const fill=(category,n)=>{
  let candidates=pool.filter(c=>categoryOf(c)===category);
  // Energy, Terrain and Robot Attack favor the named element. Preserve other
  // legal cards only if native cards cannot fill the requested count.
  const themed=candidates.filter(c=>c.elementId===element);
  if(['Energia','Terreno','Robot Attack'].includes(category)&&themed.reduce((sum,c)=>sum+cardCopyLimit(c.id),0)>=n)candidates=themed;
  candidates=candidates.sort((a,b)=>score(b,category)-score(a,category)||a.id.localeCompare(b.id));
  if(guardian&&candidates.length>1){
   // Rotate equally ranked cards to distinguish a purchased boss list from
   // a generic archetype without changing the affinity or rarity cap.
   const top=candidates.filter(c=>score(c,category)===score(candidates[0],category));
   const offset=guardian.order%top.length;
   candidates=[...top.slice(offset),...top.slice(0,offset),...candidates.slice(top.length)];
  }
  const start=cards.length;
  for(let pass=0;cards.length-start<n&&pass<5;pass++)for(const c of candidates){
   if(cards.length-start>=n)break;
   if((counts[c.id]||0)<=pass)add(c);
  }
  if(cards.length-start!==n)throw Error('Approved deck incomplete '+id+' '+category);
 };
 for(const [category,n] of Object.entries(plan.counts))fill(category,n);
 const error=validateOfficialDeck(cards);
 if(error||cards.some(id=>!isApprovedPremadeEligible(id)))throw Error('Approved deck '+id+': '+(error||'reserved card'));
 return Object.freeze({id,name:guardian?guardian.name+' · Mazzo Guardiano':plan.label+' · '+element,element,style,rarityCap,
  kind:guardian?'boss':'strategic',requiresBossEncounterId:guardian?.bossEncounterId||null,
  pricePending:true,cards:Object.freeze(cards)});
}
let approvedReferenceDeckCache=null;
export function approvedReferenceDecks(){
 if(approvedReferenceDeckCache)return approvedReferenceDeckCache;
 const starters=Object.values(APPROVED_TRAILFORGE_STARTER_DECKS).map(d=>Object.freeze({...d,id:'starter-'+d.id,kind:'starter',rarityCap:'Comune',cards:d.cards}));
 const strategic=APPROVED_TEN_GUARDIAN_ROSTER.flatMap(g=>Object.keys(archetypes).map(style=>makeApprovedReferenceDeck({id:'strategic-'+g.element+'-'+style,element:g.element,style})));
 const boss=APPROVED_TEN_GUARDIAN_ROSTER.map((g,i)=>makeApprovedReferenceDeck({id:'guardian-deck-'+g.element,element:g.element,style:bossRoles[i],rarityCap:nativeMotherRarity(g.motherId)||g.nativeRarity||'Leggendaria',guardian:g}));
 const all=[...starters,...strategic,...boss];
 if(all.length!==43||new Set(all.map(d=>d.id)).size!==43||all.some(d=>d.cards.length!==40||d.cards.some(id=>!isApprovedPremadeEligible(id))))throw Error('Approved 43 deck registry invalid');
 approvedReferenceDeckCache=Object.freeze(all);
 return approvedReferenceDeckCache;
}

// A reserved or Combo edition is never automatically assigned to a channel.
// Normal cards remain eligible for direct rarity acquisition; channel
// overrides for the reserved catalogue must be supplied by later decisions.
export function approvedCardAcquisitionStatus(id){
 if(isApprovedReservedPrebuiltCard(id)||ROBOT_COMBO_BY_ID[id])return {kind:'pending-special',available:false};
 if(!isApprovedPremadeEligible(id)||!OFFICIAL_CARD_BY_ID[id]||(OFFICIAL_CARD_BY_ID[id].pool==='boss'||OFFICIAL_CARD_BY_ID[id].acquisition==='boss_victory'))return {kind:'dedicated',available:false};
 return {kind:'ordinary',available:true};
}
export function quoteApprovedReferenceDeck(inventory,deckId,{shopRarity='Comune',guardianClaims=[]}={}){
 const deck=approvedReferenceDecks().find(d=>d.id===deckId);
 if(!deck||deck.kind==='starter')return {ok:false,reason:'Mazzo non acquistabile'};
 if(rarityRank(shopRarity)<rarityRank(deck.rarityCap))return {ok:false,reason:'Rarità Shop bloccata'};
 if(deck.requiresBossEncounterId&&(!Array.isArray(guardianClaims)||!guardianClaims.includes(deck.requiresBossEncounterId)))return {ok:false,reason:'Sconfiggi prima il Guardiano'};
 // Draft price based on its rarity cap; definitive amounts are not balanced.
 const price=prebuiltVirtualPrice(deck.rarityCap);
 if(!Number.isFinite(price)||price<=0||(inventory?.credits||0)<price)return {ok:false,reason:'Crediti insufficienti'};
 const owned={...inventory.owned};
 for(const id of deck.cards){
  if((owned[id]||0)>=999)return {ok:false,reason:'Limite inventario raggiunto'};
  owned[id]=(owned[id]||0)+1;
 }
 return {ok:true,price,deck,inventory:{...inventory,credits:inventory.credits-price,owned}};
}

export function approvedOrdinaryPackPool(rarity){
 if(!SHIP_RARITIES.includes(rarity))return [];
 return OFFICIAL_CARD_CATALOG.filter(c=>c.rarita===rarity&&approvedCardAcquisitionStatus(c.id).available).map(c=>c.id);
}
export function quoteApprovedSingleCard(inventory,id,shopRarity){
 const c=OFFICIAL_CARD_BY_ID[id];
 if(!c||!approvedCardAcquisitionStatus(id).available)return {ok:false,reason:'Canale di acquisizione speciale da definire'};
 if(!SHIP_RARITIES.includes(shopRarity)||rarityRank(shopRarity)<rarityRank(c.rarita))return {ok:false,reason:'Rarità Shop bloccata'};
 const price=NEXT_CARD_COSTS[c.rarita],copies=inventory?.owned?.[id]||0;
 const cap=categoryOf(c)==='Robot Attack'?MAX_WEAPON_INVENTORY_COPIES:cardCopyLimit(id);
 if(!Number.isInteger(price)||price<1||!Number.isFinite(inventory?.credits)||inventory.credits<price)return {ok:false,reason:'Crediti insufficienti'};
 if(copies>=cap)return {ok:false,reason:'Limite inventario raggiunto'};
 return {ok:true,price,cardId:id,inventory:{...inventory,credits:inventory.credits-price,owned:{...inventory.owned,[id]:copies+1}}};
}
