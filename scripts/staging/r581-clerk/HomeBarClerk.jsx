import React,{useEffect,useRef} from 'react';
import {ClerkMotion,paintClerk,WIDTH,HEIGHT,FLOOR} from './home-bar-r34/motion.mjs';
import data from './home-bar-r34/native-motion.json';
import foreground from './home-bar-r34/bar-foreground.webp';
import portrait from './home-bar-r34/portrait.webp';
import './HomeBarClerk.css';
import {paintRegionalUniform} from './RegionalUniform.mjs';
const atlasPaths=Object.entries(import.meta.glob('./home-bar-r34/atlas-*.webp',{eager:true,query:'?url',import:'default'})).sort(([a],[b])=>a.localeCompare(b)).map(([,v])=>v);
let decoded;function load(){if(!decoded)decoded=Promise.all(atlasPaths.map(src=>{const im=new Image();im.src=src;return im.decode().then(()=>im)})).catch(()=>{decoded=null;return null});return decoded;}
const line='Come posso aiutarti?';
export default function HomeBarClerk({stop,overlay,canTalk,regional=null,parkBounds=null}){
 // This component survives the inventory refreshes. The only event which
 // requests another arrival is a new department; neither balance polling nor
 // resize, focus, visibility or menu overlays can reset the arrived clerk.
 const canvas=useRef(null),hit=useRef(null),bubble=useRef(null),motion=useRef(null),target=useRef(stop),covered=useRef(!!overlay),greeted=useRef(false),until=useRef(0),wakeRef=useRef(null),talkGuard=useRef(canTalk),destination=useRef(parkBounds);
 if(!motion.current)motion.current=new ClerkMotion(data,stop);
 target.current=stop;covered.current=!!overlay;talkGuard.current=canTalk;destination.current=parkBounds;
 useEffect(()=>{motion.current.setTarget(stop);wakeRef.current?.()},[stop,overlay]);
 useEffect(()=>{
  let disposed=false,raf=0,last=null,images=null,lastKey='',lastLeft=null,lastWidth=null,stable=0,hideTimer=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function showBubble(now,state,allowed){
   if(!bubble.current)return;
   bubble.current.style.left=state.x/WIDTH*100+'%';
   bubble.current.style.top=(FLOOR-data.floorInTile*data.scale+5)/HEIGHT*100+'%';
   bubble.current.hidden=!(state.ready&&allowed&&now<until.current);
   clearTimeout(hideTimer);
   if(!bubble.current.hidden)hideTimer=setTimeout(()=>{if(bubble.current)bubble.current.hidden=true},Math.max(0,until.current-now));
  }
  function request(){if(!disposed&&!raf&&images&&!document.hidden)raf=requestAnimationFrame(render)}
  function render(now){
   raf=0;if(disposed||!images||!canvas.current)return;
   const controller=motion.current;controller.setTarget(target.current);
   const world=canvas.current.parentElement,viewport=world?.closest('.market-walk');if(!world||!viewport)return;
   const r=world.getBoundingClientRect(),v=viewport.getBoundingClientRect(),left=(v.left-r.left)/Math.max(1,r.width)*WIDTH,right=(v.right-r.left)/Math.max(1,r.width)*WIDTH;
   // Do not cap the time to 100ms: dropping render frames must never extend
   // the walking duration on a busy GPU / slow Android phone.
   const elapsed=last===null?0:Math.max(0,now-last);last=now;
   if(lastLeft!==null&&Math.abs(left-lastLeft)<.75&&Math.abs((right-left)-lastWidth)<.75)stable+=elapsed;else stable=0;
   lastLeft=left;lastWidth=right-left;
   const allowed=!covered.current&&!document.hidden,canSpeak=talkGuard.current?.()!==false;
   const previousPhase=controller.phase;
   // MarketWalk supplies the final rail geometry from its selected station.
   // Measured geometry is used only to detect departure and transition settling.
   // A slow frame can never capture an intermediate park coordinate.
   const wanted=destination.current||{left,right};
   const nearFinal=Math.abs(left-wanted.left)<6&&Math.abs(right-wanted.right)<6;
   const rail=world.parentElement,railMoving=rail?.getAnimations?.().some(a=>a.playState==='running')||false;
   const settled=stable>=120&&canSpeak&&(nearFinal||(!railMoving&&stable>=280));
   if(reduced.matches&&settled)controller.resetStill(target.current,wanted.left,wanted.right);
   else if(allowed)controller.observe(left,right,elapsed,settled,wanted);
   const state=controller.advance(allowed&&!reduced.matches&&previousPhase===controller.phase?elapsed:0);
   const key=state.frame+':'+state.x.toFixed(3)+':'+state.target+':'+state.ready+':'+state.visible+':'+state.phase;
   if(key!==lastKey){paintClerk(canvas.current,hit.current,images,data,state);if(regional&&state.visible)paintRegionalUniform(canvas.current,regional.city);lastKey=key;}
   if(state.ready&&allowed&&canSpeak&&!greeted.current){greeted.current=true;until.current=now+3200;}
   showBubble(now,state,allowed);
   // One arriving walk, one stop, then no animation frames at all. The
   // ResizeObserver only lets a resting clerk adjust to a genuine new viewport.
   const sleeping=state.ready&&settled;
   canvas.current.dataset.r58Clock='wall-time';canvas.current.dataset.r581Park='destination';canvas.current.dataset.r58Sleeping=String(sleeping);
   if(allowed&&!sleeping)request();
   else last=null;
  }
  function wake(){if(disposed)return;if(!raf){last=null;stable=0;}request()}
  function visibility(){if(document.hidden){cancelAnimationFrame(raf);raf=0;last=null;if(bubble.current)bubble.current.hidden=true;}else wake()}
  wakeRef.current=wake;
  const viewport=canvas.current?.closest('.market-walk');
  const watch=new ResizeObserver(wake);if(viewport)watch.observe(viewport);
  load().then(imgs=>{if(disposed||!imgs)return;images=imgs;wake()});
  document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',wake);
  return()=>{disposed=true;wakeRef.current=null;watch.disconnect();cancelAnimationFrame(raf);clearTimeout(hideTimer);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',wake)};
 },[]);
 const talk=e=>{e.stopPropagation();if(covered.current||!motion.current.view().ready||talkGuard.current?.()===false)return;greeted.current=true;until.current=performance.now()+3200;if(bubble.current)bubble.current.hidden=false;wakeRef.current?.()};

 return <><canvas ref={canvas} className="home-bar-clerk-r34" aria-label={regional?'Commessa del mercato dietro il bancone':'Lia, commessa dietro il bancone'} role="img"/><img className={'home-bar-foreground-r34'+(regional?' regional-bar-mask-r55':'')} src={regional?.panorama||foreground} style={regional?{maskImage:'url('+foreground+')',WebkitMaskImage:'url('+foreground+')'}:undefined} aria-hidden="true" alt="" draggable="false"/><button type="button" className="home-bar-clerk-hit-r34" ref={hit} aria-label={regional?'Parla con la commessa':'Parla con Lia, la commessa'} tabIndex={-1} onClick={talk}/><span ref={bubble} className="home-bar-greeting-r48" role="status" aria-live="polite" hidden>{line}</span></>;
}
