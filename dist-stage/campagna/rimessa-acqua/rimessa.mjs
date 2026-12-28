/* R82-local original physical foley, no external recordings or music. */
;(()=>{'use strict';if(window.__eclissiR82Local)return;
const profiles={glass:[.85,[1760,2471,3150],.25,4,0],mirror:[1,[1140,2130,3410],.21,6,0],splash:[2.17,[95,205],.75,7,0],trolley:[2.65,[71,286,515],.43,12,1],hoist:[4.1,[47,123,296],.38,15,1],ice:[2.55,[650,1270,2530],.52,8,2],canopy:[4.9,[88,205],.65,5,0],gravity:[3.6,[45,67,133],.23,4,1],copper:[3.6,[107,374,813],.32,12,2],rock:[3.6,[42,117,239],.65,8,2],shadow:[.76,[52,163],.46,3,0],gate:[1.8,[75,159,426],.53,6,2],magnet:[6.2,[48,210,585],.31,13,1],flame:[1.3,[82,211],.67,9,0],pendulum:[3.5,[38,91,170],.25,5,1],cable:[9.2,[73,150,313],.31,20,1],elevator:[8.95,[42,111,225],.34,18,1],well:[7.6,[57,132,260],.52,18,1],stairs:[5.1,[100,185,305],.67,11,2],lock:[.48,[480,838,1591],.22,3,2],chain:[.82,[186,523,992],.37,7,2],brake:[.45,[68,192,460],.29,3,2]};
let ac,bus,lim,gesture=false;const cache=new Map(),active=new Map(),counts={started:0,stopped:0,muted:0};const enabled=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
const visible=d=>!!d&&d.isConnected&&d.open&&!d.hidden&&!document.hidden&&(!document.querySelector('#app')||document.querySelector('#app').dataset.presente!=='false');
function init(){if(!gesture||!enabled())return false;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;if(!ac){ac=new AC();bus=ac.createGain();bus.gain.value=.46;lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=5;bus.connect(lim).connect(ac.destination);}if(ac.state==='suspended')void ac.resume().catch(()=>{});return true;}catch{return false;}}
function buffer(name,len){let profile=profiles[name];if(!profile)return null;const [def,hz,mix,hits,mode]=profile;len=Math.max(.12,Math.min(10,Number(len)||def));let key=name+':'+len;if(cache.has(key))return cache.get(key);let rate=22050,N=Math.floor(rate*len),buf=ac.createBuffer(1,N,rate),a=buf.getChannelData(0),seed=Array.from(name).reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7234),low=0,mid=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;},tau=Math.PI*2;
 for(let i=0;i<N;i++){const t=i/rate,q=t/len,white=rand();low=.978*low+.022*white;mid=.78*mid+.22*white;
 const phase=t*hits/len,fract=phase-Math.floor(phase),impact=Math.exp(-fract*(mode===2?23:9))*(1-Math.exp(-fract*75));let resonance=0;
 for(let j=0;j<hz.length;j++){let shift=mode===1?1+.045*Math.sin(tau*(1.1+j*.2)*q):1;resonance+=Math.sin(tau*hz[j]*t*shift+j*.7)/(j+2);}
 const texture=name==='ice'||name==='glass'||name==='mirror'?white-mid:name==='flame'||name==='splash'?mid*.85+white*.15:low*1.6+mid*.64;
 const env=Math.min(1,t/.045)*Math.min(1,(len-t)/Math.min(.26,len*.24));let move=mode===0?.34+.66*Math.sin(Math.PI*q)**2:mode===1?.37+.50*Math.sin(Math.PI*q)**2:.1+.9*impact;if(name==='stairs')move=impact;
 a[i]=Math.max(-.8,Math.min(.8,env*(mix*texture*move+(1-mix)*resonance*move*(mode===2?impact:.30))*.75));}
 cache.set(key,buf);if(cache.size>60)cache.delete(cache.keys().next().value);return buf;
}
function stop(d,name){for(const [n,o] of [...active])if(o.d===d&&(!name||o.name===name)){active.delete(n);try{n.stop();}catch{}counts.stopped++;}}
function sweep(){for(const [n,o] of [...active])if(!visible(o.d)||!enabled()){active.delete(n);try{n.stop();}catch{}counts.stopped++;}}
function play(d,name,len,vol=.72){if(!visible(d)||!enabled()||!init()||!profiles[name]){counts.muted++;return false;}stop(d,name);const b=buffer(name,len);if(!b)return false;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=Math.min(.85,Math.max(0,vol));n.connect(g).connect(bus);active.set(n,{d,name});n.onended=()=>active.delete(n);n.start();counts.started++;return true;}
function activate(){gesture=true;init();}
window.__eclissiR82Local=Object.freeze({play,stop,snapshot:()=>({...counts,active:[...active.values()].map(o=>o.name)})});
document.addEventListener('pointerdown',activate,true);document.addEventListener('keydown',activate,true);document.addEventListener('visibilitychange',sweep);window.addEventListener('storage',sweep);window.addEventListener('pagehide',()=>{for(const o of [...active.values()])stop(o.d);try{ac?.suspend()}catch{}});
new MutationObserver(sweep).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','data-presente']});
})();

