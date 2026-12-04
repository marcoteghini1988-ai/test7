import React,{useEffect,useRef} from 'react';
import {fleet3DCues,opponentSide,machineCueStamp,SUPPORT_SKILL_BY_MODEL} from './fleet3dAbilityCues.js';
import {livingSkillSupports} from './fleetNext/supportAbilities.js';
import {waterHidden} from './fleetNext/counterElementalEffects.js';
import {drawMachineAbility,MACHINE_VFX_ASSETS} from './overhaul/machineVfx.js';
import {requestMachineHaptic} from './overhaul/machineAudio.js';
import {playSound,initAudio} from './audio.js';
import './Fleet3DAbilityEffects.css';
const W=450,H=800;
const assetCache=new Map();
const resources={getImage(url){if(!assetCache.has(url)){const im=new Image();im.decoding='async';im.src=url;assetCache.set(url,im);}const im=assetCache.get(url);return im.complete&&im.naturalWidth>0?im:null;}};
function bounds(root,el){if(!el)return null;const b=root.getBoundingClientRect(),r=el.getBoundingClientRect();if(!b.width||!b.height||!r.width||!r.height)return null;return {x:(r.left+r.width/2-b.left)*W/b.width,y:(r.top+r.height/2-b.top)*H/b.height,w:r.width*W/b.width,h:r.height*H/b.height};}
const fleet=(root,w)=>root.querySelector('[data-fleet-side="'+w+'"]');
const measureHull=(root,el)=>bounds(root,el?.querySelector('.fleet3d-model-slot,.fleet-3d-model-slot,.f3d-escort-hull,.fleet-ship-img')||el);
const mother=(root,w)=>measureHull(root,fleet(root,w)?.querySelector('.official-mother'));
const elementById=(els,id)=>Array.from(els||[]).find(e=>e.dataset.combatId===id);
const validSide=w=>w==='A'||w==='B';
const other=opponentSide;
function unit(root,w,kind,id,slot){
 if(kind==='part'||kind==='mother')return mother(root,w);
 const f=fleet(root,w);
 return measureHull(root,elementById(f?.querySelectorAll('[data-combat-kind="'+kind+'"]'),id)||
  (Number.isInteger(slot)?f?.querySelector('.live-'+kind+'--'+slot):null));
}
function support(root,battle,q){
 const es=battle?.sides?.[q.who]?.escorts||[];
 const models=es.filter(e=>e.id===q.supportId||e.catalogSupportId===q.supportId||e.shipModelId===q.model||(e.supportSkillIds||[e.supportSkillId]).includes(q.skill));
 let slot=Number.isInteger(q.slot)?q.slot:null;
 if(slot==null){const death=['last-guard','phoenix','storm','sacrifice'].includes(q.kind);slot=(death?models.find(e=>!e.hp||e.destroyed):models.find(e=>e.hp>0&&!e.destroyed))?.slot??models[0]?.slot;}
 // Never show a support ability from the mother when the support is missing.
 if(!Number.isInteger(slot))return null;
 const anchor=fleet(root,q.who)?.querySelector('.live-escort--'+slot);return measureHull(root,anchor)||bounds(root,anchor);
}
const counterSlots=(root,w)=>[1,2].map(i=>root.querySelector('[data-fleet-card-slot="'+w+'-'+i+'"]')).filter(el=>el&&(!el.dataset.cardId||el.classList.contains('live-slot--covered'))).map(el=>bounds(root,el)).filter(Boolean);
function geometry(root,battle,q,shots){
 const w=q.who;if(!validSide(w))return null;
 const foe=q.targetWho||other(w),m=mother(root,w),a=q.kind==='generator'?m:support(root,battle,q),targets=[];
 if(!a||!m)return null;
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
  case 'sacrifice':push(mother(root,foe),{actual:q.amount>0});break;
  case 'storm':if(q.clearedCharacter)push(bounds(root,root.querySelector('[data-fleet-card-slot="'+foe+'-0"]')));
   if(q.clearedAttacks)for(const el of Array.from(root.querySelectorAll('[data-weapon-actor="'+foe+'"]')).slice(0,q.clearedAttacks))push(bounds(root,el));break;
  case 'ark':case 'poison-tick':{
   const opp=battle?.sides?.[foe];if(opp?.ships?.[0]?.hp>0||q.kind==='ark')push(mother(root,foe),{actual:q.amount>0});
   for(const u of opp?.escorts||[]){if(u.destroyed||u.hp<=0||waterHidden(opp,u,battle.ply))continue;push(target(foe,'escort',u.id,u.slot),{actual:false});}break;}
 }
 return {owner:w,source:a,mother:m,targets,attempted};
}
const localCue=(model,w,unit,kind,extra={})=>({kind,model,who:w,targetWho:other(w),slot:unit.slot,skill:SUPPORT_SKILL_BY_MODEL[model],...extra});
const soundType=(q,phase)=>'machine-'+(q.kind==='generator'?'mother':'support')+'-'+q.model+'-'+phase;
const play=(cv,q,phase,anchor)=>{if(document.visibilityState!=='visible')return;const type=soundType(q,phase);playSound(type,q.tier==='heavy'?-2:0,Math.max(-1,Math.min(1,(anchor.x-225)/225)),q.kind==='regeneration'?.30:q.kind==='ark-charge'?.40:.87,1);const h=q.kind==='regeneration'&&q.repeat?{status:'none',pattern:[]}:requestMachineHaptic(type);cv.dataset.machineHapticStatus=h.status;cv.dataset.machineHapticPattern=JSON.stringify(h.pattern);};
const duration=q=>q.kind==='generator'?1900:q.kind==='storm'||q.kind==='sacrifice'?1750:q.kind==='regeneration'?900:1380;
function stableEvent(e){return machineCueStamp(e);}
export default function Fleet3DAbilityEffects({battle,fx}){
 const ref=useRef(null),state=useRef({battle,fx});state.current={battle,fx};
 useEffect(()=>{
  const cv=ref.current,root=cv?.closest('.f3d-original-arena');if(!root)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;const dpr=Math.min(1.75,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');if(!c)return;
  MACHINE_VFX_ASSETS.forEach(resources.getImage);const arm=()=>{try{initAudio();}catch{}};
  root.addEventListener('pointerdown',arm,{passive:true});root.addEventListener('keydown',arm,{passive:true});
  let frame,last=0,token=null,active=[],mounted=false;const seen=new Set(),publicStatus=new Map();
  const enqueue=(q,b,stamp,delay=0)=>{
   if(!q?.model)return;const g=geometry(root,b,q,state.current.fx?.weaponShots);if(!g)return;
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
   for(const w of ['A','B']){
    if(b.phase!=='playing')continue;const side=b.sides?.[w];if(!side)continue;
    for(const u of livingSkillSupports(side,'regeneration',b.ply)){
     const pulse=u.regenerationPulse;if(!pulse||!pulse.hp||pulse.ply!==b.ply||b.turn!==other(w))continue;
     const key=w+'|'+u.id+'|regen';if(publicStatus.get(key)!==pulse.tick){if(publicStatus.has(key)||!mounted||pulse.hp>0)enqueue(localCue('N00',w,u,'regeneration',{amount:pulse.hp,repeat:publicStatus.has(key)}),b,now);publicStatus.set(key,pulse.tick);}
    }
    for(const u of livingSkillSupports(side,'capacitor',b.ply)){const key=w+'|'+u.id+'|charge',n=u.supportCharge||0,old=publicStatus.get(key);if(n>0&&n!==old)enqueue(localCue('L04',w,u,'ark-charge',{amount:n}),b,now);publicStatus.set(key,n);}
    for(const u of livingSkillSupports(side,'trap-silence',b.ply)){const q=localCue('C02',w,u,'trap-seal',{persistent:true});const g=geometry(root,b,q);if(g)drawMachineAbility(c,q,g,(now%3000)/3000,resources);}
    if(b.terrain?.id)for(const u of livingSkillSupports(side,'terrain-immunity',b.ply)){const q=localCue('E01',w,u,'nebula',{persistent:true});const g=geometry(root,b,q);if(g)drawMachineAbility(c,q,g,(now%3000)/3000,resources);}
    if(b.turn===other(w))for(const u of livingSkillSupports(side,'reactive-poison',b.ply)){if(u.poisonReadyPly!==b.ply)continue;const q=localCue('L02',w,u,'poison-tick',{persistent:true});const g=geometry(root,b,q);if(g)drawMachineAbility(c,q,g,(now%2500)/2500,resources);}
   }
   active=active.filter(x=>now<x.started+duration(x.q));cv.dataset.machineEffects=active.map(x=>x.q.kind+':'+x.q.model).join(',');cv.dataset.machineProgress=active.filter(x=>now>=x.started).map(x=>x.q.who+':'+x.q.kind+':'+Math.max(0,Math.min(1,(now-x.started)/duration(x.q))).toFixed(3)).join(',');cv.dataset.supportEffects=active.filter(x=>x.q.kind!=='generator').map(x=>x.q.kind).join(',');cv.dataset.supportEffectSides=active.map(x=>x.q.who+':'+x.q.kind).join(',');
   for(const item of active){if(now<item.started)continue;const q=item.q,t=(now-item.started)/duration(q);
    if(now-item.lastGeom>140){const g=geometry(root,b,q,f?.weaponShots);if(g)item.g=g;item.lastGeom=now;}
    const g=item.g;if(!g)continue;
    if(!item.launched){item.launched=true;play(cv,q,q.kind==='generator'?'launch':q.kind==='ark-charge'?'charge':'ability',g.source);}
    if(!item.contact&&t>.66&&(q.kind==='generator'||q.kind==='sacrifice'||q.kind==='storm'||q.kind==='ark')){item.contact=true;const target=g.targets.find(x=>x.actual)||g.targets[0]||g.attempted;if(target)play(cv,q,q.blocked?'block':'contact',target);}
    drawMachineAbility(c,q,g,reduced?.65:t,resources);
   }
  };frame=requestAnimationFrame(draw);return()=>{cancelAnimationFrame(frame);root.removeEventListener('pointerdown',arm);root.removeEventListener('keydown',arm);};
 },[]);
 return <canvas ref={ref} className="fleet3d-ability-canvas" aria-hidden="true"/>;
}
