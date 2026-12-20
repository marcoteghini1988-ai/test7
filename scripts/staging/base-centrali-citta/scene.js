(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const here=new URL('./',document.currentScript.src);
const supported=new Set(['acqua','fuoco','ghiaccio','gravita','luce','metallo','ombra','terra','vento']);
const safe=(v)=>Number.isFinite(v)&&v>=0?v:0;
const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
const messages={
 inactive:'Prima restaura la Centrale dal villaggio.',
 max:'La Centrale è già al livello massimo.',
 quote:'Il conto è cambiato. Controlla il nuovo preventivo.',
 storage:'Non è stato possibile salvare il potenziamento.',
 invalid:'Il potenziamento non è disponibile.',
};
const make=(name,cls,value)=>{
 const el=document.createElement(name);if(cls)el.className=cls;if(value)el.textContent=value;return el;
};
function key(label,cls,fn){
 const b=make('button','jade-key cgc-button '+cls,label);b.type='button';b.addEventListener('click',fn);return b;
}
let active;
function open({slug,element,title,description,eco,onClose,onUpdate}={}){
 if(!supported.has(slug)||!eco?.crypt?.balance||!eco?.crypt?.resource||!eco?.quoteUpgrade||active?.open)return false;
 const dialog=make('dialog','cgc-room');
 dialog.dataset.city=slug;
 dialog.setAttribute('aria-label',title);
 const art=make('div','cgc-art');art.setAttribute('aria-hidden','true');
 const panes=['crediti','energia'].map(name=>{
  const image=make('img','cgc-image');image.src=new URL('arte/'+slug+'-'+name+'.webp',here).href;
  image.alt='';image.draggable=false;image.decoding='async';image.dataset.view=name;art.append(image);return image;
 });
 const top=make('header','cgc-heading');
 const label=make('p','cgc-kicker',title),heading=make('h2','cgc-name');
 const exit=key('','cgc-exit eclissi-room-return eclissi-room-return-corner',()=>dialog.close());
 exit.setAttribute('aria-label','Torna al villaggio');exit.title='Torna al villaggio';
 exit.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(label,heading);
 const nav=make('nav','cgc-views');nav.setAttribute('aria-label','Stanze della centrale');
 const names=['Deposito Crediti','Deposito Energia'];
 const previous=key('‹','cgc-prev',()=>switchTo(0));previous.setAttribute('aria-label','Vai al deposito Crediti');
 const next=key('›','cgc-next',()=>switchTo(1));next.setAttribute('aria-label','Vai al deposito Energia');
 const tabs=names.map((name,i)=>key(name,'cgc-tab',()=>switchTo(i)));nav.append(...tabs);
 const bottom=make('section','cgc-meter');bottom.setAttribute('aria-label','Stato della produzione');
 const level=make('p','cgc-level'),amount=make('p','cgc-amount'),rate=make('p','cgc-rate');
 const info=make('p','cgc-message');info.setAttribute('role','status');
 const upgrade=key('Potenzia la centrale','cgc-upgrade',begin);
 bottom.append(level,amount,rate,upgrade,info);
 dialog.append(art,top,exit,nav,previous,next,bottom);document.body.append(dialog);
 let current=0,quoteDialog=null,timer;
 let gesture;
 function put(node,value){if(node.textContent!==value)node.textContent=value;}
 function draw(){
  const status=eco.status(),isCredits=current===0,working=status.level>0;
  const count=isCredits?eco.crypt.balance():eco.crypt.resource();
  const cap=isCredits?safe(status.creditCapacity):safe(status.capacity);
  const number=isCredits?safe(status.creditsPerMinute)*60:safe(status.energyPerMinute);
  const unit=isCredits?'Crediti '+element:'Energia '+element;
  put(heading,names[current]);dialog.dataset.chamber=isCredits?'crediti':'energia';
  panes.forEach((image,i)=>image.hidden=i!==current);
  tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
  previous.hidden=isCredits;next.hidden=!isCredits;
  put(level,working?'Livello '+status.level+' della centrale':'Centrale da ricostruire');
  put(amount,unit+' · '+fmt.format(safe(count))+' / '+fmt.format(cap));
  put(rate,!working?'Produzione ferma. Torna in città per il restauro.':
   (cap>0&&count>=cap?'Deposito pieno.': '+'+fmt.format(number)+(isCredits?' / ora':' / min'))+
   (isCredits?' · Da zero a pieno in 4 giorni.':''));
  upgrade.hidden=!working||status.nextUpgrade===null;
  if(!upgrade.hidden)put(upgrade,'Potenzia la centrale · '+status.nextUpgrade+' Crediti');
 }
 function switchTo(i){
  if(current===i||quoteDialog?.open)return;
  current=i;draw();tabs[i].focus({preventScroll:true});
 }
 function begin(){
  if(quoteDialog?.open)return;
  const quote=eco.quoteUpgrade();
  if(!quote.ok){put(info,messages[quote.reason]||messages.invalid);draw();return;}
  const confirm=make('dialog','cgc-confirm');
  confirm.setAttribute('aria-label','Conferma potenziamento');
  const h=make('h3','','Confermi il potenziamento?');
  const value=make('p','', 'Livello '+quote.from+' → '+(quote.from+1)+'.');
  const money=make('p','cgc-quote',fmt.format(quote.credits)+' Crediti '+element+
    (quote.prisms?' + '+quote.prisms+(quote.prisms===1?' Prisma':' Prismi'):''));
  const detail=make('small','',quote.prisms?'Quota non coperta: '+quote.missing+' Crediti. Un Prisma copre fino a 2 Crediti nel collaudo.':
    'Dal nuovo livello aumentano produzione e capienza della centrale.');
  const buttons=make('div','cgc-actions');
  const cancel=key('Annulla','',()=>confirm.close());
  const approve=key('Conferma','',()=>{
   approve.disabled=true;
   const reply=eco.upgrade(quote);
   confirm.close();
   if(reply.ok){onUpdate?.();put(info,'Potenziamento completato.');}
   else put(info,messages[reply.reason]||messages.invalid);
   draw();
  });
  buttons.append(cancel,approve);confirm.append(h,value,money,detail,buttons);
  document.body.append(confirm);quoteDialog=confirm;
  confirm.addEventListener('close',()=>{confirm.remove();quoteDialog=null;if(!upgrade.hidden)upgrade.focus({preventScroll:true});else tabs[current].focus({preventScroll:true});},{once:true});
  confirm.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();confirm.close();}});
  try{confirm.showModal();cancel.focus();}catch{confirm.remove();quoteDialog=null;}
 }
 dialog.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.target.closest('button'))gesture=[e.pointerId,e.clientX,e.clientY];});
 dialog.addEventListener('pointerup',e=>{
  if(!gesture||gesture[0]!==e.pointerId)return;const [,x,y]=gesture;gesture=null;
  const dx=e.clientX-x,dy=e.clientY-y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.25)switchTo(dx>0?0:1);
 });
 dialog.addEventListener('pointercancel',()=>gesture=null);
 dialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return;}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();switchTo(e.key==='ArrowRight'?1:0);}
 });
 dialog.addEventListener('close',()=>{clearInterval(timer);if(quoteDialog?.open)quoteDialog.close();dialog.remove();active=null;onClose?.();},{once:true});
 try{draw();dialog.showModal();active=dialog;timer=setInterval(draw,1000);exit.focus({preventScroll:true});return true;}
 catch{dialog.remove();active=null;return false;}
}
window.CampagnaCentrale=Object.freeze({open});
})();
