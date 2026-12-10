import {drawCounterDecorativeArt} from './overhaul/authoredCounterArt.js';
import {COUNTER_UNIFIED_ASSETS,drawCounterUnified,unifiedCounterSoundType,unifiedCounterPitch,requestUnifiedCounterHaptic} from './overhaul/counterUnifiedPresentation.js';
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {counterFamilyFromId,COUNTER_FAMILIES,otherSide} from './counterBattleVisuals.js';
import {FleetPileCardFace} from './FleetDeckPiles.jsx';
import {projectFleetSlots} from './fleetNext/battlePresentation.js';
import {card,cardPreviewFacePath} from './fleetNext/rules.js';
import {getCardTextLocale} from './cardTextLocale.js';
import {cardTextName} from './cardTextPresentation.js';
import {drawCounterVfxA,drawFrozenCounterSlot,COUNTER_VFX_A_ASSETS} from './counterVfxA.js';
import {drawCounterVfxGeneric} from './counterVfxGeneric.js';
import {drawCounterVfxB,COUNTER_VFX_B_ASSETS} from './counterVfxB.js';
import {playSound} from './audio.js';
import './CounterBattleEffects.css';

// Real hulls/cards and their DOM position are the authoritative visual anchors.
// Canvas receives the same 450×800 perspective coordinate system for every effect.
const W=450,H=800;
const cache=new Map();
function getImage(url){
 if(!url||typeof Image==='undefined')return null;
 if(!cache.has(url)){const im=new Image();cache.set(url,im);im.decoding='async';im.src=url;}
 const im=cache.get(url);return im.complete&&im.naturalWidth>0?im:null;
}
const assets=COUNTER_UNIFIED_ASSETS;
function preload(){for(const url of assets)getImage(url);}
const resources={getImage};

