import {ROBOT_COMBO_BY_ID,ROBOT_COMBO_BY_PAIR,ROBOT_COMBO_PAIRS} from './robotComboCards.js';
import {STANDALONE_COMBO_BY_ID,STANDALONE_COMBO_ROWS} from './standaloneComboData.js';
import {SHIP_RARITIES} from './shipRarity.js';

// Dedicated discoverable packs only, approved 2 January. A combined card's
// printed element is not its acquisition shop: use the whole pair or group.
export const PAIRED_COMBO_ACQUISITION='dedicated-packs';
export function dedicatedComboInfo(id){
 const c=ROBOT_COMBO_BY_ID[id];
 if(c){const pair=ROBOT_COMBO_BY_PAIR[c.comboPairId],elements=new Set(pair.cards.map(x=>x.elementId));
  return {type:'combinata',rarity:pair.rarity,shopElement:elements.size===1?[...elements][0]:null,pairId:pair.id};}
 const standalone=STANDALONE_COMBO_BY_ID[id];
 if(standalone)return {type:'combo',rarity:standalone.rarity,shopElement:standalone.group==='miste'?null:standalone.elementId};
 return null;
}
export function pairedComboAcquisition(id){
 const info=dedicatedComboInfo(id);if(!info)return null;
 return {...info,kind:'dedicated-pack',available:true,pack:false,pairMarket:false};
}
const entries=SHIP_RARITIES.flatMap(rarity=>['combo','combinata'].map(type=>({
 id:'shop-pack-'+type+'-'+rarity.toLowerCase(),rarity,type,kind:'dedicated',minShopRarity:rarity,
 slots:Object.freeze(Array(type==='combinata'?2:1).fill(rarity)),count:type==='combinata'?2:1,dailyLimit:null
})));
export const DEDICATED_COMBO_PACKS=Object.freeze(entries.map(Object.freeze));
export const dedicatedPackDefinition=id=>DEDICATED_COMBO_PACKS.find(p=>p.id===id)||null;
export function dedicatedPackGroups(pack,market){
 if(!pack||pack.kind!=='dedicated'||market&&!market.element)return [];
 const shop=market?.element??null;
 if(pack.type==='combo')return STANDALONE_COMBO_ROWS.filter(c=>c.rarity===pack.rarity&&dedicatedComboInfo(c.id).shopElement===shop).map(c=>[c.id]);
 return ROBOT_COMBO_PAIRS.filter(p=>p.rarity===pack.rarity&&dedicatedComboInfo(p.cards[0].id).shopElement===shop).map(p=>p.cards.map(c=>c.id));
}
export function dedicatedPackContentsValid(id,ids){
 const pack=dedicatedPackDefinition(id);
 if(!pack||!Array.isArray(ids)||ids.length!==pack.count)return false;
 const info=ids.map(dedicatedComboInfo);
 return info.every(c=>c&&c.rarity===pack.rarity&&c.type===pack.type)&&
  (pack.type==='combo'||ids[0]!==ids[1]&&info[0].pairId===info[1].pairId);
}
// Author-approved price: proportional to the five-card targeted packs recorded in
// the approved economy note, sections 30 and 31. Independent from old runtime
// price conversion, since normal and elemental credits are separate currencies.
const targetedHome={Comune:10000,Rara:20000,Epica:25000,Leggendaria:30000};
const targetedElement={Comune:50,Rara:100,Epica:200,Leggendaria:300};
export function dedicatedPackPrice(pack,market){
 return (market?targetedElement:targetedHome)[pack.rarity]*pack.count/5;
}
export function dedicatedPacksForShop(market){
 return DEDICATED_COMBO_PACKS.filter(p=>dedicatedPackGroups(p,market).length).map(p=>({...p,price:dedicatedPackPrice(p,market)}));
}
