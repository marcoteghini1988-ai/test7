import {isIncarnateHeavy,INCARNATE_CONTACT,incarnateSource} from './overhaul/motherHeavyVfx.js';
import {primeMotherHeavyAudio} from './overhaul/motherHeavyAudio.js';
import {voltilleryEmitter} from './voltilleryBattleView.js';
import {hasOfficialMachineModel} from './overhaul/officialMachineModels.js';
import React,{useEffect,useRef} from 'react';
import {fleet3DCues,opponentSide,machineCueStamp,SUPPORT_SKILL_BY_MODEL} from './fleet3dAbilityCues.js';
import {livingSkillSupports} from './fleetNext/supportAbilities.js';
import {waterHidden} from './fleetNext/counterElementalEffects.js';
import {drawMachineAbility,MACHINE_VFX_ASSETS,motherVisualKey} from './overhaul/machineVfx.js';
import {requestMachineHaptic} from './overhaul/machineAudio.js';
import {playSound,initAudio} from './audio.js';
import './Fleet3DAbilityEffects.css';
const W=450,H=800;
const assetCache=new Map();
const resources={getImage(url){if(!assetCache.has(url)){const im=new Image();im.decoding='async';im.src=url;assetCache.set(url,im);}const im=assetCache.get(url);return im.complete&&im.naturalWidth>0?im:null;}};
function bounds(root,el){if(!el)return null;const b=root.getBoundingClientRect(),r=el.getBoundingClientRect();if(!b.width||!b.height||!r.width||!r.height)return null;return {x:(r.left+r.width/2-b.left)*W/b.width,y:(r.top+r.height/2-b.top)*H/b.height,w:r.width*W/b.width,h:r.height*H/b.height};}
const fleet=(root,w)=>root.querySelector('[data-fleet-side="'+w+'"]');
function measureHull(root,el,withArt=false){const node=el?.querySelector('.fleet3d-model-slot,.fleet-3d-model-slot')||el?.querySelector('.f3d-escort-hull,.fleet-ship-img')||el;const box=bounds(root,node);return box&&withArt?{...box,publicOrnamentNode:node}:box;}
const mother=(root,w,withArt=false)=>{
 const hull=fleet(root,w)?.querySelector('.official-mother'),box=measureHull(root,hull,withArt);
 if(!box||!withArt)return box;
 const ready=hull?.querySelector('.fleet3d-model-slot[data-model3d="ready"] canvas');
 const img=hull?.querySelector('.fleet25d-slot[data-machine-sprite="ready"] .fleet25d-body img')||hull?.querySelector('.fleet-ship-img,.f3d-escort-hull');
 const body=bounds(root,ready)||(img?.complete&&img.naturalWidth?bounds(root,img):null);
 const projectionOrigin=body?{...body,x:body.x,y:body.y}:null;
 const anchored={...box,projectionOrigin};
 const emitter=voltilleryEmitter(hull);
 if(emitter){
  const rect=root.getBoundingClientRect();
  return {...anchored,emissionPoints:[{...box,x:(emitter.x-rect.left)*W/rect.width,y:(emitter.y-rect.top)*H/rect.height}]};
 }
 const model=hull?.querySelector('.fleet3d-model-slot'),canvas=model?.querySelector('canvas'),cb=bounds(root,canvas);
 if(!cb||!model?.dataset.emissionPoints)return anchored;
 try{const uv=JSON.parse(model.dataset.emissionPoints);const emissionPoints=uv.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(p=>({x:cb.x+(p[0]-.5)*cb.w,y:cb.y+(p[1]-.5)*cb.h,w:box.w,h:box.h}));return {...anchored,emissionPoints,emissionMask:model.dataset.emissionOccluded&&JSON.parse(model.dataset.emissionOccluded).every(Boolean)?{canvas,box:cb}:null};}catch{return anchored;}
};
const elementById=(els,id)=>Array.from(els||[]).find(e=>e.dataset.combatId===id);
const validSide=w=>w==='A'||w==='B';
const other=opponentSide;
function unit(root,w,kind,id,slot){
 if(kind==='part'||kind==='mother')return mother(root,w,true);
 const f=fleet(root,w);
 return measureHull(root,elementById(f?.querySelectorAll('[data-combat-kind="'+kind+'"]'),id)||
  (Number.isInteger(slot)?f?.querySelector('.live-'+kind+'--'+slot):null),true);
}
function support(root,battle,q){
 const es=battle?.sides?.[q.who]?.escorts||[];
 const models=es.filter(e=>e.id===q.supportId||e.catalogSupportId===q.supportId||e.shipModelId===q.model||(e.supportSkillIds||[e.supportSkillId]).includes(q.skill));
 let slot=Number.isInteger(q.slot)?q.slot:null;
 if(slot==null){const death=['last-guard','phoenix','storm','sacrifice'].includes(q.kind);slot=(death?models.find(e=>!e.hp||e.destroyed):models.find(e=>e.hp>0&&!e.destroyed))?.slot??models[0]?.slot;}
 // Never show a support ability from the mother when the support is missing.
 if(!Number.isInteger(slot))return null;
 const anchor=fleet(root,q.who)?.querySelector('.live-escort--'+slot);return measureHull(root,anchor,!q.persistent)||bounds(root,anchor);
}
const counterSlots=(root,w)=>[1,2].map(i=>root.querySelector('[data-fleet-card-slot="'+w+'-'+i+'"]')).filter(el=>el&&(!el.dataset.cardId||el.classList.contains('live-slot--covered'))).map(el=>bounds(root,el)).filter(Boolean);
function geometry(root,battle,q,shots){
 const w=q.who;if(!validSide(w))return null;
 const foe=q.targetWho||other(w),m=mother(root,w),a=q.kind==='generator'?(q.persistent?m:mother(root,w,true)):support(root,battle,q),targets=[];
 if(!a||(!m&&q.kind!=='sacrifice'))return null;
 const target=(w0,k,id,slot)=>unit(root,w0,k,id,slot);
 function push(x,extra={}){if(x)targets.push({...x,...extra});}
 let attempted=null;
 switch(q.kind){
  case 'generator':
   for(const h of q.targets||[])push(target(foe,h.kind,h.id,h.slot),{actual:true});if(q.attempted){const h=q.attempted;attempted=target(foe,h.kind,h.id,h.slot);}break;
  case 'trap-seal':targets.push(...counterSlots(root,foe));break;
  case 'wind':push(bounds(root,root.querySelector('.f3d-vital-strip--'+foe+' [data-counter-component="command"]')));break;
  case 'scout':push(bounds(root,w==='A'?root.querySelector('.fleet-card-piles,.fleet-deck-pile,.live-deck-pile'):root.querySelector('[data-fleet-side="B"] .fleet-deck-pile,.f3d-enemy-deck'))||m);break;
  case 'binaria':for(const slot of new Set((shots||[]).filter(s=>s.who===w&&s.fires).map(s=>s.machineSlot)))push(bounds(root,root.querySelector('[data-weapon-actor="'+w+'"][data-weapon-slot="'+slot+'"]')));break;
  case 'relay':push(bounds(root,root.querySelector('.f3d-vital-strip--'+w+' [data-counter-component="generator"]'))||m);break;
  case 'phoenix':case 'ark-charge':push(bounds(root,root.querySelector('[data-fleet-card-slot="'+w+'-5"]')));break;
  case 'sacrifice':if(q.amount>0)push(mother(root,foe),{actual:true});break;
  case 'storm':if(q.clearedCharacter)push(bounds(root,root.querySelector('[data-fleet-card-slot="'+foe+'-0"]')));
   if(q.clearedAttacks)for(const el of Array.from(root.querySelectorAll('[data-weapon-actor="'+foe+'"]')).slice(0,q.clearedAttacks))push(bounds(root,el));break;
  case 'ark':case 'poison-tick':{
   const opp=battle?.sides?.[foe];if(opp?.ships?.[0]?.hp>0||q.kind==='ark')push(mother(root,foe),{actual:q.amount>0});
   for(const u of opp?.escorts||[]){if(u.destroyed||u.hp<=0||waterHidden(opp,u,battle.ply))continue;push(target(foe,'escort',u.id,u.slot),{actual:false});}break;}
 }
 return {owner:w,source:a,mother:m,targets,attempted};
}
const localCue=(model,w,unit,kind,extra={})=>({kind,model,who:w,targetWho:other(w),slot:unit.slot,skill:SUPPORT_SKILL_BY_MODEL[model],...extra});
const soundType=(q,phase)=>'machine-'+(q.kind==='generator'?'mother':'support')+'-'+(q.model?.startsWith('PB-')?motherVisualKey(q.model,q.element):q.model)+'-'+phase;
const play=(cv,q,phase,anchor)=>{if(document.visibilityState!=='visible')return;const type=soundType(q,phase);const powered=q.kind==='generator'&&q.tier==='heavy'&&/^(N00|C0[123]|R0[124]|E0[12]|L0[134])$/.test(q.model)||isIncarnateHeavy(q);playSound(powered?type+'-heavy':type,isIncarnateHeavy(q)?0:q.tier==='heavy'?-2:0,Math.max(-1,Math.min(1,(anchor.x-225)/225)),q.kind==='regeneration'?.30:q.kind==='ark-charge'?.40:.87,1);const h=q.kind==='regeneration'&&q.repeat?{status:'none',pattern:[]}:requestMachineHaptic(type);cv.dataset.machineHapticStatus=h.status;cv.dataset.machineHapticPattern=JSON.stringify(h.pattern);};
const duration=q=>q.kind==='generator'?1900:q.kind==='storm'||q.kind==='sacrifice'?1750:q.kind==='regeneration'?900:1380;
function stableEvent(e){return machineCueStamp(e);}
export default function Fleet3DAbilityEffects({battle,fx}){
 const ref=useRef(null),state=useRef({battle,fx});state.current={battle,fx};
 useEffect(()=>{
  const cv=ref.current,root=cv?.closest('.f3d-original-arena');if(!root)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;const dpr=Math.min(1.75,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');if(!c)return;const layer=document.createElement("canvas");layer.width=cv.width;layer.height=cv.height;const lc=layer.getContext("2d");
  MACHINE_VFX_ASSETS.forEach(resources.getImage);primeMotherHeavyAudio();const arm=()=>{try{initAudio();}catch{}};
  root.addEventListener('pointerdown',arm,{passive:true});root.addEventListener('keydown',arm,{passive:true});
  let frame,last=0,token=null,active=[],mounted=false;const seen=new Set(),publicStatus=new Map();
  const enqueue=(q,b,stamp,delay=0)=>{
   if(q?.kind!=='generator')return;const own=b?.sides?.[q.who],m=own?.ships?.[0];if(!isIncarnateHeavy(q)&&!q.model?.startsWith('PB-')&&!hasOfficialMachineModel('mother',m?.id,m?.rarita||own?.motherCardRarity))return;const g=geometry(root,b,q,state.current.fx?.weaponShots);if(!g)return;
   active.push({q,started:stamp+delay,g,lastGeom:stamp,launched:false,contact:false});
  };
  const add=(events,b,now,machineStart=0)=>{const fresh=[];for(const e of events||[]){const k=stableEvent(e);if(seen.has(k))continue;seen.add(k);fresh.push(e);}for(const q of fleet3DCues(fresh,b))enqueue(q,b,now,(q.kind==='generator'||q.kind==='relay'?machineStart:0)+(q.kind==='relay'?160:0));if(seen.size>350)for(const k of Array.from(seen).slice(0,100))seen.delete(k);};
  // First frame observes already-rendered battle history without replaying
  // old effects. The live resolution payload and new immediate events still play.
  const draw=now=>{frame=requestAnimationFrame(draw);if(now-last<34)return;last=now;
   const {battle:b,fx:f}=state.current;if(!b)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
   if(!mounted){mounted=true;for(const e of b.log||[])seen.add(stableEvent(e));for(const w of ['A','B']){const side=b.sides?.[w];for(const u of side?.escorts||[]){publicStatus.set(w+'|'+u.id+'|charge',u.supportCharge||0);if(u.regenerationPulse?.tick)publicStatus.set(w+'|'+u.id+'|regen',u.regenerationPulse.tick);}}}
   if(f&&f.nonce!==token){token=f.nonce;add(f.events,b,Number.isFinite(f.startedAt)?f.startedAt:now,Math.max(0,f.machineStartAt||0));
    for(const w of ['A','B'])if(f.weaponShots?.some(s=>s.who===w&&s.fires))for(const u of livingSkillSupports(b.sides?.[w],'weapon-double',b.ply))enqueue(localCue('R01',w,u,'binaria'),b,now,140);
   }
   add((b.log||[]).slice(-30).filter(e=>e.kind?.startsWith('support-')&&(e.ply==null||e.ply>=b.ply-1)),b,now);
   active=active.filter(x=>now<x.started+duration(x.q));cv.dataset.machineEffects=active.map(x=>x.q.kind+':'+x.q.model).join(',');cv.dataset.machineProgress=active.filter(x=>now>=x.started).map(x=>x.q.who+':'+x.q.kind+':'+Math.max(0,Math.min(1,(now-x.started)/duration(x.q))).toFixed(3)).join(',');cv.dataset.supportEffects=active.filter(x=>x.q.kind!=='generator').map(x=>x.q.kind).join(',');cv.dataset.supportEffectSides=active.map(x=>x.q.who+':'+x.q.kind).join(',');
   const drawnOrnaments=[];
   for(const item of active){if(now<item.started)continue;const q=item.q,t=(now-item.started)/duration(q);
    if(now-item.lastGeom>(q.kind==='generator'?30:140)){const g=geometry(root,b,q,f?.weaponShots);if(g)item.g=g;item.lastGeom=now;}
    const g=item.g;if(!g)continue;
    // The normal fictional Mother effect must never use a guessed hull position.
    const incarnate=isIncarnateHeavy(q);if(q.kind==='generator'&&!(incarnate?incarnateSource(g):g.source.emissionPoints?.length))continue;
    if(!item.launched){item.launched=true;play(cv,q,q.kind==='generator'?'launch':q.kind==='ark-charge'?'charge':'ability',g.source);}
    if(!item.contact&&t>=(incarnate?INCARNATE_CONTACT:.66)&&(q.kind==='generator'||q.kind==='sacrifice'||q.kind==='storm'||q.kind==='ark')){item.contact=true;const target=g.targets.find(x=>x.actual)||g.targets[0]||g.attempted;if(target)play(cv,q,q.blocked?'block':'contact',target);
     if(incarnate&&!q.blocked&&!reduced){for(const b of g.targets.filter(x=>x.actual)){const node=b.publicOrnamentNode?.querySelector('.fleet25d-body img')||b.publicOrnamentNode?.querySelector('canvas,img')||b.publicOrnamentNode;if(node&&node.animate){const dx=b.x-g.source.x,dy=b.y-g.source.y,len=Math.max(1,Math.hypot(dx,dy)),x=dx/len*7,y=dy/len*7;node.animate([{translate:'0px 0px'},{translate:x+'px '+y+'px',offset:.19},{translate:(-x*.3)+'px '+(-y*.3)+'px',offset:.42},{translate:'0px 0px'}],{duration:280,easing:'ease-out'});}}}
    }
    if(incarnate){cv.dataset.incarnateContact=String(item.contact);cv.dataset.incarnateModel=q.model;cv.dataset.incarnateSource=JSON.stringify({who:q.who,point:incarnateSource(g),blocked:q.blocked});}
    if(q.kind==="generator"&&g.source.emissionPoints?.length){
     cv.dataset.emissionSource=JSON.stringify({who:q.who,model:q.model,element:q.element,visualKey:motherVisualKey(q.model,q.element),points:g.source.emissionPoints.map(p=>[p.x,p.y]),occluded:!!g.source.emissionMask});
    }
    if(!incarnate&&q.kind==="generator"&&g.source.emissionMask&&lc){
     lc.setTransform(dpr,0,0,dpr,0,0);lc.clearRect(0,0,W,H);
     drawMachineAbility(lc,q,g,reduced?.65:t,resources);
     const mask=g.source.emissionMask;lc.save();lc.globalCompositeOperation="destination-out";
     lc.drawImage(mask.canvas,mask.box.x-mask.box.w/2,mask.box.y-mask.box.h/2,mask.box.w,mask.box.h);lc.restore();
     c.drawImage(layer,0,0,W,H);
     }else {
     const stillFrame=(q.kind==='sacrifice' && !g.targets.length) ? 0.22 : 0.65;
     drawMachineAbility(c,q,g,incarnate?t:reduced?stillFrame:t,resources,{reduced:incarnate&&reduced});
    }
    const ornament=null;
    if(ornament)drawnOrnaments.push(q.who+':'+ornament);
   }
   cv.dataset.machineAuthoredDecor=drawnOrnaments.join(',');
  };frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);root.removeEventListener('pointerdown',arm);root.removeEventListener('keydown',arm);};
 },[]);
 return <canvas ref={ref} className="fleet3d-ability-canvas" aria-hidden="true"/>;
}