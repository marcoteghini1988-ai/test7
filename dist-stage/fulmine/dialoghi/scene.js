(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./art/',document.currentScript.src);
const key='eclissi.collaudo.fulmine.dialoghi.v1';
const fresh=()=>Object.create(null);
let seen=fresh();
try {const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const [id,value] of Object.entries(saved||{}))if(value===true)seen[id]=true;}catch{}
function remember(id){seen[id]=true;try{localStorage.setItem(key,JSON.stringify(seen));}catch{}}
const lines=Object.freeze({
 centrale:{i:7,door:'Vedi quelle finestre accese? Sono le uniche della via. La corrente va dove decide Soreno. Tu qui non entri.',ask:'Te l’ho detto: da qui non passi. Se vuoi la Centrale, gioca.',after:'Mi ricordo di averti fermato. Non mi ricordo di averlo deciso. Se vuoi una rivincita, stavolta gioco perché mi va.',guide:'Qui teniamo separati i Crediti Fulmine e l’Energia Fulmine. Scorri di lato per passare da un deposito all’altro. Dopo il restauro la Centrale torna a produrre; puoi migliorare i due depositi separatamente.'},
 torre:{i:8,door:'Da lassù si vede fin troppo. È per questo che mi hanno messo qui. Le scale sono chiuse.',ask:'Un altro passo e sei sulle scale. Vuoi davvero giocartela?',after:'Le scale sono di nuovo aperte. Io non dovrei più fare la guardia, ma un’altra partita me la faccio volentieri.',guide:'La scala a destra sale, quella a sinistra scende. Sui tre piani trovi chi custodisce la torre. Ora puoi ascoltarli senza duellare. In vetta, prova il binocolo: da qui vedrai il retro della Cripta.'},
 hangar:{i:6,door:'Togli le mani da quella porta. Le macchine di Soreno le sistemo io. La tua può restare sotto la pioggia.',ask:'Per entrare nella mia Officina servono più di due parole. Fammi vedere il tuo mazzo.',after:'La prossima macchina che passa da qui la scelgo io. La tua, per esempio. E se vuoi riprovare quella partita, ci sto.',guide:'A sinistra lavori sulle macchine di supporto, a destra sulle madri. Scorri fra le due postazioni, posa la macchina e avvia l’evoluzione. Quando il lavoro è finito, torna qui per vedere il cambio di rarità e ritirarla.'},
 shop:{i:4,door:'I pacchetti sono ancora sugli scaffali. Non vuol dire che siano in vendita. Non a te.',ask:'Non è una questione di prezzo. Vuoi che ne parliamo sul tavolo da gioco?',after:'Ho rimesso i pacchetti in vetrina. Stavolta può entrare chiunque. Se ti va, ci facciamo un’altra partita.',guide:'Cosa vuoi acquistare? Scorri fra pacchetti, carte singole e mazzi; qui trovi anche gli scambi. Paghi con i Crediti Fulmine della Centrale, non con i crediti normali. Scegli pure un pacchetto: lo apri qui e giri le carte una alla volta.'},
 serrature:{i:2,door:'La porta esterna è il meno. Le tre stanze non le apri nemmeno se passi davanti a me. E non ci passerai.',ask:'La porta rimane chiusa. Se vuoi farmi cambiare idea, siediti e pesca.',after:'Non devo più tenere chiusa la porta. Per i frammenti, però, dovrai ancora arrangiarti. Una rivincita? Quella posso dartela.',guide:'Ogni stanza ha un alloggio: inserisci il frammento di Fulmine che gli corrisponde. I premi salgono dal pavimento. Per la quarta stanza prima restaura la Centrale; il quarto frammento è nella botola della Stanza delle decisioni.'},
 recupero:{i:5,door:'Un tempo qui dentro decidevano tutti. Ora decide Soreno. Fai un passo indietro.',ask:'L’unica decisione che ti lascio prendere è questa: mi sfidi o te ne vai?',after:'Non avere più quella voce in testa è quasi strano. Adesso posso dirti di sì a una partita, se me la chiedi.',guide:'I tre bauli si aprono con l’aiuto degli amici. Ognuno ti dà una lettera: mettile in ordine per aprire la botola. Nel collaudo puoi simulare i tre aiuti, senza invitare nessuno.'},
 arena:{i:0,door:'Nerqavol è lì dentro. Prima di arrivare a lui, hai ancora dei conti da chiudere in città.',ask:'Io tengo questo stipite. Se vuoi passare, affrontami qui.',after:'Il varco non ha più bisogno di guardie. Io resto qui: se vuoi le tre stelle, facciamo un’altra partita.',guide:'Soreno Nerqavol ti aspetta oltre il varco. Nel gioco l’accesso si apre battendo gli sfidanti richiesti, nell’ordine che vuoi. Dopo la sua caduta, ricostruisci l’Arena per accedere alle sfide Facile, Media e Difficile. Qui puoi visitarla senza combattere.'},
});
const cast=Object.freeze({
 ...Object.fromEntries(Object.values(lines).map(x=>[x.i,x])),
 1:{ask:'Juqelvessa sorveglia lo stipite di fronte. Io non lascio il mio. Vuoi provare a passare?',after:'Siamo finalmente liberi di lasciare il varco. Io resto ancora un po’: se vuoi una rivincita, sono qui.'},
 3:{ask:'Non trattengo nessuno per strada. Ma se sei venuto a mettermi alla prova, apri il mazzo.',after:'Non parlavo sul serio, là sulla scalinata. Una partita adesso? Stavolta decido io come giocare.'},
});
let city,roster,navigate,openVignette,bar,after=false;
const guide='Ren · Abitante di Fulmine';
const start='Da quando Soreno Nerqavol si è impadronito della macchina madre, non ha più smesso di piovere. Prima è saltata la corrente. Poi sono venuti giù i tetti. Quelli di Soreno adesso presidiano gli edifici. Se sei qui per riprendere la macchina, aiutaci. Da soli non riusciamo nemmeno a rientrare.';
const end='Aspetta. Senti? Non piove più. La macchina teneva sotto il comando di Soreno anche i nostri vicini. Ora sono tornati in sé. Le macerie invece sono ancora lì. Il resto tocca a noi.';
const art=(tipo,i)=>new URL(i===undefined?'ritratto-guida.webp':tipo+'-'+String(i+1).padStart(2,'0')+'.webp',base).href;
const node=(tag,css,value)=>{const a=document.createElement(tag);if(css)a.className=css;if(value)a.textContent=value;return a;};
function action(label,fn,css=''){const b=node('button','jade-key '+css,label);b.type='button';b.onclick=fn;return b;}
function speak({name,text,title='Città Fulmine',i,actions=[],close='Chiudi',onClose}){
 if(openVignette?.open)return;
 const from=document.activeElement;
 const d=node('dialog','fd-vignetta');d.id='fulmine-vignetta';d.setAttribute('aria-labelledby','fd-voice');d.setAttribute('aria-describedby','fd-quote');
 const frame=node('section','fd-foglio'), data=node('div','fd-copy'), portrait=node('img','fd-portrait');
 portrait.src=art('ritratto',i);portrait.alt='';portrait.draggable=false;
 const who=node('h2','',name);who.id='fd-voice';
 const quote=node('p','fd-quote',text);quote.id='fd-quote';
 const controls=node('div','fd-azioni');
 function done(run){if(d.open)d.close();d.remove();openVignette=null;onClose?.();if(run)run();else if(from instanceof HTMLElement&&from.isConnected)from.focus({preventScroll:true});}
 for(const a of actions)controls.append(action(a.label,()=>done(a.run),a.secondary?'fd-secondaria':''));
 controls.append(action(close,()=>done(),actions.length?'fd-secondaria':''));
 data.append(node('p','fd-capitolo',title),who,quote,controls);frame.append(portrait,data);d.append(frame);
 d.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();done();});
 d.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 document.body.append(d);openVignette=d;d.showModal();
}
function talk(i){
 const p=cast[i];if(!p)return;
 speak({name:roster[i][0],text:after?p.after:p.ask,title:after?'Abitante · Dopo Soreno':'Sfidante · Prima di Soreno',i,actions:[
  {label:'Sfida',run:()=>speak({name:roster[i][0],i,title:'Collaudo senza duelli',text:after?'Qui stai provando i dialoghi. Nel gioco potrai guadagnare le stelle e i premi mancanti. Raggiunte le tre stelle, potrai rigiocare senza premi.':'Qui stai provando i dialoghi. Il pulsante non avvia una battaglia.'})}
 ]});
}
function deny(id,visit){
 const p=lines[id];if(!p||after)return false;
 speak({name:roster[p.i][0],i:p.i,title:'Ingresso presidiato',text:p.door,actions:[{label:'Visita in collaudo',run:visit,secondary:true}]});
 return true;
}
function enter(id,open){
 const opened=open();
 if(seen['room:'+id]||!lines[id])return opened;
 const show=ok=>{if(ok!==false)requestAnimationFrame(()=>{
  if(!city||openVignette?.open||seen['room:'+id])return;
  speak({name:guide,text:lines[id].guide,title:'Prima visita',close:id==='shop'?'Guarda lo Shop':'Continua',onClose:()=>remember('room:'+id)});
 });};
 if(opened&&typeof opened.then==='function')opened.then(show,()=>{});
 else show(opened);
 return opened;
}
function phase(next){
 const changed=after!==next;
 after=next;city.dataset.dialoghi=next?'dopo':'prima';city.dispatchEvent(new Event('fulmine:arena-progress'));
 bar.querySelector('[data-fd-phase]').textContent=next?'Dopo Soreno':'Prima di Soreno';
 const rosterTitle=city.querySelector('#titolo-sfidanti');
 if(rosterTitle)rosterTitle.textContent=next?'Abitanti':'Sfidanti';
 const rosterButton=city.querySelector('#apri-sfidanti');
 if(rosterButton){
  const caption=[...rosterButton.childNodes].find(n=>n.nodeType===3&&/Sfidanti|Abitanti/.test(n.nodeValue));
  if(caption)caption.nodeValue=next?' Abitanti ':' Sfidanti ';
 }
 const legend=city.querySelector('.registro-legenda'),kicker=city.querySelector('.registro-testa .soprattitolo');
 if(kicker)kicker.textContent=next?'DOPO LA TEMPESTA':'VERSO L’ARENA';
 if(legend)legend.textContent=next?'Sono tornati alla vita di tutti i giorni. Apri un ritratto per leggere il dialogo di rivincita.':'Apri un ritratto per parlare con uno sfidante. In questa prova non partono duelli.';
 if(changed)navigate(null);
 if(changed&&next)speak({name:guide,title:'Dopo Soreno',text:end,close:'Torna in città'});
}
function settings(){
 speak({name:'Città Fulmine',title:'Collaudo dei dialoghi',text:'Scegli un momento della storia. Il cambio non vale come vittoria e non cambia i premi o i restauri.',actions:[
  {label:'Prima di Soreno',run:()=>phase(false),secondary:!after},
  {label:'Dopo Soreno',run:()=>phase(true),secondary:after},
  {label:'Rivedi introduzioni',secondary:true,run:()=>{seen=fresh();try{localStorage.removeItem(key);}catch{}if(!after)arrival();}},
 ]});
}
function arrival(){if(!seen.arrivo&&!after)speak({name:guide,title:'Arrivo a Città Fulmine',text:start,close:'Entra in città',onClose:()=>remember('arrivo')});}
function mount({app,people,select}){
 city=app;roster=people;navigate=select;
 city.dataset.dialoghi='prima';
 bar=node('div','fd-stage');
 const switcher=action('',settings),label=node('span','','Prima di Soreno');label.dataset.fdPhase='';
 switcher.append(node('small','','COLLAUDO'),label);switcher.setAttribute('aria-haspopup','dialog');bar.append(switcher);city.append(bar);
 requestAnimationFrame(arrival);
}
window.FulmineDialoghi=Object.freeze({mount,deny,talk,enter,art,after:()=>after});
})();
