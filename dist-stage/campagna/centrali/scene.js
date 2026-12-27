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
/* Stage-only native payments. A quote is read-only until the caller receives its accepted raw snapshot. */
const stagePaymentSteps=(()=>{
 const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
 const canRead=q=>!!q&&q.ok===true&&Number.isSafeInteger(q.prisms)&&q.prisms>=0&&Array.isArray(q.total)&&Array.isArray(q.paid)&&Array.isArray(q.short);
 const phrase=rows=>rows.filter(([,n])=>Number.isFinite(n)&&n>0).map(([label,n])=>fmt.format(n)+' '+label).join(' + ')||'Nessuno';
 const fingerprint=q=>JSON.stringify([q.total,q.paid,q.short,q.prisms,q.detail??'',q.revision??null]);
 const pName=n=>fmt.format(n)+' '+(n===1?'Prisma':'Prismi');
 let currentPayment=null;
 function quote(read){try{const q=read();return canRead(q)?q:null;}catch{return null;}}
 function open({id,title,read,valid=()=>true,onInvalid,origin=document.activeElement}){
  if(currentPayment)return Promise.resolve(null);
  const initial=quote(read);
  if(!initial||!valid()){onInvalid?.();return Promise.resolve(null);}
  return new Promise(resolve=>{
   let dlg=null,done=false;
   const ticket={abort:()=>finish(null)};
   currentPayment=ticket;
   const el=(name,value)=>{const e=document.createElement(name);if(value)e.textContent=value;return e;};
   function finish(value){
    if(done)return;done=true;
    if(currentPayment===ticket)currentPayment=null;
    close();
    if(origin?.isConnected)origin.focus({preventScroll:true});
    resolve(value);
   }
   function close(){const old=dlg;dlg=null;if(old?.open)old.close();old?.remove();}
   function render(mode,current,message=''){
    close();
    const modal=el('dialog');dlg=modal;
    modal.id=mode==='confirm'?id+'-conferma':id;
    modal.className='jade-panel stage-prism-compact';
    modal.style.cssText='box-sizing:border-box;width:min(27rem,calc(100% - 24px));max-width:100%;margin:auto;padding:16px;border:1px solid #ae9767;border-radius:12px;background:linear-gradient(150deg,#28403d,#142b2b 59%,#0f1d22);color:#fff3d4;box-shadow:0 12px 35px #000b;font:600 14px/1.35 system-ui;text-align:left;';
    modal.setAttribute('aria-labelledby',modal.id+'-titolo');
    const heading=el('h2',mode==='confirm'?'Confermi la spesa in Prismi?':title);heading.id=modal.id+'-titolo';
    heading.style.cssText='font:700 clamp(18px,4.7vw,22px)/1.14 Georgia;margin:0 0 7px;color:#ffe4ad';
    const total=el('p','Prezzo: '+phrase(current.total)+'.');
    const havePaid=current.paid.some(([,n])=>Number.isFinite(n)&&n>0);
    const split=el('p',current.prisms?'Paghi '+(havePaid?phrase(current.paid)+' + ':'')+pName(current.prisms)+'.':
     havePaid?'Paghi '+phrase(current.paid)+'.':'Nessuna spesa.');
    const missing=el('p',current.prisms?'Mancano: '+phrase(current.short)+'.':'');
    const detail=el('small',message||current.detail||'');
    if(message)detail.setAttribute('role','status');
    detail.style.cssText='display:block;min-height:0;color:#e4ddc9';
    for(const n of [total,split,missing])n.style.margin='4px 0';
    const buttons=el('nav');buttons.setAttribute('aria-label','Scelta del pagamento');buttons.style.cssText='display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:12px';
    const makeKey=(text,action)=>{
     const btn=el('button',text);btn.type='button';btn.className='jade-key';
     btn.style.cssText='min-height:44px;padding:6px 12px;border:1px solid #d5b571;border-radius:22px;background:radial-gradient(ellipse at top,#348d7b,#0d6258 54%,#12363b);color:#fff5d6;font:700 14px Georgia;';
     btn.addEventListener('click',action);return btn;
    };
    const cancel=makeKey('Annulla',()=>finish(null));
    cancel.autofocus=true;
    const approve=makeKey(mode==='quote'&&current.prisms?'Usa '+pName(current.prisms):'Conferma',()=>{
     const updated=quote(read);
     if(!updated||!valid()){finish(null);onInvalid?.();return;}
     if(fingerprint(updated)!==fingerprint(current)){
      render('quote',updated,'Il preventivo è cambiato. Controlla il nuovo importo.');
      return;
     }
     if(mode==='quote'&&updated.prisms>0){render('confirm',updated);return;}
     finish(updated.raw??updated);
    });
    buttons.append(cancel,approve);modal.append(heading,total,split);
    if(current.prisms&&current.short.some(([,amount])=>amount>0))modal.append(missing);
    if(detail.textContent)modal.append(detail);
    modal.append(buttons);document.body.append(modal);
    modal.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();if(dlg===modal)finish(null);});
    modal.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
    modal.addEventListener('close',()=>{if(dlg===modal)finish(null);},{once:true});
    try{modal.showModal();cancel.focus({preventScroll:true});}catch{finish(null);}
   }
   render('quote',initial);
  });
 }
 return Object.freeze({open,close(){currentPayment?.abort();},get openNow(){return !!currentPayment;}});
})();

