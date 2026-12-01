import rows from './fleetNext/abyssTwinCards20261130.json' with {type:'json'};
import flowRows from './fleetNext/waterFlowCards20261201.json' with {type:'json'};
import flowReview from './fleetNext/waterFlowIntegrationReview.json' with {type:'json'};
import trackingRows from './fleetNext/waterTrackingCards20261201.json' with {type:'json'};
import trackingReview from './fleetNext/waterTrackingIntegrationReview.json' with {type:'json'};
import completionRows from './fleetNext/waterCompletionCards20261201.json' with {type:'json'};
export const WATER_FLOW_VARIANTS=Object.freeze(flowRows.map(Object.freeze));
export const WATER_TRACKING_VARIANTS=Object.freeze(trackingRows.map(Object.freeze));
export const WATER_COMPLETION_VARIANTS=Object.freeze(completionRows.map(Object.freeze));
export const WATER_WEAPON_VARIANTS=Object.freeze([...rows,...WATER_FLOW_VARIANTS,...WATER_TRACKING_VARIANTS,...WATER_COMPLETION_VARIANTS].map(Object.freeze));
export const WATER_WEAPON_CARD_IDS=Object.freeze(WATER_WEAPON_VARIANTS.map(c=>c.id));
export const WATER_APPROVED_CARD_IDS=Object.freeze([...rows,...WATER_FLOW_VARIANTS,...WATER_TRACKING_VARIANTS].map(c=>c.id));
export const WATER_WEAPON_KINDS=Object.freeze({abyss:'abyssal-compressed-water',twin:'twin-folded-water-crest',dualfeed:'dual-feed-helical-water',fan:'tidal-spreading-water-fan',tracking:'steering-liquid-water-jet',ram:'hydraulic-water-ram',low:'receding-low-tide-water',high:'floodgate-high-tide-water',lateral:'side-channel-water-jet',isobar:'isobaric-water-pressure-pulse'});
// The combat profile and the arena read the same per-rarity flight motif.
export const WATER_MOTIFS=Object.freeze({
 [WATER_WEAPON_KINDS.abyss]:['turbulent-water-stream','shearing-liquid-ligaments','aerated-cavitating-stream','counter-rolling-torn-water-skins'],
 [WATER_WEAPON_KINDS.twin]:[null,'two-staggered-breaking-water-sheets','two-aerated-rolling-water-fronts','two-counter-rolling-whitewater-fronts'],
 [WATER_WEAPON_KINDS.dualfeed]:[null,'hollow-rolling-water-stream','aerated-rolling-water-stream','counter-rolling-water-sheath'],
 [WATER_WEAPON_KINDS.fan]:[null,'target-split-water-fan','aerated-target-split-water-fan','torn-return-fold-water-fan'],
 [WATER_WEAPON_KINDS.tracking]:[null,'steering-water-cord','steering-water-ribbed-sheath','steering-water-torn-return-skins'],
 [WATER_WEAPON_KINDS.ram]:[null,'single-soft-front-hydraulic-shove','aerated-hydraulic-shove','wide-torn-hydraulic-shove'],
 [WATER_WEAPON_KINDS.low]:[null,'one-receding-liquid-sheet','receding-folded-edge','receding-torn-undertow'],
 [WATER_WEAPON_KINDS.high]:[null,null,'one-overturning-floodgate-surge','overhanging-whitewater-curtain'],
 [WATER_WEAPON_KINDS.lateral]:[null,'one-side-curving-water-channel','curved-bank-return-flow','braided-bankside-water'],
 [WATER_WEAPON_KINDS.isobar]:[null,'one-oscillating-pressure-pulse','compressed-water-pleats','interlocking-pressure-folds']
});
export const waterWeaponVariant=id=>WATER_WEAPON_VARIANTS.find(c=>c.id===id)||null;
export const isWaterWeaponKind=kind=>Object.values(WATER_WEAPON_KINDS).includes(kind);
export const WATER_TWIN_GAP_MS=430;
export const WATER_TRACKING_GAP_MS=490;
export function waterWeaponEffectProfile(id,shot={}){
 const c=waterWeaponVariant(id);if(!c)return null;
 const abyss=c.kind==='abyss',twin=c.kind==='twin',dual=c.kind==='dualfeed',tracking=c.kind==='tracking',ram=c.kind==='ram',low=c.kind==='low',high=c.kind==='high',lateral=c.kind==='lateral',isobar=c.kind==='isobar',
  review=c.batch20261201Tracking?trackingReview:flowReview,
  pending=c.batch20261201Completion||!!(c.batch20261201||c.batch20261201Tracking)&&!(review.effectUserApproved&&review.effectApproval?.scope?.includes(c.id));
 const flowTier=Math.min(2,Math.max(0,shot?.energyCardsSeen||0));
 return {...c,kind:WATER_WEAPON_KINDS[c.kind],approved:true,visualReviewPending:pending,
  effectRevision:abyss||twin?2:1,authorEffectApproval:pending?'awaiting-review':'approved',elementNature:'liquid-water',flowTier,
  chargeMs:abyss?235+c.tier*25:twin?160+Math.max(0,c.tier-1)*25:dual?245:tracking?190:ram?330:low?280:high?410:lateral?215:isobar?355:260,
  flightMs:abyss?920+c.tier*25:twin?960+Math.max(0,c.tier-1)*35:dual?1050+c.tier*15:tracking?1160+c.tier*30:ram?1240:low?1350:high?1440:lateral?1110:isobar?1210:1120,
  impactMs:abyss?1280+c.tier*65:twin?1160+Math.max(0,c.tier-1)*95:dual?1390:tracking?1160:ram?1480:low?1330:high?1720:lateral?1270:isobar?1460:1220,scale:1,impactScale:1,
  sequence:WATER_MOTIFS[WATER_WEAPON_KINDS[c.kind]][c.tier],
  core:'#d7faff',glow:'#63c5de',secondary:'#27849e',
  sound:Object.fromEntries(['charge','fire','impact','block','contact'].map(phase=>[phase,'water-flow2-'+c.kind+'_'+phase+'_'+c.tier]))};
}
export const waterWeaponVisualHit=(p,shot,from)=>({...shot,family:waterWeaponVariant(shot.cardId)?.kind,tier:p.tier,flowTier:p.flowTier,
 flightMs:p.flightMs,chargeMs:p.chargeMs,impactMs:p.impactMs,originX:from.x,originY:from.y,
 repeatTurn:(shot.stage||1)>1,blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0});
