// Presentation only. Reuses the approved elemental VFX/audio signatures, never old robot bodies.
import media from './robotExpansionMedia.json' with {type:'json'};
import {EXPANSION_EDITION_BY_ID} from './fleetNext/robotExpansionCatalog.js';
import {robotNineRaster,robotNineMediaUrl} from './robotNineMedia.js';
export const expansionMedia=Object.freeze(media.signatures);
export const expansionCard=id=>EXPANSION_EDITION_BY_ID[typeof id==='string'?id:id?.cardId]||null;
export function expansionSignature(subject){
 const card=expansionCard(subject);if(!card)return null;
 // Event signature must agree with the signed-off edition. No fallback to a different element.
 if(typeof subject!=='string'&&subject?.signatureId&&subject.signatureId!==card.signatureId)return null;
 return expansionMedia[card.signatureId]||null;
}
export function expansionProfile(id,shot){
 const r=expansionCard(id),m=expansionSignature(shot||id);if(!r||!m)return null;
 const colors={ionic:'#91d5ff',plasma:'#ffb26a',refrigerant:'#4fe8ff',cryogenic:'#89e7ff',aerial:'#b1f6e0',mineral:'#ffc280',metallic:'#dae8fa',radiant:'#ffe095',void:'#c896ff',gravity:'#fca0dc'};
 const glow=colors[r.elementId]||'#fff';
 return Object.freeze({cardId:r.id,familyId:r.familyId,elementId:r.elementId,rarity:r.rarity,tier:['Comune','Rara','Epica','Leggendaria'].indexOf(r.rarity),
  kind:'robot-expansion-v1',pattern:'robot-expansion-v1',signatureId:r.signatureId,approved:true,fixtureMediaFallback:!!m.demoFallback,directionalFigure:false,
  core:glow,glow,secondary:glow,flightMs:680,impactMs:580,chargeMs:0,sound:{fire:'approved',impact:'approved',block:'shield',contact:'shield'}});
}
const images=new Map();let urls={};try{urls=import.meta.glob('./assets/fulmine-vfx/*',{eager:true,query:'?url',import:'default'});}catch{}
const fileUrl=(r,file)=>r.source==='fulmine-vfx'?urls['./assets/fulmine-vfx/'+file]:robotNineMediaUrl(file);
const image=(row,file)=>{
 if(!file)return null;if(row.source!=='fulmine-vfx')return robotNineRaster(file);
 const url=fileUrl(row,file);if(!url||typeof Image==='undefined')return null;
 if(!images.has(url)){const im=new Image();im.decoding='async';im.src=url;images.set(url,im);}
 const im=images.get(url);return im.complete&&im.naturalWidth?im:null;
};
export function preloadExpansion(id){
 const r=expansionSignature(id);if(!r)return;
 for(const f of [r.flight.file,r.alternateFlight,r.contact,r.block])if(f)image(r,f);
}
export function expansionSound(id,phase,shot=null){
 const row=expansionSignature(shot||id);if(!row)return null;
 if(shot&&phase==='impact'&&(!(shot.actualDamage>0)||shot.defenseBlocked||shot.counterPrevented))return null;
 const file=row.audio[phase];
 const url=file&&fileUrl(row,file);return url?{url,phaseFile:true,reviewed:true}:null;
}
const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>{const t=clamp(v);return t*t*(3-2*t)};
const stamp=(ctx,im,p,w,h,alpha,angle=0,anchor=[.5,.5])=>{
 if(!im||!(alpha>0)||!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return;
 ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.drawImage(im,-w*anchor[0],-h*anchor[1],w,h);ctx.restore();
};
export function drawExpansionShot(ctx,path,age,{reduced=false,contactPose=null}={}){
 const {shot,profile,from,to,start=0}=path,row=expansionSignature(shot);if(!row||!from||!to)return false;
 // For this fixture only: never draw a fabricated shot while loading an approved texture.
 if(!shot.projectileEmitted||shot.counterPrevented&&!shot.defenseBlocked)return true;
 const elapsed=age-start,ms=elapsed-profile.flightMs;
 if(elapsed<0||ms>=profile.impactMs)return true;
 const t=clamp(elapsed/profile.flightMs),u=ease(t),tier=profile.tier||0,scale=1+tier*.10;
 const flight=row.flight,packet=shot.impactIndex??0,file=row.alternateFlight&&packet%2?row.alternateFlight:flight.file;
 const im=image(row,file),hit=image(row,shot.defenseBlocked&&row.block?row.block:row.contact);
 if(!reduced&&ms<0&&im){
  const dest=to,dx=dest.x-from.x,dy=dest.y-from.y,len=Math.hypot(dx,dy),heading=Math.atan2(dy,dx);
  if(flight.stretch&&len>0){
   // Approved electric trace extends from the relevant board edge (no borrowed robot pose).
   const w=(62+8*tier),h=len*u,center={x:from.x+dx*u*.5,y:from.y+dy*u*.5};
   stamp(ctx,im,center,w,h,Math.min(1,t/.10),heading+Math.PI/2);
  }else if(!shot.sharedSweep||shot.sweepLead){
   const targets=path.expansionGroupTargets||[],dest=shot.sharedSweep&&targets.length>1?{x:targets.reduce((a,b)=>a+b.x,0)/targets.length,y:targets.reduce((a,b)=>a+b.y,0)/targets.length}:to;
   const point={x:from.x+(dest.x-from.x)*u,y:from.y+(dest.y-from.y)*u};
   const width=flight.width||[75,110],w=Math.min(175,(width[0]+(width[1]-width[0])*u)*scale),h=Math.min(210,w*im.naturalHeight/im.naturalWidth);
   const angle=flight.nativeRad!=null?Math.atan2(dest.y-from.y,dest.x-from.x)-flight.nativeRad:0;
   stamp(ctx,im,point,w,h,Math.min(1,t/.10),angle,flight.head||[.5,.5]);
  }
 }
 if(ms>=0&&hit){
  const damaged=shot.actualDamage>0&&!shot.defenseBlocked&&!shot.counterPrevented;
  // Shield/zero contacts are small; no fake flash or hull recoil.
  const k=clamp(ms/Math.min(profile.impactMs,damaged?520:220));
  const xy={x:to.x+(contactPose?.x||0),y:to.y+(contactPose?.y||0)+(contactPose?.lift||0)};
  const w=(42+54*ease(k))*scale*(damaged?1:.42),h=w*hit.naturalHeight/hit.naturalWidth;
  stamp(ctx,hit,xy,w,Math.min(150,h),(1-k)**1.5*(damaged?1:.5));
 }
 return true;
}
export function expansionHullPose(shot,ms,duration,{grounded=false,reduced=false}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(!shot?.projectileEmitted||!shot.fires||!(shot.actualDamage>0)||shot.defenseBlocked||shot.counterPrevented||ms<0||ms>=duration)return zero;
 const k=(1-Math.exp(-ms/18))*Math.exp(-ms/160),d=shot.who==='A'?-1:1;
 return {...zero,x:reduced?0:2.5*Math.sin(ms*.03)*k,y:grounded||reduced?0:d*8*k,roll:reduced?0:d*2.7*k,light:(reduced?.18:.55)*Math.exp(-ms/150),thrust:grounded||reduced?0:k*.2};
}
