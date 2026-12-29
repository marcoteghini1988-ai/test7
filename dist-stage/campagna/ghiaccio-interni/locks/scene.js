(()=>{'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),art=p=>new URL('art/'+p+'.webp',base).href;
const preload=[];if(new URLSearchParams(location.search).get('c')==='ghiaccio')for(const name of ['sala-1','sala-2','sala-3','sala-4','porta','frammento-comune','frammento-speciale','baule','baule-aperto','incavo-comune','incavo-speciale']){const i=new Image();i.src=art(name);preload.push(i);}
const K='eclissi.collaudo.ghiaccio.caveau.v1', Key='eclissi.collaudo.ghiaccio.frammento-quarto.v1',RK=K+'.ricevute',
rooms=['Sala dei Cristalli','Sala dell’Ibrinazione','Sala delle Scorte','Sala della Riserva'];
const read=()=>{try{return JSON.parse(localStorage.getItem(K))||[0,0,0,0]}catch{return [0,0,0,0]}};
const write=a=>localStorage.setItem(K,JSON.stringify(a));
const n=(t,c,v)=>{const a=document.createElement(t);if(c)a.className=c;if(v)a.textContent=v;return a;};
const b=(c,label,v)=>{const a=n('button',c,v);a.type='button';a.setAttribute('aria-label',label);return a;};
const im=(c,src)=>Object.assign(n('img',c),{src,alt:'',decoding:'async',draggable:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let session=false, ac;
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
function sound(action){
 try{
  if(localStorage.getItem('eclissi_muted_sfx')==='true')return;
  ac??=new AudioContext();void ac.resume().catch(()=>{});
  const t=ac.currentTime;
  const gain=ac.createGain();gain.connect(ac.destination);
  if(action==='porta'){
   const dur=2.2,buffer=ac.createBuffer(1,Math.floor(ac.sampleRate*dur),ac.sampleRate),arr=buffer.getChannelData(0);let q=0;
   for(let i=0;i<arr.length;i++){const sec=i/ac.sampleRate;let envelope=0;
    for(const [at,amp,decay] of [[.22,.28,.05],[.45,.42,.08],[.68,.37,.09],[.94,.76,.14],[1.16,.52,.11],[1.48,.33,.13],[1.75,.22,.11]])if(sec>=at)envelope+=amp*Math.exp(-(sec-at)/decay);
    const noise=Math.random()*2-1;q=q*.81+noise*.19;arr[i]=(noise*.53+q*.47)*Math.min(1,envelope);}
   const src=ac.createBufferSource(),bp=ac.createBiquadFilter();src.buffer=buffer;bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=.5;src.connect(bp).connect(gain);gain.gain.value=.35;src.start(t);return;
  }
  for(const [j,hz] of (action==='apre'?[330,475,630]:[700,1040]).entries()){
   const osc=ac.createOscillator(), envelope=ac.createGain();const start=t+j*.053;
   osc.type='triangle';osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(hz*.65,start+.19);
   envelope.gain.setValueAtTime(.064,start);envelope.gain.exponentialRampToValueAtTime(.001,start+.21);osc.connect(envelope).connect(gain);osc.start(start);osc.stop(start+.22);
  }
  gain.gain.value=.45;
 }catch{}
}


function permafrostBoulder(el,frame,photo,track,seat,cart,i){
 const n=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
 track.remove();
 const frozen=n('img','pf-frozen-chest');frozen.src=art('baule');frozen.alt='';frozen.draggable=false;
 const block=n('div','pf-block');
 const shards=[
 ['0% 0%,32% 0%,51% 27%,43% 46%,0% 37%',-24,24,-22,0],
 ['32% 0%,100% 0%,100% 32%,62% 39%,51% 27%',25,26,23,.06],
 ['0% 37%,43% 46%,38% 66%,0% 76%',-34,34,-18,.16],
 ['51% 27%,62% 39%,59% 61%,43% 46%',10,46,48,.20],
 ['62% 39%,100% 32%,100% 69%,59% 61%',36,40,30,.12],
 ['0% 76%,38% 66%,43% 46%,59% 61%,48% 100%,0% 100%',-20,25,-20,.28],
 ['59% 61%,100% 69%,100% 100%,48% 100%',25,22,18,.30]];
 for(const [poly,x,y,r,delay] of shards){
  const piece=n('span','pf-ice-piece');piece.style.clipPath='polygon('+poly+')';piece.style.setProperty('--pf-x',x+'%');piece.style.setProperty('--pf-y',y+'%');piece.style.setProperty('--pf-r',r+'deg');piece.style.setProperty('--pf-delay',delay+'s');block.append(piece);
 }
 const shade=n('div','pf-contact');frame.insertBefore(shade,seat);frame.insertBefore(frozen,seat);frame.insertBefore(block,seat);
 seat.querySelector('.ig-socket').src=art(i===1?'frammento-speciale':'frammento-comune');
 el.dataset.r4Mechanism='ig-ice-boulder';
}

function open({onClose,eco,onUpdate}={}){
 if(session)return false;session=true;let st=read(),index=0,steps=[],busy=false,dead=false,mode='',drag=null,swipe=null,timer,armed=false,watches;
 // The card rewards are reversible previews pending the user's card choices.
 // Each of the three common locks owns one temporary starting fragment; their phases persist.
 // The special lock requires its real, physically collected fragment.
 const specialAvailable=()=>localStorage.getItem(Key)==='trovato';
 if(!['trovato','usato'].includes(localStorage.getItem(Key)))st[1]=0;else if(localStorage.getItem(Key)==='usato'&&!st[1]){st[1]=1;write(st);}
  const save=()=>write([...st]);
 let receipts;try{receipts=JSON.parse(localStorage.getItem(RK)||'[]')}catch{receipts=[]}
 if(receipts[0]?.preview||/anteprima|preview/i.test(receipts[0]?.note||''))delete receipts[0];
 if(!['trovato','usato'].includes(localStorage.getItem(Key))||receipts[1]?.preview||/anteprima|preview|nessun accredito/i.test(receipts[1]?.note||'')||receipts[1]?.cards?.some(c=>!c.id||c.reserved))delete receipts[1];
 const settled=i=>receipts[i]?.ok===true&&!receipts[i].preview&&!/anteprima|preview|nessun accredito/i.test(String(receipts[i].note||''))&&!receipts[i].cards?.some(c=>!c.id||c.reserved);
 const remember=(i,r)=>{receipts[i]=r;localStorage.setItem(RK,JSON.stringify(receipts));};
 for(let i=0;i<4;i++){if(settled(i))st[i]=3;}

 const d=n('dialog','cc-scena ig-scena');d.id='cassaforte-del-permafrost';d.setAttribute('aria-label','Cassaforte del Permafrost');
 const world=n('div','cc-world'),rail=n('div','cc-rail'),hdr=n('header','cc-top'),exit=b('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;world.append(rail);
 const subtitle=n('small','cc-sala'),status=n('p','cc-status');status.setAttribute('role','status');hdr.append(exit,n('h2','','Cassaforte del Permafrost'),subtitle);
 const nav=n('nav','cc-nav'),overlay=n('section','cc-overlay');overlay.hidden=true;
 const say=t=>status.textContent=t;const central=()=>eco?.plantDeposits?.snapshot()?.active===true;
 const reward=async i=>{
  if(i===1)return {ok:false,reason:'legendary_pending'};
  if(i===0){d.dataset.r160Claim='single';let r;try{r=await frameElement?.r160SingleReward?.claim();}finally{delete d.dataset.r160Claim;}return r?.ok?{...r,note:r.already?'Carta già riscattata.':'Carta ricevuta.'}:r||{ok:false,reason:'catalogo'};}
  if(i===2){d.dataset.riscossione='true';let w;try{w=await frameElement?.ghiaccioWallet?.claimCarico?.();}finally{delete d.dataset.riscossione;}return w?.ok?{...w,credit:0,energy:0}:w||{ok:false};}
  const r=eco?.market?.creditGhiaccioCassaforte('riserva');return r||{ok:false};
 };
 function refresh(){
  window.__eclissiR134Guides?.enter(d,'ghiaccio',index,steps[index]?.el.querySelector('.ig-frame'));d.dataset.room=String(index+1);subtitle.textContent=rooms[index];rail.style.setProperty('--shift',(-100*index)+'%');for(const [i,s] of steps.entries()){
  s.el.inert=i!==index;s.el.dataset.phase=st[i];s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());s.seat.disabled=busy||st[i]>=1||(i===1&&!specialAvailable());s.seat.hidden=false;s.cart.hidden=st[i]<2;s.cart.disabled=busy||st[i]<2||settled(i);s.foil.hidden=i!==1||st[i]<3||settled(i);s.foil.disabled=busy||settled(i);
  s.seat.setAttribute('aria-label',st[i]===1?'Meccanismo in movimento':'Inserisci il frammento');s.cart.setAttribute('aria-label',settled(i)?'Baule vuoto':st[i]>=3?'Completa la consegna':'Apri il baule');s.el.dataset.r196Settled=String(settled(i));
  }
  [...nav.children].forEach((a,i)=>{a.toggleAttribute('aria-current',i===index);a.disabled=i===index||busy;});
  say(settled(index)?'Baule vuoto. Premio ricevuto.':busy?'Il ghiaccio si sta frantumando.':st[index]===0?(index===1?(specialAvailable()?'Trascina il frammento speciale Ghiaccio nella frattura del ghiaccio.':'Recupera il frammento speciale nella Rimessa delle Turbine.'):'Trascina il frammento Ghiaccio nella frattura del ghiaccio.') :st[index]===1?'Il blocco di ghiaccio si frantuma e libera il baule.':st[index]===2?'Tocca il baule per aprirlo.':index===1?'Tocca il pacchetto per aprirlo.':'Tocca il baule per completare la consegna.');
  // R3: avvio automatico dopo innesto (anche per un salvataggio precedente).
  if(!dead&&!busy&&st[index]===1&&(index!==3||central()))turn(index);
 }
 function go(i){if(dead||busy||mode==='pack'||packInspect||i<0||i>3||i===index)return;if(i===3&&!central()){say('Ricostruisci la Centrale per accedere.');return}if(mode)hide();index=i;armed=false;refresh();}
 function insert(i){if(i!==index||busy||st[i]||i===3&&!central()||i===1&&!specialAvailable())return;st[i]=1;save();if(i===1)localStorage.setItem(Key,'usato');armed=false;sound('incastra');refresh();}
 function turn(i){if(dead||i!==index||busy||st[i]!==1||i===3&&!central())return;busy=true;refresh();const el=steps[i].el;el.dataset.motion='turn';sound('porta');timer=setTimeout(()=>{if(dead)return;st[i]=2;el.dataset.motion='arrive';save();refresh();timer=setTimeout(()=>{busy=false;delete el.dataset.motion;refresh();steps[i].cart.focus({preventScroll:true});},reduced.matches?30:300)},reduced.matches?30:2300);}
 function bind(s,i){const {key,seat}=s;key.addEventListener('pointerdown',e=>{if(st[i]||busy)return;e.stopPropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY};key.setPointerCapture(e.pointerId)});key.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){key.style.setProperty('--dx',(e.clientX-drag.x)+'px');key.style.setProperty('--dy',(e.clientY-drag.y)+'px')}});key.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const r=seat.getBoundingClientRect();const hit=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom,short=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;drag=null;key.style.removeProperty('--dx');key.style.removeProperty('--dy');if(hit)insert(i);else if(short){armed=true;key.setAttribute('aria-pressed','true');}});key.addEventListener('pointercancel',()=>{drag=null;key.style.removeProperty('--dx');key.style.removeProperty('--dy')});key.onclick=()=>{if(!st[i]){armed=true;key.setAttribute('aria-pressed','true');say('Tocca la frattura nel ghiaccio.')}};seat.onclick=()=>{if(!st[i]&&armed)insert(i)};}
 const hide=()=>{if(d.dataset.r160Settling)return;removePack();mode='';overlay.hidden=true;overlay.replaceChildren();if(!dead)refresh();};
 // The exact receipt presentation of Camera dei Quattro Riflessi: real
 // collectibles eject in the room and the single card is already face up.
 function receipt(result,at){
  if(result.cards?.length){nativeCards(result,at);return;}
  nativeResources(result,at);
 }
 // Native seven-card opening from Fulmine / Luce, including the actual
 // fold, draggable seal, tray motion, and native face-flip animation.
 const packet=()=>'/test7/collaudo-gioco/r134-pack-art/ghiaccio-special.webp';
 const create=n, makeButton=b, label=(el,v)=>{el.setAttribute('aria-label',v);return el;};
 const publicArt=p=>new URL('../../../assets/'+p,base).href;
 let packHost=null,packInspect=null;
 function closePackInspect(){
   if(!packInspect)return;const {panel,source}=packInspect;panel.remove();packInspect=null;source.focus({preventScroll:true});
 }
 function removePack(){closePackInspect();packHost?.remove();packHost=null;}
 function nativeHost(){
   removePack();overlay.hidden=true;overlay.replaceChildren();const host=n('section','f1-room cc-native-pack');host.setAttribute('open','');d.append(host);packHost=host;return host;
 }
 function nativeDone(cls,txt,fn){const ctl=b('jade-key '+cls,txt,txt);ctl.onclick=fn;return ctl;}
 function finishButton(display){
   const done=nativeDone('f1-done','Fatto',()=>{window.EclissiRewardFx?.finishReceipt?.(display,hide)??hide();});
   done.dataset.r80Manual='true';return done;
 }

 function nativeResources(result,at){
   const host=nativeHost();mode='receipt';host.dataset.presentation='receipt';
   const display=label(create('section','f1-resources'), 'Premi del baule');
   display.dataset.r80Delivery=result.already?'replay':result.preview?'preview':'earned';
   display.style.setProperty('--x','50%');display.style.setProperty('--y','49%');display.style.setProperty('--w','78%');
   const stack=create('ul','f1-loot');stack.dataset.count=String([result.credit,result.energy,result.repairs,result.normal].filter(Boolean).length);
   const labels=[['Crediti Ghiaccio',result.credit,'central'],['Energia Ghiaccio',result.energy,'resource'],['Riparazioni',result.repairs,'repair'],['Crediti normali',result.normal,'normal']];
   for(const [i,[name,n,kind]] of labels.entries()){
    if(!n)continue;
    const li=create('li','f1-item'),figure=create('span','f1-loot-art'),value=create('strong','f1-amount'),caption=create('span','f1-loot-caption');
    li.dataset.kind=kind;li.style.setProperty('--stamp',i);figure.setAttribute('aria-hidden','true');
    if(kind==='resource'||kind==='central'){
      const module=kind==='central'?'crediti':'energia';
      const plate=im('f1-loot-icon ig-metal-module',art('modulo-'+module+'-ghiaccio'));
      // If the local raster plate is not yet available use the native metallic element glyph, never an Acqua droplet.
      const native=()=>{figure.innerHTML='<svg aria-hidden="true" viewBox="0 0 64 64"><path d="M32 4v56M8 18l48 28M8 46l48-28M20 6l12 12L44 6M20 58l12-12 12 12M6 32l14-5-3-15M58 32l-14 5 3 15" stroke="#9de9ff" stroke-width="4" fill="none"/></svg>';};
      plate.addEventListener('error',native,{once:true});figure.append(plate);
    }
    if(kind==='repair'){
     // The repair gauge artwork is the exact HomePilotMark wrench-and-crystal glyph.
     figure.innerHTML='<svg viewBox="-16 -13 26 26" aria-hidden="true"><defs><linearGradient id="f1-filo-metal" x2=".95" y2=".7"><stop stop-color="#835735"/><stop offset=".23" stop-color="#f8dda0"/><stop offset=".49" stop-color="#b48149"/><stop offset=".7" stop-color="#fff0b0"/><stop offset="1" stop-color="#795031"/></linearGradient><linearGradient id="f1-filo-glass" x2=".2" y2="1"><stop stop-color="#b5ecda"/><stop offset=".42" stop-color="#529f94"/><stop offset=".68" stop-color="#24686a"/><stop offset="1" stop-color="#123335"/></linearGradient></defs><path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-5-3v-3z" fill="url(#f1-filo-metal)" stroke="#cead74" stroke-width=".55"/><path d="M-12-5v7m17-7v7M-9 10h11" fill="none" stroke="#553c29" stroke-width=".85"/><path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill="url(#f1-filo-glass)" stroke="#c9dbac" stroke-width=".66"/><path d="M-4-7v13m-4-8 4-2 4 2m-7 4 3 2 3-2" stroke="#daf6d5" stroke-width=".45" opacity=".72" fill="none"/></svg>';
    }
    // Exact normal credit ResourceGlyph from the official Helios wallet.
    if(kind==='normal')figure.innerHTML='<svg aria-hidden="true" viewBox="0 0 26 26"><path d="m3 12 4-6 12-2 5 4-3 8-13 3-5-3z" fill="#926635"/><path d="m3 11 4-6 12-2 5 4-4 7-12 3z" fill="#e8bf71"/><path d="m7 10 2-3 9-2 3 2-2 4-10 3z" fill="#70522e"/><path d="m17 7-5 1-2 3 5-1" fill="none" stroke="#ffe3a1" stroke-width="1.7"/><path d="m7 18 13-3 3-5" fill="none" stroke="#f8d796"/></svg>';
    value.textContent='+'+n;caption.textContent=name;li.append(figure,value,caption);stack.append(li);
   }
   const note=create('p','f1-receipt-note');note.textContent=result.already?'Già riscattati':'Premi ricevuti';
   const footer=create('div','f1-prize-footer');footer.append(finishButton(display));
   display.append(stack,note);if(result.note&&(result.credit<result.nominalCredits||result.energy<result.nominalEnergy))display.append(create('p','cc-native-note',result.note));display.append(footer);host.append(display);footer.lastChild.focus({preventScroll:true});
 }
 function currentFace(cls,id){
   const el=create('span',cls+' ig-native-face r197-card-face-host');
   // The front remains a single face: the existing card CSS manages the
   // turn, while this native host occupies exactly the old image rectangle.
   if(cls==='f1-card-front')Object.assign(el.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',transition:'transform 330ms cubic-bezier(.21,.82,.22,1), opacity 150ms ease',backfaceVisibility:'hidden',filter:'drop-shadow(0 3px 4px #000b)'});
   else Object.assign(el.style,{display:'block',width:'min(390px,100%,calc((100dvh - 140px) * .666667))',height:'auto',aspectRatio:'2 / 3',maxHeight:'100%',minHeight:'0',filter:'drop-shadow(0 6px 14px #000b)'});

   el.dataset.cardId=id||'';
   // Render the canonical owned card with the exact native Shop face. Never
   // use the legacy art URL from a receipt as a substitute for the real card.
   const bridge=window.frameElement?.r197RewardFace;
   if(id&&bridge?.canFace?.(id)&&bridge?.mountFace?.(el,id))return el;
   el.dataset.r197Unavailable='true';el.textContent='Carta non disponibile';el.setAttribute('role','status');Object.assign(el.style,{display:'grid',placeItems:'center',background:'#17252c',color:'#ffe4b2',fontSize:'12px'});
   return el;
 }
  function nativeCards(result,at=1){
   const host=nativeHost();mode='receipt';host.dataset.presentation='receipt';const list=result.cards||[],single=list.length===1;
   const display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta del baule':'Sette carte Ghiaccio del pacchetto');
   display.dataset.r80Delivery=result.already?'replay':(result.preview||/anteprima|preview/i.test(String(result.note||'')))?'preview':'earned';
   const grid=create('div','f1-card-grid'),caption=create('p','f1-sample-caption'),guide=create('p','f1-card-guide');
   caption.textContent=single?'Carta del baule':'Pacchetto Ghiaccio';let count=single?1:0;
   const updateGuide=()=>{guide.textContent=single||count===list.length?'Tocca una carta per esaminarla':'Tocca una carta coperta · '+count+'/'+list.length;};
   updateGuide();
   for(const [i,{id,name,rarity,path,reserved}] of list.entries()){
     const card=makeButton('f1-card',single?'Esamina · '+name+' · '+rarity:'Volta carta '+(i+1));card.dataset.cardId=id||'';card.dataset.rarity=rarity;card.dataset.girata=String(single);card.style.setProperty('--stamp',i);if(single)card.disabled=true;
     const front=currentFace('f1-card-front',reserved?null:id);
     const back=im('f1-card-back',publicArt('deck-backs/neutral_starter.png'));if(!reserved)front.fetchPriority='high';back.fetchPriority='high';
     const words=create('span','f1-card-caption');words.textContent=name+' · '+rarity;words.hidden=!single;
     front.addEventListener('error',()=>{card.dataset.errore='true';words.hidden=false;},{once:true});
     card.append(back,front,words);
     card.addEventListener('click',()=>{
       if(card.dataset.girata==='true'){
         if(reserved)return;
         closePackInspect();
         const panel=label(create('section','f1-inspect'),'Esamina · '+name),full=currentFace('f1-inspect-card',id);full.setAttribute('aria-label',name+' · '+rarity);
         const done=nativeDone('f1-done','Fatto',closePackInspect);
         panel.addEventListener('click',e=>{if(e.target===panel)closePackInspect();});
         panel.append(full,done);host.append(panel);packInspect={panel,source:card};done.focus({preventScroll:true});return;
       }
       card.dataset.girata='true';card.setAttribute('aria-label','Esamina · '+name+' · '+rarity);words.hidden=false;count++;updateGuide();if(!window.EclissiRewardFx)sound('incastra');
     });
     grid.append(card);
   }
   const footer=create('div','f1-prize-footer');footer.append(finishButton(display));
   display.append(caption,grid,guide,create('p','cc-native-note',result.note||''),footer);host.append(display);if(single){const one=grid.querySelector('button');setTimeout(()=>{if(one?.isConnected){one.disabled=false;one.focus({preventScroll:true});}},reduced.matches?30:580);}else grid.querySelector('button')?.focus({preventScroll:true});
 }
 function openPack(){
   if(mode||busy||st[1]<2||settled(1))return;if(!receipts[1]){say('La ricompensa esclusiva è in preparazione. Il baule resta disponibile.');return;}mode='pack';const host=nativeHost();host.dataset.presentation='unbox';
   const box=label(create('section','f1-unbox unboxing'),'Apertura pacchetto Ghiaccio');box.dataset.stage='sealed';
   box.style.setProperty('--back','url("'+publicArt('deck-backs/neutral_starter.png')+'")');
   const pack=create('div','slipcase'),skin=im('foil',packet()),tray=create('div','inner-tray'),hint=create('footer');
   tray.append(create('span','case-back'));pack.append(tray,skin);box.append(pack,hint);host.append(box);
   const cancel=nativeDone('cc-native-cancel','Chiudi',hide);host.append(cancel);
    function control(seal,finish){
     const labelText=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';
     hint.textContent=labelText+'. Puoi anche toccarlo.';
     const button=makeButton(seal?'seal-pull':'tray-pull',labelText);
     const mark=create('span',seal?'sticker':'');mark.setAttribute('aria-hidden','true');
     if(seal)mark.append(create('i'));else mark.textContent='↓';
     button.append(mark);
     let drag=null,done=false,noClickUntil=0;
     const complete=()=>{if(done)return;done=true;finish();};
     button.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.isPrimary||e.button!==0||drag)return;
      button.setPointerCapture(e.pointerId);pack.dataset.grab='true';
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:0,travel:seal?Math.min(83,Math.max(52,button.parentElement.offsetWidth*1.40)):Math.min(112,Math.max(64,pack.getBoundingClientRect().height*.48))};});
     function move(e){if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=seal?dx:dy,cross=Math.abs(seal?dy:dx);
      if(!drag.axis&&Math.max(Math.abs(len),cross)>7)drag.axis=Math.abs(len)>cross?'along':'across';
      drag.p=drag.axis==='along'?Math.min(1,Math.max(0,len/Math.max(1,drag.travel))):0;
      pack.style.setProperty('--pull',drag.p);}
     function end(e,cancel){if(!drag||e.pointerId!==drag.id)return;if(!cancel)move(e);
      const {p,x,y}=drag;drag=null;delete pack.dataset.grab;pack.style.removeProperty('--pull');
      if(!cancel&&p>=.66)complete();else if(cancel||Math.hypot(e.clientX-x,e.clientY-y)>10)noClickUntil=performance.now()+360;}
     button.addEventListener('pointermove',move);button.addEventListener('pointerup',e=>end(e,false));
     for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,e=>end(e,true));
     button.addEventListener('keydown',e=>{if(e.key===(seal?'ArrowRight':'ArrowDown')){e.preventDefault();if(!e.repeat)complete();}});
     button.addEventListener('click',e=>{if(!drag&&(e.detail===0||performance.now()>=noClickUntil))complete();});return button;
    }

    const tamper=create('div','tamper');
    const seal=control(true,()=>{tamper.remove();box.dataset.stage='tray';if(!window.EclissiRewardFx)sound('incastra');
      const pull=control(false,()=>{pack.dataset.away='true';pull.disabled=true;hint.textContent='Preparazione delle sette carte…';cancel.disabled=true;
       setTimeout(async()=>{if(dead||packHost!==host)return;
        d.dataset.r160Settling='true';let r;try{r=await reward(1);}catch{r={ok:false};}finally{delete d.dataset.r160Settling;}if(dead||packHost!==host)return;
        if(!r?.ok){cancel.disabled=false;hint.textContent=r?.reason==='legendary_pending'?'La ricompensa esclusiva è in preparazione. Il baule resta disponibile.':'Le carte non sono disponibili; chiudi e riprova.';return;}
        remember(1,r);st[1]=3;save();refresh();if(r.already){hide();return;}nativeCards(r);
       },reduced.matches?30:450);
      });
      tray.append(pull);pull.focus({preventScroll:true});
    });
    tamper.append(seal);pack.append(tamper);seal.focus({preventScroll:true});
 }

 async function claim(i){if(busy||mode||i!==index||st[i]<2||settled(i))return;if(i===1&&st[i]>=3){openPack();return}busy=true;steps[i].el.dataset.motion='open';if(!window.EclissiRewardFx?.chestOpen('ghiaccio'))sound('apre');await new Promise(r=>setTimeout(r,reduced.matches?30:700));if(dead)return;st[i]=3;save();refresh();delete steps[i].el.dataset.motion;if(i===1){busy=false;refresh();const el=steps[i].el;el.dataset.motion='pack';window.EclissiRewardFx?.play('reveal');say('Tocca il pacchetto per aprirlo.');setTimeout(()=>{if(el.dataset.motion==='pack')delete el.dataset.motion;},850);return}let r;try{r=await reward(i)}catch{r={ok:false}}busy=false;if(!r?.ok){st[i]=2;save();refresh();say(r?.reason==='capienza'?'Libera spazio nei due depositi della Centrale del disgelo per ricevere 30+30.':'Premio non disponibile. Riprova.');return}remember(i,r);refresh();onUpdate?.();if(!r.already)receipt(r,i);}
 for(let i=0;i<4;i++){const el=n('div','cc-pane ig-pane'),frame=n('div','ig-frame'),photo=im('ig-photo',art('permafrost-room-'+(i+1))),door=im('ig-door',art('porta')),track=n('div','ig-door-track'),
   seat=b('ig-seat','Inserisci il frammento'),key=b('ig-key','Frammento '+(i===1?'speciale':'comune')),cart=b('ig-cart','Apri il baule'),foil=b('ig-foil','Apri il pacchetto');
  seat.append(im('ig-socket '+(i===1?'special':'common'),art(i===1?'incavo-speciale':'incavo-comune')),im('ig-installed-gem',art(i===1?'frammento-speciale':'frammento-comune')));key.append(im('ig-gem',art(i===1?'frammento-speciale':'frammento-comune')));
 // R112: native drag retains the same capture/release. Match the physical
 // recess/installed texture instead of teleporting a large crystal to it.
 const r112socket=seat.querySelector('.ig-socket');
 
 const r112gem=key.querySelector('.ig-gem');
 key.addEventListener('pointermove',ev=>{
   if(!key.hasPointerCapture(ev.pointerId)||!r112gem)return;
   const target=r112socket?.getBoundingClientRect()||seat.getBoundingClientRect(), rest=key.offsetWidth||60;
   const distance=Math.hypot(ev.clientX-(target.left+target.width/2),ev.clientY-(target.top+target.height/2));
   const fit=Math.max(.22,Math.min(1,target.width/rest)), a=Math.max(0,Math.min(1,1-distance/Math.max(56,rest*1.6)));
   key.style.setProperty('--r112-frag-scale',String(1+(fit-1)*a*a*(3-2*a)));
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])key.addEventListener(evt,()=>key.style.removeProperty('--r112-frag-scale'));
 cart.append(im('ig-cart-img',art('baule')),im('ig-cart-open',art('baule-aperto')));foil.append(im('ig-pack',packet()));
  el.style.setProperty('--ig-room-art','url('+art('permafrost-room-'+(i+1))+')');track.append(door);
  frame.append(photo,track,seat,key,cart,foil);permafrostBoulder(el,frame,photo,track,seat,cart,i);el.append(frame);rail.append(el);const s={el,seat,key,cart,foil};steps.push(s);bind(s,i);cart.onclick=()=>claim(i);foil.onclick=openPack;const ctl=b('cc-step','Vai a '+rooms[i],String(i+1));ctl.onclick=()=>go(i);nav.append(ctl);}
 d.append(world,hdr,status,nav,overlay);document.body.append(d);
 world.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||busy||mode)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId)});world.addEventListener('pointerup',e=>{if(swipe?.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.3)go(index+(dx<0?1:-1))});world.addEventListener('pointercancel',()=>{swipe=null});
 function close(){if(dead||busy||d.dataset.r160Settling)return;dead=true;session=false;clearTimeout(timer);watches?.disconnect();if(ac){void ac.close().catch(()=>{});ac=null;}d.close();d.remove();onClose?.();}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(packInspect)closePackInspect();else if(mode)hide();else close()};
 try{const p=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(p&&f){const update=()=>d.style.setProperty('--cc-hud',Math.max(0,p.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');watches=new ResizeObserver(update);watches.observe(p);watches.observe(f);update()}}catch{}
 d.showModal();refresh();exit.focus({preventScroll:true});return true;
}
window.GhiaccioLocks=Object.freeze({open});})();

/* R80 reward hook */

/* R134: scene-specific civilian custodians. Presentation-only, no reward state. */
;(()=>{'use strict';if(window.__eclissiStageStorage!==true||window.__eclissiR134Guides)return;
const script=document.currentScript?.src;if(!script)return;const base=new URL(script.slice(0,script.indexOf('/campagna/')+10)+'lock-guides/');
const guides={"luce":{"0":["Alba","Il riflesso si risveglia soltanto quando il frammento combacia con il suo incavo.",25,75,25],"2":["Elian","Questo specchio ha un cuore insolito. Il frammento che gli manca non somiglia agli altri.",25,75,25]},"acqua":{"0":["Marino","La roccia riconosce il suo frammento. Solo allora la corrente può riportare il baule a galla.",39,90,19],"1":["Lidia","Guarda l’incavo nella pietra: ha una forma che non avevo mai visto. Il frammento dev’essere speciale.",39,90,19]},"ombra":{"0":["Mara","Il suggello riconosce il frammento e libera il carretto. Senza quello adatto il binario resta vuoto.",22,78,24],"1":["Dario","Questo suggello ha un disegno diverso. Il suo frammento è sfuggito anche alle mie ricerche.",22,78,24]},"metallo":{"0":["Gilda","L’argano si avvia quando l’incastro in acciaio riconosce il frammento corretto.",23,82,24],"1":["Ruben","Questa serratura è lavorata in modo insolito. Le sue tacche non appartengono ai frammenti comuni.",23,82,24]},"ghiaccio":{"0":["Ivar","Il gelo è ostinato: serve il frammento che combacia con la frattura per liberare il baule.",22,86,22],"1":["Agata","La frattura di questo blocco è differente. Nessun frammento comune è riuscito a scioglierne il segreto.",22,86,22]},"vento":{"0":["Arianna","Con il frammento adatto il mozzo richiama la corrente e la vela accompagna il baule.",22,78,24],"1":["Nadir","Questa rosa ascolta una forma di frammento che non conosco. Il vento non me ne ha ancora svelato il luogo.",22,78,24]},"fuoco":{"0":["Selma","Il disco di rame conduce il calore solo con il frammento che si adatta al suo incavo.",22,77,24],"1":["Bruno","Le incisioni di questo disco non sono comuni. Il frammento che lo risveglia è altrettanto raro.",22,77,24]},"terra":{"0":["Rosa","La ruota di pietra custodisce il baule. Bisogna accordare l’incavo al frammento adatto.",23,78,24],"1":["Silvano","Questa pietra è scolpita diversamente dalle altre. Non ho ancora scoperto quale frammento le appartenga.",23,78,24]},"gravita":{"0":["Nova","Il volantino in bronzo risponde al frammento giusto e cambia il peso del baule.",22,85,22],"1":["Orion","Quell’incastro appartiene a un altro equilibrio. Il frammento che cerca non è uno di quelli comuni.",22,85,22]}};
const sessions=new WeakMap();
const key=(city,index)=>'eclissi.collaudo.'+city+'.guide-serrature.v1.'+index;
const seenMemory=new Set();function wasSeen(k){if(seenMemory.has(k))return true;try{return localStorage.getItem(k)==='1'}catch{return false;}}
function remember(k){seenMemory.add(k);try{localStorage.setItem(k,'1')}catch{}}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el}
const css=`
dialog .r134-custode{position:absolute!important;left:var(--r134-x);top:var(--r134-y);height:var(--r134-h);width:auto!important;min-width:0!important;min-height:0!important;aspect-ratio:var(--r134-ratio);transform:translate(-50%,-100%);z-index:3;isolation:isolate;display:block;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
dialog .r134-custode[data-r134-city=acqua],dialog .r134-custode[data-r134-city=ghiaccio]{z-index:6}
dialog .r134-custode::before{content:"";position:absolute;bottom:-1%;left:13%;width:79%;height:4%;background:radial-gradient(ellipse,#060a0de6 10%,#0a11198c 46%,transparent 73%);z-index:-1;pointer-events:none}
dialog .r134-figure{display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(1.3px 1.8px 1.6px #160e0b78);pointer-events:none}
dialog .r134-custode:focus:not(:focus-visible){outline:none!important}
dialog .r134-custode:focus-visible{outline:2px solid #fff3bd!important;outline-offset:3px}
dialog .r134-guide-layer{position:absolute;inset:0;pointer-events:none;z-index:23;overflow:hidden}
dialog .r134-guide-layer [hidden]{display:none!important}
dialog .r134-speech{position:absolute;pointer-events:auto;left:50%;top:max(calc(var(--stanza-bordo-hud,var(--cc-hud,var(--citta-interior-hud,0px))) + 65px),9%);bottom:auto;transform:translateX(-50%);width:min(calc(100% - 24px),480px);box-sizing:border-box;display:grid;grid-template-columns:clamp(74px,23%,132px) 1fr;overflow:hidden;border:1px solid #bd9f66;border-radius:12px;background:#172a38;color:#fff4db;box-shadow:0 8px 26px #000a;font-family:Georgia,serif;text-align:left}
dialog .r134-portrait{display:block;width:100%;height:100%;min-height:110px;max-height:none;background:#10222b;position:relative;overflow:hidden}
dialog .r134-portrait img{position:absolute;top:-2%;left:50%;height:420%;width:auto;max-width:none;transform:translateX(-50%);object-fit:contain;object-position:center top}
dialog .r134-speech .vt-resident-copy{padding:10px 12px}
dialog .r134-speech .vt-resident-copy h3{margin:0 0 .34rem;color:#ffe1a3;font-size:clamp(.95rem,3.8vw,1.22rem)}
dialog .r134-speech .vt-resident-copy p{margin:.25rem 0 .56rem;font-size:clamp(.84rem,3.5vw,1rem);line-height:1.32}
dialog .r134-speech .vt-resident-next{float:right;min-height:44px;padding:4px 18px;font:700 .88rem/1.1 Georgia,serif;cursor:pointer;color:#fff0c8;border:1px solid #bd9f66;border-radius:40px;background:linear-gradient(#247d79,#103c40);box-shadow:inset 0 2px 6px #9ee2d28c,0 3px 4px #071a27}
`;const style=node('style','r134-lock-guide-style');style.textContent=css;document.head.append(style);
const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;
// R142 painted inspection sprites; original portrait remains the dialogue identity.
const motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;
const media=matchMedia('(prefers-reduced-motion: reduce)');
// R166: the resident remains alive during dialogue, after opening and at rest; pause only if genuinely obscured.
const blocked=(frame)=>!frame||!!frame.closest('[inert]')||[...(frame.closest('dialog')?.querySelectorAll('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||[])].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));
const studyGeometry={"luce":[[27,68,31,false],[73,68,31,true]],"acqua":[[29,89,29,false],[61,89,29,true]],"ombra":[[20.5,69,34,false],[79.5,69,34,true]],"metallo":[[21,77,32,false],[79,77,32,true]],"ghiaccio":[[25,82,31,false],[26,82,31,false]],"vento":[[28,63,30,false],[73,63,30,true]],"fuoco":[[22,72,32,false],[78,72,32,true]],"terra":[[21,75,31,false],[79,75,31,true]],"gravita":[[43,73,30,true],[43,73,30,true]]};
const studyRatio={"metallo-speciale":[245,650],"terra-comune":[245,650],"acqua-speciale":[213,650],"vento-comune":[252,650],"ghiaccio-speciale":[238,650],"ghiaccio-comune":[228,650],"acqua-comune":[220,650],"vento-speciale":[243,650],"gravita-comune":[221,650],"ombra-comune":[216,650],"luce-speciale":[207,650],"luce-comune":[209,650],"fuoco-speciale":[210,650],"fulmine-comune":[356,650],"ombra-speciale":[205,650],"fuoco-comune":[252,650],"metallo-comune":[213,650],"fulmine-speciale":[356,650],"terra-speciale":[239,650],"gravita-speciale":[212,650]};
// Fit the requested scene-space left/right placement to the real visible crop (square Acqua plates, tall 9:16 plates and Fold differ).
function fitStudy(b){const f=b.parentElement,geo=studyGeometry[b.dataset.r134City]?.[Number(b.dataset.r134Room!=="0")];if(!f||!geo)return;const r=f.getBoundingClientRect(),panel=f.closest('.cc-pane,.f1-world'),dlg=f.closest('dialog'),offset=(panel?.getBoundingClientRect().left||0)-(dlg?.getBoundingClientRect().left||0),left=r.left-offset;if(!r.width||!r.height)return;const ratio=studyRatio[b.dataset.r134City+'-'+(b.dataset.r134Room==='0'?'comune':'speciale')];const h=r.height*geo[2]/100,half=h*(ratio?ratio[0]/ratio[1]:.35)/2;const guard=9;let lo=guard+half,hi=innerWidth-guard-half;const desired=left+r.width*geo[0]/100;const sock=(desired<lo||desired>hi)?f.querySelector('.cc-seat,.os-seat,.cv-seat,.ig-seat,.vw-seat,.fd-seat,.gv-seat,.f1-alloggio'):null;if(sock){const k=sock.getBoundingClientRect(),bottom=r.top+r.height*geo[1]/100;if(k.width>0&&k.height>0&&bottom>k.top&&bottom-h<k.bottom){if(geo[3]&&k.right-offset+5+half<=hi)lo=Math.max(lo,k.right-offset+5+half);else if(!geo[3]&&k.left-offset-5-half>=lo)hi=Math.min(hi,k.left-offset-5-half);}}const center=hi>=lo?Math.min(hi,Math.max(lo,desired)):innerWidth/2;const val=((center-left)/r.width*100).toFixed(3)+'%';if(b.style.getPropertyValue('--r134-x')!==val)b.style.setProperty('--r134-x',val);}

function motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;if(s.active===i)fitStudy(b);const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}
function makeSession(dialog){const layer=node('div','r134-guide-layer vt-resident-layer');layer.dataset.speaking='false';const speech=node('section','r134-speech vt-resident-speech');speech.hidden=true;speech.setAttribute('aria-label','Dialogo del custode');const portrait=node('span','r134-portrait vt-resident-portrait'),photo=node('img','');photo.alt='';portrait.setAttribute('aria-hidden','true');portrait.append(photo);const copy=node('div','vt-resident-copy'),name=node('h3',''),quote=node('p','');quote.setAttribute('aria-live','polite');const next=node('button','vt-resident-next jade-key','Continua');next.type='button';copy.append(name,quote,next);speech.append(portrait,copy);layer.append(speech);dialog.append(layer);
const s={dialog,layer,speech,photo,name,quote,buttons:new Map(),active:null,open:null,serial:0};sessions.set(dialog,s);
const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;
const refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('resize',refresh);dialog.addEventListener('transitionend',refresh);
next.addEventListener('click',()=>{let b=s.buttons.get(s.open);close();b?.focus({preventScroll:true});});
dialog.addEventListener('pointerdown',e=>{if(s.open!==null&&!e.target.closest('.r134-speech,.r134-custode'))close();},true);
dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('resize',refresh);dialog.removeEventListener('transitionend',refresh);},{once:true});return s;}
function enter(dialog,city,index,frame){if(!frame)return;let s=sessions.get(dialog)||makeSession(dialog);if(s.active===index){motionState(s);return;}s.active=index;s.serial++;s.close();const g=guides[city]?.[index];if(!g||!frame)return;let b=s.buttons.get(index),src=asset(city,index);if(!b){b=node('button','r134-custode');b.type='button';b.dataset.r134City=city;b.dataset.r134Room=String(index);b.setAttribute('aria-label','Parla con '+g[0]+', custode');b.title=g[0];b.setAttribute('aria-expanded','false');const geo=studyGeometry[city]?.[Number(index!==0)]||[g[2],g[3],g[4],false],ratio=studyRatio[city+'-'+(index===0?'comune':'speciale')];b.style.setProperty('--r134-x',geo[0]+'%');b.style.setProperty('--r134-y',geo[1]+'%');b.style.setProperty('--r134-h',geo[2]+'%');b.style.setProperty('--r134-ratio',ratio?ratio.join('/'):'0.35');b.dataset.r166Facing=geo[3]?'left':'right';const img=node('img','r134-figure');img.alt='';img.draggable=false;img.style.transform=geo[3]?'scaleX(-1)':'none';img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);b.onclick=()=>{if(s.active!==index||frame.closest('[inert]')||dialog.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample'))return;if(s.open===index)s.close();else speak();};}
function speak(){if(s.active!==index||!dialog.open)return;s.close();s.open=index;s.name.textContent=g[0];s.quote.textContent=g[1];s.photo.src=src;s.speech.setAttribute('aria-label','Dialogo con '+g[0]);s.speech.hidden=false;s.layer.dataset.speaking='true';b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}
const stamp=s.serial;for(const delay of [550,1100,1700])setTimeout(()=>{if(s.serial===stamp&&s.active===index&&dialog.open)motionState(s);},delay);requestAnimationFrame(()=>{if(s.serial===stamp&&s.active===index&&dialog.open&&!wasSeen(key(city,index)))speak();});}
window.__eclissiR134Guides=Object.freeze({enter});})();
