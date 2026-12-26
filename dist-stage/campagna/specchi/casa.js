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
  turning=true;note='';rotor.style.setProperty('--rotation',++turns*360+'deg');window.__eclissiR82Local.play(d,"glass",reduced.matches?.12:.87);
  render();
  timer=setTimeout(()=>{
   if(done)return;
   if(state.cleared===3)state={...state,reward:true};else state={...state,shown:state.cleared+1};
   turning=false;write();render();if(state.reward&&!object.hidden)window.EclissiRewardFx?.play('reveal',{once:'luce-specchi'});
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
