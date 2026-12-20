(() => {
'use strict';
const recipes=Object.freeze({
 Rara:Object.freeze({credits:20,energy:10,minutes:180}),
 Epica:Object.freeze({credits:45,energy:20,minutes:360}),
 Leggendaria:Object.freeze({credits:90,energy:35,minutes:720})
});
const next=Object.freeze({Comune:'Rara',Rara:'Epica',Epica:'Leggendaria'});
const lookup=Object.freeze({
 mother:['eclissi_ship_collection','cards','shipId'],
 support:['eclissi_support_collection_v1','owned','supportId']
});
const receiptKey=s=>typeof s==='string'&&/^voltera-officina:start:[a-f0-9-]{36}$/.test(s);
const rushCost=ms=>Number.isFinite(ms)&&ms>0?Math.ceil(ms/600000):0;
function machine(storage,side,s){
 const spec=lookup[side];if(!spec||!s?.model||!s?.instanceId||next[s.from]!==s.to)return null;
 const [key,field,model]=spec;
 const raw=JSON.parse(storage.getItem(key)||'null');
 if(!Array.isArray(raw?.[field]))return null;
 const row=raw[field].find(x=>x?.instanceId===s.instanceId&&x[model]===s.model);
 return row?{raw,field,key,row}:null;
}
function persistMachine(storage,s,record,evolution,done=false){
 const {raw,field,key,row}=record;
 const newRow={...row};
 if(done){delete newRow.evolution;newRow.rarita=s.to;}
 else newRow.evolution={from:s.from,to:s.to,startedAt:evolution.startedAt,readyAt:evolution.readyAt};
 const patch={...raw,[field]:raw[field].map(x=>x===row?newRow:x)};
 if(done)patch.discoveredRarities=[...new Set([...(Array.isArray(raw.discoveredRarities)?raw.discoveredRarities:[]),s.model+':'+s.from,s.model+':'+s.to])];
 storage.setItem(key,JSON.stringify(patch));
}
function same(row,s,job){return row?.rarita===s.from&&row.evolution?.to===s.to&&row.evolution?.from===s.from&&row.evolution?.startedAt===job.startedAt&&row.evolution?.readyAt===job.readyAt;}
const error=(reason)=>({ok:false,reason});
function create({active,storage,localWallet,prismWallet,now,randomId,lock}){
 const rivals=new Set();
 const sessionRead=typeof lock==='function'?lock:(_,run)=>run();
 function run(side,callback){
  if(!active()||!lookup[side])return Promise.resolve(error('scope'));
  if(rivals.has(side))return Promise.resolve(error('busy'));
  rivals.add(side);
  return Promise.resolve(sessionRead('voltera-fulmine-evolution-v1',async()=>{
   try{if(!active())return error('scope');return await callback();}
   catch{return error('salvataggio');}
  })).finally(()=>rivals.delete(side));
 }
 return Object.freeze({
  recipe:(from,to)=>next[from]===to?recipes[to]:null,
  rushCost,
  snapshot(){
   if(!active())return {};
   try{
    const wallet=localWallet(),r=wallet?.status?.()||{},p=prismWallet()?.snapshot?.()||{};
    const q=wallet?.workshop?.snapshot?.()||{};
    return {credits:q.credits??r.marketCredits??r.credits,energy:q.energy??r.energy,prisms:p.prisms};
   }catch{return {};}
  },
  quote(from,to){
   if(!active())return error('scope');const plan=next[from]===to&&recipes[to];
   if(!plan)return error('livello');
   try{return localWallet()?.workshop?.quote?.(plan.credits,plan.energy)||error('centrale');}
   catch{return error('centrale');}
  },
  start(side,s,ticket,persistTicket,approvedPrisms,approvedPayment){
   return run(side,async()=>{
    const plan=next[s?.from]===s?.to&&recipes[s.to];
    if(!plan)return error('livello');
    const before=machine(storage,side,s);if(!before||before.row.rarita!==s.from)return error('copia');
    const pool=localWallet()?.workshop;if(!pool?.spend)return error('centrale');
    const q=pool.quote?.(plan.credits,plan.energy);
    if(q?.ok&&((q.prisms??0)>0||(approvedPrisms??0)>0)&&(q.prisms??0)!==approvedPrisms)return error('quote_changed');
    if(approvedPayment&&q?.ok&&!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approvedPayment[k]===q[k]))return error('quote_changed');
    let t=ticket;
    if(t&&(!receiptKey(t.id)||!Number.isSafeInteger(t.startedAt)||t.instanceId!==s.instanceId||t.to!==s.to))return error('ricevuta');
    if(!t){
      if(before.row.evolution)return error('copia');
      t={id:'voltera-officina:start:'+randomId(),startedAt:now(),instanceId:s.instanceId,to:s.to};
      if(!receiptKey(t.id)||!Number.isSafeInteger(t.startedAt))return error('ricevuta');
      if(!persistTicket?.(t))return error('salvataggio');
    }
    const job={from:s.from,to:s.to,startedAt:t.startedAt,readyAt:t.startedAt+plan.minutes*60000};
    if(before.row.evolution&&!same(before.row,s,job))return error('copia');
    const paid=await pool.spend(plan.credits,plan.energy,t.id,approvedPayment);
    if(!paid?.ok)return paid||error('centrale');
    const after=machine(storage,side,s);
    if(!after||after.row.rarita!==s.from)return error('copia');
    if(!same(after.row,s,job))persistMachine(storage,s,after,job);
    return {ok:true,job,ticket:t};
   });
  },
  rush(side,s,job,ticket,agreedCost,persistRushCost,approvedPrisms){
   return run(side,async()=>{
    const before=machine(storage,side,s);if(!before||!receiptKey(ticket?.id))return error('copia');
    if(before.row.rarita===s.to)return {ok:true,already:true};
    if(!same(before.row,s,job))return error('copia');
    const due=rushCost(job.readyAt-now());
    const cost=Number.isSafeInteger(agreedCost)&&agreedCost>0?agreedCost:due;
    if(cost&&cost!==approvedPrisms)return error('quote_changed');
    if(cost){
     const prisms=prismWallet();if(!prisms?.spendPrisms)return error('prismi');
     if(!agreedCost&&!persistRushCost?.(cost))return error('salvataggio');
     const paid=await prisms.spendPrisms(cost,ticket.id.replace(':start:',':rush:'));
     if(!paid?.ok)return paid||error('prismi');
    }
    const after=machine(storage,side,s);
    if(!after||after.row.rarita!==s.to&&!same(after.row,s,job))return error('copia');
    if(after.row.rarita!==s.to)persistMachine(storage,s,after,job,true);
    return {ok:true,cost};
   });
  },
  finish(side,s,job){
   if(!active()||job?.readyAt>now())return false;
   try{const r=machine(storage,side,s);if(!r)return false;if(r.row.rarita===s.to)return true;
    if(!same(r.row,s,job))return false;
    persistMachine(storage,s,r,job,true);return true;
   }catch{return false;}
  }
 });
}
const api=Object.freeze({create,recipes,rushCost});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else if(globalThis.__eclissiStageStorage===true)globalThis.VolteraOfficina=api;
})();
