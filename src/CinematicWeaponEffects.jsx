import {expansionHullPose} from './robotExpansionVfx.js';
import {reviewedNine,reviewedNineDamage} from './robotNineMedia.js';
import {reviewedNineHullPose} from './robotNineField.js';
import {reviewedFulmineShot} from './fulmineReviewedPolicy.js';
import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental,elementImpactPose} from './namedElementalVfx.js';
import {fulmineVfx,fulmineHullPose} from './fulmineAuthoredVfx.js';
import {ANTILIGHT_KIND} from './antilightPiercerSpec.js';
import {antilightFlightPoint} from './antilightPiercerRenderer.js';
import {isCoreTargetingKind,coreTargetingVisualHit} from './coreTargetingSpec.js';
import {isWaterWeaponKind,waterWeaponVisualHit} from './waterWeaponSpec.js';
import {isIceWeaponKind} from './iceWeaponSpec.js';
import {IMPACTOR} from './metalRobotSpec.js';
import {iceFlightPoint} from './iceWeaponRenderer.js';
import {waterWeaponFlightPoint} from './waterWeaponRenderer.js';
import {isWindWeaponKind} from './windWeaponSpec.js';
import {windWeaponFlightPoint} from './windWeaponRenderer.js';
import {coreTargetingFlightPoint} from './coreTargetingRenderer.js';
import {isFanFragmentKind,fanFragmentVisualHit} from './fanFragmentSpec.js';
import {fanFragmentFlightPoint} from './fanFragmentRenderer.js';
import {isThermalFireKind,thermalFireVisualHit} from './thermalFireSpec.js';
import {thermalFireFlightPoint} from './thermalFireRenderer.js';
import React,{useEffect,useRef} from 'react';
import {kineticImpact} from './approvedProjectileEffects.js';
import {createProjectileCamera} from './maglioProjectile3D.js';
import {combatTargetElement,boardHullPoint} from './chainWeaponCanvas.js';
import {prepareCinematicEntry,drawCinematicWeapon} from './weaponCinematicRenderer.js';
import {clamp01} from './weaponCinematicStyle.js';
import {weaponImpactHullFrame,weaponHullImpactProfile} from './weaponHullImpacts.js';
import {weaponFlightFrame} from './weaponKinematics.js';
import {coreScenicPose} from './coreThunderRenderer.js';
import {isProbeHammerKind,probeHammerVisualHit} from './probeHammerSpec.js';
import {probeHammerFlightPosition} from './probeHammerRenderer.js';
import {COMMAND_LANCE_KIND,commandLanceVisualHit} from './commandLanceSpec.js';
import {commandLanceFlight} from './commandLanceRenderer.js';
import {STORM_CAPACITOR_KIND,stormVisualHit} from './stormCapacitorSpec.js';
import {stormFlight} from './stormCapacitorRenderer.js';
import {isBatchWeaponKind,batchVisualHit} from './weaponBatchSpec.js';
import {judgmentFlight} from './judgmentTemporalRenderer.js';
import {magmaFlight} from './fireWeaponRenderer.js';
import {CORE_KIND,coreFrame} from './coreThunderSpec.js';
import {isFireOverloadKind,fireOverloadVisualHit} from './fireOverloadSpec.js';
import {overloadFlightPoint} from './fireOverloadRenderer.js';
import './CinematicWeaponEffects.css';

