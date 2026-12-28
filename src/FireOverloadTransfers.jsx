import {nineSpecialRaster,reviewedNineAudio} from './robotNineMedia.js';
import {reviewedFuocoAcquaKind,drawReviewedThermophagicTransfer} from './fuocoAcquaReviewedSpecial.mjs';
import {playElementalCue} from './audio.js';
import {presentationAge,schedulePresentation} from './fleetNext/robotPresentationClock.js';
import React,{useEffect,useRef} from 'react';
import {fleetWeaponTransfers,weaponEffectProfile} from './maglioBattleVisuals.js';
import {fireOverloadVariant} from './fireOverloadSpec.js';
import {drawOverloadTransfer} from './fireOverloadRenderer.js';
import {combatTargetElement,boardHullPoint} from './chainWeaponCanvas.js';
import {playSound} from './audio.js';
import {requestWeaponHaptic,cancelWeaponHaptics} from './weaponHaptics.js';
import {cancelFireOverloadSounds} from './fireOverloadAudio.js';

// Additional resource flows have no projectile packet and never create HP.
export default function FireOverloadTransfers({events,shots,shotStart,startedAt,originalSides,resolvedSides,pace=1,clock=null}){
 const host=useRef(null),canvas=useRef(null);
 useEffect(()=>{
  const element=host.current,root=element?.closest('.f3d-approved-layout');
  if(!root||!events.some(e=>fireOverloadVariant(e.cardId)))return;
  const transfers=fleetWeaponTransfers(events),context=canvas.current.getContext('2d'),timers=[];
  context.setTransform(2,0,0,2,0,0);const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const unitPoint=(who,kind,id,board)=>{const el=combatTargetElement(root,{who:who==='A'?'B':'A',targetKind:kind,targetId:id});return el?boardHullPoint(el,board):{x:225,y:who==='A'?570:240};};
  const weaponPoint=(t,board)=>{
   const el=t.who==='A'?root.querySelector(`[data-fleet-weapon-slot="${t.machineSlot}"]`):root.querySelector(`[data-weapon-actor="B"][data-weapon-slot="${t.machineSlot}"]`);
   const r=el?.getBoundingClientRect();return r?.width?{x:(r.left+r.width/2-board.left)*450/board.width,y:(r.top+r.height/2-board.top)*800/board.height}:{x:t.who==='A'?90+t.machineSlot*65:360-t.machineSlot*65,y:t.who==='A'?780:20};
  };
  const schedule=(at,callback)=>timers.push(schedulePresentation(clock,at,callback,startedAt,pace));const reviewedCues=new Set();
  for(const t of transfers)schedule(shotStart+t.delayMs,()=>{
   if(document.visibilityState!=='visible')return;
   const p=weaponEffectProfile(t.cardId),cue=p.sound[t.phase],reviewed=reviewedFuocoAcquaKind(t)==='coupler'&&(t.actualAbsorbed>0||t.actualHealing>0);if(reviewed){const key=[t.cardId,t.who,t.delayMs].join(':');if(!reviewedCues.has(key)){reviewedCues.add(key);playElementalCue(t.cardId,'transfer',t.who==='A'?-.15:.15,undefined,t);}}else playSound(cue,0,t.who==='A'?-.15:.15);
   const h=requestWeaponHaptic(p.kind,t.phase,p.tier);element.dataset.hapticStatus=h.status;element.dataset.hapticPattern=JSON.stringify(h.pattern);
  });
  const deltas=[];
  for(const s of shots)if((s.fires||s.defenseBlocked)&&s.actualDamage>0){const p=weaponEffectProfile(s.cardId,s);deltas.push({who:s.who==='A'?'B':'A',id:s.targetKind==='part'?'mother':s.targetId,at:shotStart+s.delayMs+p.flightMs,amount:-s.actualDamage});}
  for(const t of transfers){
   if(t.phase==='cost')for(const loss of t.loss||[])if(loss.damage>0)deltas.push({who:t.who,id:originalSides?.[t.who]?.ships[0].id===loss.id?'mother':loss.id,at:shotStart+t.delayMs,amount:-loss.damage});
   if(t.phase==='heal')deltas.push({who:t.who,id:'mother',at:shotStart+t.delayMs+t.durationMs,amount:t.actualHealing});
  }
  const meters=Object.entries(originalSides||{}).flatMap(([who,side])=>[{unit:side.ships[0],id:'mother'},...side.escorts.map(unit=>({unit,id:unit.id}))].flatMap(({unit,id})=>{
   const el=[...root.querySelectorAll(`[data-fleet-hp-side="${who}"]`)].find(e=>e.dataset.fleetHpUnit===id),meter=el?.querySelector('.live-unit-health');
   if(!meter)return [];const fill=meter.querySelector('b'),text=meter.querySelector('em')?.firstChild;
   return [{who,id,unit,meter,fill,text,oldWidth:fill.style.width,oldText:text?.textContent,oldValue:meter.getAttribute('aria-valuenow')}];
  }));
  const totalEnd=Math.max(shotStart,...transfers.map(t=>shotStart+t.delayMs+t.durationMs),...deltas.map(d=>d.at))+160;
  let raf=0,previous=-Infinity;
  const draw=now=>{
   if(now-previous<1000/30-.5){raf=requestAnimationFrame(draw);return;}previous=now;
   const age=presentationAge(clock,now,startedAt,pace),board=root.getBoundingClientRect();context.clearRect(0,0,450,800);let active=0;
   for(const t of transfers){const elapsed=age-shotStart-t.delayMs;if(elapsed<0||elapsed>=t.durationMs)continue;active++;
    const tier=fireOverloadVariant(t.cardId).tier;
    if(t.phase==='cost')for(const loss of t.loss||[]){if(loss.damage<=0)continue;const kind=originalSides?.[t.who]?.ships[0].id===loss.id?'part':'escort';drawOverloadTransfer(context,unitPoint(t.who,kind,loss.id,board),weaponPoint(t,board),elapsed,t.durationMs,{tier,kind:'cost',reduced:reduced.matches});}
    else {const source=unitPoint(t.sourceWho,t.sourceTargetKind,t.sourceTargetId,board),target=t.phase==='heal'?unitPoint(t.who,'part','mother',board):weaponPoint(t,board);drawOverloadTransfer(context,source,target,elapsed,t.durationMs,{tier,heal:t.phase==='heal',reduced:reduced.matches});if(reviewedFuocoAcquaKind(t)==='coupler')drawReviewedThermophagicTransfer(context,t,source,target,elapsed,t.durationMs,path=>nineSpecialRaster(t,path),{reduced:reduced.matches});}
   }
   for(const m of meters){const delta=deltas.filter(d=>d.who===m.who&&d.id===m.id&&age>=d.at).reduce((n,d)=>n+d.amount,0),hp=Math.max(0,Math.min(m.unit.maxHp,m.unit.hp+delta));m.fill.style.width=100*hp/m.unit.maxHp+'%';if(m.text?.nodeType===3)m.text.textContent=String(hp);m.meter.setAttribute('aria-valuenow',String(hp));}
   element.dataset.active=String(active);element.dataset.phases=transfers.filter(t=>age>=shotStart+t.delayMs&&age<shotStart+t.delayMs+t.durationMs).map(t=>t.phase).join(',');
   if(age<totalEnd)raf=requestAnimationFrame(draw);else element.dataset.completed='true';
  };
  const visibility=()=>{if(document.visibilityState!=='visible'){cancelFireOverloadSounds();cancelWeaponHaptics();}};
  element.dataset.transferCount=String(transfers.length);document.addEventListener('visibilitychange',visibility);raf=requestAnimationFrame(draw);
  return ()=>{cancelAnimationFrame(raf);timers.forEach(cancel=>cancel());cancelFireOverloadSounds();cancelWeaponHaptics();document.removeEventListener('visibilitychange',visibility);context.clearRect(0,0,450,800);
   for(const m of meters){if(!m.meter.isConnected)continue;const side=presentationAge(clock,performance.now(),startedAt,pace)>=totalEnd?resolvedSides?.[m.who]:originalSides?.[m.who],unit=m.id==='mother'?side?.ships[0]:side?.escorts.find(e=>e.id===m.id),hp=unit?.hp??m.unit.hp,max=unit?.maxHp??m.unit.maxHp;m.fill.style.width=100*Math.max(0,hp)/max+'%';if(m.text?.nodeType===3)m.text.textContent=String(Math.max(0,hp));m.meter.setAttribute('aria-valuenow',String(Math.max(0,hp)));}
  };
 },[events,shots,shotStart,startedAt,originalSides,resolvedSides]);
 return <div ref={host} className="weapon-cinema fire-overload-transfers" aria-hidden="true"><canvas ref={canvas} width="900" height="1600" className="weapon-cinema-air"/></div>;
}
