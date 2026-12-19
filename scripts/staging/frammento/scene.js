(() => {
'use strict';
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const fxNames=['incastro','scarica','pavimento','pedana','baule'];
const cityAudio=on=>{if(on)root.dataset.salaFrammento='aperta';else delete root.dataset.salaFrammento;root.dispatchEvent(new Event('fulmine:presenza'));};
const ref=name=>new URL(name,base).href;
const publicArt=p=>new URL('../../assets/'+p,base).href;
const chamberSpecs=Object.freeze([
 {id:'sinistra',label:'Sala delle risorse',index:-1,prefix:'sin-'},
 {id:'centro',label:'Sala centrale',index:0,prefix:''},
 {id:'destra',label:'Sala del pacchetto',index:1,prefix:'des-'},
]);
const geometry={
 piece:[.742,.899,.085],socket:[.50,.427,.12],seated:[.50+(.12*(204/433-.5)),.427+(.12*1024/1536*440/433*(212/440-.5)),.12*112/433],pit:[.50,.775,.535,.096],
 lift:[.50,.849,.52],chest:[.50,.700,.42],display:[.50,.56,.67],
};
const mapRoom=(s,n)=>n==='sala'&&s.index!==0?'sala-'+s.id+'.webp':n+'.webp';
const preload=new Map(), sampleBytes=new Map();
for(const room of chamberSpecs)for(const name of ['sala','pozzo','frammento','alloggio','pedana','baule-chiuso','baule-aperto','scarica','bagliore','pacchetto']){
 const id=mapRoom(room,name);if(preload.has(id))continue;
 const im=new Image();im.decoding='async';im.src=ref(id);preload.set(id,im);
}
const download=name=>{
 if(!sampleBytes.has(name))sampleBytes.set(name,fetch(ref(name+'.ogg')).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
 return sampleBytes.get(name);
};
const foleyAllowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return true;}};
const create=(name,cls)=>Object.assign(document.createElement(name),{className:cls});
const label=(el,text)=>{el.setAttribute('aria-label',text);return el;};
const makeButton=(cls,text)=>{const b=label(create('button',cls),text);b.type='button';return b;};
const img=(src,cls)=>Object.assign(create('img',cls),{src,alt:'',decoding:'async',draggable:false});
const raster=(room,name,cls)=>img(ref(mapRoom(room,name)),cls);
const pct=x=>(x*100).toFixed(4)+'%';
function position(node,[x,y,w,h]){
 node.style.setProperty('--x',pct(x));node.style.setProperty('--y',pct(y));
 if(w)node.style.setProperty('--w',pct(w));if(h)node.style.setProperty('--h',pct(h));
}
const doorSvg='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
const arrowSvg=dir=>'<svg aria-hidden="true" width="16" height="24" viewBox="0 0 16 24"><path d="'+(dir<0?'M12 3L4 12l8 9':'M4 3l8 9-8 9')+'" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
let session=null;
function open({onClose}={}){
 if(session?.isConnected)return false;
 const el=label(create('dialog','f1-room'),'Sale delle tre serrature');
 const canvas=create('div','f1-stage');el.append(canvas);session=el;
 const status=create('p','f1-sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');el.append(status);
 const exit=makeButton('f1-return','Torna a Città Fulmine');exit.title='Torna a Città Fulmine';exit.innerHTML=doorSvg;el.append(exit);
 const arrows=[-1,1].map(n=>{const b=makeButton('f1-nav f1-nav-'+(n<0?'sin':'des'),n<0?'Sala a sinistra':'Sala a destra');b.innerHTML=arrowSvg(n);el.append(b);return {n,b};});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let actx=null,sources=new Set(),timeouts=new Set(),decoded=new Map(),ended=false,active=0,swipe=null,blocks=0;
 const announcing=text=>{status.textContent=text;};
 function unlockSound(){
  if(!foleyAllowed())return;
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   if(!actx){actx=new C();for(const name of fxNames)decoded.set(name,download(name).then(b=>b&&!ended?actx.decodeAudioData(b.slice(0)).catch(()=>null):null));}
   if(actx.state==='suspended')void actx.resume().catch(()=>{});
  }catch{}
 }
 function play(which,name){
  if(ended||which!==active||!foleyAllowed()||!actx)return;
  void decoded.get(name)?.then(buf=>{
   if(ended||which!==active||!buf||actx.state!=='running')return;
   const source=actx.createBufferSource(), gain=actx.createGain();source.buffer=buf;gain.gain.value=.60;
   source.connect(gain);gain.connect(actx.destination);sources.add(source);source.addEventListener('ended',()=>sources.delete(source),{once:true});source.start();
  }).catch(()=>{});
 }
 function later(ms,fn){const t=setTimeout(()=>{timeouts.delete(t);if(!ended)fn();},ms);timeouts.add(t);}
 function roomView(spec){
  const g={...geometry,...spec.geometry};
  const world=label(create('section','f1-world'),spec.label),plate=create('div','f1-plate');
  world.dataset.sala=spec.id;world.style.setProperty('--position',spec.index);
  world.style.setProperty('--scene','url("'+ref(mapRoom(spec,'sala'))+'")');
  canvas.append(world);world.append(plate);plate.append(raster(spec,'sala','f1-sala'));
  const [hx,hy,hw,hh]=g.pit;
  const hole=raster(spec,'pozzo','f1-fixed f1-pozzo');position(hole,g.pit);plate.append(hole);
  const shutters=create('div','f1-shutter-window'), e=(key,value)=>shutters.style.setProperty(key,pct(value));
  e('--hole-x',hx);e('--hole-y',hy);e('--hole-rx',hw/2);e('--hole-ry',hh/2);
  for(const side of ['sin','des']){
    const leaf=create('div','f1-leaf f1-leaf-'+side);leaf.append(raster(spec,'sala','f1-leafart'));shutters.append(leaf);
  }
  plate.append(shutters);
  const crop=create('div','f1-lift-crop');
  // Fixed mask follows the illustrated nearest edge of the opening. The one
  // moving assembly is clipped by it: stand and chest never separate.
  const floorPoints=[[0,0],[1,0],[1,hy],[hx+hw/2,hy],[hx+hw*.46,hy+hh*.20],[hx+hw*.34,hy+hh*.37],[hx+hw*.17,hy+hh*.46],[hx,hy+hh*.50],[hx-hw*.17,hy+hh*.46],[hx-hw*.34,hy+hh*.37],[hx-hw*.46,hy+hh*.20],[hx-hw/2,hy],[0,hy]];
  crop.style.clipPath='polygon('+floorPoints.map(([x,y])=>pct(x)+' '+pct(y)).join(',')+')';
  const assembly=create('div','f1-assembly'),deck=create('div','f1-lift');position(deck,g.lift);
  deck.append(raster(spec,'pedana','f1-pedana'));assembly.append(deck);crop.append(assembly);plate.append(crop);
  const chest=makeButton('f1-object f1-baule','Apri il baule');position(chest,g.chest);chest.disabled=true;
  chest.append(raster(spec,'baule-chiuso','f1-chiuso'),raster(spec,'baule-aperto','f1-aperto'));assembly.append(chest);
  const seat=makeButton('f1-object f1-alloggio','Alloggio del frammento');position(seat,g.socket);
  seat.append(raster(spec,'alloggio','f1-supporto'));plate.append(seat);
  const piece=makeButton('f1-object f1-frammento','Frammento di Fulmine. Trascina fino all’alloggio o seleziona per collocarlo.');
  position(piece,g.piece);piece.append(raster(spec,'frammento','f1-cristallo'));plate.append(piece);
  const strike=raster(spec,'scarica','f1-fixed f1-scarica');position(strike,[g.socket[0],g.socket[1],.43]);plate.append(strike);
  const halo=raster(spec,'bagliore','f1-fixed f1-bagliore');position(halo,[g.chest[0],g.chest[1]-.12,.50]);plate.append(halo);
  let state='inizio',held=null,armed=false,blockClickUntil=0,display=null;
  function set(val,text){state=val;world.dataset.fase=val;if(text&&active===spec.index)announcing(text);}
  function choose(on){
   armed=on;piece.setAttribute('aria-pressed',String(on));world.dataset.inMano=String(on);
   if(active===spec.index)announcing(on?'Frammento selezionato. Tocca l’alloggio sulla parete.':'Porta il frammento nell’alloggio sulla parete.');
  }
  function seatPiece(){
   if(state!=='inizio'||active!==spec.index)return;
   unlockSound();position(piece,g.seated);choose(false);piece.disabled=seat.disabled=true;world.dataset.drag='false';
   set('innesto','Il frammento Fulmine è nell’alloggio.');play(spec.index,'incastro');
   const scale=reduced?.52:1;
   later(235*scale,()=>{set('scarica');play(spec.index,'scarica');});
   later(720*scale,()=>{set('apertura','Il portello nel pavimento si apre.');play(spec.index,'pavimento');});
   later(1560*scale,()=>{set('salita');play(spec.index,'pedana');});
   later(2710*scale,()=>{set('pronto','La pedana è salita. Il baule si può aprire.');chest.disabled=false;if(active===spec.index)chest.focus({preventScroll:true});});
  }
  const moveAt=e=>{const rect=plate.getBoundingClientRect();return {x:Math.min(.98,Math.max(.02,(e.clientX-rect.left)/rect.width)),y:Math.min(.98,Math.max(.02,(e.clientY-rect.top)/rect.height))};};
  const matching=p=>Math.hypot((p.x-g.socket[0])/1.16,p.y-g.socket[1])<.077;
  piece.addEventListener('pointerdown',e=>{
   if(state!=='inizio'||active!==spec.index||!e.isPrimary||e.button!==0)return;
   unlockSound();held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};piece.setPointerCapture(e.pointerId);
  });
  piece.addEventListener('pointermove',e=>{
   if(!held||held.id!==e.pointerId||state!=='inizio')return;
   if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<5)return;
   held.moved=true;world.dataset.drag='true';const p=moveAt(e);
   position(piece,[p.x,p.y,g.piece[2]]);world.dataset.vicino=String(matching(p));
  });
  function drop(e,cancel){
   if(!held||held.id!==e.pointerId)return;const moved=held.moved;held=null;world.dataset.drag='false';delete world.dataset.vicino;
   if(!moved)return;blockClickUntil=performance.now()+360;const p=moveAt(e);
   if(!cancel&&matching(p)){seatPiece();return;}
   position(piece,g.piece);choose(false);
  }
  piece.addEventListener('pointerup',e=>drop(e,false));
  for(const name of ['pointercancel','lostpointercapture'])piece.addEventListener(name,e=>drop(e,true));
  piece.addEventListener('click',e=>{if(state==='inizio'&&(e.detail===0||performance.now()>=blockClickUntil)){unlockSound();choose(!armed);if(armed&&document.activeElement===piece)seat.focus({preventScroll:true});}});
  seat.addEventListener('click',()=>{if(state==='inizio'){if(armed)seatPiece();else{announcing('Seleziona prima il frammento di Fulmine.');piece.focus({preventScroll:true});}}});
  let receiving=false;
  async function grant(){
   if(receiving||ended||state!=='aperto'||active!==spec.index)return null;
   receiving=true;
   try{return await window.frameElement?.fulmineRoomPrizes?.claim(spec.id)||{ok:false};}
   catch{return {ok:false};}
   finally{receiving=false;}
  }
  function showRetry(fn){
   if(ended||world.querySelector('.f1-retry'))return;
   const retry=makeButton('f1-retry','Riprova consegna');retry.textContent='Riprova consegna';
   retry.addEventListener('click',()=>{retry.remove();void fn();});
   plate.append(retry);if(active===spec.index)retry.focus({preventScroll:true});
  }
  function receiptResources(r){
   display=label(create('ul','f1-resources'),r.already?'Premi già ricevuti':'Premi ricevuti');
   position(display,g.display);
   const p=r.received;
   const amount=n=>(r.already?'':'+')+n;
   [['Crediti Fulmine della Centrale',p.central],['riparazioni',p.repairs],['crediti normali',p.credits]].forEach(([name,n],i)=>{
    const li=create('li','f1-item'),value=create('strong','f1-amount');
    value.textContent=amount(n);li.append(value,document.createTextNode(name));li.style.setProperty('--stamp',i);display.append(li);
   });
   if(r.already){const li=create('li','f1-receipt-note');li.textContent='Già riscattati';display.append(li);}
   plate.append(display);
  }
  function receiptCards(r){
   const single=r.received.cards.length===1;
   display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta del baule':'Sette carte Fulmine del pacchetto');position(display,[g.display[0],g.display[1]-.02,g.display[2]]);
   const mini=create('div','f1-card-grid'),caption=create('p','f1-sample-caption');
   caption.textContent=r.already?'Già riscattato':single?'Carta ricevuta':'7 carte ricevute';display.append(caption,mini);
   for(const [i,{id,name,rarity,path}] of r.received.cards.entries()){
    const card=makeButton('f1-card',single?name+' · '+rarity:'Volta carta '+(i+1));card.dataset.rarity=rarity;card.dataset.girata=String(single);
    const front=img(path,'f1-card-front');
    front.loading='lazy';const back=img(publicArt('deck-backs/neutral_starter.png'),'f1-card-back');
    const words=create('span','f1-card-caption');words.textContent=name+' · '+rarity;words.hidden=!single;
    front.addEventListener('error',()=>{card.dataset.errore='true';words.hidden=false;},{once:true});
    card.append(back,front,words);
    card.addEventListener('click',()=>{
     const up=card.dataset.girata==='true';
     if(up){
       const expanded=card.dataset.ingrandita==='true';
       mini.querySelectorAll('[data-ingrandita=true]').forEach(x=>delete x.dataset.ingrandita);
       if(!expanded)card.dataset.ingrandita='true';return;
     }
     card.dataset.girata='true';card.setAttribute('aria-label',name+' · '+rarity+'. Tocca per ingrandire');words.hidden=false;play(spec.index,'incastro');
    });
    mini.append(card);
   }
   plate.append(display);
  }
  async function receive(){
   const result=await grant();
   if(ended||display||!result)return;
   if(!result.ok){announcing('Premio non disponibile. Riprova consegna.');showRetry(receive);return;}
   if(spec.index<0)receiptResources(result);else receiptCards(result);
   if(active===spec.index){
    announcing(result.already?'Premio già ricevuto.':spec.index===0?'Carta ricevuta.':spec.index===1?'Sette carte ricevute. Tocca una carta per voltarla.':'Risorse ricevute.');
    (display.querySelector('button')||exit).focus({preventScroll:true});
   }
  }
  function revealFoil(){
   const foil=makeButton('f1-object f1-pack','Apri il pacchetto Fulmine da sette carte');
   position(foil,[.50,g.chest[1]-.13,.19]);foil.append(raster(spec,'pacchetto','f1-foil'));plate.append(foil);
   foil.addEventListener('click',()=>{unlockSound();play(spec.index,'baule');foil.dataset.apertura='true';foil.disabled=true;
    later(reduced?160:450,()=>{foil.remove();void receive();});
   });
   if(active===spec.index){announcing('Pacchetto Fulmine da sette carte. Apri il pacchetto.');foil.focus({preventScroll:true});}
  }
  chest.addEventListener('click',()=>{
   if(state!=='pronto')return;
   unlockSound();chest.disabled=true;set('solleva','Il baule si apre.');play(spec.index,'baule');
   later(reduced?160:560,()=>{set('aperto','Baule aperto.');if(spec.index>0)revealFoil();else void receive();});
  });
  set('inizio');choose(false);
  return {spec,world,piece,get state(){return state;},cancelDrag(){
    if(!held)return;const id=held.id;held=null;if(piece.hasPointerCapture(id))piece.releasePointerCapture(id);
    world.dataset.drag='false';delete world.dataset.vicino;position(piece,g.piece);choose(false);
  }};
 }
 const rooms=chamberSpecs.map(roomView);
 function show(next){
  if(next< -1||next>1)return;
  rooms.find(r=>r.spec.index===active)?.cancelDrag();
  active=next;canvas.style.setProperty('--selected',active);el.dataset.stanza=rooms[active+1].spec.id;
  for(const r of rooms){
   const on=r.spec.index===active;r.world.inert=!on;r.world.setAttribute('aria-hidden',String(!on));
  }
  for(const {n,b} of arrows){const dest=rooms[active+n+1];b.hidden=!dest;if(dest)b.setAttribute('aria-label','Vai a '+dest.spec.label.toLowerCase());}
  announcing(rooms[active+1].spec.label+'. '+(rooms[active+1].state==='inizio'?'Porta il frammento nell’alloggio sulla parete.':''));
 }
 for(const {n,b} of arrows)b.addEventListener('click',()=>{show(active+n);if(b.hidden)exit.focus({preventScroll:true});});
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
 });
 function endPan(e,cancel=false){
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
  if(!cancel&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25){
   show(active+(dx<0?1:-1));blocks=performance.now()+350;
  }
 }
 canvas.addEventListener('pointerup',e=>endPan(e));canvas.addEventListener('pointercancel',e=>endPan(e,true));
 canvas.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<blocks){e.preventDefault();e.stopPropagation();}},true);
 exit.addEventListener('click',()=>el.close());
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();el.close();}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();show(active+(e.key==='ArrowRight'?1:-1));}
 },true);
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('close',()=>{
  if(ended)return;ended=true;for(const t of timeouts)clearTimeout(t);timeouts.clear();
  for(const s of sources){try{s.stop();}catch{}}
  if(actx&&actx.state!=='closed')void actx.close().catch(()=>{});
  session=null;el.remove();cityAudio(false);onClose?.();
 },{once:true});
 show(0);for(const n of fxNames)void download(n);
 document.body.append(el);el.showModal();cityAudio(true);exit.focus({preventScroll:true});return true;
}
window.FulmineFrammento=Object.freeze({open});
})();
