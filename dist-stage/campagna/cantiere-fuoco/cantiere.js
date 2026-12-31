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
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,worldScene=null,worldFrame=0,worldReady=null,worldResize=null;
 const d=mk('dialog','fuoco-cantiere');d.setAttribute('aria-label','Cantiere degli Archi Bruciati');const view=mk('div','fc-view'),world=mk('div','fc-world'),upper=art('r183-sala-closed','fc-bg fc-upper'),lower=art('r183-segreta-floor','fc-bg fc-lower'),shaft=art('segreta','fc-shaft'),platform=art('r183-hatch','fc-hatch'),aperture=art('r183-hatch-aperture','fc-aperture'),shaftView=mk('div','fc-ride-space'),fog=mk('div','fc-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 const shaftStage=mk('div','fc-r183-shaft-stage'),shaftProps=mk('div','fc-r183-shaft-props');const stairSupportL=art('r183-stair-support-left','fc-r183-stair-support fc-r183-left'),stairSupportR=art('r183-stair-support-right','fc-r183-stair-support fc-r183-right');shaftStage.append(shaft,stairSupportL,stairSupportR,shaftProps);shaftView.append(shaftStage);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','fc-landing fc-upper-scene'),lowerScene=mk('div','fc-landing fc-lower-scene');upperScene.append(upper,aperture,platform);lowerScene.append(lower);for(const host of [upperScene,lowerScene]){const e=mk('div','fc-r183-atmosphere');e.setAttribute('aria-hidden','true');for(let i=0;i<7;i++){const spark=mk('i');spark.style.setProperty('--i',i);spark.style.top=(66-(i%3)*6)+'%';e.append(spark)}host.append(e)}world.append(upperScene,lowerScene,shaftView);const worldHost=mk('div','fc-r233-space');worldHost.setAttribute('aria-hidden','true');world.prepend(worldHost);
 for(const a of [shaft,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','fc-lock-art');const pic=mk('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el};
 const lock=btn('',showLock,'fc-object fc-lock','Esamina il lucchetto della botola');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'fc-object fc-chest','Baule '+(i+1));b.dataset.chest=i;const c=mk('canvas','fc-r183-chest');c.setAttribute('aria-hidden','true');b.append(c,mk('strong','fc-letter'));return b}); let atlas,renderChest,animateChest,letterMotion=Promise.resolve();const chestState=[false,false,false]; const nativeChestReady=import(new URL('../../r156-fragment-rewards.mjs',base)).then(async m=>{atlas=await m.fragmentChestAtlas('fuoco');renderChest=m.paintFragmentChest;animateChest=m.animateFragmentChest;chests.forEach((b,i)=>{b.style.setProperty('--chest-ratio',atlas.W+'/'+atlas.H);renderChest(b.firstChild,atlas,s.count>=thresholds[i]?1:0);chestState[i]=s.count>=thresholds[i];if(chestState[i])b.querySelector('.fc-letter').textContent=s.code[i];});update();return true;}).catch(e=>{console.error('R183 fire chest',e);return false;});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'fc-object fc-lift','Scendi dalla botola');const returnLabel=mk('span','fc-r183-return-label','Torna sopra');lift.append(returnLabel);
 const gem=btn('',takeGem,'fc-object fc-gem','Raccogli il frammento speciale Fuoco');gem.append(art('gemma-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','fc-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Cantiere degli Archi Bruciati'));
 const footer=mk('div','fc-footer'),count=mk('span');footer.append(count);
 const cue=mk('div','fc-cue');cue.setAttribute('role','status');
 const panel=mk('section','fc-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 let rewards;const activeRewards=()=>mode==='lower'&&!d.dataset.boarding&&!panelMode;
 const r176RewardReady=import(new URL('../../r156-fragment-rewards.mjs',base)).then(({mountFragmentRewards})=>{if(!d.isConnected)return;rewards=mountFragmentRewards({city:'fuoco',dialog:d,host:lowerScene,positions:[[14.4,51.25,18.5],[86,51.25,18.5]],active:activeRewards,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});rewards.refresh();return rewards.whenReady();}).catch(error=>{console.error('R156 fuoco',error);return false;});
 // The original native chest canvases keep controlling their existing reward
 // and opening states. They are rendered as three-dimensional lid angles in
 // the connected geometry; the clickable DOM controls are projected to it.
 const bodyArt=art('baule-chiuso'),openChestArt=art('baule-aperto'),hatchArt=art('r183-hatch'),fragmentArt=art('gemma-speciale'),materialsArt=art('r233-material-atlas');
 const progress=e=>Number(e?.querySelector('canvas')?.dataset.progress??(e?.dataset.open==='true'||e?.dataset.aperto==='true'?1:0))||0;
 function setHit(e,b){
  if(!e||!b||!Number.isFinite(b.x+b.y+b.w+b.h))return;
  const w=Math.max(42,b.w),h=Math.max(42,b.h);
  e.style.setProperty('--r233-x',(b.x+(b.w-w)/2)+'px');e.style.setProperty('--r233-y',(b.y+(b.h-h)/2)+'px');e.style.setProperty('--r233-w',w+'px');e.style.setProperty('--r233-h',h+'px');e.dataset.r233Hit='true';
 }
 function projectHits(){
  if(!worldScene||mode==='moving')return;let p=worldScene.hotspots();
  if(mode==='upper'){
   chests.forEach((b,i)=>{const a=p.top[i];setHit(b,a.box);const letter=b.querySelector('.fc-letter');let r=b.getBoundingClientRect(),hr=worldHost.getBoundingClientRect();if(letter&&r.width){letter.style.left=(a.letter.x+hr.x-r.x)+'px';letter.style.top=(a.letter.y+hr.y-r.y)+'px'}});
   setHit(lock,p.lock);setHit(lift,p.hatch);
  }else{
   // In the lower room the original return button is a HUD action at the
   // bottom, not the physical hatch hotspot from the upper room. Clear its
   // stale projected rectangle so it never sits on top of the prize.
   delete lift.dataset.r233Hit;for(const k of ['--r233-x','--r233-y','--r233-w','--r233-h'])lift.style.removeProperty(k);
   const buttons=[...lowerScene.querySelectorAll('.r156-fragment-chest')];buttons.forEach((b,i)=>setHit(b,p.bottom[i]?.box));setHit(gem,p.gem);
   const pack=lowerScene.querySelector('.r156-fragment-pack');if(pack&&!pack.hidden){const a=p.bottom[1].box,w=Math.max(34,a.w*.45);setHit(pack,{x:a.x+(a.w-w)/2,y:a.y+a.h*.14,w,h:w*1.50});}
  }
 }
 function updateWorld(){
  if(!worldScene)return;
  const lowerButtons=[...lowerScene.querySelectorAll('.r156-fragment-chest')];
  worldScene.sync({top:chests.map(progress),bottom:lowerButtons.map(progress),unlocked:s.unlocked,claimed:isClaimed()});
 }
 function startWorldLoop(){
  if(worldFrame||!worldScene)return;let lastState='',lastDraw=0;
  function tick(now){
   worldFrame=0;if(!d.isConnected||!worldScene)return;
   if(mode!=='moving'){
    const state=[...chests.map(progress),...Array.from(lowerScene.querySelectorAll('.r156-fragment-chest')).map(progress),s.unlocked,isClaimed(),mode].join('|');
    if(state!==lastState||now-lastDraw>450){updateWorld();projectHits();worldScene.draw();lastState=state;lastDraw=now;}
   }
   worldFrame=requestAnimationFrame(tick);
  }worldFrame=requestAnimationFrame(tick);
 }
 async function prepareWorld(){
  if(worldReady)return worldReady;
  d.dataset.r233Loading='true';
  worldReady=Promise.all([upper.decode(),lower.decode(),shaft.decode(),bodyArt.decode(),openChestArt.decode(),hatchArt.decode(),fragmentArt.decode(),materialsArt.decode(),import(new URL('../r233-world.mjs',base))]).then((values)=>{
   if(!d.isConnected)return false;const module=values[values.length-1];
   worldScene=module.makeFoundry({host:worldHost,upper,lower,shaft,chest:bodyArt,openChest:openChestArt,hatch:hatchArt,fragment:fragmentArt,materials:materialsArt});
   worldScene.settle(mode==='lower'?'lower':'upper');updateWorld();d.dataset.r233World='true';delete d.dataset.r233Loading;projectHits();worldScene.draw();startWorldLoop();
   if(window.ResizeObserver){worldResize=new ResizeObserver(()=>{if(!worldScene)return;worldScene.resize();projectHits();worldScene.draw()});worldResize.observe(worldHost);}
   return true;
  }).catch(err=>{console.warn('Cantiere: renderer non disponibile',err);delete d.dataset.r233Loading;delete d.dataset.r233World;return false;});
  return worldReady;
 }
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--fc-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'fc-action fc-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);rewards?.refresh();let upstairs=mode==='upper',can=!panelMode&&!d.dataset.boarding&&!d.dataset.letterOpening&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs||!!d.dataset.boarding||!!d.dataset.letterOpening;footer.hidden=!upstairs||!atlas||s.count>=5||!!panelMode||!!d.dataset.letterOpening;count.textContent=thresholds.filter(t=>s.count>=t).length+' / 3 lettere';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!atlas||(!upstairs&&mode!=='moving');b.disabled=!can||!atlas;b.dataset.aperto=String(yes);shareLetterBadge(b,yes);if(atlas&&yes&&!chestState[i]){chestState[i]=true;const label=b.querySelector('.fc-letter');label.textContent='';letterMotion=animateChest(b.firstChild,atlas,()=>d.isConnected).then(ok=>{if(ok&&b.isConnected)label.textContent=s.code[i]});}else if(atlas&&yes&&b.firstChild.dataset.frame==='35')b.querySelector('.fc-letter').textContent=s.code[i];b.setAttribute('aria-label','Baule '+(i+1)+(yes?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;platform.style.visibility=mode==='moving'?'visible':'hidden';aperture.style.visibility=mode==='moving'?'visible':'hidden';
  lift.setAttribute('aria-label',upstairs?'Scendi dalla botola':'Risali le scale');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'La botola è libera. Tocca per scendere.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Apri i forzieri oppure risali le scale.':'Raccogli il frammento e apri i due forzieri.');updateWorld();projectHits();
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
  if(mode!=='upper'||panelMode||d.dataset.letterOpening||s.count>=5||i!==thresholds.findIndex(t=>s.count<t))return;
  const payment=shareLetterSpend('fuoco',i);if(!payment?.ok){message(shareLetterError(payment));return;}s.count=thresholds[i];persist(s);
  if(i>=0)window.EclissiRewardFx?.chestOpen('fuoco');
    const receipt=()=>{if(!d.isConnected)return;delete d.dataset.letterOpening;update()};
    if(i>=0&&atlas){d.dataset.letterOpening='true';panelClose();void letterMotion.then(receipt);}else receipt();

 }
 function showChest(i){if(panelMode||mode!=='upper')return;if(s.count<thresholds[i]){if(i===thresholds.findIndex(t=>s.count<t))void openLetter(i);else message('Apri prima il baule '+(thresholds.findIndex(t=>s.count<t)+1)+'.');return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||mode!=='upper'||s.unlocked||!atlas)return;
  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(panelMode!=='lock'||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:d,letters:thresholds.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>panelMode==='lock',onCancel:panelClose,onSuccess:()=>{s.unlocked=true;persist(s);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);}})}).catch(e=>{panel.style.removeProperty('visibility');panelClose();console.warn(e)});
 }

 async function travel(target){
  if(rewards?.busy()||panelMode||!s.unlocked||mode==='moving'||target===mode||d.dataset.boarding)return;
  d.dataset.boarding='true';update();if(!await r176RewardReady||!d.isConnected){delete d.dataset.boarding;if(d.isConnected){update();message('I forzieri non sono ancora pronti. Riprova.');}return;}
  const down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x));
  const physical=await prepareWorld();
  if(!d.isConnected){delete d.dataset.boarding;return}
  d.dataset.direction=down?'down':'up';mode='moving';update();message(down?'Scendi nella gola':'Risali al Cantiere degli Archi Bruciati');
  // One persistent camera, one persistent geometry. No background crossfade,
  // no frame substitution and no reversed video on return.
  const duration=reduce.matches?250:physical?(down?9900:11200):800;
  let previous=null,elapsed=0,foley=false;
  const end=()=>{window.__eclissiR82Local.stop(d,'stairs');activeAudio?.pause();for(const k of ['rideProgress','boarding','hatchAngle','cameraX','cameraZ','cameraY','cameraYaw'])delete d.dataset[k];mode=target;
   if(worldScene)worldScene.settle(target);if(mode==='upper')rewards?.reset();update();worldScene?.draw();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});};
  function tick(now){
   if(!d.isConnected)return;
   if(previous!==null)elapsed+=Math.min(physical?65:Infinity,Math.max(0,now-previous));previous=now;let t=clamp(elapsed/duration);
   if(worldScene){updateWorld();let p=worldScene.travel(t,down);worldScene.draw();d.dataset.cameraX=p.x.toFixed(3);d.dataset.cameraZ=p.z.toFixed(3);d.dataset.cameraY=p.y.toFixed(3);d.dataset.cameraYaw=p.yaw.toFixed(3);}
   d.dataset.rideProgress=String(Math.round(t*100));
   if(!foley&&t>(down?.11:.15)&&!reduce.matches&&physical){foley=true;window.__eclissiR82Local.play(d,'stairs',7.0,.38);}
   if(t<1){rideFrame=requestAnimationFrame(tick);return}end();
  }
  play('incastro',.17);rideFrame=requestAnimationFrame(tick);
 }

 function takeGem(){if(d.dataset.boarding||rewards?.busy()||mode!=='lower'||panelMode||isClaimed())return;play('incastro');localStorage.setItem(GEM,'trovato');window.EclissiRewardFx?.landmark(gem,'img');update();}
 function close(){if(mode!=='upper'||panelMode||d.dataset.boarding||d.dataset.letterOpening)return;rewards?.dispose();clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();worldResize?.disconnect();cancelAnimationFrame(worldFrame);worldScene?.dispose();worldScene=null;d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(rewards?.busy())return;if(panelMode)panelClose();else close()});d.showModal();update();void prepareWorld();return true;
}
window.FuocoCantiere=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