import {FRAGMENT_KEY,LETTERS,THRESHOLDS,advanceHelp,collectFragment,dial,fragmentStatus,readProgress,saveProgress,resetProof,wrap,routeAt,approachVelocity,traverse,revealIslandChest} from './model.mjs';
import {paintChest,chestSettled} from './chest-r155.mjs';
import {createIslandPrizes,packArtwork} from './rewards-r155.mjs';
const path=new URL('./arte/',import.meta.url), app=document.querySelector('#app');
const label='Rimessa delle Imbarcazioni', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const src=file=>new URL(file,path).href;
const node=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
const button=(caption,action,cls='rai-action',aria=caption)=>{const a=node('button',cls,caption);a.type='button';a.setAttribute('aria-label',aria);a.onclick=action;return a;};
const img=(file,cls='')=>Object.assign(node('img',cls),{src:src(file),alt:'',decoding:'async',draggable:false});
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const silhouette='<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="rai-gem" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#bdf5ff"/><stop offset=".37" stop-color="#228bce"/><stop offset=".71" stop-color="#13518f"/><stop offset="1" stop-color="#38bdfa"/></linearGradient></defs><path fill="url(#rai-gem)" stroke="#97e8ff" stroke-width="2" d="M48 4 65 29 90 23 84 54 95 71 60 93 29 92 22 70 7 59 19 29 35 34Z"/><path fill="#d2fbff80" d="M48 4 65 29 57 53 35 34ZM90 23 84 54 57 53ZM95 71 60 93 57 53Z"/><path fill="#05376e9c" d="M7 59 57 53 22 70 29 92 60 93 57 53 35 34 19 29Z"/></svg>';
function fragmentArt(parent,receipt=false){
 parent.innerHTML=receipt?silhouette.replaceAll('rai-gem','rai-receipt-gem'):silhouette;
 const fallback=parent.firstElementChild, asset=node('img','rai-frammento-dipinto');
 asset.alt='';asset.draggable=false;asset.decoding='async';asset.hidden=true;
 asset.onload=()=>{fallback.style.display='none';asset.hidden=false;};
 asset.onerror=()=>asset.remove();
 asset.src=new URL('../conchiglia/arte/gemma-speciale.webp',import.meta.url).href;
 parent.append(asset);
}
const available=window.__eclissiStageStorage===true&&new URLSearchParams(location.search).get('c')==='acqua';
const photo=available?img('panorama.webp'):null,boatAsset=available?img('barca.webp'):null;
// Preload the two chest states and lock art while the player is still in
// the Acqua map. The room must never show an empty doorway on slow loading.
const entryArt=available?Object.fromEntries(['baule-chiuso.webp','baule-aperto.webp','lucchetto-arco.webp','lucchetto-corpo.webp'].map(file=>{
 const asset=new Image();asset.fetchPriority='high';asset.src=src(file);return [file,asset];
})):{};
const entryImage=(file,cls='')=>{const el=entryArt[file]?.cloneNode()||img(file,cls);el.className=cls;el.alt='';el.draggable=false;return el;};
function lockArt(){const el=node('span','rai-lock-art');el.append(entryImage('lucchetto-arco.webp','rai-shackle'),entryImage('lucchetto-corpo.webp','rai-lockbody'));return el;}
const priority=()=>{photo.fetchPriority='high';boatAsset.fetchPriority='high';};
let opened=false;
function sound(){
 let active,ctx,flow,gain,draining,lastLevel=-1;
 const allowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'&&!document.hidden;}catch{return false;}};
 function play(name,v=.37){
  if(!allowed())return;
  active?.pause();active=new Audio(new URL('../../fulmine/frammento/'+name+'.ogg',import.meta.url));active.volume=v;void active.play().catch(()=>{});
 }
 function prime(){if(!allowed())return false;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;if(!ctx||ctx.state==='closed')ctx=new A();if(ctx.state==='suspended')void ctx.resume().catch(()=>{});return true;}catch{return false;}}
 function water(){
  if(!allowed()||flow||!prime())return;if(draining){try{draining.stop()}catch{}draining=null;}lastLevel=-1;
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
  if(!flow||!ctx)return;const node=flow;flow=null;draining=node;node.onended=()=>{if(draining===node)draining=null;};lastLevel=-1;
  try{gain.gain.setTargetAtTime(0,ctx.currentTime,.12);node.stop(ctx.currentTime+.48);}catch{}
 }
 function stop(){active?.pause();active=null;endWater();if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});}
 function syncWater(v){if(!allowed()||v<=.006){endWater();return;}if(!flow)water();if(flow&&ctx&&gain){const level=.035+.115*Math.min(1,v/.12);if(Math.abs(level-lastLevel)>.005){lastLevel=level;gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(level,ctx.currentTime,.12);}}}
 return {play,water,endWater,stop,syncWater,prime};
}
function open({onClose}={}){
 if(opened||!app||!available)return false;
 opened=true;priority();
 const state=readProgress(localStorage,()=>crypto.getRandomValues(new Uint32Array(1))[0]&0x7fffffff);saveProgress(localStorage,state);
 let closed=false,mode='pier',panelMode='',camera=0,ride=null,raf=0,timeout=0,toastTimer=0,oldFocus=null,packReady=false;
 const fx=sound();
 const d=node('dialog','rimessa-acqua');d.dataset.luogo='pontile';d.setAttribute('aria-label',label);
 const viewport=node('div','rai-viewport'), world=node('div','rai-world'), mural=photo.cloneNode();mural.className='rai-mural';
 const caustics=node('div','rai-caustics'), tide=Object.assign(node('canvas','rai-tide'),{width:1200,height:600}), shade=node('div','rai-ombra-viaggio');
 const rope=node('span','rai-chain');rope.setAttribute('aria-hidden','true');
 const dockLock=button('',showLock,'rai-pontile-lock','Esamina il lucchetto della barca');dockLock.append(lockArt());
 const chests=THRESHOLDS.map((needed,i)=>{
  const chest=button('',()=>examineChest(i),'rai-chest','Baule degli amici '+(i+1));chest.dataset.chest=String(i);
  chest.append(entryImage('baule-chiuso.webp','rai-chest-closed'),entryImage('baule-aperto.webp','rai-chest-open'),node('strong','rai-letter'));
  return chest;
 });
 const traveler=button('',()=>boardBoat(mode==='island'?0:1),'rai-barca','Sali sulla barca');
 traveler.append(boatAsset.cloneNode());
 const gem=button('',takeFragment,'rai-frammento','Raccogli il frammento speciale Acqua');fragmentArt(gem);
 const premium=node('div','rai-premi');
 const islandChests=[0,1].map(i=>{
  const b=button('',()=>openIslandChest(i),'rai-island-chest','Apri il baule '+(i+1)+' dell’isolotto');
  b.dataset.chest='island-'+i;b.append(entryImage('baule-chiuso.webp','rai-chest-closed'),entryImage('baule-aperto.webp','rai-chest-open'));
  premium.append(b);return b;
 });
 const islandPack=button('',openIslandPack,'rai-island-pack','Apri il pacchetto Acqua del secondo baule');islandPack.append(packArtwork());islandPack.hidden=true;
 world.append(mural,caustics,tide,rope,dockLock,...chests,gem,premium,islandPack,traveler);
 viewport.append(world,shade);
 const heading=node('h2','',label), top=node('header','rai-header');
 const exit=button('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;top.append(exit,heading);
 const footer=node('div','rai-pontile-ui'), counter=node('span','rai-counter'), help=button('Simula un amico',showFriend), reset=button('Ripristina prova',showReset,'rai-action rai-reset');footer.append(counter,help,reset);
 const nav=node('div','rai-nav'), navigate=button('Avanza',switchCruise,'rai-action rai-accelera','Avanza');
 const travelProgress=node('span','rai-progress-text'), meter=node('progress','rai-meter');
 meter.max=100;meter.setAttribute('aria-label','Percorso in barca');
 nav.append(travelProgress,meter,navigate);
 const cue=node('span','rai-cue');cue.setAttribute('role','status');
 const panel=node('section','rai-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione Rimessa');
 d.append(viewport,top,footer,nav,cue,panel);document.body.append(d);
 let hudResize=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--rai-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize();}
 }catch{}
 const mounted=()=>!closed&&d.isConnected;
 const prizes=createIslandPrizes(d,{claim:claimWallet,closed:()=>{panelMode='';packReady=false;update();traveler.focus({preventScroll:true});},replay:()=>state.replay===true});
 async function claimWallet(kind){const i=kind==='prisms'?0:1;if(mode!=='island'||!state.unlocked||state.count!==3||!state.islandChests[i]||!mounted())return {ok:false,reason:'sequenza'};const wallet=window.frameElement?.rimessaWallet;if(!wallet)return {ok:false,reason:'portafoglio'};d.dataset.r155Claim=kind;try{return await (kind==='prisms'?wallet.claimPrisms():wallet.claimPack());}catch{return {ok:false,reason:'portafoglio'};}finally{delete d.dataset.r155Claim;}}
 function announce(text){clearTimeout(toastTimer);cue.textContent=text;cue.dataset.notice='';toastTimer=setTimeout(()=>{if(mounted()){delete cue.dataset.notice;update();}},4200);}
 function panelOpen(kind,title,text){
  if(panel.hidden)oldFocus=document.activeElement;
  panelMode=kind;panel.dataset.panel=kind;panel.replaceChildren(node('h3','',title),node('p','',text));panel.hidden=false;update();
 }
 function panelClose(focus=oldFocus){panelMode='';panel.hidden=true;panel.replaceChildren();update();if(focus?.isConnected&&!focus.hidden&&!focus.disabled)focus.focus({preventScroll:true});}
 function dismiss(caption='Chiudi',focus){const b=button(caption,()=>panelClose(focus),'rai-action rai-quiet');panel.append(b);return b;}
 function update(){
  const moving=mode==='aboard', pier=mode==='pier', island=mode==='island', canInteract=!panelMode&&!moving;
  d.dataset.luogo=moving?'viaggio':island?'isolotto':'pontile';
  d.dataset.blocco=state.unlocked?'aperto':'chiuso';d.dataset.busy=String(moving||!!panelMode);
  exit.hidden=!pier;exit.disabled=!pier;nav.hidden=!moving;
  footer.hidden=!pier||!!panelMode;
  counter.hidden=state.count===3;counter.textContent=state.count+' / 3 amici · Collaudo';
  help.hidden=state.count===3;help.disabled=!canInteract||!pier||state.count>=3;reset.disabled=!canInteract||!pier;
  traveler.disabled=!canInteract||!state.unlocked;
  traveler.setAttribute('aria-label',island?'Riprendi la barca per tornare alla Rimessa':'Sali sulla barca');
  dockLock.hidden=state.unlocked&&!d.hasAttribute('data-sgancio');dockLock.disabled=!canInteract||!pier;
  chests.forEach((c,i)=>{
   const accessible=state.count>=THRESHOLDS[i];
   c.disabled=!canInteract||!pier;c.dataset.aperto=String(accessible);paintChest(c,accessible,c.querySelector('.rai-letter'));
   c.querySelector('.rai-letter').textContent=accessible?state.code[i]:'';
   c.setAttribute('aria-label','Baule degli amici '+(i+1)+(accessible?' · lettera '+state.code[i]:' · chiuso'));
  });
  const actual=['trovato','usato'].includes(fragmentStatus(localStorage)),claimed=state.replay?state.replayFragment===true:actual;
  gem.hidden=claimed;gem.disabled=!canInteract||!island||claimed;islandPack.hidden=!island||!packReady||!!panelMode;islandPack.disabled=!canInteract||!island||!packReady;
  islandChests.forEach((b,i)=>{
   b.disabled=!canInteract||!island;b.dataset.aperto=String(state.islandChests[i]===true);paintChest(b,state.islandChests[i]===true);
   b.setAttribute('aria-label',(state.islandChests[i]?'Esamina':'Apri')+' il baule '+(i+1)+' dell’isolotto');
  });
  if(!cue.hasAttribute('data-notice'))cue.textContent=panelMode?'':moving?'':island?(claimed?'Esplora i bauli o risali sulla barca':'Raccogli il frammento sull’isolotto'):state.unlocked?'La barca è libera. Tocca per salire.':'Le lettere dei tre bauli aprono il lucchetto.';
 }
 function showFriend(){
  if(!mounted()||mode!=='pier'||panelMode||state.count>=3)return;
  const i=state.count;
  panelOpen('friend','Vista dell’amico · prova','È una simulazione: non viene inviato alcun invito. Deposita una moneta per aiutare ad aprire il baule '+(i+1)+'.');
  const give=button('Metti una moneta',async()=>{
   if(panelMode!=='friend'||state.count!==i||!advanceHelp(state,i))return;
   saveProgress(localStorage,state);window.__eclissiR84RegionalPhysical?.fire(d,'acqua','coin-chest',.48);if(!window.EclissiRewardFx?.chestOpen('acqua'))fx.play('baule');panelMode='opening';panel.hidden=true;panel.replaceChildren();update();
   await chestSettled(chests[i]);if(!mounted()||panelMode!=='opening')return;const letter=chests[i].querySelector('.rai-letter');letter.animate([{transform:'translate(-50%,35%) scale(.70)',opacity:0},{transform:'translate(-50%,-45%) scale(1)',opacity:1}],{duration:reduce.matches?10:450,fill:'both'});
   panelOpen('receipt','Baule '+(i+1)+' aperto','Hai trovato la lettera '+state.code[i]+'. Come nel Fulmine, l’amico riceve una carta comune del luogo; qui è Acqua.');
   panel.append(node('p','rai-footnote','Ricompensa simulata. Nessuna carta viene accreditata.'));
   dismiss('Torna al pontile',state.count===3?dockLock:help).focus();
  });
  panel.append(give);dismiss('Annulla',help);give.focus();
 }
 function showReset(){
  if(mode!=='pier'||panelMode)return;panelOpen('reset','Ripristina prova','Riparti dalle tre lettere e ripeti il viaggio. Le ricompense realmente ricevute e i frammenti posseduti restano invariati.');
  const confirm=button('Ripristina',()=>{if(panelMode!=='reset')return;if(!resetProof(localStorage,state,()=>crypto.getRandomValues(new Uint32Array(1))[0]&0x7fffffff)){announce('Non riesco a ripristinare la prova.');return}packReady=false;panelClose(reset);announce('Prova ripristinata. I premi già ricevuti restano invariati.');});panel.append(confirm);dismiss('Annulla',reset);confirm.focus();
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
   const rotate=n=>{if(panelMode!=='lock'||!n)return;values[i]=wrap(values[i]+n);problem.textContent='';paint();if(n%26!==0)window.__eclissiR84RegionalPhysical?.fire(d,'acqua','dial',.43);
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
   window.__eclissiR82Local.play(d,"chain",.85);d.dataset.sgancio='';panelClose(traveler);announce('Il lucchetto scatta: la catena cade sul pontile.');
   timeout=setTimeout(()=>{delete d.dataset.sgancio;update();},reduce.matches?30:850);
  });
  panel.append(combination,face,problem,apply);dismiss('Torna al pontile',dockLock);bank.querySelector('[role=spinbutton]').focus();
 }
 // Distort the painted river itself. The cutout follows the shore and
 // foreground posts, excluding the dock, rock arch and island.
 const river=tide.getContext('2d',{alpha:true});
 let waterFrame=0,lastWater=-Infinity;
 function drawRiver(now){
  if(closed)return;
  waterFrame=requestAnimationFrame(drawRiver);
  if(!river||document.hidden||reduce.matches||!mural.complete||!mural.naturalWidth||now-lastWater<31)return;
  lastWater=now;
  const w=tide.width,h=tide.height,sw=mural.naturalWidth,sh=mural.naturalHeight,t=now/1000;
  river.clearRect(0,0,w,h);
  for(let y=.56*h|0;y<h;y+=2){
   const depth=Math.max(0,(y/h-.55)/.45),drift=t*(1.9+depth*2.7);
   const shift=(Math.sin(y*.093-drift)*1.5+Math.sin(y*.043-drift*.73)*1.35)*depth;
   const lift=Math.sin(y*.057-drift*.91)*.85*depth;
   const crop=3;
   river.drawImage(mural,crop/w*sw,(y+lift)/h*sh,(w-crop*2)/w*sw,Math.min(3,h-y)/h*sh,crop+shift,y,w-crop*2,Math.min(3,h-y));
  }
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function paintCamera(t){
  camera=t;
  const [x,y]=routeAt(t),diff=t>=.998?.003:0, [a,b]=routeAt(clamp(t-.003,0,1)), [c,e]=routeAt(clamp(t+.003-diff,0,1));
  const dir=ride?.direction??(d.dataset.direzione==='indietro'?-1:1);
  const tilt=clamp(Math.atan2((e-b)*dir,2*Math.abs(c-a)||.01)*180/Math.PI,-18,18);
  const follow=t<.18?t/.18:1, shore=t>.87?(t-.87)/.13:0;
  let center=x-7*(1-follow) + .9*dir*follow;
  center=center*(1-shore)+87.7*shore;
  d.style.setProperty('--rai-camera',center.toFixed(3)+'%');
  d.style.setProperty('--rai-boat-x',x.toFixed(3)+'%');
  d.style.setProperty('--rai-boat-y',y.toFixed(3)+'%');
  d.style.setProperty('--rai-boat-heading',(tilt*follow*(1-shore)).toFixed(2)+'deg');
  d.style.setProperty('--rai-boat-scale',(1-.34*Math.sin(t*Math.PI)).toFixed(3));
  d.style.setProperty('--rai-shadow',(.48*Math.exp(-Math.pow((t-.43)/.16,2))).toFixed(3));
  if(ride){const p=Math.round((dir===1?t:1-t)*100);meter.value=Math.max(0,Math.min(p,100));}
 }
 function syncThrottle(active){
  if(mode!=='aboard'||!ride||ride.throttle===active)return;
  ride.throttle=active;navigate.setAttribute('aria-pressed',String(active));d.dataset.accelera=String(active);
  if(active)fx.prime(); /* R82 flow begins at real velocity, not throttle. */
 }
 function switchCruise(event){
  if(event?.detail>0||mode!=='aboard'||!ride)return;
  syncThrottle(!ride.throttle);
 }
 let controlPointer,landingShield=false;
 // A long touch can outlive the button when we moor. Its compatibility
 // click must not activate a chest; a fresh pointerdown rearms the scene.
 d.addEventListener('pointerdown',()=>{landingShield=false;},true);
 d.addEventListener('click',e=>{if(landingShield&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();}},true);
 navigate.addEventListener('contextmenu',e=>e.preventDefault());
 navigate.addEventListener('pointerdown',e=>{
  if(mode!=='aboard'||e.button!==0||controlPointer!==undefined)return;
  e.preventDefault();controlPointer=e.pointerId;navigate.setPointerCapture(e.pointerId);syncThrottle(true);
 });
 function releaseControl(e){
  if(e.pointerId!==controlPointer)return;
  controlPointer=undefined;syncThrottle(false);
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])navigate.addEventListener(evt,releaseControl);
 navigate.addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='ArrowUp')&&!e.repeat){e.preventDefault();syncThrottle(true);}
 });
 navigate.addEventListener('keyup',e=>{
  if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();syncThrottle(false);}
 });
 const pauseSteering=()=>{controlPointer=undefined;syncThrottle(false);};
 navigate.addEventListener('blur',pauseSteering);
 window.addEventListener('blur',pauseSteering);
 const pageVisibility=()=>{if(document.hidden){pauseSteering();fx.endWater();}};
 document.addEventListener('visibilitychange',pageVisibility);
 function boardBoat(target){
  if(!state.unlocked||panelMode||mode==='aboard'||(target===1)===(mode==='island'))return;
  const direction=target===1?1:-1;
  mode='aboard';d.dataset.direzione=target===1?'avanti':'indietro';
  ride={direction,target,velocity:0,throttle:false,last:performance.now()};
  d.dataset.accelera='false';d.dataset.velocita='ferma';navigate.setAttribute('aria-pressed','false');
  travelProgress.textContent=direction===1?'Verso la grotta · Tieni premuto per avanzare':'Verso il pontile · Tieni premuto per avanzare';
  clearTimeout(toastTimer);delete cue.dataset.notice;paintCamera(camera);update();navigate.focus({preventScroll:true});
  function tick(time){
   if(!mounted()||!ride)return;
   const dt=Math.max(0,Math.min(.18,(time-ride.last)/1000));
   ride.last=time;
   const oldSpeed=ride.velocity;
   ride.velocity=approachVelocity(oldSpeed,ride.throttle,dt);
   const p=traverse(camera,direction,(oldSpeed+ride.velocity)*.5,dt);
   const speed=ride.velocity>.006?'moto':'ferma';fx.syncWater(ride.velocity);
   if(d.dataset.velocita!==speed)d.dataset.velocita=speed;
   if(p!==camera)paintCamera(p);
   if(p!==target)raf=requestAnimationFrame(tick);
   else{
    landingShield=controlPointer!==undefined;fx.endWater();window.__eclissiR84RegionalPhysical?.fire(d,'acqua','dock',.50);ride=null;pauseSteering();mode=target===1?'island':'pier';
    d.dataset.accelera='false';d.dataset.velocita='ferma';update();
    (mode==='island'&&!gem.hidden?gem:traveler).focus({preventScroll:true});
   }
  }
  raf=requestAnimationFrame(tick);
 }
 async function openIslandChest(i){
  if(mode!=='island'||panelMode||!state.unlocked)return;
  const first=revealIslandChest(state,i,true);if(first){saveProgress(localStorage,state);if(!window.EclissiRewardFx?.chestOpen('acqua'))fx.play('baule');}
  panelMode='opening';panel.hidden=true;packReady=false;update();await chestSettled(islandChests[i]);if(!mounted()||mode!=='island'||panelMode!=='opening')return;
  if(i===1){panelMode='';packReady=true;update();islandPack.animate([{transform:'translate(-50%,-45%) scale(.50)',opacity:0},{transform:'translate(-50%,-100%) scale(1)',opacity:1}],{duration:reduce.matches?30:550,fill:'both'});window.EclissiRewardFx?.play('reveal');announce('Il pacchetto Acqua emerge dal baule. Toccalo per aprirlo.');islandPack.focus({preventScroll:true});return;}
  const result=await claimWallet('prisms');if(!mounted()||mode!=='island'||panelMode!=='opening')return;
  if(!result?.ok||result.prisms!==10){panelOpen('island-chest','Premio non disponibile','Non riesco a consegnare i prismi. Tocca nuovamente il baule per riprovare.');dismiss('Torna all’isolotto',islandChests[i]);return;}
  panelMode='reward';panel.hidden=true;update();prizes.showPrisms(result);
 }
 function openIslandPack(){if(mode!=='island'||panelMode||!packReady||!state.islandChests[1])return;panelMode='pack';panel.hidden=true;update();prizes.openPack();}
 function takeFragment(){
  if(mode!=='island'||panelMode||gem.hidden||gem.disabled||!state.unlocked)return;
  const existing=['trovato','usato'].includes(fragmentStatus(localStorage)),demo=state.replay&&existing;
  if(demo){if(state.replayFragment)return;state.replayFragment=true;if(!saveProgress(localStorage,state)){state.replayFragment=false;return;}}
  else{if(!collectFragment(localStorage,state,true))return;if(state.replay){state.replayFragment=true;saveProgress(localStorage,state);}}
  // Capture the real visible fragment before update hides it; the single tap
  // launches the standard Inventory flight and arrival cue. No extra panel.
  if(window.EclissiRewardFx){window.EclissiRewardFx.play('reveal');window.EclissiRewardFx.pickup(gem,'inventory');}else fx.play('baule');
  announce(demo?'Frammento ripreso in prova · nessun nuovo accredito.':'Frammento speciale Acqua riposto nell’inventario.');update();traveler.focus({preventScroll:true});
 }
 function close(){
  if(closed||mode!=='pier')return;closed=true;opened=false;ride=null;cancelAnimationFrame(raf);cancelAnimationFrame(waterFrame);clearTimeout(timeout);clearTimeout(toastTimer);
  hudResize?.disconnect();prizes.dispose();fx.stop();removeEventListener('storage',storageEvent);window.removeEventListener('blur',pauseSteering);document.removeEventListener('visibilitychange',pageVisibility);d.close();d.remove();onClose?.();
 }
 function storageEvent(e){if(e.key===null||e.key?.endsWith(FRAGMENT_KEY))update();if(e.key===null||e.key?.endsWith('eclissi_muted_sfx'))fx.stop();}
 addEventListener('storage',storageEvent);
 function authEscape(e){
  e.preventDefault();e.stopPropagation();
  if(prizes.isOpen())prizes.close();else if(panelMode==='opening')return;else if(panelMode)panelClose();else if(mode==='pier')close();else if(mode==='aboard')pauseSteering();else announce('Per tornare alla Rimessa, risali sulla barca.');
 }
 d.addEventListener('cancel',authEscape);
 // Trap Escape before territorio.js' document-level sceneToMap handler.
 d.addEventListener('keydown',e=>{if(e.key==='Escape')authEscape(e);});
 paintCamera(0);update();d.showModal();waterFrame=requestAnimationFrame(drawRiver);exit.focus({preventScroll:true});return true;
}
if(available)window.RimessaAcqua=Object.freeze({open});


/* R80 reward hook */
