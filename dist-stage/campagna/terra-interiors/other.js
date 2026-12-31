/* R84 regional physical contacts */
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

(()=>{'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),reduced=matchMedia('(prefers-reduced-motion: reduce)'),key='eclissi.collaudo.terra.frammento-quarto.v1',alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ',max=[1,3,5];
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL('art/'+name+'.webp',base).href,alt:'',draggable:false,decoding:'async'});
const button=(txt,fn,cls='jade-key tr-btn',label=txt)=>{const a=mk('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);a.onclick=fn;return a};
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const exitIcon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
const warm=[];if(new URLSearchParams(location.search).get('c')==='terra')for(const name of ['gallery1','gallery2','gallery3','r184-gallery3-clear','r184-gallery-recess','r184-plinth','gallery1-open','gallery2-open','r229-gallery-corridor-1','r229-gallery-corridor-2','custode-1','custode-2','custode-3','gemma-terra','r163-salvageTop','r184-upper-open','r229-upper-open-with-bases','r184-lower-cage','r184-upper-cage-open','r184-upper-grille-left','r184-upper-grille-right','r184-lower-cage-open','r184-lower-grille-left','r184-lower-grille-right','shaft','gabbia','baule','baule-aperto','frammento-speciale']){let i=art(name);i.fetchPriority=['gallery1','r163-salvageTop','r184-upper-open'].includes(name)?'high':'low';warm.push(i);void i.decode().catch(()=>{});}
let openRoom=false;function shell(id,title,onClose){
 if(openRoom)return null;openRoom=true;
 const d=mk('dialog','terra-room');d.id=id;d.setAttribute('aria-label',title);
 const world=mk('div','tr-world'),frame=mk('div','tr-frame'),header=mk('header','tr-header'),exit=button('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=exitIcon;header.append(exit,mk('h2','',title));
 const status=mk('p','tr-status');status.setAttribute('role','status');
 const panel=mk('section','tr-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');world.append(frame);d.append(world,header,status,panel);
 const jobs=[];let closed=false,lockExit=false,ctx;
 function fx(kind){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;let A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx??=new A();void ctx.resume().catch(()=>{});let t=ctx.currentTime,g=ctx.createGain(),o=ctx.createOscillator(),l=kind==='lift'?1.5:.6;o.type=kind==='gem'?'sine':'triangle';o.frequency.setValueAtTime(kind==='gem'?430:72,t);o.frequency.exponentialRampToValueAtTime(kind==='gem'?720:33,t+l);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.07,t+.1);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(ctx.destination);o.start();o.stop(t+l)}catch{}}
 function close(){if(lockExit||closed)return;if(!panel.hidden){hide();return;}closed=true;jobs.forEach(clearTimeout);obs?.disconnect();ctx?.close().catch(()=>{});d.close();d.remove();openRoom=false;onClose?.();}
 function timeout(cb,ms){const id=setTimeout(()=>{if(!closed)cb()},reduced.matches?30:ms);jobs.push(id);return id;}
 function show(title,description){panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',description));frame.inert=true;exit.disabled=true}
 function hide(){panel.hidden=true;panel.replaceChildren();frame.inert=false;exit.disabled=lockExit}
 function lock(v){lockExit=v;exit.hidden=v;exit.disabled=v}
 let obs;try{const h=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(h&&f){const update=()=>d.style.setProperty('--tr-hud',Math.max(0,h.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');obs=new ResizeObserver(update);obs.observe(h);obs.observe(f);update()}}catch{}
 d.addEventListener('cancel',e=>{e.preventDefault();close()});document.body.append(d);d.showModal();return{d,frame,world,header,exit,status,panel,show,hide,lock,timeout,fx};
}
const guards=[
 {n:'Goran',r:'Custode dell’ingresso',line:'Da qui un tempo partivano i cavatori della vena nera. Supera la mia prova e aprirò il primo varco.'},
 {n:'Mirea',r:'Sondatrice della faglia',line:'Questa galleria non perdona chi perde il controllo. Dimostrami che sei pronto per scendere nel cuore della roccia.'},
 {n:'Aldren',r:'Custode dell’altare',line:'Il segreto appartiene a chi rispetta la pietra. Supera l’ultima prova e potrai raccogliere ciò che custodisco.'}
];
/* R170 physical landmark rewards: independent real object hit targets, official per-part ledger and native inventory flight. */
function r170Pair({city,gemTitle,clueTitle,media,dialog,status,visible,ready,preview,fx,legacyClass='',review=false}){
 const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
 const group=make('div','r170-landmark-pair '+legacyClass);group.setAttribute('aria-label',gemTitle+' e indizio');
 const amount={gem:false,clue:false};
 const gem=make('img','r170-landmark-item r170-gem-item');Object.assign(gem,{src:new URL('../../r127-gems/'+city+'.webp',media).href,alt:gemTitle,decoding:'async',draggable:false});
 const title=window.EclissiAnelloCripta?.rewards?.[city]?.clue?.title||clueTitle;
 const clue=window.EclissiAnelloCripta?.clueImage(city,'r170-landmark-item r170-clue-item');if(!clue)throw Error('Indizio ufficiale non disponibile: '+city);clue.setAttribute('aria-label',title);clue.alt=title;clue.draggable=false;
 const button=(kind,item,label)=>{const a=make('button','r170-landmark-reward r170-'+kind);a.type='button';a.dataset.reward=kind;a.setAttribute('aria-label','Raccogli '+label);a.append(item);return a;};
 const gemButton=button('fragment',gem,gemTitle),clueButton=button('clue',clue,title);group.append(gemButton,clueButton);
 let note='',noteId=0;
 const actual=()=>{const s=window.EclissiAnelloCripta?.read?.();return {gem:s?.fragments?.[city]===true,clue:s?.clues?.['anello-indizio-'+city]===true};};
 const isPreview=()=>false;
 const got=()=>isPreview()?amount:actual();
 function refresh(){
  const show=!!visible(),can=!!ready(),g=got(),real=actual(),both=g.gem&&g.clue;
  group.hidden=!show;gemButton.hidden=!show||g.gem;clueButton.hidden=!show||g.clue;
  gemButton.disabled=!can||gemButton.hidden;clueButton.disabled=!can||clueButton.hidden;
  dialog.dataset.r170Preview=String(isPreview());dialog.dataset.r170Reward=can?(both?'collected':'available'):'waiting';
  if(status){status.hidden=!can;status.textContent=note||(isPreview()?(both?'Prova completata · nessun premio duplicato.':g.gem?'Prova visiva · tocca l’indizio.':g.clue?'Prova visiva · tocca la gemma.':'Prova visiva · tocca i reperti.'):both?gemTitle+' e indizio raccolti.':g.gem?'Tocca l’indizio.':g.clue?'Tocca la gemma.':'Tocca la gemma e l’indizio.');}
 }
 function flash(label){note=label;const n=++noteId;refresh();setTimeout(()=>{if(dialog.isConnected&&n===noteId){note='';refresh();}},1750);}
 function collect(kind){
  const isGem=kind==='fragment',flag=isGem?'gem':'clue',item=isGem?gem:clue,control=isGem?gemButton:clueButton,label=isGem?gemTitle:title;
  if(!dialog.isConnected||!ready()||got()[flag]||control.hidden||control.disabled)return;control.disabled=true;
  if(isPreview()){amount[flag]=true;window.EclissiRewardFx?.landmark(control,'img,svg',{preview:true});flash(label+' · prova visiva');return;}
  const receipt=window.EclissiAnelloCripta?.collectPart(city,kind);
  if(!receipt?.ok){control.disabled=false;flash('Non è stato possibile salvare. Riprova.');return;}
  if(receipt.first&&!window.EclissiRewardFx?.pickup(item,'inventory'))fx?.();
  flash(label+' · nella valigetta');
 }
 gemButton.onclick=()=>collect('fragment');clueButton.onclick=()=>collect('clue');
 function resetPreview(){amount.gem=amount.clue=false;note='';noteId++;refresh();}
 function reveal(){const g=got(),count=Number(!g.gem)+Number(!g.clue);if(!count)return;delete group.dataset.r170Reveal;void group.offsetWidth;group.dataset.r170Reveal='true';window.EclissiRewardFx?.play('reveal',{count});}
 function focus(){(!gemButton.hidden?gemButton:!clueButton.hidden?clueButton:null)?.focus({preventScroll:true});}
 return {group,refresh,resetPreview,reveal,focus};
}
function landmark({onClose}={}){
 const ui=shell('gallerie-vena-nera','Gallerie della vena nera',onClose);if(!ui)return false;
 const {d,frame,status,panel,show,hide,lock,timeout,fx}=ui,K='eclissi.collaudo.terra.galleria.v1';
 const actorDimensions=[[390,870],[342,868],[357,868]];
 let cleared=Math.max(0,Math.min(3,Number(read(K,0))||0)),room=Math.min(cleared,2),busy=false,finalScene=null,finalMoving=false;
 const pair=r170Pair({city:'terra',gemTitle:'Gemma Terra',clueTitle:'Indizio 9 · Gravità',media:base,dialog:d,status,visible:()=>room===2&&(cleared===3||finalMoving),ready:()=>room===2&&cleared===3&&!busy&&panel.hidden,fx:()=>fx('gem'),review:false});
 // R184: the original vault door rolls aside within its actual circular rim;
 // the original plinth is a separate fixed-proportion piece and carries the
 // real reward buttons while moving along the authored rails.
 function buildFinal(bg){
  const recess=mk('div','tr-final-recess'),aperture=art('r184-gallery-recess','tr-final-aperture'),shutter=mk('div','tr-final-shutter'),leaf=mk('div','tr-final-door-leaf'),carriage=mk('div','tr-final-carriage'),plinth=art('r184-plinth','tr-final-plinth');
  const x=.257,y=.352,w=.486,h=.273375;
  const place=(el)=>Object.assign(el.style,{left:100*x+'%',top:100*y+'%',width:100*w+'%',height:100*h+'%'});
  place(recess);place(shutter);leaf.style.backgroundImage='url("'+bg.src+'")';leaf.style.backgroundSize=100/w+'% '+100/h+'%';leaf.style.backgroundPosition=100*x/(1-w)+'% '+100*y/(1-h)+'%';
  recess.append(aperture);shutter.append(leaf);carriage.append(plinth,pair.group);frame.append(recess,carriage,shutter);
  frame.dataset.r184Stage=cleared===3?'open':'locked';pair.group.hidden=cleared!==3;
  finalScene={bg,recess,aperture,shutter,leaf,carriage,plinth};
  if(cleared===3)pair.refresh();
 }
 function render(decodedArrival=null){d.dataset.room=String(room+1);d.dataset.cleared=String(cleared);status.hidden=false;delete frame.dataset.r184Stage;finalScene=null;
  const bg=decodedArrival||art(room===2?'r184-gallery3-clear':'gallery'+(room+1)+(cleared>room&&room<2?'-open':''),'tr-bg');bg.className='tr-bg';frame.replaceChildren(bg);let g=guards[room];if(room===2)buildFinal(bg);
  if(cleared<=room){status.textContent='Il passaggio si libera…';const activeRoom=room;bg.decode().then(()=>{if(!d.isConnected||room!==activeRoom||cleared>room||busy)return;void releasePassage();}).catch(()=>{if(d.isConnected)status.textContent='La sala non è pronta. Rientra.';});}
  else if(room<2){const next=button('',()=>{void traverseGallery()},'tr-passage','Entra nella galleria successiva');frame.append(next);status.textContent='Il passaggio è libero. Tocca il varco.';}
  else {pair.refresh();}
 }
 // R229: genuine walk from the real open threshold along one uninterrupted
 // mineral tunnel. All three plates are registered to the central track and
 // uniformly projected; no anisotropic scaling, blank interval, or instant
 // scene substitution. The next gate exists at its true distance in the
 // authored connector and converges on the exact next official scene.
 async function traverseGallery(){
  if(busy||room>=2||cleared<=room||!panel.hidden)return;
  const from=room,paths=[
   {corridor:'r229-gallery-corridor-1',destination:'gallery2',gate:[[.356,.633],[.356,.513],[.38,.482],[.42,.455],[.50,.447],[.58,.455],[.62,.482],[.644,.513],[.644,.633]],approach:4.7,origin:.56,far:2.86,farOrigin:.525},
   {corridor:'r229-gallery-corridor-2',destination:'r184-gallery3-clear',gate:[[.31,.662],[.31,.455],[.38,.43],[.62,.43],[.69,.455],[.69,.662]],approach:4.0,origin:.56,far:4.12,farOrigin:.562}
  ],path=paths[from],source=frame.querySelector('.tr-bg');
  const get=name=>warm.find(i=>i.src.endsWith('/'+name+'.webp'))||art(name);
  const passage=get(path.corridor),arrival=get(path.destination);
  busy=true;lock(true);frame.inert=true;status.textContent='Attraversi la galleria…';
  try{await Promise.all([source,passage,arrival].map(i=>i.decode()));}
  catch{if(d.isConnected){busy=false;frame.inert=false;lock(false);status.textContent='Il passaggio non è pronto. Riprova.';}return;}
  if(!d.isConnected||room!==from)return;
  function finish(){if(!d.isConnected)return;window.__eclissiR82Local.stop(d,'stairs');delete d.dataset.galleryWalkProgress;delete d.dataset.galleryWalkPhase;delete d.dataset.motion;room=from+1;busy=false;frame.inert=false;lock(false);render(arrival);}
  if(reduced.matches){finish();return;}
  const cv=mk('canvas','tr-gallery-walk');cv.setAttribute('aria-hidden','true');
  frame.append(cv);d.dataset.motion='passaggio';const ctx=cv.getContext('2d',{alpha:false});
  if(!ctx){cv.remove();finish();return;}
  let first=null;const duration=3500,clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);},range=(x,a,b)=>smooth((x-a)/(b-a));
  function size(){const r=cv.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2.1,1200/Math.max(1,r.width),1900/Math.max(1,r.height));const w=Math.round(r.width*ratio),h=Math.round(r.height*ratio);if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h;}}
  function projection(scale,origin){const W=cv.width,H=cv.height;return {x:(1-scale)*W*.5,y:(1-scale)*H*origin,w:W*scale,h:H*scale};}
  function draw(image,scale=1,origin=.5,alpha=1){const p=projection(scale,origin);ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(image,p.x,p.y,p.w,p.h);ctx.restore();}
  function paint(t){
   size();if(!cv.width||!cv.height)return;
   const W=cv.width,H=cv.height;
   if(t<.44){
    const q=smooth(t/.44),zoom=1+(path.approach-1)*q,place=projection(zoom,path.origin),connectorZoom=1+range(t,.22,.44)*.12;
    draw(source,zoom,path.origin);
    // Reveal the actual corridor only inside the open physical doorway. Its
    // polygon grows with the old scene's optical projection as we cross it.
    ctx.save();ctx.beginPath();
    path.gate.forEach(([x,y],i)=>{const a=place.x+x*place.w,b=place.y+y*place.h;i?ctx.lineTo(a,b):ctx.moveTo(a,b);});
    ctx.closePath();ctx.clip();draw(passage,connectorZoom,path.farOrigin,range(t,.15,.37));ctx.restore();
    // At the last instant the nearby jambs and rails slide outside the frame;
    // the same corridor is then the full viewport.
    draw(passage,connectorZoom,path.farOrigin,range(t,.34,.44));
    d.dataset.galleryWalkPhase='threshold';
   }else{
    const q=smooth((t-.44)/.56),zoom=1.12+(path.far-1.12)*q;
    draw(passage,zoom,path.farOrigin);
    // The distant end gate has the predicted size and horizon of the official
    // arrival plate. Blend only over the final aligned physical approach.
    draw(arrival,1,.5,range(t,.82,1));
    d.dataset.galleryWalkPhase=t<.82?'tunnel':'arrival';
   }
   d.dataset.galleryWalkProgress=String(Math.round(t*100));
  }
  paint(0);window.__eclissiR82Local.play(d,'stairs',duration/1000,.37);
  function step(now){if(!d.isConnected||room!==from)return;if(first===null)first=now;const t=clamp((now-first)/duration);paint(t);if(t<1)requestAnimationFrame(step);else finish();}
  requestAnimationFrame(step);
 }
 async function openFinal(){
  if(!finalScene||busy||room!==2||cleared>=3)return;
  busy=true;lock(true);status.textContent='La porta si prepara ad aprirsi…';
  // Decode the exact empty room, real door recess, original pedestal and
  // both physical reward icons before uncovering anything.
  try{await Promise.all([finalScene.bg,finalScene.aperture,finalScene.plinth,...pair.group.querySelectorAll('img')].map(img=>img.decode()));}
  catch{busy=false;lock(false);status.textContent='Il passaggio non è pronto. Riprova.';return;}
  if(!d.isConnected)return;
  frame.querySelector('.tr-actor')?.remove();finalMoving=true;pair.refresh();status.hidden=false;status.textContent='La porta si apre…';
  frame.dataset.r184Stage='opening';window.__eclissiR82Local.play(d,'rock',reduced.matches?.12:1.8,.66);
  timeout(()=>{
   frame.dataset.r184Stage='advance';status.textContent='L’altare avanza lungo le rotaie…';window.__eclissiR82Local.play(d,'trolley',reduced.matches?.12:2.55,.57);
   timeout(()=>{
    cleared=3;save(K,cleared);d.dataset.cleared='3';frame.dataset.r184Stage='open';finalMoving=false;busy=false;lock(false);
    if(!reduced.matches)window.__eclissiR82Local.play(d,'brake',.40,.43);
    pair.refresh();window.EclissiRewardFx?.play('reveal');pair.focus();
   },2450);
  },1800);
 }
 function releasePassage(){if(busy)return;if(room===2){void openFinal();return;}busy=true;d.dataset.motion='apertura';window.__eclissiR82Local.play(d,"rock",reduced.matches?.12:1.6);const open=art('gallery'+(room+1)+'-open','tr-bg tr-opened');frame.append(open);status.textContent='La porta si apre…';timeout(()=>{cleared=Math.max(cleared,room+1);save(K,cleared);delete d.dataset.motion;busy=false;render();},1450);}

 render();return true;
}
let r163SalvageOpening=false;
function salvage({onClose}={}){
 if(openRoom||r163SalvageOpening)return false;
 const saved=read('eclissi.collaudo.terra.pozzo.v1',null),name=saved?.count===5&&saved?.open?'r229-upper-open-with-bases':'r163-salvageTop';
 const pre=warm.find(x=>x.src.endsWith('/'+name+'.webp'));
 if(pre&&(!pre.complete||!pre.naturalWidth)){
  r163SalvageOpening=true;pre.decode().then(()=>{r163SalvageOpening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)salvage({onClose})}).catch(error=>{r163SalvageOpening=false;console.warn('Terra: fondale non disponibile',error);onClose?.()});return true;
 }
 const ui=shell('pozzo-recuperi','Pozzo dei recuperi',onClose);if(!ui)return false;
 const {d,frame,panel,show,hide,lock,timeout,fx,status}=ui,K='eclissi.collaudo.terra.pozzo.v1';
 let s=read(K,null),floor='upper',moving=false,rewards=null,mountGeneration=0,upperLanding=null;const prizePositions=[[29,85.5,25],[65,85.5,25]],gemPoint=[21.7,63.7],approachName='r229-upper-open-with-bases',lowerName='r184-lower-cage';const rewardsActive=()=>floor==='lower'&&!moving&&panel.hidden;
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...alphabet],code='';const vals=crypto.getRandomValues(new Uint32Array(3));for(const v of vals)code+=pool.splice(v%pool.length,1)[0];s={code,count:0,open:false};save(K,s)}
 s.count=Math.max(0,Math.min(5,Number(s.count)||0));s.open=!!s.open&&s.count===5;
 function render(arrivalPlate=null){const generation=++mountGeneration;const previous=Array.from(frame.querySelectorAll('.tr-chest')).map(e=>Number(e.querySelector('canvas')?.dataset.progress??(e.dataset.aperto==='true'?1:0)));d.dataset.floor=floor;if(floor==='upper')rewards?.reset();rewards?.refresh();const bgName=floor==='upper'?(s.open?approachName:'r163-salvageTop'):lowerName,bg=warm.find(x=>x.src.endsWith('/'+bgName+'.webp')&&x.complete&&x.naturalWidth)||art(bgName);bg.className='tr-bg';frame.replaceChildren(bg);lock(floor!=='upper'||moving);
  if(floor==='upper'){for(const [i,n] of max.entries()){const chest=button('',()=>chestInfo(i),'tr-chest','Baule '+(i+1));chest.dataset.chest=i;chest.dataset.aperto=String(s.count>=n);const closed=art('baule'),opened=art('baule-aperto');opened.hidden=s.count<n;closed.hidden=s.count>=n;chest.append(closed,opened);if(s.count>=n)chest.append(mk('strong','tr-letter',s.code[i]));frame.append(chest);window.EclissiRigidChests.attach(chest,'terra',closed.src,opened.src,s.count>=n,chest.querySelector('.tr-letter'),previous[i]);shareLetterBadge(chest,s.count>=n);chest.setAttribute('aria-label','Baule '+(i+1)+(s.count>=n?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'));}
   const gate=button('',()=>s.open?ride('lower'):combination(),'tr-salvagegate',s.open?'Entra nel montacarichi':'Esamina il lucchetto del pozzo');if(!s.open){const pic=mk('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.cssText='position:absolute;width:37%;height:85%;max-width:none;object-fit:contain;pointer-events:none;left:50%;top:50%;transform:translate(-50%,-50%)';gate.append(pic)}frame.append(gate);
   if(s.open)gate.classList.add('tr-cage-entry');
   status.textContent=s.open?'Il montacarichi ti aspetta.':'Lettere raccolte: '+max.filter(t=>s.count>=t).length+' / 3';
  }else{
   const claimed=['trovato','usato'].includes(localStorage.getItem(key));const gem=button('',takeGem,'tr-gem','Raccogli frammento speciale Terra');gem.append(art('frammento-speciale'));gem.hidden=claimed;gem.style.left=gemPoint[0]+'%';gem.style.top=gemPoint[1]+'%';
   const lift=button('',()=>ride('upper'),'tr-returnlift','Torna in superficie con il montacarichi');lift.classList.add('tr-cage-entry');frame.append(gem,lift);import(new URL('../r156-fragment-rewards.mjs',base)).then(({mountFragmentRewards})=>{if(!d.isConnected||generation!==mountGeneration||floor!=='lower')return;rewards=mountFragmentRewards({city:'terra',dialog:d,host:frame,positions:prizePositions,active:rewardsActive});rewards.refresh();}).catch(error=>console.error('R156 terra',error));status.textContent=claimed?'Apri i forzieri oppure risali con il montacarichi.':'Raccogli il frammento e apri i due forzieri.';
  }
  if(arrivalPlate){arrivalPlate.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:12;pointer-events:auto!important;transform:none;opacity:1';arrivalPlate.className='tr-bg tr-r176-arrived';arrivalPlate.setAttribute('aria-hidden','true');frame.append(arrivalPlate);let attempts=0,stable=0;
   const uncover=()=>{if(!d.isConnected||generation!==mountGeneration){arrivalPlate.remove();return;}const actual=floor==='upper'?[...frame.querySelectorAll('.tr-chest canvas[data-frame]')]:[...frame.querySelectorAll('.r156-fragment-chest canvas[data-frame]')];const ready=actual.length===(floor==='upper'?3:2)&&actual.every(c=>c.width>0&&c.height>0&&!c.closest('[hidden]'));if(ready)stable++;else stable=0;if(stable>=2||++attempts>200){arrivalPlate.remove();return;}requestAnimationFrame(uncover);};requestAnimationFrame(uncover);
  }
 }
 function closePanel(){hide();render();}
 function shareLetterSpend(city,i){
  try{return window.EclissiShareKeys?.spend('letter:'+city+':'+(i+1),10)||{ok:false,reason:'unavailable'};}catch{return {ok:false,reason:'unavailable'};}
 }
 function shareLetterBadge(chest,opened){
  let badge=chest.querySelector('.eclissi-share-key-cost');
  if(!badge){
   badge=document.createElement('span');badge.className='eclissi-share-key-cost';badge.setAttribute('aria-hidden','true');
   Object.assign(badge.style,{position:'absolute',bottom:'5%',left:'50%',transform:'translateX(-50%)',zIndex:'6',display:'inline-flex',gap:'3px',alignItems:'center',color:'#f9fff9',font:'bold clamp(11px,2.1vw,17px) system-ui',textShadow:'0 1px 3px #001c23,0 1px 5px #000',pointerEvents:'none',whiteSpace:'nowrap'});
   const icon=new Image();icon.src='/test7/collaudo-gioco/campagna/share-key.webp';icon.alt='';icon.draggable=false;Object.assign(icon.style,{position:'static',width:'clamp(22px,4vw,30px)',height:'clamp(22px,4vw,30px)',objectFit:'contain',transform:'none',margin:'0',filter:'drop-shadow(0 0 2px #dffdf5) drop-shadow(0 1px 2px #001b20)',pointerEvents:'none'});
   badge.append(icon,document.createTextNode('10'));chest.append(badge);
  }
  badge.hidden=opened;badge.style.display=opened?'none':'inline-flex';
 }
 function shareLetterError(r){return r?.reason==='keys'?'Servono 10 chiavi della condivisione.':'Chiavi della condivisione non disponibili. Riprova.';}
 
 function chestInfo(i){
  const n=max[i];if(s.count<n){const next=max.findIndex(t=>s.count<t);if(i!==next){status.textContent='Apri prima il baule '+(next+1)+'.';return;}const payment=shareLetterSpend('terra',i);if(!payment?.ok){status.textContent=shareLetterError(payment);return;}s.count=n;save(K,s);window.EclissiRewardFx?.chestOpen('terra');render();return;}
  show('Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1));panel.append(button('Chiudi',closePanel))
 }
 function combination(){
  if(s.open)return;panel.style.visibility='hidden';show('Lucchetto a combinazione','Scorri le rotelle.');
  void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(panel.hidden||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:d,letters:max.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>!panel.hidden,onCancel:closePanel,onSuccess:()=>{void revealApproach()}})}).catch(e=>{panel.style.removeProperty('visibility');closePanel();console.warn(e)});
 }

 async function revealApproach(){
  if(moving||s.open)return;
  moving=true;lock(true);
  const old=frame.querySelector('.tr-bg'),next=warm.find(x=>x.src.endsWith('/'+approachName+'.webp'))||art(approachName);
  try{
   await Promise.all([old.decode(),next.decode()]);
   if(!d.isConnected)return;
   // The foreground is the same room, not an expendable camera plate. The
   // opened chests and letters stay registered on the three original bases
   // while the actual lift approach is revealed behind them.
   const foreground=[...frame.querySelectorAll('.tr-chest')];
   for(const e of foreground)e.style.zIndex='9';
   next.className='tr-bg tr-r184-approach-arrive';next.style.cssText='z-index:8;opacity:0';
   hide();frame.inert=true;s.open=true;save(K,s);d.dataset.motion='approach';status.textContent='Il passaggio si apre.';frame.append(next);
   const duration=reduced.matches?40:1700,start=performance.now();
   function advance(now){
    if(!d.isConnected)return;const t=Math.min(1,(now-start)/duration),ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    next.style.opacity=String(ease(t));
    if(t<1){requestAnimationFrame(advance);return;}
    next.removeAttribute('style');moving=false;frame.inert=false;delete d.dataset.motion;render();
   }
   window.__eclissiR82Local?.play(d,'gate',duration/1000,.42);requestAnimationFrame(advance);
  }catch(e){if(!d.isConnected)return;moving=false;hide();lock(false);status.textContent='Passaggio non ancora pronto. Riprova.';console.warn('Terra approccio',e);}
 }
 function cageDoor(which){
  // These are registered photo-rendered cutouts from the *same* landing art.
  // The full fixed frame stays in the camera plate, and two independent metal
  // grille leaves travel behind its jambs without stretching or rotating textures.
  const table={upper:{open:[334,860,224,264],leaves:[344,872,103,238,103]},lower:{open:[334,893,177,196],leaves:[339,903,83,177,84]}},g=table[which],root=mk('div','tr-r184-door-layer'),patch=art('r184-'+which+'-cage-open'),left=art('r184-'+which+'-grille-left'),right=art('r184-'+which+'-grille-right'),track=mk('div','tr-r184-door-track');
  const box=(e,x,y,w,h)=>{e.style.left=x/941*100+'%';e.style.top=y/1672*100+'%';e.style.width=w/941*100+'%';e.style.height=h/1672*100+'%'};
  box(patch,...g.open);const [x,y,a,h,b]=g.leaves;box(track,x,y,a+b,h);left.style.width=a/(a+b)*100+'%';left.style.left='0';right.style.width=b/(a+b)*100+'%';right.style.right='0';track.append(left,right);root.append(patch,track);root.dataset.r184Cage=which;
  const set=p=>{p=Math.max(0,Math.min(1,p));root.dataset.r184GatePose=p.toFixed(3);root.style.visibility=p>0?'visible':'hidden';left.style.transform='translateX('+(-100*p)+'%)';right.style.transform='translateX('+(100*p)+'%)'};
  set(0);return {root,set,ready:Promise.all([patch.decode(),left.decode(),right.decode()])};
 }
 async function ride(to){
  if(rewards?.busy()||moving||!s.open||floor===to)return;
  const down=to==='lower',shaft=art('shaft','tr-shaft-r3'),rail=art('shaft','tr-rail-r3'),incomingArt=art(down?lowerName:approachName),sourceArt=frame.querySelector('.tr-bg'),sourceDoor=cageDoor(down?'upper':'lower'),destDoor=cageDoor(down?'lower':'upper');
  // Capture before the native layer becomes inactive; it contains the exact open
  // or closed chest poses, letters and the unclaimed physical fragment/pack.
  const module=import(new URL('../r156-fragment-rewards.mjs',base));moving=true;lock(true);frame.inert=true;
  let departing,incoming;
  try{const m=await module;await Promise.all([sourceArt.decode(),shaft.decode(),rail.decode(),incomingArt.decode(),sourceDoor.ready,destDoor.ready]);
   departing=m.captureRegisteredLanding(sourceArt,frame,down?'.tr-chest canvas,.tr-chest .tr-letter':'.r156-fragment-chest canvas,.r156-fragment-pack img,.tr-gem img',true);
   if(down){upperLanding=departing;const atlases=await m.prepareFragmentRewardArt('terra');const bg=incomingArt,W=bg.naturalWidth,H=bg.naturalHeight,rect=frame.getBoundingClientRect(),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(bg,0,0);
    for(const [i,[x,y,w]] of prizePositions.entries()){const artCanvas=document.createElement('canvas');m.paintFragmentChest(artCanvas,atlases[i],0);const sw=W*w/100,sh=rect.width*w/100*artCanvas.height/artCanvas.width*H/rect.height;g.save();g.shadowColor='#17121388';g.shadowBlur=W*.004;g.shadowOffsetY=H*.002;g.drawImage(artCanvas,W*x/100-sw/2,H*y/100-sh,sw,sh);g.restore();}
    if(!['trovato','usato'].includes(localStorage.getItem(key))){const gemArt=art('frammento-speciale');await gemArt.decode();const r=rect,bw=Math.max(44,r.width*.13),bh=Math.max(44,r.height*.10),sc=Math.min(bw/gemArt.naturalWidth,bh/gemArt.naturalHeight),gw=gemArt.naturalWidth*sc*W/r.width,gh=gemArt.naturalHeight*sc*H/r.height;g.drawImage(gemArt,W*gemPoint[0]/100-gw/2,H*gemPoint[1]/100-gh,gw,gh);}
    cv.dataset.r176Pose='0,0'+(!['trovato','usato'].includes(localStorage.getItem(key))?',img':'');incoming=cv;
   }else{if(!upperLanding)throw Error('Superficie non pronta');incoming=upperLanding;}
  }catch(e){if(d.isConnected){moving=false;frame.inert=false;lock(floor!=='upper');rewards?.refresh();status.textContent='Il montacarichi non è ancora pronto. Riprova.';}return;}
  if(!d.isConnected)return;
  // Independent real camera plates. The native source stays present until the
  // first plate is installed, then all props move with their physical room.
  const layer=mk('div','tr-ride-r3');layer.style.zIndex='11';layer.append(shaft,rail);
  departing.className='tr-bg tr-r176-departing';departing.style.zIndex='9';departing.style.transformOrigin=down?'47.5% 58%':'45% 58%';
  incoming.className='tr-bg tr-arrival-r3';incoming.style.zIndex='10';incoming.style.opacity='0';incoming.style.transform='';incoming.style.transformOrigin=down?'45% 58%':'47.5% 58%';
  sourceDoor.root.style.zIndex='9';sourceDoor.root.style.transformOrigin=departing.style.transformOrigin;destDoor.root.style.zIndex='10';destDoor.root.style.transformOrigin=incoming.style.transformOrigin;destDoor.root.style.opacity='0';frame.append(departing,sourceDoor.root,incoming,destDoor.root,layer);const h=frame.clientHeight;
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ramp=(x,a,b)=>smooth((x-a)/(b-a));
  d.dataset.floor='moving';status.textContent=down?'Discesa nel pozzo…':'Risalita alla superficie…';rewards?.refresh();layer.style.opacity='0';
  let start=null,r84phase='';const duration=reduced.matches?250:8500;
  function tick(now){
   if(!d.isConnected)return;if(start===null)start=now;
   const t=clamp((now-start)/duration),board=ramp(t,.12,.28),depart=ramp(t,.24,.31),arrive=ramp(t,.73,.86),step=ramp(t,.30,.74),exit=ramp(t,.80,.92);
   sourceDoor.set(ramp(t,0,.12));departing.style.transform='scale('+(1+board*.85)+')';sourceDoor.root.style.transform=departing.style.transform;
   if(t>.72){incoming.style.opacity='1';incoming.style.transform='scale('+(1+.70*(1-exit))+')';destDoor.root.style.opacity='1';destDoor.root.style.transform=incoming.style.transform;destDoor.set(1-ramp(t,.90,.995));}
   layer.style.opacity=String(t<.72?depart:1-arrive);
   // Uniform 2.1x camera scale preserves the shaft's real perspective; no vertical stretch.
   // Only the top 59% of the shaft appears under the fixed cage railing; the baked lower railing never enters the moving layer.
   const pos=down?step:1-step;shaft.style.transform='translate3d(0,'+(-.42*h*pos)+'px,0) scale(2.1)';
   const S=window.__eclissiR82Local, ph=t<.12?'cage':t<.30?'board':t<.74?'ride':t<.90?'arrival':'exit';if(ph!==r84phase&&!reduced.matches){r84phase=ph;if(ph==='cage')S.play(d,'gate',duration*.12/1000,.37);else if(ph==='board')S.play(d,'stairs',duration*.24/1000,.30);else if(ph==='ride')S.play(d,'well',duration*.46/1000,.52);else if(ph==='arrival'){S.stop(d,'well');S.play(d,'brake',.45,.46)}else S.play(d,'gate',duration*.10/1000,.30)}d.dataset.rideProgress=String(Math.round(step*100));
   if(t<1){requestAnimationFrame(tick);return;}
   frame.inert=false;floor=to;moving=false;delete d.dataset.rideProgress;render(incoming);
  }
  requestAnimationFrame(tick)
 }
 function takeGem(){if(rewards?.busy()||floor!=='lower'||moving||['trovato','usato'].includes(localStorage.getItem(key)))return;show('Frammento speciale Terra','Apre la serratura speciale della Cassaforte di faglia.');panel.append(art('frammento-speciale','tr-receipt'),button('Raccogli',()=>{localStorage.setItem(key,'trovato');if(!window.EclissiRewardFx?.landmark(panel,'img'))fx('gem');closePanel()}),button('Chiudi',closePanel));window.EclissiRewardFx?.revealLandmark(panel); }
 render();return true;
}
window.TerraLandmark=Object.freeze({open:landmark});window.TerraSalvage=Object.freeze({open:salvage});})();

/* R80 reward hook */
