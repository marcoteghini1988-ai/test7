import React,{useEffect,useRef} from 'react';
import {ClerkMotion,paintClerk,WIDTH,HEIGHT,FLOOR} from './home-bar-r34/motion.mjs';
import data from './home-bar-r34/native-motion.json';
import foreground from './home-bar-r34/bar-foreground.webp';
import portrait from './home-bar-r34/portrait.webp';
import './HomeBarClerk.css';
const atlasPaths=Object.entries(import.meta.glob('./home-bar-r34/atlas-*.webp',{eager:true,query:'?url',import:'default'})).sort(([a],[b])=>a.localeCompare(b)).map(([,v])=>v);
let decoded;function load(){if(!decoded)decoded=Promise.all(atlasPaths.map(src=>{const im=new Image();im.src=src;return im.decode().then(()=>im)})).catch(()=>{decoded=null;return null});return decoded;}
const line='Come posso aiutarti?';
export default function HomeBarClerk({stop,overlay,canTalk}){
 const canvas=useRef(null),hit=useRef(null),bubble=useRef(null),motion=useRef(null),target=useRef(stop),covered=useRef(!!overlay),greeted=useRef(false),until=useRef(0);
 if(!motion.current)motion.current=new ClerkMotion(data,stop);target.current=stop;covered.current=!!overlay;
 useEffect(()=>{motion.current.setTarget(stop)},[stop]);
 useEffect(()=>{
  let disposed=false,raf=0,last=null,images=null,lastKey='',lastLeft=null,lastWidth=null,stable=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function render(now){
   if(disposed||!images||!canvas.current)return;motion.current.setTarget(target.current);
   const world=canvas.current.parentElement,viewport=world?.closest('.market-walk');if(!world||!viewport)return;
   const r=world.getBoundingClientRect(),v=viewport.getBoundingClientRect(),left=(v.left-r.left)/Math.max(1,r.width)*WIDTH,right=(v.right-r.left)/Math.max(1,r.width)*WIDTH;
   const elapsed=last===null?0:Math.min(100,now-last);last=now;
   if(lastLeft!==null&&Math.abs(left-lastLeft)<.75&&Math.abs((right-left)-lastWidth)<.75)stable+=elapsed;else stable=0;
   lastLeft=left;lastWidth=right-left;
   const allowed=!covered.current&&!document.hidden;
   if(reduced.matches&&stable>=90)motion.current.resetStill(target.current,left,right);else if(allowed)motion.current.observe(left,right,elapsed,stable>=120&&canTalk?.()!==false);
   const state=motion.current.advance(allowed&&!reduced.matches?elapsed:0),key=state.frame+':'+state.x.toFixed(3)+':'+state.target+':'+state.ready+':'+state.visible+':'+state.phase;
   if(key!==lastKey){paintClerk(canvas.current,hit.current,images,data,state);lastKey=key;}
   // Greet only on the first arrival in this visit, or when tapped. Never repeat while swiping.
   if(state.ready&&allowed&&canTalk?.()!==false&&!greeted.current){greeted.current=true;until.current=now+3200;}
   if(bubble.current){bubble.current.style.left=state.x/WIDTH*100+'%';bubble.current.style.top=(FLOOR-data.floorInTile*data.scale+5)/HEIGHT*100+'%';bubble.current.hidden=!(state.ready&&allowed&&now<until.current);}
   if(!document.hidden)raf=requestAnimationFrame(render);
  }
  function wake(){cancelAnimationFrame(raf);raf=0;last=null;lastKey='';if(!document.hidden&&images)raf=requestAnimationFrame(render)}
  load().then(imgs=>{if(disposed||!imgs)return;images=imgs;wake()});document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
  return()=>{disposed=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',wake);reduced.removeEventListener('change',wake)};
 },[]);
 const talk=e=>{e.stopPropagation();if(covered.current||!motion.current.view().ready||canTalk?.()===false)return;greeted.current=true;until.current=performance.now()+3200;};
 return <><canvas ref={canvas} className="home-bar-clerk-r34" aria-label="Lia, commessa dietro il bancone" role="img"/><img className="home-bar-foreground-r34" src={foreground} aria-hidden="true" alt="" draggable="false"/><button type="button" className="home-bar-clerk-hit-r34" ref={hit} aria-label="Parla con Lia, la commessa" disabled tabIndex={-1} onClick={talk}/><span ref={bubble} className="home-bar-greeting-r48" role="status" aria-live="polite" hidden>{line}</span></>;
}
