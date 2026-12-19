(()=>{
'use strict';
const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const officialBackdrop=new URL('../art/interno-arena.webp',base).href;
const preload=new Image();preload.src=officialBackdrop;
const plans=[
 {id:'boss',tier:'Boss',name:'Soreno Nerqavol',note:'Guaritore di Flotta · Macchina Madre Voltillery',action:'Sfida il boss'},
 // The native Fulmine mapping [9,8,7,5,3,6,4,2,1] defines sectors 1/5/9.
 // These are repeat encounters with existing opponents, not new PvP or loot.
 {id:9,tier:'Facile',name:'Ufficiale del reattore',note:'Settore 1 · Fulmine',action:'Inizia la rivincita'},
 {id:3,tier:'Media',name:'Tecnico del sacrificio',note:'Settore 5 · Fulmine',action:'Inizia la rivincita'},
 {id:1,tier:'Difficile',name:'Juqelvessa',note:'Settore 9 · Fulmine',action:'Inizia la rivincita'},
];
let dialog=null;
const create=(name,cls,value)=>{const n=document.createElement(name);n.className=cls||'';if(value)n.textContent=value;return n;};
const button=(cls,label,text)=>{const b=create('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b;};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function open({progress,challenge,trial,onClose}={}){
 if(dialog?.isConnected||typeof progress!=='function'||typeof challenge!=='function')return false;
 const el=create('dialog','fa-room');el.setAttribute('aria-label','Arena di Voltillery');
 dialog=el;
 const viewport=create('div','fa-panorama');
 viewport.tabIndex=0;
 viewport.setAttribute('aria-label','Interno dell’Arena di Fulmine. Scorri a destra e sinistra per guardarti intorno.');
 const image=Object.assign(create('img','fa-backdrop'),{src:officialBackdrop,alt:'',decoding:'sync',draggable:false});
 viewport.append(image);el.append(viewport);
 const exit=button('fa-exit','Torna a Città Fulmine');
 exit.title='Torna a Città Fulmine';
 exit.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 const header=create('div','fa-sign');
 header.append(create('p','','Città Fulmine'),create('h2','','Arena di Voltillery'));
 el.append(header,exit);
 const roster=create('div','fa-rostrum');
 const nav=create('nav','fa-choices');nav.setAttribute('aria-label','Sfide dell’arena');
 const subjects=plans.map((p,i)=>{
  const b=button('fa-choice jade-key',p.tier,p.tier);b.onclick=()=>select(i);nav.append(b);return b;
 });
 const opponent=create('h3','fa-name');
 const detail=create('p','fa-detail');
 const status=create('p','fa-status');status.setAttribute('role','status');
 const infoBtn=button('fa-info jade-key','Regole dell’Arena','Info');
 const action=button('fa-action jade-key','Sfida il boss','Sfida il boss');
 const commands=create('div','fa-commands');commands.append(infoBtn,action);
 roster.append(nav,opponent,detail,status,commands);el.append(roster);
 const info=create('section','fa-rules');info.hidden=true;info.setAttribute('aria-label','Regole dell’Arena di Fulmine');
 const rulesClose=button('fa-rules-close jade-key','Chiudi le regole','Chiudi');
 info.append(
  create('h3','','Sfide di Fulmine'),
  create('p','','Per sfidare Soreno Nerqavol occorrono 9 vittorie distinte a Città Fulmine.'),
  create('p','','Dopo aver sconfitto il boss si aprono tre rivincite contro avversari di Fulmine. Le sfide usano i mazzi e la battaglia del gioco.'),
  create('p','','Il sistema dedicato di ricompense dell’arena, risorsa Fulmine e crediti normali, non è ancora attivo. I risultati restano quelli delle normali battaglie della campagna.'),
  rulesClose
 );
 el.append(info);
 let chosen=0,ended=false,drag=null,offset=0,fired=0;
 function current(){return progress()||{};}
 function trialEligible(p,s){
  return s.tryout===true&&s.crossCity===true&&typeof trial==='function'&&(p.id==='boss'?s.tryBoss===true:s.available?.includes(p.id));
 }
 function eligible(p,s){
  if(s.crossCity!==true)return false;
  if(p.id==='boss')return s.bossAvailable===true&&s.won===9;
  return s.bossDefeated===true&&Array.isArray(s.available)&&s.available.includes(p.id);
 }
 function refresh(){
  if(ended)return;
  const s=current();
  if(s.bossDefeated!==true&&s.tryout!==true&&chosen!==0)chosen=0;
  const active=plans[chosen];
  el.dataset.postBoss=String(s.bossDefeated===true||s.tryout===true);
  subjects.forEach((b,i)=>{
   b.hidden=i!==0&&s.bossDefeated!==true&&s.tryout!==true;
   b.setAttribute('aria-pressed',String(chosen===i));
  });
  const won=clamp(Number(s.won)||0,0,9),can=eligible(active,s);
  opponent.textContent=active.name;
  detail.textContent=active.note;
  const allowTrial=!can&&trialEligible(active,s);
  const label=allowTrial?(active.id==='boss'?'Prova il boss':'Prova la sfida'):active.id==='boss'&&s.bossDefeated===true?'Riaffronta il boss':active.action;
  action.textContent=label;action.setAttribute('aria-label',label);action.disabled=!can&&!allowTrial;
  const desc=s.crossCity!==true?'Entra dalla mappa del gioco per giocare una battaglia.':active.id==='boss'?
    (!can?won+'/9 vittorie a Fulmine · La sfida del boss è ancora chiusa.':s.bossDefeated?'Boss sconfitto · Rivincita disponibile.':'9/9 vittorie a Fulmine · Varco aperto.'):
    (can?'Rivincita di campagna · Premi dedicati dell’arena in preparazione.':'Rivincita non ancora disponibile.');
  status.textContent=allowTrial?(active.id==='boss'?won+'/9 vittorie · ':'')+'Solo prova: senza premi né progressi.':desc;el.dataset.opponent=String(active.id);roster.dataset.locked=String(!can&&!allowTrial);
 }
 function select(index){
  if(index<0||index>=plans.length||index!==0&&current().bossDefeated!==true&&current().tryout!==true)return;
  chosen=index;refresh();
 }
 function displayRules(on){
  info.hidden=!on;roster.inert=on;viewport.inert=on;
  if(on)rulesClose.focus({preventScroll:true});else infoBtn.focus({preventScroll:true});
 }
 function close(){
  if(ended)return;ended=true;el.close();el.remove();dialog=null;
  app.removeEventListener('fulmine:arena-progress',refresh);
  delete app.dataset.arenaInterno;app.dispatchEvent(new Event('fulmine:presenza'));
  if(typeof onClose==='function')onClose();
 }
 action.onclick=()=>{
  const plan=plans[chosen],now=Date.now(),s=current(),valid=eligible(plan,s);
  if((!valid&&!trialEligible(plan,s))||now-fired<750)return;
  fired=now;if(valid)challenge(plan.id);else trial(plan.id);
 };
 infoBtn.onclick=()=>displayRules(true);rulesClose.onclick=()=>displayRules(false);exit.onclick=close;
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();info.hidden?close():displayRules(false);}});
 el.addEventListener('cancel',e=>{e.preventDefault();info.hidden?close():displayRules(false);});
 const slide=v=>{offset=clamp(v,-1,1);el.style.setProperty('--fa-vista',offset.toFixed(3));};
 viewport.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,base:offset};viewport.setPointerCapture?.(e.pointerId);});
 viewport.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id)slide(drag.base+(e.clientX-drag.x)/Math.max(1,viewport.clientWidth)*2.5);});
 const stop=e=>{if(e.pointerId===drag?.id)drag=null;};
 viewport.addEventListener('pointerup',stop);viewport.addEventListener('pointercancel',stop);viewport.addEventListener('lostpointercapture',stop);
 viewport.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(offset+(e.key==='ArrowLeft'?-.20:.20));}});
 nav.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||current().bossDefeated!==true&&current().tryout!==true)return;
  e.preventDefault();select((chosen+plans.length+(e.key==='ArrowLeft'?-1:1))%plans.length);subjects[chosen].focus();
 });
 document.body.append(el);el.showModal();
 app.dataset.arenaInterno='aperto';app.dispatchEvent(new Event('fulmine:presenza'));
 app.addEventListener('fulmine:arena-progress',refresh);refresh();
 viewport.focus({preventScroll:true});
 return true;
}
window.FulmineArena=Object.freeze({open});
})();
