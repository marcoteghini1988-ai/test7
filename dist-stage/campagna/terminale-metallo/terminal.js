(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='eclissi.collaudo.metallo.terminal.v1', title='Terminale Merci della Darsena';
const rooms=[
 {name:'Branko',role:'Responsabile della baia di carico',line:'Da qui partono le leghe della Darsena. Ho bloccato l’accesso per proteggere il segreto del terminale. Superami e aprirò il portone blindato.'},
 {name:'Rhea',role:'Operatrice del carroponte magnetico',line:'Quel blocco pesa più di qualunque macchina io abbia mai caricato. Solo il magnete del carroponte può liberare il passaggio. Dimostrami di meritare la strada.'},
 {name:'Darek',role:'Custode del deposito blindato',line:'Tra tutte le merci che sono passate dalla Darsena, una soltanto non compare nei registri. Supera la mia ultima prova e il carroponte ti consegnerà il contenitore.'}
];
const url=n=>new URL('arte/'+n+'.webp',media).href;
const node=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const btn=(cls,label,txt)=>{const a=node('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const img=(cls,name)=>Object.assign(node('img',cls),{src:url(name),alt:'',decoding:'async',loading:'eager',draggable:false});
const saved=()=>{try{const n=JSON.parse(localStorage.getItem(KEY))?.cleared;return Number.isInteger(n)&&n>=0&&n<=3?n:0;}catch{return 0;}};
const save=cleared=>{try{localStorage.setItem(KEY,JSON.stringify({cleared}));}catch{}};
const durations=[1800,3900,4700];
const warm=[];if(new URLSearchParams(location.search).get('c')==='metallo') for(const name of ['sala-1','sala-2','sala-3','custode-1','custode-2','custode-3','ritratto-1','ritratto-2','ritratto-3','anta','magnete','blocco','contenitore-chiuso','contenitore-aperto']){const i=new Image();i.fetchPriority=['sala-1','custode-1','anta'].includes(name)?'high':'low';i.src=url(name);warm.push(i);void i.decode().catch(()=>{});}
let opened=false;
function effects(){
 let ctx;const active=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'&&!document.hidden;}catch{return false;}};
 function play(kind){
  if(!active())return;
  try{
   const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
   ctx??=new A();void ctx.resume().catch(()=>{});
   const t=ctx.currentTime, length=kind==='gem'?.75:kind==='gate'?1.5:2.9;
   const o=ctx.createOscillator(), gain=ctx.createGain(), f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=kind==='gem'?1600:390;
   o.type=kind==='gem'?'sine':'triangle';o.frequency.setValueAtTime(kind==='gem'?470:51,t);o.frequency.exponentialRampToValueAtTime(kind==='gem'?880:98,t+length*.4);o.frequency.exponentialRampToValueAtTime(kind==='gem'?660:38,t+length);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.045,t+.12);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(f).connect(gain).connect(ctx.destination);o.start();o.stop(t+length);
  }catch{}
 }
 return {play,close(){if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});}};
}
function open({onClose}={}){
 if(opened||!root)return false;opened=true;
 let cleared=saved(),index=Math.min(cleared,2),busy=false,story=false,closed=false,held=false,wait=0,token=0;
 const d=node('dialog','term-scene');d.id='terminale-metallo';d.setAttribute('aria-label',title);
 const world=node('div','term-world'), scene=node('div','term-canvas'), base=img('term-base','sala-'+(index+1));
 const actor=btn('term-actor','Parla con il custode'), person=img('term-person','custode-'+(index+1));actor.append(person);
 const gate=node('div','term-gate'), back=node('div','term-gate-back'), left=img('term-gate-leaf left','anta'),right=img('term-gate-leaf right','anta');gate.append(back,left,right);
 const crane=node('div','term-crane'), cable=node('div','term-cable'), magnet=img('term-magnet','magnete');crane.append(cable,magnet);
 const block=img('term-block','blocco');
 const container=btn('term-container','Apri il contenitore');const cargo=img('term-cargo','contenitore-chiuso');container.append(cargo);
 const path=btn('term-forward','Passa alla stanza successiva');
 scene.append(base,gate,actor,block,crane,container,path);world.append(scene);
 const top=node('header','term-top'),heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading);
 const speechBox=node('section','fa-speech term-speech'), portrait=img('fa-speech-portrait term-portrait','ritratto-1'), speech=node('div','fa-speech-copy term-copy');speechBox.setAttribute('aria-label','Incontro con il custode');
 const speaker=node('h3'), subtitle=node('small'), quote=node('p','fa-quote');
 const challenge=btn('term-btn','Sfida senza duello nel collaudo','Continua'), dismiss=btn('term-btn term-alt','Chiudi dialogo','Chiudi'), tools=node('div','term-tools');
 tools.append(challenge,dismiss);speech.append(speaker,subtitle,quote,tools);speechBox.append(portrait,speech);
 const prize=node('section','term-prize'), prizeTitle=node('h3','','Gemma Metallo'), hint=node('p','','Un frammento enigmatico accompagna la gemma: l’indizio sull’anello della Cripta.'), claim=btn('term-btn','Raccogli Gemma Metallo e indizio','Raccogli'), closePrize=btn('term-btn term-alt','Chiudi ricompensa','Chiudi'), receipt=node('p','term-receipt');receipt.setAttribute('role','status');
 prize.setAttribute('aria-label','Gemma Metallo e indizio');prize.append(prizeTitle,hint,claim,closePrize,receipt);
 const caption=node('p','term-caption');caption.setAttribute('role','status');
 d.append(world,top,caption,speechBox,prize);document.body.append(d);
 const fx=effects();let observer=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--term-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');observer=new ResizeObserver(resize);observer.observe(hdr);observer.observe(frame);resize();}
 }catch{}
 function render(){
  const done=cleared>index, g=rooms[index], collected=window.EclissiAnelloCripta?.read().fragments.metallo===true;
  d.dataset.room=String(index+1);d.dataset.action=busy?'moving':done?'cleared':'closed';d.dataset.chest=held||collected?'open':'closed';
  base.src=url('sala-'+(index+1));person.src=url('custode-'+(index+1));
  gate.hidden=index!==0;crane.hidden=index===0;block.hidden=index!==1||done;
  container.hidden=index!==2;container.disabled=busy||!done||held;
  cargo.src=url(held||collected?'contenitore-aperto':'contenitore-chiuso');
  actor.hidden=busy||done||story||held;actor.setAttribute('aria-label','Parla con '+g.name);
  path.hidden=busy||!done||index===2;path.setAttribute('aria-label','Entra nella sala '+(index+2));
  speechBox.hidden=!story;prize.hidden=!held;claim.hidden=collected;receipt.textContent=collected?'Gemma Metallo e indizio raccolti.':'';
  caption.hidden=busy||story||held;
  caption.textContent=!done?'Tocca il custode':index===2?'Tocca il contenitore':'Prosegui nel terminale';
 }
 function load(i){index=i;story=false;held=false;busy=false;render();}
 // Ensure the next scene art is decoded before changing the displayed room.
 async function nextRoom(){if(busy||cleared<=index||index>=2)return;const next=index+1;busy=true;const picture=new Image();picture.src=url('sala-'+(next+1));const npc=new Image();npc.src=url('custode-'+(next+1));try{await Promise.all([picture.decode(),npc.decode()]);}catch{}if(closed)return;load(next);actor.focus({preventScroll:true});}
 actor.onclick=()=>{if(busy||story||cleared>index)return;story=true;const g=rooms[index];speaker.textContent=g.name;subtitle.textContent=g.role;quote.textContent=g.line;portrait.src=url('ritratto-'+(index+1));render();challenge.focus({preventScroll:true});};
 dismiss.onclick=()=>{story=false;render();actor.focus({preventScroll:true});};
 challenge.onclick=()=>{
  if(!story||busy||cleared!==index)return;
  // In collaudo soltanto. Il futuro esito del duello chiama questa transizione, non assegna premi direttamente.
  story=false;busy=true;render();fx.play(index===0?'gate':'crane');
  const current=++token;
  wait=setTimeout(()=>{if(closed||current!==token)return;cleared=index+1;save(cleared);busy=false;render();(index===2?container:path).focus({preventScroll:true});},reduce.matches?80:durations[index]);
 };
 path.onclick=()=>void nextRoom();
 container.onclick=()=>{if(index!==2||cleared!==3||busy)return;held=true;fx.play('gem');render();(claim.hidden?closePrize:claim).focus({preventScroll:true});};
 claim.onclick=()=>{if(cleared!==3||!held)return;const earned=window.EclissiAnelloCripta?.collect('metallo');if(earned?.first)fx.play('gem');render();closePrize.focus({preventScroll:true});};
 closePrize.onclick=()=>{held=false;render();container.focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);observer?.disconnect();fx.close();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(held)closePrize.click();else if(story)dismiss.click();else close();});
 d.showModal();load(index);exit.focus({preventScroll:true});return true;
}
window.TerminaleMetallo=Object.freeze({open});
})();
