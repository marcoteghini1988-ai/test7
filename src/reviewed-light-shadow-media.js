// Presentation-only adapter. Copy to src/ alongside robotNineMedia.js and lightTimings.js.
// This neither changes nor generates events; it reads the existing dedicated-renderer actions.
import {reviewedNine,robotNineRaster,robotNineFigurePair} from './robotNineMedia.js';
import {lightContactMs,secondaryStart,travelCharge,travelDeflection,travelThread,fractureMs,counterTravel} from './lightTimings.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const hitReal=h=>!!(h&&h.actualDamage>0&&!h.defenseBlocked&&!h.counterPrevented&&!h.hologramDestroyed&&h.fires!==false);
const canFire=h=>!!(h&&!h.counterPrevented&&(h.projectileEmitted!==false||h.defenseBlocked||h.actualDamage>0));
const point=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
function stamp(ctx,im,p,w,h,opacity,angle=0,anchor=[.5,.5]){if(!im||!p||opacity<=0||!Number.isFinite(p.x)||!Number.isFinite(p.y)||w<=0||h<=0)return;ctx.save();ctx.globalAlpha*=clamp(opacity);ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.drawImage(im,-w*anchor[0],-h*anchor[1],w,h);ctx.restore();}
// Returns true only for the ready raster. Existing native path remains fallback safely on a pending/failed resource.
export function drawReviewedLightShot(ctx,path,age,{reduced=false}={}){
 const {shot,profile,from,to,start=0}=path,row=reviewedNine(shot);if(row?.element!=='luce'||!from||!to||!profile||!row.flight?.file)return false;
 if(shot.phase==='copy'||shot.phase==='shuffle'||shot.phase==='absorb')return false;
 if(shot.phase==='counter'&&!shot.realBroken) return false;
 const im=robotNineRaster(row.flight.file),impact=robotNineRaster(row.impact?.file||row.contactFile||row.impactFile);if(!im)return false;
 const t=age-start,arrive=profile.flightMs,ms=t-arrive,u=clamp(t/Math.max(1,arrive)),q=ease(u),dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),heading=Math.atan2(dy,dx),flight=row.flight;
 if(t<0)return true;
 if(ms<0){if(reduced||!canFire(shot))return true;
  if(shot.phase==='counter'&&flight.stretch){const p=point(from,to,q),span=Math.hypot(p.x-from.x,p.y-from.y);stamp(ctx,im,point(from,p,.5),54,span+18,Math.min(1,t/40),heading-(flight.nativeRad??-Math.PI/2));}
  else if(flight.nativeRad!=null&&Array.isArray(flight.head)){const h=Math.min(144,26+len*q*.8),w=h*im.naturalWidth/im.naturalHeight;stamp(ctx,im,point(from,to,q),w,h,Math.min(1,t/45),heading-flight.nativeRad,flight.head);}
  else{const tier=profile.tier||0,w=(47+32*u)*(1+tier*.10),h=w*im.naturalHeight/im.naturalWidth;stamp(ctx,im,point(from,to,q),w,h,Math.min(1,t/45),heading);}
  return true;
 }
 // Let native light shield/counter fallback display a real block. No full-size damaging raster for a decoy dissolve/zero damage.
 if(!hitReal(shot))return shot.phase==='counter'?false:true;
 if(!impact)return false;
 if(ms<Math.min(profile.impactMs||980,reduced?240:950)){const f=ease(ms/Math.min(profile.impactMs||980,950)),sz=(45+62*f)*(1+.1*(profile.tier||0));stamp(ctx,impact,to,sz,sz*impact.naturalHeight/impact.naturalWidth,(1-f)**1.5);}
 return true;
}
// Activation-only figure for real copy/shuffle. These phases never get a fake attack origin.
export function reviewedLightActivationOrigin(action){if(!action||!['copy','shuffle'].includes(action.phase)||(action.phase==='copy'&&!action.copiedCardId)||(action.phase==='shuffle'&&!(action.visibleSupports>0)))return null;const p=robotNineFigurePair(action.cardId)?.[action.who==='A'?'rear':'front'];if(!p||!robotNineRaster(p.file))return null;return{x:p.cx+(p.ax-.5)*p.width,y:p.cy+(p.ay-.5)*p.width*p.aspect};}
export function drawReviewedLightActivationFigure(ctx,action,ms,pace=1,reduced=false){const origin=reviewedLightActivationOrigin(action);if(!origin)return false;const p=robotNineFigurePair(action.cardId)[action.who==='A'?'rear':'front'],im=robotNineRaster(p.file);if(!im)return false;const t=ms/Math.max(1,pace);if(t<0||t>780)return true;const opacity=clamp(t/65)*(1-ease((t-430)/350)),scale=reduced?1:.34+.66*ease(t/245);stamp(ctx,im,{x:p.cx,y:p.cy},p.width*scale,p.width*p.aspect*scale,opacity);return true;}
// All cues are derived from real dedicated renderer actions. Time is simulation presentation ms; caller respects existing clock/pace.
export function reviewedLightCues(a){
 if(reviewedNine(a)?.element!=='luce')return [];
 const out=[],add=(phase,at,placement,gain=1,hit=null)=>out.push({phase,at,placement,gain,...(hit?{hit}: {})});
 if(a.phase==='copy'){if(a.copiedCardId){add('activation',0,'origin',.8);add('acquire',lightContactMs.replica+620,'copyTo',.85);}return out;}
 if(a.phase==='shuffle'){if(a.visibleSupports>0){add('activation',0,'origin',.8);add('shuffle',lightContactMs.projector+470,'projection',.8);}return out;}
 if(a.phase==='absorb'){if(a.amount>0)add('absorb',0,'own',.85);return out;}
 if(a.phase==='counter'){
  if(a.broken){add('decoyDissolve',0,'decoy',.9);if(a.hits?.[0]){const h=a.hits[0];add('counterFire',fractureMs,'decoy',.95,h);if(hitReal(h))add('counterImpact',fractureMs+counterTravel,'target',1.05,h);else if(h.defenseBlocked)add('block',fractureMs+counterTravel,'target',.7,h);}}
  return out;
 }
 if(a.phase!=='attack'||!a.hits?.[0])return out;const first=a.hits[0],contact=lightContactMs[a.kind];if(!Number.isFinite(contact))return out;
 if(canFire(first)){add('activation',0,'origin',.62);add('fire',Math.min(160,contact*.12),'origin',.9,first);}
 if(hitReal(first))add('impact',contact,'target',1,first);else if(first.defenseBlocked)add('block',contact,'target',.7,first);
 // No extra cues if event doesn't exist. The original resolver supplies reflected charge count, actual second target, and veil target.
 for(let i=0;i<Math.max(0,Number(a.energy)||0);i++)add('returnCharge',contact+secondaryStart+travelCharge+i*320,'energy',.78);
 if(a.hits.length>1){const next=a.hits[1];add('redirect',contact+secondaryStart,'target',.86,next);if(hitReal(next))add('impact',contact+secondaryStart+travelDeflection,'second',1,next);else if(next.defenseBlocked)add('block',contact+secondaryStart+travelDeflection,'second',.7,next);}
 if(a.veil?.amount>0)add('grant',contact+secondaryStart+travelThread,'own',.85);
 return out;
}
export function reviewedShadowCues(a,timing={launch:1320,contact:2120}){
 if(reviewedNine(a)?.element!=='ombra')return [];
 const out=[],ad=(phase,at,placement,gain=1)=>out.push({phase,at,placement,gain,hit:a});
 if(a.action==='hide'){ad('hide',timing.launch,'gate',.37);return out;}
 if(a.action==='heal'){if(a.actualHealing>0)ad('nativeHeal',timing.contact,'target',.93);return out;}
 if(a.action!=='hit')return out;
 const repeat=(a.variant?.key==='drone'||String(a.cardId).includes('drone-parassita'))&&a.stage>1;
 if(canFire(a)&&!repeat)ad('fire',timing.launch,'origin',.90);if(hitReal(a))ad('impact',timing.contact,'target',1);else if(a.defenseBlocked)ad('block',timing.contact,'target',.65);
 return out;
}
