(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const here=new URL('./',document.currentScript.src), plantId=['crediti','energia'];
const titleFor={crediti:'Deposito Crediti',energia:'Deposito Energia'};
const unit={crediti:'Crediti Luce',energia:'Energia Luce'};
const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
const n=v=>fmt.format(v);
const remaining=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const el=(tag,cls,label)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(label)a.textContent=label;return a;};
const button=(name,cls,click)=>{const b=el('button','jade-key cgc-button '+cls,name);b.type='button';b.addEventListener('click',click);return b;};
const set=(a,t)=>{if(a.textContent!==t)a.textContent=t;};
let opened=false;
function open({slug,eco,onClose,onUpdate,payment}){
 if(slug!=='luce'||!eco?.lucePlant||!payment||opened)return false;
 const plant=eco.lucePlant, dialog=el('dialog','cgc-room luce-plant');
 dialog.dataset.city='luce';dialog.setAttribute('aria-label','Centrale delle Tre Lampade');
 const art=el('div','cgc-art luce-art');art.setAttribute('aria-hidden','true');
 const ambient=el('div','luce-ambient');art.append(ambient);
 const views=plantId.map(id=>{
  const stage=el('div','luce-art-pane');stage.dataset.view=id;
  const pict=el('img','cgc-image luce-paint');pict.src=new URL(id+'.webp',here);pict.alt='';pict.draggable=false;
  stage.append(pict);
  for(const part of ['sorgente','condotti','raccolta']){
   const optics=el('img','luce-optics luce-'+part);
   optics.src=new URL(id+'-luce.webp',here);optics.alt='';optics.draggable=false;
   stage.append(optics);
  }
  const operator=el('div','luce-operatore');operator.dataset.lavoro=id==='crediti'?'controlla la cartuccia dei crediti':'regola il prisma del deposito';
  operator.style.setProperty('--tech-atlas','url('+new URL('operatori.webp',here).href+')');
  operator.append(el('span','luce-tecnico'));
  stage.append(operator);
  art.append(stage);return stage;
 });
 const top=el('header','cgc-heading'),name=el('h2','cgc-name');
 top.append(el('p','cgc-kicker','Centrale delle Tre Lampade'),name);
 const back=button('','cgc-exit eclissi-room-return eclissi-room-return-corner',()=>dialog.close());
 back.title='Torna al villaggio';back.setAttribute('aria-label',back.title);
 back.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 const meter=el('section','cgc-meter'),nav=el('nav','cgc-views');
 nav.setAttribute('aria-label','Stanze della centrale');
 const tabs=plantId.map((id,i)=>button(titleFor[id],'cgc-tab',()=>switchTo(i)));
 nav.append(...tabs);
 const prev=button('‹','cgc-prev',()=>switchTo(0)),next=button('›','cgc-next',()=>switchTo(1));
 prev.setAttribute('aria-label','Vai al deposito Crediti');next.setAttribute('aria-label','Vai al deposito Energia');
 const level=el('p','cgc-level'),amount=el('p','cgc-amount'),rate=el('p','cgc-rate'),
  timer=el('p','luce-tempo'),notice=el('p','cgc-message');
 timer.setAttribute('aria-atomic','true');notice.setAttribute('role','status');
 const upgrade=button('Potenzia deposito','cgc-upgrade',begin);
 meter.append(nav,level,amount,rate,timer,upgrade,notice);
 dialog.append(art,top,back,prev,next,meter);
 let i=0,tick,gesture,lastState;
 function draw(){
  const status=plant.snapshot(),id=plantId[i],d=status.deposits[id];
  const phase=!status.active?'spento':d.remaining?'lavori':d.balance>=d.capacity?'pieno':'produzione';
  if(lastState&&lastState.id===id&&lastState.level>=1&&lastState.level<d.level){
   set(notice,'Miglioramento completato · livello '+d.level+'.');onUpdate?.();
  }
  lastState={id,level:d.level};
  if(dialog.dataset.chamber!==id)ambient.style.backgroundImage='url('+new URL(id+'.webp',here).href+')';
  dialog.dataset.chamber=id;dialog.dataset.phase=phase;
  set(name,titleFor[id]);views.forEach((v,j)=>v.hidden=j!==i);
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  prev.hidden=i===0;next.hidden=i===1;
  set(level,status.active?'Livello '+d.level+' / 4 · '+titleFor[id]:'Centrale da ricostruire');
  set(amount,unit[id]+' · '+n(d.balance)+' / '+n(d.capacity));
  set(rate,!status.active?'Produzione ferma.':d.balance>d.capacity?'Saldo conservato oltre la capienza attuale.':d.balance===d.capacity?'Deposito pieno.':
   '+'+n(d.rate)+' / ora'+(id==='crediti'?' · Da zero a pieno in 4 giorni.':''));
  timer.hidden=!d.remaining;
  if(d.remaining)set(timer,'Miglioramento in corso · '+remaining(d.remaining));
  upgrade.hidden=!status.active||d.nextCost===null||!!d.remaining;
  if(!upgrade.hidden)set(upgrade,'Potenzia deposito · '+d.nextCost+' Crediti Luce');
 }
 function switchTo(j){
  if(j===i||payment.openNow)return;
  i=j;lastState=null;set(notice,'');draw();tabs[j].focus({preventScroll:true});
 }
 function quote(id){
  const q=plant.quote(id);
  if(!q.ok)return null;
  return {ok:true,total:[['Crediti Luce',q.cost]],paid:[['Crediti Luce',q.credits]],short:[['Crediti Luce',q.missing]],
   prisms:q.prisms,detail:titleFor[id]+' · Livello '+q.from+' → '+(q.from+1)+' · '+q.minutes+' min.',revision:q.revision,raw:q};
 }
 async function begin(){
  if(payment.openNow)return;
  const id=plantId[i],approved=await payment.open({id:'preventivo-deposito-luce',title:'Costo · '+titleFor[id],
   read:()=>quote(id),valid:()=>dialog.open&&plantId[i]===id,
   onInvalid:()=>{set(notice,'Il potenziamento non è disponibile.');draw();}});
  if(!approved||!dialog.open||plantId[i]!==id)return;
  const result=plant.start(id,approved);
  if(result.ok){set(notice,'Miglioramento avviato. L’altro deposito resta indipendente.');onUpdate?.();}
  else set(notice,result.reason==='quote'?'Saldo o livello cambiato. Controlla il costo aggiornato.':'Non è stato possibile avviare il lavoro.');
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
 dialog.addEventListener('close',()=>{clearInterval(tick);payment.close();dialog.remove();opened=false;onClose?.();},{once:true});
 document.body.append(dialog);
 try{draw();dialog.showModal();opened=true;tick=setInterval(draw,1000);back.focus({preventScroll:true});return true;}
 catch{dialog.remove();opened=false;return false;}
}
window.CentraleTreLampade=Object.freeze({open});
})();
