import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};

const tiers={Comune:0,Rara:1,Epica:2,Leggendaria:3};
const timings={
  'flint-cluster':[1380,780], 'magnetite-pile':[1520,980], 'strata-shell':[1690,890],
  'sirio-crystals':[1360,1350], 'seismic-fault':[1730,1090], 'silica-storm':[1880,1100],
  'tectonic-boulder':[1690,1540], 'fragment-collector':[1750,840],
  'stratal-clamp':[1580,1120], 'quartz-fault-loom':[1770,1080]
};
const profiles=Object.fromEntries(registry.cards.filter(c=>c.elementId==='mineral'&&timings[c.kind]).map(c=>{
  const [flightMs,impactMs]=timings[c.kind];
  return [c.id,Object.freeze({cardId:c.id,familyId:c.familyId,kind:c.kind,elementId:'mineral',rarity:c.rarity,
    tier:tiers[c.rarity],approved:true,flightMs,impactMs,chargeMs:0,sound:null})];
}));
export const earthEffectProfile=id=>profiles[id]||null;

export function earthShotDetails(events,shot,index){
  const family=earthEffectProfile(shot.cardId)?.kind;
  const before=events.slice(0,index).filter(e=>e.who===shot.who);
  const own=e=>e.cardId===shot.cardId&&(!e.machineId||e.machineId===shot.machineId);
  const recent=before.slice(before.findLastIndex(e=>own(e)&&['next-weapon-shot','weapon-designed-shot'].includes(e.kind))+1);
  if(family==='sirio-crystals')return {frozenSlot:recent.findLast(e=>own(e)&&e.kind==='weapon-slot-frozen')?.machineSlot};
  if(family==='silica-storm')return {paidStage:recent.findLast(e=>own(e)&&e.kind==='next-weapon-tempest')?.tempestStage};
  if(family==='tectonic-boulder'){
    const caught=recent.findLast(e=>own(e)&&e.kind==='next-weapon-fragments-caught');
    return {recoil:recent.findLast(e=>own(e)&&e.kind==='next-weapon-recoil')?.loss,
      collectorSlot:caught?events.find(e=>e.who===shot.who&&e.kind==='next-weapon-shot'&&e.cardId===caught.collectorCardId)?.machineSlot:undefined};
  }
  if(family==='fragment-collector')return {caught:recent.some(e=>e.kind==='next-weapon-fragments-caught'&&e.collectorCardId===shot.cardId)};
  return {};
}
