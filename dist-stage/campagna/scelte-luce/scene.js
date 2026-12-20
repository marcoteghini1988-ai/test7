(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const source=new URL('stanza.webp',base).href, demoKey='eclissi.collaudo.luce.decisioni.amici.v1';
const paint=new Image();paint.decoding='async';paint.src=source;
let dialog=null,opening=false;
const positions=[[209,725,146,111],[450,725,141,111],[688,725,149,111]], profileBoxes=[[253,220,140,302],[446,220,147,302],[643,220,147,302]], keeperBox=[79,372,104,197];
function playerLetters(){
 const key='eclissi.collaudo.luce.decisioni.lettere.v1';
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ';
 try{
  const saved=localStorage.getItem(key);
  if(saved&&/^[A-HJ-NP-Z]{3}$/.test(saved))return [...saved];
  const sample=new Uint8Array(3);crypto.getRandomValues(sample);
  const combo=Array.from(sample,n=>alphabet[n%alphabet.length]);
  localStorage.setItem(key,combo.join(''));return combo;
 }catch{return ['L','U','C'];}
}
const rewards=['Crediti Luce','Pacchetto Luce','Energia Luce'];
const officialExit='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const node=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;};
const button=(text,action,cls='lsc-action')=>{const b=node('button',cls,text);b.type='button';b.addEventListener('click',action);return b;};
const pos=(el,[x,y,w,h])=>{for(const [k,v] of [['left',x/1024],['top',y/1536],['width',w/1024],['height',h/1536]])el.style[k]=(v*100)+'%';return el;};
function load(){
 try{const x=JSON.parse(sessionStorage.getItem(demoKey)||'{}');
  const count=Number.isInteger(x.count)?Math.min(3,Math.max(0,x.count)):0;
  return {count,unlocked:count===3&&x.unlocked===true};
 }catch{return{count:0,unlocked:false};}
}
async function open({onClose,onError}={}){
 if(opening||dialog?.isConnected)return false;opening=true;
 try{
  await paint.decode();if(!paint.naturalWidth)throw Error('Missing room');
  const el=node('dialog','lsc-room');el.dataset.luceScelte='';el.setAttribute('aria-label','Sala delle Scelte');
  const letters=playerLetters();
  const world=node('div','lsc-world'), scene=paint.cloneNode();scene.className='lsc-art';scene.draggable=false;scene.alt='';
  world.append(scene);
  const title=node('header','lsc-title');
  title.append(node('h2','','Sala delle Scelte'));
  const exit=button('',close,'lsc-exit');exit.setAttribute('aria-label','Torna in città');exit.title='Torna in città';exit.innerHTML=officialExit;
  const panel=node('section','lsc-panel');panel.hidden=true;
  const status=node('p','lsc-status');status.setAttribute('role','status');
  const footer=node('div','lsc-footer');footer.setAttribute('aria-label','Aiuti ricevuti');
  const output=node('span','lsc-count');
  const simulate=button('Simula l’aiuto di un amico',showFriend);
  const reset=button('Azzera gli aiuti simulati',()=>{s={count:0,unlocked:false};save();clearPanel();update();simulate.focus();},'lsc-reset');
  footer.append(output,simulate,reset);
  let s=load(), mode='owner', input=[], sound=null, timer=0, toastTimer=0, closing=false;
  const save=()=>{try{sessionStorage.setItem(demoKey,JSON.stringify(s));}catch{}};
  const coinLayer=pos(node('span','lsc-coin-layer'),positions[0]);coinLayer.setAttribute('aria-hidden','true');
  coinLayer.append(node('span','lsc-coin','✦'));
  const chests=positions.map((box,i)=>{
   const b=pos(button('',()=>inspect(i),'lsc-chest'),box);
   const [x,y,w,h]=box;
   b.dataset.chest=String(i);
   for(const [key,value] of [['photo-x',x/(1024-w)],['photo-y',y/(1536-h)],['photo-w',1024/w],['photo-h',1536/h]])
    b.style.setProperty('--'+key,(value*100)+'%');
   const accent=node('span','lsc-seam');
   const label=node('span','lsc-letter');
   b.append(accent,label);world.append(b);
   return {b,label};
  });
  const hatch=pos(button('',showLock,'lsc-hatch'),[625,657,282,76]);
  const hatchMark=node('span','lsc-hatch-mark');hatch.append(hatchMark);
  const mounted=makeLock('lsc-mounted-lock');
  hatch.append(mounted);
  world.append(hatch,coinLayer);
  function lockPart(file,cls){
   const el=node('img',cls);el.alt='';el.draggable=false;el.src=new URL('../../fulmine/decisioni/lucchetto-'+file+'.webp',base).href;return el;
  }
  function makeLock(cls){
   const lock=node('span',cls);lock.setAttribute('aria-hidden','true');
   lock.append(lockPart('attacco','lsc-lock-mount'),lockPart('arco','lsc-lock-shackle'),lockPart('corpo','lsc-lock-body'));return lock;
  }
  // Optional profile path, independent of the cooperative chests and key.
  const profileKey='eclissi.collaudo.luce.scelte.profilo.v1';
  const profiles={
   attacco:{name:'Attacco',detail:'Prendi l’iniziativa e costringi l’avversario a reagire.'},
   difesa:{name:'Difesa',detail:'Leggi la minaccia e prepari una risposta prima che arrivi il colpo.'},
   strategia:{name:'Strategia',detail:'Prepari risorse e combinazioni per far pesare le prossime mosse.'},
  };
  const prompts=[
   ['Il duello è appena iniziato. Che cosa prepari?',[
    ['attacco','Metto pressione con il primo Robot Attack.'],['difesa','Tengo pronta una risposta al primo colpo.'],['strategia','Preparo una combinazione per il prossimo turno.']]],
   ['L’avversario ti lascia un turno tranquillo. Come lo usi?',[
    ['strategia','Sistemo la mano e le risorse.'],['attacco','Attacco prima che possa organizzarsi.'],['difesa','Proteggo la mia macchina più esposta.']]],
   ['Manca poco alla fine. Su cosa fai affidamento?',[
    ['difesa','Su una buona contromossa.'],['strategia','Sul piano che ho preparato nei turni precedenti.'],['attacco','Su un ultimo attacco decisivo.']]],
  ];
  const shelf=profileBoxes.map((bounds,i)=>{
   const id=Object.keys(profiles)[i],btn=pos(button('',()=>{const result=readProfile();if(result)showResult(result);else showIntro();},'lsc-display'),bounds);
   btn.dataset.tipo=id;
   btn.setAttribute('aria-label','Teca '+profiles[id].name);
   world.append(btn);return btn;
  });
  const quiz=button('Parla con la custode',showIntro,'lsc-action lsc-profile-start');
  footer.prepend(quiz);
  const keeper=pos(button('',showIntro,'lsc-custode-hit'),keeperBox);
  keeper.setAttribute('aria-label','Parla alla custode seduta');world.append(keeper);

  let profilePending=false;
  function readProfile(){
   try{const id=localStorage.getItem(profileKey);return Object.hasOwn(profiles,id)?id:null;}
   catch{return null;}
  }
  function markProfile(id){
   if(id){el.dataset.profilo=id;el.dataset.lucePremio='profilo-'+id;}
   else{delete el.dataset.profilo;delete el.dataset.lucePremio;}
   for(const b of shelf)b.dataset.lit=String(b.dataset.tipo===id);
  }
  function showIntro(){
   if(closing||mode!=='owner')return;
   const result=readProfile();if(result){showResult(result);return;}
   showPanel('profile','La custode dei riflessi','Tre domande, nessuna risposta giusta. Una delle teche si illuminerà in base a come scegli di giocare.');
   const go=button('Inizia il test',()=>question(0,{attacco:0,difesa:0,strategia:0}));
   panel.append(go);closePanel('Torna nella stanza',quiz);go.focus();
  }
  function question(i,scores){
   if(i===prompts.length){
    const high=Math.max(...Object.values(scores));
    const tied=Object.keys(scores).filter(id=>scores[id]===high);
    if(tied.length===1){pick(tied[0]);return;}
    showPanel('profile','Quale scelta ti rappresenta di più?','Hai espresso più di un modo di giocare. Scegli quello che useresti nel prossimo duello.');
    for(const id of tied)panel.append(button(profiles[id].name,()=>pick(id)));
    closePanel('Torna nella stanza',quiz);panel.querySelector('button').focus();return;
   }
   const [q,options]=prompts[i];
   showPanel('profile','Domanda '+(i+1)+' di '+prompts.length,q);
   for(const [id,label] of options)panel.append(button(label,()=>question(i+1,{...scores,[id]:scores[id]+1}),'lsc-action lsc-answer'));
   closePanel('Interrompi il test',quiz);panel.querySelector('button').focus();
  }
  function pick(id){
   try{localStorage.setItem(profileKey,id);}
   catch{toast('Impossibile salvare il profilo. Riprova.');return;}
   showResult(id);
  }
  function showResult(id){
   const profile=profiles[id];
   if(!profile||closing)return;
   markProfile(id);ding('incastro');
   showPanel('profile','Profilo · '+profile.name,profile.detail+' Si è accesa la teca che ti corrisponde.');
   const claimId='profilo-'+id;
   const obtain=button('Apri la teca',async()=>{
    if(profilePending||closing)return;
    const ledger=window.frameElement?.luceRoomPrizes;
    if(!ledger?.claim){toast('Il premio si ritira entrando dalla mappa del gioco.');return;}
    profilePending=true;obtain.disabled=true;
    try{
     const reward=await ledger.claim(claimId);if(closing)return;
     const card=reward?.received?.cards?.[0];
     if(!reward?.ok||!card){toast('Premio non disponibile. Riprova.');return;}
     showPanel('profile-card',reward.already?'Carta già ricevuta':'Carta della teca',card.name+(card.rarity?' · '+card.rarity:''));
     if(card.path){const art=node('img','lsc-card-art');art.alt=card.name;art.src=card.path;panel.append(art);}
     closePanel('Torna nella stanza',quiz).focus();
    }catch{if(!closing)toast('Premio non disponibile. Riprova.');}
    finally{profilePending=false;obtain.disabled=false;}
   });
   panel.append(obtain);closePanel('Torna nella stanza',quiz);obtain.focus();
  }
  markProfile(readProfile());

  el.append(world,title,exit,footer,panel,status);
 function allineaHudStanza(){
 const observers=[], contexts=[window];let target=null,raf=0,stopped=false;
 const update=()=>{
  if(stopped)return;
  try{
   let scope=window, dy=0, frame;
   for(let depth=0;depth<5;depth++){
    frame=scope.frameElement;if(!frame)break;
    dy+=frame.getBoundingClientRect().top+frame.clientTop;
    const hud=frame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
    scope=scope.parent;
    if(hud){
      if(!target){target=frame;target.dataset.internoImmersivo='scelte-luce';
       const obs=new ResizeObserver(refresh);obs.observe(hud);obs.observe(frame);observers.push(obs);
       const change=new MutationObserver(refresh);if(frame.parentElement)change.observe(frame.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});observers.push(change);}
      el.style.setProperty('--stage-control-offset',Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-dy))+'px');return;
    }
   }
  }catch{}
 };
 const refresh=()=>{update();cancelAnimationFrame(raf);raf=requestAnimationFrame(update);};
 try{let scope=window;while(scope!==scope.parent&&contexts.length<5){scope=scope.parent;contexts.push(scope);}}catch{}
 for(const scope of contexts)try{scope.addEventListener('resize',refresh);scope.visualViewport?.addEventListener('resize',refresh);}catch{}
 refresh();
 return ()=>{stopped=true;cancelAnimationFrame(raf);for(const ob of observers)ob.disconnect();
  for(const scope of contexts)try{scope.removeEventListener('resize',refresh);scope.visualViewport?.removeEventListener('resize',refresh);}catch{}
  if(target?.dataset.internoImmersivo==='scelte-luce')delete target.dataset.internoImmersivo;
 };
}
 let liberaHud=()=>{};
  const resize=()=>{const {clientWidth:w,clientHeight:h}=el;const scale=Math.min(Math.max(w/1024,h/1536),w/858);
   const width=1024*scale,height=1536*scale;
   world.style.width=width+'px';world.style.height=height+'px';world.style.left=((w-width)/2)+'px';world.style.top=((h-height)*.44)+'px';
  };
  const measure=new ResizeObserver(resize);
  function ding(file){
   try{if(localStorage.getItem('eclissi_muted_sfx')==='true')return;}catch{return;}
   sound?.pause();sound=new Audio(new URL('../../fulmine/frammento/'+file+'.ogg',base));sound.volume=.37;void sound.play().catch(()=>{});
  }
  function update(){
   simulate.disabled=reset.disabled=quiz.disabled=mode!=='owner';
   output.textContent=s.count+' / 3 amici';
   simulate.hidden=s.count===3;reset.hidden=s.count===0;
   chests.forEach(({b,label},i)=>{
    b.dataset.state=i<s.count?'open':i===s.count?'next':'locked';
    label.textContent=i<s.count?letters[i]:String(i+1);
    b.setAttribute('aria-label','Baule '+(i+1)+(i<s.count?' aperto, lettera '+letters[i]:' chiuso'));
    b.tabIndex=mode==='owner'?0:-1;
   });
   hatch.tabIndex=mode==='owner'?0:-1;
   shelf.forEach(b=>b.tabIndex=mode==='owner'?0:-1);
   hatch.dataset.state=s.unlocked?'open':s.count===3?'ready':'locked';
   hatchMark.textContent=s.unlocked?'Botola aperta':'';
   hatch.setAttribute('aria-label',s.unlocked?'Botola aperta':'Lucchetto della botola');
  }
  function toast(text){
   clearTimeout(toastTimer);status.textContent=text;status.dataset.toast='';
   toastTimer=setTimeout(()=>delete status.dataset.toast,2500);
  }
  function clearPanel(){mode='owner';panel.hidden=true;panel.replaceChildren();update();}
  function showPanel(kind,heading,detail){
   mode=kind;delete status.dataset.toast;panel.hidden=false;panel.replaceChildren();panel.dataset.view=kind;
   panel.append(node('h3','',heading),node('p','',detail));update();
  }
  function closePanel(label='Torna ai bauli',focus=simulate){
   const b=button(label,()=>{clearPanel();(focus.hidden?hatch:focus).focus();},'lsc-quiet');
   panel.append(b);return b;
  }
  function showFriend(){
   if(closing||s.count>=3||mode!=='owner')return;
   const i=s.count;
   showPanel('friend','Aiuta ad aprire il baule '+(i+1),'Sei nella vista dell’amico, in prova. Metti una moneta: ricevi una carta comune Luce.');
   const deposit=button('Metti una moneta',()=>{
    if(mode!=='friend'||s.count!==i||closing)return;
    mode='depositing';deposit.disabled=true;cancel.disabled=true;
    pos(coinLayer,positions[i]);coinLayer.classList.remove('lsc-drop');
    void coinLayer.offsetWidth;coinLayer.classList.add('lsc-drop');ding('incastro');
    timer=window.setTimeout(()=>{
     if(closing)return;
     s.count=i+1;save();ding('baule');clearPanel();
     chests[i].b.dataset.pulse='';status.textContent='Baule '+(i+1)+' aperto. Lettera '+letters[i]+'.';
     showPanel('receipt','Baule '+(i+1)+' aperto','L’amico riceve 1 carta comune Luce. Tu trovi '+rewards[i].toLowerCase()+' e la lettera '+letters[i]+'.');
     panel.append(node('p','lsc-footnote','Premi simulati. Nessun credito o carta viene accreditato.'));
     closePanel('Torna nella stanza',s.count===3?hatch:simulate).focus();
    },matchMedia('(prefers-reduced-motion: reduce)').matches?30:610);
   });
   panel.append(deposit);const cancel=closePanel('Annulla');deposit.focus();
  }
  function inspect(i){
   if(mode!=='owner')return;
   if(i>=s.count){toast('Baule chiuso. Serve l’aiuto di un amico.');chests[i].b.dataset.pulse='';return;}
   showPanel('chest','Baule '+(i+1)+' · lettera '+letters[i],rewards[i]+' · Premio di prova');
   closePanel('Torna ai bauli',chests[i].b).focus();
  }
  function showLock(){
   if(mode!=='owner')return;
   if(s.unlocked){reveal();return;}
   showPanel('lock','Lucchetto della botola','Gira le ruote. Leggi le lettere dei bauli da sinistra a destra.');
   const face=makeLock('lsc-lock-close');face.removeAttribute('aria-hidden');const bank=node('div','lsc-lock-wheels');
   face.append(bank);panel.append(face);
   const problem=node('p','lsc-error','');problem.setAttribute('role','status');
   const symbols='ABCDEFGHIJKLMNOPQRSTUVWXYZ', values=[0,0,0], wrap=n=>(n+26)%26;
   const locked=()=>mode!=='lock';
   for(let i=0;i<3;i++){
    const col=node('div','lsc-lock-col'), wheel=node('div','lsc-letter-wheel');
    wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');wheel.tabIndex=0;
    const prev=node('span','lsc-glyph-edge'),middle=node('strong','lsc-glyph-center'),next=node('span','lsc-glyph-edge');
    for(const n of [prev,middle,next])n.setAttribute('aria-hidden','true');
    const strip=node('span','lsc-wheel-strip');strip.append(prev,middle,next);wheel.append(strip);
    function paintWheel(){
     const p=values[i];prev.textContent=symbols[wrap(p-1)];middle.textContent=symbols[p];next.textContent=symbols[wrap(p+1)];
     wheel.setAttribute('aria-valuenow',p+1);wheel.setAttribute('aria-valuetext',symbols[p]);
    }
    function rotate(delta){if(locked()||!delta)return;values[i]=wrap(values[i]+delta);problem.textContent='';paintWheel();
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      strip.getAnimations().forEach(a=>a.cancel());
      strip.animate([{transform:'translateY('+Math.sign(delta)*33+'%)'},{transform:'translateY(0)'}],{duration:155,easing:'cubic-bezier(.16,.76,.35,1)'});
     }
    }
    const up=button('▴',()=>rotate(-1),'lsc-wheel-step'), down=button('▾',()=>rotate(1),'lsc-wheel-step');
    up.setAttribute('aria-label','Lettera precedente, ruota '+(i+1));down.setAttribute('aria-label','Lettera successiva, ruota '+(i+1));
    let drag;
    wheel.addEventListener('pointerdown',e=>{
     if(locked()||!e.isPrimary||e.button!==0||drag)return;
     drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId);
    });
    wheel.addEventListener('pointermove',e=>{
     if(!drag||drag.id!==e.pointerId)return;
     const step=Math.max(15,wheel.clientHeight/3),n=Math.trunc((drag.y-e.clientY)/step);
     if(n){drag.y-=n*step;rotate(n%26);}
    });
    const stop=e=>{if(drag?.id===e.pointerId)drag=null;};
    for(const k of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(k,stop);
    wheel.addEventListener('keydown',e=>{
     if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1);}
     else if(/^[a-z]$/i.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!locked()){e.preventDefault();rotate(symbols.indexOf(e.key.toUpperCase())-values[i]);}
    });
    wheel.addEventListener('wheel',e=>{if(document.activeElement!==wheel||locked())return;e.preventDefault();rotate(e.deltaY>0?1:-1);},{passive:false});
    paintWheel();col.append(up,wheel,down);bank.append(col);
   }
   const confirm=button('Prova il lucchetto',()=>{
    if(locked())return;
    if(s.count<3){problem.textContent='Trova prima le lettere nei tre bauli.';return;}
    if(values.map(v=>symbols[v]).join('')!==letters.join('')){problem.textContent='Combinazione errata. Il lucchetto resta chiuso.';return;}
    mode='unlocking';confirm.disabled=true;cancel.disabled=true;
    for(const control of bank.querySelectorAll('button,[role=spinbutton]')){control.disabled=true;control.tabIndex=-1;}
    face.dataset.unlocked='true';mounted.dataset.unlocked='true';problem.textContent='Il lucchetto si apre.';ding('incastro');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer=setTimeout(()=>{
     s.unlocked=true;save();update();ding('pavimento');hatch.dataset.pulse='';
     face.dataset.cleared='true';
     timer=setTimeout(()=>{if(!closing)reveal();},reduced?30:580);
    },reduced?30:500);
   });
   panel.append(problem,confirm);const cancel=closePanel('Torna nella stanza',hatch);
   bank.querySelector('[role=spinbutton]').focus();
  }
  function reveal(){
   showPanel('final','Botola aperta','Qui trovi il prisma speciale di Luce, l’unico che apre la quarta serratura.');
   const keyArt=node('img','lsc-special-key');keyArt.src=new URL('../prismi/prisma-speciale.svg',base).href;
   keyArt.alt='Prisma speciale di Luce';panel.append(keyArt);
   let found=false;try{found=localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1')==='trovato';}catch{}
   if(found){panel.append(node('p','lsc-footnote','Prisma speciale già raccolto.'));}
   else{
    const collect=button('Raccogli il prisma speciale',()=>{
     try{localStorage.setItem('eclissi.collaudo.luce.frammento-quarto.v1','trovato');reveal();}
     catch{toast('Impossibile salvare il prisma. Riprova.');}
    });
    panel.append(collect);
   }
   panel.append(node('p','lsc-footnote','Questo prisma ha la sagoma del quarto incavo della Camera dei Quattro Prismi.'));
   closePanel('Torna nella stanza',hatch).focus();
  }
  function close(){
   if(!el.isConnected||closing)return;closing=true;clearTimeout(timer);clearTimeout(toastTimer);sound?.pause();measure.disconnect();liberaHud();
   el.close();el.remove();dialog=null;delete app.dataset.decisioniInterno;
   app.dispatchEvent(new Event('luce:presenza'));onClose?.();
  }
  el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();if(mode==='depositing'||mode==='unlocking')return;if(!panel.hidden){clearPanel();(simulate.hidden?hatch:simulate).focus();}else close();});
  dialog=el;document.body.append(el);el.showModal();liberaHud=allineaHudStanza();measure.observe(el);resize();update();
  app.dataset.decisioniInterno='aperto';app.dispatchEvent(new Event('luce:presenza'));
  exit.focus({preventScroll:true});return true;
 }catch{
  dialog?.remove();dialog=null;onError?.();return false;
 }finally{opening=false;}
}
window.LuceScelte=Object.freeze({open,get opened(){return !!dialog?.open;}});
})();
