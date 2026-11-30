import rows from './fleetNext/coreTargetingCards20261130.json' with {type:'json'};
export const CORE_TARGETING_VARIANTS=Object.freeze(rows.map(Object.freeze));
export const CORE_TARGETING_CARD_IDS=Object.freeze(rows.map(c=>c.id));
export const CORE_TARGETING_KINDS=Object.freeze({core:'incandescent-core-orb',turret:'pyroclastic-targeting-bolt'});
export const coreTargetingVariant=id=>CORE_TARGETING_VARIANTS.find(c=>c.id===id)||null;
export const isCoreTargetingKind=kind=>Object.values(CORE_TARGETING_KINDS).includes(kind);
export function coreTargetingEffectProfile(id,shot){
 const c=coreTargetingVariant(id);if(!c)return null;
 const core=c.kind==='core',boosted=!core&&shot?.characterBonusActive===true;
 return {...c,kind:CORE_TARGETING_KINDS[c.kind],approved:true,visualReviewPending:false,
  chargeMs:core?260+c.tier*40:180+c.tier*30,
  flightMs:core?1120+c.tier*50:880+c.tier*40,
  impactMs:core?780+c.tier*80:650+c.tier*40,scale:1,impactScale:1,
  sequence:core?['graphite-incandescent-sphere','bronze-finned-fire-corona','silver-layered-furnace-orb','prismatic-refracted-furnace-orb'][c.tier]:c.tier===1?'bronze-targeted-flame-dart':'silver-stabilized-flame-dart',
  core:'#fff3bb',glow:'#ff7617',secondary:'#ffbc48',boosted,
  sound:Object.fromEntries(['charge','fire','impact','block','contact'].map(phase=>[phase,'core-targeting-'+c.kind+'_'+phase+'_'+c.tier]))};
}
export const coreTargetingVisualHit=(p,shot,from)=>({...shot,family:coreTargetingVariant(shot.cardId)?.kind,tier:p.tier,
 flightMs:p.flightMs,chargeMs:p.chargeMs,impactMs:p.impactMs,boosted:p.boosted,originX:from.x,originY:from.y,blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0});
export function coreTargetingHullFrame(p,s,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=p.impactMs||!s.fires||s.defenseBlocked||s.actualDamage<=0)return zero;
 const core=p.kind===CORE_TARGETING_KINDS.core,k=(1-Math.exp(-age/12))*Math.exp(-age/(core?170:110)),direction=s.who==='A'?-1:1;
 return {...zero,x:reduced?0:Math.sin(age*(core?.04:.09))*k*(core?2:1),y:reduced?0:direction*k*(core?7+p.tier:4),
  roll:reduced?0:Math.sin(age*(core?.025:.06))*k*(core?3:1.6),pitch:reduced?0:direction*k*(core?5:3),
  light:Math.exp(-age/(core?185:100))*(reduced?.17:.7),thrust:reduced?0:k*(core?.5:.3)};
}