const adaptCentralQuote= (element,raw)=>{
  if(!raw?.ok)return null;
  const label='Crediti '+element;
  return {ok:true,total:[[label,raw.cost]],paid:[[label,raw.credits]],short:[[label,raw.missing]],prisms:raw.prisms,
   detail:'Livello '+raw.from+' → '+(raw.from+1)+'.',revision:raw.revision,raw};
 };
let active;
function open({slug,element,title,description,eco,onClose,onUpdate}={}){
 if(slug==='luce'&&eco?.lucePlant&&window.CentraleTreLampade?.open)return window.CentraleTreLampade.open({slug,element,title,description,eco,onClose,onUpdate,payment:stagePaymentSteps});
 if(slug!=='luce'&&eco?.plantDeposits&&window.CentraleDepositiTerritori?.open)return window.CentraleDepositiTerritori.open({slug,element,title,description,eco,onClose,onUpdate,payment:stagePaymentSteps});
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
 bottom.append(nav,level,amount,rate,upgrade,info);
 dialog.append(art,top,exit,previous,next,bottom);document.body.append(dialog);
 let current=0,timer;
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
  if(current===i||stagePaymentSteps.openNow)return;
  current=i;draw();tabs[i].focus({preventScroll:true});
 }
 async function begin(){
  if(stagePaymentSteps.openNow)return;
  const quote=await stagePaymentSteps.open({id:'preventivo-centrale-generica',title:'Costo del potenziamento',
   read:()=>adaptCentralQuote(element,eco.quoteUpgrade()),valid:()=>dialog.open,
   onInvalid:()=>{const q=eco.quoteUpgrade();put(info,messages[q.reason]||messages.invalid);draw();}});
  if(!quote||!dialog.open)return;
  const reply=eco.upgrade(quote);
  if(reply.ok){onUpdate?.();put(info,'Potenziamento completato.');window.EclissiImprovementVeil?.play(panes[current],'potenziamento-centrale');}
  else {put(info,messages[reply.reason]||messages.invalid);if(reply.reason==='quote')void begin();}
  draw();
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
 dialog.addEventListener('close',()=>{clearInterval(timer);stagePaymentSteps.close();dialog.remove();active=null;onClose?.();},{once:true});
 try{draw();dialog.showModal();active=dialog;timer=setInterval(draw,1000);exit.focus({preventScroll:true});return true;}
 catch{dialog.remove();active=null;return false;}
}
window.CampagnaCentrale=Object.freeze({open,previewPayment:stagePaymentSteps.open,quoteView:adaptCentralQuote});
})();
