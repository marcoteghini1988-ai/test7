import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';
import {createTerrainScene} from './terrainScene.js';
import {terrainOverhaulProfile,terrainOverhaulArtworkPath} from './terrainOverhaul.js';
import {terrainTransitionCue} from './terrainCues.js';
import './Terrain3D.css';

// Absolutely positioned inside the same arena as fighters. This component
// receives the authoritative active terrain from battle state and never
// writes game state, HP, timer, targets or card slots.
export function Terrain3D({terrainId,active=true,className='',intensity=1,audioEnabled=false,hapticsEnabled=false,volume=1,onReady}){
 const host=useRef(null),engine=useRef(null),opts=useRef({audioEnabled,hapticsEnabled,volume,intensity,onReady});
 opts.current={audioEnabled,hapticsEnabled,volume,intensity,onReady};
 const id=active&&terrainOverhaulProfile(terrainId)?(typeof terrainId==='string'?terrainId:terrainId.cardId||terrainId.id):null;
 useEffect(()=>{
  const node=host.current;if(!node)return;
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{
   engine.current={set(id){node.style.backgroundImage=id?'url("'+terrainOverhaulArtworkPath(id)+'")':'';node.dataset.terrainActive=id||'';node.dataset.terrainFallback='true';}};
   return ()=>{engine.current=null;};
  }
  renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.domElement.className='terrain3d-canvas';renderer.domElement.setAttribute('aria-hidden','true');node.appendChild(renderer.domElement);
  let current=null,nextId=null,currentId=null,from=performance.now(),fadeState='idle',frame=0,disposed=false,h=1,w=1,lastRendered=-Infinity,needsRender=true;
  const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const duration=reduced?1:420;
  const cue=(id,phase)=>id&&terrainTransitionCue(id,phase,opts.current);
  function size(){const rect=node.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);renderer.setSize(w,h,false);current?.resize(w,h);needsRender=true;}
  function replace(now){
   current?.dispose();currentId=nextId;current=currentId?createTerrainScene(THREE,currentId):null;
   node.dataset.terrainActive=currentId||'';
   if(current){current.resize(w,h);fadeState='in';from=now;needsRender=true;cue(currentId,'enter');opts.current.onReady?.(current.profile);}
   else{fadeState='idle';renderer.clear();renderer.domElement.style.opacity='0';}
  }
  function setTerrain(id){
   if(nextId===id)return;nextId=id;from=performance.now();
   if(current){fadeState='out';cue(currentId,'exit');}else replace(from);
  }
  function animate(now){
   if(disposed)return;frame=requestAnimationFrame(animate);
   const progress=Math.min(1,(now-from)/duration);
   let alpha=fadeState==='out'?1-progress:fadeState==='in'?progress:current?1:0;
   if(fadeState==='out'&&progress===1){replace(now);alpha=0;}
   else if(fadeState==='in'&&progress===1)fadeState='idle';
   renderer.domElement.style.opacity=String(Math.max(0,alpha));
   if(current&&(needsRender||!reduced&&now-lastRendered>=32||fadeState!=='idle'&&now-lastRendered>=32)){const time=reduced?1:now/1000;current.update(time,alpha,opts.current.intensity);renderer.render(current.scene,current.camera);lastRendered=now;needsRender=false;}
  }
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(size):null;observer?.observe(node);size();
  const lost=e=>{e.preventDefault();node.dataset.terrainFallback='true';node.style.backgroundImage=currentId?'url("'+terrainOverhaulArtworkPath(currentId)+'")':'';};
  renderer.domElement.addEventListener('webglcontextlost',lost);
  frame=requestAnimationFrame(animate);engine.current={set:setTerrain};
  return ()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();renderer.domElement.removeEventListener('webglcontextlost',lost);current?.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();engine.current=null;};
 },[]);
 useEffect(()=>{engine.current?.set(id);},[id]);
 return <div ref={host} className={'terrain3d '+className} data-terrain-card={id||undefined} aria-hidden="true"/>;
}
export default Terrain3D;
