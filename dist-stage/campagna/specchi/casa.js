/* R82-local original physical foley, no external recordings or music. */
;(()=>{'use strict';if(window.__eclissiR82Local)return;
const profiles={glass:[.85,[1760,2471,3150],.25,4,0],mirror:[1,[1140,2130,3410],.21,6,0],splash:[2.17,[95,205],.75,7,0],trolley:[2.65,[71,286,515],.43,12,1],hoist:[4.1,[47,123,296],.38,15,1],ice:[2.55,[650,1270,2530],.52,8,2],canopy:[4.9,[88,205],.65,5,0],gravity:[3.6,[45,67,133],.23,4,1],copper:[3.6,[107,374,813],.32,12,2],rock:[3.6,[42,117,239],.65,8,2],shadow:[.76,[52,163],.46,3,0],gate:[1.8,[75,159,426],.53,6,2],magnet:[6.2,[48,210,585],.31,13,1],flame:[1.3,[82,211],.67,9,0],pendulum:[3.5,[38,91,170],.25,5,1],cable:[9.2,[73,150,313],.31,20,1],elevator:[8.95,[42,111,225],.34,18,1],well:[7.6,[57,132,260],.52,18,1],stairs:[5.1,[100,185,305],.67,11,2],lock:[.48,[480,838,1591],.22,3,2],chain:[.82,[186,523,992],.37,7,2],brake:[.45,[68,192,460],.29,3,2]};
let ac,bus,lim,gesture=false;const cache=new Map(),active=new Map(),counts={started:0,stopped:0,muted:0};const enabled=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
const visible=d=>!!d&&d.isConnected&&d.open&&!d.hidden&&!document.hidden&&(!document.querySelector('#app')||document.querySelector('#app').dataset.presente!=='false');
function init(){if(!gesture||!enabled())return false;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;if(!ac){ac=new AC();bus=ac.createGain();bus.gain.value=.46;lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=5;bus.connect(lim).connect(ac.destination);}if(ac.state==='suspended')void ac.resume().catch(()=>{});return true;}catch{return false;}}
function buffer(name,len){let profile=profiles[name];if(!profile)return null;const [def,hz,mix,nominalHits,mode]=profile;len=Math.max(.12,Math.min(10,Number(len)||def));const hits=name==='stairs'?Math.max(1,Math.round(len*2.15)):nominalHits;let key=name+':'+len;if(cache.has(key))return cache.get(key);let rate=22050,N=Math.floor(rate*len),buf=ac.createBuffer(1,N,rate),a=buf.getChannelData(0),seed=Array.from(name).reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7234),low=0,mid=0;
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



(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const art=new URL('./',document.currentScript.src),root=document.querySelector('#app');
const stateKey='eclissi.collaudo.luce.specchi.v1';
const read=()=>{
 try{
  const v=JSON.parse(localStorage.getItem(stateKey))||{};
  const cleared=Math.max(0,Math.min(3,Number.isInteger(v.cleared)?v.cleared:0));
  const shown=Math.max(cleared,Math.min(cleared+1,3,Number.isInteger(v.shown)?v.shown:cleared));
  return {cleared,shown,reward:cleared===3&&(v.reward===true||v.lens===true)};
 }catch{return {cleared:0,shown:0,reward:false};}
};
let state=read(),view=null,pending=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let replay=false;
const write=()=>{if(replay)return true;try{const old=JSON.parse(localStorage.getItem(stateKey)||'{}')||{};localStorage.setItem(stateKey,JSON.stringify({...old,cleared:state.cleared,shown:state.shown,reward:state.reward,r143:1}));return true;}catch{return false;}};
const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;
const node=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
const aImg=(src,c)=>Object.assign(node('img',c),{src,alt:'',decoding:'async',draggable:false});
const src=f=>new URL(f,art).href;
const button=(c,label,caption)=>{const n=node('button',c,caption);n.type='button';n.setAttribute('aria-label',label);return n;};
const title='Casa degli Specchi';
const sent='campagna2040:prova-specchi-luce',received='campagna2040:esito-specchi-luce';
const guardians=[
 {title:'Elara · Custode della lente',asset:'elara',line:'La prima lente è fuori asse. Supera la mia prova: lo specchio guiderà la luce verso il passaggio.'},
 {title:'Orin · Custode dei riflessi',asset:'orin',line:'La galleria raccoglie i riflessi. Dopo la nostra sfida il secondo specchio potrà illuminare il sigillo della porta.'},
 {title:'Nessa · Custode dell’immagine',asset:'nessa',line:'Custodisco l’ultimo riflesso. Supera la prova e la luce raggiungerà l’altare.'},
];
/* R133 Casa degli Specchi: a physical gallery of three distinct chambers.
   The original guardians and mirror remain real assets. The trial sequence
   intentionally restarts on open; the shared gem/clue ledger never resets. */
const rooms=[
 {art:'r133-sala-1.webp',mx:25.2,my:75.5,mh:35.0,gx:70.3,gy:62.1,gw:31.2,gh:40.3,ax:78.0,ay:77.5,tx:703,ty:195},
 {art:'r133-sala-2.webp',mx:25.2,my:75.5,mh:35.0,gx:70.4,gy:61.9,gw:31.4,gh:37.7,ax:78.0,ay:77.5,tx:704,ty:213},
 {art:'r133-sala-3.webp',mx:25.2,my:75.5,mh:35.0,gx:68.0,gy:60.0,gw:31.4,gh:37.7,ax:78.0,ay:77.5,tx:679,ty:500},
];
const svgNS='http://www.w3.org/2000/svg';
const r133Warm=[...rooms.map(r=>src(r.art)),...guardians.flatMap(g=>[src(g.asset+'.webp'),src(g.asset+'-ritratto.webp'),src('r146-'+g.asset+'-motion.webp')]),src('porta-specchio.webp'),src('sigillo.webp'),new URL('../arena-luce/hd/portale.webp',art).href,new URL('../../r127-gems/luce.webp',art).href].map(url=>{const im=new Image();im.decoding='async';im.src=url;im.decode?.().catch(()=>{});return im;});
function opticalLayer(i,room){
 const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox','0 0 1000 1000');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('r133-rays');
 const defs=document.createElementNS(svgNS,'defs');
 const gradient=document.createElementNS(svgNS,'linearGradient');gradient.id='r133-ray-'+i;gradient.setAttribute('gradientUnits','userSpaceOnUse');gradient.setAttribute('x1',room.mx*10);gradient.setAttribute('y1',(room.my-room.mh*.55)*10);gradient.setAttribute('x2',room.tx);gradient.setAttribute('y2',room.ty);
 for(const [off,color,opacity] of [[0,'#fff6b8',.8],[.44,'#ffd77b',.52],[1,'#fff8d2',.92]]){const stop=document.createElementNS(svgNS,'stop');stop.setAttribute('offset',String(off));stop.setAttribute('stop-color',color);stop.setAttribute('stop-opacity',String(opacity));gradient.append(stop);}defs.append(gradient);
 const blur=document.createElementNS(svgNS,'filter');blur.id='r133-blur-'+i;blur.setAttribute('x','-100%');blur.setAttribute('y','-100%');blur.setAttribute('width','300%');blur.setAttribute('height','300%');const gauss=document.createElementNS(svgNS,'feGaussianBlur');gauss.setAttribute('stdDeviation','3.8');blur.append(gauss);defs.append(blur);svg.append(defs);
 const mirrorX=room.mx*10,mirrorY=(room.my-room.mh*.55)*10;
 const path=(cl,d,stroke,w)=>{const a=document.createElementNS(svgNS,'path');a.setAttribute('class',cl);a.setAttribute('d',d);a.setAttribute('stroke',stroke);a.setAttribute('stroke-width',String(w));a.setAttribute('fill','none');a.setAttribute('stroke-linecap','round');svg.append(a);return a;};
 const incoming='M70 310 L'+mirrorX+' '+mirrorY;
 path('r133-incoming-halo',incoming,'#ffe8a6',15).setAttribute('filter','url(#r133-blur-'+i+')');path('r133-incoming-core',incoming,'#fff2bb',2.2);
 const start='M'+mirrorX+' '+mirrorY+' L'+mirrorX+' '+mirrorY;
 const halo=path('r133-outgoing-halo',start,'url(#r133-ray-'+i+')',24);halo.setAttribute('filter','url(#r133-blur-'+i+')');
 const core=path('r133-outgoing-core',start,'#fff7d2',3.2);
 const receiver=document.createElementNS(svgNS,'circle');receiver.setAttribute('class','r133-receiver');receiver.setAttribute('cx',room.tx);receiver.setAttribute('cy',room.ty);receiver.setAttribute('r','10');receiver.setAttribute('fill','#fff1a8');receiver.setAttribute('filter','url(#r133-blur-'+i+')');svg.append(receiver);
 function sweep(t){const eased=t*t*(3-2*t),fromX=mirrorX+60,fromY=mirrorY-190,x=fromX+(room.tx-fromX)*eased,y=fromY+(room.ty-fromY)*eased,d='M'+mirrorX+' '+mirrorY+' L'+x+' '+y;halo.setAttribute('d',d);core.setAttribute('d',d);svg.style.setProperty('--beam-opacity',String(Math.min(1,t*3)));if(t>=1)svg.dataset.aligned='true';}
 return {svg,sweep};
}
function open({onClose}={}){
 if(!root||view)return false;
 replay=false;state=read();pending=null;
 const persisted=window.EclissiAnelloCripta?.read?.();
 if(state.cleared===3||persisted?.fragments?.luce===true||persisted?.clues?.['anello-indizio-luce']===true)state={cleared:3,shown:3,reward:true};
 else state={...state,shown:Math.max(1,state.shown)};
 let frame=null,reflow=null;
 function misura(d){
  try{
   frame=window.frameElement;
   const hud=frame?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!frame||!hud)return;
   frame.dataset.internoImmersivo='specchi';
   const sync=()=>d.style.setProperty('--specchi-hud',Math.max(0,hud.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');
   reflow=new ResizeObserver(sync);reflow.observe(hud);reflow.observe(frame);sync();
  }catch{}
 }
 function libera(){reflow?.disconnect();if(frame?.dataset.internoImmersivo==='specchi')delete frame.dataset.internoImmersivo;}
 const d=node('dialog','specchi-room luce-specchi-2040 r133-specchi');d.setAttribute('aria-label',title);d.id='casa-degli-specchi';
 const scenic=node('div','specchi-world r133-world');
 const plate=node('div','r133-plate');scenic.append(plate);
 const actorNodes=[];
 const gateSrc=new URL('../arena-luce/hd/portale.webp',art).href;
 const gemSrc=new URL('../../r127-gems/luce.webp',art).href;
 for(let i=0;i<rooms.length;i++){
  const r=rooms[i],person=guardians[i],stage=node('section','r133-stage');stage.dataset.room=String(i+1);stage.setAttribute('aria-label','Sala '+(i+1));stage.hidden=i!==0;
  const background=aImg(src(r.art),'r133-background');stage.append(background);
  for(const [k,v] of Object.entries(r)){if(typeof v==='number'&&!['tx','ty'].includes(k))stage.style.setProperty('--'+k,v+'%');}
  const mirror=node('div','r133-mirror');mirror.setAttribute('aria-hidden','true');const rotor=node('div','r133-rotor');
  rotor.append(aImg(src('porta-specchio.webp'),'r133-mirror-front'),aImg(src('porta-specchio.webp'),'r133-mirror-back'));mirror.append(rotor);stage.append(mirror);
  const optics=opticalLayer(i,r);stage.append(optics.svg);
  let gate=null;
  if(i<2){
   gate=button('r133-gate','Passaggio alla sala '+(i+2));gate.disabled=true;gate.dataset.closed='true';
   const wings=node('span','r133-gate-wings');
   for(const side of ['left','right']){
    const wing=node('span','r133-gate-wing r133-'+side),film=node('span','r133-gate-film');film.style.backgroundImage='url("'+gateSrc+'")';
    wing.append(film);wings.append(wing);
   }
   gate.append(wings);stage.append(gate);
   const lock=node('span','r133-optical-lock');lock.setAttribute('aria-hidden','true');lock.style.setProperty('--lock-x',r.tx/10+'%');lock.style.setProperty('--lock-y',r.ty/10+'%');lock.style.backgroundImage='url("'+gateSrc+'")';stage.append(lock);
  }
  const stand=node('span','r133-shadow');stage.append(stand);
  const actor=button('r133-guardian',person.title);actor.dataset.guardian=person.asset;const personArt=aImg(src(person.asset+'.webp'),'r133-person-art');
  const pose=node('span','r143-pose');pose.setAttribute('aria-hidden','true');const poseUrl=src('r146-'+person.asset+'-motion.webp');pose.style.backgroundImage='url("'+poseUrl+'")';actor.append(personArt,pose);stage.append(actor);
  const loaded=r133Warm.find(im=>im.src===poseUrl);const ready=()=>{if(actor.isConnected||!done)actor.dataset.r143Motion='ready';};
  if(loaded?.complete&&loaded.naturalWidth===2080&&loaded.naturalHeight===2850)actor.dataset.r143Motion='ready';else loaded?.decode().then(()=>{if(loaded.naturalWidth===2080&&loaded.naturalHeight===2850)ready();}).catch(()=>{});
  let treasure=null,gem=null,clue=null,gemButton=null,clueButton=null;
  if(i===2){
   treasure=node('div','r133-treasures');treasure.setAttribute('aria-label','Gemma e indizio posati sull’altare');
   gem=aImg(gemSrc,'r133-gem');gem.alt='Gemma di Luce';
   clue=window.EclissiAnelloCripta?.clueImage('luce','r133-clue')||aImg(src('sigillo.webp'),'r133-clue');clue.alt='Indizio 2 · Fuoco';
   gemButton=button('r143-reward r143-gem-button','Raccogli la gemma di Luce');gemButton.dataset.reward='fragment';gemButton.append(gem);
   clueButton=button('r143-reward r143-clue-button','Raccogli l’indizio 2 · Fuoco');clueButton.dataset.reward='clue';clueButton.append(clue);
   treasure.hidden=true;treasure.append(gemButton,clueButton);stage.append(treasure);
  }
  plate.append(stage);actorNodes.push({stage,actor,rotor,optics,gate,gem,clue,treasure,gemButton,clueButton});
 }
 const heading=node('h2','specchi-title',title);
 const exit=button('specchi-exit eclissi-room-return','Torna alla città');exit.title='Torna alla città';
 exit.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 const out=node('p','specchi-status');out.setAttribute('role','status');
 const card=node('section','fa-speech specchi-vignetta');card.hidden=true;card.setAttribute('aria-label','Incontro con il custode');
 const portrait=node('img','fa-speech-portrait');portrait.alt='';
 const copy=node('div','fa-speech-copy'),name=node('h3'),quote=node('p','fa-quote');
 const fight=button('specchi-key','Affronta il custode','Sfida');copy.append(name,quote,fight);card.append(portrait,copy);
 const next=button('specchi-key r133-next','Avanza nella sala successiva','Avanza');next.hidden=true;
 const prizes=node('section','specchi-premio');prizes.hidden=true;prizes.setAttribute('aria-label','Reperti dell’altare');
 const receipt=node('p','specchi-ricevuta');receipt.setAttribute('role','status');
 const repeat=button('specchi-key r143-repeat','Ripeti il percorso di prova','Ripeti prova');repeat.hidden=true;
 const review=button('specchi-key r146-review','Rivedi la comparsa di gemma e indizio','Rivedi premi');review.hidden=true;
 prizes.append(receipt,review,repeat);
 d.append(scenic,heading,exit,out,card,next,prizes);document.body.append(d);
 const enteredAt=performance.now();
 let done=false,index=Math.min(2,Math.max(0,state.shown-1)),phase=state.reward?'premio':state.cleared>index?'pronto':'attesa',note='',timer=0,raf=0,visualPreview=false,previewGot={gem:false,clue:false};
 const audio=(name,ms,vol)=>window.__eclissiR82Local?.play(d,name,ms/1000,vol);
 function existing(){
  const s=window.EclissiAnelloCripta?.read?.();
  return {gem:s?.fragments?.luce===true,clue:s?.clues?.['anello-indizio-luce']===true};
 }
 function shownReceipts(){return visualPreview?previewGot:existing();}
 function revealPreview(){
  visualPreview=true;previewGot={gem:false,clue:false};phase='premio';
  const t=actorNodes[2].treasure;delete t.dataset.r146Reveal;render();
  // Start the same short reveal at the physical altar, without touching the actual inventory.
  void t.offsetWidth;t.dataset.r146Reveal='true';window.EclissiRewardFx?.play('reveal',{count:2});
 }
 function restoreRoom(){
  for(let i=0;i<actorNodes.length;i++){
   const x=actorNodes[i],lit=i<state.cleared;x.stage.hidden=i!==index;delete x.stage.dataset.motion;
   if(lit){x.stage.dataset.lit='true';x.rotor.style.setProperty('--mirror-turn','56deg');x.optics.sweep(1);if(x.gate)x.gate.dataset.closed='false';}
   else{delete x.stage.dataset.lit;x.rotor.style.setProperty('--mirror-turn','0deg');x.optics.sweep(0);delete x.optics.svg.dataset.aligned;if(x.gate)x.gate.dataset.closed='true';}
  }
 }
 function render(){
  const r=actorNodes[index],person=guardians[index];d.dataset.sala=String(index+1);d.dataset.fase=phase;d.dataset.cleared=String(state.cleared);d.dataset.custode=person.asset;
  if(pending)d.dataset.attesa=pending.attempt;else delete d.dataset.attesa;
  for(let i=0;i<actorNodes.length;i++){
   const x=actorNodes[i];x.actor.disabled=i!==index||!['attesa','dialogo'].includes(phase);
   if(x.gate)x.gate.disabled=i!==index||phase!=='pronto';
   x.stage.inert=i!==index;
  }
  card.hidden=phase!=='dialogo';fight.disabled=phase!=='dialogo'||!!pending;
  if(phase==='dialogo'){name.textContent=person.title;quote.textContent=pending?'Duello in corso…':note||person.line;portrait.src=src(person.asset+'-ritratto.webp');}
  next.hidden=phase!=='pronto';prizes.hidden=!['premio','raccolto'].includes(phase);
  out.hidden=!['attesa','orienta','apertura','transito'].includes(phase);
  out.textContent=note||(phase==='attesa'?'Tocca il custode davanti al passaggio.':phase==='orienta'?'Lo specchio si orienta.':phase==='apertura'?'Il raggio libera il passaggio.':'');
  if(r.treasure){
   const got=shownReceipts(),real=existing(),revealed=state.reward&&['premio','raccolto'].includes(phase),collected=got.gem&&got.clue;d.dataset.r146Preview=String(visualPreview);
   r.treasure.hidden=!revealed;r.gemButton.hidden=got.gem;r.clueButton.hidden=got.clue;
   r.gemButton.disabled=!revealed||got.gem;r.clueButton.disabled=!revealed||got.clue;
   if(revealed){
    receipt.textContent=visualPreview?(collected?'Prova completata · nessun premio duplicato.':'Prova visiva · tocca i reperti sull’altare.'):collected?'Gemma e indizio raccolti.':got.gem?'Raccogli l’indizio sull’altare.':got.clue?'Raccogli la gemma sull’altare.':'Tocca la gemma e l’indizio sull’altare.';
    repeat.hidden=!trial();review.hidden=!trial()||(!visualPreview&&!(real.gem&&real.clue))||visualPreview&&!collected;
   }
   if(collected&&phase==='premio'){phase='raccolto';d.dataset.fase=phase;}
  }
 }
 function beamVictory(){
  if(done||phase!=='dialogo')return;
  state={...state,cleared:index+1};note='';phase='orienta';render();
  const r=actorNodes[index],duration=reduced.matches?90:820,start=performance.now();
  audio('mirror',duration,.62);
  const tick=now=>{
   if(done)return;
   const t=Math.max(0,Math.min(1,(now-start)/duration));r.rotor.style.setProperty('--mirror-turn',(t*t*(3-2*t)*56)+'deg');r.optics.sweep(t);
   if(t<1){raf=requestAnimationFrame(tick);return;}
   r.stage.dataset.lit='true';audio('glass',reduced.matches?120:340,.55);
   if(r.gate){
    phase='apertura';render();
    r.gate.dataset.closed='false';audio('gate',reduced.matches?110:950,.60);
    timer=setTimeout(()=>{if(done)return;phase='pronto';write();render();next.focus({preventScroll:true});},reduced.matches?110:950);
   }else{
    state={...state,reward:true};phase='premio';write();
    if(replay){revealPreview();}else{
     render();const got=existing(),count=Number(!got.gem)+Number(!got.clue);
     if(count){delete r.treasure.dataset.r146Reveal;void r.treasure.offsetWidth;r.treasure.dataset.r146Reveal='true';window.EclissiRewardFx?.play('reveal',{count});}
    }
   }
  };
  raf=requestAnimationFrame(tick);
 }
 function advance(){
  if(done||phase!=='pronto'||index>=2)return;
  phase='transito';render();const old=actorNodes[index].stage,following=actorNodes[index+1].stage,image=following.querySelector('.r133-background');
  const begin=()=>{
   if(done||phase!=='transito')return;
   old.dataset.motion='forward';audio('glass',reduced.matches?90:420,.32);
   timer=setTimeout(()=>{
    if(done)return;old.hidden=true;delete old.dataset.motion;index++;state={...state,shown:index+1};following.hidden=false;following.dataset.motion='arrive';phase='attesa';write();render();exit.focus({preventScroll:true});
    timer=setTimeout(()=>{delete following.dataset.motion;},reduced.matches?80:420);
   },reduced.matches?90:860);
  };
  if(image.complete&&image.naturalWidth>0)begin();
  else image.decode().then(begin).catch(()=>{if(!done){phase='pronto';note='Il passaggio non è pronto: riprova.';render();}});
 }
 for(let i=0;i<actorNodes.length;i++){
  const r=actorNodes[i];r.actor.onclick=()=>{if(done||i!==index||phase!=='attesa')return;phase='dialogo';note='';render();fight.focus({preventScroll:true});};
  if(r.gate)r.gate.onclick=advance;
 }
 next.onclick=advance;
 fight.onclick=()=>{if(done||phase!=='dialogo'||state.cleared!==index)return;beamVictory();};
 function collect(kind){
  if(done||phase!=='premio'||!state.reward||index!==2)return;
  const r=actorNodes[2],isGem=kind==='fragment',before=shownReceipts(),item=isGem?r.gem:r.clue,control=isGem?r.gemButton:r.clueButton;
  if(isGem?before.gem:before.clue)return;control.disabled=true;
  if(visualPreview){
   previewGot={...previewGot,[isGem?'gem':'clue']:true};
   window.EclissiRewardFx?.landmark(control,'img,svg',{preview:true});render();return;
  }
  const earned=window.EclissiAnelloCripta?.collectPart('luce',kind);
  if(!earned?.ok){control.disabled=false;receipt.textContent='Non è stato possibile salvare. Riprova.';return;}
  if(earned.first)window.EclissiRewardFx?.pickup(item,'inventory');
  render();
 }
 actorNodes[2].gemButton.onclick=()=>collect('fragment');actorNodes[2].clueButton.onclick=()=>collect('clue');
 review.onclick=()=>{if(done||performance.now()-enteredAt<550||!state.reward||!trial()||index!==2)return;const real=existing();if(visualPreview||real.gem&&real.clue)revealPreview();};
 repeat.onclick=()=>{if(done||performance.now()-enteredAt<550||!state.reward||!trial())return;replay=true;visualPreview=false;previewGot={gem:false,clue:false};state={cleared:0,shown:1,reward:false};pending=null;index=0;phase='attesa';note='';restoreRoom();render();exit.focus({preventScroll:true});};
 function close(){if(done)return;done=true;clearTimeout(timer);cancelAnimationFrame(raf);window.__eclissiR82Local?.stop(d);view=null;libera();d.close();d.remove();
  delete root.dataset.specchiInterno;root.dataset.scena='citta';root.dispatchEvent(new Event('fulmine:presenza'));onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
 view={render,setMessage:m=>note=m,onVictory:beamVictory};root.dataset.specchiInterno='aperto';root.dataset.scena='specchi';
 d.showModal();misura(d);restoreRoom();render();exit.focus({preventScroll:true});return true;
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||!pending)return;
 const m=e.data;if(m?.type!==received||m.index!==pending.index||m.attempt!==pending.attempt||!['win','loss','cancel'].includes(m.outcome))return;
 pending=null;if(m.outcome==='win'&&m.index===state.cleared+1){view?.setMessage('');view?.onVictory?.();}
 else view?.setMessage(m.outcome==='loss'?'Il custode è ancora qui. Puoi riprovare.':'Il custode attende ancora la sfida.');
 view?.render();
});
window.CasaSpecchiLuce=Object.freeze({open});
})();

/* R80 reward hook */
