(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const key='eclissi.collaudo.fuoco.braciere.v1', title='Braciere delle Sette Fiamme', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const guardians=[
 {name:'Aren',role:'Custode delle Braci',line:'Le braci conservano la memoria della nostra città. Prima di avvicinarti al grande braciere, dovrai superare la mia prova.'},
 {name:'Calda',role:'Custode delle Fucine',line:'La forgia non insegna soltanto la forza. Dimostrami che sai dominare il calore senza lasciarti dominare.'},
 {name:'Teren',role:'Custode del Braciere',line:'Tre custodi, una fiamma. Se mi superi, il braciere ti mostrerà il reperto che proteggiamo da generazioni.'}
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
 const won=read();
 let active=-1,phase='hall',busy=false,closed=false,wait=0,dialogue=false,held=false;
 const d=node('dialog','braciere-scene');d.id='braciere-della-soglia';d.setAttribute('aria-label',title);
 const world=node('div','braciere-world'),canvas=node('div','braciere-canvas'), base=img('braciere-fondo','sala'), secret=img('braciere-fondo braciere-segreta','segreta');
 const gate=node('div','braciere-porta');gate.append(node('div','braciere-porta-interno'),node('div','braciere-anta sinistra'),node('div','braciere-anta destra'));
 const shadows=[],actors=[];
 guardians.forEach((g,i)=>{
  const s=btn('braciere-ombra','Parla con il custode '+(i+1));s.dataset.i=i;s.append(img('braciere-silhouette','custode-'+(i+1)));shadows.push(s);
  const a=btn('braciere-custode','Parla con '+g.name);a.dataset.i=i;a.append(img('braciere-figura','custode-'+(i+1)));actors.push(a);
 });
 const entry=btn('braciere-varco','Avvicinati al braciere');
 const altar=btn('braciere-altare','Esamina gemma e indizio');altar.append(img('braciere-altare-gemma','reperto'));
 canvas.append(base,gate,...shadows,...actors,entry,secret,altar);world.append(canvas);
 const top=node('header','braciere-top'),heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading);
 const dialogueBox=node('section','fa-speech braciere-vignetta');dialogueBox.setAttribute('aria-label','Incontro con il custode');
 const portrait=img('fa-speech-portrait braciere-ritratto','ritratto-1'), speech=node('div','fa-speech-copy braciere-testo');
 const speaker=node('h3'),role=node('small'),line=node('p','fa-quote');
 const challenge=btn('braciere-btn','Sfida il custode senza duello nel collaudo','Sfida'),dismiss=btn('braciere-btn braciere-alt','Chiudi dialogo','Chiudi');
 const opts=node('div','braciere-opzioni');opts.append(challenge,dismiss);speech.append(speaker,role,line,opts);dialogueBox.append(portrait,speech);
 const prize=node('section','braciere-premio');prize.setAttribute('aria-label','Gemma Fuoco e indizio');
 const prizeTitle=node('h3','','Gemma Fuoco'),hint=node('p','','Un indizio inciso sul reperto accompagna la gemma.');
 const claim=btn('braciere-btn','Raccogli Gemma Fuoco e indizio','Raccogli'),closePrize=btn('braciere-btn braciere-alt','Chiudi ricompensa','Chiudi'),receipt=node('p','braciere-ricevuta');receipt.setAttribute('role','status');
 prize.append(img('braciere-reperto','reperto'),prizeTitle,hint,claim,closePrize,receipt);
 d.append(world,top,dialogueBox,prize);document.body.append(d);
 let hudObserver=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--braciere-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudObserver=new ResizeObserver(resize);hudObserver.observe(hdr);hudObserver.observe(frame);resize();}
 }catch{}
 const fx=audio();
 function render(){
  d.dataset.fase=phase;d.dataset.vinti=String(won.size);d.dataset.incontro=busy?'movimento':dialogue?'dialogo':'libero';
  base.hidden=phase==='secret';secret.hidden=phase!=='secret';gate.hidden=true;
  gate.classList.toggle('aperta',won.size===3&&!busy);
  shadows.forEach((s,i)=>{s.hidden=phase!=='hall'||won.has(i)||i!==won.size;s.disabled=busy||dialogue||held;s.classList.toggle('distacco',active===i&&(busy||dialogue));s.classList.toggle('vinta',won.has(i));});
  actors.forEach((a,i)=>{a.hidden=phase!=='hall'||won.has(i)||(active!==i&&i!==won.size);a.classList.toggle('comparsa',busy&&active===i);a.disabled=busy||dialogue;const pic=a.firstElementChild,pose=(!a.hidden&&!reduce.matches&&!document.hidden)?new URL('../../npc-custodi-r7/fuoco-'+(i+1)+'.webp',url('custode-1')).href:null;const next=pose||url('custode-'+(i+1));if(pic.src!==next)pic.src=next;});
  entry.hidden=phase!=='hall'||won.size!==3||busy;
  altar.hidden=phase!=='secret'||held;
  dialogueBox.hidden=!dialogue;prize.hidden=!held;
  const collected=window.EclissiAnelloCripta?.read().fragments.fuoco===true;
  claim.hidden=collected;receipt.textContent=collected?'Gemma Fuoco e indizio raccolti.':'';
 }
 function talk(i){
  if(closed||busy||dialogue||won.has(i)||phase!=='hall')return;
  active=i;dialogue=true;const g=guardians[i];speaker.textContent=g.name;role.textContent=g.role;line.textContent=g.line;portrait.src=url('ritratto-'+(i+1));render();challenge.focus({preventScroll:true});
 }
 shadows.forEach((s,i)=>s.onclick=()=>{if(busy||dialogue||won.has(i)||phase!=='hall')return;active=i;busy=true;fx.play('shadow');render();wait=setTimeout(()=>{if(closed)return;busy=false;talk(i);},reduce.matches?55:950);});
 actors.forEach((a,i)=>a.onclick=()=>{if(i===won.size)talk(i)});
 dismiss.onclick=()=>{dialogue=false;active=-1;render();};
 challenge.onclick=()=>{if(!dialogue||active<0||won.has(active))return;const i=active;dialogue=false;busy=true;fx.play('shadow');shadows[i].classList.add('svanisce');actors[i].classList.add('svanisce');render();
  wait=setTimeout(()=>{if(closed)return;won.add(i);persist(won);active=-1;busy=won.size===3;render();
    if(won.size===3){fx.play('wall');requestAnimationFrame(()=>{if(closed)return;gate.classList.add('apertura');wait=setTimeout(()=>{if(closed)return;busy=false;render();entry.focus({preventScroll:true});},reduce.matches?60:1800);});}
  },reduce.matches?65:740);
 };
 entry.onclick=()=>{if(won.size!==3||busy)return;phase='secret';fx.play('gem');render();altar.focus({preventScroll:true});};
 altar.onclick=()=>{held=true;render();(claim.hidden?closePrize:claim).focus({preventScroll:true});};
 claim.onclick=()=>{if(!held||won.size!==3)return;const earned=window.EclissiAnelloCripta?.collect('fuoco');if(earned)fx.play('gem');render();closePrize.focus({preventScroll:true});};
 closePrize.onclick=()=>{held=false;render();altar.focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);hudObserver?.disconnect();fx.end();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(held)closePrize.click();else if(dialogue)dismiss.click();else close();});
 d.showModal();render();exit.focus({preventScroll:true});return true;
}
window.FuocoBraciere=Object.freeze({open});
})();
