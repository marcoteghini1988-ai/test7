import {reviewedNine,robotNineOrigin,drawRobotNineFigure} from './robotNineMedia.js';
import {reviewedShadowCues} from './reviewed-light-shadow-media.js';
import {requestRobotFieldImpact,clearRobotFieldImpact} from './robotFieldImpact.js';
import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental,preloadElement,drawNamedElementalShot,drawNamedActivation,createNamedHullReactions} from './namedElementalVfx.js';
import React,{useEffect,useRef} from 'react';
import {combatTargetElement,boardHullPoint} from './chainWeaponCanvas.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {resolvedShadowTiming as timing,shadowVariant} from './shadowBatchSpec.js';
import {paintShadowAction,drawAttachedShadowDrone} from './shadowBatchCanvas.js';
import {playSound,preloadElementalAudio,playElementalCue,cancelElementalAudio} from './audio.js';
import {requestWeaponHaptic} from './weaponHaptics.js';
import {cardPreviewFacePath} from './fleetNext/rules.js';
import CardTextLayer from './CardTextLayer.jsx';
import './ShadowBatchBattleEffects.css';
const opposite=who=>who==='A'?'B':'A';
function locate(root,who,id,kind){
 const fleet=root.querySelector('[data-fleet-side="'+who+'"]');if(!fleet)return null;
 const unit=kind==='part'||id==='mother'?fleet.querySelector('.official-mother'):
  [...fleet.querySelectorAll('[data-combat-id]')].find(el=>el.dataset.combatId===id);
 return unit?boardHullPoint(unit,root.getBoundingClientRect()):null;
}
function geometry(root,a,original,ply){
 const figureOrigin=a.action==='hit'&&!a.returnInfo&&!(a.variant?.key==='drone'&&a.stage>1)?robotNineOrigin(a):null;
 const start=figureOrigin||weaponLaunchOrigin({...a,launchPly:ply});
 const gate={x:a.who==='A'?153:297,y:a.who==='A'?457:301};
 if(a.action==='hide')return [start,gate];
 if(a.action==='heal'){
  const target=locate(root,a.who,a.targetId,a.targetId===original[a.who].ships[0].id?'part':null);
  const source=locate(root,opposite(a.who),a.sourceTarget,a.sourceKind);
  return [source||start,target];
 }
 const element=combatTargetElement(root,a),target=element?boardHullPoint(element,root.getBoundingClientRect()):null;
 return [a.returnInfo?gate:start,target];
}
export default function ShadowBatchBattleEffects({actions,fx,original,ply}){
 const ref=useRef(null),negative=useRef(null),spot=useRef(null);
 useEffect(()=>{
  if(!actions?.length)return;
  const canvas=ref.current,lens=negative.current,card=spot.current,el=canvas.parentElement,root=el.closest('.f3d-approved-layout'),ctx=canvas.getContext('2d');
  ctx.setTransform(2,0,0,2,0,0);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bounds=actions.map(a=>geometry(root,a,original,ply)),sounds=new Set(),reactions=createNamedHullReactions();for(const a of actions){preloadElement(a.cardId);preloadElementalAudio(a.cardId);}
  let handle=0,previous=-1;
  const pacedCue=(id,phase,pan)=>playElementalCue(id,phase,pan,fx.pace>1?.30:undefined);
  function paint(now){
   if(!canvas.isConnected)return;reactions.begin();
   const elapsed=presentationAge(fx.clock,now,fx.startedAt,fx.pace||1)-fx.shadowOffsetMs;
   if(elapsed<0){handle=requestAnimationFrame(paint);return;}
   const i=Math.floor(elapsed/timing.end);
   if(i>=actions.length){ctx.clearRect(0,0,450,800);lens.style.opacity=0;el.dataset.phase='done';reactions.clear();return;}
   const a=actions[i],t=elapsed-i*timing.end,[from,to]=bounds[i],v=a.variant,nine=reviewedNine(a.cardId)?.element==='ombra',figureReady=nine&&from?.edge?.startsWith('robot-figure-');
   if(i!==previous){
    if(previous>=0)card.children[previous].hidden=true;
    card.children[i].hidden=false;previous=i;
    el.dataset.card=v.file;el.dataset.effect=v.key;el.dataset.actor=a.who;el.dataset.action=a.action;
    el.dataset.actual=String(a.actualHealing??a.actualDamage??0);el.dataset.stage=String(a.stage||1);
    el.dataset.target=String(a.targetId||'');el.dataset.located=String(Boolean(from&&to));
   }
   const phase=t<timing.face?'card':t<timing.contact?'flight':'contact';el.dataset.phase=phase;
   card.style.opacity=String(figureReady?0:Math.max(0,Math.min(1,t/125,(timing.face-t)/150)));
   card.style.transform='scale('+(reduced?1:.94+.06*Math.min(1,t/250))+')';
   if(from&&to){
    const authored=namedElemental(a),validHit=a.action==='hit'&&(a.projectileEmitted!==false||a.defenseBlocked||a.actualDamage>0);
    if(authored&&validHit&&!a.returnInfo&&v.key!=='drone'&&v.key!=='rifle'){
      const shot={...a,fires:true};ctx.clearRect(0,0,450,800);lens.style.opacity='0';
      if(t>=timing.launch&&!drawNamedElementalShot(ctx,{shot,profile:{tier:v.tier,flightMs:timing.contact-timing.launch,impactMs:timing.end-timing.contact},from,to,start:0},t-timing.launch,{reduced}))paintShadowAction(ctx,from,to,a,t,lens,reduced);
    }else{
      // Retain hidden portal, optical negative lens, docked drone and heal transfer.
      paintShadowAction(ctx,from,to,a,t,lens,reduced);
      if(authored&&t>=timing.contact)drawNamedActivation(ctx,a.cardId,to,t-timing.contact,timing.end-timing.contact,{reduced,strong:validHit&&a.actualDamage>0});
    }
    if((authored||nine)&&validHit&&t>=timing.contact)reactions.hit(combatTargetElement(root,a),a,t-timing.contact,timing.end-timing.contact,reduced);
    if(figureReady)drawRobotNineFigure(ctx,a,t,timing.launch,fx.pace||1,reduced);
   }
   if(nine){for(const cue of reviewedShadowCues(a,timing)){const key=['nine-shadow',i,cue.phase,cue.at].join('|');if(t<cue.at||sounds.has(key))continue;sounds.add(key);const p=cue.placement==='target'||cue.placement==='gate'?to:from;if(!p)continue;const shot={...a,fires:true};if(cue.phase==='nativeHeal'){playSound('ombre_'+v.key+'_heal_'+v.tier,0,Math.max(-.65,Math.min(.65,(p.x-225)/380)),cue.gain);continue;}playElementalCue(a.cardId,cue.phase,(p.x-225)/225,undefined,shot,cue.gain);if(!reduced&&['fire','impact','block'].includes(cue.phase))requestWeaponHaptic('shadow-'+v.key,cue.phase,v.tier);if(cue.phase==='impact'&&shot.actualDamage>0&&!shot.defenseBlocked&&reviewedNine(a.cardId)?.field?.length){const target=combatTargetElement(root,a);if(target)requestRobotFieldImpact(root,shot,'ombra',p,{phase:fx.startedAt,group:key,target,reduced,age:Math.max(0,t-cue.at),pace:fx.pace||1});}}}
   else for(const [name,when] of [['charge',130],['fire',timing.launch],['impact',timing.contact]]){
    const tag=i+'-'+name;
    if(t>=when&&!sounds.has(tag)){
     sounds.add(tag);const sample=name==='impact'&&a.action==='heal'?'heal':name==='impact'&&a.action==='hide'?'hide':name;
     const x=name==='impact'?to?.x:from?.x;
     if(namedElemental(a)){const phase=a.action==='heal'?'heal':a.action==='hide'?'activation':name==='impact'?a.defenseBlocked?'block':a.actualDamage>0?'impact':'contact':name;if(a.action==='hit'||name==='fire')pacedCue(a.cardId,phase,((x??225)-225)/225);}else playSound('ombre_'+v.key+'_'+sample+'_'+v.tier,0,Math.max(-.65,Math.min(.65,((x??225)-225)/380)),name==='charge'?.67:.93);
     if(!namedElemental(a)||a.action==='hit')requestWeaponHaptic('shadow-'+v.key,name,v.tier);el.dataset.cue=name;
    }
   }
   reactions.end();handle=requestAnimationFrame(paint);
  }
  handle=requestAnimationFrame(paint);
  return ()=>{cancelAnimationFrame(handle);reactions.clear();clearRobotFieldImpact(root,fx.startedAt);cancelElementalAudio();};
 },[fx,actions,original,ply]);
 return <div className="shadow-battle-layer" aria-hidden="true"><div className="shadow-negative-lens" ref={negative}/><canvas ref={ref} width="900" height="1600"/><div ref={spot} className="shadow-card-spot">
  {actions.map((a,i)=><div className="shadow-card-front" key={i} hidden>
   <img src={cardPreviewFacePath(a.cardId)} alt={a.variant.en.join(' ')} draggable="false"/>
   <CardTextLayer cardId={a.cardId}/>
  </div>)}
 </div></div>;
}
export function AttachedShadowDrones({battle,fx,resolving}){
 const ref=useRef(null);
 const present=Object.entries(battle.sides).flatMap(([who,s])=>s.machines.filter(m=>
  shadowVariant(m.sourceCardId)?.key==='drone'&&m.nextDroneTarget&&m.hp>0&&!m.destroyed&&m.untilPly>battle.ply).map(m=>({who,m})));
 const signature=present.map(p=>p.who+p.m.id+p.m.nextDroneStored).join('/');
 useEffect(()=>{
  const canvas=ref.current;if(!canvas||!present.length)return;
  const ctx=canvas.getContext('2d');ctx.setTransform(2,0,0,2,0,0);
  const root=canvas.closest('.f3d-approved-layout');
  for(const {who,m} of present){
   if(resolving&&fx?.shadowActions?.some(a=>a.cardId===m.sourceCardId&&a.who===who))continue;
   const dest=locate(root,opposite(who),m.nextDroneTarget,m.nextDroneTarget==='mother'?'part':'escort');
   if(dest)drawAttachedShadowDrone(ctx,dest.x+9,dest.y-9,15,shadowVariant(m.sourceCardId).tier,.1,Math.min(1,m.nextDroneStored/100));
  }
  return ()=>ctx.clearRect(0,0,450,800);
 },[signature,battle.ply,resolving,fx]);
 return present.length?<canvas className="shadow-docked-drone" ref={ref} width="900" height="1600" aria-hidden="true"/>:null;
}
