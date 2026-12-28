import {fulmineAttack as reviewedAttack} from './fulmineAttacks.js';
import {preloadReviewedFulmine} from './fulmineReviewedEffects.js';
import {robotImpactFlash} from './robotImpactPressure.js';
import {preloadRobotFieldMaterial} from './robotFieldImpact.js';
import {preloadRobotFigure} from './robotAttackFigure.js';
import {preservesOriginalRobotShot} from './robotAttackComboVisualPolicy.js';
import {fulmineAttack} from './fulmineAttacks.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
let urls={};try{urls=import.meta.glob('./assets/fulmine-vfx/*',{eager:true,query:'?url',import:'default'});}catch{/* pure Node rule tests */}
const url=name=>urls['./assets/fulmine-vfx/'+name];
const art=new Map();
const sprite=name=>{
 if(typeof Image==='undefined'||!url(name+'.webp'))return null;
 if(!art.has(name)){const i=new Image();i.src=url(name+'.webp');art.set(name,i);}
 const im=art.get(name);return im.complete&&im.naturalWidth?im:null;
};
export const fulmineVfx=subject=>preservesOriginalRobotShot(subject)?null:fulmineAttack(typeof subject==='string'?subject:subject?.cardId)?.vfx||null;
export const fulmineAudioUrl=(id,phase)=>{
 const key=fulmineVfx(id),sound=key==='dart'?'darts':key;
 return sound&&url(sound+'-'+phase+'.mp3');
};
export function preloadFulmine(id){const k=fulmineVfx(id);if(reviewedAttack(id)){preloadRobotFieldMaterial('fulmine');preloadRobotFigure(id);preloadReviewedFulmine();}if(k)for(const n of [k,'orb','arc','chain','impact1','impact2','impact3'])sprite(n);}
function stamp(ctx,key,x,y,w,h,alpha,angle=0){const im=sprite(key);if(!im||alpha<=0||w<=0||h<=0)return;ctx.save();ctx.globalAlpha=clamp(alpha);ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();}
function extend(ctx,key,a,b,u,width,alpha,horizontal=false){
 const im=sprite(key);if(!im||alpha<=0)return;const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(len<1)return;
 ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx)+(horizontal?0:Math.PI/2));ctx.globalAlpha=clamp(alpha);
 ctx.beginPath();if(horizontal){ctx.rect(-8,-width/2-3,(len+16)*clamp(u),width+6);ctx.clip();ctx.drawImage(im,-8,-width/2,len+16,width);}else{ctx.rect(-width/2-3,-(len+8)*clamp(u)-8,width+6,(len+8)*clamp(u)+16);ctx.clip();ctx.drawImage(im,-width/2,-len-8,width,len+16);}ctx.restore();
}
export function drawAuthoredFulmine(ctx,path,age,{reduced=false,contactPose=null}={}){
 const key=fulmineVfx(path.shot);if(!key)return false;
 const {profile:p,shot,from,to}=path,t=age-path.start,ms=t-p.flightMs,scale=1+(p.tier||0)*.10;
 if(!sprite(key))return false;
 if(t<0){if(!reduced&&p.chargeMs>0)stamp(ctx,'orb',from.x,from.y,42*scale,42*scale,.45*ease(1+t/p.chargeMs),-.2);return true;}
 const u=clamp(t/Math.max(1,p.flightMs)),q={x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u};
 if(!reduced&&ms<0){const alpha=clamp(t/40);const angle=Math.atan2(to.y-from.y,to.x-from.x)+Math.PI/2;
  if(key==='dart')stamp(ctx,'dart',q.x,q.y,29*scale,95*scale,alpha,angle);
  else if(key==='orb'||key==='vortex')stamp(ctx,key,q.x,q.y,66*scale,75*scale,alpha,t*.0009);
  else if(key==='ring')stamp(ctx,key,q.x,q.y,(45+116*u)*scale,(25+60*u)*scale,alpha);
  else if(key==='storm'){stamp(ctx,'storm',q.x,q.y,124*scale,79*scale,alpha);}
  else if(key==='ground')extend(ctx,'chain',from,to,ease(u),48*scale,alpha,true);
  else extend(ctx,key,from,to,ease(u),({branch:158,whip:159,bolt:116,beam:89,arc:150}[key]||85)*scale,alpha);
 }
 if(ms>=0&&ms<Math.min(p.impactMs,reduced?240:950)){
  const blocked=shot.defenseBlocked||shot.counterPrevented||!shot.fires||!(shot.actualDamage>0),k=clamp(ms/Math.min(p.impactMs,950)),fade=(1-k)**1.5;
  const x=to.x+(contactPose?.x||0),y=to.y+(contactPose?.y||0)+(contactPose?.lift||0);
  const size=(48+65*ease(k))*scale*(blocked?.57:1);
  if(!blocked&&key==='ground')stamp(ctx,'ground',x,y-18,94*scale,105*scale,fade*.75);
  const contact=blocked?'impact2':key==='orb'||key==='ground'||key==='vortex'?'impact3':'impact1';
  stamp(ctx,contact,x,y,size,size,fade*(blocked?.68:1));
  const flash=robotImpactFlash(ms,{reduced,blocked,tier:p.tier||0});
  if(flash.alpha>0){
   const wide=reduced?Math.min(105,size):Math.min(285,Math.max(178,size*flash.scale*1.30)),core=reduced?Math.min(90,size):Math.min(190,Math.max(122,size*2.1));
   ctx.save();ctx.globalCompositeOperation='screen';
   stamp(ctx,contact,x,y,wide,wide,flash.outer*.82);
   ctx.filter='brightness(1.62)';stamp(ctx,contact,x,y,core,core,flash.alpha*.93);ctx.restore();
  }
  if(!blocked&&!reduced)stamp(ctx,'arc',x,y,69*scale,60*scale,fade*.50,ms*.001);
 }
 return true;
}
// Resolved contact only; the engine's exact damage and Counter outcome decide recoil.
export function fulmineHullPose(path,ms,{reduced=false,grounded=false}={}){
 const {shot,profile:p}=path,zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
 if(!shot.fires||shot.defenseBlocked||shot.counterPrevented||!(shot.actualDamage>0)||ms<0||ms>=p.impactMs)return zero;
 const k=Math.min(ms/38,1)*Math.exp(-ms/240),s=Math.exp(-ms/200)*Math.sin(ms*.039),power=1+(p.tier||0)*.12,dir=shot.who==='A'?-1:1;
 return {...zero,x:reduced?0:power*(5*k+2.6*s),y:reduced||grounded?0:dir*11*power*k,roll:reduced?0:dir*power*(grounded?2.8:6.5)*(k+s*.65),pitch:0,light:Math.max(Math.min(.65,power*.50*Math.exp(-ms/160)),robotImpactFlash(ms,{reduced}).alpha*.72),thrust:reduced||grounded?0:.3*k};
}