export function waterWeaponHullFrame(p,s,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=p.impactMs||!s.fires||s.defenseBlocked||s.actualDamage<=0)return zero;
 const abyss=p.kind===WATER_WEAPON_KINDS.abyss,dual=p.kind===WATER_WEAPON_KINDS.dualfeed,fan=p.kind===WATER_WEAPON_KINDS.fan,tracking=p.kind===WATER_WEAPON_KINDS.tracking,ram=p.kind===WATER_WEAPON_KINDS.ram,low=p.kind===WATER_WEAPON_KINDS.low,high=p.kind===WATER_WEAPON_KINDS.high,lateral=p.kind===WATER_WEAPON_KINDS.lateral,isobar=p.kind===WATER_WEAPON_KINDS.isobar,direction=s.who==='A'?-1:1;
 if(low||high||lateral||isobar){const k=(1-Math.exp(-age/(high?35:18)))*Math.exp(-age/(high?360:isobar?200:240));return {...zero,x:reduced?0:lateral?k*5.2:Math.sin(age*.017)*k*(high?2.8:1.5),y:reduced?0:direction*k*(high?9.5:isobar?6.2:low?3.5:4.7),roll:reduced?0:lateral?k*5:Math.sin(age*.018)*k*2.1,pitch:reduced?0:direction*k*(high?5:isobar?4:2),light:Math.exp(-age/165)*(reduced?.035:.14),thrust:reduced?0:k*(high?.42:.24)};}
 if(ram){const k=(1-Math.exp(-age/23))*Math.exp(-age/230);return {...zero,y:reduced?0:direction*k*(10+(s.energyCardsSeen||0)*1.8),pitch:reduced?0:direction*k*5,roll:reduced?0:Math.sin(age*.02)*k*2,light:Math.exp(-age/180)*(reduced?.035:.14),thrust:reduced?0:k*.42};}
 if(tracking){const k=(1-Math.exp(-age/14))*Math.exp(-age/160),sign=(s.impactIndex||0)%2?-1:1;return {...zero,x:reduced?0:sign*k*3.8,y:reduced?0:direction*k*3.3,roll:reduced?0:sign*k*4.8,pitch:reduced?0:direction*k*2,light:Math.exp(-age/130)*(reduced?.035:.12),thrust:reduced?0:k*.2};}
 const k=(1-Math.exp(-age/19))*Math.exp(-age/(abyss?175:dual?210:fan?155:130));
 return {...zero,y:reduced?0:direction*k*(abyss?6+p.tier:dual?5.8:fan?3.5:3.8),
  roll:reduced?0:Math.sin(age*(dual?.019:.027))*k*(abyss?1.8:dual?5.1:fan?2.3:3.3),pitch:reduced?0:direction*k*(abyss?4:dual?2.5:2),
  light:Math.exp(-age/130)*(reduced?.035:.13),thrust:reduced?0:k*.24};
}
