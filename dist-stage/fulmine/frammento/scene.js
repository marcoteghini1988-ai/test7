(() => {
'use strict';
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const fxNames=['incastro','scarica','pavimento','pedana','baule'];
const artNames=['sala','pozzo','frammento','alloggio','pedana','baule-chiuso','baule-aperto','scarica','bagliore'];
// All art is registered on a 2:3 plate. Coordinates are fractions of that
// plate, independent of both viewport and browser touch-scale.
const xy={piece:[.742,.899,.15],socket:[.50,.427,.12],shaft:[.50,.775,.535,.096],lift:[.50,.849,.52],chest:[.50,.700,.42]};
const url=(name,ext='webp')=>new URL(name+'.'+ext,base).href;
const preload=new Map(), sampleBytes=new Map();
for(const name of artNames){
 const im=new Image();im.decoding='async';im.src=url(name);preload.set(name,im);
}
const foleyAllowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return true;}};
const download=(name)=>{
 if(!sampleBytes.has(name))sampleBytes.set(name,fetch(url(name,'ogg')).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
 return sampleBytes.get(name);
};
let session=null;
const create=(name,cls)=>Object.assign(document.createElement(name),{className:cls});
const label=(el,text)=>{el.setAttribute('aria-label',text);return el;};
const makeButton=(cls,text)=>{const b=label(create('button',cls),text);b.type='button';return b;};
const raster=(name,cls)=>Object.assign(create('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
function position(node,[x,y,w,h]){
 node.style.setProperty('--x',100*x+'%');node.style.setProperty('--y',100*y+'%');
 if(w)node.style.setProperty('--w',100*w+'%');if(h)node.style.setProperty('--h',100*h+'%');
}
function silenceCity(on){
 if(on)root.dataset.salaFrammento='aperta';else delete root.dataset.salaFrammento;
 root.dispatchEvent(new Event('fulmine:presenza'));
}
function open({onClose}={}){
 if(session?.isConnected)return false;
 const el=label(create('dialog','f1-room'),'Sala del frammento di Fulmine');
 const world=create('div','f1-world'), plate=create('div','f1-plate');
 world.append(plate);el.append(world);session=el;
 const back=raster('sala','f1-sala');plate.append(back);
 // Translucent FX are existing illustrated raster layers. Masks below only
 // constrain visibility to the illustrated shaft, never generate new artwork.
 const hole=raster('pozzo','f1-fixed f1-pozzo');position(hole,xy.shaft);plate.append(hole);
 const crop=create('div','f1-lift-crop'), deck=create('div','f1-lift');position(deck,xy.lift);
 deck.append(raster('pedana','f1-pedana'));crop.append(deck);plate.append(crop);
 const chest=makeButton('f1-object f1-baule','Apri il baule');
 position(chest,xy.chest);chest.disabled=true;
 const shut=raster('baule-chiuso','f1-chiuso'), aperture=raster('baule-aperto','f1-aperto');
 chest.append(shut,aperture);crop.append(chest);
 // A door leaf is a registered copy of the exact approved painted floor.
 // Both halves expose the painted shaft beneath as they slide apart.
 for(const side of ['sin','des']){
  const leaf=create('div','f1-leaf f1-leaf-'+side), room=raster('sala','f1-leafart');
  leaf.append(room);plate.append(leaf);
 }
 const seat=makeButton('f1-object f1-alloggio','Alloggio del frammento');
 position(seat,xy.socket);seat.append(raster('alloggio','f1-supporto'));plate.append(seat);
 const piece=makeButton('f1-object f1-frammento','Frammento di Fulmine. Trascina fino all’alloggio o seleziona per collocarlo.');
 position(piece,xy.piece);piece.append(raster('frammento','f1-cristallo'));plate.append(piece);
 const strike=raster('scarica','f1-fixed f1-scarica');position(strike,[xy.socket[0],xy.socket[1],.43]);plate.append(strike);
 const halo=raster('bagliore','f1-fixed f1-bagliore');position(halo,[xy.chest[0],xy.chest[1]-.12,.50]);plate.append(halo);
 const exit=makeButton('f1-return','Torna a Città Fulmine');
 exit.title='Torna a Città Fulmine';
 // Reused Biblioteca doorway return icon, an interface control (not scene art).
 exit.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 el.append(exit);
 const status=create('p','f1-sr');
 status.setAttribute('aria-live','polite');status.setAttribute('role','status');
 status.textContent='Porta il frammento nell’alloggio sulla parete.';el.append(status);
 let state='inizio',held=null,armed=false,blockClickUntil=0,ended=false,actx=null,sources=new Set(),timeouts=new Set(),decoded=new Map();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const set=(val,text)=>{state=val;el.dataset.fase=val;if(text)status.textContent=text;};
 function unlockSound(){
  if(!foleyAllowed())return;
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   if(!actx){
    actx=new C();for(const name of fxNames)decoded.set(name,download(name).then(b=>b&&!ended?actx.decodeAudioData(b.slice(0)).catch(()=>null):null));
   }
   if(actx.state==='suspended')void actx.resume().catch(()=>{});
  }catch{}
 }
 function play(name){
  if(ended||!foleyAllowed()||!actx)return;
  void decoded.get(name)?.then(buf=>{
   if(ended||!buf||actx.state!=='running')return;
   const source=actx.createBufferSource(), gain=actx.createGain();
   source.buffer=buf;gain.gain.value=.60;source.connect(gain);gain.connect(actx.destination);
   sources.add(source);source.addEventListener('ended',()=>sources.delete(source),{once:true});source.start();
  }).catch(()=>{});
 }
 function later(ms,fn){
  const timer=setTimeout(()=>{timeouts.delete(timer);if(!ended)fn();},ms);timeouts.add(timer);
 }
 function choose(on){
  armed=on;piece.setAttribute('aria-pressed',String(on));el.dataset.inMano=String(on);
  status.textContent=on?'Frammento selezionato. Tocca l’alloggio sulla parete.':'Porta il frammento nell’alloggio sulla parete.';
 }
 function seatPiece(){
  if(state!=='inizio')return;
  unlockSound();position(piece,[xy.socket[0],xy.socket[1],xy.piece[2]*.49]);
  choose(false);piece.disabled=seat.disabled=true;el.dataset.drag='false';
  set('innesto','Il frammento Fulmine è nell’alloggio.');play('incastro');
  const speed=reduced?.52:1;
  later(235*speed,()=>{set('scarica');play('scarica');});
  later(720*speed,()=>{set('apertura','Il portello nel pavimento si apre.');play('pavimento');});
  later(1470*speed,()=>{set('salita');play('pedana');});
  later(2390*speed,()=>{set('pronto','La pedana è salita. Il baule si può aprire.');chest.disabled=false;chest.focus({preventScroll:true});});
 }
 function moveAt(e){
  const b=plate.getBoundingClientRect();
  return {x:Math.min(.98,Math.max(.02,(e.clientX-b.left)/b.width)),y:Math.min(.98,Math.max(.02,(e.clientY-b.top)/b.height))};
 }
 piece.addEventListener('pointerdown',e=>{
  if(state!=='inizio'||!e.isPrimary||e.button!==0)return;
  unlockSound();held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};piece.setPointerCapture(e.pointerId);
 });
 piece.addEventListener('pointermove',e=>{
  if(!held||held.id!==e.pointerId||state!=='inizio')return;
  if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<5)return;
  held.moved=true;el.dataset.drag='true';
  const p=moveAt(e);position(piece,[p.x,p.y,xy.piece[2]]);
  el.dataset.vicino=String(Math.hypot((p.x-xy.socket[0])/1.16,p.y-xy.socket[1])<.088);
 });
 function release(e,cancel){
  if(!held||held.id!==e.pointerId)return;
  const moved=held.moved;held=null;el.dataset.drag='false';delete el.dataset.vicino;
  if(!moved)return;
  blockClickUntil=performance.now()+450;
  const p=moveAt(e);
  if(!cancel&&Math.hypot((p.x-xy.socket[0])/1.16,p.y-xy.socket[1])<.088){seatPiece();return;}
  position(piece,xy.piece);choose(false);
 }
 piece.addEventListener('pointerup',e=>release(e,false));
 for(const name of ['pointercancel','lostpointercapture'])piece.addEventListener(name,e=>release(e,true));
 piece.addEventListener('click',()=>{if(state==='inizio'&&performance.now()>=blockClickUntil){unlockSound();choose(!armed);if(armed&&document.activeElement===piece)seat.focus({preventScroll:true});}});
 seat.addEventListener('click',()=>{if(state==='inizio'){if(armed)seatPiece();else{status.textContent='Seleziona prima il frammento di Fulmine.';piece.focus({preventScroll:true});}}});
 chest.addEventListener('click',()=>{
  if(state!=='pronto')return;
  unlockSound();chest.disabled=true;set('solleva','Il baule si apre.');play('baule');
  later(reduced?160:560,()=>{set('aperto','Baule aperto.');exit.focus({preventScroll:true});});
 });
 exit.addEventListener('click',()=>el.close());
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();el.close();}},true);
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('close',()=>{
  if(ended)return;ended=true;for(const t of timeouts)clearTimeout(t);timeouts.clear();
  for(const s of sources){try{s.stop();}catch{}}
  if(actx&&actx.state!=='closed')void actx.close().catch(()=>{});
  session=null;el.remove();silenceCity(false);onClose?.();
 },{once:true});
 set('inizio');choose(false);
 for(const name of fxNames)void download(name);
 document.body.append(el);el.showModal();silenceCity(true);exit.focus({preventScroll:true});return true;
}
window.FulmineFrammento=Object.freeze({open});
})();
