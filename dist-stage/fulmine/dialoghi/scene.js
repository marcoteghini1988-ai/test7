(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
// Temporary Fulmine final-playtest profile. Keep the roster and its campaign data intact.
const definitiveExterior=true;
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
const guide='Ren · Abitante di Voltèra';
const start='Da quando Soreno Nerqavol si è impadronito della macchina madre, non ha più smesso di piovere. Prima è saltata la corrente. Poi sono venuti giù i tetti. Quelli di Soreno adesso presidiano gli edifici. Se sei qui per riprendere la macchina, aiutaci. Da soli non riusciamo nemmeno a rientrare.';
const end='Aspetta. Senti? Non piove più. La macchina teneva sotto il comando di Soreno anche i nostri vicini. Ora sono tornati in sé. Le macerie invece sono ancora lì. Il resto tocca a noi.';
const art=(tipo,i)=>new URL(i===undefined?'ritratto-guida.webp':tipo+'-'+String(i+1).padStart(2,'0')+'.webp',base).href;
const node=(tag,css,value)=>{const a=document.createElement(tag);if(css)a.className=css;if(value)a.textContent=value;return a;};
function action(label,fn,css=''){const b=node('button','jade-key '+css,label);b.type='button';b.onclick=fn;return b;}
function speak({name,text,title='Voltèra',i,actions=[],close='Chiudi',onClose,rows=[],tool=false,focusCancel=false}){
 if(openVignette?.open)return;
 const from=document.activeElement;
 const d=node('dialog','fd-vignetta');d.id='fulmine-vignetta';if(tool)d.dataset.strumento='';d.setAttribute('aria-labelledby','fd-voice');d.setAttribute('aria-describedby','fd-quote');
 const frame=node('section','fd-foglio'), data=node('div','fd-copy'), portrait=node('img','fd-portrait');
 portrait.src=art('ritratto',i);portrait.alt='';portrait.draggable=false;
 const who=node('h2','',name);who.id='fd-voice';
 const quote=node('p','fd-quote',text);quote.id='fd-quote';
 const controls=node('div','fd-azioni');
 function done(run){if(d.open)d.close();d.remove();openVignette=null;onClose?.();if(run)run();else if(from instanceof HTMLElement&&from.isConnected)from.focus({preventScroll:true});}
 for(const a of actions)controls.append(action(a.label,()=>done(a.run),a.secondary?'fd-secondaria':''));
 const cancel=action(close,()=>done(),actions.length?'fd-secondaria':'');if(focusCancel)cancel.autofocus=true;controls.append(cancel);
 data.append(node('p','fd-capitolo',title),who,quote);
 if(rows.length){
  const wallet=node('dl','vt-risorse');
  for(const [label,value] of rows){const row=node('div','');row.append(node('dt','',label),node('dd','',value));wallet.append(row);}
  data.append(wallet);
 }
 data.append(controls);if(!tool)frame.append(portrait);frame.append(data);d.append(frame);
 d.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();done();});
 d.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 document.body.append(d);openVignette=d;d.showModal();
}
const vt=()=>window.VolteraEconomia;
const fmt=n=>new Intl.NumberFormat('it-IT').format(n);
function talk(i){
 if(definitiveExterior)return;
 const p=cast[i];if(!p)return;
 speak({name:roster[i][0],text:after||vt()?.snapshot()?.boss?p.after:(p.door||p.ask),title:'',i,
  actions:[{label:'Sfida',run:()=>matchPreview(i)}]});
}
function matchPreview(i){
 const recorded=vt()?.snapshot()?.wins?.[i+1]?.stars||0;
 speak({name:roster[i][0],i,title:'Esito di prova',text:recorded?'Stelle ottenute: '+recorded+'/3. Scegli un esito senza giocare il duello.':'Scegli un esito per provare le ricompense, senza giocare il duello.',
 actions:[1,2,3].map(n=>({label:n===1?'1 stella':n+' stelle',secondary:n<3,run:()=>settlePreview(i,n)}))});
}
function settlePreview(i,stars){
 const res=vt()?.simulate(i+1,stars),r=res?.reward;
 const parts=[];
 if(r?.normal)parts.push('+'+r.normal+' Crediti normali');
 if(r?.fragment)parts.push('Frammento Fulmine '+r.fragment);
 if(r?.prisms)parts.push('+'+r.prisms+' Prismi');
 if(r?.card)parts.push('Carta Comune dal mazzo dello sfidante. Controlla la collezione.');
 speak({name:roster[i][0],i,title:'Risultato',text:parts.length?parts.join(' · '):res?.ok?'Nessun nuovo premio. Le ricompense già ricevute non si ripetono.':'Non ho potuto registrare l’esito.'});
}
/* Stage-only native payments. A quote is read-only until the caller receives its accepted raw snapshot. */
const stagePaymentSteps=(()=>{
 const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
 const canRead=q=>!!q&&q.ok===true&&Number.isSafeInteger(q.prisms)&&q.prisms>=0&&Array.isArray(q.total)&&Array.isArray(q.paid)&&Array.isArray(q.short);
 const phrase=rows=>rows.filter(([,n])=>Number.isFinite(n)&&n>0).map(([label,n])=>fmt.format(n)+' '+label).join(' + ')||'Nessuno';
 const fingerprint=q=>JSON.stringify([q.total,q.paid,q.short,q.prisms,q.detail??'',q.revision??null]);
 const pName=n=>fmt.format(n)+' '+(n===1?'Prisma':'Prismi');
 let currentPayment=null;
 function quote(read){try{const q=read();return canRead(q)?q:null;}catch{return null;}}
 function open({id,title,read,valid=()=>true,onInvalid,origin=document.activeElement}){
  if(currentPayment)return Promise.resolve(null);
  const initial=quote(read);
  if(!initial||!valid()){onInvalid?.();return Promise.resolve(null);}
  return new Promise(resolve=>{
   let dlg=null,done=false;
   const ticket={abort:()=>finish(null)};
   currentPayment=ticket;
   const el=(name,value)=>{const e=document.createElement(name);if(value)e.textContent=value;return e;};
   function finish(value){
    if(done)return;done=true;
    if(currentPayment===ticket)currentPayment=null;
    close();
    if(origin?.isConnected)origin.focus({preventScroll:true});
    resolve(value);
   }
   function close(){const old=dlg;dlg=null;if(old?.open)old.close();old?.remove();}
   function render(mode,current,message=''){
    close();
    const modal=el('dialog');dlg=modal;
    modal.id=mode==='confirm'?id+'-conferma':id;
    modal.className='jade-panel stage-prism-compact';
    modal.style.cssText='box-sizing:border-box;width:min(27rem,calc(100% - 24px));max-width:100%;margin:auto;padding:16px;border:1px solid #ae9767;border-radius:12px;background:linear-gradient(150deg,#28403d,#142b2b 59%,#0f1d22);color:#fff3d4;box-shadow:0 12px 35px #000b;font:600 14px/1.35 system-ui;text-align:left;';
    modal.setAttribute('aria-labelledby',modal.id+'-titolo');
    const heading=el('h2',mode==='confirm'?'Confermi la spesa in Prismi?':title);heading.id=modal.id+'-titolo';
    heading.style.cssText='font:700 clamp(18px,4.7vw,22px)/1.14 Georgia;margin:0 0 7px;color:#ffe4ad';
    const total=el('p','Prezzo: '+phrase(current.total)+'.');
    const havePaid=current.paid.some(([,n])=>Number.isFinite(n)&&n>0);
    const split=el('p',current.prisms?'Paghi '+(havePaid?phrase(current.paid)+' + ':'')+pName(current.prisms)+'.':
     havePaid?'Paghi '+phrase(current.paid)+'.':'Nessuna spesa.');
    const missing=el('p',current.prisms?'Mancano: '+phrase(current.short)+'.':'');
    const detail=el('small',message||current.detail||'');
    if(message)detail.setAttribute('role','status');
    detail.style.cssText='display:block;min-height:0;color:#e4ddc9';
    for(const n of [total,split,missing])n.style.margin='4px 0';
    const buttons=el('nav');buttons.setAttribute('aria-label','Scelta del pagamento');buttons.style.cssText='display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:12px';
    const makeKey=(text,action)=>{
     const btn=el('button',text);btn.type='button';btn.className='jade-key';
     btn.style.cssText='min-height:44px;padding:6px 12px;border:1px solid #d5b571;border-radius:22px;background:radial-gradient(ellipse at top,#348d7b,#0d6258 54%,#12363b);color:#fff5d6;font:700 14px Georgia;';
     btn.addEventListener('click',action);return btn;
    };
    const cancel=makeKey('Annulla',()=>finish(null));
    cancel.autofocus=true;
    const approve=makeKey(mode==='quote'&&current.prisms?'Usa '+pName(current.prisms):'Conferma',()=>{
     const updated=quote(read);
     if(!updated||!valid()){finish(null);onInvalid?.();return;}
     if(fingerprint(updated)!==fingerprint(current)){
      render('quote',updated,'Il preventivo è cambiato. Controlla il nuovo importo.');
      return;
     }
     if(mode==='quote'&&updated.prisms>0){render('confirm',updated);return;}
     finish(updated.raw??updated);
    });
    buttons.append(cancel,approve);modal.append(heading,total,split);
    if(current.prisms)modal.append(missing);
    if(detail.textContent)modal.append(detail);
    modal.append(buttons);document.body.append(modal);
    modal.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();if(dlg===modal)finish(null);});
    modal.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
    modal.addEventListener('close',()=>{if(dlg===modal)finish(null);},{once:true});
    try{modal.showModal();cancel.focus({preventScroll:true});}catch{finish(null);}
   }
   render('quote',initial);
  });
 }
 return Object.freeze({open,close(){currentPayment?.abort();},get openNow(){return !!currentPayment;}});
})();

