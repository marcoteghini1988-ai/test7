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
  const dialog=document.createElement('dialog');
  dialog.className='officina-urbana-staging';dialog.setAttribute('aria-label',label);
  dialog.style.cssText='padding:0;border:0;margin:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#141512';
  const frame=document.createElement('iframe');
  frame.title=label;frame.style.cssText='display:block;width:100%;height:100%;border:0';
  frame.referrerPolicy='same-origin';frame.src=shell.href;
  const close=e=>{
   if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='officina-collaudo:exit'&&e.data?.city===city)
    dialog.close();
  };
  window.addEventListener('message',close);
  dialog.addEventListener('close',()=>{
   window.removeEventListener('message',close);dialog.remove();currentDialog=null;
   app.removeAttribute('data-mercato-aperto');onClose?.();
  },{once:true});
  dialog.append(frame);document.body.append(dialog);currentDialog=dialog;
  // The actual Home already observes this room-open flag in mounted towns.
  app.dataset.mercatoAperto='officina';
  try{dialog.showModal();return true;}catch{
   window.removeEventListener('message',close);dialog.remove();currentDialog=null;
   app.removeAttribute('data-mercato-aperto');return false;
  }
 }
 Object.defineProperty(window,'CampagnaOfficina',{value:Object.freeze({staged:true,open}),writable:false,configurable:false});
})();
