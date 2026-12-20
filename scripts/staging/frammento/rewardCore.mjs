export const QUERVALDISSIO='weapon-designed-ionic-giudizio-temporale';
const plans=Object.freeze({
 centro:Object.freeze({cards:Object.freeze(['weapon-base-ionic-03-rarity-r'])}),
 quarta:Object.freeze({}),
 sinistra:Object.freeze({credits:500,central:100,repairs:2}),
});
export const rewardKey=id=>id==='quarta'?'stage-fulmine-quattro-sale:quarta:v2':'stage-fulmine-tre-sale:'+id+':v1';
const composition=[['Comune',3],['Rara',2],['Epica',1]];
const shuffle=(list,random)=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[a[i],a[j]]=[a[j],a[i]];}
 return a;
};
export function chooseFourthPack(catalog,eligible,random=Math.random){
 const ordinary=Object.values(catalog).filter(c=>c.id!==QUERVALDISSIO&&c.elementId==='ionic'&&eligible(c.id));
 return shuffle([...composition.flatMap(([rarity,n])=>{
  const pool=ordinary.filter(c=>c.rarita===rarity);
  if(pool.length<n)throw Error('Pool Fulmine insufficiente: '+rarity);
  return shuffle(pool,random).slice(0,n).map(c=>c.id);
 }),QUERVALDISSIO],random);
}
export function makeRoomLedger(deps){
 const {active,read,write,creditFleet,repairFleet,catalog,eligible,frontFor,getCentral,serialize,random=Math.random}=deps;
 const fundKey=rewardKey('sinistra');
 function describe(id,cardIds){
  const p=plans[id];
  const cards=cardIds.map(card=>{
   const c=catalog[card];
   const exclusive=id==='quarta'&&card===QUERVALDISSIO&&c?.rarita==='Leggendaria';
   if(!c||c.elementId!=='ionic'||(!exclusive&&!eligible(card)))throw Error('Carta del premio non disponibile: '+card);
   const path=frontFor(card);if(!path)throw Error('Fronte originale non disponibile: '+card);
   return Object.freeze({id:card,name:exclusive?'Cannone Quervaldissio':c.nome||c.name||card,rarity:c.rarita,path});
  });
  return {id,cards,credits:p.credits||0,central:p.central||0,repairs:p.repairs||0};
 }
 function apply(id){
  if(!active()||!Object.hasOwn(plans,id))return {ok:false,reason:'scope'};
  const inv=read(),key=rewardKey(id),already=inv.claimedRewards.includes(key),prefix=key+':card:';
  const ids=id!=='quarta'?(plans[id].cards||[]):already?inv.claimedRewards.filter(x=>x.startsWith(prefix)).map(x=>x.slice(prefix.length)):chooseFourthPack(catalog,eligible,random);
  if(id==='quarta'&&(ids.length!==7||new Set(ids).size!==7||!ids.includes(QUERVALDISSIO)||composition.some(([r,n])=>ids.filter(i=>catalog[i]?.rarita===r).length!==n)))return {ok:false,reason:'receipt'};
  const d=describe(id,ids);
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
     owned[card.id]=card.id===QUERVALDISSIO?1:n+1;
    }
    const receipt=id==='quarta'?ids.map(i=>prefix+i):[];
    next={...inv,owned,claimedRewards:[...inv.claimedRewards,key,...receipt],
     collectionHistory:[...(inv.collectionHistory||[]),{action:'stage_room',note:key}].slice(-40)};
   }
   next=write(next);
   if(!next.claimedRewards.includes(key))return {ok:false,reason:'write_failed'};
  }
  let earned=0;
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
