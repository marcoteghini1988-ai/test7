// Every Wind family gets a distinct air motion; rarity scales the same motion.
export const WIND_WEAPON_FAMILIES=Object.freeze({
 'weapon-base-aerial-01':'air-shear',
 'weapon-base-aerial-02':'counter-vortex',
 'weapon-base-aerial-03':'air-spike',
 'weapon-transferred-aerial-cicloreattore':'squall-pulse',
 'weapon-design-20261126-aerial-vortici-ciclonici':'discard-cyclone',
 'weapon-design-20261126-aerial-spinta-eolica':'crosswind-push',
 'weapon-design-20261126-aerial-boato-cosmico':'pressure-collision',
 'weapon-design-20261126-aerial-convertitore-cinetico':'recoil-wake',
 'weapon-design-20261201-aerial-harmonic-pressure-harp':'harmonic-pressure',
 'weapon-design-20261201-aerial-venturi-wake-shear':'venturi-collapse'
});
export const WIND_KINDS=Object.freeze(Object.fromEntries(Object.values(WIND_WEAPON_FAMILIES).map(v=>[v,'wind-'+v])));
export const isWindWeaponKind=kind=>Object.values(WIND_KINDS).includes(kind);
export function windWeaponVariant(id){
 const family=Object.keys(WIND_WEAPON_FAMILIES).find(f=>id===f||id?.startsWith(f+'-rarity-'));
 return family?{family,slug:WIND_WEAPON_FAMILIES[family],kind:WIND_KINDS[WIND_WEAPON_FAMILIES[family]]}:null;
}
const tiers={Comune:0,Rara:1,Epica:2,Leggendaria:3};
export function windWeaponEffectProfile(id,shot,definition){
 const v=windWeaponVariant(id);if(!v||definition?.elementId!=='aerial')return null;
 const tier=tiers[definition.rarita]??0,area=['squall-pulse','discard-cyclone','crosswind-push','pressure-collision'].includes(v.slug);
 const flightMs=v.slug==='pressure-collision'?1050:v.slug==='discard-cyclone'?1150:
  v.slug==='harmonic-pressure'?1100:v.slug==='venturi-collapse'?980:v.slug==='air-spike'?800:900;
 return {kind:v.kind,approved:true,visualReviewPending:false,authorEffectApproval:'approved',
  elementNature:'moving-air',tier,chargeMs:v.slug==='discard-cyclone'?480:240,flightMs,impactMs:area?850:680,
  core:'#f4fbff',glow:'#a5d6e1',secondary:'#719db0',impactCore:'#e7f7f8',impactGlow:'#a1d5e0',impactSecondary:'#8faeb9',
  sequence:v.slug,scale:1,impactScale:1,
  sound:Object.fromEntries(['charge','fire','impact','block','contact'].map(phase=>[phase,`wind-${v.slug}_${phase}_${tier}`])),
  windStage:shot?.stage||1,windImpactIndex:shot?.impactIndex||0};
}
export function windWeaponHullFrame(profile,shot,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=profile.impactMs||!shot.fires||shot.defenseBlocked||shot.actualDamage<=0)return zero;
 const t=age/profile.impactMs,fall=Math.exp(-age/170)*(1-Math.exp(-age/22)),direction=shot.who==='A'?-1:1;
 const kind=profile.kind;
 const sideways=kind===WIND_KINDS['crosswind-push']?12:kind===WIND_KINDS['discard-cyclone']?6:0;
 const heavy=kind===WIND_KINDS['pressure-collision']?1.8:kind===WIND_KINDS['recoil-wake']?1.35:1;
 return {...zero,x:reduced?0:fall*sideways*(shot.impactIndex%2?-1:1),
  y:reduced?0:direction*fall*(5+profile.tier*.6)*heavy,
  roll:reduced?0:Math.sin(age*.025)*fall*3*(kind===WIND_KINDS['counter-vortex']?2:1),
  pitch:reduced?0:direction*fall*4*heavy,
  lift:reduced?0:kind===WIND_KINDS['discard-cyclone']?-3*Math.sin(Math.PI*t)*fall:0,
  light:(reduced?.03:.17)*(1-t),thrust:reduced?0:fall*.25*heavy};
}
