(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Approved R6 foundry plates: both workers stand on the actual service floor.
// The credit technician checks the cast inventory with her tablet; the second
// checks the thermal recovery readings from a handheld instrument.
const stations={
 crediti:{name:'work-metallo',x:.28,y:.785,h:.176,task:'Tecnica della fonderia: controlla il modulo di colata sul tablet'},
 energia:{name:'work-terra',x:.69,y:.797,h:.168,task:'Tecnico del recupero termico: verifica il tester delle bobine'}
};
let active=null,mo,ro,scheduled=0;
const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
function url(name,still){return new URL(name+(still?'-still':'')+'.webp',base).href}
function fit(pane,art,p){
 const W=art.clientWidth,H=art.clientHeight,aw=art.naturalWidth,ah=art.naturalHeight;
 if(!W||!H||!aw||!ah)return null;
 const style=getComputedStyle(art),cover=style.objectFit==='cover',contain=style.objectFit==='contain';
 let sw=W,sh=H;
 if(cover||contain){
  const scale=(cover?Math.max:Math.min)(W/aw,H/ah);sw=aw*scale;sh=ah*scale;
 }
 const box=pane.getBoundingClientRect(),ar=art.getBoundingClientRect();
 return [ar.left-box.left+(W-sw)/2+p.x*sw,ar.top-box.top+(H-sh)/2+p.y*sh,p.h*sh];
}
function update(){
 scheduled=0;
 const d=document.querySelector('.cdt-room[data-city=metallo][open]');
 if(active!==d){
  ro?.disconnect();active=d;
  if(d){ro=new ResizeObserver(schedule);ro.observe(d)}
 }
 if(!d)return;
 for(const pane of d.querySelectorAll('.cdt-pane[data-view]')){
  const p=stations[pane.dataset.view];if(!p)continue;
  const art=pane.querySelector('img.cdt-foundry-paint');if(!art)continue;
  let actor=pane.querySelector(':scope > .r7-foundry-npc');
  if(!actor){
   actor=make('div','r7-foundry-npc');actor.setAttribute('role','img');actor.setAttribute('aria-label',p.task);
   const sprite=make('img','r7-foundry-sprite');sprite.alt='';sprite.draggable=false;
   actor.append(sprite);pane.append(actor);
   art.addEventListener('load',schedule,{once:true});ro?.observe(art);
  }
  const pos=fit(pane,art,p);
  if(!pos)continue;
  const [x,y,h]=pos;
  // Avoid clamping a worker out of a cropped room into a wall: positions
  // are always computed in the painted scene and clipped by the pane.
  actor.style.setProperty('--npc-x',x+'px');actor.style.setProperty('--npc-y',y+'px');actor.style.setProperty('--npc-h',h+'px');
  const playing=!reduced.matches&&!document.hidden&&d.dataset.chamber===pane.dataset.view;
  const sprite=actor.firstElementChild,next=url(p.name,!playing);
  if(sprite.src!==next)sprite.src=next;
 }
}
function schedule(){if(!scheduled)scheduled=requestAnimationFrame(update)}
mo=new MutationObserver(schedule);
mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','data-chamber','data-index']});
reduced.addEventListener('change',schedule);document.addEventListener('visibilitychange',schedule);
window.addEventListener('pagehide',()=>{ro?.disconnect();mo.disconnect();cancelAnimationFrame(scheduled)},{once:true});
schedule();
})();
