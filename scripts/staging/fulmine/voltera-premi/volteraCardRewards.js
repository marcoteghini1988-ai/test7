import {APPROVED_TEN_CAMPAIGN_ENCOUNTERS} from '../officialBossMotherShips.js';
import {buildApprovedCampaignNpcDeck} from '../fleetNext/npcDeck.js';
import {generalCard,cardCopyLimit} from '../fleetNext/rules.js';
import {readFleetInventory,writeFleetInventory,FLEET_INVENTORY_KEY} from '../fleetNext/collection.js';
import {cardTextName,localizedCardText} from '../cardTextPresentation.js';

const rewardOpponents=new Set([7,8,9]);
const requestType='campagna2040:voltera-reward-card';
const resultType='campagna2040:voltera-reward-card-result';
const ledgerKey='eclissi.collaudo.voltera.v1';
export const isVolteraCardRewardRequest=data=>data?.type===requestType;
const identifier=opponent=>'voltera-card-v1:'+opponent;
const validCard=c=>c?.rarita==='Comune'&&c.playable!==false&&!c.archiveOnly&&!c.balancePending&&cardCopyLimit(c.id)>0;
const lookup=new Map();
export function volteraCardPool(opponent){
 if(!rewardOpponents.has(opponent))return [];
 if(!lookup.has(opponent)){
  const encounter=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(row=>row.order===1&&row.element==='ionic'&&row.sectorLevel===opponent);
  const native=encounter?buildApprovedCampaignNpcDeck({...encounter,kind:'preboss',motherId:encounter.cardId}):[];
  // Keep the native deck's physical copies (and thus its weighting). The
  // chosen card always came from this opponent, never from a Shop pool.
  lookup.set(opponent,native.map(generalCard).filter(validCard));
 }
 return [...lookup.get(opponent)];
}
function title(id,locale){
 const c=generalCard(id);
 return localizedCardText(c,locale)?.name||cardTextName(c)||c?.nome||c?.name||id;
}
function verifyLedger(storage,opponent,requestId){
 try{
  const s=JSON.parse(storage.getItem(ledgerKey)||'null');
  const pending=s?.cardPending?.[opponent];
  return s?.wins?.[opponent]?.stars===3&&(pending===requestId||pending?.requestId===requestId);
 }catch{return false;}
}
export function claimVolteraCardReward({opponent,requestId}, {storage=globalThis.localStorage,locale='it',random=Math.random}={}){
 if(globalThis.__eclissiStageStorage!==true||!storage||!Number.isInteger(opponent)||!rewardOpponents.has(opponent)||requestId!==identifier(opponent))return {ok:false,reason:'invalid'};
 if(!verifyLedger(storage,opponent,requestId))return {ok:false,reason:'not_verified'};
 try{
  const before=storage.getItem(FLEET_INVENTORY_KEY);
  if(before!==null&&![2,3,4].includes(JSON.parse(before)?.schema))return {ok:false,reason:'storage'};
  const inv=readFleetInventory(storage),prior=inv.stageVolteraCards?.[opponent];
  const cards=volteraCardPool(opponent);
  if(prior&&cards.some(c=>c.id===prior))return {ok:true,cardId:prior,name:title(prior,locale),rarity:'Comune',alreadyGranted:true};
  const pool=cards.filter(c=>(inv.owned[c.id]||0)<999);
  if(!pool.length)return {ok:false,reason:'pool'};
  const n=random();
  if(!Number.isFinite(n)||n<0||n>=1)return {ok:false,reason:'invalid'};
  if(storage.getItem(FLEET_INVENTORY_KEY)!==before)return {ok:false,reason:'changed'};
  const id=pool[Math.floor(pool.length*n)].id;
  const next=writeFleetInventory({...inv,owned:{...inv.owned,[id]:(inv.owned[id]||0)+1},
   stageVolteraCards:{...inv.stageVolteraCards,[opponent]:id}},storage);
  if(next.stageVolteraCards?.[opponent]!==id||next.owned[id]!==((inv.owned[id]||0)+1))return {ok:false,reason:'storage'};
  return {ok:true,cardId:id,name:title(id,locale),rarity:'Comune',alreadyGranted:false};
 }catch{return {ok:false,reason:'storage'};}
}
export async function receiveVolteraCardReward(event,frame,{active,suspended,locale}){
 if(globalThis.__eclissiStageStorage!==true||active!=='fulmine'||suspended||
  !frame?.contentWindow||event.origin!==location.origin||event.source!==frame.contentWindow||!isVolteraCardRewardRequest(event.data))return;
 const {requestId,opponent}=event.data;
 if(typeof requestId!=='string'||requestId.length>30||!Number.isInteger(opponent))return;
 const apply=()=>claimVolteraCardReward(event.data,{locale});
 let outcome;
 try{outcome=navigator.locks?await navigator.locks.request(FLEET_INVENTORY_KEY,apply):apply();}
 catch{outcome={ok:false,reason:'storage'};}
 if(outcome.ok&&!outcome.alreadyGranted)window.dispatchEvent(new Event('eclissi-shop-changed'));
 if(frame.contentWindow===event.source)event.source.postMessage({type:resultType,requestId,...outcome},event.origin);
}
