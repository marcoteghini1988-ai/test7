import {drawReviewedLightShot} from './reviewed-light-shadow-media.js';
import {namedElementalEffect as namedElemental,drawNamedElementalShot,drawNamedActivation} from './namedElementalVfx.js';
import {clamp,portion,path,frame,follow,local,ellipse,halo,stroke,polygon} from './lightCanvasPrimitives.js';
import {projectiles,reflectedCharge,flashShield} from './lightProjectiles.js';
import {drawContact,meshShell} from './lightContacts.js';
import {paintCopy,paintShuffle,paintCounter} from './lightHolography.js';
import {lightContactMs,secondaryStart,travelCharge,travelDeflection,travelThread,fractureMs,counterTravel} from './lightTimings.js';
export {clamp} from './lightCanvasPrimitives.js';
function returnEnergy(c,g,ms){
 for(let i=0;i<g.a.energy;i++){
  const time=ms-i*320;if(time<0)continue;
  const u=clamp(time/travelCharge);
  if(u<1){const route=path(g.target,g.energy,i===0?-38:43,(i===0?1:-1)*10);
   reflectedCharge(c,route,u,g.tier);
  }else if(time<travelCharge+390){const r=portion(time,travelCharge,travelCharge+390);
   local(c,g.energy,0,()=>{c.globalAlpha*=1-r;
    ellipse(c,0,0,12+12*r,12+12*r,'#ffec9f',2.4);halo(c,0,0,19,'255,224,112',.65);
   });}
 }
}
function redirect(c,g,ms){
 const route=path(g.target,g.second),u=clamp(ms/travelDeflection);
 if(u<1){
  const first=path(g.origin,g.target);
  follow(c,first,.93,1,'#e7d0ff',2.1);
  follow(c,route,0,u,'#685393',3.6);follow(c,route,0,u,'#ede4ff',1.45);
  projectiles.deflector(c,g,u,ms,route);
 }else if(g.a.hits[1].defenseBlocked)flashShield(c,g.second,portion(ms,travelDeflection,travelDeflection+800),g.tier);
 else drawContact(c,g,g.second,ms-travelDeflection,'deflector');
}
function weaveReturn(c,g,ms){
 const track=path(g.target,g.own,g.target.x<225?60:-60,12),u=clamp(ms/travelThread);
 if(u<1){
  follow(c,track,u-.24,u,'#1c5e65',4.5);follow(c,track,u-.23,u,'#96fae4',2.0);
  frame(c,track,u,()=>{polygon(c,[[6,0],[-4,-3],[-13,0],[-4,3]],'#eefff3','#58a98d',1.4);});
 }else meshShell(c,g.own,portion(ms,travelThread,travelThread+560),g.tier);
}
function authoredLight(c,g,hit,age,arrival,from,to){
 if(!hit||!to||!from)return false;
 const shot={...hit,cardId:g.a.cardId,who:g.a.who,fires:g.a.projectileEmitted!==false,defenseBlocked:!!hit.defenseBlocked,actualDamage:hit.hologramDestroyed?0:hit.actualDamage||0,phase:g.a.phase,realBroken:!!g.a.broken};
 const path={shot,profile:{tier:g.tier,flightMs:arrival,impactMs:980},from,to,start:0};
 if(drawReviewedLightShot(c,path,age,{reduced:!!g.reduced}))return true;
 return !!namedElemental(g.a)&&drawNamedElementalShot(c,path,age,{reduced:!!g.reduced});
}
export function paintLight(c,g,age){
 const a=g.a;
 if(age<0)return;
 if(a.phase==='copy'){paintCopy(c,g,age);if(g.copyTo)drawNamedActivation(c,a.cardId,g.copyTo,age-1300,950,{reduced:g.reduced});return;}
 if(a.phase==='shuffle'){paintShuffle(c,g,age);for(const q of g.projections||[])if(q.decoy)drawNamedActivation(c,a.cardId,q.end,age-1100,950,{reduced:g.reduced});return;}
 if(a.phase==='counter'){if(age<fractureMs||!a.hits?.length||!authoredLight(c,g,a.hits?.[0],age-fractureMs,counterTravel,g.decoy||g.origin,g.target))paintCounter(c,g,age);return;}
 if(a.phase==='absorb'){
  c.save();c.globalAlpha*=1-portion(age,1020,1500);
  meshShell(c,g.own,1,g.tier,portion(age,80,900));
  if(g.own&&age<500)halo(c,g.own.x,g.own.y,28,'163,255,225',.56*(1-age/500));
  c.restore();if(g.own)drawNamedActivation(c,a.cardId,g.own,age,Math.min(1400,a.duration),{reduced:g.reduced});return;
 }
 const arrival=lightContactMs[a.kind],elapsed=age-arrival;
 const hit=a.hits[0],drawn=authoredLight(c,g,hit,age,arrival,g.origin,g.target);
 if(age<arrival){if(!drawn)projectiles[a.kind]?.(c,g,clamp(age/arrival),age);return;}
 if(hit.defenseBlocked)flashShield(c,g.target,portion(elapsed,0,780),g.tier);
 else if(!drawn&&hit.actualDamage>0&&!a.absorbingVeil)drawContact(c,g,g.target,elapsed);
 else if(hit.hologramDestroyed&&elapsed<90)halo(c,g.target.x,g.target.y,19,'143,255,224',.4);
 const ms=elapsed-secondaryStart;
 if(ms<0)return;
 if(a.energy){returnEnergy(c,g,ms);drawNamedActivation(c,a.cardId,g.energy,ms-travelCharge,600,{reduced:g.reduced});}
 if(g.second&&a.hits.length>1){if(!authoredLight(c,g,a.hits[1],ms,travelDeflection,g.target,g.second))redirect(c,g,ms);else if(ms>=travelDeflection&&a.hits[1].defenseBlocked)flashShield(c,g.second,portion(ms,travelDeflection,travelDeflection+800),g.tier);}
 if(a.veil&&g.own){weaveReturn(c,g,ms);drawNamedActivation(c,a.cardId,g.own,ms-travelThread,820,{reduced:g.reduced});}
}
