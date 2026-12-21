const id='stage-acqua-conchiglia:carico:v1';
export function grantConchigliaCarico({read,write,credit,repair}){
 try{
  const snapshot=read(), already=snapshot.claimedRewards.includes(id);
  if(already)return {ok:true,already:true,normal:500,repairs:2};
  const settled=credit(snapshot,id,500);
  if(!settled.ok)return {ok:false,reason:'credits'};
  const bonus=repair(settled.inventory,id,2);
  if(!bonus.ok)return {ok:false,reason:'repairs'};
  const saved=write(bonus.inventory);
  if(!saved.claimedRewards.includes(id)||!saved.village.repairs.bonusClaims.includes(id))return {ok:false,reason:'storage'};
  return {ok:true,already:false,normal:500,repairs:2};
 }catch{return {ok:false,reason:'storage'};}
}
