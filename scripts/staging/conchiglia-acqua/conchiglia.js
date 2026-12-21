(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),root=document.querySelector('#app');
if(new URLSearchParams(location.search).get('c')!=='acqua'||!root)return;
const art=name=>new URL('arte/'+name+'.webp',base).href;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='eclissi.collaudo.acqua.conchiglia.sblocco.v1';
const BOATKEY='eclissi.collaudo.acqua.frammento-speciale.v1';
const BOAT_PROGRESS='eclissi.collaudo.acqua.conchiglia.approdo.v1';
const ownsWaterKey=()=>{try{return ['trovato','usato'].includes(localStorage.getItem(BOATKEY));}catch{return false;}};
const boatProgress=()=>{try{return Math.max(0,Math.min(3,Number(localStorage.getItem(BOAT_PROGRESS))||0));}catch{return 0;}};

const rooms=[
 ['Vasca di recupero','baule',null],
 ['Sala della Conchiglia','pacchetto','speciale'],
 ['Vasca di carico','baule',null],
 ['Chiusa profonda','baule',null]
];
const read=()=>{try{const m=JSON.parse(localStorage.getItem(KEY));return rooms.map((_,i)=>Math.min(3,Math.max(0,Number(m?.[i])||0)));}catch{return [0,0,0,0];}};
const write=(s,boat)=>{try{
 const copy=[...s];
 if(boat){copy[1]=read()[1];if(s[1]>0){localStorage.setItem(BOAT_PROGRESS,String(s[1]));localStorage.setItem(BOATKEY,'usato');}}
 localStorage.setItem(KEY,JSON.stringify(copy));return true;
}catch{return false;}};
const n=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
const b=(c,label,txt)=>{const a=n('button',c,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const im=(c,src)=>Object.assign(n('img',c),{src,alt:'',decoding:'async',draggable:false});
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
const shard=(kind,slot)=>{const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','0 0 100 100');el.setAttribute('aria-hidden','true');el.innerHTML=(kind==='speciale'?'<path d="M48 4 65 29 90 23 84 54 95 71 60 93 29 92 22 70 7 59 19 29 35 34Z"/>':'<path d="M52 5 80 22 90 56 70 82 40 95 13 77 9 49 24 20Z"/>')+(!slot?'<path class="cc-shard-light" d="M52 9 29 34 14 48 36 42 46 68 42 89 62 70 83 55 58 54Z"/>':'');return el;};
const ui=['Crediti Acqua','Energia Acqua','Riparazioni','Crediti normali'];
const warm=new Map();
function preload(name){if(!warm.has(name)){const i=new Image();i.src=art(name);warm.set(name,i);void i.decode().catch(()=>{});}}
for(const f of ['sala-1','baule-chiuso','flusso'])preload(f);
let session=false, ac;
function sound(action){
 try{
  if(localStorage.getItem('eclissi_muted_sfx')==='true')return;
  ac??=new AudioContext();void ac.resume().catch(()=>{});
  const t=ac.currentTime;
  const gain=ac.createGain();gain.connect(ac.destination);
  if(action==='acqua'){
   const buffer=ac.createBuffer(1,ac.sampleRate*1.1,ac.sampleRate);const arr=buffer.getChannelData(0);let q=0;
   for(let i=0;i<arr.length;i++){q=q*.88+.12*(Math.random()*2-1);arr[i]=q;}
   const source=ac.createBufferSource(),bp=ac.createBiquadFilter();source.buffer=buffer;bp.type='bandpass';bp.frequency.value=740;source.connect(bp).connect(gain);
   gain.gain.setValueAtTime(.02,t);gain.gain.linearRampToValueAtTime(.19,t+.3);gain.gain.exponentialRampToValueAtTime(.001,t+1.1);source.start();return;
  }
  for(const [j,hz] of (action==='apre'?[330,475,630]:[700,1040]).entries()){
   const osc=ac.createOscillator(), envelope=ac.createGain();const start=t+j*.053;
   osc.type='triangle';osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(hz*.65,start+.19);
   envelope.gain.setValueAtTime(.064,start);envelope.gain.exponentialRampToValueAtTime(.001,start+.21);osc.connect(envelope).connect(gain);osc.start(start);osc.stop(start+.22);
  }
  gain.gain.value=.45;
 }catch{}
}
function open({onClose,eco,reward,onUpdate}={}){
 if(session)return false;session=true;
 const boat=ownsWaterKey(),roomCount=eco?.status()?.level>0?4:3;let index=0,st=read(),busy=false,dead=false,steps=[],timer=0,swipe=null,drag=null,mode='',watches=null;
 if(boat){st[1]=boatProgress();if(st[1]>0)write(st,true);}
 const d=n('dialog','cc-scena');d.id='camera-della-conchiglia';d.setAttribute('aria-label','Camera della Conchiglia');
 const world=n('div','cc-world'),rail=n('div','cc-rail');world.append(rail);
 const hdr=n('header','cc-top'),exit=b('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;
 const title=n('h2','','Camera della Conchiglia'),subtitle=n('small','cc-sala');hdr.append(exit,title,subtitle);
 const status=n('p','cc-status');status.setAttribute('role','status');
 const hint=n('span','cc-count'),nav=n('nav','cc-nav');nav.setAttribute('aria-label','Sale della Camera');
 const overlay=n('section','cc-overlay');overlay.hidden=true;
 const say=(txt)=>{status.textContent=txt;};
 function refresh(){
  d.dataset.room=String(index+1);
  subtitle.textContent=rooms[index][0];rail.style.setProperty('--shift',(-100*index)+'%');
  for(const [i,s] of steps.entries()){
   const phase=st[i];s.el.inert=i!==index;s.el.dataset.phase=String(phase);
   s.key.hidden=phase!==0;s.seat.disabled=phase!==0;
   s.shore.hidden=phase<1;s.shore.disabled=phase!==1||busy;s.foil.hidden=phase!==2||i!==1;
   s.el.classList.toggle('cc-aperto',phase>=2);
  }
  [...nav.children].forEach((a,i)=>{a.toggleAttribute('aria-current',i===index);a.disabled=i===index||busy;});
  const s=st[index];
  hint.textContent=index===1?(s?'Frammento speciale inserito':boat?'Frammento speciale dell’approdo':'Frammento speciale di prova'):('Frammenti comuni · '+st.filter((x,i)=>i!==1&&x===0).length);
  say(s===0?(index===1&&boat?'Trascina il frammento dell’approdo nell’incavo nella roccia.':'Trascina il frammento di prova nell’incavo nella roccia.'):s===1?'Il fiume ha portato il premio alla passerella.':s===2&&index===1?'Tocca il pacchetto asciutto per aprirlo.':s===3?'Premio già aperto nel collaudo.':'');
 }
 function go(i){
  if(dead||busy||mode||i<0||i>3||i===index)return;
  if(i>=roomCount){say('Ricostruisci la Centrale per accedere.');return;}
  index=i;refresh();
 }
 const pick=(which)=>{
  if(dead||which!==index||busy||st[which]||which===3&&!eco?.status()?.level)return;
  st[which]=1;busy=true;write(st,boat);sound('incastra');steps[which].el.dataset.motion='sede';refresh();say('Il frammento è entrato. La corrente si muove nell’alveo.');
  timer=setTimeout(()=>{if(dead)return;sound('acqua');steps[which].el.dataset.motion='sale';timer=setTimeout(()=>{if(dead)return;delete steps[which].el.dataset.motion;busy=false;refresh();steps[which].shore.focus({preventScroll:true});},reduced.matches?70:1410);},reduced.matches?50:325);
 };
 function bindKey(key,seat,i){
  const done=(e,isCancel)=>{if(!drag||drag.id!==e.pointerId)return;const s=seat.getBoundingClientRect();const hit=!isCancel&&e.clientX>=s.left-14&&e.clientX<=s.right+14&&e.clientY>=s.top-14&&e.clientY<=s.bottom+14;
   drag=null;key.removeAttribute('data-preso');key.style.removeProperty('--dx');key.style.removeProperty('--dy');if(hit)pick(i);else if(!isCancel)say('Il frammento non combacia: portalo al centro dell’incavo.');};
  key.addEventListener('pointerdown',e=>{if(e.button!==0||drag||i!==index||st[i])return;e.stopPropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY};key.setPointerCapture(e.pointerId);key.dataset.preso='';});
  key.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;key.style.setProperty('--dx',(e.clientX-drag.x)+'px');key.style.setProperty('--dy',(e.clientY-drag.y)+'px');});
  key.addEventListener('pointerup',e=>done(e,false));
  key.addEventListener('pointercancel',e=>done(e,true));key.addEventListener('lostpointercapture',e=>done(e,true));
  key.addEventListener('click',e=>{if(e.detail===0)pick(i);});
  seat.addEventListener('click',e=>{if(e.detail===0)pick(i);});
 }
 const hide=()=>{mode='';overlay.hidden=true;overlay.replaceChildren();if(!dead)refresh();};
 function show(titleText){
  overlay.hidden=false;overlay.replaceChildren(n('h3','',titleText));const esc=b('cc-action','Chiudi ricompensa','Chiudi');esc.onclick=hide;overlay.append(esc);return esc;
 }
 function receipt(result,at){
  mode='receipt';const close=show(at===1?'Carte del pacchetto':at===0?'Ricompensa ritrovata':'Ricompensa del baule');
  if(result.credit||result.energy||result.repairs||result.normal){
   const list=n('ul','cc-list');
   [result.credit,result.energy,result.repairs,result.normal].forEach((v,i)=>{if(v)list.append(n('li','','+'+v+' '+ui[i]));});
   overlay.insertBefore(list,close);
  }
  if(result.cards?.length)cards(result.cards,close);
  if(result.note)overlay.insertBefore(n('p','cc-nota',result.note),close);
  close.focus({preventScroll:true});
 }
 function cards(list,close){
  const grid=n('div','cc-cards'), guide=n('p','cc-nota','Tocca le carte coperte per voltarle.');let flipped=0;
  
  list.forEach((card,i)=>{
   const ctl=b('cc-card','Volta carta '+(i+1));ctl.dataset.rarity=card.rarity;ctl.dataset.flip='false';
   const face=card.reserved?n('div','cc-face cc-riservata','Posto leggendario riservato'):im('cc-face',card.path);
   const back=im('cc-cardback',art('retro')),lab=n('span','',card.name);lab.hidden=true;
   ctl.append(back,face,lab);
   ctl.onclick=()=>{sound('incastra');if(ctl.dataset.flip==='true'){
     if(card.reserved)return;
     const view=n('div','cc-enlarge');view.append(im('cc-large-front',card.path));const done=b('cc-action','Torna alle sette carte','Torna alle carte');view.append(done);overlay.append(view);done.onclick=()=>{view.remove();ctl.focus();};done.focus();return;}
    ctl.dataset.flip='true';ctl.setAttribute('aria-label','Esamina '+card.name+' · '+card.rarity);lab.hidden=false;
    if(++flipped===list.length)guide.textContent='Tocca una carta per vederla da vicino.';
   };grid.append(ctl);
  });
  overlay.insertBefore(guide,close);overlay.insertBefore(grid,close);
 }
 function openPack(){
  if(mode||st[1]!==2)return;mode='pack';const cancel=show('Pacchetto Acqua · 7 carte');
  const box=n('div','cc-unbox'),slip=n('div','cc-slip'),tray=n('div','cc-tray'),skin=im('cc-skin',art('pacchetto')),instruction=n('p','cc-nota');slip.append(tray,skin);box.append(slip,instruction);overlay.insertBefore(box,cancel);
  const control=(seal,finish)=>{
   instruction.textContent=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';
   const handle=b('cc-action cc-pull '+(seal?'cc-seal':'cc-traypull'),instruction.textContent,seal?'Sigillo →':'Vassoio ↓');
   let pointer=null;
   handle.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};handle.setPointerCapture(e.pointerId);};
   const progress=e=>!pointer?0:Math.min(1,Math.max(0,(seal?e.clientX-pointer.x:e.clientY-pointer.y)/(seal?60:92)));
   handle.onpointermove=e=>{if(pointer?.id===e.pointerId)slip.style.setProperty('--pull',progress(e));};
   handle.onpointerup=e=>{if(pointer?.id!==e.pointerId)return;const pulled=progress(e);pointer=null;slip.style.removeProperty('--pull');if(pulled>=.82)finish();};
   handle.onpointercancel=()=>{pointer=null;slip.style.removeProperty('--pull');};
   handle.onclick=e=>{if(e.detail===0)finish();};
   handle.onkeydown=e=>{if(e.key===(seal?'ArrowRight':'ArrowDown')){e.preventDefault();finish();}};
   box.append(handle);handle.focus({preventScroll:true});return handle;
  };
  const peel=control(true,()=>{peel.remove();sound('incastra');slip.dataset.step='tray';
   const pull=control(false,async()=>{if(pull.disabled)return;pull.disabled=true;slip.dataset.step='away';sound('apre');cancel.disabled=true;
    const r=await reward(1);if(dead)return;
    if(!r?.ok){cancel.disabled=false;instruction.textContent='Le carte non sono disponibili; chiudi e riprova.';return;}
    st[1]=3;write(st,boat);refresh();receipt(r,1);
   });
  });
 }
 function arrive(i){
  if(i!==index||busy||st[i]!==1||mode)return;
  sound('apre');st[i]=2;write(st,boat);refresh();
  if(i===1){say('La conchiglia è aperta. Tocca il pacchetto.');steps[i].foil.focus({preventScroll:true});return;}
  void claim(i);
 }
 async function claim(i){
  if(busy||st[i]!==2)return;busy=true;refresh();
  let r;
  if(i===2)d.dataset.caricoInRiscossione='true';
  try{r=await reward(i);}catch{r={ok:false,reason:'salvataggio'};}
  finally{delete d.dataset.caricoInRiscossione;}
  if(dead)return;busy=false;
  if(r?.ok){st[i]=3;write(st,boat);onUpdate?.();refresh();receipt(r,i);}
  else{st[i]=1;write(st,boat);refresh();say(r?.reason==='capienza'?'Il deposito è pieno. Libera spazio e riprova.':'Non riesco a consegnare il premio. Tocca il baule per riprovare.');}
 }
 for(const [i,room] of rooms.slice(0,roomCount).entries()){
  const num=i+1,kind=room[2]||'comune',el=n('div','cc-pane'),frame=n('div','cc-frame'),photo=im('cc-art',art('sala-'+num));
  const river=n('div','cc-river'),wake=n('div','cc-wake');
  const key=b('cc-key','Frammento '+kind+' di prova'),seat=b('cc-seat','Incavo per frammento '+kind);
  key.append(shard(kind,false));seat.append(shard(kind,true));
  const shut=b('cc-shore',i===1?'Apri la conchiglia':'Apri il baule');
  shut.append(im('cc-shut',art(i===1?'conchiglia-chiusa':'baule-chiuso')),im('cc-open',art(i===1?'conchiglia-aperta':'baule-aperto')));
  const foil=b('cc-foil','Apri il pacchetto Acqua da sette carte');foil.append(im('',art('pacchetto')));
  frame.append(photo,river,wake,seat,key,shut,foil);el.append(frame);rail.append(el);el.dataset.number=String(num);
  bindKey(key,seat,i);shut.onclick=()=>arrive(i);foil.onclick=openPack;
  steps.push({el,key,seat,shore:shut,foil});
  const navb=b('cc-step','Vai a '+room[0],String(num));navb.onclick=()=>go(i);nav.append(navb);
 }
 if(roomCount===3){const blocked=b('cc-step cc-step-closed','Chiusa Profonda · ricostruisci la Centrale','4');blocked.onclick=()=>go(3);nav.append(blocked);}
 d.append(world,hdr,status,hint,nav,overlay);document.body.append(d);
 for(const f of ['sala-2','sala-3',...(roomCount===4?['sala-4']:[]),'baule-aperto','conchiglia-chiusa','conchiglia-aperta','pacchetto'])preload(f);
 world.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||busy||mode)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId);});
 world.addEventListener('pointerup',e=>{if(swipe?.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.3)go(index+(dx<0?1:-1));});
 world.addEventListener('pointercancel',()=>{swipe=null;});
 d.addEventListener('keydown',e=>{if(mode||e.target.closest('.cc-key,.cc-seat'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}});
 function close(){if(dead)return;dead=true;session=false;clearTimeout(timer);watches?.disconnect();if(ac){void ac.close().catch(()=>{});ac=null;}d.close();d.remove();onClose?.();}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(mode)hide();else close();};
 try{const p=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;
  if(p&&f){const update=()=>d.style.setProperty('--cc-hud',Math.max(0,p.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');watches=new ResizeObserver(update);watches.observe(p);watches.observe(f);update();}}
 catch{}
 d.showModal();refresh();exit.focus({preventScroll:true});return true;
}
window.CameraConchiglia=Object.freeze({open});
})();
