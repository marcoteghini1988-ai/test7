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
    if(current.prisms)modal.append(missing);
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
