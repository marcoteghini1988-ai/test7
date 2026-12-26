(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const key='eclissi.campagna.chiave-cripta.v1';
const elements=Object.freeze(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
// A clue can be earned and tracked before its final narrative and visual are authored.
const rewards=Object.freeze({
 ghiaccio:Object.freeze({fragment:'Gemma Ghiaccio',source:'belvedere-del-prisma',clue:Object.freeze({id:'anello-indizio-ghiaccio',title:'Indizio sull’anello',content:null})}),
 metallo:Object.freeze({fragment:'Gemma Metallo',source:'terminale-merci-darsena',clue:Object.freeze({id:'anello-indizio-metallo',title:'Indizio sull’anello',content:null})}),
 ombra:Object.freeze({fragment:'Gemma Ombra',source:'castello-della-soglia',clue:Object.freeze({id:'anello-indizio-ombra',title:'Indizio sull’anello',content:null})}),
 fulmine:Object.freeze({fragment:'Frammento di Fulmine',source:'torre-vetta',clue:Object.freeze({id:'anello-indizio-fulmine',title:'Indizio sull’anello',content:null})}),
 acqua:Object.freeze({fragment:'Gemma Acqua',source:'loggia-delle-maree',clue:Object.freeze({id:'anello-indizio-acqua',title:'Indizio sull’anello',content:'Cerca il segno della corrente dove l’acqua passa sotto la pietra.'})}),
 luce:Object.freeze({fragment:'Gemma di Luce',source:'casa-degli-specchi',clue:Object.freeze({id:'anello-indizio-luce',title:'Indizio sull’anello',content:null})}),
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
   if(saved.clues?.[clue]===true)state.clues[clue]=true;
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
const write=()=>{}; // Watch-only collaudo; preserve native campaign data.
const node=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
const aImg=(src,c)=>Object.assign(node('img',c),{src,alt:'',decoding:'async',draggable:false});
const src=f=>new URL(f,art).href;
const button=(c,label,caption)=>{const n=node('button',c,caption);n.type='button';n.setAttribute('aria-label',label);return n;};
const title='Casa degli Specchi';
const sent='campagna2040:prova-specchi-luce',received='campagna2040:esito-specchi-luce';
const guardians=[
 {title:'Elara · Custode della lente',asset:'elara',side:'destra',line:'Regolo la lente perché lo specchio possa raccogliere anche un filo di luce. Quando sei pronto, ruota ancora lo specchio.'},
 {title:'Orin · Custode dei riflessi',asset:'orin',side:'sinistra',line:'Misuro ciò che ogni riflesso cambia. Non fidarti della prima immagine: a ogni giro cambia il punto da cui la guardi.'},
 {title:'Nessa · Custode dell’immagine',asset:'nessa',side:'destra',line:'Proteggo l’unica immagine che non è mai stata copiata. Dopo di me lo specchio non ti mostrerà un altro custode.'},
];
function open({onClose}={}){
 if(!root||view)return false;
 // An isolated presentation sequence, not a victory or a change to the save.
 state={cleared:0,shown:0,reward:false};pending=null;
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
 const warm=guardians.map(g=>{const im=new Image();im.decoding='async';im.src=src(g.asset+'.webp');im.decode().catch(()=>{});return im;});
 const d=node('dialog','specchi-room luce-specchi-2040');d.setAttribute('aria-label',title);d.id='casa-degli-specchi';
 const scenic=node('div','specchi-world'),plate=node('div','specchi-plate');
 const background=aImg(src('sala.webp'),'specchi-fondo');scenic.append(plate);plate.append(background);
 const mirror=button('specchi-touch','Ruota lo specchio');
 const rotor=node('span','specchi-ottica');
 rotor.append(aImg(src('porta-specchio.webp'),'specchi-vetro'),aImg(src('porta-specchio.webp'),'specchi-vetro specchi-retro'));
 mirror.append(rotor);plate.append(mirror);
 const guardianShadow=node('div','specchi-ombra'),actor=node('img','specchi-custode');
 actor.alt='';actor.draggable=false;actor.decoding='async';actor.hidden=true;guardianShadow.hidden=true;
 const object=aImg(new URL('../anello-cripta/luce.webp',art).href,'specchi-indizio');object.alt='Gemma di Luce';object.hidden=true;
 plate.append(guardianShadow,actor,object);
 const heading=node('h2','specchi-title',title);
 const exit=button('specchi-exit eclissi-room-return','Torna alla città');exit.title='Torna alla città';
 exit.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 const out=node('p','specchi-status');out.setAttribute('role','status');
 const card=node('section','fa-speech specchi-vignetta');card.hidden=true;card.setAttribute('aria-label','Incontro allo specchio');
 const portrait=node('img','fa-speech-portrait');portrait.alt='';
 const copy=node('div','fa-speech-copy'),name=node('h3'),quote=node('p','fa-quote');
 const fight=button('specchi-key','Continua dopo il dialogo','Continua');
 copy.append(name,quote,fight);card.append(portrait,copy);
 const prizes=node('section','specchi-premio');prizes.hidden=true;prizes.setAttribute('aria-label','Reperti dello specchio');
 const claim=button('specchi-key','Raccogli la gemma di Luce e l’indizio','Raccogli');
 const receipt=node('p','specchi-ricevuta');receipt.setAttribute('role','status');
 claim.onclick=()=>{
  if(done||turning||!state.reward)return;
  const earned=window.EclissiAnelloCripta.collect('luce');if(earned?.first)window.EclissiRewardFx?.pickup(object);render();
 };
 prizes.append(node('h3','','Gemma di Luce'),node('p','','Indizio sull’anello'),claim,receipt);
 d.append(scenic,heading,exit,out,card,prizes);document.body.append(d);
 let done=false,turning=false,turns=0,note='',timer=0,actorIndex=0;
 function render(){
  const index=!turning&&state.shown>state.cleared?state.shown:0;
  const person=guardians[index-1],asset=person?warm[index-1]?.src:null;
  mirror.disabled=turning||state.reward||!!pending||state.shown>state.cleared;
  mirror.title=state.reward?'Indizio apparso':'Ruota lo specchio';
  d.dataset.custode=person?String(index):'';
  if(person)plate.dataset.uscita=person.side;else delete plate.dataset.uscita;
  if(pending)d.dataset.attesa=pending.attempt;else delete d.dataset.attesa;
  if(index&&asset){const moving=(false&&!document.hidden)?new URL('../npc-custodi-r7/luce-'+index+'.webp',art).href:asset;if(actor.src!==moving)actor.src=moving;if(actorIndex!==index)portrait.src=src(person.asset+'-ritratto.webp');}
  actorIndex=index;
  actor.hidden=!asset;guardianShadow.hidden=!asset;
  card.hidden=!person;object.hidden=turning||!state.reward;
  if(person){name.textContent=person.title;quote.textContent=pending?'Duello in corso…':note||person.line;}
  fight.disabled=turning;
  prizes.hidden=turning||!state.reward;
  const collected=window.EclissiAnelloCripta.read().fragments.luce;
  claim.hidden=collected;receipt.textContent=collected?'Gemma e indizio raccolti.':'';
  out.hidden=!!person||turning||state.reward;
  out.textContent=note||(state.cleared?'Ruota di nuovo lo specchio.':'Tocca lo specchio.');
 }
 mirror.onclick=()=>{
  if(done||mirror.disabled)return;
  turning=true;note='';rotor.style.setProperty('--rotation',++turns*360+'deg');
  render();
  timer=setTimeout(()=>{
   if(done)return;
   if(state.cleared===3)state={...state,reward:true};else state={...state,shown:state.cleared+1};
   turning=false;write();render();
  },reduced.matches?95:870);
 };
 fight.onclick=()=>{
  const index=state.shown;
  if(done||turning||index!==state.cleared+1||index>3)return;
  state={...state,cleared:index};note='';render();mirror.focus({preventScroll:true});
 };
 function close(){if(done)return;done=true;clearTimeout(timer);view=null;libera();d.close();d.remove();
  delete root.dataset.specchiInterno;root.dataset.scena='citta';root.dispatchEvent(new Event('fulmine:presenza'));onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
 view={render,setMessage:m=>note=m};root.dataset.specchiInterno='aperto';root.dataset.scena='specchi';
 d.showModal();misura(d);render();exit.focus({preventScroll:true});return true;
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||!pending)return;
 const m=e.data;if(m?.type!==received||m.index!==pending.index||m.attempt!==pending.attempt||!['win','loss','cancel'].includes(m.outcome))return;
 pending=null;if(m.outcome==='win'&&m.index===state.cleared+1){state={...state,cleared:m.index};write();view?.setMessage('');}
 else view?.setMessage(m.outcome==='loss'?'Il custode è ancora qui. Puoi riprovare.':'Il custode attende ancora la sfida.');
 view?.render();
});
window.CasaSpecchiLuce=Object.freeze({open});
})();

/* R80 reward hook */
