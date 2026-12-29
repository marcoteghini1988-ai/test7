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
const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.gravita.cantiere.v1', GEM='eclissi.collaudo.gravita.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='gvcs-action',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());
/* Upper letter chests share the approved lower-room rigid 36-frame atlas. */
let r173Warm=null,r173Opening=false,r173Art=null;
const r173Load=()=>r173Warm??=(import(new URL('../../r156-fragment-rewards.mjs',base).href).then(async m=>({m,a:await m.fragmentChestAtlas('gravita')})).then(v=>(r173Art=v,v)).catch(e=>{r173Warm=null;throw e}));
if(new URLSearchParams(location.search).get('c')==='gravita')void r173Load().catch(()=>{});
function open({onClose}={}){
 if(opened||r173Opening||window.__eclissiStageStorage!==true)return false;
 if(!r173Art){r173Opening=true;r173Load().then(()=>{r173Opening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)open({onClose})}).catch(e=>{r173Opening=false;console.warn('R173 upper chest atlas',e);onClose?.()});return true;}
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,gateOpening=false,chestAnimating=false;
 const d=mk('dialog','gravita-cantiere');d.id='cantiere-masse-erranti';d.setAttribute('aria-label','Cantiere delle masse erranti');const view=mk('div','gvcs-view'),world=mk('div','gvcs-world'),upper=art('sala','gvcs-bg gvcs-upper'),lower=art('segreta','gvcs-bg gvcs-lower'),outboundView=art('volo-andata-r10','r10-gravity-outside'),returnView=art('volo-ritorno-r10','r10-gravity-outside'),deck=art('pedana-pov-r10','r10-gravity-deck'),shaftView=mk('div','gvcs-ride-space'),fog=mk('div','gvcs-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 /* R10: chasm route */ shaftView.append(outboundView,returnView,fog,deck);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','gvcs-landing gvcs-upper-scene'),lowerScene=mk('div','gvcs-landing gvcs-lower-scene');upperScene.append(upper);lowerScene.append(lower);world.append(upperScene,lowerScene,shaftView);
 for(const a of [outboundView,returnView,deck]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','gvcs-lock-art');const pic=mk('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el};
 const lock=btn('',showLock,'gvcs-object gvcs-lock','Esamina il lucchetto della pedana gravitazionale');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'gvcs-object gvcs-chest','Baule '+(i+1));b.dataset.chest=i;const canvas=mk('canvas','gvcs-r173-art');canvas.setAttribute('aria-hidden','true');b.style.setProperty('--gvcs-r173-ratio',r173Art.a.W+'/'+r173Art.a.H);r173Art.m.paintFragmentChest(canvas,r173Art.a,s.count>=t?1:0);b.append(canvas,mk('strong','gvcs-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'gvcs-object gvcs-lift','Sali sulla pedana gravitazionale');lift.append(art('piattaforma-viaggio','gvcs-platform-landing'));
 const gem=btn('',takeGem,'gvcs-object gvcs-gem','Raccogli il frammento speciale Gravità');gem.append(art('../../cassaforte-gravita/art/frammento-speciale-r10'));
 const gateWindow=mk('div','r10-gravity-gate-window'),gateLeft=mk('div','r10-gravity-gate-panel r10-gravity-gate-left'),gateRight=mk('div','r10-gravity-gate-panel r10-gravity-gate-right'),gateVista=art('volo-andata-r10','r10-gravity-gate-vista'),returnWindow=mk('div','r10-gravity-return-window'),returnVista=art('volo-ritorno-r10','r10-gravity-gate-vista');gateWindow.append(gateVista,gateLeft,gateRight);returnWindow.append(returnVista);gateWindow.setAttribute('aria-hidden','true');returnWindow.setAttribute('aria-hidden','true');upperScene.append(gateWindow,lock,...chests);lowerScene.append(returnWindow,gem);world.append(lift);view.append(world);
 const header=mk('header','gvcs-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Cantiere delle masse erranti'));
 const footer=mk('div','gvcs-footer'),count=mk('span');footer.append(count);
 const cue=mk('div','gvcs-cue');cue.setAttribute('role','status');
 const panel=mk('section','gvcs-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 let rewards;const activeRewards=()=>mode==='lower'&&!d.dataset.boarding&&!panelMode;
 const r176RewardReady=import(new URL('../../r156-fragment-rewards.mjs',base)).then(({mountFragmentRewards})=>{if(!d.isConnected)return;rewards=mountFragmentRewards({city:'gravita',dialog:d,host:lowerScene,positions:[[29,83,27],[64,84,27]],active:activeRewards,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});rewards.refresh();return rewards.whenReady();}).catch(error=>{console.error('R156 gravita',error);return false;});
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--gvcs-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'gvcs-action gvcs-quiet'))}
 // Project the very same outdoor camera into its physical doorway. The view grows from
 // small to full screen, not from a magnified gate crop back to a distant building.
 const outwardGate={x:75,y:46,left:56.2,top:33.35,width:37.5,height:25.2},inwardGate={x:22,y:44,left:8.4,top:29.4,width:26.8,height:22.3};
 function outsideEye(rig,outbound){const w=world.clientWidth||1,h=world.clientHeight||1,aw=rig.naturalWidth||(outbound?468:669),ah=rig.naturalHeight||(outbound?1122:1589),fit=Math.max(w/aw,h/ah);return{x:((w-aw*fit)*.5+(outbound?.482:.613)*aw*fit)/w*100,y:((h-ah*fit)*.45+(outbound?.375:.366)*ah*fit)/h*100}}
 function gateProjection(vista,gate,eye,sourceZoom,align,viewZoom){const w=world.clientWidth||1,h=world.clientHeight||1;const gx=gate.x*w/100,gy=gate.y*h/100,dx=(50-gate.x)*align*w/100,dy=(46-gate.y)*align*h/100;
  const screenX=gx+dx,screenY=gy+dy;
  const portalL=Math.max(0,screenX+(gate.left*w/100-gx)*sourceZoom),portalR=Math.min(w,screenX+((gate.left+gate.width)*w/100-gx)*sourceZoom);
  const portalT=Math.max(0,screenY+(gate.top*h/100-gy)*sourceZoom),portalB=Math.min(h,screenY+((gate.top+gate.height)*h/100-gy)*sourceZoom);
  // Match the projected opening, but grow enough to cover every visible pixel of it.
  viewZoom=Math.max(viewZoom,(screenX-portalL)/(Math.max(1,eye.x)*w/100),(portalR-screenX)/(Math.max(1,100-eye.x)*w/100),(screenY-portalT)/(Math.max(1,eye.y)*h/100),(portalB-screenY)/(Math.max(1,100-eye.y)*h/100));
  const left=screenX-eye.x*w*viewZoom/100,top=screenY-eye.y*h*viewZoom/100;
  vista.style.width=(w*viewZoom/sourceZoom)+'px';vista.style.height=(h*viewZoom/sourceZoom)+'px';
  vista.style.left=((left-gx*(1-sourceZoom)-dx)/sourceZoom-gate.left*w/100)+'px';vista.style.top=((top-gy*(1-sourceZoom)-dy)/sourceZoom-gate.top*h/100)+'px';
 }
 function staticGateProjection(){if(mode==='moving')return;gateProjection(gateVista,outwardGate,outsideEye(outboundView,true),1,0,.68);gateProjection(returnVista,inwardGate,outsideEye(returnView,false),1,0,.68)}
 for(const a of [outboundView,returnView])a.addEventListener('load',staticGateProjection);
 let gateResize;try{gateResize=new ResizeObserver(staticGateProjection);gateResize.observe(world)}catch{}
 function update(){
  staticGateProjection();
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);rewards?.refresh();let upstairs=mode==='upper',can=!panelMode&&!chestAnimating&&!d.dataset.boarding&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs||chestAnimating||!!d.dataset.boarding;footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating||!!d.dataset.boarding;count.textContent=thresholds.filter(t=>s.count>=t).length+' / 3 lettere';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);shareLetterBadge(b,yes);if(!chestAnimating){r173Art.m.paintFragmentChest(b.querySelector('canvas'),r173Art.a,yes?1:0);b.querySelector('.gvcs-letter').textContent=yes?s.code[i]:'';}b.setAttribute('aria-label','Baule '+(i+1)+(yes?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'))});
  lift.hidden=mode==='moving'||!s.unlocked;lift.disabled=!can||!s.unlocked||gateOpening;
  lift.setAttribute('aria-label',upstairs?'Sali sulla pedana e attraversa il vuoto':'Sali sulla pedana e torna al Cantiere');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?(gateOpening?'Il cancello si sta aprendo…':'Cancello aperto. Sali sulla pedana per attraversare il vuoto.'):'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Apri i forzieri oppure torna con la pedana.':'Raccogli il frammento e apri i due forzieri.');
 }
 function shareLetterSpend(city,i){
  try{return window.EclissiShareKeys?.spend('letter:'+city+':'+(i+1),10)||{ok:false,reason:'unavailable'};}catch{return {ok:false,reason:'unavailable'};}
 }
 function shareLetterBadge(chest,opened){
  let badge=chest.querySelector('.eclissi-share-key-cost');
  if(!badge){
   badge=document.createElement('span');badge.className='eclissi-share-key-cost';badge.setAttribute('aria-hidden','true');
   Object.assign(badge.style,{position:'absolute',bottom:'5%',left:'50%',transform:'translateX(-50%)',zIndex:'6',display:'inline-flex',gap:'3px',alignItems:'center',color:'#f9fff9',font:'bold clamp(11px,2.1vw,17px) system-ui',textShadow:'0 1px 3px #001c23,0 1px 5px #000',pointerEvents:'none',whiteSpace:'nowrap'});
   const icon=new Image();icon.src='/test7/collaudo-gioco/campagna/share-key.webp';icon.alt='';icon.draggable=false;Object.assign(icon.style,{position:'static',width:'clamp(22px,4vw,30px)',height:'clamp(22px,4vw,30px)',objectFit:'contain',transform:'none',margin:'0',filter:'drop-shadow(0 0 2px #dffdf5) drop-shadow(0 1px 2px #001b20)',pointerEvents:'none'});
   badge.append(icon,document.createTextNode('10'));chest.append(badge);
  }
  badge.hidden=opened;badge.style.display=opened?'none':'inline-flex';
 }
 function shareLetterError(r){return r?.reason==='keys'?'Servono 10 chiavi della condivisione.':'Chiavi della condivisione non disponibili. Riprova.';}
 
 async function openLetter(i){
  if(mode!=='upper'||panelMode||chestAnimating||s.count>=5||i!==thresholds.findIndex(t=>s.count<t))return;
  const payment=shareLetterSpend('gravita',i);if(!payment?.ok){message(shareLetterError(payment));return;}s.count=thresholds[i];persist(s);
  if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');const b=chests[i];b.querySelector('.gvcs-letter').textContent='';window.EclissiRewardFx?.chestOpen('gravita-letter-'+i);try{await r173Art.m.animateFragmentChest(b.querySelector('canvas'),r173Art.a,()=>d.isConnected&&chestAnimating);if(!d.isConnected)return;}finally{chestAnimating=false;}update();}
    update();

 }
 function showChest(i){if(panelMode||chestAnimating||mode!=='upper')return;if(s.count<thresholds[i]){if(i===thresholds.findIndex(t=>s.count<t))void openLetter(i);else message('Apri prima il baule '+(thresholds.findIndex(t=>s.count<t)+1)+'.');return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;
  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(panelMode!=='lock'||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:d,letters:thresholds.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>panelMode==='lock',onCancel:panelClose,onSuccess:()=>{s.unlocked=true;gateOpening=true;persist(s);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;gateOpening=false;update()},reduce.matches?20:1280);}})}).catch(e=>{panel.style.removeProperty('visibility');panelClose();console.warn(e)});
 }

 async function travel(target){
  if(rewards?.busy()||chestAnimating||panelMode||!s.unlocked||gateOpening||mode==='moving'||target===mode||d.dataset.boarding)return;
  d.dataset.boarding='true';update();if(!await r176RewardReady||!d.isConnected){delete d.dataset.boarding;if(d.isConnected){update();message('I forzieri non sono ancora pronti. Riprova.');}return;}
  const from=mode,outbound=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const ramp=(t,a,b)=>smooth((t-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
  const source=from==='upper'?upperScene:lowerScene,destination=outbound?lowerScene:upperScene;
  const activeRig=outbound?outboundView:returnView;
  const gate=outbound?outwardGate:inwardGate;
  const landing=outbound?inwardGate:outwardGate;
  const viewInGate=outbound?gateVista:returnVista;
  const nearPad=lift.cloneNode(true),padArt=nearPad.querySelector('img');nearPad.className='gvcs-object gvcs-lift r10-gravity-boarding-pad';nearPad.removeAttribute('aria-label');nearPad.tabIndex=-1;nearPad.disabled=true;nearPad.setAttribute('aria-hidden','true');nearPad.style.left=outbound?'57%':'10%';nearPad.style.top=outbound?'53%':'58%';nearPad.style.width=outbound?'31%':'44%';nearPad.style.height=outbound?'14%':'12%';source.append(nearPad);
  await Promise.allSettled([activeRig.decode(),deck.decode(),upper.decode(),lower.decode(),padArt.decode()]);
  if(!d.isConnected){nearPad.remove();delete d.dataset.boarding;return}
  if(reduce.matches){nearPad.remove();delete d.dataset.boarding;mode=target;if(mode==='upper')rewards?.reset();update();(outbound&&!gem.hidden?gem:lift).focus({preventScroll:true});return}
  const eye=outsideEye(activeRig,outbound),eyeX=eye.x,eyeY=eye.y;
  const startZoom=Math.max(1.30,51/Math.max(1,eyeX),51/Math.max(1,100-eyeX),47/Math.max(1,eyeY),55/Math.max(1,100-eyeY));
  d.dataset.direction=outbound?'outbound':'return';mode='moving';update();shaftView.hidden=false;
  d.dataset.r10Route=outbound?'andata':'ritorno';
  message(outbound?'Attraversa il vuoto sulla pedana gravitazionale':'Ritorno al Cantiere sulla pedana gravitazionale');
  const duration=9000;let start=null,motor=false;
  const originalStyles=[upper.style.cssText,lower.style.cssText,upperScene.style.cssText,lowerScene.style.cssText];
  upper.style.opacity=lower.style.opacity='1';
  source.style.transformOrigin=gate.x+'% '+gate.y+'%';destination.style.transformOrigin=landing.x+'% '+landing.y+'%';
  source.style.opacity='1';destination.style.opacity='0';source.style.zIndex='2';destination.style.zIndex='1';
  shaftView.style.opacity='0';activeRig.style.opacity='1';const inactive=outbound?returnView:outboundView;inactive.style.opacity='0';deck.style.opacity='0';
  activeRig.style.transformOrigin=eyeX+'% '+eyeY+'%';
  function camera(el,anchor,scale,align){el.style.transform='translate3d('+((50-anchor.x)*align)+'%, '+((46-anchor.y)*align)+'%,0) scale('+scale+')';}
  function tick(now){
   if(!d.isConnected)return;if(start===null)start=now;
   const t=clamp((now-start)/duration),board=ramp(t,.04,.27),depart=ramp(t,.235,.30),arrival=ramp(t,.77,.88),unboard=ramp(t,.83,1);
   const course=clamp((t-.30)/.48),distance=course*course*(3-2*course),speed=6*course*(1-course);
   // Physical gate remains in its open, retracted state. Walk forward at the gate center.
   const sourceZoom=lerp(1,4.6,board),outdoorZoom=lerp(.68,startZoom,board);
   camera(source,gate,sourceZoom,board);gateProjection(viewInGate,gate,eye,sourceZoom,board,outdoorZoom);nearPad.style.opacity=String(1-ramp(t,.19,.28));
   // Through the door into the same outdoor view, with a deck under the player's eyes.
   const magnify=lerp(startZoom,Math.max(3.85,startZoom+2.2),distance);
   activeRig.style.transform='translate3d('+(50-eyeX)+'%, '+(46-eyeY)+'%,0) scale('+magnify+')';
   const hover=Math.sin(course*Math.PI*4)*speed;
   deck.style.transform='translate3d('+(hover*.28)+'%,'+(hover*.22)+'%,0)';
   deck.style.opacity=String(ramp(t,.22,.30)*(1-unboard));
   // The distant portal now occupies the center of the viewport; step off at that landing.
   if(t>=.76){source.style.opacity='0';source.style.zIndex='1';destination.style.zIndex='2';destination.style.opacity='1';}
   camera(destination,landing,lerp(3.55,1,unboard),1-unboard);
   shaftView.style.opacity=String(depart*(1-arrival));
   fog.style.opacity='0';
   d.dataset.rideProgress=String(Math.round(distance*100));d.dataset.r10Phase=t<.18?'boarding':t<.77?'crossing':'landing';
   if(!motor&&t>.19){motor=true;window.__eclissiR82Local.play(d,"gravity",Math.round(duration*.81/100)/10,.5);}
   if(motor&&activeAudio)activeAudio.volume=(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden?0:.18)*(.3+.65*Math.min(1,speed));
   if(t<1){rideFrame=requestAnimationFrame(tick);return}
   window.__eclissiR82Local.stop(d,"gravity");activeAudio?.pause();window.__eclissiR82Local.play(d,"brake",.4);shaftView.hidden=true;shaftView.style.opacity='';activeRig.style.opacity='';activeRig.style.transform='';deck.style.opacity='';deck.style.transform='';nearPad.remove();
   [upper,lower,upperScene,lowerScene].forEach((el,i)=>el.style.cssText=originalStyles[i]);
   delete d.dataset.rideProgress;delete d.dataset.boarding;delete d.dataset.r10Phase;delete d.dataset.r10Route;mode=target;update();(outbound&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }
  play('incastro',.17);rideFrame=requestAnimationFrame(tick);
 }
 function takeGem(){
  if(rewards?.busy()||mode!=='lower'||panelMode||d.dataset.boarding||gem.hidden||gem.disabled||isClaimed())return;
  try{localStorage.setItem(GEM,'trovato');}catch{message('Non riesco a raccogliere il frammento. Riprova.');return;}
  // One legitimate tap: capture the physical fragment before its scene image disappears.
  // Same real Inventory flight and arrival cue as Acqua; no second Raccogli dialog.
  if(window.EclissiRewardFx){window.EclissiRewardFx.play('reveal');window.EclissiRewardFx.pickup(gem,'inventory');}else play('incastro');
  update();message('Frammento speciale Gravità riposto nell’inventario.');lift.focus({preventScroll:true});
 }
 function close(){if(mode!=='upper'||panelMode||chestAnimating||d.dataset.boarding)return;rewards?.dispose();clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();gateResize?.disconnect();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(rewards?.busy())return;if(panelMode)panelClose();else close()});d.showModal();update();return true;
}
window.GravitaSalvage=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
