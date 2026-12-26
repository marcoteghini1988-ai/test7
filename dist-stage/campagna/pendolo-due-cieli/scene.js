(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const key='eclissi.collaudo.gravita.pendolo.v1', title='Pendolo dei due cieli', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const guardians=[
 {name:'Nadir',role:'Custode del Ponte',line:'Sotto questo ponte il cielo è anche terra. Dimostrami di saper mantenere l’equilibrio prima di proseguire.'},
 {name:'Lyra',role:'Custode della Verticale',line:'La gravità non è un vincolo, ma un potere da governare. Dimostrami di saperlo controllare.'},
 {name:'Oris',role:'Custode dei Due Cieli',line:'Tre custodi proteggono la verticale. Supera la mia ultima prova e ti mostrerò il reperto, qui tra le due città.'}
];
const url=n=>new URL('arte/'+n+'.webp',media).href;
const node=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const btn=(cls,label,txt)=>{const a=node('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const img=(cls,name)=>Object.assign(node('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
function read(){try{const a=JSON.parse(localStorage.getItem(key))?.won;return new Set(Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<3):[]);}catch{return new Set();}}
function persist(won){try{localStorage.setItem(key,JSON.stringify({won:[...won]}));}catch{}}
function audio(){
 let ctx; const allowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'&&!document.hidden;}catch{return false;}};
 return {play(type){if(!allowed())return;try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  ctx??=new Audio();void ctx.resume().catch(()=>{});
  const t=ctx.currentTime, duration=type==='wall'?1.65:type==='gem'?.72:.48;
  const gain=ctx.createGain(),o=ctx.createOscillator(),o2=ctx.createOscillator();
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.045,t+.07);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.type='sine';o2.type='triangle';o.frequency.setValueAtTime(type==='gem'?440:72,t);o.frequency.exponentialRampToValueAtTime(type==='gem'?660:38,t+duration);
  o2.frequency.setValueAtTime(type==='gem'?550:96,t);o2.frequency.exponentialRampToValueAtTime(type==='gem'?880:52,t+duration);
  o.connect(gain);o2.connect(gain);gain.connect(ctx.destination);o.start();o2.start();o.stop(t+duration);o2.stop(t+duration);
 }catch{}},end(){if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});}};
}
let opened=false;
function open({onClose}={}){
 if(opened||!root)return false;opened=true;
 let won=read(), replay=false, active=-1, busy=false, closed=false, wait=0, dialogue=false, held=false,
     phase=won.size===3?'open':'raised';
 const d=node('dialog','pendolo-scene pendolo-r10');d.id='pendolo-due-cieli';d.setAttribute('aria-label',title);
 const world=node('div','pendolo-world'),canvas=node('div','pendolo-canvas'), base=img('pendolo-fondo','sala-r10');
 const rods=[node('span','pendolo-rod pendolo-rod-left'),node('span','pendolo-rod pendolo-rod-right')];
 const capsule=node('div','pendolo-capsule');capsule.setAttribute('aria-label','Contrappeso del Pendolo');
 const capTop=node('span','pendolo-shell pendolo-shell-upper'),capBottom=node('span','pendolo-shell pendolo-shell-lower');
 const altar=btn('pendolo-altare','Esamina gemma e indizio');altar.append(img('pendolo-altare-gemma','reperto'),img('pendolo-altare-indizio','indizio-r10'));
 capsule.append(altar,capTop,capBottom);
 const actors=guardians.map((g,i)=>{
  const a=btn('pendolo-custode','Sfida '+g.name);a.dataset.i=i;a.append(img('pendolo-figura','custode-'+(i+1)));return a;
 });
 canvas.append(base,...rods,capsule,...actors);world.append(canvas);
 const top=node('header','pendolo-top'),heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 const replayBtn=btn('pendolo-btn pendolo-replay','Ripeti la prova senza cambiare progressi o ricompense','Ripeti prova');top.append(exit,heading);
 const dialogueBox=node('section','fa-speech pendolo-vignetta');dialogueBox.setAttribute('aria-label','Incontro con il custode');
 const portrait=img('fa-speech-portrait pendolo-ritratto','ritratto-1'), speech=node('div','fa-speech-copy pendolo-testo');
 const speaker=node('h3'),role=node('small'),line=node('p','fa-quote');
 const challenge=btn('pendolo-btn','Sfida il custode senza duello nel collaudo','Sfida'),dismiss=btn('pendolo-btn pendolo-alt','Chiudi dialogo','Chiudi');
 const opts=node('div','pendolo-opzioni');opts.append(challenge,dismiss);speech.append(speaker,role,line,opts);dialogueBox.append(portrait,speech);
 const prize=node('section','pendolo-premio');prize.setAttribute('aria-label','Gemma Gravità e indizio');
 const prizeTitle=node('h3','','Gemma Gravità'),hint=node('p','','Un indizio inciso sulla tavoletta accompagna la gemma.');
 const claim=btn('pendolo-btn','Raccogli Gemma Gravità e indizio','Raccogli'),closePrize=btn('pendolo-btn pendolo-alt','Chiudi ricompensa','Chiudi'),receipt=node('p','pendolo-ricevuta');receipt.setAttribute('role','status');
 const prizeArt=node('div','pendolo-reward-art');prizeArt.append(img('pendolo-reperto','reperto'),img('pendolo-indizio','indizio-r10'));prize.append(prizeArt,prizeTitle,hint,claim,closePrize,receipt);
 d.append(world,top,replayBtn,dialogueBox,prize);document.body.append(d);
 let hudObserver=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--pendolo-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudObserver=new ResizeObserver(resize);hudObserver.observe(hdr);hudObserver.observe(frame);resize();}
 }catch{}
 const fx=audio();
 function collected(){try{return window.EclissiAnelloCripta?.read().fragments.gravita===true;}catch{return false;}}
 function render(){
  d.dataset.fase=phase;d.dataset.vinti=String(won.size);d.dataset.incontro=busy?'movimento':dialogue?'dialogo':'libero';d.dataset.r10Replay=String(replay);
  actors.forEach((a,i)=>{
   a.hidden=false;a.disabled=busy||dialogue||held||won.has(i)||i!==won.size;
   a.dataset.vinto=String(won.has(i));a.dataset.current=String(i===won.size);
   a.setAttribute('aria-label',won.has(i)?guardians[i].name+', prova superata':'Sfida '+guardians[i].name);
   const pic=a.firstElementChild,pose=(false&&!document.hidden)?new URL('../../npc-custodi-r7/gravita-'+(i+1)+'.webp',url('custode-1')).href:null;
   const next=pose||url('custode-'+(i+1));if(pic.src!==next)pic.src=next;
  });
  // The artefact remains in the physical capsule through all phases; the shells occlude it until opened.
  altar.hidden=false;altar.disabled=phase!=='open'||busy||held;
  replayBtn.hidden=won.size===0||busy||dialogue||held;
  dialogueBox.hidden=!dialogue;prize.hidden=!held;
  const owned=collected();claim.hidden=owned||replay;receipt.textContent=replay?'Solo anteprima: i progressi e i premi restano invariati.':owned?'Gemma Gravità e indizio raccolti.':'';
 }
 function talk(i){
  if(closed||busy||dialogue||held||won.has(i)||i!==won.size)return;
  active=i;dialogue=true;const g=guardians[i];speaker.textContent=g.name;role.textContent=g.role;line.textContent=g.line;portrait.src=url('ritratto-'+(i+1));render();challenge.focus({preventScroll:true});
 }
 actors.forEach((a,i)=>a.onclick=()=>talk(i));
 dismiss.onclick=()=>{dialogue=false;active=-1;render();};
 challenge.onclick=()=>{
  if(!dialogue||active!==won.size||won.has(active))return;
  const i=active;dialogue=false;active=-1;won.add(i);if(!replay)persist(won);
  if(won.size<3){render();actors[won.size].focus({preventScroll:true});return;}
  // A continuous real movement: twin rods extend, the capsule docks at the dais, then its bronze cup opens.
  busy=true;phase='descending';fx.play('wall');render();
  wait=setTimeout(()=>{if(closed)return;phase='opening';render();wait=setTimeout(()=>{if(closed)return;phase='open';busy=false;render();altar.focus({preventScroll:true});},reduce.matches?65:1560);},reduce.matches?65:1960);
 };
 replayBtn.onclick=()=>{
  if(held||dialogue||busy||won.size===0)return;
  replay=true;won=new Set();active=-1;phase='raised';busy=true;render();
  wait=setTimeout(()=>{if(closed)return;busy=false;render();actors[0].focus({preventScroll:true});},reduce.matches?55:1720);
 };
 altar.onclick=()=>{if(won.size!==3||phase!=='open'||busy)return;held=true;fx.play('gem');render();(claim.hidden?closePrize:claim).focus({preventScroll:true});};
 claim.onclick=()=>{if(!held||replay||won.size!==3||collected())return;const earned=window.EclissiAnelloCripta?.collect('gravita');if(earned?.first&&!window.EclissiRewardFx?.landmark(prize,'img'))fx.play('gem');render();closePrize.focus({preventScroll:true});};
 closePrize.onclick=()=>{held=false;render();altar.focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);hudObserver?.disconnect();fx.end();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(held)closePrize.click();else if(dialogue)dismiss.click();else close();});
 d.showModal();render();exit.focus({preventScroll:true});return true;
}
window.GravitaLandmark=Object.freeze({open});
})();

/* R80 reward hook */
