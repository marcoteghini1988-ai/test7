(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const here=new URL('./',document.currentScript.src), ids=['crediti','energia'];
const materials={
 acqua:['#9af2ed','Vasche di decantazione','Turbina idraulica','Camera di pressione',72,0.8],
 fuoco:['#ffbd77','Crogioli dei crediti','Camera termica','Camera di fusione',87,1.3],
 ghiaccio:['#b8e4ff','Serbatoi criogenici','Circolazione del disgelo','Scambiatore',104,0.6],
 gravita:['#ddc9ff','Camere di massa','Pozzo cinetico','Contrappeso stabilizzato',48,0.5],
 metallo:['#ffca91','Cassette della colata','Recupero termico','Modulo di colata',58,1.1],
 ombra:['#dfb5ff','Celle della penombra','Alimentatore schermato','Cella schermata',65,0.35],
 terra:['#ffdf95','Casse della vena','Camera geotermica','Scambiatore di vena',53,0.65],
 vento:['#d0f1ce','Accumulatori delle pale','Turbina a vento','Accumulatore a pressione',126,0.9],
};
const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}), n=v=>fmt.format(v);
const svg='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
const el=(tag,cls,label='')=>{const a=document.createElement(tag);if(cls)a.className=cls;a.textContent=label;return a;};
const put=(a,t)=>{if(a.textContent!==t)a.textContent=t;};
function key(label,classes,fn){
 const b=el('button','jade-key cgc-button '+classes,label);b.type='button';b.addEventListener('click',fn);return b;
}
function createAudio(d,theme){
 let ctx,nodes,tuned=false;
 const permitted=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
 function sync(){
  if(!nodes)return;
  const [master,engine,water]=nodes, on=d.open&&!document.hidden&&permitted()&&d.dataset.phase!=='spento';
  if(on){void ctx.resume().catch(()=>{});}
  else {void ctx.suspend().catch(()=>{});return;}
  const t=ctx.currentTime, chamber=d.dataset.chamber==='energia';
  master.gain.setTargetAtTime(d.dataset.phase==='pieno'?.028:.05,t,.12);
  engine.frequency.setTargetAtTime(theme[4]*(chamber?1.16:1),t,.3);
  water.frequency.setTargetAtTime((chamber?360:190)*(1+theme[5]),t,.2);
 }
 function arm(){
  if(tuned||!permitted()||!navigator.userActivation?.isActive)return;
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  try{
   ctx=new Audio();const master=ctx.createGain(), engine=ctx.createOscillator(), engineGain=ctx.createGain();
   const water=ctx.createBiquadFilter(), waterGain=ctx.createGain(), texture=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
   const v=texture.getChannelData(0);let last=0;
   for(let i=0;i<v.length;i++){last=.86*last+.14*(2*Math.random()-1);v[i]=last;}
   const source=ctx.createBufferSource();source.buffer=texture;source.loop=true;
   engine.type='sine';engineGain.gain.value=.18;water.type='lowpass';waterGain.gain.value=.68;master.gain.value=0;
   source.connect(water).connect(waterGain).connect(master);engine.connect(engineGain).connect(master);master.connect(ctx.destination);
   source.start();engine.start();nodes=[master,engine,water];tuned=true;sync();
  }catch{void ctx?.close().catch(()=>{});}
 }
 function finished(){
  if(!ctx||ctx.state!=='running'||!permitted())return;
  const pulse=ctx.createOscillator(),volume=ctx.createGain(),t=ctx.currentTime;
  pulse.frequency.setValueAtTime(theme[4]*3,t);pulse.frequency.exponentialRampToValueAtTime(theme[4]*5,t+.24);
  volume.gain.setValueAtTime(.035,t);volume.gain.exponentialRampToValueAtTime(.001,t+.35);
  pulse.connect(volume).connect(ctx.destination);pulse.start();pulse.stop(t+.36);
  pulse.onended=()=>{pulse.disconnect();volume.disconnect();};
 }
 const change=e=>{if(e.key==='eclissi_muted_sfx'||e.key===null)sync();};
 window.addEventListener('storage',change);document.addEventListener('visibilitychange',sync);d.addEventListener('pointerdown',arm,{passive:true});
 return {arm,sync,finished,close(){
  window.removeEventListener('storage',change);document.removeEventListener('visibilitychange',sync);d.removeEventListener('pointerdown',arm);
  void ctx?.close().catch(()=>{});
 }};
}
let active;
function open({slug,element,title,eco,onClose,onUpdate,payment}){
 const theme=materials[slug],plant=eco?.plantDeposits;
 if(!theme||!plant||active||!payment)return false;
 const d=el('dialog','cgc-room cdt-room');d.dataset.city=slug;
 d.setAttribute('aria-label',title);d.style.setProperty('--cdt-element',theme[0]);
 const art=el('div','cdt-art');art.setAttribute('aria-hidden','true');
 const rail=el('div','cdt-rail');art.append(rail);
 const panes=ids.map(id=>{
  const pane=el('div','cdt-pane'), im=el('img','cdt-paint'), reflected=el('img','cdt-current');
  pane.dataset.view=id;
  for(const image of [im,reflected]){
   image.src=new URL('arte/'+slug+'-'+id+'.webp',here).href;
   image.alt='';image.draggable=false;
  }
  const machine=el('div','cdt-machine');
  const sites=id==='crediti'?[[49,41],[49,46],[49,51],[49,56]]:[[43,36],[50,29],[57,36],[50,42]];
  const lamps=sites.map(([x,y])=>{const dot=el('i','cdt-machine-lamp');dot.style.setProperty('--x',x+'%');dot.style.setProperty('--y',y+'%');return dot;});
  if(slug==='acqua'){
   const artVariant=el('picture','cdt-hyd-art');
   const portrait=el('source');portrait.media='(max-aspect-ratio:3/4)';
   portrait.srcset=new URL('arte/acqua-'+id+'-verticale.webp',here).href;
   artVariant.append(portrait,im);
   const alignCells=el('div','cdt-hyd-register');
   const picture=el('div','cdt-hyd-picture');
   const shapes=id==='crediti'
    ?['27.5% 27%,36.2% 27%,36.7% 29%,36.7% 52.3%,35.2% 53.6%,28.7% 53.6%,27.2% 52.1%,27.2% 29%',
      '43.6% 27.1%,52.3% 27.1%,52.8% 29%,52.8% 52.3%,51.3% 53.4%,44.6% 53.4%,43% 52%,43% 29%',
      '59.2% 27%,67.9% 27%,68.4% 29%,68.4% 52%,67.1% 53.2%,60.3% 53.2%,58.7% 52%,58.7% 29%',
      '74.9% 27.5%,83.6% 27.5%,84.2% 29.5%,84.2% 52%,82.8% 53.4%,75.8% 53.4%,74.4% 52%,74.4% 29%']
    :['35.4% 57.4%,41.8% 57.4%,27.2% 78%,10.3% 78%',
      '46.1% 57.4%,53.1% 57.4%,52.8% 78%,33.2% 78%',
      '57% 57.4%,64.3% 57.4%,77.4% 78%,57.2% 78%',
      '69.4% 57.4%,76% 57.4%,97.8% 76.6%,97.8% 78%,82.6% 78%'];
   const cells=shapes.map((shape,i)=>{
    const cell=el('div','cdt-hyd-cell');
    cell.style.setProperty('--cdt-mask','polygon('+shape+')');
    cell.style.setProperty('--cdt-delay',i*-.42+'s');
    const flow=el('div','cdt-hyd-flow');
    const sand=el('div','cdt-hyd-level');
    if(id==='crediti'){
     // Use different tank interiors, without shifting the rack or pipes.
     flow.style.setProperty('--cdt-tank-x',[27.2,43,58.7,74.4][i]+'%');
    }
    sand.append(flow);cell.append(sand);return cell;
   });
   alignCells.append(...cells);picture.append(artVariant,alignCells);pane.append(picture);rail.append(pane);
   return {pane,lamps:cells};
  }
  machine.append(...lamps);pane.append(im,reflected,machine);rail.append(pane);return {pane,lamps};
 });
 const top=el('header','cdt-top'), head=el('h2','',title);
 const back=key('','cgc-exit eclissi-room-return eclissi-room-return-corner',()=>d.close());
 back.innerHTML=svg;back.setAttribute('aria-label','Torna al villaggio');top.append(back,head);
 const section=el('section','cdt-console'), title2=el('h3',''), structure=el('p','cdt-structure');
 const racks=el('div','cdt-rack');racks.setAttribute('role','img');
 if(slug==='acqua')racks.hidden=true;
 const units=Array.from({length:4},()=>el('span','cdt-module'));racks.append(...units);
 const amount=el('p','cdt-amount'), rate=el('p','cdt-rate'), plan=el('p','cdt-plan'), timer=el('p','cdt-timer');
 const upgrade=key('Migliora il deposito','cdt-button',()=>void begin('start'));
 const speed=key('Accelera','cdt-button',()=>void begin('speed'));
 const max=key('Livello max','cdt-button',()=>{});max.disabled=true;
 if(slug==='acqua')for(const button of [upgrade,speed,max])button.classList.add('jade-key','cgc-button');
 const points=el('p','cdt-pager'), notice=el('p','cdt-notice');notice.setAttribute('role','status');
 section.append(title2,structure,racks,amount,rate,plan,timer,upgrade,speed,max,notice,points);
 d.append(art,top,section);document.body.append(d);
 let index=0, gesture, obs, ticker, flash, previousLevels, previousAudio='';
 const audio=createAudio(d,theme);
 function draw(){
  const s=plant.snapshot(), id=ids[index], r=s.deposits[id], name=id==='crediti'?'Crediti '+element:'Energia '+element;
  const phase=!s.active?'spento':r.remaining?'lavori':r.balance>=r.capacity?'pieno':'produzione';
  d.dataset.phase=phase;d.dataset.chamber=id;
  rail.dataset.index=String(index);
  const levels=ids.map(k=>s.deposits[k].level);
  if(previousLevels&&levels[index]>previousLevels[index]&&previousLevels[index]>0){
   put(notice,'Miglioramento completato · livello '+r.level+'.');
   clearTimeout(flash);d.dataset.installato='';flash=setTimeout(()=>delete d.dataset.installato,2200);audio.finished();
   onUpdate?.();
  }
  previousLevels=levels;
  racks.setAttribute('aria-label',theme[3]+': '+r.level+' moduli installati su 4'+(r.remaining?', installazione in corso':''));
  const updateLamps=(list,deposit)=>list.forEach((v,i)=>{
   v.toggleAttribute('data-alimenta',i<deposit.level);
   v.toggleAttribute('data-innesto',!!deposit.remaining&&i===deposit.level);
  });
  updateLamps(units,r);
  panes.forEach(({lamps,pane},p)=>{
   const deposit=s.deposits[ids[p]];
   updateLamps(lamps,deposit);
   if(slug==='acqua'){
    const filled=deposit.capacity?Math.min(1,deposit.balance/deposit.capacity):0;
    pane.style.setProperty('--cdt-waterline',(48-17*filled)+'%');
    pane.toggleAttribute('data-hyd-active',s.active&&p===index);
   }
  });
  put(title2,'Deposito '+(index===0?'Crediti':'Energia')+' · '+r.level+'/4');
  put(structure,theme[index+1]);
  put(amount,name+' · '+n(r.balance)+' / '+n(r.capacity));
  put(rate,!s.active?'Centrale da ricostruire':r.balance>=r.capacity?'Deposito pieno':n(r.rate)+' / ora'+(id==='crediti'?' · 4 giorni da vuoto':''));
  put(plan,r.nextCapacity?'Capienza '+n(r.capacity)+' → '+n(r.nextCapacity)+' · '+n(r.nextRate)+' / ora':'');
  if(r.remaining){const sec=Math.ceil(r.remaining/1000);put(timer,'Lavori in corso · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));}
  else put(timer,r.nextMinutes?r.nextCost+' Crediti '+element+' · '+r.nextMinutes+' min':'');
  const q=r.remaining?plant.quoteSpeed(id):null;
  upgrade.hidden=!(s.active&&!r.remaining&&r.nextCost!==null);
  upgrade.setAttribute('aria-label','Migliora '+(id==='crediti'?'deposito Crediti':'deposito Energia'));
  speed.hidden=!q?.ok;
  if(q?.ok)put(speed,'Accelera · '+q.prisms+' Prismi');
  max.hidden=!(s.active&&!r.remaining&&r.nextCost===null);
  put(points,(index+1)+' / 2 · Scorri lateralmente');
  const audioState=id+'-'+phase;if(audioState!==previousAudio){previousAudio=audioState;audio.sync();}
 }
 function change(i){
  if(i<0||i>1||i===index||payment.openNow)return;
  index=i;put(notice,'');draw();
 }
 function quote(id,mode){
  const q=(mode==='speed'?plant.quoteSpeed:plant.quote)(id);
  if(!q.ok)return null;
  if(mode==='speed')return {ok:true,total:[[q.prisms===1?'Prisma':'Prismi',q.prisms]],paid:[],short:[],prisms:q.prisms,revision:q.revision,raw:q,detail:'Completa il miglioramento in corso.'};
  const credits='Crediti '+element;
  return {ok:true,total:[[credits,q.cost]],paid:[[credits,q.credits]],short:[[credits,q.missing]],prisms:q.prisms,revision:q.revision,raw:q,detail:'Livello '+q.from+' → '+(q.from+1)+' · '+q.minutes+' min.'};
 }
 async function begin(mode){
  const id=ids[index];
  const receipt=await payment.open({id:'centrale-'+slug+'-'+mode,title:mode==='speed'?'Accelera il deposito':'Migliora il deposito',
   read:()=>quote(id,mode),valid:()=>d.open&&ids[index]===id,
   onInvalid:()=>{put(notice,'Potenziamento non disponibile.');draw();}});
  if(!receipt||!d.open||ids[index]!==id)return;
  const result=(mode==='speed'?plant.speed:plant.start)(id,receipt);
  put(notice,result.ok?(mode==='speed'?'Miglioramento completato.':'Miglioramento iniziato.'):'Il preventivo è cambiato. Controlla il costo aggiornato.');
  if(result.ok)onUpdate?.();
  draw();
 }
 const clear=()=>{gesture=null;delete rail.dataset.drag;rail.style.removeProperty('--cdt-drag');};
 d.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button')||payment.openNow)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,lock:false};
 });
 d.addEventListener('pointermove',e=>{
  if(e.pointerId!==gesture?.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.lock){
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){clear();return;}
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.25)return;
   gesture.lock=true;rail.dataset.drag='';try{d.setPointerCapture(e.pointerId);}catch{}
  }
  const between=index===0?Math.min(0,dx):Math.max(0,dx);
  rail.style.setProperty('--cdt-drag',Math.max(-d.clientWidth,Math.min(d.clientWidth,between))+'px');
 });
 d.addEventListener('pointerup',e=>{
  if(e.pointerId!==gesture?.id)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;clear();
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25)change(index+(dx<0?1:-1));
 });
 d.addEventListener('pointercancel',clear);d.addEventListener('lostpointercapture',clear);
 d.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();d.close();}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();change(index+(e.key==='ArrowLeft'?-1:1));}
 });
 const align=()=>{
  try{
   const frame=window.frameElement,hud=frame?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!frame||!hud)return;
   const update=()=>d.style.setProperty('--cdt-hud',Math.max(0,hud.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');
   obs=new ResizeObserver(update);obs.observe(hud);obs.observe(frame);update();
  }catch{}
 };
 d.addEventListener('close',()=>{active=null;clearInterval(ticker);clearTimeout(flash);obs?.disconnect();audio.close();payment.close();d.remove();onClose?.();},{once:true});
 try{draw();d.showModal();active=d;align();ticker=setInterval(draw,750);audio.arm();back.focus({preventScroll:true});return true;}
 catch{audio.close();d.remove();return false;}
}
window.CentraleDepositiTerritori=Object.freeze({open});
})();
