import {reviewedNine,robotNineRaster,robotNineMediaUrl,reviewedNineIsNative} from './robotNineMedia.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(arr,u)=>Array.isArray(arr)?arr[0]+(arr[1]-arr[0])*u:arr;
function stamp(ctx,file,x,y,w,h,alpha,ang=0,mode='screen'){
 const im=robotNineRaster(file);if(!im||alpha<=.005||w<=0||h<=0)return;ctx.save();ctx.globalAlpha=clamp(alpha);ctx.globalCompositeOperation=mode;ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
}
export function paintReviewedNineField(ctx,point,ms,shot){
 const row=reviewedNine(shot);if(!row||!row.field||ms<0||ms>530)return false;if(row.element==='gravita'||!row.field.length)return true;
 const u=ease(ms/480),b=Math.min(1,.4+ms/30)*(1-u),d=shot.who==='A'?1:-1;let painted=false;
 ctx.save();ctx.beginPath();ctx.rect(0,42,450,576);ctx.clip();
 for(const l of row.field){
  const file=l.file,px=point.x+(l.dx||0)+(l.moveX||0)*u,py=point.y+(l.dyBySide?.[shot.who==='B'?1:0]??l.dy??0)+(l.moveY||0)*d*u;
  const w=mix(l.width,u),im=robotNineRaster(file),h=l.height==='native aspect'?(im?w*im.naturalHeight/im.naturalWidth:w):mix(l.height,u);if(!file||!Number.isFinite(w)||!Number.isFinite(h))continue;
  stamp(ctx,file,px,py,w,h,b*(l.alpha??.8),((l.angleBySide?.[shot.who==='B'?1:0]??(shot.who==='B'&&l.angleB!==undefined?l.angleB:l.angle||0))+(l.spin||0)*u)*(l.directional?d:1),l.mode||'screen');painted=true;
 }
 ctx.restore();return painted;
}
export function reviewedNineHullPose(profile,shot,ms,{reduced=false,grounded=false,previous=null}={}){
 const row=reviewedNine(shot),zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};if(!row||!(shot.actualDamage>0)||shot.defenseBlocked||shot.counterPrevented||ms<0||ms>=profile.impactMs)return previous||zero;
 const k=(1-Math.exp(-ms/18))*Math.exp(-ms/150),d=shot.who==='A'?-1:1,force=row.recoil||8;
 if(reduced)return {...zero,light:.22*Math.exp(-ms/100)};
 const p={...zero,...previous};p.x=Math.max(-14,Math.min(14,(p.x||0)+Math.sin(ms*.03)*force*k*.5));p.y=grounded?0:Math.max(-14,Math.min(14,(p.y||0)+d*force*k));p.roll=Math.max(-5,Math.min(5,(p.roll||0)+d*k*3));p.light=Math.max(p.light||0,.59*Math.exp(-ms/140));p.thrust=Math.max(p.thrust||0,k*.3);if(grounded){p.lift=0;p.pitch=0;}return p;
}
// Keep the established native projectile and special choreographies where
// motion is not a simple direct approved raster.  False means exactly the
// existing renderer is used, not a missing or invisible projectile.
export function drawReviewedNineShot(ctx,path,age,{reduced=false,contactPose=null,groupTargets=null,primary=true}={}){
 const {shot,profile,from,to,start=0}=path,row=reviewedNine(shot);if(!row||!row.flight||!from||!to||!primary||shot.sharedSweep||shot.cascadeTransfer||shot.jawPhase||shot.jawCombo||shot.allyShipId||shot.burnTick||shot.counterPrevented)return false;
 // Explicitly preserve all native physics, shared swept trajectories, and
 // protected/reaction-dependent combinations. These still get approved
 // audio/field treatment on real events via the native renderer.
 if(row.element!=='vento'||reviewedNineIsNative(shot)||!['pressure-blade','bora-spike','crosswind-thrust','venturi-collapse','harmonic-wave','twin-vortex'].includes(row.flight.mode))return false;
 const im=robotNineRaster(row.flight.file);if(!im)return false;
 const elapsed=age-start,ms=elapsed-profile.flightMs;if(elapsed<0)return false;
 if(ms>=0)return false; // actual native contact remains, field is separately synchronized
 if(reduced)return true;
 const u=ease(elapsed/Math.max(1,profile.flightMs)),x=from.x+(to.x-from.x)*u,y=from.y+(to.y-from.y)*u,w=mix(row.flight.width,u),h=row.flight.height==='native aspect'?w*im.naturalHeight/im.naturalWidth:mix(row.flight.height,u),angle=Math.atan2(to.y-from.y,to.x-from.x)+(row.flight.angle||0);
 stamp(ctx,row.flight.file,x,y,w,h,Math.min(1,u/.08),angle,'source-over');return true;
}
