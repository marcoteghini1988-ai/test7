/* Stage R7: workers remain registered to their own room and task. */
(()=>{
 'use strict';
 if(!window.__eclissiStageStorage)return;
 const here=new URL('./',document.currentScript.src),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const motionNames={
  acqua:[['volt-centrale',.20,.66,.145,1,'Legge il misuratore portatile della pressione'],['work-ghiaccio',.13,.77,.11,1,'Confronta la pressione con lo strumento di misura']],
  ghiaccio:[['work-ghiaccio',.20,.745,.15,1,'Misura la temperatura del serbatoio'],['home-hangar',.79,.79,.153,-1,'Verifica i valori del circuito frigorifero']],
  vento:[['work-vento',.19,.715,.15,1,'Controlla i valori del sistema pneumatico'],['volt-officina',.80,.71,.15,-1,'Controlla la velocità delle pale sul tablet']],
  terra:[['work-terra',.20,.795,.15,1,'Misura la resa della vena mineraria'],['home-events',.80,.75,.153,-1,'Controlla il sensore geotermico']],
  gravita:[['work-gravita',.20,.76,.15,1,'Controlla il lettore della massa'],['home-crypt',.80,.80,.153,-1,'Verifica il contrappeso stabilizzato']],
  fuoco:[['work-fuoco',.20,.75,.152,1,'Controlla la temperatura dei crogioli'],['work-metallo',.80,.78,.15,-1,'Verifica i parametri della fusione']],
  ombra:[['work-gravita',.19,.69,.15,1,'Misura il campo di schermatura delle celle'],['volt-serrature',.81,.72,.153,-1,'Legge il valore dell’alimentatore schermato']],
 };
 // Crew A wears existing element-specific protective gear; crew B is a different
 // original diagnostic specialist with a portable tool appropriate to the room.
 const workshopNames={acqua:['home-hangar','work-vento'],ombra:['work-gravita','volt-officina'],metallo:['work-metallo','home-arena'],fuoco:['work-fuoco','work-terra'],ghiaccio:['work-ghiaccio','work-vento'],vento:['work-vento','volt-centrale'],terra:['work-terra','home-events'],gravita:['work-gravita','home-crypt']};
 const localNames=new Set(['luce-support','luce-mother','luce-crediti','luce-energia']);
 const image=(name,playing)=>new URL((localNames.has(name)?'luce-r7/':'../npc-motion/')+name+(playing?'':'-still')+'.webp',here).href;
 function swap(img,name,on,allowMotion=false){
  const url=image(name,allowMotion&&on&&!reduced.matches);
  if(img.src!==url)img.src=url;
 }
 function imgNode(){let i=document.createElement('img');i.alt='';i.draggable=false;i.decoding='async';i.addEventListener('load',()=>i.dataset.ready='true');return i;}
 const tracked=new Set();
 const px=n=>Math.round(n*100)/100+'px';
 function fittedBox(w,h,nw,nh,fit){
  if(!w||!h||!nw||!nh)return {x:0,y:0,w,h};
  if(fit==='fill')return{x:0,y:0,w,h};
  const scale=fit==='contain'?Math.min(w/nw,h/nh):Math.max(w/nw,h/nh);
  const fw=nw*scale,fh=nh*scale;return{x:(w-fw)/2,y:(h-fh)/2,w:fw,h:fh};
 }
 function roomActor(pane,city){
  const type=pane.dataset.view==='energia'?1:0,cfg=motionNames[city]?.[type];if(!cfg)return;
  let node=pane.querySelector('.r7-deposito-operator');
  if(!node){node=document.createElement('div');node.className='r7-deposito-operator';node.setAttribute('role','img');node.setAttribute('aria-label',cfg[5]);node.append(imgNode());pane.append(node);}
  const art=pane.querySelector('.cdt-paint');if(!art)return;
  if(!node._r7Bound){node._r7Bound=true;node._r7Resize=new ResizeObserver(()=>layout(pane,node,art,cfg,city,type));node._r7Resize.observe(pane);art.addEventListener('load',()=>layout(pane,node,art,cfg,city,type));node._r7Art=art;tracked.add(node);}
  layout(pane,node,art,cfg,city,type);
  // The pane holds a different independent actor. Only the active one animates.
  const room=pane.closest('.cdt-room');swap(node.firstElementChild,cfg[0],room.open&&room.dataset.chamber===pane.dataset.view,true);
 }
 function layout(pane,node,art,cfg,city,type){
  const w=pane.clientWidth,h=pane.clientHeight;if(!w||!h)return;
  const aw=art.naturalWidth||w,ah=art.naturalHeight||h;
  const fit=getComputedStyle(art).objectFit||'cover',box=fittedBox(w,h,aw,ah,fit);
  let [,x,y,size,face]=cfg;
  if(city==='acqua'&&aw>ah){
   // The wide plates place the walkway differently from the authored portraits.
   if(type===0){x=.19;y=.70;size=.17;}
   else{x=.105;y=.89;size=.12;}
  }
  const fh=Math.min(h*.19,box.h*size),fx=box.x+box.w*x,fy=Math.min(h*.88,box.y+box.h*y);
  // In a wide viewport the image can be cropped vertically. Keep the sprite's
  // foot on the visible floor; if an entire work station lies outside the crop,
  // don't draw a floating worker on top of the control panel or beyond the wall.
  const visible=fx>fh*.26&&fx<w-fh*.26&&fy>fh&&fy<h*.94;
  node.hidden=!visible;
  if(visible){let css=node.style;css.left=px(fx);css.top=px(fy);css.height=px(fh);css.setProperty('--r7-direction',String(face));}
 }
 function lightWorkers(){
  for(const view of document.querySelectorAll('.luce-plant .luce-art-pane')){
   const actor=view.querySelector('.luce-operatore');if(!actor)continue;
   let img=actor.querySelector('.r7-luce-worker');if(!img){img=imgNode();img.className='r7-luce-worker';actor.append(img);}
   const parent=view.closest('.luce-plant');swap(img,view.dataset.view==='energia'?'luce-energia':'luce-crediti',parent.open&&view.hasAttribute('data-attiva'));
  }
 }
 function workshop(){
  const inside=document.getElementById('inside');if(!inside)return;
  for(const cell of inside.querySelectorAll('.bay-cell[data-element]')){
   const city=cell.dataset.element;if(city==='fulmine')continue;
   const active=!inside.hidden&&cell.getAttribute('aria-hidden')==='false';
   if(city==='luce'){
    const actor=cell.querySelector('.luce-operatore-officina');if(!actor)continue;
    let img=actor.querySelector('.r7-luce-worker');if(!img){img=imgNode();img.className='r7-luce-worker';actor.append(img);}
    swap(img,cell.id==='motherCell'?'luce-mother':'luce-support',active);continue;
   }
   const name=workshopNames[city]?.[cell.id==='motherCell'?1:0];if(!name)continue;let actor=cell.querySelector('.elemental-workshop-worker,.metallo-corona-tecnico');
   if(!actor&&['acqua','ombra'].includes(city)){
    const hauler=cell.querySelector('.bay-hauler');if(!hauler)continue;
    actor=document.createElement('span');actor.className='elemental-workshop-worker r7-local-workshop' ;actor.setAttribute('role','img');
    actor.setAttribute('aria-label',city==='acqua'?'Tecnico al lettore della pressione idraulica':'Tecnico al rilevatore di campo schermato');
    actor.append(imgNode());hauler.append(actor);
   }
   if(!actor)continue;actor.classList.add('r7-local-workshop');let img=actor.querySelector('img');if(img)swap(img,name,active);
  }
 }
 let frame=0;// coalesce render changes without touching the stage timer.
 function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
 function sync(){frame=0;for(const node of tracked)if(!node.isConnected){node._r7Resize?.disconnect();tracked.delete(node);}
  for(const room of document.querySelectorAll('.cdt-room[data-city]')){
   if(room.dataset.city==='metallo')continue;
   for(const pane of room.querySelectorAll('.cdt-pane[data-view]'))roomActor(pane,room.dataset.city);
  }
  lightWorkers();workshop();
 }
 const observer=new MutationObserver(records=>{
  for(const r of records){const target=r.target;
   if(r.type==='attributes'&&target.matches?.('.cdt-room,.luce-plant,.luce-art-pane,#inside,.bay-cell')){schedule();return;}
   if(r.type==='childList'&&(target.closest?.('.cdt-room,.luce-plant,#inside')||[...r.addedNodes].some(n=>n.matches?.('.cdt-room,.luce-plant,#inside')))){schedule();return;}
  }
 });
 if(document.body){observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','data-chamber','data-attiva','aria-hidden','data-element']});}
 window.addEventListener('resize',schedule,{passive:true});document.addEventListener('visibilitychange',schedule);reduced.addEventListener?.('change',schedule);
 window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);observer.disconnect();for(const n of document.querySelectorAll('.r7-deposito-operator'))n._r7Resize?.disconnect()},{once:true});
 schedule();
})();
