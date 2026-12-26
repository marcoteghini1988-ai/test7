(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const key='eclissi.campagna.chiave-cripta.v1';
const elements=Object.freeze(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
// A clue can be earned and tracked before its final narrative and visual are authored.
const rewards=Object.freeze({
 fulmine:Object.freeze({fragment:'Gemma di Fulmine',source:'torre-vetta',clue:Object.freeze({id:'anello-indizio-fulmine',title:'Indizio sull’anello',content:null})}),
 acqua:Object.freeze({fragment:'Gemma Acqua',source:'loggia-delle-maree',clue:Object.freeze({id:'anello-indizio-acqua',title:'Indizio sull’anello',content:'Cerca il segno della corrente dove l’acqua passa sotto la pietra.'})}),
 luce:Object.freeze({fragment:'Frammento di Luce',source:'casa-degli-specchi',clue:Object.freeze({id:'anello-indizio-luce',title:'Indizio sull’anello',content:null})}),
 ombra:Object.freeze({fragment:'Gemma Ombra',source:'castello',clue:Object.freeze({id:'anello-indizio-ombra',title:'Indizio sull’anello',content:null})}),
 metallo:Object.freeze({fragment:'Gemma Metallo',source:'terminale-merci',clue:Object.freeze({id:'anello-indizio-metallo',title:'Indizio sull’anello',content:null})}),
 ghiaccio:Object.freeze({fragment:'Gemma Ghiaccio',source:'belvedere-del-prisma',clue:Object.freeze({id:'anello-indizio-ghiaccio',title:'Indizio sull’anello',content:null})}),
 vento:Object.freeze({fragment:'Gemma Vento',source:'belvedere-delle-arpe-eolie',clue:Object.freeze({id:'anello-indizio-vento',title:'Indizio sull’anello',content:null})}),
 fuoco:Object.freeze({fragment:'Gemma Fuoco',source:'braciere-delle-sette-fiamme',clue:Object.freeze({id:'anello-indizio-fuoco',title:'Indizio sull’anello',content:null})}),
 terra:Object.freeze({fragment:'Gemma Terra',source:'gallerie-della-vena-nera',clue:Object.freeze({id:'anello-indizio-terra',title:'Indizio sull’anello',content:null})}),
 gravita:Object.freeze({fragment:'Gemma Gravità',source:'pendolo-dei-due-cieli',clue:Object.freeze({id:'anello-indizio-gravita',title:'Indizio sull’anello',content:null})})
});
const fresh=()=>({version:1,fragments:Object.fromEntries(elements.map(id=>[id,false])),clues:{},ring:{found:false,assembled:false}});
let volatileState=fresh(), storageFailed=false;
function read(){
 if(storageFailed)return volatileState;
 const state=fresh();
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.version!==1)return state;
  for(const id of elements)state.fragments[id]=saved.fragments?.[id]===true;
  for(const id of Object.keys(rewards)){
   const clue=rewards[id].clue.id;
   if(state.fragments[id]&&saved.clues?.[clue]===true)state.clues[clue]=true;
  }
  state.ring.found=saved.ring?.found===true;
  state.ring.assembled=state.ring.found&&Object.values(state.fragments).every(Boolean)&&saved.ring?.assembled===true;
  return state;
 }catch{return state;}
}
function collect(element){
 if(!Object.hasOwn(rewards,element))return null;
 const state=read(),reward=rewards[element],first=!state.fragments[element]||state.clues[reward.clue.id]!==true;
 if(first){
  state.fragments[element]=true;state.clues[reward.clue.id]=true;
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{storageFailed=true;volatileState=state;}
  window.dispatchEvent(new CustomEvent('eclissi:anello-frammento',{detail:{element}}));
 }
 return {...reward,first};
}
window.EclissiAnelloCripta=Object.freeze({read,collect,rewards});
})();

