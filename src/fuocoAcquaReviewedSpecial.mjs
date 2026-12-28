// Reviewed Fuoco/Acqua overlay: original native combat and transfer presentation stays in place.
// Only authored raster transforms; no synthetic drawing, targeting logic or new event.
export const FUOCO_ACQUA_SPECIAL_FAMILIES=Object.freeze({
 'weapon-designed-plasma-sistema-binario':'binary',
 'weapon-designed-plasma-accoppiatore-termofagico':'coupler',
 'weapon-designed-refrigerant-bassa-marea':'low',
 'weapon-designed-refrigerant-alta-marea':'high',
});
const family=id=>String(id||'').replace(/-rarity-[rel]$/,'');
export const reviewedFuocoAcquaKind=shot=>FUOCO_ACQUA_SPECIAL_FAMILIES[family(shot?.cardId??shot)];
export function reviewedFuocoAcquaPositive(shot){return !!(reviewedFuocoAcquaKind(shot)&&shot?.fires&&Number(shot.actualDamage)>0&&!shot.defenseBlocked&&!shot.counterPrevented&&!shot.burnTick);}
export const FUOCO_ACQUA_SPECIAL_ART=Object.freeze({
 binary:'rasters/sovraccarico-binario.webp',coupler:'rasters/impulso-termofagico.webp',low:'rasters/bassa-marea.webp',high:'rasters/alta-marea.webp',
 fireImpact:'native:fuoco/impact.webp',fireOrb:'native:fuoco/01.webp',fireJet:'native:fuoco/getto-singolo.webp',fireFragments:'native:fuoco/11.webp',
 waterImpact:'native:acqua/impact.webp',waterFoam:'native:acqua/03.webp',waterSpray:'native:acqua/07.webp',
});
const clamp=x=>Math.max(0,Math.min(1,x)); const ease=x=>{x=clamp(x);return x*x*(3-2*x);};const lerp=(a,b,u)=>a+(b-a)*u;
function stamp(ctx,im,x,y,w,h,alpha=1,angle=0,mode='screen'){
 if(!im||alpha<=.008||w<2||h<2)return false;ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,alpha));ctx.globalCompositeOperation=mode;ctx.translate(x,y);if(angle)ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();return true;
}
const img=(load,name)=>load(FUOCO_ACQUA_SPECIAL_ART[name]);
// Input age: same age as drawCinematicWeapon(...), not wall-clock. path.start is subtracted here.
// Caller runs original drawCinematicWeaponLegacy first. path.to is actual target world point and
// options.contactPoint can supply weaponHullContactPoint(path.to, contactPose).
// The review has one field pulse per real contact group. Caller passes allowField:false if field
// dedup/throttle rejects that group, or if this is a secondary sharedSweep contact.
export function drawReviewedFuocoAcquaSpecial(ctx,path,age,loadRaster,{reduced=false,allowField=true,contactPoint=null}={}){
 const shot=path?.shot,p=path?.profile,kind=reviewedFuocoAcquaKind(shot);
 if(!kind||!p||!path?.from||!path?.to||typeof loadRaster!=='function')return false;
 if(!shot.fires&&!shot.defenseBlocked||shot.counterPrevented||shot.burnTick)return false;
 const t=age-(Number(path.start)||0),flight=Number(p.flightMs)||1;if(t<0)return false;
 const from=path.from,to=contactPoint||path.to,who=shot.who==='B'?'B':'A',direction=who==='A'?1:-1;
 if(reduced)return false; // original accessible native effects remain.
 ctx.save();ctx.beginPath();ctx.rect(0,42,450,576);ctx.clip();
 if(t<flight){
  const u=ease(t/flight),x=lerp(from.x,path.to.x,u),y=lerp(from.y,path.to.y,u),a=clamp(t/100);
  if(kind==='binary'){
   // The archived approved fork converges toward ONE advancing head, no second impact.
   const dx=x-from.x,dy=y-from.y,L=Math.hypot(dx,dy),angle=Math.atan2(dx,-dy);if(L>5){
    const cX=(from.x+x)/2,cY=(from.y+y)/2,fade=a*(1-.35*u);
    stamp(ctx,img(loadRaster,'binary'),cX,cY,75+50*u,L+26,fade,angle);
    stamp(ctx,img(loadRaster,'binary'),cX,cY,103+71*u,L+34,fade*.65,angle);
    stamp(ctx,img(loadRaster,'fireOrb'),x,y,45+34*u,45+34*u,fade*.88);
   }
  }else if(kind==='coupler'){
   const w=72+80*u,h=42+40*u;stamp(ctx,img(loadRaster,'coupler'),x,y,w*1.55,h*1.5,a*.75);
   stamp(ctx,img(loadRaster,'coupler'),x,y,w,h,a*.99);stamp(ctx,img(loadRaster,'fireOrb'),x,y,w*.55,w*.55,a*.60);
  }else if(kind==='low'){
   stamp(ctx,img(loadRaster,'low'),x,y,100+122*u,28+24*u,a*.93);
   stamp(ctx,img(loadRaster,'low'),x,y,160+130*u,33+30*u,a*.58);
  }else{
   stamp(ctx,img(loadRaster,'high'),x,y,140+220*u,65+116*u,a*.97);
   stamp(ctx,img(loadRaster,'high'),x,y,200+230*u,90+120*u,a*.52);
  }
  ctx.restore();return true;
 }
 const ms=t-flight;
 if(ms<0||ms>580||!reviewedFuocoAcquaPositive(shot)){ctx.restore();return true;}
 const u=ease(ms/520),f=1-u,x=to.x,y=to.y;
 if(kind==='binary'){
  stamp(ctx,img(loadRaster,'fireImpact'),x,y,105+210*u,102+240*u,.90*f);
  if(allowField){stamp(ctx,img(loadRaster,'fireImpact'),x,y,185+440*u,150+440*u,.96*f);
   for(const side of [-1,1]){
    stamp(ctx,img(loadRaster,'fireFragments'),x+side*(42+160*u),y+direction*70*u,170+110*u,92+80*u,.68*f,side*(15+35*u)*Math.PI/180);
    stamp(ctx,img(loadRaster,'fireJet'),x+side*(80+70*u),y+direction*(55+90*u),92+45*u,260+90*u,.70*f,side*33*Math.PI/180+(who==='B'?Math.PI:0));
   }
   stamp(ctx,img(loadRaster,'fireOrb'),x,y+direction*150*u,450+180*u,320+190*u,.29*f);
  }
 }else if(kind==='coupler'){
  const q=ease(ms/340),fade=1-q;if(ms<340){stamp(ctx,img(loadRaster,'fireImpact'),x,y,290-150*q,235-105*q,.90*fade);
   if(allowField){for(const scale of [1,.76])stamp(ctx,img(loadRaster,'coupler'),x,y,(430-290*q)*scale,(245-170*q)*scale,.98*(1-q*.44));
    stamp(ctx,img(loadRaster,'coupler'),x,y+direction*70*(1-q),480-240*q,250-100*q,.58*fade);}
   stamp(ctx,img(loadRaster,'fireOrb'),x,y,175-82*q,175-82*q,.55*fade);
  }
  // Resource return is driven ONLY by real FireOverloadTransfers, not by damage here.
 }else if(kind==='low'){
  stamp(ctx,img(loadRaster,'waterImpact'),x,y,105+210*u,90+150*u,.70*f);
  if(allowField){stamp(ctx,img(loadRaster,'low'),x,y+direction*70*u,170+285*u,40+70*u,.82*f);
   for(const side of [-1,1])stamp(ctx,img(loadRaster,'low'),x+side*105*u,y+direction*35*u,100+100*u,33+32*u,.49*f,side*6*Math.PI/180);}
  // Residual water does not represent a new hit or an accumulation.
 }else{
  stamp(ctx,img(loadRaster,'waterImpact'),x,y,130+150*u,105+130*u,.90*f);
  if(allowField){stamp(ctx,img(loadRaster,'waterImpact'),x,y,220+305*u,190+330*u,.98*f);
   stamp(ctx,img(loadRaster,'high'),x,y+direction*140*u,300+385*u,170+220*u,.95*f);
   stamp(ctx,img(loadRaster,'waterFoam'),x,y+direction*90*u,255+200*u,160+150*u,.75*f);
   for(const side of [-1,1])stamp(ctx,img(loadRaster,'waterSpray'),x+side*(85+120*u),y+direction*100*u,155+120*u,160+180*u,.65*f,side*48*Math.PI/180);}
 }
 ctx.restore();return true;
}
// Optional overlay on existing FireOverloadTransfers. Caller uses actual transfer
// and actual origin/destination; no speculative transfer on a shot or fake heal.
export function drawReviewedThermophagicTransfer(ctx,transfer,from,to,age,duration,loadRaster,{reduced=false}={}){
 if(reduced||family(transfer?.cardId)!=='weapon-designed-plasma-accoppiatore-termofagico'||!from||!to||age<0||age>=duration)return false;
 const positive=transfer.phase==='charge'?Number(transfer.actualAbsorbed)>0:transfer.phase==='heal'?Number(transfer.actualHealing)>0:false;
 if(!positive)return false;const u=ease(age/duration),x=lerp(from.x,to.x,u),y=lerp(from.y,to.y,u);
 stamp(ctx,img(loadRaster,'coupler'),x,y,87-35*u,52-20*u,.80*(1-u*.5));
 stamp(ctx,img(loadRaster,'fireOrb'),x,y,75-32*u,75-32*u,.5*(1-u));
 if(u>.65)stamp(ctx,img(loadRaster,'coupler'),to.x,to.y,140*u,82*u,.69*(1-u));return true;
}
