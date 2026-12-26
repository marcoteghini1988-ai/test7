(()=>{'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),reduced=matchMedia('(prefers-reduced-motion: reduce)'),key='eclissi.collaudo.terra.frammento-quarto.v1',alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ',max=[1,3,5];
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL('art/'+name+'.webp',base).href,alt:'',draggable:false,decoding:'async'});
const button=(txt,fn,cls='jade-key tr-btn',label=txt)=>{const a=mk('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);a.onclick=fn;return a};
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const exitIcon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
const warm=[];if(new URLSearchParams(location.search).get('c')==='terra')for(const name of ['gallery1','gallery2','gallery3','gallery1-open','gallery2-open','custode-1','custode-2','custode-3','gemma-terra','salvageTop','salvageTop-open','salvageBottom','shaft','gabbia','baule','baule-aperto','frammento-speciale']){let i=art(name);i.fetchPriority=['gallery1','salvageTop'].includes(name)?'high':'low';warm.push(i);void i.decode().catch(()=>{});}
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
function landmark({onClose}={}){
 const ui=shell('gallerie-vena-nera','Gallerie della vena nera',onClose);if(!ui)return false;
 const {d,frame,status,panel,show,hide,timeout,fx}=ui,K='eclissi.collaudo.terra.galleria.v1';
 let cleared=Math.max(0,Math.min(3,Number(read(K,0))||0)),room=Math.min(cleared,2),busy=false;
 function render(){d.dataset.room=String(room+1);d.dataset.cleared=String(cleared);frame.replaceChildren(art('gallery'+(room+1)+(cleared>room&&room<2?'-open':''),'tr-bg'));let g=guards[room];
  if(cleared<=room){const actor=button('',()=>story(g),'tr-actor','Parla con '+g.n);const resident=art('custode-'+(room+1));if(false&&!document.hidden)resident.src=new URL('../npc-custodi-r7/terra-'+(room+1)+'.webp',base).href;actor.append(resident);frame.append(actor);status.textContent='Tocca il custode.';}
  else if(room<2){const next=button('',()=>{room++;render()},'tr-passage','Entra nella galleria successiva');frame.append(next);status.textContent='Il passaggio è libero. Tocca il varco.';}
  else {const claimed=window.EclissiAnelloCripta?.read()?.fragments?.terra===true;const gem=button('',()=>showGem(),'tr-gem','Esamina gemma Terra e indizio');gem.append(art('gemma-terra'));frame.append(gem);gem.hidden=claimed;status.textContent=claimed?'Gemma e indizio raccolti.':'La gemma della vena nera è libera.';}
 }
 function story(g){if(busy)return;show(g.n,g.r);const portrait=art('custode-'+(room+1),'tr-portrait');panel.append(portrait,mk('p','',g.line),button('Sfida',()=>{hide();busy=true;fx('lift');d.dataset.motion='apertura';if(room<2){const open=art('gallery'+(room+1)+'-open','tr-bg tr-opened');frame.append(open);}status.textContent='Il custode libera il passaggio…';timeout(()=>{cleared=Math.max(cleared,room+1);save(K,cleared);delete d.dataset.motion;busy=false;render()},1450)},'jade-key tr-btn','Sfida senza duello nella prova'),button('Chiudi',hide));}
 function showGem(){show('Gemma Terra','Indizio sull’anello della Cripta. Il contenuto definitivo dell’indizio sarà definito successivamente.');panel.append(art('gemma-terra','tr-receipt'),button('Raccogli',()=>{const r=window.EclissiAnelloCripta?.collect?.('terra');if(!r){status.textContent='Ricompensa non disponibile. Riprova.';hide();return;}if(r.first&&!window.EclissiRewardFx?.landmark(panel,'img'))fx('gem');hide();render()}),button('Chiudi',hide));}
 render();return true;
}
function salvage({onClose}={}){
 const ui=shell('pozzo-recuperi','Pozzo dei recuperi',onClose);if(!ui)return false;
 const {d,frame,panel,show,hide,lock,timeout,fx,status}=ui,K='eclissi.collaudo.terra.pozzo.v1';
 let s=read(K,null),floor='upper',moving=false;
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...alphabet],code='';const vals=crypto.getRandomValues(new Uint32Array(3));for(const v of vals)code+=pool.splice(v%pool.length,1)[0];s={code,count:0,open:false};save(K,s)}
 s.count=Math.max(0,Math.min(5,Number(s.count)||0));s.open=!!s.open&&s.count===5;
 function render(){d.dataset.floor=floor;frame.replaceChildren(art(floor==='upper'?(s.open?'salvageTop-open':'salvageTop'):'salvageBottom','tr-bg'));lock(floor!=='upper'||moving);
  if(floor==='upper'){for(const [i,n] of max.entries()){const chest=button('',()=>chestInfo(i),'tr-chest','Baule degli amici '+(i+1));chest.dataset.chest=i;chest.append(art(s.count>=n?'baule-aperto':'baule'));if(s.count>=n)chest.append(mk('strong','tr-letter',s.code[i]));frame.append(chest);}
   const help=button('Chiedi aiuto',helpPanel,'jade-key tr-btn tr-help');help.hidden=s.count>=5;frame.append(help);
   const gate=button('',()=>s.open?ride('lower'):combination(),'tr-salvagegate',s.open?'Entra nel montacarichi':'Esamina il lucchetto del pozzo');frame.append(gate);
   if(s.open){const ctl=button('Scendi nel pozzo',()=>ride('lower'),'jade-key tr-btn tr-lock');frame.append(ctl)}
   status.textContent=s.open?'Il montacarichi ti aspetta.':'Aiuti ricevuti: '+s.count+' / 5';
  }else{
   const claimed=['trovato','usato'].includes(localStorage.getItem(key));const gem=button('',takeGem,'tr-gem','Raccogli frammento speciale Terra');gem.append(art('frammento-speciale'));gem.hidden=claimed;
   const lift=button('',()=>ride('upper'),'tr-returnlift','Torna in superficie con il montacarichi');lift.append(art('gabbia'));frame.append(gem,lift);status.textContent=claimed?'Tocca il montacarichi per risalire.':'Raccogli il frammento della Cassaforte.';
  }
 }
 function closePanel(){hide();render();}
 function chestInfo(i){const n=max[i];show('Baule '+(i+1),s.count>=n?'Lettera '+s.code[i]+' · ruota numero '+(i+1):'Servono '+n+' amici per aprire il baule.');if(s.count<n)panel.append(button('Chiedi aiuto',helpPanel));panel.append(button('Chiudi',closePanel))}
 function helpPanel(){if(s.count>=5){closePanel();return}show('Aiuto di un amico','Collaudo: simula la moneta di un amico. Nessun invito viene inviato.');panel.append(button('Metti una moneta',()=>{if(s.count>=5)return;s.count++;save(K,s);fx('gem');let i=max.indexOf(s.count);show(i>=0?'Baule '+(i+1)+' aperto':'Moneta depositata',i>=0?'Lettera '+s.code[i]:'Un amico ha contribuito.');panel.append(mk('p','','Chi aiuta riceve una carta comune Terra (ricompensa simulata nella prova).'),button('Fatto',closePanel))}),button('Annulla',closePanel));}
 function combination(){if(s.open)return;show('Lucchetto del pozzo','Ruota ciascuna rotella per comporre le tre lettere trovate.');panel.append(mk('p','tr-code','Lettere trovate: '+max.map((v,i)=>s.count>=v?s.code[i]:'•').join('   ')));const bank=mk('div','tr-bank'),vals=[0,0,0],err=mk('p','tr-error');err.setAttribute('role','alert');
  vals.forEach((v,i)=>{const col=mk('div','tr-col'),rot=mk('div','tr-spin'),upper=mk('span'),mid=mk('strong'),lower=mk('span');rot.append(upper,mid,lower);rot.tabIndex=0;rot.setAttribute('role','spinbutton');rot.setAttribute('aria-label','Lettera '+(i+1));rot.setAttribute('aria-valuemin','1');rot.setAttribute('aria-valuemax','26');
   const wrap=n=>(n%26+26)%26,paint=()=>{let x=vals[i];upper.textContent=alphabet[wrap(x-1)];mid.textContent=alphabet[x];lower.textContent=alphabet[wrap(x+1)];rot.setAttribute('aria-valuenow',x+1);rot.setAttribute('aria-valuetext',alphabet[x])},rotate=n=>{vals[i]=wrap(vals[i]+n);paint();err.textContent='';if(!reduced.matches)mid.animate([{transform:'translateY('+Math.sign(n)*22+'px)',opacity:.5},{transform:'translateY(0)',opacity:1}],{duration:130})};
   let drag;rot.onpointerdown=e=>{drag={id:e.pointerId,y:e.clientY};rot.setPointerCapture(e.pointerId)};rot.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let n=Math.trunc((drag.y-e.clientY)/21);if(n){rotate(n);drag.y-=n*21}};rot.onpointerup=rot.onpointercancel=()=>drag=null;rot.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)){e.preventDefault();rotate(alphabet.indexOf(e.key.toUpperCase())-vals[i])}};
   col.append(button('▲',()=>rotate(-1),'jade-key tr-btn','Lettera precedente '+(i+1)),rot,button('▼',()=>rotate(1),'jade-key tr-btn','Lettera successiva '+(i+1)));bank.append(col);paint();});
  panel.append(bank,err,button('Apri il lucchetto',()=>{if(s.count<5){err.textContent='Trova prima le lettere nei tre bauli.';return}if(vals.map(v=>alphabet[v]).join('')!==s.code){err.textContent='Combinazione sbagliata.';return}s.open=true;save(K,s);fx('lift');hide();d.dataset.motion='unlock';const open=art('salvageTop-open','tr-bg tr-opened');frame.append(open);timeout(()=>{delete d.dataset.motion;render()},900)}),button('Chiudi',closePanel));
 }

 async function ride(to){
  if(moving||!s.open||floor===to)return;
  moving=true;lock(true);
  const down=to==='lower',shaft=art('shaft','tr-shaft-r3'),rail=art('shaft','tr-rail-r3'),incoming=art(down?'salvageBottom':'salvageTop-open','tr-bg tr-arrival-r3');
  await Promise.allSettled([shaft.decode(),rail.decode(),incoming.decode()]);
  if(!d.isConnected)return;
  const departing=frame.querySelector('.tr-bg'),layer=mk('div','tr-ride-r3');
  layer.append(shaft,rail);frame.append(incoming,layer);
  const h=frame.clientHeight;
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ramp=(x,a,b)=>smooth((x-a)/(b-a));
  d.dataset.floor='moving';status.textContent=down?'Discesa nel pozzo…':'Risalita alla superficie…';fx('lift');
  frame.inert=true;layer.style.opacity='0';incoming.style.opacity='0';
  if(departing)departing.style.transformOrigin=down?'48% 51%':'84% 58%';
  let start=null;
  const duration=reduced.matches?250:7600;
  function tick(now){
   if(!d.isConnected)return;
   if(start===null)start=now;
   const t=clamp((now-start)/duration),board=ramp(t,0,.24),depart=ramp(t,.15,.29),arrive=ramp(t,.73,.87),step=ramp(t,.28,.74),exit=ramp(t,.85,1);
   if(departing)departing.style.transform='scale('+(1+board*1.1)+')';
   if(t>.72){incoming.style.opacity='1';incoming.style.transform='scale('+(1+.55*(1-exit))+')'}
   layer.style.opacity=String(t<.72?depart:1-arrive);
   // Keep the first-person wooden railing fixed; the layered wall slides behind.
   const pos=down?step:1-step;shaft.style.transform='translate3d(0,'+(-.78*h*pos)+'px,0)';
   d.dataset.rideProgress=String(Math.round(step*100));
   if(t<1){requestAnimationFrame(tick);return}
   frame.inert=false;floor=to;moving=false;delete d.dataset.rideProgress;render();fx('lift')
  }
  requestAnimationFrame(tick)
 }
 function takeGem(){if(floor!=='lower'||moving||['trovato','usato'].includes(localStorage.getItem(key)))return;show('Frammento speciale Terra','Apre la serratura speciale della Cassaforte di faglia.');panel.append(art('frammento-speciale','tr-receipt'),button('Raccogli',()=>{localStorage.setItem(key,'trovato');if(!window.EclissiRewardFx?.landmark(panel,'img'))fx('gem');closePanel()}),button('Chiudi',closePanel));}
 render();return true;
}
window.TerraLandmark=Object.freeze({open:landmark});window.TerraSalvage=Object.freeze({open:salvage});})();

/* R80 reward hook */
