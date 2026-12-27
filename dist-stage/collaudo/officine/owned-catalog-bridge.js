// Candidate stage adapter only. Existing city visual shell is retained;
// ownership and repair live in the app rather than another draft cache.
(()=>{
 if(window.__eclissiStageStorage!==true)return;
 const inside=document.querySelector('#inside');
 if(!inside)return;
 const button=document.createElement('button');button.type='button';button.textContent='Le mie macchine';button.className='jade-key';button.dataset.r112CatalogTrigger='true';
 button.style.cssText='position:absolute;z-index:6;left:50%;transform:translateX(-50%);top:15%;white-space:nowrap;min-height:44px;background:#1a5550;border:2px solid #dcb878;border-radius:22px;color:#ffedc5;padding:8px 18px;font-weight:bold';
 let dialog=null;
 button.onclick=()=>{
  if(dialog)return;
  dialog=document.createElement('dialog');dialog.className='r112-owned-catalog';dialog.setAttribute('aria-label',button.textContent);
  const frame=document.createElement('iframe');frame.title='Le mie macchine';frame.dataset.nativeOwnedCatalog='1';frame.style.cssText='width:100%;height:100%;border:0';
  // Existing collaudo origin and namespace; never the public game.
  const catalogURL=new URL('../../gioco.html?officinaMacchine=1',location.href);catalogURL.searchParams.set('lang',new URLSearchParams(location.search).get('lang')||document.documentElement.lang||'it');frame.src=catalogURL;
  frame.addEventListener('load',()=>{try{frame.contentDocument.documentElement.dataset.r112OwnedFrame='true';}catch{}});
  dialog.append(frame);document.body.append(dialog);
  const close=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='owned-hangar-close')dialog?.close()};
  window.addEventListener('message',close);
  dialog.addEventListener('close',()=>{window.removeEventListener('message',close);dialog.remove();dialog=null;button.focus()},{once:true});
  dialog.showModal();
 };
 inside.append(button);
})();
