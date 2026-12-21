(() => {
 'use strict';
 if(window.__eclissiStageStorage!==true||parent===window)return;
 const layouts=[
  ['.cgc-room,.luce-plant','.cgc-exit','.cgc-heading'],['.specchi-room','.specchi-exit','.specchi-title'],
  ['.fa-room','.fa-exit','.fa-sign'],['.tf-room','.tf-exit','.tf-stamp'],
  ['.fc-room','.fc-return','.fc-title'],['.fd-room','.fd-exit','.fd-title'],['.lsc-room','.lsc-exit','.lsc-title'],
  ['.f1-room','.f1-return','.lp-heading'],['#ispezione','[data-citta-room-back]','[data-citta-room-title]']
 ];
 const marketStyle=new URL('comune.css',document.currentScript.src).href, usedMarket=new WeakSet(), marketRooms=new Map();
 let queued=0;
 function pos(room,base=window){
  let y=room.getBoundingClientRect().top;
  try{for(let w=base,i=0;w.parent!==w&&i<6;i++){
   const f=w.frameElement;if(!f)break;
   y+=f.getBoundingClientRect().top+f.clientTop;
   const hud=f.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(hud)return Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-y));
   w=w.parent;
  }}catch{}return 0;
 }
 function market(frame){
  if(!(frame instanceof HTMLIFrameElement)||usedMarket.has(frame))return;
  try{
   const url=new URL(frame.src,location.href);
   if(url.origin!==location.origin||!url.searchParams.has('mercatoTerritorio'))return;
   const doc=frame.contentDocument,w=frame.contentWindow;
   if(!doc||!w||doc.URL==='about:blank')return;
   usedMarket.add(frame);
   const style=doc.createElement('link');style.rel='stylesheet';style.href=marketStyle;doc.head.append(style);
   let observer;
   function attach(){
    const shell=doc.querySelector('.territory-market-shell');
    const back=shell?.querySelector(':scope > .approved-village-panel-head > button.territory-market-back');
    if(!back)return;
    shell.dataset.cittaUniforme='';shell.dataset.cittaMarket='';
    back.dataset.cittaRoomBack='';
    const title=doc.createElement('h2');title.dataset.cittaRoomTitle='';title.textContent=frame.title||shell.getAttribute('aria-label')||'Mercato';
    shell.insertBefore(title,shell.firstChild);marketRooms.set(frame,{shell,w});
    observer.disconnect();schedule();
   }
   observer=new MutationObserver(attach);observer.observe(doc.body,{subtree:true,childList:true});
   const stop=()=>observer.disconnect();frame.addEventListener('load',stop,{once:true});w.setTimeout(stop,18000);attach();
  }catch{}
 }
 document.addEventListener('load',e=>market(e.target),true);
 function refresh(){
  queued=0;
  for(const [frame,{shell,w}] of marketRooms){if(frame.isConnected&&shell.isConnected){const y=pos(shell,w)+'px';if(shell.style.getPropertyValue('--citta-interior-hud')!==y)shell.style.setProperty('--citta-interior-hud',y);}else marketRooms.delete(frame);}
  for(const [roomSel,backSel,titleSel] of layouts)for(const room of document.querySelectorAll(roomSel)){
   if(room.matches('dialog:not([open]),[hidden]'))continue;
   const back=room.querySelector(backSel);if(!back||back.hidden)continue;
   if(!room.hasAttribute('data-citta-uniforme'))room.dataset.cittaUniforme='';
   if(!back.hasAttribute('data-citta-room-back'))back.dataset.cittaRoomBack='';
   let title=room.querySelector(titleSel);
   if(!title&&room.matches('.f1-room:not([data-luce-prismi])')){
    title=room.querySelector('[data-citta-room-title]');
    if(!title){title=document.createElement('h2');title.textContent='Edificio delle quattro serrature';room.append(title);}
   }
   if(title&&!title.hasAttribute('data-citta-room-title'))title.dataset.cittaRoomTitle='';
   const top=String(pos(room))+'px';if(room.style.getPropertyValue('--citta-interior-hud')!==top)room.style.setProperty('--citta-interior-hud',top);
  }
 }
 function schedule(){if(!queued)queued=requestAnimationFrame(refresh);}
 const o=new MutationObserver(schedule);o.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','data-scena','data-interno']});
 window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);
 if(typeof ResizeObserver==='function'){const r=new ResizeObserver(schedule);r.observe(document.documentElement);try{const f=window.frameElement;const hud=f?.ownerDocument.querySelector('.pull-home-hud .helios-thread');if(hud)r.observe(hud);}catch{}}
 schedule();
})();