function confirmPrisms(name,text,quote,onConfirm){
 const missing=quote.missing||{};
 const rows=[[quote.creditLabel||'Crediti Fulmine mancanti',missing.credits],['Crediti normali mancanti',missing.normal],['Energia Fulmine mancante',missing.energy]]
  .filter(([,n])=>n>0).map(([label,n])=>[label,fmt(n)]);
 rows.push(['Prismi da spendere',fmt(quote.prisms)]);
 speak({name,title:'Conferma spesa',text,rows,tool:true,focusCancel:true,close:'Annulla',actions:[{label:'Conferma',run:onConfirm}]});
}
function rush(id,quote,onConfirm){
 const label={centrale:'Centrale',shop:'Shop',hangar:'Officina',serrature:'Edificio delle serrature',recupero:'Stanza delle decisioni',torre:'Torre',arena:'Arena'}[id]||id;
 confirmPrisms(label,'Completa subito il restauro.',{prisms:quote.cost},onConfirm);
}
function deny(id){
 if(definitiveExterior)return false;
 if(window.__eclissiStageStorage===true&&(id==='arena'||window.parent!==window&&window.CampagnaPonte?.active===true&&Object.hasOwn(lines,id)))return false;
 const p=lines[id],state=vt()?.snapshot();
 if(!p||after||state?.boss||state?.wins?.[p.i+1]?.stars>0||state?.restored?.includes(id))return false;
 talk(p.i);
 return true;
}
function enter(id,open){
 const opened=open();
 if(window.VolteraResidents&&['centrale','serrature','recupero','shop','hangar','arena'].includes(id))return opened;
 if(id==='torre')return opened; // The ground-floor keeper opens with his own vignette.
 if(seen['room:'+id]||!lines[id])return opened;
 const show=ok=>{if(ok!==false)requestAnimationFrame(()=>{
  if(!city||openVignette?.open||seen['room:'+id])return;
  speak({name:id==='recupero'?roster[lines[id].i][0]:guide,i:id==='recupero'?lines[id].i:undefined,text:lines[id].guide,title:'Prima visita',close:id==='shop'?'Guarda lo Shop':'Continua',onClose:()=>remember('room:'+id)});
 });};
 if(opened&&typeof opened.then==='function')opened.then(show,()=>{});
 else show(opened);
 return opened;
}
function phase(next){
 const changed=after!==next;
 after=next;city.dataset.dialoghi=next?'dopo':'prima';city.dispatchEvent(new Event('fulmine:arena-progress'));
 bar.dataset.fase=next?'dopo':'prima';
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
 if(changed&&next&&!definitiveExterior)speak({name:guide,title:'Dopo Soreno',text:end,close:'Torna in città'});
}
function dotazioni(){
 const r=vt()?.snapshot(), pools=window.CampagnaEconomia?.snapshots?.({official:true})||[];
 let kit={};try{kit=JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')||'{}')||{};}catch{}
 const f=pools.find(x=>x.element==='Fulmine');
 const rows=[
  ['Crediti normali',fmt(r?.normal??0)+' / '+fmt(r?.normalCapacity??20000)],
  ['Prismi',fmt(r?.prisms??0)],
  ...pools.flatMap(p=>[
   ['Crediti '+p.element,fmt(window.CampagnaEconomia?.create?.(p.element,{register:false})?.crypt?.balance?.()??0)+' / '+fmt(p.marketCapacity||0)],
   ['Energia '+p.element,fmt(p.element==='Fulmine'?(r?.energy??p.energy??0):(window.CampagnaEconomia?.create?.(p.element,{register:false})?.crypt?.resource?.()??0))+' / '+fmt(p.capacity||0)]
  ])
 ];
 if(!f)rows.push(['Crediti Fulmine','0'],['Energia Fulmine',fmt(r?.energy??0)]);
 speak({name:'Dotazioni',title:'Risorse',text:'',tool:true,rows});
}
function settings(){
 if(definitiveExterior)return;
 speak({name:'Voltèra',title:'',text:'',tool:true,actions:[
  {label:'Dotazioni',run:dotazioni},
  {label:'Incontri',run:()=>city.querySelector('#registro-sfidanti')?.showModal(),secondary:true},
  {label:'Prima di Soreno',run:()=>phase(false),secondary:!after},
  {label:'Dopo Soreno',run:()=>phase(true),secondary:after},
  {label:'Esito di Soreno',secondary:true,run:()=>{
    const r=vt()?.simulate('boss',3);
    if(r?.ok){if(after)speak({name:'Soreno Nerqavol',title:'Esito di prova',text:'La simulazione ha sbloccato il restauro dell’Arena.',tool:true});else phase(true);}
    else speak({name:'Soreno Nerqavol',title:'Esito di prova',text:'Prima registra una vittoria per ogni sfidante.',tool:true});
  }},
  {label:'Tempo di prova',secondary:true,run:()=>speak({name:'Tempo di prova',title:'',text:'Fai trascorrere il tempo del gioco per collaudare restauri e produzione. Non spendi risorse.',tool:true,actions:[30,60,180,360,720].map(m=>({label:m>=60?'+'+(m/60)+' h':'+30 min',run:()=>vt()?.advance(m)}))})},
  {label:'Rivedi introduzioni',secondary:true,run:()=>{window.VolteraResidents?.reset();seen=fresh();try{localStorage.removeItem(key);}catch{}if(!after)arrival();}},
 ]});
}
function arrival(){if(definitiveExterior)return;if(window.__eclissiStageStorage===true&&window.parent!==window&&window.CampagnaPonte?.active===true)return;if(!seen.arrivo&&!after)speak({name:guide,title:'Arrivo a Voltèra',text:start,close:'Entra in città',onClose:()=>remember('arrivo')});}
function mount({app,people,select}){
 city=app;roster=people;navigate=select;
 city.dataset.dialoghi='prima';
 if(definitiveExterior){
  city.dataset.fulmineDefinitiveExterior='true';
  const style=node('style','');style.id='fulmine-definitive-exterior';
  style.textContent='#app[data-fulmine-definitive-exterior="true"] :is(#personaggi,#apri-sfidanti,#suggerimento,#azzera,#registro-sfidanti,.fd-stage){display:none!important;pointer-events:none!important}';
  document.head.append(style);
  for(const id of ['#personaggi','#apri-sfidanti','#suggerimento','#azzera','#registro-sfidanti']){
   const target=city.querySelector(id);if(!target)continue;
   target.inert=true;target.setAttribute('aria-hidden','true');
   if(target instanceof HTMLButtonElement){target.disabled=true;target.onclick=null;}
  }
  city.querySelector('#registro-sfidanti')?.addEventListener('cancel',e=>e.preventDefault());
  bar=node('div','fd-stage'); // detached: no settings switch is built or mounted.
  if(vt()?.snapshot()?.boss){after=true;phase(true);}
  return;
 }
 bar=node('div','fd-stage');
 const switcher=action('',settings);switcher.innerHTML="<svg aria-hidden=\"true\" viewBox=\"-17 -15 34 30\"><g stroke-linecap=\"round\">\n <path d=\"M-13 9h26M-11-9h22\" stroke=\"#8f693e\" stroke-width=\"1\" /><path d=\"M-11-11h22M-12 11h24\" stroke=\"#eaca92\" stroke-width=\".68\" />\n <path d=\"M-8-8V8M0-8V8M8-8V8\" stroke=\"#392c22\" stroke-width=\"2.5\" />\n <path d=\"M-8-8V8M0-8V8M8-8V8\" stroke=\"#eaca92\" stroke-width=\".85\" />\n <path d=\"m-11-4 3-2 3 2v3l-3 2-3-2zm8 7 3-2 3 2v3l-3 2-3-2zm8-8 3-2 3 2v3l-3 2-3-2z\" fill=\"#eaca92\" stroke=\"#ffe0a3\" stroke-width=\".45\" />\n <path d=\"M-9-3h2m6 8h2m6-9h2\" stroke=\"#583f2a\" stroke-width=\".75\" />\n <path d=\"m-15 0 2-2 2 2-2 2zm26 0 2-2 2 2-2 2z\" fill=\"#74b9aa\" stroke=\"#d0bb89\" stroke-width=\".45\" />\n</g></svg>";
 switcher.setAttribute('aria-haspopup','dialog');switcher.setAttribute('aria-label','Opzioni di prova');
 bar.append(switcher);city.append(bar);
 if(vt()?.snapshot()?.boss){after=true;phase(true);}
 requestAnimationFrame(arrival);
}
window.FulmineDialoghi=Object.freeze({mount,deny,talk,enter,art,rush,confirmPrisms,previewPayment:stagePaymentSteps.open,exteriorPaused:definitiveExterior,after:()=>after});
})();
