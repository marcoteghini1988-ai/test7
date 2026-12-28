(() => {
 'use strict';
 const towns=new Set(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
 let active;
 const r141Owner={};
 function r141CompletionSound(){try{const bus=window.top.__eclissiR81Bus,valid=()=>!document.hidden&&localStorage.getItem('eclissi_muted_sfx')!=='true'&&!(Number(localStorage.getItem('eclissi_volume_sfx'))===0&&localStorage.getItem('eclissi_volume_sfx')!==null);if(valid())bus?.play(r141Owner,'r86-crypt-restored',valid,.52)}catch{}}
 window.openCampaignMarket=({city,eco,label,onClose=()=>{}})=>{
  if(active||!towns.has(city)||!eco?.market||typeof HTMLDialogElement==='undefined')return false;
  const from=document.activeElement, dialog=document.createElement('dialog'), frame=document.createElement('iframe');
  dialog.setAttribute('aria-label','Mercato del territorio');frame.title=label|| (city==='fulmine'?'Mercato di Voltèra':'Mercato del territorio');
  Object.assign(dialog.style,{position:'fixed',inset:'0',width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',padding:'0',margin:'0',border:'0',background:'#0a1018'});
  Object.assign(frame.style,{width:'100%',height:'100%',display:'block',border:'0'});
  const src=new URL('../../',document.currentScript?.src||scriptUrl);
  src.searchParams.set('mercatoTerritorio',city);
  src.searchParams.set('lang',window.CityJade?.lang||new URL(location.href).searchParams.get('lang')||'it');
  const stagedFinite=window.__eclissiStageStorage===true&&typeof eco.market.prismQuote==='function';
  const panoramaMercatoLocale=window.__eclissiStageStorage===true&&["acqua","ghiaccio","gravita","metallo"].includes(city)
   ? new URL('./locali/'+city+'.webp',scriptUrl).href
   : null;
  frame.campaignMarket=Object.freeze({city,...(panoramaMercatoLocale?{panoramaMercatoLocale}:{}),snapshot:()=>eco.market.snapshot(),commit:entry=>eco.market.commit(entry),upgradeQuote:()=>eco.market.upgradeQuote?.(),upgrade:approved=>{const result=eco.market.upgrade?.(approved);if(result){window.dispatchEvent(new CustomEvent('eclissi:territory-shop-level',{detail:{city,level:result.level}}));window.EclissiImprovementVeil?.play(frame,'shop-upgrade');}return result;},
   ...(stagedFinite?{prismQuote:price=>eco.market.prismQuote(price)}:{})});
  frame.src=src.href;
  function close(){
   if(active!==dialog)return;
   document.getElementById('app')?.removeAttribute('data-mercato-aperto');
   removeEventListener('message',onMessage);active=null;dialog.remove();onClose();
   if(from?.isConnected)from.focus({preventScroll:true});
  }
  function onMessage(e){if(e.source===frame.contentWindow&&e.origin===location.origin&&e.data?.type==='campaign-market-close')close();}
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  addEventListener('message',onMessage);dialog.append(frame);document.body.append(dialog);active=dialog;
  document.getElementById('app')?.setAttribute('data-mercato-aperto','');
  try{dialog.showModal();}catch(e){close();console.error(e);return false;}
  return true;
 };
 window.upgradeCampaignMarket=async({city,eco,target,valid=()=>true,onUpdate=()=>{}})=>{
  if(!towns.has(city)||!eco?.market||!valid())return false;
  const preview=window.CampagnaCentrale?.previewPayment||window.FulmineDialoghi?.previewPayment;
  if(!preview)return false;
  const label=eco.status().element,credits='Crediti '+label;
  const read=()=>{const q=eco.market.upgradeQuote?.();if(!valid()||!q?.payable)return null;return {ok:true,total:[[credits,q.price]],paid:[[credits,q.credits]],short:[[credits,q.missing]],prisms:q.prisms,detail:'Livello '+q.from+' → '+q.target,revision:q.revision,quote:q};};
  const accepted=await preview({id:'r141-shop-upgrade',title:'Migliora lo Shop',read,valid});
  if(!accepted||!valid())return false;
  const live=read();if(!live||JSON.stringify(live)!==JSON.stringify(accepted))return false;
  const result=eco.market.upgrade(accepted.quote);
  if(!result)return false;
  window.dispatchEvent(new CustomEvent('eclissi:territory-shop-level',{detail:{city,level:result.level}}));
  window.EclissiImprovementVeil?.play(target,'shop-upgrade');r141CompletionSound();onUpdate(result);
  return true;
 };
 const scriptUrl=document.currentScript.src;
})();
