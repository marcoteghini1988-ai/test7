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
 {art:'vetta-r73',floor:'Vetta',keeper:'Addetta all’osservatorio',portrait:'ritratto-3-r71',lines:'Da questa postazione regolo il binocolo: punta al retro della Cripta. Il forziere qui accanto è custodito da chi presidia la torre.'},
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
const preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.map(x=>x.portrait),...poses.flat(),'custode-libro-r71','baule-vetta-r71','custode-walk-r71','r73-reader','r73-technician','r73-window-man','r73-window-woman','r73-walk1','r73-walk2','r73-clue','r73-chest-base','r73-chest-lid-closed','r73-chest-lid-open','r73-chest-cavity'].map(name=>{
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
  actor.addEventListener('click',()=>{if(!inOptic&&!ended&&i===floor){if(i<3&&trialState[i]!=='done')challengeGuard(i);else setSpeech(!speechOpen);}});
  // The R67 painted civilian is the visible resident on every floor; no old astronaut atlas.
  panel.append(actor);
  for(const [way,outline] of Object.entries(stairZones[i])){
   const delta=way==='up'?1:-1;
   const hit=button('tf-stair tf-stair-'+way,(delta>0?'Sali: ':'Scendi: ')+rooms[i+delta].floor);
   const xs=outline.map(([x])=>x),ys=outline.map(([,y])=>y);
   const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
   Object.assign(hit.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%',
    clipPath:'polygon('+outline.map(([x,y])=>((x-left)*100/width)+'% '+((y-top)*100/height)+'%').join(',')+')'});
   hit.addEventListener('click',()=>{if(walking)return;if(delta>0&&i<3&&trialState[i]!=='done'){challengeGuard(i);return;}render(i+delta);});panel.append(hit);
  }
  plate.append(panel);
  return panel;
 });
 // Physical rooftop chest: a separate story collectible (not a lock-house key).
 const chest=button('tf-baule-vetta','Apri il forziere dei protettori');
 chest.append(art('baule-vetta-r71',''));
 const chestCanvas=create('canvas','tf-r73-chest-canvas');chestCanvas.width=650;chestCanvas.height=650;chestCanvas.hidden=true;chest.append(chestCanvas);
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
 const prizes=create('div','tf-r73-prizes');
 const gemTile=create('figure','tf-r73-prize');gemTile.append(chestPreview,create('figcaption','','Gemma di Fulmine'));
 const clueImg=art('r73-clue','tf-r73-clue','Indizio sull’anello');
 const clueTile=create('figure','tf-r73-prize');clueTile.append(clueImg,create('figcaption','','Indizio sull’anello'));
 prizes.append(gemTile,clueTile);details.append(fragmentReceipt,endInspect);
 inspect.append(prizes,details);el.append(inspect);
 function closeChest(focus=false){
  if(inspect.hidden)return;
  inspect.hidden=true;chest.setAttribute('aria-expanded','false');
  listen.hidden=speechOpen||!rooms[floor].keeper;
  if(focus)chest.focus({preventScroll:true});
 }
 const chestParts={};
 for(const n of ['base','lid-closed','lid-open','cavity']){
   const im=new Image();im.src=src('r73-chest-'+n);chestParts[n]=im;
 }
 const chestReady=Promise.all(Object.values(chestParts).map(im=>im.decode()));
 function lidPlane(g,im,y0,y1,v0,v1,opacity=1){
   if(Math.abs(v1-v0)<.1||opacity<=.001)return;
   g.save();g.globalAlpha=opacity;g.translate(0,v0);g.scale(1,(v1-v0)/(y1-y0));g.translate(0,-y0);g.drawImage(im,0,0);g.restore();
 }
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 function drawChest(p){
   const g=chestCanvas.getContext('2d');g.clearRect(0,0,650,650);
   const hinge=366;
   // Fixed lower shell + cavity; only the outer/inner lid rotates around rear hinge.
   g.globalAlpha=ease(p/.16);g.drawImage(chestParts.cavity,0,0);g.globalAlpha=1;
   g.drawImage(chestParts.base,0,0);
   if(p<.51){
     const u=ease(p/.50);
     lidPlane(g,chestParts['lid-closed'],263,427,263+(hinge-263)*u,427+(hinge-427)*u,1);
   }else{
     const u=ease((p-.50)/.50);
     lidPlane(g,chestParts['lid-open'],80,hinge,hinge-(hinge-80)*u,hinge,1);
   }
   chestCanvas.dataset.progress=p.toFixed(3);
 }
 function showRewards(){
   if(ended||inOptic||floor!==3)return;
   inspect.hidden=false;listen.hidden=true;chest.setAttribute('aria-expanded','true');
   // Same real native gem and its unresolved clue; no extra rewards or invented clue text.
   const loot=window.EclissiAnelloCripta?.collect('fulmine');
   fragmentReceipt.textContent=loot?.first?'Hai raccolto la gemma e l’indizio.':'Gemma e indizio già raccolti.';
   endInspect.focus({preventScroll:true});
 }
 chest.addEventListener('click',async()=>{
   if(ended||inOptic||floor!==3||chestBusy)return;
   if(!inspect.hidden){closeChest();return;}
   setSpeech(false);if(chestOpened){showRewards();return;}
   chestBusy=true;await chestReady.catch(()=>{});if(ended||inOptic||floor!==3){chestBusy=false;return;}
   const old=chest.querySelector('img');let t0=performance.now();
   function step(t){
     if(ended||inOptic||floor!==3){chestBusy=false;return;}
     const p=clamp((t-t0)/1050,0,1);
     if(p>.015){chestCanvas.hidden=false;old.hidden=true;drawChest(p);}
     if(p<1)chestRAF=requestAnimationFrame(step);
     else{chestOpened=true;chestBusy=false;showRewards();}
   }
   chestRAF=requestAnimationFrame(step);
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
 // R73 TOWER TRIAL: temporary in-tower outcomes only; zero campaign battle writes.
 const trialState=['guard','guard','guard','done'];
 const routes=[
   {from:[64,78.5],to:[48,70],walk:'custode-walk-r71',cols:8,rows:4,count:32,ms:1280,activity:'r73-reader',activityMs:5200},
   {from:[67,74],to:[46.5,56],walk:'r73-walk1',cols:6,rows:5,count:30,ms:1450,activity:'r73-technician',activityMs:4800},
   {from:[73,65],to:[39,52],walk:'r73-walk2',cols:6,rows:5,count:30,ms:1900,activity:null},
 ];
 const doneArt=['custode-libro-r71','custode-1-r71','r73-window-man','r73-window-woman'];
 const activityTitles=['Legge e sfoglia il libro','Misura il condotto elettrico','Guarda fuori dalla finestra','Osserva il panorama dalla finestra'];
 let walking=false,walkRAF=0,victoryTimer=0,activityRAF=0;
 let chestRAF=0,chestOpened=false,chestBusy=false;
 const animateFilm=(space,k,cols,rows)=>{
   space.style.backgroundPosition=((k%cols)/(cols-1)*100)+'% '+(Math.floor(k/cols)/(rows-1)*100)+'%';
   space.dataset.frame=String(k);
 };
 function stopActivity(){
   cancelAnimationFrame(activityRAF);activityRAF=0;
   for(const node of floors) {
     const f=node.querySelector('.tf-r73-activity');if(f)f.remove();
     const img=node.querySelector('.tf-presidio-posa');if(img)img.style.visibility='';
   }
 }
 function resumeActivity(){
   stopActivity();
   if(ended||inOptic||walking||trialState[floor]!=='done'||floor>1)return;
   const route=routes[floor], actor=floors[floor].querySelector('.tf-presenza'), img=actor.querySelector('.tf-presidio-posa');
   const film=create('span','tf-r73-film tf-r73-activity');
   film.style.backgroundImage='url('+src(route.activity)+')';
   film.style.backgroundSize='800% 400%';
   actor.append(film);img.style.visibility='hidden';
   let start=performance.now();
   const step=t=>{
     if(ended||inOptic||walking||floor>1||film.closest('.tf-floor')!==floors[floor])return;
     const p=((t-start)%route.activityMs)/route.activityMs;
     // A natural pause between each page turn or meter inspection.
     const k=Math.min(31,Math.max(0,Math.floor((p-.27)/.32*32)));animateFilm(film,k,8,4);
     activityRAF=requestAnimationFrame(step);
   };
   activityRAF=requestAnimationFrame(step);
 }
 function syncCustode(){
   if(ended)return;
   for(let i=0;i<4;i++){
     const panel=floors[i],actor=panel.querySelector('.tf-presenza'),img=actor.querySelector('.tf-presidio-posa');
     const state=trialState[i],done=state==='done';
     panel.dataset.trialCustode=state;
     panel.dataset.custodeVinto=String(done);
     if(state!=='walk'){
       const desired=src(done?doneArt[i]:poses[i][0]);
       if(img.src!==desired)img.src=desired;
     }
     actor.dataset.azione=done?activityTitles[i]:'Presidia il passaggio della scala';
     actor.setAttribute('aria-label',done?'Parla: '+rooms[i].keeper:'Sfida: '+rooms[i].keeper);
     panel.querySelector('.tf-stair-up')?.setAttribute('aria-label',done?'Sali: '+rooms[i+1].floor:'Sfida il custode prima di salire');
   }
 }
 function beginWalk(i){
   if(ended||i!==floor||trialState[i]!=='victory')return;
   const route=routes[i],actor=floors[i].querySelector('.tf-presenza'),img=actor.querySelector('.tf-presidio-posa');
   trialState[i]='walk';syncCustode();
   const film=create('span','tf-r73-film tf-r73-walk');
   film.style.backgroundImage='url('+src(route.walk)+')';
   film.style.backgroundSize=(route.cols*100)+'% '+(route.rows*100)+'%';
   actor.append(film);img.style.visibility='hidden';
   let start=performance.now();
   const step=t=>{
     if(ended||i!==floor){film.remove();walking=false;return;}
     const p=clamp((t-start)/route.ms,0,1),u=p*p*(3-2*p);
     const cycle=i===2?1.8:1;const k=Math.min(route.count-1,Math.floor((p*cycle%1)*route.count));
     actor.style.setProperty('--feet-x',(route.from[0]+(route.to[0]-route.from[0])*u)+'%');
     actor.style.setProperty('--feet-y',(route.from[1]+(route.to[1]-route.from[1])*u)+'%');
     animateFilm(film,k,route.cols,route.rows);
     if(p<1)walkRAF=requestAnimationFrame(step);
     else{
       film.remove();img.style.visibility='';actor.style.removeProperty('--feet-x');actor.style.removeProperty('--feet-y');
       walking=false;trialState[i]='done';syncCustode();resumeActivity();
     }
   };
   walkRAF=requestAnimationFrame(step);
 }
 function challengeGuard(i=floor){
   if(ended||walking||i>2||trialState[i]!=='guard')return;
   setSpeech(false);stopActivity();
   walking=true;trialState[i]='victory';syncCustode();
   // Only a test victory in this interior. Native campaign bridge/credits/stars
   // remain untouched. Reopening the tower allows the whole sequence to be tested.
   victoryTimer=setTimeout(()=>beginWalk(i),760);
 }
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
  speechOpen=false;
  const room=rooms[floor];
  el.dataset.piano=String(floor);
  floors.forEach((f,i)=>f.hidden=i!==floor);phaseAt=performance.now();syncGuard();
  speaker.textContent=room.keeper;quote.textContent=room.lines;
  if(room.portrait)portrait.src=src(room.portrait);
  listen.hidden=!room.keeper;sight.hidden=floor!==rooms.length-1;
  syncCustode();setSpeech(false);if(floor<3&&trialState[floor]!=='done')listen.hidden=true;resumeActivity();title.textContent=room.floor;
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
  inOptic=on;optic.hidden=!on;syncGuard();if(on)stopActivity();else resumeActivity();
  if(on){x=0;y=0;z=1.12;el.dataset.ottica='aperta';transform();view.focus({preventScroll:true});}
  else {delete el.dataset.ottica;touches.clear();lastPinch=0;sight.focus({preventScroll:true});}
 }
 function close(){
  if(ended)return;
  ended=true;cancelAnimationFrame(walkRAF);cancelAnimationFrame(chestRAF);clearTimeout(victoryTimer);stopActivity();touches.clear();syncGuard();document.removeEventListener('visibilitychange',syncGuard);reduced.removeEventListener('change',syncGuard);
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
