// Studio condiviso delle sei nuove varianti. La promozione dei fronti è separata.
import cards from './fleetNext/fireOverloadCards20261128.json' with {type:'json'};
export const FIRE_OVERLOAD_VARIANTS=Object.freeze(cards.map(Object.freeze));
export const fireOverloadVariant=id=>FIRE_OVERLOAD_VARIANTS.find(c=>c.id===id)||null;
export const FIRE_OVERLOAD_CARD_IDS=Object.freeze(cards.map(c=>c.id));
export const FIRE_OVERLOAD_KINDS=Object.freeze({binary:'binary-overload-plasma',coupler:'thermophagic-needle',howitzer:'crucible-shell'});
export const isFireOverloadKind=kind=>Object.values(FIRE_OVERLOAD_KINDS).includes(kind);
export function fireOverloadEffectProfile(id,shot={}){
 const c=fireOverloadVariant(id);if(!c)return null;
 const sound=phase=>'fire-overload-'+c.kind+'_'+phase+'_'+c.tier;
 return {...c,approved:true,kind:FIRE_OVERLOAD_KINDS[c.kind],chargeMs:0,
  flightMs:fireOverloadFlightMs(c.kind,c.tier,shot.stage||1),impactMs:1000,
  scale:1,impactScale:1,core:'#fff0bb',glow:'#ff8b28',secondary:'#ffd18b',
  sequence:{binary:'twin-plasma-pressure-burst',coupler:c.tier===3?'faceted-needle-three-thermal-returns':'thermal-needle-one-return',howitzer:['bronze-ballistic-capsule','silver-rotating-shell-jacket','prismatic-stabilized-shell'][c.tier-1]}[c.kind],
  sound:Object.fromEntries(['fire','impact','block','contact','cost','charge','heal'].map(phase=>[phase,sound(phase)]))};
}
export function fireOverloadVisualHit(profile,shot,from){
 const c=fireOverloadVariant(shot.cardId)||profile;
 return {...shot,kind:Object.keys(FIRE_OVERLOAD_KINDS).find(k=>FIRE_OVERLOAD_KINDS[k]===c.kind)||c.kind,
  tier:c.tier,rarity:c.rarity,stage:shot.stage||1,flightMs:profile.flightMs,
  originX:from.x,originY:from.y,blocked:!!shot.defenseBlocked,actualDamage:shot.actualDamage||0};
}
export function fireOverloadBattleHullFrame(profile,shot,age,{reduced=false}={}){
 const p=fireOverloadHullPose(fireOverloadVisualHit(profile,shot,{x:0,y:0}),age,reduced);
 return {x:p.dx,y:p.dy,roll:p.roll*180/Math.PI,pitch:0,lift:0,light:p.light,thrust:Math.abs(p.dy)/14};
}
export const FIRE_OVERLOAD_TIMING=Object.freeze({revealMs:650,flightMs:1380,impactMs:1000,returnMs:650,betweenActions:220});
// Presentation only: attack counts, own-turn durations and HP remain event-driven.
export function fireOverloadFlightMs(kind,tier=3,stage=1){
 if(kind==='binary')return stage===5?1480:stage===3?1260:1140;
 if(kind==='coupler')return tier===3?740:910;
 return [1720,1560,1660][tier-1];
}
export function fireOverloadFramePlan(frame,sequence){
 const hits=[],costs=[],returns=[],reveals=[],t=FIRE_OVERLOAD_TIMING;
 let cursor=0;
 const reveal=c=>{reveals.push({cardId:c.id,at:cursor,end:cursor+t.revealMs});cursor+=t.revealMs;};
 const related=(kind,e)=>frame.events.find(v=>v.kind===kind&&v.cardId===e.cardId&&v.machineId===e.machineId);
 for(const e of frame.events){
  const c=fireOverloadVariant(e.cardId);if(!c||e.who!==sequence.who)continue;
  if(e.kind==='weapon-self-cost'&&e.selfDamage>0){
   reveal(c);
   costs.push({...e,at:cursor,end:cursor+t.returnMs});cursor+=t.returnMs+t.betweenActions;
  }
  if(!['weapon-provisional-shot','weapon-designed-shot'].includes(e.kind)||!e.impacts?.length||frame.disabledBefore)continue;
  reveal(c);
  const stage=e.stage||frame.stage,flightMs=fireOverloadFlightMs(c.kind,c.tier,stage);
  const group=hits.length,launchAt=cursor,impactAt=launchAt+flightMs;
  for(const [index,h]of e.impacts.entries()){
   const origin=sequence.who==='A'?[95,262,350]:[355,188,100];
   hits.push({...h,kind:c.kind,rarity:c.rarity,tier:c.tier,cardId:c.id,machineId:e.machineId,machineSlot:e.machineSlot,
    index:group+index,stage,who:sequence.who,blocked:!!h.defenseBlocked,
    launchAt,impactAt,flightMs,originX:origin[c.tier-1]+index*13,originY:sequence.who==='A'?842:-42});
  }
  const recharge=related('weapon-enemy-recharge',e),heal=related('weapon-heal',e);
  if(recharge?.actualAbsorbed>0)returns.push({...recharge,type:'charge',at:impactAt+130,end:impactAt+130+t.returnMs});
  if(heal?.actualHealing>0)returns.push({...heal,type:'heal',at:impactAt+260,end:impactAt+260+t.returnMs});
  cursor=impactAt+t.impactMs+t.betweenActions;
 }
 return {hits,costs,returns,reveals,stage:frame.stage,disabled:frame.disabledBefore,
  duration:Math.max(4200,cursor+300)};
}
export function fireOverloadTimeline(sequence){
 let start=0;return sequence.frames.map(frame=>{const plan=fireOverloadFramePlan(frame,sequence),row={frame,plan,start,end:start+plan.duration};start=row.end;return row;});
}
export const fireOverloadDuration=sequence=>fireOverloadTimeline(sequence).at(-1)?.end||0;
export function fireOverloadHullPose(hit,age,reduced=false){
 const zero={dx:0,dy:0,roll:0,light:0};
 if(age<0||age>=FIRE_OVERLOAD_TIMING.impactMs||hit.blocked||hit.actualDamage<=0)return zero;
 const k=(1-Math.exp(-age/13))*Math.exp(-age/(hit.kind==='howitzer'?230:160)),sign=hit.who==='A'?-1:1;
 return {dx:reduced?0:Math.sin(age*.03)*k*(hit.kind==='howitzer'?3:1),dy:reduced?0:k*sign*({binary:10,coupler:5,howitzer:13}[hit.kind]+hit.tier),
  roll:reduced?0:k*sign*({binary:.045,coupler:.022,howitzer:.07}[hit.kind]),light:Math.exp(-age/175)*(reduced?.15:.6)};
}