function measure(root,side,element,{hull=false}={}){
 if(!element)return null;
 const base=root.getBoundingClientRect();
 if(!base.width||!base.height)return null;
 const artElement=element.querySelector?.('.f3d-escort-hull,.fleet-ship-img image');
 const actual=hull&&artElement?artElement:element,r=actual.getBoundingClientRect();
 if(!r.width||!r.height)return null;
 const art=artElement?.getAttribute('src')||artElement?.getAttribute('href')||
  artElement?.getAttribute('xlink:href')||element.querySelector?.('img')?.getAttribute('src')||null;
 if(art)getImage(art);
 return {x:(r.left+r.width/2-base.left)*W/base.width,y:(r.top+r.height/2-base.top)*H/base.height,
  w:r.width*W/base.width,h:r.height*H/base.height,art};
}
const fallback=side=>({x:225,y:side==='A'?525:265,w:115,h:90,art:null});
function geometry(root,event){
 const owner=event.who||'A',side=event.family==='D19'&&event.phase==='release'?otherSide(owner):event.phase==='activate'&&['D12','D13','D19','D22','D25'].includes(event.family)?otherSide(owner):(event.targetWho||owner);
 const fleetFor=who=>root.querySelector('[data-fleet-side="'+who+'"]');
 const fleet=fleetFor(side),sourceFleet=fleetFor(owner);
 const unitAnchor=(who,kind,id,slot)=>{
  const f=fleetFor(who),target=kind==='escort'?Array.from(f?.querySelectorAll('[data-combat-kind="escort"]')||[])
   .find(el=>el.dataset.combatId===id)||f?.querySelector('.live-escort--'+slot):f?.querySelector('.official-mother');
  return measure(root,who,target,{hull:true})||fallback(who);
 };
 const berthAnchor=(who,i)=>measure(root,who,root.querySelector('[data-weapon-actor="'+who+'"][data-weapon-slot="'+i+'"]'))
  ||measure(root,who,root.querySelector(who==='A'?'[data-fleet-weapon-slot="'+i+'"]':'[data-fleet-enemy-weapon-slot="'+i+'"]'))
  ||measure(root,who,root.querySelector('[data-fleet-card-slot="'+who+'-'+(3+i)+'"]'));
 const slotIndex=Number.isInteger(event.targetSlot)?event.targetSlot:Number.isInteger(event.slot)?event.slot:0;
 const ordinaryShip=unitAnchor(side,event.targetKind,event.targetId,event.targetSlot);
 const weapon=berthAnchor(side,slotIndex)||ordinaryShip;
 const struck=event.family==='D01'&&event.phase==='prevent'?unitAnchor(side,event.struckTargetKind||event.targetKind,event.struckTargetId||event.targetId,event.struckTargetSlot??event.targetSlot):ordinaryShip;
 const healTarget=event.family==='D01'&&event.phase==='prevent'&&event.actualHealing>0?unitAnchor(side,event.targetKind,event.targetId,event.targetSlot):null;
 const ship=event.targetKind==='robot'&&event.family==='T17'?weapon:struck;
 let origin=measure(root,owner,sourceFleet?.querySelector('.official-mother'),{hull:true})||fallback(owner);
 if(event.family==='T17'&&Number.isInteger(event.sourceSlot)&&event.sourceSlot>0)
  origin=measure(root,owner,root.querySelector('[data-fleet-card-slot="'+owner+'-'+event.sourceSlot+'"]'))||origin;
 const partnerWeapon=event.family==='D25'?berthAnchor(side,Number.isInteger(event.comboPartnerSlot)?event.comboPartnerSlot:1-slotIndex):null;
 const slots=[1,2].map(i=>{
  const el=root.querySelector('[data-fleet-card-slot="'+side+'-'+i+'"]'),r=measure(root,side,el);
  return r?{...r,index:i,covered:el.classList.contains('live-slot--covered')}:null;
 }).filter(Boolean);
 const component=measure(root,side,root.querySelector('.f3d-vital-strip--'+side+' [data-counter-component="command"]'))||ship;
 const fleetUnits=Array.from(fleet?.querySelectorAll('.official-mother,[data-combat-kind="escort"]')||[])
  .map(el=>{const pos=measure(root,side,el,{hull:true});return pos?{...pos,id:el.dataset.combatId,kind:el.classList.contains('official-mother')?'part':'escort',slot:Number(el.dataset.combatSlot)}:null;}).filter(Boolean);
 const allSlots=Array.from(root.querySelectorAll('[data-fleet-card-slot^="'+side+'-"]')).map(el=>measure(root,side,el)).filter(Boolean);
 const terrain=event.family==='D19'?measure(root,side,root.querySelector(event.terrainCardId?'[data-slot-role="terrain"]':'[data-slot-role="terrain"][data-terrain-active="true"]')):null;
 const handName=event.family==='T19'&&owner==='A'&&event.targetId?cardTextName(card(event.targetId)):null;
 const handCard=handName&&Array.from(root.querySelectorAll('.live-special-hand [data-fleet-hand-index]')).find(el=>el.title.split(' · ')[0]===handName);
 const handReceiver=handCard?measure(root,owner,handCard):null;
 const copyOrigin=event.family==='T19'?measure(root,owner,root.querySelector('[data-fleet-card-slot="'+owner+'-2"]')):null;
 const characterSlot=event.cancelCategory==='character'?measure(root,side,root.querySelector('[data-fleet-card-slot="'+side+'-0"]')):null;
 const searchDeck=event.family==='T07'?(side==='A'?measure(root,side,root.querySelector('.fleet-card-pile--draw')):{x:W*.82,y:H*.15}):null;
 const strategySlot=event.cancelCategory==='strategy'?{x:W/2,y:side==='A'?H*.57:H*.34}:null;
 return {searchDeck,strategySlot,strategyLabel:getCardTextLocale()==='it'?'STRATEGIA':'STRATEGY',handReceiver,copyOrigin,characterSlot,characterLabel:getCardTextLocale()==='it'?'PERSONAGGIO':'CHARACTER',ship,origin,weapon,healTarget,partnerWeapon,slots,allSlots,side,owner,component,fleetUnits,terrain,arena:{w:W,h:H}};
}
const asId=e=>e.family+'-'+e.phase+'-'+e.action;
const isA=id=>['D06','D07','D08','D09','D10'].includes(id);
const draw=(ctx,e,g,t)=>drawCounterUnified(ctx,e,g,t,resources,{allowStaged:true});

