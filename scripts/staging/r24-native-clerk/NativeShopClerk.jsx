import React,{useEffect,useRef,useState} from 'react';
import {createNativeClerk,ROUTE} from './nativeClerkScene.mjs';
import portrait from './ritratto.webp';
import still from './commessa-ferma.webp';
import './nativeClerk.css';

const EVENT='eclissi:home-market-clerk';
const name='Vera';
const defaultTalk={id:'decks',work:'riordina i mazzi nella teca',role:'Commessa',line:'Posso aiutarti? Qui trovi mazzi, pacchetti, carte singole e il banco scambi.'};
let nativeEpoch=null;
// A single independently timed actor in the panorama coordinate system.
// Camera swipes move the whole panorama; they never move or reset the actor.
export default function NativeShopClerk({stop,overlay,canTalk}){
 const canvas=useRef(null),button=useRef(null),renderer=useRef(null),overlayRef=useRef(overlay),stateRef=useRef(null),raf=useRef(0);
 const stopRef=useRef(stop);stopRef.current=stop;
 const [failed,setFailed]=useState(false),[ready,setReady]=useState(false);
 const reduced=useRef(false);
 overlayRef.current=overlay;
 useEffect(()=>{
  let disposed=false,watch=null,engine=null,cleared=false;const node=canvas.current;if(!node)return;
  // Reduced-motion mode retains one stationary clerk, not the rejected motion.
  reduced.current=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;

  function setPos(m){
   if(!m)return;stateRef.current=m;
   if(button.current){button.current.style.left=m.x+'%';button.current.style.top=m.y+'%';}
  }
  function tick(now){
   if(disposed||!engine)return;
   if(!overlayRef.current&&!document.hidden){
    const sec=reduced.current?0:(now-nativeEpoch)/1000;
    const m=engine.draw(sec,{render:false});setPos(m);
    const world=node.getBoundingClientRect(),view=node.closest('.market-walk')?.getBoundingClientRect();
    const sx=world.left+world.width*(m?.x??0)/100,margin=world.width*.055;
    if(!view||sx+margin>=view.left&&sx-margin<=view.right){engine.renderer.render(engine.scene,engine.camera);cleared=false;}else if(!cleared){engine.renderer.clear();cleared=true;}
   }
   raf.current=requestAnimationFrame(tick);
  }
  createNativeClerk(node,{dpr:Math.min(devicePixelRatio||1,1.35),onContextLost:()=>{
   cancelAnimationFrame(raf.current);if(!disposed)setFailed(true);
  }}).then(e=>{
   if(disposed){e.dispose();return;}
   engine=e;renderer.current=e;
   if(nativeEpoch===null){const start=ROUTE.route.find(s=>s.job===stopRef.current)?.start??0;nativeEpoch=performance.now()-start*1000;}
   watch=new ResizeObserver(()=>{const w=node.clientWidth,h=node.clientHeight;if(w>0&&h>0)e.resize(w,h);});
   watch.observe(node);
   if(node.clientWidth>0)e.resize(node.clientWidth,node.clientHeight);
   setPos(e.draw(reduced.current?0:(performance.now()-nativeEpoch)/1000));setReady(true);raf.current=requestAnimationFrame(tick);
  }).catch(()=>{if(!disposed)setFailed(true)});
  return ()=>{disposed=true;watch?.disconnect();cancelAnimationFrame(raf.current);renderer.current=null;engine?.dispose();};
 },[]);
 const talk=e=>{
  e.stopPropagation();
  if(overlay||canTalk?.()===false)return;
  const detail=stateRef.current?.job??defaultTalk;
  window.dispatchEvent(new CustomEvent(EVENT,{detail:{...detail,stop:detail.id??stop,name,portrait:{url:portrait}}}));
 };
 return <>
  <canvas ref={canvas} className="native-shop-canvas" hidden={!!overlay||failed||!ready}
    aria-hidden="true" data-native-clerk={ready&&!failed?'true':'loading'}/>
  {!overlay&&ready&&!failed&&<button ref={button} className="native-shop-clerk-touch" type="button" aria-label="Parla con Vera, commessa" onClick={talk}/>}
  {!overlay&&failed&&<button className="native-shop-clerk-fallback" type="button" aria-label="Parla con Vera, commessa" onClick={talk}>
   <img src={still} alt="Vera" draggable="false"/>
  </button>}
 </>;
}
