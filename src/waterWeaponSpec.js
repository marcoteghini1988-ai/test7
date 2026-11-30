import rows from './fleetNext/abyssTwinCards20261130.json' with {type:'json'};
export const WATER_WEAPON_VARIANTS=Object.freeze(rows.map(Object.freeze));
export const WATER_WEAPON_CARD_IDS=Object.freeze(rows.map(c=>c.id));
export const WATER_WEAPON_KINDS=Object.freeze({abyss:'abyssal-compressed-water',twin:'twin-folded-water-crest'});
export const waterWeaponVariant=id=>WATER_WEAPON_VARIANTS.find(c=>c.id===id)||null;
export const isWaterWeaponKind=kind=>Object.values(WATER_WEAPON_KINDS).includes(kind);
export const WATER_TWIN_GAP_MS=430;
export function waterWeaponEffectProfile(id){
 const c=waterWeaponVariant(id);if(!c)return null;
 const abyss=c.kind==='abyss';
 return {...c,kind:WATER_WEAPON_KINDS[c.kind],approved:true,visualReviewPending:true,
  effectRevision:2,authorEffectApproval:'awaiting-review',elementNature:'liquid-water',
  chargeMs:abyss?235+c.tier*25:160,flightMs:abyss?920+c.tier*25:960,
  impactMs:abyss?1280+c.tier*65:1160,scale:1,impactScale:1,
  sequence:abyss?['turbulent-water-stream','shearing-liquid-ligaments','aerated-cavitating-stream','counter-rolling-torn-water-skins'][c.tier]:'two-staggered-breaking-water-sheets',
  core:'#d7faff',glow:'#63c5de',secondary:'#27849e',
  sound:Object.fromEntries(['charge','fire','impact','block','contact'].map(phase=>[phase,'water-flow2-'+c.kind+'_'+phase+'_'+c.tier]))};
}
export const waterWeaponVisualHit=(p,shot,from)=>({...shot,family:waterWeaponVariant(shot.cardId)?.kind,tier:p.tier,
 flightMs:p.flightMs,chargeMs:p.chargeMs,impactMs:p.impactMs,originX:from.x,originY:from.y,
 blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0});
export function waterWeaponHullFrame(p,s,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=p.impactMs||!s.fires||s.defenseBlocked||s.actualDamage<=0)return zero;
 const abyss=p.kind===WATER_WEAPON_KINDS.abyss,direction=s.who==='A'?-1:1;
 const k=(1-Math.exp(-age/19))*Math.exp(-age/(abyss?175:130));
 return {...zero,y:reduced?0:direction*k*(abyss?6+p.tier:3.8),
  roll:reduced?0:Math.sin(age*.027)*k*(abyss?1.8:3.3),pitch:reduced?0:direction*k*(abyss?4:2),
  light:Math.exp(-age/130)*(reduced?.035:.13),thrust:reduced?0:k*.24};
}
