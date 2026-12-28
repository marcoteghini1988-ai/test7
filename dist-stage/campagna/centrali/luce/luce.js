(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const here=new URL('./',document.currentScript.src), plantId=['crediti','energia'];
// R147-luce-aisle: prepare both original first frames as the city loads.
// Modal entry is held until the two workers can be painted in their aisle.
let crewModule;
const warmCrew=()=>crewModule??=(import(new URL('../r134-crew.mjs',here).href)
 .then(async m=>{await m.prepareLuceCrews();return m;})
 .catch(error=>{crewModule=null;console.warn('Preparazione tecnici Luce',error);return null;}));
if(new URL(location.href).searchParams.get('c')==='luce')void warmCrew();
const titleFor={crediti:'Deposito Crediti',energia:'Deposito Energia'};
const unit={crediti:'Crediti Luce',energia:'Energia Luce'};
const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
const n=v=>fmt.format(v);
const remaining=ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const el=(tag,cls,label)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(label)a.textContent=label;return a;};
const button=(name,cls,click)=>{
 const b=el('button','jade-key cgc-button '+cls,name);b.type='button';
 let touch, suppressClickUntil=0;
 // Some mobile fullscreen iframe configurations dispatch the touch release
 // without synthesizing click after a rail gesture. A stationary touch still
 // activates the real button exactly once; keyboard/mouse stay native.
 b.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;});
 b.addEventListener('pointercancel',()=>touch=null);
 b.addEventListener('pointerup',e=>{
  const down=touch;touch=null;
  if(!down||e.pointerId!==down.id||b.disabled||Math.hypot(e.clientX-down.x,e.clientY-down.y)>12)return;
  suppressClickUntil=performance.now()+500;click(e);
 });
 b.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<suppressClickUntil){e.preventDefault();return;}click(e);});
 return b;
};
const set=(a,t)=>{if(a.textContent!==t)a.textContent=t;};
let opened=false;
function open({slug,eco,onClose,onUpdate,payment}){
 if(slug!=='luce'||!eco?.lucePlant||!payment||opened)return false;
 const plant=eco.lucePlant, dialog=el('dialog','cgc-room luce-plant');
 const machineAudio=window.CentraleTreLampadeAudio?.create(dialog);
 dialog.dataset.city='luce';dialog.setAttribute('aria-label','Centrale delle Tre Lampade');
 const art=el('div','cgc-art luce-art');art.setAttribute('aria-hidden','true');
 const rail=el('div','luce-rail');art.append(rail);
 const views=plantId.map(id=>{
  const stage=el('div','luce-art-pane');stage.dataset.view=id;
  const surface=el('div','luce-superficie'),picture=el('picture','luce-dipinto');
  const portrait=el('source');portrait.media='(max-aspect-ratio:1/1)';portrait.srcset=new URL(id+'-ritratto.webp',here).href;
  const pict=el('img','cgc-image luce-paint');pict.src=new URL(id+'.webp',here);pict.alt='';pict.draggable=false;
  const registration=el('div','luce-registrazione');
  picture.append(portrait,pict);surface.append(picture,registration);stage.append(surface);
  const optics=el('img','luce-optics luce-flusso');
  optics.src=new URL(id+'-luce.webp',here);optics.alt='';optics.draggable=false;
  const stream=el('img','luce-optics luce-flusso-moto');
  stream.src=new URL('flusso-'+id+'.webp',here);stream.alt='';stream.draggable=false;
  registration.append(optics,stream);
  // R134 replaces the old separate head/hand crops with one complete
  // native-motion worker, attached to the existing painted surface.
  const bay=el('div','luce-moduli');
  bay.setAttribute('role','img');
  for(let n=0;n<4;n++){
    const slot=el('div','luce-vano');slot.setAttribute('aria-hidden','true');slot.dataset.indice=String(n);
    const base=el('img','luce-vano-base'),module=el('img','luce-vano-modulo');
    base.src=new URL('vano-luce.webp',here);module.src=new URL('modulo-'+id+'-luce.webp',here);
    for(const im of [base,module]){im.alt='';im.draggable=false;}
    slot.append(base,module);bay.append(slot);
  }
  surface.append(bay);stage.depositRack=bay;
  rail.append(stage);return stage;
 });
 const top=el('header','cgc-heading'),name=el('h2','cgc-name');
 top.append(el('p','cgc-kicker','Centrale delle Tre Lampade'),name);
 const back=button('','cgc-exit eclissi-room-return eclissi-room-return-corner',()=>dialog.close());
 back.title='Torna al villaggio';back.setAttribute('aria-label',back.title);
 back.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 const meter=el('section','cgc-meter'),nav=el('p','luce-gesto');
 nav.setAttribute('aria-live','polite');
 name.setAttribute('aria-live','polite');
 const level=el('p','cgc-level'),amount=el('p','cgc-amount'),rate=el('p','cgc-rate'),
  timer=el('p','luce-tempo'),notice=el('p','cgc-message');
 timer.setAttribute('aria-atomic','true');notice.setAttribute('role','status');
 const growth=el('dl','luce-progressione');
 growth.setAttribute('aria-label','Valori del prossimo miglioramento');
 function field(label){const row=el('div','luce-dato'),value=el('dd');row.append(el('dt','',label),value);growth.append(row);return value;}
 const projectedCapacity=field('Capienza'),projectedRate=field('Produzione / ora');
 const upgrade=button('Migliora il deposito','cgc-upgrade luce-upgrade',()=>begin('start'));
 const speed=button('Accelera','cgc-upgrade luce-speed',()=>begin('speed'));
 const maxLevel=el('button','jade-key cgc-button cgc-upgrade luce-upgrade luce-max','Livello max');
 maxLevel.type='button';maxLevel.disabled=true;maxLevel.hidden=true;
 const pName=n=>n+(n===1?' Prisma':' Prismi');
 meter.append(nav,level,amount,rate,growth,timer,upgrade,speed,maxLevel,notice);
 dialog.append(art,top,back,meter);

 let i=0,tick,gesture,lastState;
 const seenKey='eclissi-stage-luce-art-levels-v1';
 let seen={};try{seen=JSON.parse(localStorage.getItem(seenKey)||'{}')||{};}catch{}
 let finishTimer=0;
 function touchLevel(id,level,shown){
  const before=seen[id];if(!shown||!Number.isInteger(level)||level<1)return;
  if(before!==level){
   seen[id]=level;try{localStorage.setItem(seenKey,JSON.stringify(seen));}catch{}
  }
  if(!Number.isInteger(before)||before>=level)return;
  clearTimeout(finishTimer);dialog.dataset.luceCompletato=id;
  finishTimer=setTimeout(()=>{delete dialog.dataset.luceCompletato;},2300);
 }
 function draw(){
  const status=plant.snapshot(),id=plantId[i],d=status.deposits[id];
  const phase=!status.active?'spento':d.remaining?'lavori':d.balance>=d.capacity?'pieno':'produzione';
  for(let j=0;j<plantId.length;j++){
    const which=plantId[j], deposit=status.deposits[which],rack=views[j].depositRack;
    views[j].dataset.r134Level=String(deposit.level);
    views[j].dataset.r134Build=deposit.remaining&&status.active?String(deposit.level):'';
    views[j].dataset.r134Current=String(j===i);
    const label=(which==='crediti'?'Cartucce crediti':'Prismi energia')+': '+deposit.level+' di 4 installati';
    if(rack.getAttribute('aria-label')!==label)rack.setAttribute('aria-label',label);
    [...rack.children].forEach((slot,n)=>{
      slot.toggleAttribute('data-alimenta',status.active&&n<deposit.level);
      slot.toggleAttribute('data-innesto',!!deposit.remaining&&n===deposit.level);
    });
  }
  touchLevel(id,d.level,true);
  if(lastState&&lastState.id===id&&lastState.level>=1&&lastState.level<d.level){
   set(notice,'Miglioramento completato · livello '+d.level+'.');dialog.dispatchEvent(new Event('luce:deposito-migliorato'));onUpdate?.();
  }
  lastState={id,level:d.level};
  dialog.dataset.chamber=id;dialog.dataset.phase=phase;
  rail.dataset.index=String(i);
  set(name,titleFor[id]);set(nav,'Deposito '+(i+1)+' di 2 · Scorri lateralmente');
  views.forEach((v,j)=>{v.toggleAttribute('data-attiva',j===i);v.inert=j!==i;v.setAttribute('aria-hidden',String(j!==i));});
  set(level,status.active?'Livello '+d.level+' / 4 · '+titleFor[id]:'Centrale da ricostruire');
  set(amount,unit[id]+' · '+n(d.balance)+' / '+n(d.capacity));
  set(rate,!status.active?'Produzione ferma. Torna in città e seleziona Ricostruisci.':d.balance>d.capacity?'Saldo conservato oltre la capienza attuale.':d.balance===d.capacity?'Deposito pieno.':
   '+'+n(d.rate)+' / ora'+(id==='crediti'?' · Da zero a pieno in 4 giorni.':''));
  const working=!!d.remaining,available=status.active&&d.nextCost!==null&&!working;
  const atMax=status.active&&d.nextCost===null&&!working;
  maxLevel.hidden=!atMax;
  timer.hidden=!status.active||atMax;
  growth.hidden=!status.active||d.nextCapacity===null;
  if(!growth.hidden){set(projectedCapacity,n(d.capacity)+' → '+n(d.nextCapacity));set(projectedRate,n(d.rate)+' → '+n(d.nextRate));}
  const dashes=' · ';
  set(timer,working?'Miglioramento '+d.level+' di 3 in corso'+dashes+remaining(d.remaining):
   d.nextCost===null?'Deposito al massimo':'Miglioramento '+d.level+' di 3'+dashes+d.nextCost+' Crediti Luce'+dashes+d.nextMinutes+' min');
  upgrade.hidden=!available;speed.hidden=!status.active||!working;
  if(available){
   set(upgrade,'Migliora il deposito');
   upgrade.setAttribute('aria-label','Migliora '+titleFor[id].toLowerCase()+' per '+d.nextCost+' Crediti Luce');
   upgrade.title=id==='crediti'?'Installa una cartuccia crediti':'Installa un prisma energia';
  }
  if(!speed.hidden){const q=plant.quoteSpeed(id);set(speed,q.ok?'Accelera · '+pName(q.prisms):'Accelera');}
 }
 function switchTo(j){
  if(j<0||j>=plantId.length||j===i||payment.openNow)return;
  i=j;lastState=null;set(notice,'');draw();
 }
 function quote(id,kind){
  const q=(kind==='speed'?plant.quoteSpeed:plant.quote)(id);
  if(!q.ok)return null;
  if(kind==='speed')return {ok:true,total:[[q.prisms===1?'Prisma':'Prismi',q.prisms]],paid:[],short:[],
   prisms:q.prisms,detail:titleFor[id]+' · Completa subito il miglioramento in corso.',revision:q.revision,raw:q};
  return {ok:true,total:[['Crediti Luce',q.cost]],paid:[['Crediti Luce',q.credits]],short:[['Crediti Luce',q.missing]],
   prisms:q.prisms,detail:titleFor[id]+' · Livello '+q.from+' → '+(q.from+1)+' · '+q.minutes+' min.',revision:q.revision,raw:q};
 }
 async function begin(kind='start'){
  if(payment.openNow)return;
  const id=plantId[i],approved=await payment.open({id:kind==='speed'?'preventivo-accelera-luce':'preventivo-deposito-luce',
   title:(kind==='speed'?'Costo dell’accelerazione · ':'Costo · ')+titleFor[id],
   read:()=>quote(id,kind),valid:()=>dialog.open&&plantId[i]===id,
   onInvalid:()=>{set(notice,'Il potenziamento non è disponibile.');draw();}});
  if(!approved||!dialog.open||plantId[i]!==id)return;
  const result=(kind==='speed'?plant.speed:plant.start)(id,approved);
  if(result.ok){if(kind==='start')set(notice,'Miglioramento iniziato.');onUpdate?.();}
  else set(notice,result.reason==='quote'?'Saldo o livello cambiato. Controlla il costo aggiornato.':'Non è stato possibile aggiornare il deposito.');
  draw();
  if(result.ok)(kind==='start'?speed:upgrade.hidden?back:upgrade).focus({preventScroll:true});
 }
  dialog.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||payment.openNow||e.target.closest('button'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};
 });
 const clearDrag=()=>{gesture=null;delete rail.dataset.drag;rail.style.removeProperty('--luce-drag');};
 dialog.addEventListener('pointermove',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.horizontal){
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){clearDrag();return;}
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.3)return;
   gesture.horizontal=true;rail.dataset.drag='true';
   try{dialog.setPointerCapture(e.pointerId);}catch{}
  }
  const between=i===0?Math.min(0,dx):Math.max(0,dx);
  rail.style.setProperty('--luce-drag',Math.max(-dialog.clientWidth,Math.min(dialog.clientWidth,between))+'px');
 });
 dialog.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const {x,y}=gesture,dx=e.clientX-x,dy=e.clientY-y;
  clearDrag();
  if(Math.abs(dx)>=45&&Math.abs(dx)>=Math.abs(dy)*1.3)switchTo(i+(dx<0?1:-1));
 });
 dialog.addEventListener('pointercancel',clearDrag);
 dialog.addEventListener('lostpointercapture',clearDrag);
 dialog.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return;}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();switchTo(e.key==='ArrowRight'?1:0);}
 });
 let parentFrame,parentHud,hudSize;
 const frameHud=()=>{
  try{
   parentFrame=window.frameElement;
   if(parentFrame?.dataset.territorio!=='luce'){parentFrame=null;return;}
   parentFrame.dataset.luceImmersione='true';
   parentHud=parentFrame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!parentHud)return;
   const updateHud=()=>dialog.style.setProperty('--luce-hud-bottom',Math.max(0,parentHud.getBoundingClientRect().bottom-parentFrame.getBoundingClientRect().top)+'px');
   hudSize=new ResizeObserver(updateHud);hudSize.observe(parentHud);hudSize.observe(parentFrame);updateHud();
  }catch{}
 };
 const releaseHud=()=>{hudSize?.disconnect();if(parentFrame)delete parentFrame.dataset.luceImmersione;};
 dialog.addEventListener('close',()=>{machineAudio?.close();clearInterval(tick);clearTimeout(finishTimer);releaseHud();payment.close();dialog.remove();opened=false;onClose?.();},{once:true});
 document.body.append(dialog);
 opened=true;
 const show=m=>{
  if(!dialog.isConnected){opened=false;return;}
  try{
   draw();m?.mountRegionalCrews(dialog,views,'luce');dialog.showModal();
   machineAudio?.arm();frameHud();tick=setInterval(draw,1000);back.focus({preventScroll:true});
  }catch(error){machineAudio?.close();releaseHud();dialog.remove();opened=false;onClose?.();console.warn('Apertura Centrale delle Tre Lampade',error);}
 };
 void warmCrew().then(show);
 return true;
}
window.CentraleTreLampade=Object.freeze({open});
})();
