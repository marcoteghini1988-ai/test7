(() => {
'use strict';
const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.ombra.custode.v1', GEM='eclissi.collaudo.ombra.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='oc-action',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());
function open({onClose}={}){
 if(opened||window.__eclissiStageStorage!==true)return false;
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,activeAudio=null;
 const d=mk('dialog','ombra-custode');d.setAttribute('aria-label','Casa del Custode');const view=mk('div','oc-view'),world=mk('div','oc-world'),upper=art('sala','oc-bg oc-upper'),lower=art('segreta','oc-bg oc-lower'),shaft=art('pozzo','oc-bg oc-shaft');
 world.append(upper,lower,shaft);
 const lockArt=()=>{let el=mk('span','oc-lock-art');el.append(art('lucchetto-arco','oc-shackle'),art('lucchetto-corpo','oc-lockbody'));return el};
 const lock=btn('',showLock,'oc-object oc-lock','Esamina il lucchetto del montacarichi');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'oc-object oc-chest','Baule degli amici '+(i+1));b.dataset.chest=i;b.append(art('baule-chiuso','oc-closed'),art('baule-aperto','oc-open'),mk('strong','oc-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'oc-object oc-lift','Scendi con il montacarichi');
 const gem=btn('',takeGem,'oc-object oc-gem','Raccogli il frammento speciale Ombra');gem.append(art('gemma-speciale'));
 world.append(lock,...chests,lift,gem);view.append(world);
 const header=mk('header','oc-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Casa del Custode'));
 const footer=mk('div','oc-footer'),help=btn('Chiedi aiuto',showHelp),count=mk('span');footer.append(count,help);
 const cue=mk('div','oc-cue');cue.setAttribute('role','status');
 const panel=mk('section','oc-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--oc-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'oc-action oc-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&mode!=='moving';
  exit.hidden=!upstairs;exit.disabled=!upstairs;footer.hidden=!upstairs||s.count>=5||!!panelMode;count.textContent=s.count+' / 5 amici';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs;b.disabled=!can;b.dataset.aperto=String(yes);b.querySelector('.oc-letter').textContent=yes?s.code[i]:'';b.setAttribute('aria-label','Baule degli amici '+(i+1)+(yes?' · lettera '+s.code[i]:' · '+thresholds[i]+' amici'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Scendi con il montacarichi':'Risali con il montacarichi');
  gem.hidden=mode!=='lower'||isClaimed();gem.disabled=!can;
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il montacarichi è libero. Tocca la piattaforma.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna alla Casa del Custode con il montacarichi.':'Raccogli il frammento nascosto.');
 }
 function showHelp(){
  if(mode!=='upper'||panelMode||s.count>=5)return;
  panelOpen('help','Aiuto di un amico','Nella prova puoi simulare l’aiuto di un amico: non viene inviato alcun invito.');
  panel.append(btn('Metti una moneta',()=>{
    if(panelMode!=='help'||s.count>=5)return;
    const before=s.count++;persist(s);play('incastro');
    const i=thresholds.indexOf(s.count);
    panelOpen('receipt',i>=0?'Baule '+(i+1)+' aperto':'Moneta depositata',i>=0?'Hai trovato la lettera '+s.code[i]+'.':'Hai ricevuto l’aiuto di un amico.');
    panel.append(mk('p','','Come negli altri villaggi, l’amico riceve una carta comune del luogo (qui Ombra). Ricompensa simulata nella prova.'));
    dismiss('Torna alla sala');
  }));dismiss('Annulla');
 }
 function showChest(i){if(panelMode||mode!=='upper')return;if(s.count<thresholds[i]){panelOpen('chest','Baule '+(i+1),'Servono '+thresholds[i]+' amici per aprire questo baule.');panel.append(btn('Chiedi aiuto',()=>{panelClose();showHelp()}));dismiss();return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||mode!=='upper'||s.unlocked)return;
  panelOpen('lock','Lucchetto del montacarichi','Gira le tre ruote con il dito e inserisci le lettere trovate nei bauli.');
  const letters=mk('p','oc-recovered','Lettere trovate: '+thresholds.map((n,i)=>s.count>=n?s.code[i]:'•').join('   '));
  const face=mk('div','oc-face'),bank=mk('div','oc-bank'),error=mk('p','oc-error'),values=[0,0,0];error.setAttribute('role','alert');face.append(lockArt(),bank);
  for(let i=0;i<3;i++){
   const col=mk('div','oc-col'),wheel=mk('div','oc-wheel'),strip=mk('div','oc-strip'),prev=mk('span'),mid=mk('strong'),next=mk('span');strip.append(prev,mid,next);wheel.append(strip);wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');
   const paint=()=>{let n=values[i];prev.textContent=ABC[wrap(n-1)];mid.textContent=ABC[n];next.textContent=ABC[wrap(n+1)];wheel.setAttribute('aria-valuenow',n+1);wheel.setAttribute('aria-valuetext',ABC[n])};
   const rotate=n=>{if(!n)return;values[i]=wrap(values[i]+n);error.textContent='';paint();if(!reduce.matches){strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*33+'%)'},{transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}};
   let drag;wheel.onpointerdown=e=>{if(e.isPrimary&&e.button===0){drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId)}};wheel.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let n=Math.trunc((drag.y-e.clientY)/18);if(n){drag.y-=n*18;rotate(n)}};wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=()=>drag=null;
   wheel.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)){e.preventDefault();rotate(ABC.indexOf(e.key.toUpperCase())-values[i])}};
   col.append(btn('▴',()=>rotate(-1),'oc-step','Lettera precedente '+(i+1)),wheel,btn('▾',()=>rotate(1),'oc-step','Lettera successiva '+(i+1)));bank.append(col);paint();
  }
  panel.append(letters,face,error,btn('Apri il lucchetto',()=>{
   if(s.count<5){error.textContent='Trova prima le lettere nei tre bauli.';return}if(values.map(n=>ABC[n]).join('')!==s.code){error.textContent='Combinazione sbagliata.';return}
   s.unlocked=true;persist(s);play('incastro');panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);
  }));dismiss();
 }
 function travel(target){
  if(panelMode||!s.unlocked||mode==='moving'||(target===mode))return;
  d.dataset.direction=target==='lower'?'down':'up';mode='moving';update();message(target==='lower'?'Discesa nella gola':'Risalita verso la Casa del Custode');play('incastro',.19);
  timer=setTimeout(()=>{mode=target;update();},reduce.matches?50:2850);
 }
 function takeGem(){if(mode!=='lower'||panelMode||isClaimed())return;localStorage.setItem(GEM,'trovato');play('incastro');panelOpen('gem','Frammento speciale Ombra','Il frammento apre la serratura speciale della Camera dei quattro sigilli.');panel.append(art('gemma-speciale','oc-gem-receipt'));dismiss('Raccogli');}
 function close(){if(mode!=='upper'||panelMode)return;clearTimeout(timer);activeAudio?.pause();hudResize?.disconnect();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();return true;
}
window.OmbraCustode=Object.freeze({open,get opened(){return opened}});
})();
