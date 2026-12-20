(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const key='eclissi.collaudo.luce.specchi.v1';
const stored=()=>{
 try{const x=JSON.parse(localStorage.getItem(key));const cleared=Math.max(0,Math.min(3,Number.isInteger(x?.cleared)?x.cleared:0));return {cleared,shown:Math.max(cleared,Math.min(cleared+1,3,Number.isInteger(x?.shown)?x.shown:cleared)),reward:cleared===3&&(x?.reward===true||x?.lens===true)};}
 catch{return {cleared:0,shown:0,reward:false};}
};
let state=stored(),view=null,pending=null;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const el=(tag,c,t)=>{const a=document.createElement(tag);a.className=c||'';if(t)a.textContent=t;return a;};
const image=(src,name)=>Object.assign(el('img',name),{src,alt:'',decoding:'async',draggable:false});
const art=file=>new URL(file,base).href;
const btn=(cls,label,text)=>{const a=el('button',cls,text);a.type='button';a.setAttribute('aria-label',label);return a;};
const canonicalHouse='Casa degli Specchi';
function open({background,opponents,onClose}={}){
 if(view||!background||!app)return false;
 const d=el('dialog','specchi-room');d.id='casa-degli-specchi';d.setAttribute('aria-label',canonicalHouse);
 const world=el('div','specchi-world'),plate=el('div','specchi-plate');
 world.append(plate);plate.append(image(background,'specchi-fondo'));
 const mirror=btn('specchi-touch','Ruota lo specchio');
 const head=el('span','specchi-ottica');head.append(image(art('specchio.webp'),'specchi-vetro'),image(art('specchio.webp'),'specchi-vetro retro'));
 mirror.append(head);plate.append(mirror); 
 const actor=image(opponents?.[0]||'','specchi-custode');actor.hidden=true;plate.append(actor);
 const reward=image(art('indizio.webp'),'specchi-indizio');reward.hidden=true;plate.append(reward);
 const title=el('h2','specchi-title',canonicalHouse);
 const out=el('p','specchi-status');out.setAttribute('role','status');
 const card=el('section','fa-speech specchi-vignetta');card.hidden=true;card.setAttribute('aria-label','Incontro allo specchio');
 const portrait=el('img','fa-speech-portrait');portrait.alt='';
 const copy=el('div','fa-speech-copy'),name=el('h3'),quote=el('p','fa-quote');
 const fight=btn('specchi-key','Inizia il duello','Sfida');
 copy.append(name,quote,fight);card.append(portrait,copy);
 const exit=btn('specchi-exit eclissi-room-return','Torna alla città');exit.title='Torna alla città';
 exit.innerHTML='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 d.append(world,title,exit,out,card);document.body.append(d);
 let turning=false,timer=0,ended=false,turns=0,note='';
 const guards=['Il riflesso si è fermato. Ora tocca a te.','Hai superato il primo custode. Vediamo se sai andare oltre il riflesso.','Sono l’ultimo custode. Dopo di me lo specchio non cela più nessuno.'];
 const render=()=>{
  const ready=!turning&&!state.reward&&state.shown<=state.cleared&&!pending;
  const n=state.shown>state.cleared?state.shown:0;
  mirror.disabled=!ready;mirror.title=state.reward?'Indizio apparso':'Ruota lo specchio';
  const face=!turning&&n?(opponents?.[n-1]||''):'';
  d.dataset.custode=face?String(n):'';
  if(pending)d.dataset.attesa=pending.attempt;else delete d.dataset.attesa;
  if(face&&actor.getAttribute('src')!==face)actor.src=face;
  if(face&&portrait.getAttribute('src')!==face)portrait.src=face;
  actor.hidden=!face;reward.hidden=!state.reward||turning;card.hidden=!face;
  if(face){name.textContent='Custode '+['I','II','III'][n-1];quote.textContent=pending?'Duello in corso…':note||guards[n-1];}
  fight.disabled=!!pending||self===parent;
  out.hidden=!!face;
  out.textContent=state.reward?'Lo specchio ha rivelato un oggetto misterioso. Il suo significato è ancora da scoprire.':turning?'':note||(state.cleared?'Lo specchio può ruotare di nuovo.':'Tocca lo specchio per ruotarlo.');
 };
 mirror.onclick=()=>{
  if(ended||pending||turning||state.reward||state.shown>state.cleared)return;
  turning=true;note='';turns++;head.style.setProperty('--specchi-turn',turns*180+'deg');render();
  timer=setTimeout(()=>{
   if(ended)return;
   if(state.cleared===3)state.reward=true;else state.shown=state.cleared+1;
   turning=false;save();render();
  },matchMedia('(prefers-reduced-motion:reduce)').matches?120:670);
 };
 fight.onclick=()=>{
  const index=state.shown;
  if(ended||pending||turning||index!==state.cleared+1||index>3||self===parent)return;
  pending={index,attempt:crypto.randomUUID()};
  render();parent.postMessage({type:'campagna2040:prova-specchi-luce',...pending},location.origin);
 };
 function close(){if(ended)return;ended=true;clearTimeout(timer);view=null;d.close();d.remove();
  delete app.dataset.specchiInterno;app.dataset.scena='citta';app.dispatchEvent(new Event('fulmine:presenza'));onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
 view={render,setMessage:m=>note=m};app.dataset.specchiInterno='aperto';app.dataset.scena='specchi';
 d.showModal();render();return true;
}
addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||!pending)return;
 const m=e.data;if(m?.type!=='campagna2040:esito-specchi-luce'||m.index!==pending.index||m.attempt!==pending.attempt||!['win','loss','cancel'].includes(m.outcome))return;
 pending=null;if(m.outcome==='win'&&m.index===state.cleared+1){state.cleared=m.index;save();view?.setMessage('');}
 else view?.setMessage(m.outcome==='loss'?'Il custode è ancora qui. Puoi riprovare.':'Il custode attende ancora la sfida.');
 view?.render();
});
window.CasaSpecchiLuce=Object.freeze({open});
})();
