// Fixed provisional QA outcomes. Do not copy this table to production.
export const PLANS=Object.freeze({
 centro:Object.freeze({cards:Object.freeze(['weapon-base-ionic-03-rarity-r'])}),
 destra:Object.freeze({cards:Object.freeze(['weapon-base-ionic-01','weapon-base-ionic-02','weapon-base-ionic-03','weapon-designed-ionic-sonda-ionica','energy-ionic','weapon-base-ionic-04','weapon-designed-ionic-nucleo-folgore'])}),
 sinistra:Object.freeze({credits:500,central:100,repairs:2}),
});
export const rewardKey=id=>'stage-fulmine-tre-sale:'+id+':v1';
export function makeRoomLedger(deps){
 const {active,read,write,creditFleet,repairFleet,catalog,eligible,frontFor,getCentral,serialize}=deps;
 const fundKey='stage-fulmine-tre-sale:sinistra:v1';
 function describe(id){
  if(!Object.hasOwn(PLANS,id))return null;
  const p=PLANS[id];
  const cards=(p.cards||[]).map(card=>{
   const c=catalog[card];
   if(!c||!eligible(card)||c.elementId!=='ionic'||!['Comune','Rara'].includes(c.rarita))throw Error('Carta del premio non disponibile: '+card);
   const path=frontFor(card);if(!path)throw Error('Fronte originale non disponibile: '+card);
   return Object.freeze({id:card,name:c.nome||c.name||card,rarity:c.rarita,path});
  });
  return {id,cards,credits:p.credits||0,central:p.central||0,repairs:p.repairs||0};
 }
 function apply(id){
  if(!active())return {ok:false,reason:'scope'};
  const d=describe(id);if(!d)return {ok:false,reason:'room'};
  const inv=read(), key=rewardKey(id), already=inv.claimedRewards.includes(key);
  let next=inv;
  if(!already){
   if(id==='sinistra'){
    if(typeof getCentral()?.market?.creditStageTreasure!=='function')return {ok:false,reason:'central_unavailable'};
    const cash=creditFleet(next,key,d.credits);
    if(!cash.ok)return {ok:false,reason:'credits'};
    const parts=repairFleet(cash.inventory,key,d.repairs);
    if(!parts.ok)return {ok:false,reason:'repairs'};
    next=parts.inventory;
   }else{
    const owned={...inv.owned};
    for(const card of d.cards){
     const n=owned[card.id]||0;if(!Number.isSafeInteger(n)||n>=999)return {ok:false,reason:'inventory_limit'};
     owned[card.id]=n+1;
    }
    next={...inv,owned,claimedRewards:[...inv.claimedRewards,key],
     collectionHistory:[...(inv.collectionHistory||[]),{action:'stage_room',note:key}].slice(-40)};
   }
   next=write(next);
   if(!next.claimedRewards.includes(key))return {ok:false,reason:'write_failed'};
  }
  let earned=0;
  // Separate local-wallet record. On failure, a retry skips the successful
  // fleet write. The local wallet also has its own single-write claim marker.
  if(d.central){
   const bank=getCentral()?.market?.creditStageTreasure?.(fundKey,d.central);
   if(!bank?.ok)return {ok:false,reason:'central_pending'};
   earned=bank.earned;
  }
  return {ok:true,already,received:d,balance:{credits:next.credits,bonus:next.village.repairs.bonus,earned}};
 }
 return Object.freeze({
  claim(id){return serialize(async()=>{try{return apply(id);}catch{return {ok:false,reason:'unavailable'};}});},
 });
}