const properties={x:'px',y:'px',roll:'deg',pitch:'deg',lift:'px',light:'',thrust:'',color:''};
// Both canvases share the model camera: floor light / wake below the meshes,
// chips / vapor above them. No replacement of the approved 3D projectiles.
export default function CinematicWeaponEffects({paths,events=[],originalSides,shotStart=0,startedAt,pace=1,clock=null}){
 const host=useRef(null),floorRef=useRef(null),airRef=useRef(null);
 useEffect(()=>{
  const element=host.current,root=element?.closest('.f3d-approved-layout');if(!root)return;
  const camera=createProjectileCamera();
  const entries=paths.filter(p=>p.profile.approved&&p.profile.kind!=='alloy-collision'&&(p.profile.elementId!=='mineral'||p.shot.expansion||p.shot.pairedCombo))
   .map(p=>prepareCinematicEntry(p,camera)).filter(Boolean);
  const recoils=events.filter(event=>event.kind==='next-weapon-recoil'&&
   event.cardId?.includes('aerial-boato-cosmico')&&event.loss?.some(item=>item.damage>0));
  if(!entries.length&&!recoils.length)return;
  const board=root.getBoundingClientRect();
  // Short effects don't need to rasterize more pixels than the actual display.
  // Leave the native protected choreography at its original density.
  const density=pace>1?Math.max(1,Math.min(2,(window.devicePixelRatio||1)*board.width/450)):2;
  for(const canvas of [floorRef.current,airRef.current]){canvas.width=Math.ceil(450*density);canvas.height=Math.ceil(800*density);}
  const floor=floorRef.current.getContext('2d'),air=airRef.current.getContext('2d');
  floor.setTransform(density,0,0,density,0,0);air.setTransform(density,0,0,density,0,0);
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const ships=[...root.querySelectorAll('.official-mother,.live-escort')].map(target=>({target,
   point:boardHullPoint(target,board),previous:Object.keys(properties).map(k=>
    [k,target.style.getPropertyValue('--weapon-'+k)]),
   motion:target.getAttribute('data-weapon-motion'),light:target.getAttribute('data-weapon-light'),
   hull:target.querySelector('.f3d-escort-visual')||target.querySelector('.f3d-craft-hover')||target,opacity:(target.querySelector('.f3d-escort-visual')||target.querySelector('.f3d-craft-hover')||target).style.opacity}));
  for(const entry of entries){entry.target=combatTargetElement(root,entry.shot);
   if(entry.shot.expansion&&entry.shot.sharedSweep)entry.expansionGroupTargets=entries.filter(e=>e.shot.visualGroupId===entry.shot.visualGroupId&&e.start===entry.start).map(e=>e.to);
   if(namedElemental(entry.shot)&&entry.shot.sharedSweep)entry.authoredTargets=entries.filter(e=>e.shot.visualGroupId===entry.shot.visualGroupId&&e.start===entry.start).map(e=>e.to);
   if(entry.profile.kind===IMPACTOR&&entry.profile.boost){
    const mother=root.querySelector('[data-fleet-side="'+entry.shot.who+'"] .official-mother');
    entry.chargeHull=mother?boardHullPoint(mother,board):null;
   }
   if(entry.profile.kind==='wind-pressure-collision'&&entry.shot.allyShipId){
    const side=root.querySelector(`[data-fleet-side="${entry.shot.who}"]`);
    entry.ally=ships.find(ship=>side?.contains(ship.target)&&
     (ship.target.dataset.combatId===entry.shot.allyShipId||
      ship.target.classList.contains('official-mother')&&entry.shot.targetKind==='part'));
   }
   if(isFanFragmentKind(entry.profile.kind)){entry.sweepTargets=entries.filter(e=>e.shot.visualGroupId===entry.shot.visualGroupId).map(e=>e.to);const pile=entry.shot.who==='A'?root.querySelector('.fleet-card-pile--discard'):null;entry.discardOrigin=pile?boardHullPoint(pile,board):{x:425,y:entry.shot.who==='A'?760:40};}}
  const recoilFrames=recoils.flatMap(event=>{
   const hit=entries.find(entry=>entry.shot.cardId===event.cardId&&entry.shot.who===event.who),
    profile=hit?.profile,when=hit?hit.start+profile.flightMs:shotStart+1290,
    side=root.querySelector(`[data-fleet-side="${event.who}"]`),motherId=originalSides?.[event.who]?.ships?.[0]?.id;
   return event.loss.filter(item=>item.damage>0).flatMap(item=>{
    const ship=ships.find(s=>side?.contains(s.target)&&
     (s.target.dataset.combatId===item.id||item.id===motherId&&s.target.classList.contains('official-mother')));
    return ship?[{ship,when,who:event.who,paired:entries.some(e=>e.shot.cardId===event.cardId&&e.shot.allyShipId===item.id)}]:[];
   });
  });
  const restore=ship=>{
   if(!ship.active)return;
   for(const [key,value]of ship.previous)value?ship.target.style.setProperty('--weapon-'+key,value):
    ship.target.style.removeProperty('--weapon-'+key);
   for(const name of ['motion','light'])ship[name]===null?ship.target.removeAttribute('data-weapon-'+name):
    ship.target.setAttribute('data-weapon-'+name,ship[name]);
   ship.active=false;
  };
  let raf=0,previous=-Infinity,frames=0,maxFrame=0;
  element.dataset.presentation='hull-impacts-v4';
  element.dataset.motifs=JSON.stringify(entries.map(e=>e.style.motif));
  element.dataset.contacts=JSON.stringify(entries.map(e=>e.profile.kind===ANTILIGHT_KIND&&!e.shot.defenseBlocked?'antilight-fold':weaponHullImpactProfile(e.profile,e.shot)?.kind||'shield'));
  const draw=now=>{
   if(now-previous<1000/30-.5){raf=requestAnimationFrame(draw);return;}
   if(Number.isFinite(previous))maxFrame=Math.max(maxFrame,now-previous);
   previous=now;frames++;
   const age=presentationAge(clock,now,startedAt,pace),reduced=media.matches;let pending=false,active=0;
   floor.clearRect(0,0,450,800);air.clearRect(0,0,450,800);
   const reactions=new Map(),visible=[];
   element.dataset.phase='waiting';element.dataset.comboContact='false';
   for(const entry of entries){
    const {profile:p,start,shot}=entry,elapsed=age-start,hitAge=elapsed-p.flightMs;
    if(elapsed<p.flightMs+p.impactMs)pending=true;
    if(elapsed<-(p.chargeMs||0)||hitAge>=p.impactMs)continue;
    active++;visible.push(entry);
    element.dataset.phase=elapsed<0?'charge':hitAge<0?'flight':shot.defenseBlocked?'shield-contact':'contact';
    element.dataset.motif=entry.style.motif;element.dataset.targetId=shot.targetId;
    element.dataset.activeWeapon=p.kind;element.dataset.impactIndex=String(shot.impactIndex||0);
    element.dataset.comboContact=String(p.kind==='thunder-hammer'&&shot.impactIndex===1&&hitAge>=0&&shot.fires&&!shot.defenseBlocked);
    const water=isWaterWeaponKind(p.kind),wind=isWindWeaponKind(p.kind),coreTargeting=isCoreTargetingKind(p.kind),fanFragment=isFanFragmentKind(p.kind),thermal=isThermalFireKind(p.kind),fire=isFireOverloadKind(p.kind),batch=isBatchWeaponKind(p.kind),batchHit=batch?batchVisualHit(p,shot,entry.from):null,
     ice=isIceWeaponKind(p.kind),pair=isProbeHammerKind(p.kind),lance=p.kind===COMMAND_LANCE_KIND,storm=p.kind===STORM_CAPACITOR_KIND,moving=p.kind===ANTILIGHT_KIND?antilightFlightPoint(entry,elapsed):ice?iceFlightPoint(entry.from,entry.to,elapsed,p,shot):wind?windWeaponFlightPoint(p,elapsed,entry.from,entry.to):water?waterWeaponFlightPoint(waterWeaponVisualHit(p,shot,entry.from),elapsed,entry.to):coreTargeting?coreTargetingFlightPoint(coreTargetingVisualHit(p,shot,entry.from),elapsed,entry.to):fanFragment?fanFragmentFlightPoint(fanFragmentVisualHit(p,shot,entry.from),elapsed,entry.to):thermal?thermalFireFlightPoint(thermalFireVisualHit(p,shot,entry.from),elapsed,entry.to):fire?overloadFlightPoint(fireOverloadVisualHit(p,shot,entry.from),elapsed,entry.to):batch?(shot.burnTick?entry.to:batchHit.kind==='mortar'?magmaFlight(batchHit,elapsed,entry.to).point:judgmentFlight(batchHit,elapsed,entry.to).point):storm?stormFlight(stormVisualHit(p,shot,entry.from),elapsed,entry.to).point:lance?commandLanceFlight(commandLanceVisualHit(p,shot,entry.from),elapsed,entry.to).point:pair?probeHammerFlightPosition(probeHammerVisualHit(p,shot,entry.from),elapsed,entry.to).point:(p.kind===CORE_KIND?coreScenicPose(coreFrame(p,shot),elapsed,entry.from,entry.to,p.flightMs).point:
     weaponFlightFrame(entry.from,entry.to,elapsed/p.flightMs,camera,0,{shot,kind:p.kind}).nose).project(camera);
    if(p.kind!==ANTILIGHT_KIND&&!ice&&!wind&&!water&&!coreTargeting&&!pair&&!lance&&!storm&&!batch&&!fire&&!thermal&&!fanFragment){moving.x=(moving.x+1)*225;moving.y=(1-moving.y)*400;}
    for(const ship of ships){
     if(ship.target.dataset.collisionMotion)continue;
     const hit=entry.target===ship.target&&shot.fires&&!shot.defenseBlocked;
     const pose=hit?(shot.expansion?expansionHullPose(shot,hitAge,p.impactMs,{reduced,grounded:ship.target.dataset.machineMobility==='grounded'}):reviewedFulmineShot(shot)?fulmineHullPose(entry,hitAge,{reduced,grounded:ship.target.dataset.machineMobility==='grounded'}):reviewedNine(shot)?reviewedNineHullPose(p,shot,hitAge,{reduced,grounded:ship.target.dataset.machineMobility==='grounded',previous:weaponImpactHullFrame(p,shot,hitAge,{reduced})}):namedElemental(shot)?elementImpactPose(shot,hitAge,p.impactMs,{reduced,grounded:ship.target.dataset.machineMobility==='grounded',previous:weaponImpactHullFrame(p,shot,hitAge,{reduced})}):weaponImpactHullFrame(p,shot,hitAge,{reduced})):{x:0,y:0,roll:0,pitch:0,lift:0,light:0,thrust:0};
     // Passing light has no recoil: nearby undamaged hulls simply reflect it.
     if(p.kind!==ANTILIGHT_KIND&&!reduced&&elapsed>=0&&hitAge<0&&!shot.defenseBlocked){
      const distance=Math.hypot(ship.point.x-moving.x,ship.point.y-moving.y);
      pose.light=Math.max(pose.light,.32*(1-clamp01(distance/90))**2);
     }
     if(pose.light<.004&&!pose.thrust&&!pose.x&&!pose.y)continue;
     const current=reactions.get(ship.target),motion=hit&&hitAge>=0&&(!shot.expansion||shot.actualDamage>0);
     if(!current)reactions.set(ship.target,{...pose,color:p.glow||'#90d6ff',kind:p.kind,motion});
     else{
      // Reflections from the next round must not cancel an active recoil.
      const body=motion&&(!current.motion||pose.thrust>current.thrust)?pose:current;
      const brighter=pose.light>current.light;
      reactions.set(ship.target,{...body,light:Math.max(pose.light,current.light),
       color:brighter?p.glow:current.color,kind:motion?p.kind:current.kind,motion:motion||current.motion});
     }
    }
   for(const recoil of recoilFrames){
    if(age<recoil.when+620)pending=true;
    if(age<recoil.when||age>=recoil.when+620||recoil.paired)continue;
    active++;element.dataset.phase='recoil';element.dataset.activeWeapon='wind-pressure-collision';
    const t=age-recoil.when,k=(1-Math.exp(-t/18))*Math.exp(-t/150);
    reactions.set(recoil.ship.target,{x:Math.sin(t*.023)*k*3,y:(recoil.who==='A'?1:-1)*k*10,
     roll:Math.sin(t*.021)*k*4,pitch:0,lift:0,light:.16*k,thrust:.22*k,
     color:'#a5d6e1',kind:'wind-pressure-collision',motion:true});
   }
    if(entry.ally&&elapsed>=0&&hitAge<p.impactMs){
     const drive=clamp01(elapsed/p.flightMs),rebound=hitAge<0?1:(1-clamp01(hitAge/Math.min(600,p.impactMs)))**2;
     const extent=(drive*drive*(3-2*drive))*rebound;
     const own=entry.ally,dx=entry.to.x-own.point.x,dy=entry.to.y-own.point.y;
     reactions.set(own.target,{x:dx*extent*.82,y:dy*extent*.82,roll:0,pitch:0,lift:0,
      light:.16*rebound,thrust:.4*rebound,color:p.glow||'#90d6ff',kind:p.kind,motion:true});
    }
   }
   // Resolve the common hull pose before drawing its contacts. Several
   // rounds can overlap: every burst follows the same actual moving hull.
   for(const entry of visible)drawCinematicWeapon(floor,air,entry,age,
    {reduced,contactPose:reactions.get(entry.target)});
   for(const ship of ships){
    const destroyed=entries.filter(e=>e.target===ship.target&&e.shot.destroyed&&e.shot.fires);
    if(destroyed.length){
     const death=Math.max(...destroyed.map(e=>e.start+e.profile.flightMs)),ms=age-death;
     if(ms>=0){const pose=reactions.get(ship.target)||{x:0,y:0,lift:0};
      if(!destroyed.some(e=>e.shot.expansion||isWindWeaponKind(e.profile.kind)))kineticImpact(air,{x:ship.point.x+pose.x,y:ship.point.y+pose.y+pose.lift},ms,{power:1.5,destroy:true});
      ship.hull.style.opacity=String(1-clamp01(ms/320));
     }
    }
    const pose=reactions.get(ship.target);
    if(!pose){restore(ship);continue;}
    ship.active=true;
    ship.target.dataset.weaponLight=pose.kind;
    if(pose.motion)ship.target.dataset.weaponMotion=pose.kind;
    else ship.target.removeAttribute('data-weapon-motion');
    for(const [key,unit]of Object.entries(properties))ship.target.style.setProperty('--weapon-'+key,
     typeof pose[key]==='number'?pose[key].toFixed(4)+unit:pose[key]);
   }
   element.dataset.active=String(active);element.dataset.frames=String(frames);
   element.dataset.maxFrameMs=maxFrame.toFixed(1);
   if(pending)raf=requestAnimationFrame(draw);
   else{ships.forEach(restore);element.dataset.restored='true';}
  };
  raf=requestAnimationFrame(draw);
  return ()=>{cancelAnimationFrame(raf);ships.forEach(ship=>{restore(ship);ship.hull.style.opacity=ship.opacity;});
   floor.clearRect(0,0,450,800);air.clearRect(0,0,450,800);};
 },[paths,startedAt]);
 return <div ref={host} className="weapon-cinema" aria-hidden="true">
  <canvas ref={floorRef} width="900" height="1600" className="weapon-cinema-floor"/>
  <canvas ref={airRef} width="900" height="1600" className="weapon-cinema-air"/>
 </div>;
}

