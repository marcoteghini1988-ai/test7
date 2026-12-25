import React,{useEffect,useRef} from 'react';
import {ClerkMotion,paintClerk,WIDTH,HEIGHT,FLOOR} from './home-bar-r34/motion.mjs';
import data from './home-bar-r34/native-motion.json';
import foreground from './home-bar-r34/bar-foreground.webp';
import portrait from './home-bar-r34/portrait.webp';
import './HomeBarClerk.css';

const atlasPaths=Object.entries(import.meta.glob('./home-bar-r34/atlas-*.webp',{eager:true,query:'?url',import:'default'})).sort(([a],[b])=>a.localeCompare(b)).map(([,v])=>v);
let decoded;
function load(){
 if(!decoded)decoded=Promise.all(atlasPaths.map(src=>{const im=new Image();im.src=src;return im.decode().then(()=>im)})).catch(()=>{decoded=null;return null});
 return decoded;
}
const lines={
 decks:'Qui vedi com’è composto ogni mazzo. Aprilo per guardare le carte prima di acquistarlo.',
 packs:'Scegli una busta dallo scaffale. Dopo l’acquisto puoi aprirla qui e vedere le carte, una per una.',
 singles:'Qui puoi scegliere una carta precisa. Tocca quella che ti interessa per vederla da vicino e controllare il prezzo.',
 swap:'Inserisci solo i doppioni richiesti. Lo scambio non prende mai l’ultima copia che hai di una carta.'
};
export default function HomeBarClerk({stop,overlay,canTalk}){
 const canvas=useRef(null),hit=useRef(null),motion=useRef(null),target=useRef(stop),covered=useRef(!!overlay);
 if(!motion.current)motion.current=new ClerkMotion(data,stop);
 target.current=stop;covered.current=!!overlay;
 useEffect(()=>{motion.current.setTarget(stop)},[stop]);
 useEffect(()=>{
  let disposed=false,raf=0,last=null,images=null,lastKey='';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let lastLeft=null,lastWidth=null,stable=0;
  function render(now){
   if(disposed||!images||!canvas.current)return;
   motion.current.setTarget(target.current);
   const world=canvas.current.parentElement,viewport=world?.closest('.market-walk');
   if(!world||!viewport)return;
   const r=world.getBoundingClientRect(),v=viewport.getBoundingClientRect();
   const left=(v.left-r.left)/Math.max(1,r.width)*WIDTH,right=(v.right-r.left)/Math.max(1,r.width)*WIDTH;
   const elapsed=last===null?0:Math.min(100,now-last);last=now;
   // Wait for the committed panorama stop rather than respawning on each swipe pixel.
   if(lastLeft!==null&&Math.abs(left-lastLeft)<.75&&Math.abs((right-left)-lastWidth)<.75)stable+=elapsed;else stable=0;
   lastLeft=left;lastWidth=right-left;
   if(reduced.matches&&stable>=90)motion.current.resetStill(target.current,left,right);
   else if(!covered.current&&!document.hidden)motion.current.observe(left,right,elapsed,stable>=90&&canTalk?.()!==false);
   const state=motion.current.advance(covered.current||document.hidden||reduced.matches?0:elapsed);
   const key=state.frame+':'+state.x.toFixed(3)+':'+state.y.toFixed(3)+':'+state.flip+':'+state.target+':'+state.ready+':'+state.visible;
   if(lastKey!==key){paintClerk(canvas.current,hit.current,images,data,state);lastKey=key}
   if(!document.hidden)raf=requestAnimationFrame(render);
  }
  function wake(){cancelAnimationFrame(raf);raf=0;last=null;lastKey='';if(!document.hidden&&images)raf=requestAnimationFrame(render)}
  load().then(imgs=>{if(disposed||!imgs)return;images=imgs;wake()});
  document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
  return ()=>{disposed=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',wake);reduced.removeEventListener('change',wake)};
 },[]);
 const talk=e=>{
  e.stopPropagation();
  if(covered.current||!motion.current.view().ready||canTalk?.()===false)return;
  window.dispatchEvent(new CustomEvent('eclissi:home-market-clerk',{detail:{stop:target.current,name:'Lia',role:'Commessa',line:lines[target.current],portrait:{url:portrait}}}));
 };
 return <>

  <canvas ref={canvas} className="home-bar-clerk-r34" aria-label="Lia, commessa dietro il bancone" role="img"/>
  <img className="home-bar-foreground-r34" src={foreground} aria-hidden="true" alt="" draggable="false"/>
  <button type="button" className="home-bar-clerk-hit-r34" ref={hit} aria-label="Parla con Lia, la commessa" disabled tabIndex={-1} onClick={talk}/>
 </>;
}
