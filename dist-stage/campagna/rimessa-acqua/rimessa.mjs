import {FRAGMENT_KEY,LETTERS,THRESHOLDS,advanceHelp,collectFragment,dial,fragmentStatus,readProgress,saveProgress,wrap} from './model.mjs';
const path=new URL('./arte/',import.meta.url), app=document.querySelector('#app');
const label='Rimessa delle Imbarcazioni', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const src=file=>new URL(file,path).href;
const node=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
const button=(caption,action,cls='rai-action',aria=caption)=>{const a=node('button',cls,caption);a.type='button';a.setAttribute('aria-label',aria);a.onclick=action;return a;};
const img=(file,cls='')=>Object.assign(node('img',cls),{src:src(file),alt:'',decoding:'async',draggable:false});
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const silhouette='<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="rai-gem" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#bdf5ff"/><stop offset=".37" stop-color="#228bce"/><stop offset=".71" stop-color="#13518f"/><stop offset="1" stop-color="#38bdfa"/></linearGradient></defs><path fill="url(#rai-gem)" stroke="#97e8ff" stroke-width="2" d="M48 4 65 29 90 23 84 54 95 71 60 93 29 92 22 70 7 59 19 29 35 34Z"/><path fill="#d2fbff80" d="M48 4 65 29 57 53 35 34ZM90 23 84 54 57 53ZM95 71 60 93 57 53Z"/><path fill="#05376e9c" d="M7 59 57 53 22 70 29 92 60 93 57 53 35 34 19 29Z"/></svg>';
const available=window.__eclissiStageStorage===true&&new URLSearchParams(location.search).get('c')==='acqua';
const photo=available?img('panorama.webp'):null,boatAsset=available?img('barca.webp'):null;
function lockArt(){const el=node('span','rai-lock-art');el.append(img('lucchetto-arco.webp','rai-shackle'),img('lucchetto-corpo.webp','rai-lockbody'));return el;}
const priority=()=>{photo.fetchPriority='high';boatAsset.fetchPriority='high';};
let opened=false;
function sound(){
 let active,ctx,flow,gain;
 const allowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'&&!document.hidden;}catch{return false;}};
 function play(name,v=.37){
  if(!allowed())return;
  active?.pause();active=new Audio(new URL('../../fulmine/frammento/'+name+'.ogg',import.meta.url));active.volume=v;void active.play().catch(()=>{});
 }
 function water(){
  if(!allowed())return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   if(!ctx||ctx.state==='closed')ctx=new Audio();
   const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0);let last=0;
   for(let i=0;i<samples.length;i++){last=.9*last+.17*(Math.random()*2-1);samples[i]=.64*last+.22*(Math.random()*2-1);}
   flow=ctx.createBufferSource();flow.buffer=noise;flow.loop=true;
   const band=ctx.createBiquadFilter();band.type='lowpass';band.frequency.value=1460;band.Q.value=.4;
   gain=ctx.createGain();gain.gain.value=0;flow.connect(band).connect(gain).connect(ctx.destination);flow.start();
   gain.gain.setTargetAtTime(.13,ctx.currentTime,.25);void ctx.resume().catch(()=>{});
  }catch{}
 }
 function endWater(){
  if(!flow||!ctx)return;const node=flow;flow=null;
  try{gain.gain.setTargetAtTime(0,ctx.currentTime,.12);node.stop(ctx.currentTime+.48);}catch{}
 }
 function stop(){active?.pause();active=null;endWater();if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});}
 return {play,water,endWater,stop};
}
function open({onClose}={}){
 if(opened||!app||!available)return false;
 opened=true;priority();
 const state=readProgress(localStorage,()=>crypto.getRandomValues(new Uint32Array(1))[0]&0x7fffffff);saveProgress(localStorage,state);
 let closed=false,mode='pier',panelMode='',camera=0,ride=null,raf=0,timeout=0,toastTimer=0,oldFocus=null;
 const fx=sound();
 const d=node('dialog','rimessa-acqua');d.dataset.luogo='pontile';d.setAttribute('aria-label',label);
 const viewport=node('div','rai-viewport'), world=node('div','rai-world'), mural=photo.cloneNode();mural.className='rai-mural';
 const caustics=node('div','rai-caustics'), tide=node('div','rai-tide'), shade=node('div','rai-ombra-viaggio');
 const rope=node('span','rai-chain');rope.setAttribute('aria-hidden','true');
 const dockLock=button('',showLock,'rai-pontile-lock','Esamina il lucchetto della barca');dockLock.append(lockArt());
 const chests=THRESHOLDS.map((needed,i)=>{
  const chest=button('',()=>examineChest(i),'rai-chest','Baule degli amici '+(i+1));chest.dataset.chest=String(i);
  chest.append(img('baule-chiuso.webp','rai-chest-closed'),img('baule-aperto.webp','rai-chest-open'),node('strong','rai-letter'));
  return chest;
 });
 const traveler=button('',()=>moveByBoat(mode==='island'?0:1),'rai-barca','Sali sulla barca');
 traveler.append(boatAsset.cloneNode());
 const gem=button('',takeFragment,'rai-frammento','Raccogli il frammento speciale Acqua');gem.innerHTML=silhouette;
 const premium=node('div','rai-premi');premium.setAttribute('aria-hidden','true');premium.append(img('baule-chiuso.webp'),img('baule-chiuso.webp'));
 world.append(mural,caustics,tide,rope,dockLock,...chests,gem,premium,traveler);
 viewport.append(world,shade);
 const heading=node('h2','',label), top=node('header','rai-header');
 const exit=button('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;top.append(exit,heading);
 const footer=node('div','rai-pontile-ui'), counter=node('span','rai-counter'), help=button('Simula un amico',showFriend);footer.append(counter,help);
 const cue=node('span','rai-cue');cue.setAttribute('role','status');
 const panel=node('section','rai-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione Rimessa');
 d.append(viewport,top,footer,cue,panel);document.body.append(d);
 let hudResize=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--rai-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize();}
 }catch{}
 const mounted=()=>!closed&&d.isConnected;
 function announce(text){clearTimeout(toastTimer);cue.textContent=text;cue.dataset.notice='';toastTimer=setTimeout(()=>{if(mounted()){delete cue.dataset.notice;update();}},4200);}
 function panelOpen(kind,title,text){
  if(panel.hidden)oldFocus=document.activeElement;
  panelMode=kind;panel.dataset.panel=kind;panel.replaceChildren(node('h3','',title),node('p','',text));panel.hidden=false;update();
 }
 function panelClose(focus=oldFocus){panelMode='';panel.hidden=true;panel.replaceChildren();update();if(focus?.isConnected&&!focus.hidden&&!focus.disabled)focus.focus({preventScroll:true});}
 function dismiss(caption='Chiudi',focus){const b=button(caption,()=>panelClose(focus),'rai-action rai-quiet');panel.append(b);return b;}
 function update(){
  const moving=mode==='moving', pier=mode==='pier', island=mode==='island', canInteract=!panelMode&&!moving;
  d.dataset.luogo=moving?'viaggio':island?'isolotto':'pontile';
  d.dataset.blocco=state.unlocked?'aperto':'chiuso';d.dataset.busy=String(moving||!!panelMode);
  footer.hidden=!pier||!!panelMode||state.count===3;
  counter.textContent=state.count+' / 3 amici · Collaudo';
  help.disabled=!canInteract||!pier||state.count>=3;
  traveler.disabled=!canInteract||!state.unlocked;
  traveler.setAttribute('aria-label',island?'Riprendi la barca per tornare alla Rimessa':'Sali sulla barca');
  dockLock.hidden=state.unlocked&&!d.hasAttribute('data-sgancio');dockLock.disabled=!canInteract||!pier;
  chests.forEach((c,i)=>{
   const accessible=state.count>=THRESHOLDS[i];
   c.disabled=!canInteract||!pier;c.dataset.aperto=String(accessible);
   c.querySelector('.rai-letter').textContent=accessible?state.code[i]:'';
   c.setAttribute('aria-label','Baule degli amici '+(i+1)+(accessible?' · lettera '+state.code[i]:' · chiuso'));
  });
  const claimed=['trovato','usato'].includes(fragmentStatus(localStorage));
  gem.hidden=claimed;gem.disabled=!canInteract||!island||claimed;
  if(!cue.hasAttribute('data-notice'))cue.textContent=panelMode?'':moving?'':island?(claimed?'Tocca la barca per tornare alla Rimessa':'Raccogli il frammento sull’isolotto'):state.unlocked?'La barca è libera. Tocca per salire.':'Le lettere dei tre bauli aprono il lucchetto.';
 }
 function showFriend(){
  if(!mounted()||mode!=='pier'||panelMode||state.count>=3)return;
  const i=state.count;
  panelOpen('friend','Vista dell’amico · prova','È una simulazione: non viene inviato alcun invito. Deposita una moneta per aiutare ad aprire il baule '+(i+1)+'.');
  const give=button('Metti una moneta',()=>{
   if(panelMode!=='friend'||state.count!==i||!advanceHelp(state,i))return;
   saveProgress(localStorage,state);fx.play('incastro');chests[i].animate([{transform:'scale(1)'},{transform:'scale(1.11)'},{transform:'scale(1)'}],{duration:reduce.matches?10:400});
   panelOpen('receipt','Baule '+(i+1)+' aperto','Hai trovato la lettera '+state.code[i]+'. Come nel Fulmine, l’amico riceve una carta comune del luogo; qui è Acqua.');
   panel.append(node('p','rai-footnote','Ricompensa simulata. Nessuna carta viene accreditata.'));
   dismiss('Torna al pontile',state.count===3?dockLock:help).focus();
  });
  panel.append(give);dismiss('Annulla',help);give.focus();
 }
 function examineChest(i){
  if(mode!=='pier'||panelMode)return;
  if(state.count<THRESHOLDS[i]){
   announce('Serve un amico per aprire il baule '+(i+1)+'.');return;
  }
  panelOpen('chest','Baule '+(i+1)+' · lettera '+state.code[i],'La lettera va sulla ruota '+(i+1)+' del lucchetto, contando da sinistra.');dismiss('Torna al pontile',chests[i]).focus();
 }
 function showLock(){
  if(panelMode||mode!=='pier'||state.unlocked)return;
  panelOpen('lock','Lucchetto della barca','Gira le ruote dal primo al terzo baule. Tieni premuto e trascina verso l’alto o il basso.');
  const face=node('div','rai-lock-face'),bank=node('div','rai-lock-bank'),problem=node('p','rai-error'), values=[0,0,0];
  const combination=node('p','rai-recovered','Lettere trovate:  '+[0,1,2].map(i=>state.count>i?state.code[i]:'•').join('   '));
  problem.setAttribute('role','alert');face.append(lockArt(),bank);
  for(let i=0;i<3;i++){
   const col=node('div','rai-lock-col'), wheel=node('div','rai-wheel');wheel.tabIndex=0;
   wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');
   const a=node('span','rai-edge'),b=node('strong','rai-center'),c=node('span','rai-edge'), strip=node('div','rai-wheel-strip');
   strip.setAttribute('aria-hidden','true');strip.append(a,b,c);wheel.append(strip);
   const paint=()=>{const v=values[i];a.textContent=LETTERS[wrap(v-1)];b.textContent=LETTERS[v];c.textContent=LETTERS[wrap(v+1)];wheel.setAttribute('aria-valuenow',v+1);wheel.setAttribute('aria-valuetext',LETTERS[v]);};
   const rotate=n=>{if(panelMode!=='lock'||!n)return;values[i]=wrap(values[i]+n);problem.textContent='';paint();
    if(!reduce.matches){strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*33+'%)'},{transform:'translateY(0)'}],{duration:150,easing:'ease-out'});}};
   let drag;
   wheel.onpointerdown=e=>{if(e.isPrimary&&e.button===0){drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId);}};
   wheel.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const n=Math.trunc((drag.y-e.clientY)/18);if(n){drag.y-=n*18;rotate(n);}};
   const release=e=>{if(drag?.id===e.pointerId)drag=null;};wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=release;
   wheel.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1);}else if(/^[a-z]$/i.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();rotate(LETTERS.indexOf(e.key.toUpperCase())-values[i]);}};
   col.append(button('▴',()=>rotate(-1),'rai-step','Lettera precedente, ruota '+(i+1)),wheel,button('▾',()=>rotate(1),'rai-step','Lettera successiva, ruota '+(i+1)));bank.append(col);paint();
  }
  const apply=button('Prova il lucchetto',()=>{
   if(panelMode!=='lock')return;
   const result=dial(state,values.map(v=>LETTERS[v]).join(''));
   if(result!=='open'){problem.textContent=result==='letters'?'Trova prima le lettere nei tre bauli.':'Combinazione sbagliata. La catena rimane chiusa.';return;}
   saveProgress(localStorage,state);
   fx.play('incastro');d.dataset.sgancio='';panelClose(traveler);announce('Il lucchetto scatta: la catena cade sul pontile.');
   timeout=setTimeout(()=>{delete d.dataset.sgancio;update();},reduce.matches?30:850);
  });
  panel.append(combination,face,problem,apply);dismiss('Torna al pontile',dockLock);bank.querySelector('[role=spinbutton]').focus();
 }
 function paintCamera(t){camera=t;d.style.setProperty('--rai-progress',t.toFixed(5));d.style.setProperty('--rai-camera',(16.2+68.3*t).toFixed(3)+'%');d.style.setProperty('--rai-boat-x',(23.2+57.2*t).toFixed(3)+'%');d.style.setProperty('--rai-boat-y',(80-10*t-7.4*Math.sin(t*Math.PI)).toFixed(3)+'%');d.style.setProperty('--rai-boat-scale',(1-.32*Math.sin(t*Math.PI)).toFixed(3));}
 function moveByBoat(target){
  if(!state.unlocked||panelMode||mode==='moving'||(target===1)===(mode==='island'))return;
  const from=camera,now=performance.now(),duration=reduce.matches?40:4100;
  mode='moving';update();delete cue.dataset.notice;clearTimeout(toastTimer);fx.water();
  ride={from,now,target,duration};d.dataset.direzione=target===1?'avanti':'indietro';
  function tick(time){
   if(!mounted()||!ride)return;
   const p=Math.min(1,Math.max(0,(time-now)/duration)), smooth=p*p*(3-2*p);
   paintCamera(from+(target-from)*smooth);
   d.style.setProperty('--rai-shadow',(.44*Math.exp(-Math.pow((camera-.45)/.15,2))).toFixed(3));
   if(p<1)raf=requestAnimationFrame(tick);
   else{fx.endWater();mode=target===1?'island':'pier';ride=null;update();(mode==='island'&&!gem.hidden?gem:traveler).focus({preventScroll:true});}
  }
  raf=requestAnimationFrame(tick);
 }
 function takeFragment(){
  if(mode!=='island'||!collectFragment(localStorage,state,true))return;
  fx.play('baule');panelOpen('fragment','Frammento speciale Acqua','Lo hai raccolto sull’isolotto. Il suo profilo combacia con l’incavo speciale della Camera della Conchiglia.');
  const show=node('div','rai-gem-preview');show.innerHTML=silhouette.replaceAll('rai-gem','rai-receipt-gem');panel.append(show);dismiss('Torna all’isolotto',traveler).focus();
 }
 function close(){
  if(closed)return;closed=true;opened=false;ride=null;cancelAnimationFrame(raf);clearTimeout(timeout);clearTimeout(toastTimer);
  hudResize?.disconnect();fx.stop();removeEventListener('storage',storageEvent);d.close();d.remove();onClose?.();
 }
 function storageEvent(e){if(e.key===null||e.key?.endsWith(FRAGMENT_KEY))update();if(e.key===null||e.key?.endsWith('eclissi_muted_sfx'))fx.stop();}
 addEventListener('storage',storageEvent);
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close();});
 paintCamera(0);update();d.showModal();exit.focus({preventScroll:true});return true;
}
if(available)window.RimessaAcqua=Object.freeze({open});
