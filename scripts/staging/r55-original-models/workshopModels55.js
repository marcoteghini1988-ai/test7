// The same approved model loader and rendering pipeline as the game battle.
// This module is bundled only into the stage standalone workshop.
import {registerFleet3DSlot} from './fleet3dSharedRenderer.js';
import {hasOfficialMachineModel} from './overhaul/officialMachineModels.js';
import {fleet3DMobility} from './fleet3dMobility.js';
import {supportSprite25D} from './fleet25dPresentation.js';
const ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const mounted=new Map();
function remove(button){
 const v=mounted.get(button);if(!v)return;
 v.handle?.dispose();v.observer?.disconnect();v.span.remove();mounted.delete(button);
 button.removeAttribute('data-r55-state');button.removeAttribute('data-r55-presentation');
}
function place(button,kind,id,rarity){
 const key=kind+':'+id+'-'+rarity,previous=mounted.get(button);
 if(previous?.key===key)return;
 remove(button);
 // Mirror the current approved battle presentation, not an earlier GLB
 // silhouette for the official supports whose two-view artwork was refreshed.
 const sprite=kind==='support'?supportSprite25D(id,rarity,'support-model-'+id.toLowerCase(),'enemy',ROOT):null;
 if(sprite){
  const span=document.createElement('span'),img=document.createElement('img');
  span.className='r55-machine-native r55-sprite-native';span.dataset.modelId=id;span.dataset.modelRarity=rarity;span.dataset.modelKind=kind;
  span.dataset.modelMobility=sprite.mobility;span.dataset.model3d='loading';span.setAttribute('aria-hidden','true');
  img.alt='';img.draggable=false;span.append(img);button.append(span);
  button.dataset.r55State='loading';button.dataset.r55Presentation='sprite25d';
  button.dataset.r55Contact=sprite.mobility==='airborne'?'0.13':'0';
  const entry={key,span,handle:null,observer:null};mounted.set(button,entry);
  img.onload=()=>{if(mounted.get(button)===entry){button.dataset.r55State='ready';span.dataset.model3d='ready';}};
  img.onerror=()=>{if(mounted.get(button)===entry){button.dataset.r55State='error';span.dataset.model3d='error';}};
  img.src=sprite.art;return;
 }
 if(!hasOfficialMachineModel(kind,id,rarity)){button.dataset.r55State='no-official-glb';return}
 const span=document.createElement('span'),canvas=document.createElement('canvas');
 span.className='r55-machine-native';span.dataset.modelId=id;span.dataset.modelRarity=rarity;span.dataset.modelKind=kind;
 span.dataset.modelMobility=fleet3DMobility(kind,id);span.dataset.model3d='loading';span.setAttribute('aria-hidden','true');canvas.setAttribute('aria-hidden','true');span.append(canvas);button.append(span);
 button.dataset.r55State='loading';button.dataset.r55Presentation='glb';
 const entry={key,span,handle:null,observer:null};mounted.set(button,entry);
 // Align the renderer's real projected floor point with the scene's authored platform.
 // A grounded silhouette starts at y=0; a hovering silhouette stays above that plane.
 const updateGround=()=>{try{const p=JSON.parse(span.dataset.groundPoint||'null');if(Array.isArray(p)&&Number.isFinite(p[1])){
  span.style.setProperty('--r55-ground-shift',((.91-p[1])*100).toFixed(3)+'%');
  button.dataset.r55Contact=span.dataset.contactHeight||'0';
 }}catch{}};
 entry.observer=new MutationObserver(updateGround);entry.observer.observe(span,{attributes:true,attributeFilter:['data-ground-point','data-contact-height']});
 entry.handle=registerFleet3DSlot(canvas,{kind,id,rarity,side:'enemy',detail:true,fitPreview:true,physicalPreview:true,
  paused:()=>document.hidden||button.closest('.bay-cell')?.getAttribute('aria-hidden')==='true'||document.querySelector('#inside')?.hidden,
  onReady(){if(mounted.get(button)===entry){button.dataset.r55State='ready';updateGround()}},
  onError(){if(mounted.get(button)===entry)button.dataset.r55State='error'}
 });
}
let scheduled=false;
function refresh(){
 scheduled=false;
 const inside=document.getElementById('inside');
 if(!inside||inside.hidden){for(const b of [...mounted.keys()])remove(b);return}
 for(const button of inside.querySelectorAll('.bay-machine[data-r55-model-id]')){
  if(button.dataset.empty==='true'){remove(button);continue}
  const {r55ModelId:id,r55Rarity:rarity,r55Kind:kind}=button.dataset;
  if(button.closest('.bay-cell')?.getAttribute('aria-hidden')==='true'&&!mounted.has(button))continue;
  if(id&&rarity&&kind)place(button,kind,id,rarity);
 }
}
const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}};
const start=()=>{const inside=document.getElementById('inside');if(!inside)return;
 new MutationObserver(schedule).observe(inside,{subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-empty','data-r55-model-id','data-r55-rarity']});schedule();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
window.addEventListener('pagehide',()=>{for(const b of [...mounted.keys()])remove(b)});
