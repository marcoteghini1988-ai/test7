// Single official progression model for the touch village.
// Numeric requirements are candidates until the final economy balance.
export const APPROVED_VILLAGE_TRACKS=Object.freeze({
 arena:Object.freeze({max:4,labels:['PvP normale','Sfide a puntata','PvP Arene + Sfida del Giorno','PvP Elite']}),
 shop:Object.freeze({max:4,labels:['Comune','Rara','Epica','Leggendaria']}),
 hangar:Object.freeze({max:3,labels:['Postazione Madre','Primo Supporto','Secondo Supporto']}),
 deckSlots:Object.freeze({max:3,labels:['1 mazzo','2 mazzi','3 mazzi']}),
 motherSlots:Object.freeze({max:3,labels:['1 Madre','2 Madri','3 Madri']})
});
const candidate=(xpLevel,minerals,minutes)=>Object.freeze({xpLevel,minerals,minutes});
export const VILLAGE_UPGRADE_CANDIDATES=Object.freeze({
 arena:Object.freeze([candidate(5,12,5),candidate(10,25,20),candidate(18,50,60)]),
 shop:Object.freeze([candidate(8,15,5),candidate(20,30,20),candidate(32,60,60)]),
 hangar:Object.freeze([candidate(5,12,5),candidate(12,28,20)]),
 deckSlots:Object.freeze([candidate(6,10,3),candidate(14,25,10)]),
 motherSlots:Object.freeze([candidate(7,12,3),candidate(16,28,10)])
});
const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number.isInteger(n)?n:min));
const timestamp=n=>Number.isSafeInteger(n)&&n>=0;
export function normalizeApprovedVillage(raw,now=Date.now()){
 if(!timestamp(now))throw Error('Invalid village clock');
 const tracks=Object.fromEntries(Object.entries(APPROVED_VILLAGE_TRACKS).map(([id,def])=>{
  const old=raw?.tracks?.[id],level=clamp(old?.level,1,def.max),job=old?.job;
  if(!job||job.target!==level+1||job.target>def.max||!timestamp(job.startedAt)||!timestamp(job.readyAt)||job.readyAt<=job.startedAt)return [id,{level,job:null}];
  // Persistent candidate timers; do not retroactively complete a future-dated job.
  if(now>=job.readyAt)return [id,{level:job.target,job:null}];
  return [id,{level,job:{target:job.target,startedAt:job.startedAt,readyAt:job.readyAt}}];
 }));
 const savedDecks=Array.from({length:3},(_,i)=>{
  const deck=raw?.savedDecks?.[i];
  return Array.isArray(deck)&&deck.length<=40&&deck.every(id=>typeof id==='string'&&id.length<=120)?[...deck]:null;
 });
 const activeDeckSlot=clamp(raw?.activeDeckSlot,0,tracks.deckSlots.level-1);
 const mapFragments=Object.fromEntries(['mythic','treasure','keys'].map(id=>[id,[...new Set((Array.isArray(raw?.mapFragments?.[id])?raw.mapFragments[id]:[]).filter(x=>typeof x==='string'&&x.length<=120))]]));
 return {tracks,savedDecks,activeDeckSlot,mapFragments};
}
export function approvedVillageView(inventory,now=Date.now()){
 const village=normalizeApprovedVillage(inventory?.village,now),{tracks}=village;
 return {village,arenaLevel:tracks.arena.level,shopLevel:tracks.shop.level,hangarLevel:tracks.hangar.level,
  shopRarity:APPROVED_VILLAGE_TRACKS.shop.labels[tracks.shop.level-1],
  supportBays:tracks.hangar.level-1,deckSlots:tracks.deckSlots.level,motherSlots:tracks.motherSlots.level,
  arenaModes:['normal',...(tracks.arena.level>=2?['wagers']:[]),...(tracks.arena.level>=3?['arenas','daily']:[]),...(tracks.arena.level>=4?['elite']:[])],
  activeDeck:village.savedDecks[village.activeDeckSlot]??null};
}
export function approvedVillageUpgradeOffer(inventory,id,playerLevel,now=Date.now(),plans=VILLAGE_UPGRADE_CANDIDATES){
 const village=normalizeApprovedVillage(inventory?.village,now),track=village.tracks[id],definition=APPROVED_VILLAGE_TRACKS[id];
 if(!track||!definition)return {ok:false,reason:'unknown',village};
 if(track.job)return {ok:false,reason:'working',village,track,remainingMs:Math.max(0,track.job.readyAt-now)};
 if(track.level>=definition.max)return {ok:false,reason:'max',village,track};
 const plan=plans[id]?.[track.level-1];
 if(!plan||!Number.isInteger(plan.xpLevel)||!Number.isInteger(plan.minerals)||!Number.isFinite(plan.minutes)||plan.minerals<=0||plan.minutes<=0)
  return {ok:false,reason:'balance_pending',village,track};
 const reason=!Number.isInteger(playerLevel)||playerLevel<plan.xpLevel?'xp':(inventory?.minerals||0)<plan.minerals?'minerals':'';
 return {ok:!reason,reason,village,track,plan:{...plan,target:track.level+1}};
}
export function startApprovedVillageUpgrade(inventory,id,playerLevel,now=Date.now(),plans=VILLAGE_UPGRADE_CANDIDATES){
 const offer=approvedVillageUpgradeOffer(inventory,id,playerLevel,now,plans);
 if(!offer.ok)return {ok:false,reason:offer.reason};
 const {plan,village}=offer;
 const next={...village,tracks:{...village.tracks,[id]:{level:offer.track.level,job:{target:plan.target,startedAt:now,readyAt:now+Math.round(plan.minutes*60000)}}}};
 return {ok:true,inventory:{...inventory,minerals:inventory.minerals-plan.minerals,village:next},spent:plan.minerals};
}

export const APPROVED_MAPS=Object.freeze([
 Object.freeze({id:'campaign',name:'Mappa della Campagna',availableAtStart:true}),
 Object.freeze({id:'mythic',name:'Mappa della Mitica',availableAtStart:false}),
 Object.freeze({id:'treasure',name:'Mappa dei Tesori',availableAtStart:false}),
 Object.freeze({id:'keys',name:'Mappa delle Chiavi',availableAtStart:false})
]);
export function approvedMapArchive(inventory,requiredFragments={},now=Date.now()){
 const v=normalizeApprovedVillage(inventory?.village,now);
 return APPROVED_MAPS.map(map=>{
  const collected=v.mapFragments[map.id]||[],required=requiredFragments[map.id];
  return {...map,collected:collected.length,required:Array.isArray(required)&&required.length?required.length:null,
   complete:map.availableAtStart||Array.isArray(required)&&required.length>0&&required.every(id=>collected.includes(id))};
 });
}
