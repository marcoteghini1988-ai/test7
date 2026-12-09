// Provisional construction pacing for the preview; credits have no cash value.
// All timers are persistent timestamps and levels never regress.
export const BUILDING_PLANS=Object.freeze({
 hangar:Object.freeze([{level:1,xpLevel:1,price:0,minutes:0,it:'Postazione madre',en:'Mother bay'},{level:2,xpLevel:5,price:450,minutes:5,it:'Primo supporto',en:'First support bay'},{level:3,xpLevel:12,price:1050,minutes:20,it:'Secondo supporto',en:'Second support bay'}]),
 decks:Object.freeze([{level:1,xpLevel:1,price:0,minutes:0,it:'1 mazzo',en:'1 deck'},{level:2,xpLevel:6,price:300,minutes:3,it:'2 mazzi',en:'2 decks'},{level:3,xpLevel:14,price:700,minutes:10,it:'3 mazzi',en:'3 decks'},{level:4,xpLevel:22,price:1400,minutes:30,it:'4 mazzi',en:'4 decks'}]),
 arena:Object.freeze([{level:1,xpLevel:1,price:0,minutes:0,it:'Allenamento',en:'Training'},{level:2,xpLevel:5,price:350,minutes:5,it:'Sfide giornaliere',en:'Daily challenges'},{level:3,xpLevel:10,price:750,minutes:15,it:'Sfide speciali',en:'Special challenges'},{level:4,xpLevel:18,price:1500,minutes:45,it:'PvP standard',en:'Standard PvP'},{level:5,xpLevel:32,price:3000,minutes:120,it:'PvP Elite',en:'Elite PvP'}])
});
const clamp=(x,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(x)||min)));
export function normalizeBuildings(raw={},now=Date.now(),legacySupportSlots=0){
 return Object.fromEntries(Object.entries(BUILDING_PLANS).map(([id,plans])=>{
  const prev=raw?.[id],level=clamp(prev?.level??(id==='hangar'?legacySupportSlots+1:1),1,plans.length),job=prev?.job;
  if(!job||job.target!==level+1||!plans[job.target-1]||!Number.isFinite(job.startedAt)||!Number.isFinite(job.readyAt)||job.readyAt<job.startedAt)return [id,{level,job:null}];
  const safe=job.startedAt>now?{...job,startedAt:now,readyAt:now+plans[job.target-1].minutes*60000}:job;
  return [id,now>=safe.readyAt?{level:job.target,job:null}:{level,job:safe}];
 }));
}
export function buildingOffer(state,inventory,id,xpLevel,now=Date.now()){
 const normalized=normalizeBuildings(state.buildings,now),b=normalized[id],plan=BUILDING_PLANS[id]?.[b?.level],credits=Number(inventory?.credits)||0;
 const reason=!b?'unknown':b.job?'working':!plan?'max':!Number.isInteger(xpLevel)||xpLevel<plan.xpLevel?'xp':credits<plan.price?'credits':'';
 return {ok:!reason,reason,building:b,plan,remaining:b?.job?Math.max(0,b.job.readyAt-now):0};
}
export function startBuildingUpgrade(state,inventory,id,xpLevel,now=Date.now()){
 const offer=buildingOffer(state,inventory,id,xpLevel,now);
 if(!offer.ok)return {ok:false,state,inventory,reason:offer.reason};
 const buildings=normalizeBuildings(state.buildings,now);
 buildings[id]={...buildings[id],job:{target:offer.plan.level,startedAt:now,readyAt:now+offer.plan.minutes*60000}};
 return {ok:true,state:{...state,buildings},inventory:{...inventory,credits:inventory.credits-offer.plan.price}};
}
export const supportBayCount=(state,now=Date.now())=>normalizeBuildings(state?.buildings,now).hangar.level-1;
export const deckSlotCount=(state,now=Date.now())=>normalizeBuildings(state?.buildings,now).decks.level;