function CanvasScene({event,persistent=false,onGeometry}){
 const ref=useRef(null),gref=useRef(null),eventRef=useRef(event),rootRef=useRef(null);
 eventRef.current=event;
 useLayoutEffect(()=>{
  const canvas=ref.current,root=canvas?.closest('.f3d-original-arena');
  if(!canvas||!root)return;rootRef.current=root;
  const remeasure=()=>{const g=geometry(root,event);gref.current=g;onGeometry?.(g);};
  remeasure();const resize=typeof ResizeObserver==='function'?new ResizeObserver(remeasure):null;resize?.observe(root);
  return ()=>resize?.disconnect();
 },[event.who,event.targetWho,event.targetKind,event.targetId,event.targetSlot,event.actualSlot]);
 useEffect(()=>{
  const canvas=ref.current;if(!canvas)return;
  preload();const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
  const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
  canvas.width=W*dpr;canvas.height=H*dpr;
  const start=performance.now(),duration=event.duration||1600;
  let id,stopped=false,lastFrame=0,lastMeasure=0;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function frame(now){
   if(stopped)return;
   if(persistent&&now-lastFrame<30){id=requestAnimationFrame(frame);return;}
   lastFrame=now;
   if(rootRef.current&&now-lastMeasure>85){gref.current=geometry(rootRef.current,eventRef.current);lastMeasure=now;}
   const g=gref.current;
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
   if(g){
    const progress=persistent?((now-start)%4200)/4200:Math.min(1,Math.max(0,(now-start)/duration));
    const shown={...eventRef.current,elapsedMs:now-start,persistent};
    ctx.save();
    try{draw(ctx,shown,g,reduced ? .58 : progress);}
    finally{ctx.restore();}
    // Isolate the decorative motif from every existing effect's transforms and blending.
    const visible=drawCounterDecorativeArt(ctx,shown,g,reduced ? .58 : progress,resources);
    if(visible&&canvas.dataset.counterAuthoredDecor!=='true')canvas.dataset.counterAuthoredDecor='true';
    else if(!visible&&canvas.dataset.counterAuthoredDecor)delete canvas.dataset.counterAuthoredDecor;
   }
   if(persistent||now-start<duration+80)id=requestAnimationFrame(frame);
  }
  id=requestAnimationFrame(frame);
  return ()=>{stopped=true;cancelAnimationFrame(id);};
 },[event.family,event.phase,event.action,event.who,event.targetId,event.targetSlot,event.duration,persistent]);
 return <canvas ref={ref} className={'counter-real-canvas'+(persistent?' counter-real-persistent':'')}
  data-counter-scene={asId(event)} aria-hidden="true"/>;
}
function RevealedFace({event,g}){
 if(event.family!=='D12'||event.phase!=='reveal'||!g)return null;
 const id=event.revealedCardId||event.discoveredCardId;
 if(!id)return null;
 const slot=g.slots.find(s=>s.index===event.actualSlot)||g.slots.find(s=>s.covered);
 if(!slot)return null;
 return <div className="counter-revealed-face" style={{left:(slot.x-slot.w/2)/W*100+'%',top:(slot.y-slot.h/2)/H*100+'%',width:slot.w/W*100+'%',height:slot.h/H*100+'%'}}
  aria-label={cardTextName(card(id))||id}><FleetPileCardFace id={id}/></div>;
}
function MeasuredScene({event,persistent=false}){
 const [g,setG]=useState(null);
 return <div className={'counter-scene'+(persistent?' counter-residue':'')}
  data-counter-residue-family={persistent?event.family:undefined}
  data-counter-residue-owner={persistent?event.who:undefined}>
  <CanvasScene event={event} persistent={persistent} onGeometry={setG}/>
  {!persistent&&<RevealedFace event={event} g={g}/>}
 </div>;
}
// Use the actual card face from the shared catalog, never a drawn substitute.
// The opposing source is shown only when the authoritative event supplies a
// public attackCardId. Never inspect the enemy hand or a face-down trap.
function CounterActivationCard({event}){
 const source=card(event.cardId),trigger=event.borrowedCardId?card(event.borrowedCardId):event.attackCardId&&event.attackCardId!==event.cardId?card(event.attackCardId):event.terrainCardId?card(event.terrainCardId):null;
 if(!source)return null;
 const reaction=event.phase!=='activate';
 return <div className={'counter-activation-spotlight'+(trigger?' counter-activation-spotlight--pair':'')}
  data-counter-source-card={source.id} role="img" aria-label={'Counter attivata: '+cardTextName(source)}>
  <div className="counter-activation-heading">{reaction?'COUNTER ATTIVATA':'COUNTER GIOCATA'} · {event.who==='B'?'AVVERSARIO':'GIOCATORE'}</div>
  {event.family==='D06'&&event.phase==='apply'&&!trigger&&<div className="counter-activation-context">ATTACCO DELLA MACCHINA MADRE {event.who==='B'?'DEL GIOCATORE':'AVVERSARIA'}</div>}
  {event.family==='D06'&&event.phase==='tick'&&<div className="counter-activation-context">BRUCIATURA · {event.amount} HP</div>}
  <div className="counter-activation-cards">
   {trigger&&<div className="counter-activation-figure" data-trigger-card={trigger.id}><small>{event.borrowedCardId?'FUSIONE DAGLI SCARTI':event.terrainCardId?'TERRENO PRESENTE':event.who==='B'?'CARTA GIOCATORE':'CARTA AVVERSARIA'}</small><div className="counter-activation-front"><FleetPileCardFace id={trigger.id}/></div><b>{cardTextName(trigger)}</b></div>}
   <div className="counter-activation-figure"><small>{reaction?'RISPOSTA COUNTER':'CARTA COUNTER'}</small><div className="counter-activation-front"><FleetPileCardFace id={source.id}/></div><b>{cardTextName(source)}</b></div>
  </div>
 </div>;
}
export default function CounterBattleEffects({fx}){
 const events=(fx?.counterActions||[]).filter(e=>!e.privateTo&&!e.secretReplica&&!e.hidden&&!e.covered),[active,setActive]=useState(-1),[stage,setStage]=useState('card');
 useEffect(()=>{
  for(const e of events){if(e.cardId)getImage(cardPreviewFacePath(e.cardId));if(e.attackCardId)getImage(cardPreviewFacePath(e.attackCardId));if(e.borrowedCardId)getImage(cardPreviewFacePath(e.borrowedCardId));if(e.terrainCardId)getImage(cardPreviewFacePath(e.terrainCardId));}
  setActive(-1);setStage('card');const stamp=fx?.startedAt??performance.now();
  const elapsed=()=>performance.now()-stamp;
  const timers=events.flatMap((event,index)=>[
   window.setTimeout(()=>{setStage(event.revealMs?'card':'effect');setActive(index);},Math.max(0,event.at-elapsed())),
   ...(event.revealMs?[window.setTimeout(()=>setStage('effect'),Math.max(0,event.at+event.revealMs-elapsed()))]:[]),
   window.setTimeout(()=>setActive(current=>current===index?-1:current),Math.max(0,event.at+event.duration-elapsed()))
  ]);return ()=>timers.forEach(window.clearTimeout);
 },[fx?.nonce]);
 const raw=events[active];
 useEffect(()=>{if(raw&&stage==='effect'){const type=unifiedCounterSoundType(raw,{allowStaged:true});if(type)playSound(type,unifiedCounterPitch(raw),0,.7,(raw.effectDuration||raw.duration)/1400);requestUnifiedCounterHaptic(raw,{allowStaged:true});if(raw.action==='peak-absorption'&&raw.actualHealing>0){
   const timer=window.setTimeout(()=>playSound('heal',0,0,.45,1),(raw.effectDuration||raw.duration)*.54);
   return ()=>window.clearTimeout(timer);
  }}},[raw,stage]);
 if(!raw)return null;
 let event=raw;
 if(raw.family==='D12'&&raw.phase==='reveal'&&!Number.isInteger(raw.actualSlot)){
  const owner=raw.targetWho,id=raw.revealedCardId||raw.discoveredCardId,side=fx.resolvedSides?.[owner];
  if(side&&id){const actualSlot=projectFleetSlots(side,[],owner,owner).findIndex(s=>s?.id===id);if(actualSlot>0)event={...raw,actualSlot};}
 }
 return <div key={fx.nonce+':'+active} className="counter-fx-event"
  style={{'--counter-ms':(event.effectDuration||event.duration)+'ms','--counter-reveal-ms':(event.revealMs||0)+'ms'}}
  data-counter-effect={event.family} data-counter-action={event.action} data-counter-phase={event.phase} data-counter-stage={stage}
  data-counter-owner={event.who} data-counter-target-side={event.targetWho} data-counter-target-kind={event.targetKind} data-counter-target-slot={event.targetSlot}
  role="status" aria-label={event.text||event.family+' '+event.action}>
  {stage==='card'?<CounterActivationCard event={event}/>:<MeasuredScene event={{...event,duration:event.effectDuration||event.duration}}/>}
 </div>;
}
// Persistent effects show only public state. Shadow never indicates the secret
// Support before the authoritative intercepted-hit event.
export function CounterResidue({battle}){
 const [ready,setReady]=useState(false);
 useEffect(()=>{preload();const check=()=>{if(assets.every(getImage)){setReady(true);return true;}return false;};
  if(check())return;const timer=setInterval(()=>{if(check())clearInterval(timer);},100);return ()=>clearInterval(timer);},[]);
 const entries=Object.entries(battle?.sides||{}).flatMap(([who,side])=>(side.defenses||[])
  .filter(d=>d.untilPly==null||d.untilPly>battle.ply)
  .map(d=>({d,who,family:counterFamilyFromId(d.id)})))
  .filter(({family})=>['D08','D10','D14','D15'].includes(family));
 return <><span hidden data-counter-vfx-ready={ready?'true':'false'}/>{entries.map(({d,who,family})=><MeasuredScene key={d.source||d.id} persistent
  event={{kind:'counter-effect',family,element:COUNTER_FAMILIES[family],phase:'persistent',action:'persistent',who,targetWho:who,
   targetSlot:d.targetSlot,targetId:d.targetId??d.counterTargetId,targetKind:d.targetKind??d.counterTargetKind,
   remainingHp:d.remainingHp??d.wallHp,maxHp:d.wallMaxHp??d.maxHp??500}}/>)}</>;
}
export function CounterIceSlot(){
 const ref=useRef(null);
 useEffect(()=>{
  const cv=ref.current;if(!cv)return;
  const ctx=cv.getContext('2d');if(!ctx)return;
  const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1)),w=80,h=96;
  cv.width=w*dpr;cv.height=h*dpr;preload();
  const start=performance.now();let id,stop=false;
  function loop(now){if(stop)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.save();
   try{drawFrozenCounterSlot(ctx,w,h,((now-start)%4000)/4000,resources);}finally{ctx.restore();}
   id=requestAnimationFrame(loop);
  }
  id=requestAnimationFrame(loop);return ()=>{stop=true;cancelAnimationFrame(id);};
 },[]);
 return <canvas ref={ref} className="counter-ice-slot" aria-label="Slot congelato"/>;
}
