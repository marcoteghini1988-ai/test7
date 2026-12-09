import rows from './fleetNext/fanFragmentCards20261130.json' with {type:'json'};
export const FAN_FRAGMENT_VARIANTS=Object.freeze(rows.map(Object.freeze));
export const FAN_FRAGMENT_CARD_IDS=Object.freeze(rows.map(c=>c.id));
export const FAN_FRAGMENT_KINDS=Object.freeze({fan:'continuous-fire-curtain',fragment:'hollow-fire-vortex'});
export const fanFragmentVariant=id=>FAN_FRAGMENT_VARIANTS.find(c=>c.id===id)||null;
export const isFanFragmentKind=kind=>Object.values(FAN_FRAGMENT_KINDS).includes(kind);
export function fanFragmentEffectProfile(id){
 const c=fanFragmentVariant(id);if(!c)return null;
 return {...c,kind:FAN_FRAGMENT_KINDS[c.kind],approved:true,visualReviewPending:false,
  chargeMs:c.kind==='fragment'?640:0,flightMs:c.kind==='fan'?1240+c.tier*60:1480,
  impactMs:c.kind==='fan'?800:1100,scale:1,impactScale:1,
  sequence:c.kind==='fan'?['graphite-fire-curtain','bronze-stabilized-fire-curtain','silver-layered-fire-curtain','prismatic-braided-fire-curtain'][c.tier]:c.tier===2?'silver-hollow-fire-vortex':'prismatic-braided-hollow-fire-vortex',
  core:'#fff0b0',glow:'#ff7e18',secondary:'#ffc568',
  sound:Object.fromEntries(['charge','fire','impact','block','contact'].map(phase=>[phase,'fan-fragment-'+c.kind+'_'+phase+'_'+c.tier]))};
}
export const fanFragmentVisualHit=(p,shot,from)=>({...shot,family:fanFragmentVariant(shot.cardId)?.kind,tier:p.tier,flightMs:p.flightMs,chargeMs:p.chargeMs,originX:from.x,originY:from.y,blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0});
export function fanFragmentHullFrame(p,s,age,{reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(age<0||age>=p.impactMs||!s.fires||s.defenseBlocked||s.actualDamage<=0)return zero;
 const fan=p.kind===FAN_FRAGMENT_KINDS.fan,k=(1-Math.exp(-age/14))*Math.exp(-age/(fan?155:210)),direction=s.who==='A'?-1:1;
 return {...zero,x:reduced?0:Math.sin(age*.045)*k*(fan?1.5:3),y:reduced?0:direction*k*(fan?5:10),roll:reduced?0:Math.sin(age*.027)*k*(fan?2:4),pitch:reduced?0:direction*k*(fan?2:6),light:Math.exp(-age/185)*(reduced?.15:.65),thrust:reduced?0:k*.4};
}
