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
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null,chestAnimating=false,visual=null;
 const d=mk('dialog','ombra-custode');d.setAttribute('aria-label','Casa del Custode');const view=mk('div','oc-view'),world=mk('div','oc-world'),upper=art('sala','oc-bg oc-upper'),lower=art('segreta','oc-bg oc-lower'),shaft=art('pozzo-viaggio','oc-shaft'),platform=art('piattaforma-viaggio','oc-cabina'),shaftView=mk('div','oc-ride-space'),fog=mk('div','oc-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,fog,platform);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','oc-landing oc-upper-scene'),lowerScene=mk('div','oc-landing oc-lower-scene');upperScene.append(upper);lowerScene.append(lower);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','oc-lock-art');el.append(art('lucchetto-arco','oc-shackle'),art('lucchetto-corpo','oc-lockbody'));return el};
 const lock=btn('',showLock,'oc-object oc-lock','Esamina il lucchetto del montacarichi');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'oc-object oc-chest','Baule degli amici '+(i+1));b.dataset.chest=i;b.append(mk('canvas','oc-rigid-art'),mk('strong','oc-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'oc-object oc-lift','Scendi con il montacarichi');
 const gem=btn('',takeGem,'oc-object oc-gem','Raccogli il frammento speciale Ombra');gem.append(art('gemma-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const chestArt=import(new URL('../chest-r160.mjs',base).href);
 const visuals=chestArt.then(async m=>{visual=await m.getChest();if(d.isConnected){for(const [i,b] of chests.entries()){b.style.setProperty('--oc-ratio',visual.W+'/'+visual.H);visual.render(b.querySelector('canvas'),s.count>=thresholds[i]?1:0);}d.dataset.r160ChestReady='true';update();}return m;});
 const header=mk('header','oc-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Casa del Custode'));
 const footer=mk('div','oc-footer'),help=btn('Simula un amico',showHelp),count=mk('span');footer.append(count,help);
 const cue=mk('div','oc-cue');cue.setAttribute('role','status');
 const panel=mk('section','oc-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 // R156 final fragment-room treasure; local lift and three letter chests remain native.
 void import(new URL('../../r156-fragment-rewards.mjs',base).href).then(m=>{if(d.isConnected){fragmentRewards=m.mountFragmentRewards({city:'ombra',dialog:d,host:lowerScene,positions:[[23,83,24],[53,83,24]],drawers:[()=>chestArt.then(m=>m.getChest()),()=>chestArt.then(m=>m.getChest())],active:()=>mode==='lower'&&s.unlocked&&!panelMode});fragmentRewards?.refresh();}}).catch(console.warn);
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--oc-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'oc-action oc-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&!chestAnimating&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs;footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating;count.textContent=s.count+' / 5 amici';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);if(!chestAnimating&&visual){visual.render(b.querySelector('canvas'),yes?1:0);b.querySelector('.oc-letter').textContent=yes?s.code[i]:'';}b.setAttribute('aria-label','Baule degli amici '+(i+1)+(yes?' · lettera '+s.code[i]:' · '+thresholds[i]+(thresholds[i]===1?' amico':' amici')))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Scendi con il montacarichi':'Risali con il montacarichi');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  fragmentRewards?.refresh();
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il montacarichi è libero. Tocca la piattaforma.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna alla Casa del Custode con il montacarichi.':'Raccogli il frammento nascosto.');
 }
 function showHelp(){
  if(mode!=='upper'||panelMode||chestAnimating||s.count>=5)return;
  panelOpen('help','Aiuto di un amico','Nella prova puoi simulare l’aiuto di un amico: non viene inviato alcun invito.');
  panel.append(btn('Simula un amico · metti una moneta',async()=>{
    if(panelMode!=='help'||s.count>=5)return;
    const before=s.count++;persist(s);window.__eclissiR84RegionalPhysical?.fire(d,'ombra',thresholds.includes(s.count)?'coin-chest':'coin',.48);
    const i=thresholds.indexOf(s.count);
    if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');
     try{const m=await visuals;if(!d.isConnected)return;const b=chests[i];b.querySelector('.oc-letter').textContent='';visual.render(b.querySelector('canvas'),0);await m.playChest(b.querySelector('canvas'),reduce.matches);if(!d.isConnected)return;b.querySelector('.oc-letter').textContent=s.code[i];}finally{chestAnimating=false;}update();
    }
    panelOpen('receipt',i>=0?'Baule '+(i+1)+' aperto':'Moneta depositata',i>=0?'Hai trovato la lettera '+s.code[i]+'.':'Hai ricevuto l’aiuto di un amico.');
    panel.append(mk('p','','Come negli altri villaggi, l’amico riceve una carta comune del luogo (qui Ombra). Ricompensa simulata nella prova.'));
    dismiss('Torna alla sala');
  }));dismiss('Annulla');
 }
 function showChest(i){if(panelMode||chestAnimating||mode!=='upper')return;if(s.count<thresholds[i]){panelOpen('chest','Baule '+(i+1),(thresholds[i]===1?'Serve 1 amico':'Servono '+thresholds[i]+' amici')+' per aprire questo baule.');panel.append(btn('Simula un amico',()=>{panelClose();showHelp()}));dismiss();return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;
  panelOpen('lock','Lucchetto del montacarichi','Gira le tre ruote con il dito e inserisci le lettere trovate nei bauli.');
  const letters=mk('p','oc-recovered','Lettere trovate: '+thresholds.map((n,i)=>s.count>=n?s.code[i]:'•').join('   '));
  const face=mk('div','oc-face'),bank=mk('div','oc-bank'),error=mk('p','oc-error'),values=[0,0,0];error.setAttribute('role','alert');face.append(lockArt(),bank);
  for(let i=0;i<3;i++){
   const col=mk('div','oc-col'),wheel=mk('div','oc-wheel'),strip=mk('div','oc-strip'),prev=mk('span'),mid=mk('strong'),next=mk('span');strip.append(prev,mid,next);wheel.append(strip);wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');
   const paint=()=>{let n=values[i];prev.textContent=ABC[wrap(n-1)];mid.textContent=ABC[n];next.textContent=ABC[wrap(n+1)];wheel.setAttribute('aria-valuenow',n+1);wheel.setAttribute('aria-valuetext',ABC[n])};
   const rotate=n=>{if(!n)return;values[i]=wrap(values[i]+n);error.textContent='';paint();if(n%26!==0)window.__eclissiR84RegionalPhysical?.fire(d,'ombra','dial',.43);if(!reduce.matches){strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*33+'%)'},{transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}};
   let drag;wheel.onpointerdown=e=>{if(e.isPrimary&&e.button===0){drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId)}};wheel.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let n=Math.trunc((drag.y-e.clientY)/18);if(n){drag.y-=n*18;rotate(n)}};wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=()=>drag=null;
   wheel.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)){e.preventDefault();rotate(ABC.indexOf(e.key.toUpperCase())-values[i])}};
   col.append(btn('▴',()=>rotate(-1),'oc-step','Lettera precedente '+(i+1)),wheel,btn('▾',()=>rotate(1),'oc-step','Lettera successiva '+(i+1)));bank.append(col);paint();
  }
  panel.append(letters,face,error,btn('Apri il lucchetto',()=>{
   if(s.count<5){error.textContent='Trova prima le lettere nei tre bauli.';return}if(values.map(n=>ABC[n]).join('')!==s.code){error.textContent='Combinazione sbagliata.';return}
   s.unlocked=true;persist(s);window.__eclissiR82Local.play(d,"chain",.8);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);
  }));dismiss();
 }
 function travel(target){
  if(panelMode||chestAnimating||!s.unlocked||mode==='moving'||target===mode||fragmentRewards?.busy())return;
  const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  d.dataset.direction=down?'down':'up';mode='moving';update();shaftView.hidden=false;
  message(down?'Discesa nella gola':'Risalita verso la Casa del Custode');
  const start=performance.now(),duration=reduce.matches?100:6400;
  const source=from==='upper'?upperScene:lowerScene,destination=down?lowerScene:upperScene;
  upper.style.opacity=lower.style.opacity='1';
  const setScene=(el,alpha,scale)=>{el.style.opacity=alpha;el.style.transform=`scale(${scale})`;};
  let motor=false;
  function tick(now){
   if(!d.isConnected)return;
   const t=clamp((now-start)/duration),board=smooth(t/.18),leave=smooth((t-.82)/.18),shaftIn=smooth((t-.12)/.12),shaftOut=smooth((t-.77)/.12);
   // Accelerate gently from the landing, run steadily along the guide rails, slow before arrival.
   const course=clamp((t-.22)/.56),distance=smooth(course),position=down?distance:1-distance;
   const drive=Math.sin(Math.PI*course),h=shaftView.clientHeight;
   setScene(source,1-shaftIn,1+.88*board);setScene(destination,shaftOut,1+.88*(1-leave));
   shaftView.style.opacity=String(shaftIn*(1-shaftOut));shaft.style.transform=`translate3d(0,${-(shaft.offsetHeight-h)*position}px,0)`;
   platform.style.transform=`translate3d(${Math.sin(course*19)*.45*drive}%,${Math.sin(course*31)*.28*drive}%,0)`;
   fog.style.opacity=String(.07+.07*drive);
   d.dataset.rideProgress=String(Math.round(distance*100));
   if(!motor&&t>.16&&!reduce.matches){motor=true;window.__eclissiR82Local.play(d,"elevator",Math.round(duration*.84/100)/10,.5);}
   if(motor&&activeAudio){activeAudio.volume=(localStorage.getItem('eclissi_muted_sfx')==='true'?0:.22)*(.45+.55*drive);}
   if(t<1){rideFrame=requestAnimationFrame(tick);return;}
   window.__eclissiR82Local.stop(d,"elevator");activeAudio?.pause();window.__eclissiR82Local.play(d,"brake",.4);shaftView.hidden=true;shaftView.style.opacity='';
   for(const el of [upper,lower,upperScene,lowerScene]){el.style.opacity='';el.style.transform='';}
   delete d.dataset.rideProgress;mode=target;update();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }
  play('incastro',.17);tick(start);
 }
 function takeGem(){if(mode!=='lower'||panelMode||isClaimed()||fragmentRewards?.busy())return;localStorage.setItem(GEM,'trovato');play('incastro');panelOpen('gem','Frammento speciale Ombra','Il frammento apre la serratura speciale della Camera dei quattro sigilli.');panel.append(art('gemma-speciale','oc-gem-receipt'));window.EclissiRewardFx?.revealLandmark(panel);dismiss('Raccogli');panel.lastElementChild?.addEventListener('click',()=>{window.EclissiRewardFx?.landmark(panel,'img')},{capture:true,once:true});}
 function close(){if(mode!=='upper'||panelMode||chestAnimating||fragmentRewards?.busy())return;fragmentRewards?.dispose();clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();return true;
}
window.OmbraCustode=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