(()=>{
'use strict';
const script=document.currentScript;
const base=new URL('./',script.src);
const figures=script.dataset.figures==='1';
const app=document.querySelector('#app');
const rooms=[
 {art:'piano-terra-r69',floor:'Piano terra',keeper:'Custode della salita',portrait:'ritratto-r67-0',figure:'custode-1',
  lines:'Tengo il passaggio della scala. L’abbiamo ricostruita dopo il blackout: da qui si sale, ma non lascio passare chiunque.'},
 {art:'piano-primo-r71',floor:'Primo piano',keeper:'Tecnica del quadro',portrait:'ritratto-1-r71',figure:'custode-2',
  lines:'Sul mio tester controllo che il condotto porti corrente alla vetta. Se salta questo quadro, lassù resta tutto al buio.'},
 {art:'piano-secondo-r71',floor:'Secondo piano',keeper:'Custode del segnale',portrait:'ritratto-2-r71',figure:'custode-3',
  lines:'Controllo il segnale di sicurezza alla finestra. Quando questa lanterna è accesa, chi sta in vetta sa che la scala è agibile.'},
 {art:'vetta-scala-sinistra',floor:'Vetta',keeper:'Addetta all’osservatorio',portrait:'ritratto-3-r71',lines:'Da questa postazione regolo il binocolo: punta al retro della Cripta. Il forziere qui accanto è custodito da chi presidia la torre.'},
];
// Hit areas follow the stairs painted in each 2:3 backdrop, also when the scene crops.
const stairZones=[
 {up:[[56,82],[56,73],[58,65],[65,57],[71,49],[75,41],[76,35],[74,30],[70,26],[69,22],[82,22],[92,28],[95,40],[95,85]]},
 {up:[[63,69],[63,62],[66,51],[75,41],[84,33],[85,26],[78,22],[68,17],[95,15],[100,24],[100,74],[90,75]],down:[[0,60],[20,60],[35,63],[43,67],[46,75],[42,91],[28,95],[0,97]]},
 {up:[[68,64],[70,55],[72,47],[80,36],[86,25],[74,15],[99,11],[100,70],[94,69]],down:[[0,57],[22,57],[37,61],[45,67],[47,77],[41,92],[27,96],[0,97]]},
 {down:[[0,56],[17,58],[28,62],[41,66],[45,75],[41,88],[34,94],[0,95]]}
];
const src=name=>new URL(name+'.webp',base).href;
const poses=rooms.map((room,i)=>{const pose=i===0?'custode-r67-0':'custode-'+i+'-r71';return [pose,pose]});
const preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.map(x=>x.portrait),...poses.flat(),'custode-libro-r71','baule-vetta-r71','custode-walk-r71'].map(name=>{
 const img=new Image();img.decoding='async';img.src=src(name);return img;
});
let session=null;
const create=(name,cls,value)=>{
 const n=document.createElement(name);n.className=cls||'';if(value)n.textContent=value;return n;
};
const button=(cls,label,text)=>{
 const b=create('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b;
};
const art=(name,cls,alt='')=>Object.assign(create('img',cls),{src:src(name),alt,decoding:'sync',draggable:false});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function open({onClose}={}){
 if(session?.isConnected)return false;
 const el=create('dialog','tf-room');el.setAttribute('aria-label','Torre d’osservazione di Fulmine');
 session=el;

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
      if(!target){target=frame;target.dataset.internoImmersivo='torre';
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
  if(target?.dataset.internoImmersivo==='torre')delete target.dataset.internoImmersivo;
 };
}
 let libera=()=>{};
 const world=create('div','tf-world');
 const plate=create('div','tf-plate');
 world.append(plate);el.append(world);
 const floors=rooms.map((room,i)=>{
  const panel=create('section','tf-floor');panel.hidden=i!==0;panel.dataset.piano=String(i);
  panel.append(art(room.art,'tf-backdrop'));
  const actor=button('tf-presenza','Parla: '+room.keeper);
  const fallback=art(poses[i][i===0?0:1],'tf-presidio-posa');
  const album=art('custode-r67-'+i,'tf-presidio-atlante');
  const a=create('span','tf-fase tf-fase-a'),b=create('span','tf-fase tf-fase-b');
  for(const node of [a,b])node.style.backgroundImage='url('+album.src+')';
  a.style.backgroundPositionX='0%';b.style.opacity='0';
  actor.presidio={a,b};actor.dataset.azione=[
   'Presidia in piedi il passaggio per la scala',
   'Legge il tester accanto al condotto',
   'Controlla il segnale alla finestra',
   'Mette a fuoco il binocolo'
  ][i];
  actor.setAttribute('aria-expanded','false');
  actor.append(fallback,a,b);
  actor.addEventListener('click',()=>{if(!inOptic&&!ended&&i===floor){if(i===0&&!guardWon())challengeGuard();else setSpeech(!speechOpen);}});
  // The R67 painted civilian is the visible resident on every floor; no old astronaut atlas.
  panel.append(actor);
  for(const [way,outline] of Object.entries(stairZones[i])){
   const delta=way==='up'?1:-1;
   const hit=button('tf-stair tf-stair-'+way,(delta>0?'Sali: ':'Scendi: ')+rooms[i+delta].floor);
   const xs=outline.map(([x])=>x),ys=outline.map(([,y])=>y);
   const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
   Object.assign(hit.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%',
    clipPath:'polygon('+outline.map(([x,y])=>((x-left)*100/width)+'% '+((y-top)*100/height)+'%').join(',')+')'});
   hit.addEventListener('click',()=>{if(i===0&&delta>0){if(walking)return;if(!guardWon()){challengeGuard();return;}}render(i+delta);});panel.append(hit);
  }
  plate.append(panel);
  return panel;
 });
 // Physical rooftop chest: a separate story collectible (not a lock-house key).
 const chest=button('tf-baule-vetta','Apri il forziere dei protettori');
 chest.append(art('baule-vetta-r71',''));
 chest.setAttribute('aria-expanded','false');
 floors[3].append(chest);
 const inspect=create('section','fa-speech tf-vignetta tf-baule-vignetta');
 inspect.hidden=true;inspect.setAttribute('aria-label','Forziere dei protettori');
 const chestPreview=create('img','fa-speech-portrait tf-baule-anteprima tf-frammento');
 chestPreview.src=new URL('../../campagna/anello-cripta/fulmine.webp',base).href;
 chestPreview.alt='Gemma di Fulmine';
 const details=create('div','fa-speech-copy');
 const endInspect=button('fa-speech-next tf-avanti jade-key','Chiudi l’esame del forziere','Chiudi');
 const fragmentReceipt=create('p','fa-quote tf-frammento-ricevuta');
 fragmentReceipt.setAttribute('role','status');
 details.append(create('h3','','Gemma di Fulmine'),
  create('p','fa-quote','Indizio sull’anello'),fragmentReceipt,endInspect);
 inspect.append(chestPreview,details);el.append(inspect);
 function closeChest(focus=false){
  if(inspect.hidden)return;
  inspect.hidden=true;chest.setAttribute('aria-expanded','false');
  listen.hidden=speechOpen||!rooms[floor].keeper;
  if(focus)chest.focus({preventScroll:true});
 }
 chest.addEventListener('click',()=>{
  if(ended||inOptic||floor!==3)return;
  if(!inspect.hidden){closeChest();return;}
  setSpeech(false);inspect.hidden=false;listen.hidden=true;chest.setAttribute('aria-expanded','true');
  const loot=window.EclissiAnelloCripta?.collect('fulmine');
  fragmentReceipt.textContent=loot?.first?'Hai raccolto la gemma e l’indizio.':'Gemma e indizio già raccolti.';
  endInspect.focus({preventScroll:true});
 });
 endInspect.addEventListener('click',()=>closeChest(true));
 const stamp=create('div','tf-stamp');
 const tower=create('span','','Torre d’osservazione');
 const title=create('h2','',rooms[0].floor);title.tabIndex=-1;
 stamp.append(tower,title);el.append(stamp);
 const speech=create('section','fa-speech tf-vignetta');speech.setAttribute('aria-label','Dialogo della Torre');
 const speaker=create('h3','');
 const quote=create('p','fa-quote');quote.setAttribute('aria-live','polite');
 const portrait=art(rooms[0].portrait,'fa-speech-portrait');
 const copy=create('div','fa-speech-copy'), next=button('fa-speech-next tf-avanti jade-key','Continua','Continua');
 next.addEventListener('click',()=>setSpeech(false));
 copy.append(speaker,quote,next);speech.append(portrait,copy);el.append(speech);
 const listen=button('tf-listen jade-key','Mostra o nascondi la vignetta','❞');
 listen.setAttribute('aria-expanded','true');
 const sight=button('tf-sight','Usa il binocolo');
 sight.append(create('span','tf-sight-label','Guarda nel binocolo'));
 const leave=button('tf-exit jade-key','Torna a Città Fulmine');
 leave.title='Torna a Città Fulmine';
 leave.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 el.append(listen,sight,leave);
 const optic=create('section','tf-optic');optic.hidden=true;optic.setAttribute('aria-label','Binocolo puntato verso il retro della Cripta');
 const view=create('div','tf-view');view.tabIndex=0;
 view.setAttribute('role','group');view.setAttribute('aria-label','Retro della Cripta. Trascina per inquadrare, avvicina due dita per cambiare ingrandimento o usa le frecce e i tasti più e meno.');
 const rear=art('cripta-retro','tf-rear','La Cripta, vista da dietro');view.append(rear);
 const plus=button('tf-zoom tf-plus jade-key','Avvicina','+');
 const minus=button('tf-zoom tf-minus jade-key','Allontana','−');
 const backSight=button('tf-way tf-back-sight jade-key','Torna alla vetta','‹  Vetta');
 const caption=create('p','tf-optic-caption','Retro della Cripta');
 optic.append(view,caption,plus,minus,backSight);el.append(optic);
 let floor=0,speechOpen=true,inOptic=false,ended=false,x=0,y=0,z=1.12;
 // R71: custode e accesso use the existing ninth encounter and its existing reward/state.
 let bridgeWon=false,walking=false,walkRAF=0,waitingWalk=0;
 const walkKey='eclissi.torre.fulmine.custode-movimento-r71';
 const pendingWalk=()=>{try{return sessionStorage.getItem(walkKey)==='pending'}catch{return false}};
 const markWalk=value=>{try{if(value)sessionStorage.setItem(walkKey,'pending');else sessionStorage.removeItem(walkKey)}catch{}};
 const showWalk=()=>{
   if(walking||ended||floor!==0)return;
   // Native test result/modal may open immediately after the win event.
   // Wait until it is dismissed so the player can actually WATCH the move.
   if(waitingWalk)return;
   waitingWalk=requestAnimationFrame(function ready(){
     waitingWalk=0;
     if(ended||walking||floor!==0)return;
     if(document.hidden||document.querySelector('dialog.fd-vignetta[open]')){
       waitingWalk=requestAnimationFrame(ready);return;
     }
     beginWalk();
   });
 };
 const beginWalk=()=>{
   if(walking||ended||floor!==0)return;
   const actor=floors[0].querySelector('.tf-presenza');
   const img=actor.querySelector('.tf-presidio-posa');
   const film=create('span','tf-r71-walk');
   const duration=1280,frames=32;
   walking=true;
   const finish=()=>{
     film.remove();img.style.visibility='';actor.style.removeProperty('--feet-x');actor.style.removeProperty('--feet-y');
     walking=false;markWalk(false);syncCustode();
   };
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
   film.style.backgroundImage='url('+src('custode-walk-r71')+')';
   actor.append(film);img.style.visibility='hidden';
   let started=performance.now();
   const step=t=>{
     if(ended){film.remove();walking=false;return}
     const p=clamp((t-started)/duration,0,1),k=Math.min(frames-1,Math.floor(p*frames));
     const u=p*p*(3-2*p);
     actor.style.setProperty('--feet-x',(64-16*u)+'%');
     actor.style.setProperty('--feet-y',(78.5-8.5*u)+'%');
     film.style.backgroundPosition=((k%8)/7*100)+'% '+(Math.floor(k/8)/3*100)+'%';
     film.dataset.frame=String(k);
     if(p<1)walkRAF=requestAnimationFrame(step);else finish();
   };
   walkRAF=requestAnimationFrame(step);
 };

 const guardWon=()=>{try{const s=window.VolteraEconomia?.snapshot?.();return bridgeWon||s?.boss===true||Number(s?.wins?.[9]?.stars)>0}catch{return bridgeWon}};
 const syncCustode=()=>{
   if(ended||walking)return;
   const won=guardWon(), actor=floors[0].querySelector('.tf-presenza'), first=floors[0];
   if(won&&pendingWalk()&&floor===0){first.dataset.custodeVinto='false';showWalk();return;}
   if(!won&&first.dataset.custodeVinto==='true')markWalk(false);
   first.dataset.custodeVinto=String(won);
   const img=actor.querySelector('.tf-presidio-posa'), desired=src(won?'custode-libro-r71':'custode-r67-0');
   if(img.src!==desired)img.src=desired;
   actor.dataset.azione=won?'Legge un libro accanto alla scala':'Presidia il passaggio della scala';
   actor.setAttribute('aria-label',won?'Parla al custode che legge il libro':'Sfida il custode della salita');
   first.querySelector('.tf-stair-up')?.setAttribute('aria-label',won?'Sali: Primo piano':'Sfida il custode prima di salire');
   if(floor===0&&won)quote.textContent='Hai conquistato il passaggio. Ora posso tornare alla mia lettura.';
 };
 function onGuardStatus(e){
   if(e.origin===location.origin&&e.source===parent&&e.data?.type==='campagna2040:stato-battaglie'){
     bridgeWon=Array.isArray(e.data.status?.won)&&e.data.status.won.includes(9)||e.data.status?.bossDefeated===true;syncCustode();
   }
 }
 function challengeGuard(){
   if(guardWon()||ended||walking)return;
   setSpeech(false);
   const bridge=window.CampagnaPonte;
   if(bridge?.active){
     if(bridge.available(9)){markWalk(true);bridge.challenge(9);return;}
     // Respect live campaign progression; never simulate an unavailable battle.
     setSpeech(true);quote.textContent='La sfida del custode non è ancora disponibile.';
     if(parent!==window)parent.postMessage({type:'campagna2040:richiesta-stato'},location.origin);
     return;
   }
   // Only the existing offline collaudo conversation can record a native preview outcome.
   if(window.FulmineDialoghi?.talk){markWalk(true);window.FulmineDialoghi.talk(8);return;}
 }
 window.addEventListener('message',onGuardStatus);
 window.addEventListener('voltera:economia',syncCustode);
 if(window.CampagnaPonte?.active&&parent!==window)parent.postMessage({type:'campagna2040:richiesta-stato'},location.origin);
 const reduced={matches:true,addEventListener(){},removeEventListener(){}},steps=[0,1,2,3,2,1,0];
 let motion=0,lastPaint=-1,phaseAt=performance.now();
 function animateGuard(t){
  motion=0;
  if(ended||inOptic||document.hidden||reduced.matches)return;
  if(t-lastPaint>=24){
   lastPaint=t;
   const actor=floors[floor].querySelector('.tf-presenza');
   const {a,b}=actor.presidio;
   const oneTurn=[5200,6000,6900,5600][floor];
   const p=(t-phaseAt)%oneTurn/oneTurn*6;
   const i=Math.floor(p),u=p-i,e=u*u*(3-2*u);
   a.style.backgroundPositionX=(steps[i]/3*100)+'%';
   b.style.backgroundPositionX=(steps[i+1]/3*100)+'%';
   b.style.opacity=e.toFixed(3);
  }
  motion=requestAnimationFrame(animateGuard);
 }
 function syncGuard(){
  cancelAnimationFrame(motion);motion=0;
  if(!ended&&!inOptic&&!document.hidden&&!reduced.matches)motion=requestAnimationFrame(animateGuard);
 }
 document.addEventListener('visibilitychange',syncGuard);
 reduced.addEventListener('change',syncGuard);
 const touches=new Map();
 let lastPinch=0;
 function render(next,focus=true){
  if(ended||inOptic)return;
  closeChest();
  floor=clamp(next,0,rooms.length-1);
  speechOpen=floor!==0&&floor!==rooms.length-1;
  const room=rooms[floor];
  el.dataset.piano=String(floor);
  floors.forEach((f,i)=>f.hidden=i!==floor);phaseAt=performance.now();syncGuard();
  speaker.textContent=room.keeper;quote.textContent=room.lines;
  if(room.portrait)portrait.src=src(room.portrait);
  listen.hidden=!room.keeper;sight.hidden=floor!==rooms.length-1;
  syncCustode();setSpeech(speechOpen);if(floor===0&&!guardWon())listen.hidden=true;title.textContent=room.floor;
  if(focus)title.focus({preventScroll:true});
 }
 function transform(){
  const viewport=view.getBoundingClientRect();
  const maxX=(z-1)*viewport.width*.48,maxY=(z-1)*viewport.height*.48;
  x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
  rear.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  plus.disabled=z>=3;minus.disabled=z<=1;
 }
 function zoom(mult){z=clamp(z*mult,1,3);transform();}
 function setOptic(on){
  if(inOptic===on||ended)return;
  closeChest();
  inOptic=on;optic.hidden=!on;syncGuard();
  if(on){x=0;y=0;z=1.12;el.dataset.ottica='aperta';transform();view.focus({preventScroll:true});}
  else {delete el.dataset.ottica;touches.clear();lastPinch=0;sight.focus({preventScroll:true});}
 }
 function close(){
  if(ended)return;
  ended=true;cancelAnimationFrame(walkRAF);cancelAnimationFrame(waitingWalk);window.removeEventListener('message',onGuardStatus);window.removeEventListener('voltera:economia',syncCustode);touches.clear();syncGuard();document.removeEventListener('visibilitychange',syncGuard);reduced.removeEventListener('change',syncGuard);
  libera();el.close();el.remove();
  if(session===el)session=null;
  delete app.dataset.torreInterno;
  app.dispatchEvent(new Event('fulmine:presenza'));
  if(typeof onClose==='function')onClose();
 }
 function setSpeech(value){if(value)closeChest();speechOpen=value;speech.hidden=!value;listen.hidden=value||!rooms[floor].keeper;listen.setAttribute('aria-expanded',String(value));floors[floor].querySelector('.tf-presenza')?.setAttribute('aria-expanded',String(value));}
 listen.addEventListener('click',()=>setSpeech(!speechOpen));
 sight.addEventListener('click',()=>setOptic(true));backSight.addEventListener('click',()=>setOptic(false));
 leave.addEventListener('click',close);plus.addEventListener('click',()=>zoom(1.19));minus.addEventListener('click',()=>zoom(1/1.19));
 el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();inOptic?setOptic(false):close();});
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!inspect.hidden)closeChest(true);else inOptic?setOptic(false):close();return;}
 });
 const distance=()=>{const [a,b]=touches.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
 view.addEventListener('pointerdown',e=>{if(e.button!==0)return;view.setPointerCapture?.(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});lastPinch=distance();});
 view.addEventListener('pointermove',e=>{
  const last=touches.get(e.pointerId);if(!last)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>=2){const gap=distance();if(lastPinch>1)zoom(gap/lastPinch);lastPinch=gap;}
  else{x+=e.clientX-last.x;y+=e.clientY-last.y;transform();}
 });
 const endTouch=e=>{touches.delete(e.pointerId);lastPinch=distance();};
 view.addEventListener('pointerup',endTouch);view.addEventListener('pointercancel',endTouch);view.addEventListener('lostpointercapture',endTouch);
 view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0017));},{passive:false});
 view.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[33,0],ArrowRight:[-33,0],ArrowUp:[0,33],ArrowDown:[0,-33]}[e.key];
  if(delta){e.preventDefault();x+=delta[0];y+=delta[1];transform();}
  if(['+','=','-','−'].includes(e.key)){e.preventDefault();zoom(['+','='].includes(e.key)?1.19:1/1.19);}
 });
 document.body.append(el);el.showModal();libera=allineaHudStanza();
 app.dataset.torreInterno='aperto';
 app.dispatchEvent(new Event('fulmine:presenza'));
 render(0);
 return true;
}
window.FulmineTorre=Object.freeze({open});
})();
