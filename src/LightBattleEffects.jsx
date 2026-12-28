import {reviewedNine,robotNineOrigin,drawRobotNineFigure} from './robotNineMedia.js';
import {reviewedLightActivationOrigin,drawReviewedLightActivationFigure,reviewedLightCues} from './reviewed-light-shadow-media.js';
import {requestRobotFieldImpact,clearRobotFieldImpact} from './robotFieldImpact.js';
import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental,preloadElement,createNamedHullReactions} from './namedElementalVfx.js';
import React,{useLayoutEffect,useRef} from 'react';
import {combatTargetElement,boardHullPoint} from './chainWeaponCanvas.js';
import {weaponLaunchOrigin} from './weaponKinematics.js';
import {robotAttackPreviewPath} from './robotAttackArt.js';
import {robotAttackTextPath} from './cardTextAssets.js';
import {getCardTextLocale} from './cardTextLocale.js';
import {card,cardFacePath} from './fleetNext/rules.js';
import {playLightAction,preloadElementalAudio,playElementalCue,cancelElementalAudio} from './audio.js';
import {cancelWeaponHaptics,requestWeaponHaptic} from './weaponHaptics.js';
import {paintLight,clamp} from './lightOptics.js';
import {lightContactMs,secondaryStart,travelCharge,travelDeflection,travelThread,fractureMs,counterTravel} from './lightTimings.js';
import './LightBattleEffects.css';

