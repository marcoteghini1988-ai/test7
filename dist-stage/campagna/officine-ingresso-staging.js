// Loaded exclusively by the disposable staging build's native town pages.
(() => {
 'use strict';
 const current=document.currentScript;
 if(current?.dataset.stage!=='eclissi-officine'||window.__eclissiStageStorage!==true)return;
 const townSlugs=new Set(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
 const app=document.querySelector('#app');
 let currentDialog=null;
 function open({city,label,onClose}){
  if(currentDialog||!townSlugs.has(city)||!app)return false;
  const shell=new URL('../collaudo/officine/',current.src);
  if(shell.origin!==location.origin)return false;
  shell.searchParams.set('c',city);shell.searchParams.set('incorporata','1');
  const lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('eclissi_lang')||'it';shell.searchParams.set('lang',lang);
  const dialog=document.createElement('dialog');
  dialog.className='officina-urbana-staging';dialog.setAttribute('aria-label',label);
  dialog.style.cssText='padding:0;border:0;margin:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#141512';
  const frame=document.createElement('iframe');
  frame.title=label;frame.style.cssText='display:block;width:100%;height:100%;border:0';
  frame.referrerPolicy='same-origin';frame.src=shell.href;
  // Luce renders approved art behind this neutral interstitial until the child
  // has decoded it. Never show the workshop's legacy exterior to embedded users.
  const optical=true; // stage-room-decode-v1
  const progress=document.createElement('div');
  if(optical){
   frame.style.visibility='hidden';
   progress.setAttribute('role','status');
   progress.style.cssText='position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:1rem;gap:.8rem;background:#141512;color:#f0dfb8;font:600 1rem system-ui';
   progress.textContent=(lang==='en'?'Opening: ':'Apertura: ')+label+'…';
  }
  let watchdog, failedOnce=false;
  function failed(){
   clearTimeout(watchdog);
   if(failedOnce||!optical||!progress.isConnected)return;
   failedOnce=true;
   progress.textContent='Impossibile aprire: '+label+'.';
   const back=document.createElement('button');back.type='button';back.textContent='Torna alla città';
   back.style.cssText='justify-self:center;cursor:pointer;color:inherit;background:#262b28;border:1px solid #bca46e;border-radius:.4rem;padding:.65rem 1rem;font:inherit';
   back.onclick=()=>dialog.close();progress.append(back);back.focus();
  }
  const close=e=>{
   if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.city!==city)return;
   if(e.data.type==='officina-collaudo:exit')dialog.close();
   if(optical&&e.data.type==='officina-collaudo:failed')failed();
   if(optical&&e.data.type==='officina-collaudo:ready'&&progress.isConnected){
    clearTimeout(watchdog);progress.remove();frame.style.visibility='visible';
    try{frame.contentDocument?.getElementById('exit')?.focus({preventScroll:true});}catch{}
   }
  };
  window.addEventListener('message',close);
  dialog.addEventListener('close',()=>{
   clearTimeout(watchdog);window.removeEventListener('message',close);dialog.remove();currentDialog=null;
   app.removeAttribute('data-mercato-aperto');onClose?.();
  },{once:true});
  dialog.append(frame);
  if(optical){dialog.append(progress);watchdog=setTimeout(failed,22000);}
  document.body.append(dialog);currentDialog=dialog;
  // The actual Home already observes this room-open flag in mounted towns.
  app.dataset.mercatoAperto='officina';
  try{dialog.showModal();return true;}catch{
   clearTimeout(watchdog);window.removeEventListener('message',close);dialog.remove();currentDialog=null;
   app.removeAttribute('data-mercato-aperto');return false;
  }
 }
 Object.defineProperty(window,'CampagnaOfficina',{value:Object.freeze({staged:true,open}),writable:false,configurable:false});
})();
