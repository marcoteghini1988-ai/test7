import rows from './fleetNext/abyssTwinCards20261130.json' with {type:'json'};
import flowRows from './fleetNext/waterFlowCards20261201.json' with {type:'json'};
import flowReview from './fleetNext/waterFlowIntegrationReview.json' with {type:'json'};
export const WATER_FLOW_VARIANTS=Object.freeze(flowRows.map(Object.freeze));
export const WATER_WEAPON_VARIANTS=Object.freeze([...rows,...WATER_FLOW_VARIANTS].map(Object.freeze));
export const WATER_WEAPON_CARD_IDS=Object.freeze(WATER_WEAPON_VARIANTS.map(c=>c.id));
export const WATER_WEAPON_KINDS=Object.freeze({abyss:'abyssal-compressed-water',twin:'twin-folded-water-crest',dualfeed:'dual-feed-helical-water',fan:'tidal-spreading-water-fan'});
export const waterWeaponVariant=id=>WATER_WEAPON_VARIANTS.find(c=>c.id===id)||null;
export const isWaterWeaponKind=kind=>Object.values(WATER_WEAPON_KINDS).includes(kind);
export const WATER_TWIN_GAP_MS=430;
export function waterWeaponEffectProfile(id,shot={}){
 const c=waterWeaponVariant(id);if(!c)return null;
 const abyss=c.kind==='abyss',twin=c.kind==='twin',dual=c.kind==='dualfeed',
  pending=!!c.batch20261201&&!(flowReview.effectUserApproved&&flowReview.effectApproval?.scope?.includes(c.id));
 const flowTier=Math.min(2,Math.max(0,shot?.energyCardsSeen||0));
 return {...c,kind:WATER_WEAPON_KINDS[c.kind],approved:true,visualReviewPending:pending,
  effectRevision:abyss||twin?2:1,authorEffectApproval:pending?'awaiting-review':'approved',elementNature:'liquid-water',flowTier,
  chargeMs:abyss?235+c.tier*25:twin?160+Math.max(0,c.tier-1)*25:dual?245:260,
  flightMs:abyss?920+c.tier*25:twin?960+Math.max(0,c.tier-1)*35:dual?1050+c.tier*15:1120,
  impactMs:abyss?1280+c.tier*65:twin?1160+Math.max(0,c.tier-1)*95:dual?1390:1220,scale:1,impactScale:1,
  sequence:abyss?['turbulent-water-stream','shearing-liquid-ligaments','aerated-cavitating-stream','counter-rolling-torn-water-skins'][c.tier]:twin?['','two-staggered-breaking-water-sheets','two-aerated-rolling-water-fronts','two-counter-rolling-whitewater-fronts'][c.tier]:dual?['','hollow-rolling-water-stream','aerated-rolling-water-stream','counter-rolling-water-sheath'][c.tier]:'target-split-water-fan',
  core:'#d7faff',glow:'#63c5de',secondary:'#27849e',
  sound:Object.fromEntries(['charge','fire','impact','block','contact'].map(phase=>[phase,'water-flow2-'+c.kind+'_'+phase+'_'+c.tier]))};
}
export const waterWeaponVisualHit=(p,shot,from)=>({...shot,family:waterWeaponVariant(shot.cardId)?.kind,tier:p.tier,flowTier:p.flowTier,
 flightMs:p.flightMs,chargeMs:p.chargeMs,impactMs:p.impactMs,originX:from.x,originY:from.y,
 blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0});
export function waterWeaponHullFrame(p,s,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=p.impactMs||!s.fires||s.defenseBlocked||s.actualDamage<=0)return zero;
 const abyss=p.kind===WATER_WEAPON_KINDS.abyss,dual=p.kind===WATER_WEAPON_KINDS.dualfeed,fan=p.kind===WATER_WEAPON_KINDS.fan,direction=s.who==='A'?-1:1;
 const k=(1-Math.exp(-age/19))*Math.exp(-age/(abyss?175:dual?210:fan?155:130));
 return {...zero,y:reduced?0:direction*k*(abyss?6+p.tier:dual?5.8:fan?3.5:3.8),
  roll:reduced?0:Math.sin(age*(dual?.019:.027))*k*(abyss?1.8:dual?5.1:fan?2.3:3.3),pitch:reduced?0:direction*k*(abyss?4:dual?2.5:2),
  light:Math.exp(-age/130)*(reduced?.035:.13),thrust:reduced?0:k*.24};
}
