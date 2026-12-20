const raffle=Object.freeze([['Comune',3],['Rara',2],['Epica',1],['Leggendaria',1]]);
const profiles=Object.freeze({'profilo-attacco':'Robot Attack','profilo-difesa':'Counter','profilo-strategia':'Strategia'});
const rooms=Object.freeze(['sinistra','centro','destra','quarta',...Object.keys(profiles)]);
export const identifiers=rooms;
export const rewardKey=id=>'stage-luce-quattro-prismi:'+id+':v1';
const isProfile=id=>Object.hasOwn(profiles,id);
const draw=(pool,n,random)=>{
 const bag=[...pool],out=[];
 while(bag.length&&out.length<n){
  const at=Math.max(0,Math.min(bag.length-1,Math.floor(random()*bag.length)));
  out.push(bag.splice(at,1)[0]);
 }
 return out;
};
export function makePrismLedger({active,read,write,creditFleet,repairFleet,catalog,eligible,category,frontFor,serialize,random=Math.random}){
 const profilesClaimed=inv=>Object.keys(profiles).find(k=>inv.claimedRewards.includes(rewardKey(k)));
 function newCards(id,inv){
  const fresh=Object.values(catalog).filter(c=>eligible(c.id)&&(inv.owned[c.id]||0)<999&&frontFor(c.id));
  const radiant=fresh.filter(c=>c.elementId==='radiant');
  if(id==='quarta'){
   const packs=raffle.flatMap(([rarity,count])=>draw(radiant.filter(c=>c.rarita===rarity),count,random));
   if(packs.length!==7)throw Error('Pool delle carte Luce non disponibile.');
   return draw(packs,7,random);
  }
  if(id==='centro')return draw(radiant.filter(c=>c.rarita==='Rara'),1,random);
  if(isProfile(id)){
   const categoryPool=fresh.filter(c=>category(c)===profiles[id]&&['Comune','Rara'].includes(c.rarita));
   const native=categoryPool.filter(c=>c.elementId==='radiant');
   return draw(native.length?native:categoryPool.filter(c=>!c.elementId||c.elementId==='neutral'),1,random);
  }
  return [];
 }
 const shape=e=>{
  const path=e&&frontFor(e.id);
  if(!path)throw Error('Illustrazione della carta mancante.');
  return {id:e.id,name:e.nome||e.name||e.id,rarity:e.rarita,path};
 };
 function preview(id){
  if(!active()||!rooms.includes(id))return {ok:false,reason:'scope'};
  try{
   const cards=newCards(id,read()).map(shape);
   return {ok:true,preview:true,received:{cards,credits:id==='sinistra'?500:0,central:id==='sinistra'?100:id==='destra'?30:0,resource:id==='destra'?30:0,repairs:id==='sinistra'?2:0}};
  }catch{return {ok:false,reason:'unavailable'};}
 }
 function perform(id){
  if(!active()||!rooms.includes(id))return {ok:false,reason:'scope'};
  const inv=read(),key=rewardKey(id),prefix=key+':card:',already=inv.claimedRewards.includes(key);
  if(id==='destra')return {ok:true,already,received:{cards:[],credits:0,central:0,resource:0,repairs:0}};
  const prior=isProfile(id)&&profilesClaimed(inv);
  if(prior&&prior!==id)return {ok:false,reason:'profile_already_redeemed'};
  const cards=(already?inv.claimedRewards.filter(x=>x.startsWith(prefix)).map(x=>catalog[x.slice(prefix.length)]):newCards(id,inv)).map(shape);
  const expected=id==='quarta'?7:id==='centro'||isProfile(id)?1:0;
  if(cards.length!==expected||new Set(cards.map(c=>c.id)).size!==expected)return {ok:false,reason:'receipt'};
  const credits=id==='sinistra'?500:0,repairs=id==='sinistra'?2:0;
  if(!already){
   let next=inv;
   if(credits){
    const c=creditFleet(next,key,credits);
    if(!c.ok)return {ok:false,reason:'credits'};
    const r=repairFleet(c.inventory,key,repairs);
    if(!r.ok)return {ok:false,reason:'repairs'};
    next=r.inventory;
   }
   if(cards.length){
    const owned={...next.owned};
    for(const c of cards)owned[c.id]=(owned[c.id]||0)+1;
    next={...next,owned,claimedRewards:[...next.claimedRewards,key,...cards.map(c=>prefix+c.id)],collectionHistory:[...next.collectionHistory||[],{action:'stage_room',note:key}].slice(-40)};
   }
   const committed=write(next);
   if(!committed.claimedRewards.includes(key))return {ok:false,reason:'write_failed'};
  }
  return {ok:true,already,received:{cards,credits,central:0,resource:0,repairs}};
 }
 return Object.freeze({
  preview,
  claimed(id){return rooms.includes(id)&&active()&&read().claimedRewards.includes(rewardKey(id));},
  claim(id){return serialize(async()=>{try{return perform(id);}catch{return {ok:false,reason:'unavailable'};}});}
 });
}
