(()=>{
'use strict';
const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const source=new URL('stanza.webp',base).href;
const paint=new Image();paint.decoding='async';paint.src=source;
let dialog=null,opening=false;
const officialExit='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
async function open({onClose,onError}={}){
 if(opening||dialog?.isConnected)return false;
 opening=true;
 try{
  await paint.decode();
  if(!paint.naturalWidth)throw Error();
  const el=document.createElement('dialog');el.className='fd-room';
  el.setAttribute('aria-label','Stanza delle decisioni');
  const scene=paint.cloneNode();scene.className='fd-art';scene.draggable=false;
  scene.alt='Un addetto al centro della sala, tre contenitori chiusi e una botola separata nel pavimento.';
  const exit=document.createElement('button');exit.type='button';exit.className='fd-exit';
  exit.setAttribute('aria-label','Torna a Città Fulmine');exit.title='Torna a Città Fulmine';exit.innerHTML=officialExit;
  const close=()=>{
   if(!el.isConnected)return;
   el.close();el.remove();dialog=null;delete app.dataset.decisioniInterno;
   app.dispatchEvent(new Event('fulmine:presenza'));onClose?.();
  };
  exit.addEventListener('click',close);
  el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();close();});
  el.append(scene,exit);dialog=el;document.body.append(el);el.showModal();
  app.dataset.decisioniInterno='aperto';app.dispatchEvent(new Event('fulmine:presenza'));
  exit.focus({preventScroll:true});return true;
 }catch{
  dialog?.remove();dialog=null;onError?.();return false;
 }finally{opening=false;}
}
window.FulmineDecisioni=Object.freeze({open});
})();