const other=who=>who==='A'?'B':'A';
function measure(root,a,battle,resolved,faceFor,view){
 const board=root.getBoundingClientRect(),scale=board.width/450,who=a.who,enemy=other(who);
 const holder=side=>root.querySelector('[data-fleet-side="'+side+'"]');
 const locate=(side,hit)=>hit&&combatTargetElement(root,{...hit,who:other(side)});
 function hullElement(side,hit){
  let el=locate(side,hit);
  if(!el&&hit?.targetKind==='escort'){
   const pos=battle.sides[side]?.nextHologram?.positions.find(p=>p.realId===hit.targetId);
   if(pos)el=locate(side,{...hit,targetId:pos.key});
  }
  return el;
 }
 const middle=side=>({x:225,y:side==='B'?139:470,radius:28});
 const point=el=>el?boardHullPoint(el,board):null;
 const center=el=>{const r=el?.getBoundingClientRect();return r&&{x:(r.x+r.width/2-board.x)/scale,y:(r.y+r.height/2-board.y)/scale};};
 const slot=(side,n)=>center(root.querySelector('[data-fleet-card-slot="'+side+'-'+n+'"]'))||middle(side);
 function weaponSlot(side,index){
  if(side==='A')return center(root.querySelector('[data-fleet-weapon-slot="'+index+'"]'))||middle(side);
  const bay=holder(side).querySelector('.f3d-machine-berths');
  const current=bay.querySelector('[data-weapon-slot="'+index+'"]');
  if(current)return center(current);
  // A remembered enemy card may have left its berth before the scan arrives.
  const anchor=document.createElement('span');
  anchor.className='f3d-machine-berth f3d-machine-berth--'+index;anchor.style.visibility='hidden';
  bay.append(anchor);const p=center(anchor);anchor.remove();return p;
 }
 const figureOrigin=a.phase==='attack'?robotNineOrigin({...a,...(a.hits?.[0]||{}),cardId:a.cardId,who:a.who,fires:a.projectileEmitted!==false}):reviewedLightActivationOrigin(a);
 const origin=figureOrigin||weaponLaunchOrigin({...a,launchPly:battle.ply});
 // Convert the physical viewport only for the existing offscreen fallback.
 if(!figureOrigin)origin.y=who==='A'?(view.bottom-board.top)/scale+100:(view.top-board.top)/scale-100;
 const targetEl=hullElement(enemy,a.hits?.[0]||a),target=point(targetEl)||middle(enemy);
 const secondEl=hullElement(enemy,a.hits?.[1]),second=point(secondEl);
 const own=point(hullElement(who,a.veil||(a.phase==='absorb'?a:null)));
 const allied=[...holder(who).querySelectorAll('[data-combat-kind="escort"]')];
 const projections=[],formation=resolved[who]?.nextHologram;
 if(a.phase==='shuffle'&&formation){
  for(const [i,pos] of formation.positions.entries()){
   const real=pos.realId||formation.decoy.nextHoloSourceId;
   const displayed=battle.sides[who].nextHologram?.positions.find(p=>p.realId===real)?.key||real;
   const el=allied.find(e=>e.dataset.combatId===displayed);
   if(!el)continue;
   const start=point(el),image=el.querySelector('.f3d-escort-hull'),rect=image.getBoundingClientRect();
   const preview=el.cloneNode(false);preview.removeAttribute('data-combat-id');
   preview.className='live-escort live-escort--'+i+' f3d-hologram-position';
   preview.style.setProperty('--holo-left',(20+30*i)+'%');preview.style.visibility='hidden';
   const visual=el.querySelector('.f3d-escort-visual').cloneNode(false),endImage=image.cloneNode(false);
   visual.append(endImage);preview.append(visual);holder(who).append(preview);
   const end=point(preview),endRect=endImage.getBoundingClientRect();preview.remove();
   projections.push({start,end,image,element:el,decoy:!!pos.decoy,width:rect.width/scale,height:rect.height/scale,endWidth:endRect.width/scale,endHeight:endRect.height/scale});
  }
 }
 const dead=a.broken&&hullElement(who,{targetKind:'escort',targetId:a.broken.targetId});
 const decoyImg=dead?.querySelector('.f3d-escort-hull'),deadRect=decoyImg?.getBoundingClientRect();
 const copyId=a.copiedCardId,override=copyId&&faceFor?.(copyId);
 const words=copyId&&!override&&robotAttackTextPath(copyId,getCardTextLocale());
 const preview=words&&robotAttackPreviewPath(copyId);
 const loadImage=src=>{if(!src)return null;const image=new Image();image.src=src;return image;};
 const copy=loadImage(copyId&&(override||preview||cardFacePath(copyId)));
 const copyText=loadImage(preview&&words);
 const remembered=battle.sides[enemy]?.nextLastWeapon?.machine;
 const damages=card(a.cardId)?.effectSpec?.weaponProfile?.damages;
 const maximum=damages?.length?Math.max(...damages):0;
 const solarScale=maximum?clamp((a.hits?.[0]?.nominalDamage??maximum)/maximum,.15,1):1;
 return {a,origin,target,targetEl,second,secondEl,own,energy:slot(who,5),tier:a.tier,solarScale,projections,copy,copyText,
  copyFrom:copyId?weaponSlot(enemy,remembered?.slot||0):null,copyTo:copyId?weaponSlot(who,a.machineSlot||0):null,
  decoy:point(dead),dead,decoyImg,decoyWidth:deadRect?.width/scale,decoyHeight:deadRect?.height/scale};
}
function feedback(g,age){
 const a=g.a,delta=age-lightContactMs[a.kind];
 if(a.phase==='copy')return age>1970?{p:g.copyTo,txt:'Copia al '+Math.round(a.multiplier*100)+'%'}:null;
 if(a.phase==='shuffle')return age>2390&&g.projections.length?{p:{x:225,y:g.projections[0].end.y},txt:a.visibleSupports+' supporti visibili'}:null;
 if(a.phase==='absorb')return g.own&&age>90?{p:g.own,txt:'Velo · '+a.amount+' HP assorbiti'}:null;
 if(a.phase==='counter'){
  if(age<fractureMs)return g.decoy?{p:g.decoy,txt:'Esca dissolta'}:null;
  if(age<fractureMs+counterTravel||!a.hits.length)return null;
  return {p:g.target,txt:a.defenseBlocked?'Contrattacco bloccato':'Contrattacco · −'+a.actualDamage+' HP'};
 }
 if(delta<70)return null;
 if(a.energy&&delta>=secondaryStart+travelCharge){
  const n=Math.min(a.energy,1+Math.floor((delta-secondaryStart-travelCharge)/320));
  return {p:g.energy,txt:'+'+n+(n===1?' carica Luce':' cariche Luce')};
 }
 if(a.veil&&g.own&&delta>secondaryStart+travelThread)return {p:g.own,txt:'Velo · '+a.veil.amount+' HP'};
 if(a.hits.length>1&&g.second&&delta>secondaryStart+travelDeflection){
  const i=a.hits[1];return {p:g.second,txt:i.defenseBlocked?'Deviazione bloccata':'Deviazione · −'+i.actualDamage+' HP'};
 }
 if(delta>820)return null;
 const h=a.hits[0];return {p:g.target,txt:h.defenseBlocked?'Colpo bloccato':h.hologramDestroyed?'Ologramma colpito':h.actualDamage>0?'−'+h.actualDamage+' HP':'Colpo assorbito'};
}
export default function LightBattleEffects({fx,battle,faceFor}){
 const ref=useRef(null);
 useLayoutEffect(()=>{
  const root=ref.current.closest('.f3d-approved-layout'),viewport=root.closest('.live-viewport');
  const layer=document.createElement('div'),canvas=document.createElement('canvas'),label=document.createElement('output');
  layer.className='f3d-light-vfx';layer.setAttribute('aria-hidden','true');label.hidden=true;layer.append(canvas,label);viewport.append(layer);
  const c=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let geometry=[],frameId=0,previous=null,sound=null,layout,stage='',hidden=new Set(),heard=new Set();const reactions=createNamedHullReactions();for(const a of fx.lightActions){preloadElement(a.cardId);preloadElementalAudio(a.cardId);}
  function restore(){for(const el of hidden)el.removeAttribute('data-light-concealed');hidden.clear();}
  function conceal(el){if(el){el.setAttribute('data-light-concealed','');hidden.add(el);}}
  function resize(){
   const view=viewport.getBoundingClientRect(),board=root.getBoundingClientRect();
   if(!view.width||!board.width)return;
   const density=Math.min(2,Math.max(1,window.devicePixelRatio||1)),scale=board.width/450;
   canvas.width=Math.round(view.width*density);canvas.height=Math.round(view.height*density);
   layout={x:board.x-view.x,y:board.y-view.y,scale,density};
   geometry=fx.lightActions.map(a=>measure(root,a,battle,fx.resolvedSides,faceFor,view));
  }
  resize();const observer=new ResizeObserver(resize);observer.observe(root);observer.observe(viewport);
  const pacedCue=(id,phase,pan)=>playElementalCue(id,phase,pan,fx.pace>1?.30:undefined);
  const silence=()=>{if(document.hidden){sound?.();cancelElementalAudio();cancelWeaponHaptics();}};
  document.addEventListener('visibilitychange',silence);
  function draw(){
   const now=presentationAge(fx.clock,performance.now(),fx.startedAt,fx.pace||1)-fx.lightOffset;reactions.begin();
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);label.hidden=true;delete layer.dataset.lightActive;
   const g=geometry.find(v=>now>=v.a.at&&now<v.a.at+v.a.duration);
   if(layout){
    const {x,y,scale,density}=layout;
    c.setTransform(scale*density,0,0,scale*density,x*density,y*density);
    const formation=geometry.find(v=>v.a.phase==='shuffle'&&now>=v.a.at+v.a.duration);
    if(formation){c.save();paintLight(c,formation,formation.a.duration);c.restore();}
    if(!g){const next=geometry.find(v=>v.a.phase==='attack'&&now<v.a.at&&v.a.at-now<=320*Math.max(1,fx.pace||1));if(next)drawRobotNineFigure(c,{...next.a,...(next.a.hits?.[0]||{}),cardId:next.a.cardId,who:next.a.who,fires:next.a.projectileEmitted!==false},now-next.a.at,0,fx.pace||1,reduced);}
   }
   if(g&&layout){
    const a=g.a,age=now-a.at,{x,y,scale,density}=layout,nine=reviewedNine(a.cardId)?.element==='luce';
    layer.dataset.lightActive=a.kind;layer.dataset.lightPhase=a.phase;layer.dataset.lightWho=a.who;
    c.setTransform(scale*density,0,0,scale*density,x*density,y*density);
    if(previous!==a){sound?.();previous=a;stage='';if(!nine){if(namedElemental(a)){pacedCue(a.cardId,['copy','shuffle','absorb','counter'].includes(a.phase)?'activation':'fire',(g.origin.x-225)/225);}else sound=playLightAction(a);}
     if(!reduced&&(!nine||a.phase==='attack'))requestWeaponHaptic('light-'+a.kind,'fire',a.tier);}
    if(!nine&&namedElemental(a)&&a.phase==='counter'&&a.hits?.length&&age>=fractureMs&&!heard.has(a.at+':counter-fire')){heard.add(a.at+':counter-fire');pacedCue(a.cardId,'fire',((g.decoy||g.origin).x-225)/225);}
    if(!stage&&age>=(a.phase==='counter'?fractureMs+counterTravel:lightContactMs[a.kind])){
     stage='contact';if(!nine&&a.hits?.length&&namedElemental(a))pacedCue(a.cardId,a.hits[0].defenseBlocked?'block':a.hits[0].actualDamage>0?'impact':'contact',(g.target.x-225)/225);if(!reduced&&(nine?!!(a.hits?.[0]&&(a.hits[0].defenseBlocked||a.hits[0].actualDamage>0)):(!namedElemental(a)||a.hits?.length)))requestWeaponHaptic('light-'+a.kind,a.hits?.[0]?.defenseBlocked?'block':'impact',a.tier);}
    if(a.phase==='shuffle'&&age>=lightContactMs.projector)for(const p of g.projections)conceal(p.element);
    if(a.phase==='counter'&&age>=0)conceal(g.dead);
    // Reduced motion still crosses the edge at the real time. Limit oscillation
    // and afterimages by reducing the detail, never by skipping ahead in flight.
    c.save();if(nine){if(a.phase==='attack')drawRobotNineFigure(c,{...a,...(a.hits?.[0]||{}),cardId:a.cardId,who:a.who,fires:a.projectileEmitted!==false},age,0,fx.pace||1,reduced);else drawReviewedLightActivationFigure(c,a,age,fx.pace||1,reduced);}
    paintLight(c,{...g,reduced,tier:reduced?0:g.tier},age);c.restore();
    if(nine)for(const cue of reviewedLightCues(a)){const key=['nine-light',a.who,a.cardId,a.phase,a.at,cue.phase,cue.at].join('|');if(age<cue.at||heard.has(key))continue;heard.add(key);const p=cue.placement==='projection'?g.projections.find(x=>x.decoy)?.end:g[cue.placement]||g.target;if(!p)continue;const shot={...a,...(cue.hit||{}),cardId:a.cardId,who:a.who,fires:a.projectileEmitted!==false};playElementalCue(a.cardId,cue.phase,(p.x-225)/225,undefined,shot,cue.gain);if((cue.phase==='impact'||cue.phase==='counterImpact')&&shot.actualDamage>0&&!shot.defenseBlocked&&!shot.hologramDestroyed&&reviewedNine(a.cardId)?.field?.length){const target=cue.placement==='second'?g.secondEl:g.targetEl;if(target)requestRobotFieldImpact(root,shot,'luce',p,{phase:fx.startedAt,group:key,target,reduced,age:Math.max(0,age-cue.at),pace:fx.pace||1});}}
    const contact=a.phase==='counter'?fractureMs+counterTravel:lightContactMs[a.kind];
    if((nine||namedElemental(a))&&a.hits?.[0])reactions.hit(g.targetEl,{...a.hits[0],who:a.who,cardId:a.cardId},age-contact,950,reduced);
    if((nine||namedElemental(a))&&a.hits?.[1]&&g.second){const t=age-contact-secondaryStart-travelDeflection;if(!nine&&t>=0&&!heard.has(a.at+':second')){heard.add(a.at+':second');pacedCue(a.cardId,a.hits[1].defenseBlocked?'block':a.hits[1].actualDamage>0?'impact':'contact',(g.second.x-225)/225);}reactions.hit(g.secondEl,{...a.hits[1],who:a.who,cardId:a.cardId},t,950,reduced);}
    const f=feedback(g,age);if(f?.p){
     label.hidden=false;label.textContent=f.txt;label.style.left=(x+clamp(f.p.x,65,385)*scale)+'px';
     label.style.top=(y+clamp(f.p.y+32,24,756)*scale)+'px';label.style.fontSize=clamp(13*scale,10,22)+'px';
    }
   }
   reactions.end();if(geometry.some(({a})=>now<a.at+a.duration))frameId=requestAnimationFrame(draw);
  }
  frameId=requestAnimationFrame(draw);
  return ()=>{cancelAnimationFrame(frameId);observer.disconnect();restore();sound?.();cancelElementalAudio();reactions.clear();clearRobotFieldImpact(root,fx.startedAt);cancelWeaponHaptics();document.removeEventListener('visibilitychange',silence);layer.remove();};
 },[fx,battle,faceFor]);
 return <span hidden ref={ref}/>;
}
