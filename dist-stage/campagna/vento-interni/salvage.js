(() => {
'use strict';
const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.vento.rimessa.v1', GEM='eclissi.collaudo.vento.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='wr-action jade-key',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));s.trialHelpers=Array.from({length:s.count},(_,i)=>'vento-prova-'+(i+1));s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());

function open({onClose,onUpdate}={}){
 if(opened||window.__eclissiStageStorage!==true)return false;
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null;
 const d=mk('dialog','vento-rimessa');d.id='rimessa-delle-pale';d.setAttribute('aria-label','Rimessa delle Pale');const view=mk('div','wr-view'),world=mk('div','wr-world'),upper=art('rimessa','wr-bg wr-upper'),lower=art('segreta','wr-bg wr-lower'),shaft=art('route','wr-shaft'),shaftRear=art('route-return','wr-shaft wr-shaft-rear'),platform=art('cabina','wr-cabina'),shaftView=mk('div','wr-ride-space'),fog=mk('div','wr-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,shaftRear,fog,platform);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','wr-landing wr-upper-scene'),lowerScene=mk('div','wr-landing wr-lower-scene');upperScene.append(upper);lowerScene.append(lower,art('cabina','wr-parcheggiato'));const gate=mk('div','wr-gate');gate.append(art('anta','wr-anta left'),art('anta','wr-anta right'));upperScene.append(gate);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,shaftRear,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','wr-lock-art');el.append(art('lucchetto-arco','wr-shackle'),art('lucchetto-corpo','wr-lockbody'));return el};
 const lock=btn('',showLock,'wr-object wr-lock','Esamina il lucchetto del portone');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'wr-object wr-chest','Baule degli amici '+(i+1));b.dataset.chest=i;b.append(art('baule','wr-closed'),art('baule-aperto','wr-open'),mk('strong','wr-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'wr-object wr-lift','Sali sulla funivia per il rifugio');
 const gem=btn('',takeGem,'wr-object wr-gem','Raccogli il frammento speciale Vento');gem.append(art('frammento-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','wr-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Rimessa delle Pale'));
 const footer=mk('div','wr-footer'),help=btn('Chiedi aiuto',showHelp),count=mk('span');footer.append(count,help);
 const cue=mk('div','wr-cue');cue.setAttribute('role','status');
 const panel=mk('section','wr-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);d.dataset.cittaUniforme='';exit.dataset.cittaRoomBack='';header.querySelector('h2').dataset.cittaRoomTitle='';document.body.append(d);
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--citta-interior-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'wr-action wr-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs;footer.hidden=!upstairs||s.count>=5||!!panelMode;count.textContent=s.count+' / 5 amici';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);b.querySelector('.wr-letter').textContent=yes?s.code[i]:'';b.setAttribute('aria-label','Baule degli amici '+(i+1)+(yes?' · lettera '+s.code[i]:' · '+thresholds[i]+' amici'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Sali sulla funivia per il rifugio':'Torna alla rimessa con la cabina');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il portone è libero. Tocca il passaggio per salire nella cabina.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna alla Rimessa delle Pale con la cabina.':'Raccogli il frammento nascosto.');
 }
 function showHelp(){
  if(mode!=='upper'||panelMode||s.count>=5)return;
  panelOpen('help','Aiuto di un amico','Nella prova puoi simulare l’aiuto di un amico: non viene inviato alcun invito.');
  panel.append(btn('Metti una moneta',()=>{
    if(panelMode!=='help'||s.count>=5)return;
    const before=s.count++;s.trialHelpers.push('vento-prova-'+s.count);persist(s);play('incastro');
    const i=thresholds.indexOf(s.count);
    panelOpen('receipt',i>=0?'Baule '+(i+1)+' aperto':'Moneta depositata',i>=0?'Hai trovato la lettera '+s.code[i]+'.':'Hai ricevuto l’aiuto di un amico.');
    panel.append(mk('p','','Come negli altri villaggi, l’amico riceve una carta comune del luogo (qui Vento). Ricompensa simulata nella prova.'));
    dismiss('Torna alla sala');
  }));dismiss('Annulla');
 }
 function showChest(i){if(panelMode||mode!=='upper')return;if(s.count<thresholds[i]){panelOpen('chest','Baule '+(i+1),'Servono '+thresholds[i]+' amici per aprire questo baule.');panel.append(btn('Chiedi aiuto',()=>{panelClose();showHelp()}));dismiss();return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||mode!=='upper'||s.unlocked)return;
  panelOpen('lock','Lucchetto del portone','Gira le tre ruote con il dito e inserisci le lettere trovate nei bauli.');
  const letters=mk('p','wr-recovered','Lettere trovate: '+thresholds.map((n,i)=>s.count>=n?s.code[i]:'•').join('   '));
  const face=mk('div','wr-face'),bank=mk('div','wr-bank'),error=mk('p','wr-error'),values=[0,0,0];error.setAttribute('role','alert');face.append(lockArt(),bank);
  for(let i=0;i<3;i++){
   const col=mk('div','wr-col'),wheel=mk('div','wr-wheel'),strip=mk('div','wr-strip'),prev=mk('span'),mid=mk('strong'),next=mk('span');strip.append(prev,mid,next);wheel.append(strip);wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');
   const paint=()=>{let n=values[i];prev.textContent=ABC[wrap(n-1)];mid.textContent=ABC[n];next.textContent=ABC[wrap(n+1)];wheel.setAttribute('aria-valuenow',n+1);wheel.setAttribute('aria-valuetext',ABC[n])};
   const rotate=n=>{if(!n)return;values[i]=wrap(values[i]+n);error.textContent='';paint();if(!reduce.matches){strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*33+'%)'},{transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}};
   let drag;wheel.onpointerdown=e=>{if(e.isPrimary&&e.button===0){drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId)}};wheel.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let n=Math.trunc((drag.y-e.clientY)/18);if(n){drag.y-=n*18;rotate(n)}};wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=()=>drag=null;
   wheel.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)){e.preventDefault();rotate(ABC.indexOf(e.key.toUpperCase())-values[i])}};
   col.append(btn('▴',()=>rotate(-1),'wr-step','Lettera precedente '+(i+1)),wheel,btn('▾',()=>rotate(1),'wr-step','Lettera successiva '+(i+1)));bank.append(col);paint();
  }
  panel.append(letters,face,error,btn('Apri il lucchetto',()=>{
   if(s.count<5){error.textContent='Trova prima le lettere nei tre bauli.';return}if(values.map(n=>ABC[n]).join('')!==s.code){error.textContent='Combinazione sbagliata.';return}
   s.unlocked=true;persist(s);play('incastro');panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);
  }));dismiss();
 }
 function travel(target){
  if(panelMode||!s.unlocked||mode==='moving'||target===mode)return;
  const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  d.dataset.direction=down?'down':'up';mode='moving';update();shaftView.hidden=false;
  message(down?'Viaggio in funivia verso il rifugio nascosto':'Ritorno verso la Rimessa delle Pale');
  const start=performance.now(),duration=reduce.matches?100:8200;
  const source=from==='upper'?upperScene:lowerScene,destination=down?lowerScene:upperScene;
  upper.style.opacity=lower.style.opacity='1';
  const setScene=(el,alpha,scale)=>{el.style.opacity=alpha;el.style.transform=`scale(${scale})`;};
  let motor=false;
  function tick(now){
   if(!d.isConnected)return;
   const t=clamp((now-start)/duration),board=smooth(t/.18),leave=smooth((t-.82)/.18),shaftIn=smooth((t-.12)/.12),shaftOut=smooth((t-.72)/.10);
   // Accelerate gently from the landing, run steadily along the guide rails, slow before arrival.
   const course=clamp((t-.22)/.56),distance=smooth(course),position=down?distance:1-distance;
   const drive=Math.sin(Math.PI*course),h=shaftView.clientHeight;
   setScene(source,shaftOut>0?0:1,1+.15*board);setScene(destination,shaftOut>0?1:0,1+.10*(1-leave));
   shaftView.style.opacity=String(shaftIn*(1-shaftOut));// Move along the corridor towards the vanishing point with independent trolley cockpit.
   // The authored reverse view is independent. A single continuous advance towards the station replaces repeated scrolling.
   const rig=down?shaft:shaftRear,other=down?shaftRear:shaft;
   other.style.opacity='0';rig.style.opacity='1';rig.style.transformOrigin='50% 34%';
   rig.style.transform=`translate3d(${Math.sin(course*Math.PI*2)*.22*drive}%,0,0) scale(${1+distance*.78})`;

   platform.style.transform=`translate3d(${Math.sin(course*13)*.40*drive}%,${Math.sin(course*16)*.16*drive}%,0) rotate(${Math.sin(course*9)*.35*drive}deg)`;
   fog.style.opacity=String(.025+.02*drive);
   d.dataset.rideProgress=String(Math.round(distance*100));
   if(!motor&&t>.16&&!reduce.matches){motor=true;play('pedana',.22,true);}
   if(motor&&activeAudio){activeAudio.volume=(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden?0:.22)*(.45+.55*drive);}
   if(t<1){rideFrame=requestAnimationFrame(tick);return;}
   activeAudio?.pause();play('incastro',.17);shaftView.hidden=true;shaftView.style.opacity='';
   for(const el of [upper,lower,upperScene,lowerScene]){el.style.opacity='';el.style.transform='';}
   delete d.dataset.rideProgress;mode=target;update();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }
  play('incastro',.17);tick(start);
 }
 function takeGem(){if(mode!=='lower'||panelMode||isClaimed())return;localStorage.setItem(GEM,'trovato');onUpdate?.();play('incastro');panelOpen('gem','Frammento speciale Vento','Il frammento apre la serratura speciale della Camera della Rosa dei Venti.');panel.append(art('frammento-speciale','wr-gem-receipt'));dismiss('Raccogli');}
 function close(){if(mode!=='upper'||panelMode)return;clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();exit.focus({preventScroll:true});return true;
}
window.VentoSalvage=Object.freeze({open,get opened(){return opened}});
})();
