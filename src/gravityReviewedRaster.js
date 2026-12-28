// Presentation-only exact approved Gravity raster recipes; the native sequence
// still owns timings, actual target, all field/residue rules and game state.
import {reviewedNine,robotNineRaster,robotNineFigurePair} from './robotNineMedia.js';
import {gravityReviewedMediaPlan} from './gravityReviewedMedia.mjs';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,u)=>a+(b-a)*u;
const stamp=(ctx,im,p,w,h,alpha=1,angle=0,mode='screen')=>{
 if(!im||!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||alpha<=.005||w<=0||h<=0)return false;
 ctx.save();ctx.globalAlpha*=clamp(alpha);ctx.globalCompositeOperation=mode;if(mode==='screen'&&'filter' in ctx)ctx.filter='brightness(1.45)';ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();return true;
};
export function gravityReviewedLaunchAt(a,contactAt){
 const p=gravityReviewedMediaPlan(a);
 return p.family<=4?Math.min(420,contactAt*.22):p.family===6&&a.type==='release'?contactAt*.46:Math.min(420,contactAt*.22);
}
export function drawGravityReviewedFigure(ctx,a,ms,contactAt,reduced=false,pace=1){
 const plan=gravityReviewedMediaPlan(a);if(!plan.figureId)return false;
 const launch=gravityReviewedLaunchAt(a,contactAt),t=(ms-launch)/Math.max(1,pace);
 const fade=clamp((t+320)/95)*(1-ease((t-110)/360));if(fade<=.005)return true;
 const scale=reduced?1:.33+.67*ease((t+310)/270),side=a.who==='A'?'rear':'front';
 const ids=[plan.figureId,plan.secondaryFigureId].filter(Boolean);let drawn=false;
 for(let i=0;i<ids.length;i++){
  const p=robotNineFigurePair(ids[i])?.[side],im=p&&robotNineRaster(p.file);if(!im)continue;
  const w=p.width*scale*(ids.length>1?.8:1),h=w*p.aspect,shift=ids.length>1?(i===0?-72:72):0;
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=fade;ctx.drawImage(im,p.cx+shift-w/2,p.cy-h/2,w,h);ctx.restore();drawn=true;
 }
 return drawn;
}
export function drawReviewedGravityShot(ctx,a,layer,elapsed,contactAt,duration,reduced=false,decision=gravityReviewedMediaPlan(a)){
 const row=reviewedNine(a.cardId),files=row?.gravityVfx;if(!decision.valid||!files||!layer?.target)return false;
 const family=decision.family,src=layer.origin,dst=layer.target,dir=a.who==='A'?1:-1,t=elapsed-contactAt,tail=Math.max(1,Math.min(680,duration-contactAt)),v=ease(t/tail),f=1-v;
 const get=k=>robotNineRaster(files[k]),mark=(k,p,w,h,alpha=1,angle=0,mode='screen')=>stamp(ctx,get(k),p,w,h,alpha,angle,mode);
 const canContact=t>=0&&t<tail&&decision.damageContact; let own=false;
 const point=(x,y)=>({x,y});
 const clip=()=>{ctx.beginPath();ctx.rect(0,42,450,576);ctx.clip();};
 ctx.save();clip();
 if(family<=4&&a.type==='shot'&&decision.canFly){
  // If either exact approved raster is pending, return false so native painter stays intact.
  if(!get('0'+family)||!get('15')){ctx.restore();return false;}
  own=true;const start=gravityReviewedLaunchAt(a,contactAt),u=ease((elapsed-start)/Math.max(1,contactAt-start));
  if(!reduced&&elapsed>=start&&t<0){
   const q=point(mix(src.x,dst.x,u),mix(src.y,dst.y,u)),face=Math.atan2(dst.y-src.y,dst.x-src.x),fade=clamp((elapsed-start)/80);
   if(family===1)mark('01',q,88+70*u,99+56*u,fade,face+Math.PI/2);
   if(family===2)mark('02',q,108+40*u,104+45*u,fade,.7*u);
   if(family===3)mark('03',q,153+85*u,123+40*u,fade,face);
   if(family===4)mark('04',q,95-32*u,162+18*u,fade,face+Math.PI/2);
  }
  if(canContact&&reduced){mark('15',dst,90,90,.45*f);}
  else if(canContact){
   if(family===1){mark('15',dst,180+300*v,170+285*v,.98*f);mark('01',dst,112+75*v,90+53*v,.65*f,dir===1?0:Math.PI);}
   if(family===2){mark('02',dst,160+320*v,155+300*v,.95*f,-2.36*v);mark('15',dst,122+100*v,128+100*v,.58*f);}
   if(family===3){mark('03',point(dst.x,dst.y+dir*102*v),205+370*v,180+105*v,.96*f,-dir*Math.PI/2);mark('15',dst,99+160*v,100+180*v,.70*f);}
   if(family===4){mark('04',dst,125+200*v,198-100*v,.94*f);mark('15',dst,143+300*v,98+100*v,.87*f);}
  }
  // Existing native shield contact is retained by caller for blocked shot; no damaging contact here.
 }else if(reduced){/* native reduced-motion feedback only */}
 else if(family===5&&a.type==='pressure'){
  if(decision.damageContact&&!reduced&&elapsed>.60*contactAt&&t<0){const u=ease((elapsed-contactAt*.60)/(contactAt*.4));mark('05',dst,288-136*u,295-140*u,.72*clamp((elapsed-contactAt*.6)/90));}
  if(canContact){mark('05',dst,265-96*v,236-88*v,.91*f);mark('15',dst,135+220*v,116+160*v,.70*f);}
 }else if(family===6&&!decision.emptyRelease){
  // Original native well stays at the true aperture, native absorbed target/body unchanged.
  if(a.type==='absorb'&&!reduced&&elapsed>.23*duration&&elapsed<.97*duration){const u=ease((elapsed-.23*duration)/(.26*duration)),p=layer.well;mark('well',p,102+36*u,58+24*u,.85,0,'source-over');mark('02',p,160+24*u,94+30*u,.20*Math.sin(Math.PI*clamp(elapsed/duration)),.001*elapsed);}
  if(a.type==='release'&&decision.canFly&&!reduced&&elapsed>.46*contactAt&&t<0){const u=ease((elapsed-.46*contactAt)/(.54*contactAt));mark('05',point(mix(layer.well.x,dst.x,u),mix(layer.well.y,dst.y,u)),170-95*u,155-74*u,.85);}
  if(a.type==='release'&&canContact){mark('05',dst,415-310*v,365-275*v,.91*f);mark('15',dst,174+260*v,166+225*v,.80*f);}
 }else if(family===7&&canContact){
  if(a.type==='amplify'){mark('02',dst,150+265*v,125+200*v,.62*f,1.05*v);mark('15',dst,120+220*v,116+220*v,.80*f);}
  else if(a.type==='field'){mark('05',dst,110+55*v,110+52*v,.60*f);mark('15',dst,118+124*v,112+115*v,.64*f);}
 }
 ctx.restore();return own;
}
