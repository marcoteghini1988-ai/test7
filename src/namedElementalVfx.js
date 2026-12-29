import {expansionSound,expansionCard} from './robotExpansionVfx.js';
import {reviewedNineAudio,preloadReviewedNine} from './robotNineMedia.js';
import {preloadRobotFieldMaterial} from './robotFieldImpact.js';
import {preloadRobotFigure} from './robotAttackFigure.js';
// Presentation-only authored texture compositor. It accepts actual resolution paths,
// never creates damage, targets, extra rounds or duration. No generated geometry.
import {weaponFlightFrame,metalRobotPosition} from './weaponKinematics.js';
import {createProjectileCamera,worldPointToBoard} from './maglioProjectile3D.js';
import {SHELL,SHELL_SPLIT} from './metalRobotSpec.js';
import {preservesOriginalRobotShot} from './robotAttackComboVisualPolicy.js';
import catalog from './elementalAttackDraft.json' with {type:'json'};
const clamp=x=>Math.max(0,Math.min(1,x));const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
export const namedElemental=id=>catalog[id]||null;
export const namedElementalEffect=subject=>preservesOriginalRobotShot(subject)?null:namedElemental(typeof subject==='string'?subject:subject?.cardId);
let urls={};try{urls=import.meta.glob('./assets/robot-attack-vfx/*/*',{eager:true,query:'?url',import:'default'});}catch{/* pure Node tests */}
const dirs=id=>{const d=namedElementalEffect(id);if(!d)return null;const [element,n]=d.asset.split('-');return {...d,element,n};};
// A corrected, single-piece crop from the same authorized source raster.
// Separate file: the restore step keeps its approved, checksummed archive untouched.
const metallicRivetCrop=new URL('./assets/robot-attack-vfx-fixes/metallo-05-singolo.webp',import.meta.url).href;
const url=(el,filename)=>el==='metallo'&&filename==='05-singolo.webp'?metallicRivetCrop:urls['./assets/robot-attack-vfx/'+el+'/'+filename];
const images=new Map();
function sprite(el,name){if(typeof Image==='undefined')return null;const src=url(el,name+'.webp');if(!src)return null;if(!images.has(src)){const im=new Image();im.src=src;images.set(src,im);}const im=images.get(src);return im.complete&&im.naturalWidth?im:null;}
export function elementSound(id,phase=null,shot=null){if(expansionCard(id))return expansionSound(id,phase,shot);const reviewed=reviewedNineAudio(id,phase,shot);if(reviewed)return {url:reviewed,phaseFile:true,reviewed:true};const d=dirs(id);if(!d)return null;const phaseKey=phase==='transfer'?'fire':phase==='activation'?'fire':phase==='heal'?'impact':phase;const file=d.phases?.[phaseKey];if(file)return {url:url(d.element,file),phaseFile:true};if(d.phases){if(phase==='block'||phase==='contact'){const fallback=d.phases.impact;return fallback?{url:url(d.element,fallback),phaseFile:true,short:true}:null;}return null;}return {url:url(d.element,d.n+'.mp3'),firstContact:d.hits?.[0]?.[0]??1.15,nextContact:d.hits?.[1]?.[0]??null};}
export function elementArtUrl(id){const d=dirs(id);return d&&url(d.element,(d.packet?.[0]||d.n)+'.webp');}
export function preloadElement(id){preloadReviewedNine(id);preloadRobotFigure(id);const d=dirs(id);if(!d)return;preloadRobotFieldMaterial(d.element);for(const name of [...(d.packet||[d.n]),d.contactSprite,...(d.supplementary||[])])if(name)sprite(d.element,name);}
export function namedElementalFields(id,f){const d=namedElemental(id);if(!d||!f)return f;const english=f.locale==='en',name=english?d.nameEn:d.name,copy=english?d.textEn:d.textIt;if(!copy)return f;return {...f,...copy,attackName:name,fixed:true};}
function stamp(ctx,im,p,w,h,a=1,angle=0,anchorX=.5,anchorY=.5){if(!im||!p||a<=0||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;ctx.save();ctx.globalAlpha*=clamp(a);ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.drawImage(im,-w*anchorX,-h*anchorY,w,h);ctx.restore();}
const lerp=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const area=new Set(['wave','ring','storm','rain','burst','ground','fan','vortex','pillar']);
const native={terra:[-.55,.18,-.78,-.60,-.6,0,-.55,0,0,-.6,-.6,0,-Math.PI/2,-Math.PI/2,0],vento:[0,-Math.PI/2,-.75,Math.PI,0,Math.PI,0,.48,0,0,-.54,-Math.PI/2,0,-Math.PI/2,0],metallo:[-.3,0,-.12,-.1,-.4,0,0,Math.PI,0,-.15,0,-.6,.1,.25,0]};
// Metallic authored sprites use the native 3D flight path projected on the board.
// Local calibrated axes are measured in the approved raster (not its rectangular crop).
export function metallicRasterPose(path,u){
 const {from,to,shot,profile}=path,camera=path.camera||createProjectileCamera();
 const frame=weaponFlightFrame(from,to,u,camera,0,{shot,kind:profile.kind});
 const nose=worldPointToBoard(frame.nose,camera),ahead=worldPointToBoard(frame.nose.clone().addScaledVector(frame.direction,.01),camera);
 return {point:nose,angle:Math.atan2(ahead.y-nose.y,ahead.x-nose.x)};
}
function metallicImpactHeading(path){
 // The shell opens into fragments, so the incoming cone is from the actual split.
 if(path.profile.kind===SHELL){const camera=path.camera||createProjectileCamera(),open=worldPointToBoard(metalRobotPosition(path.from,path.to,SHELL,SHELL_SPLIT,camera),camera);return Math.atan2(path.to.y-open.y,path.to.x-open.x);}
 return metallicRasterPose(path,1).angle;
}
function chosenSprite(d,shot){const list=d.packet?.length?d.packet:[d.n];const name=list[(shot.impactIndex??shot.salvoIndex??0)%list.length];return sprite(d.element,name);}
function motionMode(d){if(d.element==='acqua'&&d.n==='05')return 'low-tide';if(d.element==='acqua'&&d.n==='06')return 'high-tide';return d.mode;}
export function elementImpactPose(shot,ms,duration,{grounded=false,reduced=false,previous=null}={}){
 const zero={x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};if(!shot||shot.defenseBlocked||shot.counterPrevented||!shot.fires||!(shot.actualDamage>0)||ms<0||ms>=duration)return zero;
 const k=Math.min(ms/35,1)*Math.exp(-ms/240),s=Math.exp(-ms/180)*Math.sin(ms*.036),dir=shot.who==='A'?-1:1;
 const fallback={...zero,x:3*k+s*1.6,y:dir*6*k,roll:dir*(k+s*.5)*3,light:.26*Math.exp(-ms/160),thrust:.22*k};
 const p=previous&&(previous.light||previous.x||previous.y||previous.roll)?{...zero,...previous}:fallback;
 if(grounded){p.y=0;p.lift=0;p.pitch=0;}
 if(reduced){p.x=0;p.y=0;p.roll=0;p.pitch=0;p.lift=0;p.thrust=0;p.light*=.3;}
 return p;
}
// Returns true only for a ready authored texture. Existing/native renderer provides safe fallback.
export function drawNamedElementalShot(ctx,path,age,{reduced=false,contactPose=null,groupTargets=null,primary=true}={}){
 const {shot,profile:p,from,to,start=0}=path,d=dirs(shot);if(!d||!from||!to)return false;
 if(shot.counterPrevented&&!shot.defenseBlocked)return true;
 const im=chosenSprite(d,shot),impact=sprite(d.element,d.contactSprite||d.n);if(!im||!impact)return false;
 const t=age-start,ms=t-p.flightMs,mode=motionMode(d),u=clamp(t/Math.max(1,p.flightMs)),tier=p.tier??d.tier??0,scale=1+tier*.10;
 if(t<0){if(!reduced&&p.chargeMs>0&&primary)stamp(ctx,im,from,28*scale,28*scale,.18*ease(1+t/p.chargeMs));return true;}
 // Only real outgoing events. Burn ticks, latched jaws, holds and transfer sources do not fabricate another launch.
 const travels=(shot.fires||shot.defenseBlocked)&&!shot.burnTick&&!shot.jawWasLatched&&!shot.counterPrevented&&primary;
 if(travels&&!reduced&&ms<0){
  const targets=groupTargets?.filter(Boolean)||[],dest=targets.length>1?{x:targets.reduce((s,v)=>s+v.x,0)/targets.length,y:targets.reduce((s,v)=>s+v.y,0)/targets.length}:to;
  const origin=mode==='collision'&&path.ally?.point?path.ally.point:from;
  const q=lerp(origin,dest,ease(u)),fade=clamp(t/45),dx=dest.x-origin.x,dy=dest.y-origin.y;
  const rotation=d.element in native?Math.atan2(dy,dx)-native[d.element][Number(d.n)-1]:Math.atan2(dy,dx);
  let w=(47+32*u)*scale,h=w*im.naturalHeight/im.naturalWidth,angle=rotation;
  if(mode==='low-tide'){w=(68+45*u)*scale;h=(25+14*u)*scale;angle=0;}
  else if(mode==='high-tide'){w=(60+110*u)*scale;h=(68+108*u)*scale;angle=0;}
  else if(area.has(mode)){const span=targets.length>1?Math.max(...targets.map(v=>v.x))-Math.min(...targets.map(v=>v.x)):0;w=(52+Math.max(65,span)*u)*scale;h=(45+65*u)*scale;angle=0;}
  else if(['beam','ray','reflect','redirect'].includes(mode)){w=(90+15*u)*scale;h=w*im.naturalHeight/im.naturalWidth;angle=rotation;}
  else if(mode==='collision'||mode==='clamp'||mode==='gather'){w=(50+65*u)*scale;h=w*.92;angle=0;}
  // Use one image for one real path; contact drawn independently for each actual target.
  if(d.element==='metallo'&&d.n==='05'){
   const pose=metallicRasterPose(path,u);
   stamp(ctx,im,pose.point,w,h,fade,pose.angle+.12,.985,.42);
  }else stamp(ctx,im,q,w,h,fade,angle);
 }
 if(ms>=0&&ms<Math.min(p.impactMs||950,reduced?240:950)&&(shot.fires||shot.defenseBlocked)){
  const blocked=shot.defenseBlocked||shot.counterPrevented||!shot.fires||!(shot.actualDamage>0),k=clamp(ms/Math.min(p.impactMs||950,950));
  const hit=contactPose?{x:to.x+(contactPose.x||0),y:to.y+(contactPose.y||0)+(contactPose.lift||0)}:to;
  const size=(45+62*ease(k))*scale*(blocked?.45:1)*(mode==='high-tide'?1.12:1);const opacity=(1-k)**1.5*(blocked?.5:1);
  // The directional impact-3 fan has its bright contact at (0.30,0.70),
  // not in its centre. Rotate the fan around that contact along the incoming path.
  if(d.element==='metallo'&&d.contactSprite==='impact-3')stamp(ctx,impact,hit,size,size*impact.naturalHeight/impact.naturalWidth,opacity,metallicImpactHeading(path)+.5,.30,.70);
  else stamp(ctx,impact,hit,size,size*impact.naturalHeight/impact.naturalWidth,opacity);
  // Polar opposite damage is folded into the engine's single flight.
  // A second local crystal burst is shown only when the extra damage exists.
  if(!blocked&&shot.comboActualDamage>0&&ms>150&&ms<690){const t=clamp((ms-150)/540);stamp(ctx,im,hit,size*.72,size*.72*im.naturalHeight/im.naturalWidth,(1-t)**1.7,.12);}
 }
 return true;
}
// Local special-event overlay (not a projectile). Actual phase decides where, not a fictional attack.
export function drawNamedActivation(ctx,id,point,elapsed,duration,{reduced=false,strong=false}={}){
 const d=dirs(id);if(!d||!point||elapsed<0||elapsed>=duration)return false;const im=sprite(d.element,d.packet?.[0]||d.n);if(!im)return false;const u=clamp(elapsed/duration),size=(42+ease(u)*(strong?101:55))*(1+(d.tier||0)*.05);stamp(ctx,im,point,size,size*im.naturalHeight/im.naturalWidth,Math.sin(Math.PI*u)*(reduced?.5:.8),0);return true;
}
// Recoil controller for dedicated renderers (Earth, Light, Shadow). Touch only the
// actual measured hull; restore every property once its contact is over.
export function createNamedHullReactions(){
 const active=new Map(),seen=new Set();
 const restore=(node,state)=>{for(const key of ['translate','rotate','filter','transform-origin']){const v=state[key];if(v)node.style.setProperty(key,v);else node.style.removeProperty(key);}if(state.attr===null)node.removeAttribute('data-named-impact');else node.setAttribute('data-named-impact',state.attr);};
 return {begin(){seen.clear();},hit(target,shot,ms,duration,reduced=false){
  if(!target||!shot||preservesOriginalRobotShot(shot)||!(shot.actualDamage>0)||shot.defenseBlocked||shot.counterPrevented||ms<0||ms>=duration)return;
  const node=target.querySelector('.f3d-escort-visual,.f3d-craft-hover')||target;const grounded=target.dataset.machineMobility==='grounded';
  const pose=elementImpactPose({...shot,fires:true},ms,duration,{grounded,reduced});if(!active.has(node))active.set(node,{translate:node.style.getPropertyValue('translate'),rotate:node.style.getPropertyValue('rotate'),filter:node.style.getPropertyValue('filter'),'transform-origin':node.style.getPropertyValue('transform-origin'),attr:node.getAttribute('data-named-impact')});seen.add(node);
  const old=active.get(node);node.setAttribute('data-named-impact',shot.cardId||'true');if(!reduced){node.style.setProperty('translate',`${pose.x.toFixed(2)}px ${pose.y.toFixed(2)}px`);node.style.setProperty('rotate',pose.roll.toFixed(2)+'deg');if(grounded)node.style.setProperty('transform-origin','50% 90%');}node.style.setProperty('filter',`${old.filter||''} brightness(${(1+pose.light).toFixed(3)})`.trim());
 },end(){for(const [node,state]of active)if(!seen.has(node)){restore(node,state);active.delete(node);}},clear(){for(const [node,state]of active)restore(node,state);active.clear();seen.clear();}};
}
