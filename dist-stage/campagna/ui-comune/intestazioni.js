(() => {
 'use strict';
 if(window.__eclissiStageStorage!==true||parent===window)return;
 const layouts=[
  ['.cgc-room,.luce-plant','.cgc-exit','.cgc-heading'],['.specchi-room','.specchi-exit','.specchi-title'],
  ['.fa-room','.fa-exit','.fa-sign'],['.tf-room','.tf-exit','.tf-stamp'],
  ['.fc-room','.fc-return','.fc-title'],['.fd-room','.fd-exit','.fd-title'],['.lsc-room','.lsc-exit','.lsc-title'],
  ['.f1-room','.f1-return','.lp-heading'],['#ispezione','[data-citta-room-back]','[data-citta-room-title]']
 ];
 const marketStyle=new URL('comune.css',document.currentScript.src).href, marketWatched=new WeakSet(), marketRooms=new Map();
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
 function watchMarket(frame){
  if(!(frame instanceof HTMLIFrameElement)||marketWatched.has(frame))return;
  let url;
  try{url=new URL(frame.src,location.href);}catch{return;}
  if(url.origin!==location.origin||!url.searchParams.has('mercatoTerritorio'))return;
  marketWatched.add(frame);
  let timer=0,attempt=0;
  function attach(){
   if(!frame.isConnected||attempt++>=110){clearInterval(timer);frame.removeEventListener('load',attach);return;}
   try{
    const doc=frame.contentDocument,w=frame.contentWindow;
    const shell=doc?.querySelector('.territory-market-shell');
    const back=shell?.querySelector('.approved-village-panel-head > button.territory-market-back');
    if(!shell||!back||!doc||!w)return;
    if(!doc.head.querySelector('link[data-citta-market-css]')){
     const style=doc.createElement('link');style.rel='stylesheet';style.href=marketStyle;style.dataset.cittaMarketCss='';doc.head.append(style);
    }
    shell.dataset.cittaUniforme='';shell.dataset.cittaMarket='';
    back.dataset.cittaRoomBack='';
    let title=shell.querySelector(':scope > [data-citta-room-title]');
    if(!title){title=doc.createElement('h2');title.dataset.cittaRoomTitle='';shell.prepend(title);}
    title.textContent=frame.title?.trim()||shell.getAttribute('aria-label')||'Mercato';
    marketRooms.set(frame,{shell,w});schedule();clearInterval(timer);frame.removeEventListener('load',attach);
   }catch{}
  }
  // The collaudo bootstrap redirects to gioco.html before React mounts.
  // Wait for that screen rather than treating the first iframe load as final.
  frame.addEventListener('load',attach);timer=setInterval(attach,220);attach();
 }
 function refresh(){
  queued=0;
  document.querySelectorAll('iframe[src*=mercatoTerritorio]').forEach(watchMarket);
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
