import cards from './fleetNext/thermalFireCards20261129.json' with {type:'json'};
export const THERMAL_FIRE_VARIANTS=Object.freeze(cards.map(Object.freeze));
export const THERMAL_FIRE_CARD_IDS=Object.freeze(cards.map(c=>c.id));
export const THERMAL_FIRE_KINDS=Object.freeze({battery:'thermal-triple-bolt',capacitor:'pyroballistic-spindle'});
export const thermalFireVariant=id=>THERMAL_FIRE_VARIANTS.find(c=>c.id===id)||null;
export const isThermalFireKind=kind=>Object.values(THERMAL_FIRE_KINDS).includes(kind);
export function thermalFireEffectProfile(id,shot={}){
 const c=thermalFireVariant(id);if(!c)return null;
 const sequence=c.kind==='battery'?['three-distinct-fire-lobes','three-corkscrew-flame-bolts','three-braided-prismatic-fire-bolts'][c.tier-1]:['single-compressed-fire-spindle','counter-rotating-pressure-spindle','faceted-containment-spindle'][c.tier-1];
 // `approved` selects the existing dedicated-renderer path; author approval is tracked separately.
 return {...c,kind:THERMAL_FIRE_KINDS[c.kind],approved:true,visualReviewPending:false,
  chargeMs:c.kind==='capacitor'?520:0,flightMs:c.kind==='battery'?[1040,1160,1260][c.tier-1]:[1320,1490,1610][c.tier-1],
  impactMs:c.kind==='battery'?790:1080,scale:1,impactScale:1,sequence,
  core:'#fff0c2',glow:'#ff8425',secondary:'#ffce78',
  sound:Object.fromEntries(['fire','impact','block','contact','energy','charge'].map(phase=>[phase,'thermal-fire-'+c.kind+'_'+phase+'_'+c.tier]))};
}
export function thermalFireVisualHit(profile,shot,from){const c=thermalFireVariant(shot.cardId)||profile;return {...shot,family:c.kind,tier:c.tier,rarity:c.rarity,flightMs:profile.flightMs,chargeMs:profile.chargeMs,originX:from.x,originY:from.y,blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0,energyTier:Math.min(2,Math.max(0,shot.energyTier||shot.energySpent||0))};}
export function thermalFireHullFrame(profile,shot,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};if(age<0||age>=profile.impactMs||shot.defenseBlocked||!shot.fires||shot.actualDamage<=0)return zero;
 const battery=profile.kind===THERMAL_FIRE_KINDS.battery,k=(1-Math.exp(-age/11))*Math.exp(-age/(battery?125:185)),sign=shot.who==='A'?-1:1;
 return {...zero,x:reduced?0:Math.sin(age*(battery?.065:.035))*k*(battery?2:4),y:reduced?0:sign*k*(battery?5:10),roll:reduced?0:sign*k*(battery?3:6),pitch:reduced?0:sign*k*(battery?3:7),light:Math.exp(-age/(battery?115:165))*(reduced?.17:.7),thrust:reduced?0:k*.45};
}
