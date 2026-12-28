/* R84 regional physical contacts */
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
const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.fuoco.cantiere.v1', GEM='eclissi.collaudo.fuoco.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='fc-action',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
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
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null;
 const d=mk('dialog','fuoco-cantiere');d.setAttribute('aria-label','Cantiere degli Archi Bruciati');const view=mk('div','fc-view'),world=mk('div','fc-world'),upper=art('sala','fc-bg fc-upper'),lower=art('segreta','fc-bg fc-lower'),shaft=art('pozzo-viaggio','fc-shaft'),platform=art('piattaforma-viaggio','fc-cabina'),shaftView=mk('div','fc-ride-space'),fog=mk('div','fc-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,fog,platform);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','fc-landing fc-upper-scene'),lowerScene=mk('div','fc-landing fc-lower-scene');upperScene.append(upper);lowerScene.append(lower);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','fc-lock-art');el.append(art('lucchetto-arco','fc-shackle'),art('lucchetto-corpo','fc-lockbody'));return el};
 const lock=btn('',showLock,'fc-object fc-lock','Esamina il lucchetto del montacarichi');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'fc-object fc-chest','Baule degli amici '+(i+1));b.dataset.chest=i;b.append(art('baule-chiuso','fc-closed'),art('baule-aperto','fc-open'),mk('strong','fc-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'fc-object fc-lift','Scendi con il montacarichi');
 const gem=btn('',takeGem,'fc-object fc-gem','Raccogli il frammento speciale Fuoco');gem.append(art('gemma-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','fc-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Cantiere degli Archi Bruciati'));
 const footer=mk('div','fc-footer'),help=btn('Simula un amico',showHelp),count=mk('span');footer.append(count,help);
 const cue=mk('div','fc-cue');cue.setAttribute('role','status');
 const panel=mk('section','fc-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 let rewards;const activeRewards=()=>mode==='lower'&&!d.dataset.boarding&&!panelMode;
 import(new URL('../../r156-fragment-rewards.mjs',base)).then(({mountFragmentRewards})=>{if(!d.isConnected)return;rewards=mountFragmentRewards({city:'fuoco',dialog:d,host:lowerScene,positions:[[34,60,25],[68,60,25]],active:activeRewards});rewards.refresh();}).catch(error=>console.error('R156 fuoco',error));
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--fc-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'fc-action fc-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);rewards?.refresh();let upstairs=mode==='upper',can=!panelMode&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs;footer.hidden=!upstairs||s.count>=5||!!panelMode;count.textContent=s.count+' / 5 amici';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);window.EclissiRigidChests.attach(b,'fuoco',b.querySelector('.fc-closed').src,b.querySelector('.fc-open').src,yes,b.querySelector('.fc-letter'));b.querySelector('.fc-letter').textContent=yes?s.code[i]:'';b.setAttribute('aria-label','Baule degli amici '+(i+1)+(yes?' · lettera '+s.code[i]:' · '+thresholds[i]+(thresholds[i]===1?' amico':' amici')))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Scendi con il montacarichi':'Risali con il montacarichi');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il montacarichi è libero. Tocca la piattaforma.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Apri i forzieri oppure risali con il montacarichi.':'Raccogli il frammento e apri i due forzieri.');
 }
 function showHelp(){
  if(mode!=='upper'||panelMode||s.count>=5)return;
  panelOpen('help','Aiuto di un amico','Nella prova puoi simulare l’aiuto di un amico: non viene inviato alcun invito.');
  panel.append(btn('Simula un amico · metti una moneta',()=>{
    if(panelMode!=='help'||s.count>=5)return;
    const before=s.count++;persist(s);play('incastro');
    const i=thresholds.indexOf(s.count);if(i>=0)window.EclissiRewardFx?.chestOpen('fuoco');
    panelOpen('receipt',i>=0?'Baule '+(i+1)+' aperto':'Moneta depositata',i>=0?'Hai trovato la lettera '+s.code[i]+'.':'Hai ricevuto l’aiuto di un amico.');
    panel.append(mk('p','','Come negli altri villaggi, l’amico riceve una carta comune del luogo (qui Fuoco). Ricompensa simulata nella prova.'));
    dismiss('Torna alla sala');
  }));dismiss('Annulla');
 }
 function showChest(i){if(panelMode||mode!=='upper')return;if(s.count<thresholds[i]){panelOpen('chest','Baule '+(i+1),(thresholds[i]===1?'Serve 1 amico':'Servono '+thresholds[i]+' amici')+' per aprire questo baule.');panel.append(btn('Simula un amico',()=>{panelClose();showHelp()}));dismiss();return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||mode!=='upper'||s.unlocked)return;
  panelOpen('lock','Lucchetto del montacarichi','Gira le tre ruote con il dito e inserisci le lettere trovate nei bauli.');
  const letters=mk('p','fc-recovered','Lettere trovate: '+thresholds.map((n,i)=>s.count>=n?s.code[i]:'•').join('   '));
  const face=mk('div','fc-face'),bank=mk('div','fc-bank'),error=mk('p','fc-error'),values=[0,0,0];error.setAttribute('role','alert');face.append(lockArt(),bank);
  for(let i=0;i<3;i++){
   const col=mk('div','fc-col'),wheel=mk('div','fc-wheel'),strip=mk('div','fc-strip'),prev=mk('span'),mid=mk('strong'),next=mk('span');strip.append(prev,mid,next);wheel.append(strip);wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');
   const paint=()=>{let n=values[i];prev.textContent=ABC[wrap(n-1)];mid.textContent=ABC[n];next.textContent=ABC[wrap(n+1)];wheel.setAttribute('aria-valuenow',n+1);wheel.setAttribute('aria-valuetext',ABC[n])};
   const rotate=n=>{if(!n)return;window.__eclissiR82Local.play(d,'lock',.12,.28);values[i]=wrap(values[i]+n);error.textContent='';paint();if(!reduce.matches){strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*33+'%)'},{transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}};
   let drag;wheel.onpointerdown=e=>{if(e.isPrimary&&e.button===0){drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId)}};wheel.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let n=Math.trunc((drag.y-e.clientY)/18);if(n){drag.y-=n*18;rotate(n)}};wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=()=>drag=null;
   wheel.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)){e.preventDefault();rotate(ABC.indexOf(e.key.toUpperCase())-values[i])}};
   col.append(btn('▴',()=>rotate(-1),'fc-step','Lettera precedente '+(i+1)),wheel,btn('▾',()=>rotate(1),'fc-step','Lettera successiva '+(i+1)));bank.append(col);paint();
  }
  panel.append(letters,face,error,btn('Apri il lucchetto',()=>{
   if(s.count<5){error.textContent='Trova prima le lettere nei tre bauli.';return}if(values.map(n=>ABC[n]).join('')!==s.code){error.textContent='Combinazione sbagliata.';return}
   s.unlocked=true;persist(s);window.__eclissiR82Local.play(d,"chain",.8);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);
  }));dismiss();
 }

 async function travel(target){
  if(rewards?.busy()||panelMode||!s.unlocked||mode==='moving'||target===mode||d.dataset.boarding)return;
  d.dataset.boarding='true';
  const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const ramp=(t,a,b)=>smooth((t-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
  const source=from==='upper'?upperScene:lowerScene,destination=down?lowerScene:upperScene;
  const activeRig=shaft;
  // Decode before committing. A slow texture must not skip the first frames.
  await Promise.allSettled([activeRig.decode(),platform.decode(),upper.decode(),lower.decode()]);
  if(!d.isConnected){delete d.dataset.boarding;return}
  const style=getComputedStyle(world),w=world.clientWidth,h=world.clientHeight;
  const travelType='hatch';
  const gate={x:50,y:48};
  if(travelType==='ice'){gate.x=down?54:51;gate.y=down?48:46;}
  if(travelType==='wind'){gate.y=down?46:82;}
  if(travelType==='hatch'){gate.y=down?46:56;}
  if(travelType==='gravity'){gate.x=down?72:31;gate.y=down?60:63;}
  // Actual authored entrance panel, separated from its matching background.
  const overlays=[];
  function doorPiece(poly,styleName){
   const el=(from==='upper'?upper:lower).cloneNode();
   el.className='ride-r3-panel '+styleName;el.style.clipPath=poly;source.append(el);overlays.push(el);return el;
  }
  let aperture=null;
  if(travelType==='ice'){
   const x=down?38:36,y=down?47:36,right=down?72:69,bottom=down?56.5:51;
   const mid=(x+right)/2;
   aperture=mk('div','ride-r3-aperture');
   Object.assign(aperture.style,{left:x+'%',top:y+'%',width:(right-x)+'%',height:(bottom-y)+'%'});
   source.append(aperture);overlays.push(aperture);
   doorPiece('polygon('+x+'% '+y+'%,'+mid+'% '+y+'%,'+mid+'% '+bottom+'%,'+x+'% '+bottom+'%)','ride-r3-gate-left');
   doorPiece('polygon('+mid+'% '+y+'%,'+right+'% '+y+'%,'+right+'% '+bottom+'%,'+mid+'% '+bottom+'%)','ride-r3-gate-right');
   overlays[1].style.transformOrigin=x+'% '+((y+bottom)/2)+'%'; overlays[2].style.transformOrigin=right+'% '+((y+bottom)/2)+'%';
  } else if(travelType==='hatch'&&down){
   aperture=mk('div','ride-r3-aperture');
   Object.assign(aperture.style,{left:'33.5%',top:'43.5%',width:'33%',height:'3.8%',clipPath:'polygon(11% 0,89% 0,100% 100%,0 100%)'});
   source.append(aperture);overlays.push(aperture);
   const hatch=doorPiece('polygon(37% 43.5%,63% 43.5%,67% 47.3%,33.5% 47.3%)','ride-r3-hatch');
   hatch.style.transformOrigin='50% 43.5%';
  }
  d.dataset.direction=down?'down':'up';mode='moving';update();shaftView.hidden=false;
  message(down?'Discesa nella gola':'Risalita al Cantiere degli Archi Bruciati');
  const duration=reduce.matches?250:travelType==='wind'?9400:7600;
  let start=null,motor=false;
  const originalStyles=[upper.style.cssText,lower.style.cssText,upperScene.style.cssText,lowerScene.style.cssText];
  upper.style.opacity=lower.style.opacity='1';
  source.style.transformOrigin=gate.x+'% '+gate.y+'%';destination.style.transformOrigin='50% 51%';
  // Set scene identity at the start; never fade all three layers to transparency.
  source.style.opacity='1';destination.style.opacity='0';source.style.zIndex='2';destination.style.zIndex='1';
  shaftView.style.opacity='0';shaftView.style.background='#16191f';
  activeRig.style.opacity='1';
  // Rails move relative to the cabin. Cache dimensions once per trip to avoid synchronous layouts.
  const isWind=travelType==='wind',isIce=travelType==='ice';
  activeRig.style.height=isWind||isIce?'100%':'220%';
  activeRig.style.objectFit=isWind||isIce?'cover':'fill';
  activeRig.style.transformOrigin=isWind?'50% 31%':isIce?'50% 90%':'50% 0%';
  platform.style.transformOrigin='50% 100%';
  function tick(now){
   if(!d.isConnected)return;
   if(start===null)start=now;
   const t=clamp((now-start)/duration);
   const open=ramp(t,.0,.12),board=ramp(t,.10,.26),depart=ramp(t,.18,.28),arrive=ramp(t,.73,.85),unboard=ramp(t,.84,1);
   const course=clamp((t-.25)/.54),distance=course*course*(3-2*course);
   const speed=6*course*(1-course);
   // Boarding approaches the visible doorway, rather than zooming a random centre.
   source.style.transform='scale('+lerp(1,2.25,board)+')';
   if(aperture){aperture.style.opacity='1';
    if(travelType==='ice'){overlays[1].style.transform='perspective(700px) rotateY('+(-87*open)+'deg)';overlays[2].style.transform='perspective(700px) rotateY('+(87*open)+'deg)';}
    else if(overlays[1])overlays[1].style.transform='perspective(600px) rotateX('+(-84*open)+'deg)';
   }
   if(t>=.70){source.style.opacity='0';source.style.zIndex='1';destination.style.zIndex='2';destination.style.opacity='1';}
   const incoming=lerp(1.70,1,unboard);
   destination.style.transform='scale('+incoming+')';
   shaftView.style.opacity=String(t<.70?depart:1-arrive);
   const pos=down?distance:1-distance;
   if(isWind){
    // Both directions use their own authored route. Approach the cable anchor while
    // the separate cabin stays on the same suspended path.
    const magnify=1+2.7*distance;
    activeRig.style.transform='translate3d(0,'+(-1.6*distance)+'%,0) scale('+magnify+')';
    platform.style.transform='translate3d('+(Math.sin(course*Math.PI*2)*.7*speed)+'%,0,0) rotate('+(Math.sin(course*Math.PI*2)*.35*speed)+'deg)';
   }else if(isIce){
    // The icy shaft picture is in perspective: moving toward its convergence
    // point is coherent; stretching it vertically would warp the ropes.
    activeRig.style.transform='scale('+(1+1.6*pos)+')';
    platform.style.transform='translate3d(0,'+(down?1.5:-1.5)*(board-unboard)+'%,0)';
   }else{
    activeRig.style.transform='translate3d(0,'+(-h*1.2*pos)+'px,0)';
    platform.style.transform='translate3d(0,'+(travelType==='gravity'?1.5*Math.sin(Math.PI*course):0)+'%,0)';
   }
   fog.style.opacity=String(travelType==='gravity'?0.04+speed*.04:.025+speed*.025);
   d.dataset.rideProgress=String(Math.round(distance*100));
   if(!motor&&t>.18&&!reduce.matches){motor=true;window.__eclissiR82Local.play(d,"copper",Math.round(duration*.82/100)/10,.5);}
   if(motor&&activeAudio)activeAudio.volume=(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden?0:.18)*(.3+.65*Math.min(1,speed));
   if(t<1){rideFrame=requestAnimationFrame(tick);return}
   window.__eclissiR82Local.stop(d,"copper");activeAudio?.pause();window.__eclissiR82Local.play(d,"brake",.4);shaftView.hidden=true;shaftView.style.opacity='';
   [upper,lower,upperScene,lowerScene].forEach((el,i)=>el.style.cssText=originalStyles[i]);
   overlays.forEach(el=>el.remove());
   delete d.dataset.rideProgress;delete d.dataset.boarding;mode=target;if(mode==='upper')rewards?.reset();update();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }
  play('incastro',.17);rideFrame=requestAnimationFrame(tick);
 }
 function takeGem(){if(rewards?.busy()||mode!=='lower'||panelMode||isClaimed())return;play('incastro');panelOpen('gem','Frammento speciale Fuoco','Il frammento apre la serratura speciale della Camera dei dischi di rame.');panel.append(art('gemma-speciale','fc-gem-receipt'));window.EclissiRewardFx?.revealLandmark(panel);panel.append(btn('Raccogli',()=>{if(isClaimed())return;localStorage.setItem(GEM,'trovato');window.EclissiRewardFx?.landmark(panel,'img');panelClose()}));dismiss('Chiudi');}
 function close(){if(mode!=='upper'||panelMode||d.dataset.boarding)return;rewards?.dispose();clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(rewards?.busy())return;if(panelMode)panelClose();else close()});d.showModal();update();return true;
}
window.FuocoCantiere=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
