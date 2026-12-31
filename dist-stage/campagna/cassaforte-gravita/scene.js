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

(()=>{'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),art=p=>new URL('art/'+p+'.webp',base).href;

/* R250: Cassaforte only — one immutable painted body and a separately projected
   3-D barrel lid. 48 poses of the real hinge, three lossless banks, no morph,
   no double silhouette and no change of the shared regional chest atlases. */
const r250Image=name=>{const im=new Image();im.src=art('r250-'+name);return im};
const r250Body=r250Image('body'),r250Banks=[0,1,2].map(i=>r250Image('lid-'+i));
const r174Ready=Promise.all([r250Body,...r250Banks].map(im=>im.decode())).then(()=>true).catch(()=>false);
function r174Draw(cart,i){
 const cv=cart.querySelector('.gv-r174-chest');if(!cv)return false;
 i=Math.max(0,Math.min(47,i));const k=i%16,im=r250Banks[Math.floor(i/16)];if(!im?.naturalWidth||!r250Body.naturalWidth)return false;
 const g=cv.getContext('2d');g.clearRect(0,0,422,429);g.imageSmoothingQuality='high';
 // The identical body pixels, chest footprint and bronze hinges are drawn first.
 g.drawImage(r250Body,0,0);g.drawImage(im,(k%4)*422,Math.floor(k/4)*265,422,265,0,0,422,265);
 cv.dataset.frame=String(i);cart.dataset.r174Ready='true';return true;
}
async function r174Open(cart,reduced,alive){
 if(!await r174Ready||!alive())return false;
 if(reduced){r174Draw(cart,47);return true;}
 return new Promise(resolve=>{let elapsed=0,last=null,current=0;function step(now){
  if(!alive()||!cart.isConnected){resolve(false);return;}
  if(last===null){last=now;r174Draw(cart,0);}else{elapsed+=Math.min(34,Math.max(0,now-last));last=now;}
  const t=Math.min(1,elapsed/1320),p=t*t*(3-2*t),target=Math.min(47,Math.floor(p*47+1e-8)),next=Math.min(47,target,current+2);
  if(next!==current){r174Draw(cart,next);current=next;}
  if(current<47)requestAnimationFrame(step);else resolve(true);
 }requestAnimationFrame(step);});
}
function r174Sync(cart,opened){const stamp=String(opened);if(cart.dataset.r174Sync===stamp)return;cart.dataset.r174Sync=stamp;r174Ready.then(ok=>{if(ok&&cart.isConnected&&cart.dataset.r174Sync===stamp&&!cart.closest('[data-motion="open"]'))r174Draw(cart,opened?47:0);});}

const K='eclissi.collaudo.gravita.cassaforte.v1', Key='eclissi.collaudo.gravita.frammento-quarto.v1',RK=K+'.ricevute',
rooms=['Sala della Carta','Sala del Volantino Segreto','Sala del Carico','Sala della Riserva'];
const read=()=>{try{return JSON.parse(localStorage.getItem(K))||[0,0,0,0]}catch{return [0,0,0,0]}};
const write=a=>localStorage.setItem(K,JSON.stringify(a));
const n=(t,c,v)=>{const a=document.createElement(t);if(c)a.className=c;if(v)a.textContent=v;return a;};
const b=(c,label,v)=>{const a=n('button',c,v);a.type='button';a.setAttribute('aria-label',label);return a;};
const im=(c,src)=>Object.assign(n('img',c),{src,alt:'',decoding:'async',draggable:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let session=false, ac;
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
const legendary={id:'reserved-gravity-legendary',name:'Robot Attack Gravità — da approvare',rarity:'Leggendaria',reserved:true};
const packet=()=>'/test7/collaudo-gioco/r134-pack-art/gravita-special.webp';
function sound(action){
 try{
  if(localStorage.getItem('eclissi_muted_sfx')==='true')return;
  ac??=new AudioContext();void ac.resume().catch(()=>{});
  const t=ac.currentTime;
  const gain=ac.createGain();gain.connect(ac.destination);
  if(action==='porta'){
   const buffer=ac.createBuffer(1,ac.sampleRate*1.1,ac.sampleRate);const arr=buffer.getChannelData(0);let q=0;
   for(let i=0;i<arr.length;i++){q=q*.88+.12*(Math.random()*2-1);arr[i]=q;}
   const source=ac.createBufferSource(),bp=ac.createBiquadFilter();source.buffer=buffer;bp.type='bandpass';bp.frequency.value=280;source.connect(bp).connect(gain);
   gain.gain.setValueAtTime(.02,t);gain.gain.linearRampToValueAtTime(.19,t+.3);gain.gain.exponentialRampToValueAtTime(.001,t+1.1);source.start();return;
  }
  for(const [j,hz] of (action==='apre'?[175,260,390]:[390,520]).entries()){
   const osc=ac.createOscillator(), envelope=ac.createGain();const start=t+j*.053;
   osc.type='triangle';osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(hz*.65,start+.19);
   envelope.gain.setValueAtTime(.064,start);envelope.gain.exponentialRampToValueAtTime(.001,start+.21);osc.connect(envelope).connect(gain);osc.start(start);osc.stop(start+.22);
  }
  gain.gain.value=.45;
 }catch{}
}


function r4Mechanism(el,frame,photo,track,seat,cart,i){
 const profile='gv',node=(cls)=>{let x=document.createElement('div');x.className=cls;return x;};
 let layer=node('r4-layer'),delivery=node('r4-delivery');
 const crop=(el,x,y,w,h,src=photo.src)=>{
   el.style.backgroundImage='url("'+src+'")';
   el.style.backgroundSize=100/w+'% '+100/h+'%';
   el.style.backgroundPosition=100*x/(1-w)+'% '+100*y/(1-h)+'%';
 };
 const pos=(el,[x,y,w,h])=>{Object.assign(el.style,{left:100*x+'%',top:100*y+'%',width:100*w+'%',height:100*h+'%'});};
 const shaft=(r,carrier=true)=>{
   const [x,y,w,h]=r,well=node('r4-well');pos(well,r);crop(well,x,y,w,h);frame.style.setProperty('--r5-deck-w',w*100);frame.style.setProperty('--r5-deck-h',h*100);
   for(const side of ['left','right']){const part=node('r4-lid '+side);crop(part,x,y,w,h);well.append(part);}
   layer.append(well);
   if(carrier){let p=node('r4-carrier');crop(p,x,y,w,h);cart.prepend(p);}
 };
 const place=(lip)=>{frame.style.setProperty('--r4-lip',lip+'%');delivery.append(cart);frame.append(delivery);};
 frame.insertBefore(layer,cart);
 if(profile==='ig'){
   // An authored circular permafrost seal is split exactly along six pre-existing fractures.
   // The brass rim belongs to the architecture; it does not rotate or disappear.
   track.replaceChildren();let polys=['50% 0%,50% 50%,0% 26%,0% 0%','50% 0%,100% 0%,100% 26%,50% 50%','100% 26%,100% 76%,50% 50%','100% 76%,100% 100%,50% 100%,50% 50%','50% 100%,0% 100%,0% 76%,50% 50%','0% 76%,0% 26%,50% 50%'];
   let moves=[[-.8,-1],[.8,-1],[1.2,0],[.8,1],[-.8,1],[-1.2,0]];
   for(let j=0;j<6;j++){let p=node('r4-crystal-piece');p.style.clipPath='polygon('+polys[j]+')';p.style.setProperty('--r4-x',moves[j][0]*100+'%');p.style.setProperty('--r4-y',moves[j][1]*100+'%');track.append(p);}
   const hole=[.085,.55,.83,.145];shaft(hole);place(64.7);
 }else if(profile==='vw'){
   // The floor plate is an authored blade deck. Its central petals open into
   // the pressure chamber while the surrounding housing remains fixed.
   const wells=[[.246,.662,.508,.128],[.218,.708,.564,.067],[.216,.709,.568,.069],[.216,.709,.568,.069]];
   shaft(wells[i]);
   const wind=node('r4-air');let [x,y,w,h]=wells[i];pos(wind,[x,y-.16,w,h+.16]);layer.append(wind);
   // Rotate existing raster fan faces where the room actually has fans.
   const fans=[[[.283,.645,.084,.032],[.626,.645,.084,.032]],[],[[.032,.497,.101,.077],[.864,.497,.101,.077]],[[.05,.05,.15,.084],[.804,.05,.15,.084]]][i];
   for(const r of fans){let fan=node('r4-bearing');pos(fan,r);crop(fan,...r);layer.append(fan);}
   place(i===0?73.1:76.4);
 }else if(profile==='fd'){
   // Existing rectangular shaft and raster metal lift. The front rim is a fixed occluder.
   place(64.0);
 }else if(profile==='os'){
   // Unlatch the inner stone wheel to reveal a storage gallery. The crate is
   // already visible behind its shutters before advancing to the existing trolley/pedestal.
   const vaultRects=[[.273,.284,.454,.255],[.285,.306,.43,.242],[.275,.2735,.45,.253],[.275,.2585,.45,.253]];
   const r=vaultRects[i],vault=node('r4-vault'),cavity=node('r4-cavity');pos(vault,r);pos(cavity,r);frame.append(cavity,vault);
   for(const side of ['left','right']){let p=node('r4-vault-part '+side);crop(p,...r);vault.append(p);}
   frame.style.setProperty('--r4-source',([54.8,54.8,53.8,52.4][i])+'%');
   frame.style.setProperty('--r4-lip',([64.8,69.1,66.1,64.0][i])+'%');
   place([64.8,69.1,66.1,64.0][i]);
 }else if(profile==='gv'){
   // A real existing gravity core from the room's authored art lowers a
   // chest from outside the upper frame. The field weakens near floor contact.
   const core=document.createElement('img');core.className='r4-gravity-core';core.src=art('sfera');core.alt='';core.draggable=false;layer.append(core);
   const dais=document.createElement('img');dais.className='gv-r174-dais';dais.src=art('r174-pedana');dais.alt='';dais.draggable=false;const field=node('gv-r174-field');layer.append(dais,field);place(78.8);
 }
 el.dataset.r4Mechanism=profile;
}

function open({onClose,eco,onUpdate}={}){
 if(session)return false;session=true;let st=read(),index=0,steps=[],busy=false,dead=false,mode='',drag=null,swipe=null,timer,armed=false,watches,rotorWatches;
 // Each of the three common locks owns one temporary starting fragment; their phases persist.
 // The special lock requires its real, physically collected fragment.
 const specialAvailable=()=>localStorage.getItem(Key)==='trovato';
 if(!['trovato','usato'].includes(localStorage.getItem(Key)))st[1]=0;else if(localStorage.getItem(Key)==='usato'&&!st[1]){st[1]=1;write(st);}
  const save=()=>write([...st]);
 let receipts;try{receipts=JSON.parse(localStorage.getItem(RK)||'[]')}catch{receipts=[]}
 if(receipts[0]?.preview||/anteprima|preview/i.test(receipts[0]?.note||''))delete receipts[0];
 // Older preview receipts were limited to six approved cards and a placeholder. Replace them when opened again; they never granted inventory.
 
 if(!['trovato','usato'].includes(localStorage.getItem(Key))||receipts[1]?.preview||/anteprima|preview|nessun accredito/i.test(receipts[1]?.note||'')||receipts[1]?.cards?.some(c=>!c.id||c.reserved))delete receipts[1];
 const settled=i=>receipts[i]?.ok===true&&!receipts[i].preview&&!/anteprima|preview|nessun accredito/i.test(String(receipts[i].note||''))&&!receipts[i].cards?.some(c=>!c.id||c.reserved);
 const remember=(i,r)=>{receipts[i]=r;localStorage.setItem(RK,JSON.stringify(receipts));};
 for(let i=0;i<4;i++){if(settled(i))st[i]=3;}

 const d=n('dialog','cc-scena gv-scena');d.id='cassaforte-gravita';d.setAttribute('aria-label','Cassaforte a blocchi');
 const world=n('div','cc-world'),rail=n('div','cc-rail'),hdr=n('header','cc-top'),exit=b('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;world.append(rail);
 const subtitle=n('small','cc-sala'),status=n('p','cc-status');status.setAttribute('role','status');hdr.append(exit,n('h2','','Cassaforte a blocchi'),subtitle);
 const nav=n('nav','cc-nav'),overlay=n('section','cc-overlay');overlay.hidden=true;
 const say=t=>status.textContent=t;const central=()=>eco?.plantDeposits?.snapshot()?.active===true;
 const reward=async i=>{
  if(i===1){
   let p;
   d.dataset.riscossione='pack';
   try{p=await frameElement?.gravitaWallet?.claimPack?.();}finally{delete d.dataset.riscossione;}
   return p?.ok&&p.cards?.length===7?p:{ok:false,reason:p?.reason||'catalogo'};
  }
  if(i===0){d.dataset.r160Claim='single';let r;try{r=await frameElement?.r160SingleReward?.claim();}finally{delete d.dataset.r160Claim;}return r?.ok?{...r,note:r.already?'Carta già riscattata.':'Carta ricevuta.'}:r||{ok:false,reason:'catalogo'};}
  if(i===2){d.dataset.riscossione='true';let w;try{w=await frameElement?.gravitaWallet?.claimCarico?.();}finally{delete d.dataset.riscossione;}return w?.ok?{...w,credit:0,energy:0}:w||{ok:false};}
  return eco?.market?.creditGravitaCaveau?.('riserva')||{ok:false};
 };
 function refresh(){
  window.__eclissiR134Guides?.enter(d,'gravita',index,steps[index]?.el.querySelector('.gv-frame'));d.dataset.room=String(index+1);subtitle.textContent=rooms[index];rail.style.setProperty('--shift',(-100*index)+'%');for(const [i,s] of steps.entries()){
  s.el.inert=i!==index;s.el.dataset.phase=st[i];s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());s.seat.disabled=busy||st[i]>=1||(i===1&&!specialAvailable());s.seat.hidden=st[i]>=2;s.cart.hidden=st[i]<2;s.cart.disabled=busy||st[i]<2||settled(i);s.foil.hidden=i!==1||st[i]<3||settled(i);s.foil.disabled=busy||settled(i);
  r174Sync(s.cart,st[i]>=3);
  s.seat.setAttribute('aria-label',st[i]===1?'Meccanismo in movimento':'Inserisci il frammento');s.cart.setAttribute('aria-label',settled(i)?'Baule vuoto':st[i]>=3?'Completa la consegna':'Apri il baule');s.el.dataset.r196Settled=String(settled(i));
  }
  [...nav.children].forEach((a,i)=>{a.toggleAttribute('aria-current',i===index);a.disabled=i===index||busy;});
  say(settled(index)?'Baule vuoto. Premio ricevuto.':busy?'Meccanismo in movimento.':st[index]===0?(index===1?(!specialAvailable()?'Recupera il frammento speciale in Cantiere delle Masse Erranti.':'Trascina il frammento speciale Gravità nel volantino in bronzo.'):'Trascina un frammento Gravità nel volantino in bronzo.') :st[index]===1?'Il frammento è inserito. Il meccanismo si avvia.':st[index]===2?'Tocca il baule per aprirlo.':index===1?'Tocca il pacchetto per aprirlo.':'Tocca il baule per completare la consegna.');
  // R3: avvio automatico dopo innesto (anche per un salvataggio precedente).
  if(!dead&&!busy&&st[index]===1&&(index!==3||central()))turn(index);
 }
 function go(i){if(dead||busy||mode==='pack'||packInspect||i<0||i>3||i===index)return;if(i===3&&!central()){say('Ricostruisci la Centrale per accedere.');return}if(mode)hide();index=i;armed=false;refresh();}
 function insert(i){if(i!==index||busy||st[i]||i===3&&!central()||i===1&&!specialAvailable())return;st[i]=1;save();if(i===1)localStorage.setItem(Key,'usato');armed=false;sound('incastra');refresh();}
 function turn(i){if(dead||i!==index||busy||st[i]!==1||i===3&&!central())return;busy=true;refresh();const el=steps[i].el;el.dataset.motion='turn';window.__eclissiR82Local.play(d,"gravity",reduced.matches?.12:3.6);timer=setTimeout(()=>{if(dead)return;st[i]=2;const frame=el.querySelector('.gv-frame');frame.style.setProperty('--r174-travel',(frame.clientHeight*.798)+'px');el.dataset.motion='arrive';save();refresh();let finished=false;const finish=()=>{if(dead||finished)return;const chest=steps[i].cart,anim=chest.getAnimations().find(a=>a.animationName==='gv-r174-descend'),progress=anim?.effect?.getComputedTiming().progress;const fr=frame.getBoundingClientRect(),atRest=fr.top+fr.height*.788;if(!reduced.matches&&progress!==null&&progress!==undefined&&progress<.999){timer=setTimeout(finish,150);return;}chest.dataset.r174EndGap=String(Math.abs(chest.getBoundingClientRect().bottom-atRest));finished=true;clearTimeout(timer);steps[i].cart.removeEventListener('animationend',land);if(!reduced.matches)window.__eclissiR82Local.play(d,'brake',.35,.39);busy=false;delete el.dataset.motion;refresh();steps[i].cart.focus({preventScroll:true});};const land=e=>{if(e.target===steps[i].cart&&e.animationName==='gv-r174-descend')finish();};steps[i].cart.addEventListener('animationend',land);timer=setTimeout(finish,reduced.matches?30:3200)},reduced.matches?30:1200);}
 function bind(s,i){const {key,seat,track}=s;
  const clear=()=>{drag=null;for(const prop of ['--dx','--dy','--gv-key-sx','--gv-key-sy'])key.style.removeProperty(prop)};
  key.addEventListener('pointerdown',e=>{if(st[i]||busy)return;e.stopPropagation();const k=key.getBoundingClientRect();drag={id:e.pointerId,x:k.left+k.width/2,y:k.top+k.height/2,w:k.width,h:k.height,startX:e.clientX,startY:e.clientY};key.setPointerCapture(e.pointerId)});
  key.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const r=track.getBoundingClientRect(),rx=r.left+r.width/2,ry=r.top+r.height/2,dist=Math.hypot(e.clientX-rx,e.clientY-ry);
   const fitX=Math.min(1,r.width*.72/Math.max(1,drag.w)),fitY=Math.min(1,r.height*.72/Math.max(1,drag.h)),approach=Math.max(0,Math.min(1,(drag.w*2.7-dist)/(drag.w*2.15)));
   key.style.setProperty('--dx',(e.clientX-drag.x)+'px');key.style.setProperty('--dy',(e.clientY-drag.y)+'px');
   key.style.setProperty('--gv-key-sx',String(1+(fitX-1)*approach));key.style.setProperty('--gv-key-sy',String(1+(fitY-1)*approach));
  });
  key.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const r=track.getBoundingClientRect();const hit=Math.abs(e.clientX-(r.left+r.width/2))<=Math.max(22,r.width*.65)&&Math.abs(e.clientY-(r.top+r.height/2))<=Math.max(22,r.height*.65),short=Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<8;clear();if(hit)insert(i);else if(short){armed=true;key.setAttribute('aria-pressed','true');}});
  key.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)clear()});
  key.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)clear()});key.onclick=()=>{if(!st[i]){armed=true;key.setAttribute('aria-pressed','true');say('Tocca l’incavo del volantino in bronzo.')}};seat.onclick=()=>{if(!st[i]&&armed)insert(i)};}
 const hide=()=>{if(d.dataset.r160Settling)return;removePack();mode='';overlay.hidden=true;overlay.replaceChildren();if(!dead)refresh();};
 // The exact receipt presentation of Camera dei Quattro Riflessi: real
 // collectibles eject in the room and the single card is already face up.
 function receipt(result,at){
  if(result.cards?.length){nativeCards(result,at);return;}
  nativeResources(result,at);
 }
 // Native seven-card opening from Fulmine / Luce, including the actual
 // fold, draggable seal, tray motion, and native face-flip animation.
 const create=n, makeButton=b, label=(el,v)=>{el.setAttribute('aria-label',v);return el;};
 const publicArt=p=>new URL('../../assets/'+p,base).href;
 let packHost=null,packInspect=null;
 function closePackInspect(){
   if(!packInspect)return;const {panel,source}=packInspect;panel.remove();packInspect=null;source.focus({preventScroll:true});
 }
 function removePack(){closePackInspect();packHost?.remove();packHost=null;}
 function nativeHost(){
   removePack();overlay.hidden=true;overlay.replaceChildren();const host=n('section','f1-room cc-native-pack');host.setAttribute('open','');d.append(host);packHost=host;return host;
 }
 function nativeDone(cls,txt,fn){const ctl=b('jade-key '+cls,txt,txt);ctl.onclick=fn;return ctl;}
 function finishButton(display){
   const done=nativeDone('f1-done','Fatto',()=>{window.EclissiRewardFx?.finishReceipt?.(display,hide)??hide();});
   done.dataset.r80Manual='true';return done;
 }

 function nativeResources(result,at){
   const host=nativeHost();mode='receipt';host.dataset.presentation='receipt';
   const display=label(create('section','f1-resources'), 'Premi del baule');
   display.dataset.r80Delivery=result.already?'replay':result.preview?'preview':'earned';
   display.style.setProperty('--x','50%');display.style.setProperty('--y','49%');display.style.setProperty('--w','78%');
   const stack=create('ul','f1-loot');stack.dataset.count=String([result.credit,result.energy,result.repairs,result.normal].filter(Boolean).length);
   const labels=[['Crediti Gravità',result.credit,'central'],['Energia Gravità',result.energy,'resource'],['Riparazioni',result.repairs,'repair'],['Crediti normali',result.normal,'normal']];
   for(const [i,[name,n,kind]] of labels.entries()){
    if(!n)continue;
    const li=create('li','f1-item'),figure=create('span','f1-loot-art'),value=create('strong','f1-amount'),caption=create('span','f1-loot-caption');
    li.dataset.kind=kind;li.style.setProperty('--stamp',i);figure.setAttribute('aria-hidden','true');
    if(kind==='resource'||kind==='central'){
      const module=kind==='central'?'crediti':'energia';
      figure.append(im('f1-loot-icon gv-gravita-module',art('modulo-'+module)));
    }
    if(kind==='repair'){
     // The repair gauge artwork is the exact HomePilotMark wrench-and-crystal glyph.
     figure.innerHTML='<svg viewBox="-16 -13 26 26" aria-hidden="true"><defs><linearGradient id="f1-filo-metal" x2=".95" y2=".7"><stop stop-color="#835735"/><stop offset=".23" stop-color="#f8dda0"/><stop offset=".49" stop-color="#b48149"/><stop offset=".7" stop-color="#fff0b0"/><stop offset="1" stop-color="#795031"/></linearGradient><linearGradient id="f1-filo-glass" x2=".2" y2="1"><stop stop-color="#b5ecda"/><stop offset=".42" stop-color="#529f94"/><stop offset=".68" stop-color="#24686a"/><stop offset="1" stop-color="#123335"/></linearGradient></defs><path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-5-3v-3z" fill="url(#f1-filo-metal)" stroke="#cead74" stroke-width=".55"/><path d="M-12-5v7m17-7v7M-9 10h11" fill="none" stroke="#553c29" stroke-width=".85"/><path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill="url(#f1-filo-glass)" stroke="#c9dbac" stroke-width=".66"/><path d="M-4-7v13m-4-8 4-2 4 2m-7 4 3 2 3-2" stroke="#daf6d5" stroke-width=".45" opacity=".72" fill="none"/></svg>';
    }
    // Exact normal credit ResourceGlyph from the official Helios wallet.
    if(kind==='normal')figure.innerHTML='<svg aria-hidden="true" viewBox="0 0 26 26"><path d="m3 12 4-6 12-2 5 4-3 8-13 3-5-3z" fill="#926635"/><path d="m3 11 4-6 12-2 5 4-4 7-12 3z" fill="#e8bf71"/><path d="m7 10 2-3 9-2 3 2-2 4-10 3z" fill="#70522e"/><path d="m17 7-5 1-2 3 5-1" fill="none" stroke="#ffe3a1" stroke-width="1.7"/><path d="m7 18 13-3 3-5" fill="none" stroke="#f8d796"/></svg>';
    value.textContent='+'+n;caption.textContent=name;li.append(figure,value,caption);stack.append(li);
   }
   const note=create('p','f1-receipt-note');note.textContent=result.already?'Già riscattati':'Premi ricevuti';
   const footer=create('div','f1-prize-footer');footer.append(finishButton(display));
   display.append(stack,note);if(result.note&&(result.credit<result.nominalCredits||result.energy<result.nominalEnergy))display.append(create('p','cc-native-note',result.note));display.append(footer);host.append(display);footer.lastChild.focus({preventScroll:true});
 }
 function currentFace(cls,id){
   const el=create('span',cls+' gv-native-face r197-card-face-host');
   // The front remains a single face: the existing card CSS manages the
   // turn, while this native host occupies exactly the old image rectangle.
   if(cls==='f1-card-front')Object.assign(el.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',transition:'transform 330ms cubic-bezier(.21,.82,.22,1), opacity 150ms ease',backfaceVisibility:'hidden',filter:'drop-shadow(0 3px 4px #000b)'});
   else Object.assign(el.style,{display:'block',width:'min(390px,100%,calc((100dvh - 140px) * .666667))',height:'auto',aspectRatio:'2 / 3',maxHeight:'100%',minHeight:'0',filter:'drop-shadow(0 6px 14px #000b)'});

   el.dataset.cardId=id||'';
   // Render the canonical owned card with the exact native Shop face. Never
   // use the legacy art URL from a receipt as a substitute for the real card.
   const bridge=window.frameElement?.r197RewardFace;
   if(id&&bridge?.canFace?.(id)&&bridge?.mountFace?.(el,id))return el;
   el.dataset.r197Unavailable='true';el.textContent='Carta non disponibile';el.setAttribute('role','status');Object.assign(el.style,{display:'grid',placeItems:'center',background:'#17252c',color:'#ffe4b2',fontSize:'12px'});
   return el;
 }
  function nativeCards(result,at=1){
   const host=nativeHost();mode='receipt';host.dataset.presentation='receipt';const list=result.cards||[],single=list.length===1;
   const display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta del baule':'Sette carte Gravità del pacchetto');
   display.dataset.r80Delivery=result.already?'replay':(result.preview||/anteprima|preview/i.test(String(result.note||'')))?'preview':'earned';
   const grid=create('div','f1-card-grid'),caption=create('p','f1-sample-caption'),guide=create('p','f1-card-guide');
   caption.textContent=single?'Carta del baule':'Pacchetto Gravità';let count=single?1:0;
   const updateGuide=()=>{guide.textContent=single||count===list.length?'Tocca una carta per esaminarla':'Tocca una carta coperta · '+count+'/'+list.length;};
   updateGuide();
   for(const [i,{id,name,rarity,path,reserved}] of list.entries()){
     const card=makeButton('f1-card',single?'Esamina · '+name+' · '+rarity:'Volta carta '+(i+1));card.dataset.cardId=id||'';card.dataset.rarity=rarity;card.dataset.girata=String(single);card.style.setProperty('--stamp',i);if(single)card.disabled=true;
     const front=currentFace('f1-card-front',reserved?null:id);
     const back=im('f1-card-back',publicArt('deck-backs/neutral_starter.png'));if(!reserved)front.fetchPriority='high';back.fetchPriority='high';
     const words=create('span','f1-card-caption');words.textContent=name+' · '+rarity;words.hidden=!single;
     front.addEventListener('error',()=>{card.dataset.errore='true';words.hidden=false;},{once:true});
     card.append(back,front,words);
     card.addEventListener('click',()=>{
       if(card.dataset.girata==='true'){
         if(reserved)return;
         closePackInspect();
         const panel=label(create('section','f1-inspect'),'Esamina · '+name),full=currentFace('f1-inspect-card',id);full.setAttribute('aria-label',name+' · '+rarity);
         const done=nativeDone('f1-done','Fatto',closePackInspect);
         panel.addEventListener('click',e=>{if(e.target===panel)closePackInspect();});
         panel.append(full,done);host.append(panel);packInspect={panel,source:card};done.focus({preventScroll:true});return;
       }
       card.dataset.girata='true';card.setAttribute('aria-label','Esamina · '+name+' · '+rarity);words.hidden=false;count++;updateGuide();if(!window.EclissiRewardFx)sound('incastra');
     });
     grid.append(card);
   }
   const footer=create('div','f1-prize-footer');footer.append(finishButton(display));
   display.append(caption,grid,guide,create('p','cc-native-note',result.note||''),footer);host.append(display);if(single){const one=grid.querySelector('button');setTimeout(()=>{if(one?.isConnected){one.disabled=false;one.focus({preventScroll:true});}},reduced.matches?30:580);}else grid.querySelector('button')?.focus({preventScroll:true});
 }
 function openPack(){
   if(mode||busy||st[1]<2||settled(1))return;mode='pack';const host=nativeHost();host.dataset.presentation='unbox';
   const box=label(create('section','f1-unbox unboxing'),'Apertura pacchetto Gravità');box.dataset.stage='sealed';
   box.style.setProperty('--back','url("'+publicArt('deck-backs/neutral_starter.png')+'")');
   const pack=create('div','slipcase'),skin=im('foil',packet()),tray=create('div','inner-tray'),hint=create('footer');
   tray.append(create('span','case-back'));pack.append(tray,skin);box.append(pack,hint);host.append(box);
   const cancel=nativeDone('cc-native-cancel','Chiudi',hide);host.append(cancel);
    function control(seal,finish){
     const labelText=seal?'Tira il sigillo a destra':'Tira il vassoio verso il basso';
     hint.textContent=labelText+'. Puoi anche toccarlo.';
     const button=makeButton(seal?'seal-pull':'tray-pull',labelText);
     const mark=create('span',seal?'sticker':'');mark.setAttribute('aria-hidden','true');
     if(seal)mark.append(create('i'));else mark.textContent='↓';
     button.append(mark);
     let drag=null,done=false,noClickUntil=0;
     const complete=()=>{if(done)return;done=true;finish();};
     button.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.isPrimary||e.button!==0||drag)return;
      button.setPointerCapture(e.pointerId);pack.dataset.grab='true';
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:0,travel:seal?Math.min(83,Math.max(52,button.parentElement.offsetWidth*1.40)):Math.min(112,Math.max(64,pack.getBoundingClientRect().height*.48))};});
     function move(e){if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=seal?dx:dy,cross=Math.abs(seal?dy:dx);
      if(!drag.axis&&Math.max(Math.abs(len),cross)>7)drag.axis=Math.abs(len)>cross?'along':'across';
      drag.p=drag.axis==='along'?Math.min(1,Math.max(0,len/Math.max(1,drag.travel))):0;
      pack.style.setProperty('--pull',drag.p);}
     function end(e,cancel){if(!drag||e.pointerId!==drag.id)return;if(!cancel)move(e);
      const {p,x,y}=drag;drag=null;delete pack.dataset.grab;pack.style.removeProperty('--pull');
      if(!cancel&&p>=.66)complete();else if(cancel||Math.hypot(e.clientX-x,e.clientY-y)>10)noClickUntil=performance.now()+360;}
     button.addEventListener('pointermove',move);button.addEventListener('pointerup',e=>end(e,false));
     for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,e=>end(e,true));
     button.addEventListener('keydown',e=>{if(e.key===(seal?'ArrowRight':'ArrowDown')){e.preventDefault();if(!e.repeat)complete();}});
     button.addEventListener('click',e=>{if(!drag&&(e.detail===0||performance.now()>=noClickUntil))complete();});return button;
    }

    const tamper=create('div','tamper');
    const seal=control(true,()=>{tamper.remove();box.dataset.stage='tray';if(!window.EclissiRewardFx)sound('incastra');
      const pull=control(false,()=>{pack.dataset.away='true';pull.disabled=true;hint.textContent='Preparazione delle sette carte…';cancel.disabled=true;
       setTimeout(async()=>{if(dead||packHost!==host)return;
        d.dataset.r160Settling='true';let r;try{r=await reward(1);}catch{r={ok:false};}finally{delete d.dataset.r160Settling;}if(dead||packHost!==host)return;
        if(!r?.ok){cancel.disabled=false;hint.textContent=r?.reason==='legendary_pending'?'La ricompensa esclusiva è in preparazione. Il baule resta disponibile.':'Le carte non sono disponibili; chiudi e riprova.';return;}
        remember(1,r);st[1]=3;save();refresh();if(r.already){hide();return;}nativeCards(r);
       },reduced.matches?30:450);
      });
      tray.append(pull);pull.focus({preventScroll:true});
    });
    tamper.append(seal);pack.append(tamper);seal.focus({preventScroll:true});
 }

 async function claim(i){if(busy||mode||i!==index||st[i]<2||settled(i))return;if(i===1&&st[i]>=3){openPack();return}busy=true;steps[i].el.dataset.motion='open';if(!window.EclissiRewardFx?.chestOpen('gravita'))sound('apre');const opened=await r174Open(steps[i].cart,reduced.matches,()=>!dead);if(dead)return;if(!opened){busy=false;delete steps[i].el.dataset.motion;refresh();say('Baule non disponibile. Riprova.');return}st[i]=3;save();refresh();delete steps[i].el.dataset.motion;if(i===1){busy=false;refresh();const el=steps[i].el;el.dataset.motion='pack';window.EclissiRewardFx?.play('reveal');say('Tocca il pacchetto per aprirlo.');setTimeout(()=>{if(el.dataset.motion==='pack')delete el.dataset.motion;},850);return}let r;try{r=await reward(i)}catch{r={ok:false}}busy=false;if(!r?.ok){st[i]=2;save();refresh();say('Premio non disponibile. Riprova.');return}remember(i,r);refresh();onUpdate?.();if(!r.already)receipt(r,i);}
 for(let i=0;i<4;i++){const el=n('div','cc-pane gv-pane'),frame=n('div','gv-frame'),photo=im('gv-photo',art('sala-'+(i+1))),door=im('gv-r10-metal',art('rotore-r10')),track=n('div','gv-door-track'),seat=b('gv-seat','Inserisci il frammento'),key=b('gv-key','Frammento '+(i===1?'speciale':'comune')),cart=b('gv-cart','Apri il baule'),foil=b('gv-foil','Apri il pacchetto');
  /* R10: projected key-and-rotor */
  const fragment=art((i===1?'frammento-speciale':'frammento-comune')+'-r10');
  const plane=n('div','gv-r10-plane'),rotor=n('div','gv-r10-rotor'),recess=n('span','gv-r10-recess'),socket=n('span','gv-r10-socket');
  socket.style.setProperty('--gv-r10-mask','url("'+fragment+'")');
  recess.append(socket);
  rotor.append(door,recess,im('gv-r10-installed',fragment));plane.append(rotor);
  key.append(im('gv-gem',fragment));cart.append(im('gv-cart-img',art('r250-closed')),im('gv-cart-open',art('r250-opened')));const chestCanvas=n('canvas','gv-r174-chest');chestCanvas.width=422;chestCanvas.height=429;chestCanvas.setAttribute('aria-hidden','true');cart.append(chestCanvas);foil.append(im('gv-pack',packet()));
  track.append(plane);frame.append(photo,track,seat,key,cart,foil);r4Mechanism(el,frame,photo,track,seat,cart,i);el.append(frame);rail.append(el);const s={el,seat,track,key,cart,foil};steps.push(s);bind(s,i);cart.onclick=()=>claim(i);foil.onclick=openPack;const ctl=b('cc-step','Vai a '+rooms[i],String(i+1));ctl.onclick=()=>go(i);nav.append(ctl);}
 const filters=document.createElementNS('http://www.w3.org/2000/svg','svg');filters.setAttribute('aria-hidden','true');filters.setAttribute('width','0');filters.setAttribute('height','0');filters.classList.add('gv-filters');filters.innerHTML=`<defs><filter id="gv-gravita-module-filter" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" result="chroma" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2 1 1 0 -0.12"/><feComponentTransfer in="chroma" result="mask"><feFuncA type="linear" slope="2.4" intercept="-0.10"/></feComponentTransfer><feColorMatrix in="SourceGraphic" result="violet" type="matrix" values=".14 .76 .12 0 0   .08 .36 .15 0 0   .12 .44 .67 0 0   0 0 0 1 0"/><feComposite in="violet" in2="mask" operator="in" result="tinted"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tinted"/></feMerge></filter></defs>`;
 d.append(world,hdr,status,nav,overlay,filters);document.body.append(d);
 world.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||busy||mode)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId)});world.addEventListener('pointerup',e=>{if(swipe?.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.3)go(index+(dx<0?1:-1))});world.addEventListener('pointercancel',()=>{swipe=null});
 function close(){if(dead||busy||d.dataset.r160Settling)return;dead=true;session=false;clearTimeout(timer);watches?.disconnect();rotorWatches?.disconnect();if(ac){void ac.close().catch(()=>{});ac=null;}d.close();d.remove();onClose?.();}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(packInspect)closePackInspect();else if(mode)hide();else close()};
 try{const p=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(p&&f){const update=()=>d.style.setProperty('--cc-hud',Math.max(0,p.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');watches=new ResizeObserver(update);watches.observe(p);watches.observe(f);update()}}catch{}
 d.showModal();
 // Measure the actual projected artwork on phones with varying browser chrome,
 // rather than stretching an already elliptical texture while spinning it.
 const register=()=>{for(const s of steps){const a=s.track.getBoundingClientRect();if(a.height>0&&a.width>0){const ratio=a.width/a.height;if(ratio>.3&&ratio<1.3)s.track.style.setProperty('--gv-r10-ratio',String(ratio))}}};
 register();if(typeof ResizeObserver==='function'){rotorWatches=new ResizeObserver(register);for(const s of steps)rotorWatches.observe(s.track);}
 refresh();exit.focus({preventScroll:true});return true;
}
window.GravitaLocks=Object.freeze({open});})();

/* R80 reward hook */

/* R134: scene-specific civilian custodians. Presentation-only, no reward state. */
;(()=>{'use strict';if(window.__eclissiStageStorage!==true||window.__eclissiR134Guides)return;
const script=document.currentScript?.src;if(!script)return;const base=new URL(script.slice(0,script.indexOf('/campagna/')+10)+'lock-guides/');
const guides={"luce":{"0":["Alba","Il riflesso si risveglia soltanto quando il frammento combacia con il suo incavo.",25,75,25],"2":["Elian","Questo specchio ha un cuore insolito. Il frammento che gli manca non somiglia agli altri.",25,75,25]},"acqua":{"0":["Marino","La roccia riconosce il suo frammento. Solo allora la corrente può riportare il baule a galla.",39,90,19],"1":["Lidia","Guarda l’incavo nella pietra: ha una forma che non avevo mai visto. Il frammento dev’essere speciale.",39,90,19]},"ombra":{"0":["Mara","Il suggello riconosce il frammento e libera il carretto. Senza quello adatto il binario resta vuoto.",22,78,24],"1":["Dario","Questo suggello ha un disegno diverso. Il suo frammento è sfuggito anche alle mie ricerche.",22,78,24]},"metallo":{"0":["Gilda","L’argano si avvia quando l’incastro in acciaio riconosce il frammento corretto.",23,82,24],"1":["Ruben","Questa serratura è lavorata in modo insolito. Le sue tacche non appartengono ai frammenti comuni.",23,82,24]},"ghiaccio":{"0":["Ivar","Il gelo è ostinato: serve il frammento che combacia con la frattura per liberare il baule.",22,86,22],"1":["Agata","La frattura di questo blocco è differente. Nessun frammento comune è riuscito a scioglierne il segreto.",22,86,22]},"vento":{"0":["Arianna","Con il frammento adatto il mozzo richiama la corrente e la vela accompagna il baule.",22,78,24],"1":["Nadir","Questa rosa ascolta una forma di frammento che non conosco. Il vento non me ne ha ancora svelato il luogo.",22,78,24]},"fuoco":{"0":["Selma","Il disco di rame conduce il calore solo con il frammento che si adatta al suo incavo.",22,77,24],"1":["Bruno","Le incisioni di questo disco non sono comuni. Il frammento che lo risveglia è altrettanto raro.",22,77,24]},"terra":{"0":["Rosa","La ruota di pietra custodisce il baule. Bisogna accordare l’incavo al frammento adatto.",23,78,24],"1":["Silvano","Questa pietra è scolpita diversamente dalle altre. Non ho ancora scoperto quale frammento le appartenga.",23,78,24]},"gravita":{"0":["Nova","Il volantino in bronzo risponde al frammento giusto e cambia il peso del baule.",22,85,22],"1":["Orion","Quell’incastro appartiene a un altro equilibrio. Il frammento che cerca non è uno di quelli comuni.",22,85,22]}};
const sessions=new WeakMap();
const key=(city,index)=>'eclissi.collaudo.'+city+'.guide-serrature.v1.'+index;
const seenMemory=new Set();function wasSeen(k){if(seenMemory.has(k))return true;try{return localStorage.getItem(k)==='1'}catch{return false;}}
function remember(k){seenMemory.add(k);try{localStorage.setItem(k,'1')}catch{}}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el}
const css=`
dialog .r134-custode{position:absolute!important;left:var(--r134-x);top:var(--r134-y);height:var(--r134-h);width:auto!important;min-width:0!important;min-height:0!important;aspect-ratio:var(--r134-ratio);transform:translate(-50%,-100%);z-index:3;isolation:isolate;display:block;padding:0!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
dialog .r134-custode[data-r134-city=acqua],dialog .r134-custode[data-r134-city=ghiaccio]{z-index:6}
dialog .r134-custode::before{content:"";position:absolute;bottom:-1%;left:13%;width:79%;height:4%;background:radial-gradient(ellipse,#060a0de6 10%,#0a11198c 46%,transparent 73%);z-index:-1;pointer-events:none}
dialog .r134-figure{display:block;width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(1.3px 1.8px 1.6px #160e0b78);pointer-events:none}
dialog .r134-custode:focus:not(:focus-visible){outline:none!important}
dialog .r134-custode:focus-visible{outline:2px solid #fff3bd!important;outline-offset:3px}
dialog .r134-guide-layer{position:absolute;inset:0;pointer-events:none;z-index:23;overflow:hidden}
dialog .r134-guide-layer [hidden]{display:none!important}
dialog .r134-speech{position:absolute;pointer-events:auto;left:50%;top:max(calc(var(--stanza-bordo-hud,var(--cc-hud,var(--citta-interior-hud,0px))) + 65px),9%);bottom:auto;transform:translateX(-50%);width:min(calc(100% - 24px),480px);box-sizing:border-box;display:grid;grid-template-columns:clamp(74px,23%,132px) 1fr;overflow:hidden;border:1px solid #bd9f66;border-radius:12px;background:#172a38;color:#fff4db;box-shadow:0 8px 26px #000a;font-family:Georgia,serif;text-align:left}
dialog .r134-portrait{display:block;width:100%;height:100%;min-height:110px;max-height:none;background:#10222b;position:relative;overflow:hidden}
dialog .r134-portrait img{position:absolute;top:-2%;left:50%;height:420%;width:auto;max-width:none;transform:translateX(-50%);object-fit:contain;object-position:center top}
dialog .r134-speech .vt-resident-copy{padding:10px 12px}
dialog .r134-speech .vt-resident-copy h3{margin:0 0 .34rem;color:#ffe1a3;font-size:clamp(.95rem,3.8vw,1.22rem)}
dialog .r134-speech .vt-resident-copy p{margin:.25rem 0 .56rem;font-size:clamp(.84rem,3.5vw,1rem);line-height:1.32}
dialog .r134-speech .vt-resident-next{float:right;min-height:44px;padding:4px 18px;font:700 .88rem/1.1 Georgia,serif;cursor:pointer;color:#fff0c8;border:1px solid #bd9f66;border-radius:40px;background:linear-gradient(#247d79,#103c40);box-shadow:inset 0 2px 6px #9ee2d28c,0 3px 4px #071a27}
`;const style=node('style','r134-lock-guide-style');style.textContent=css;document.head.append(style);
const asset=(city,index)=>new URL(city+'-'+(index===0?'comune':'speciale')+'.webp',base).href;
// R142 painted inspection sprites; original portrait remains the dialogue identity.
const motion=(city,index,still)=>new URL('r142/'+city+'-'+(index===0?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;
const media=matchMedia('(prefers-reduced-motion: reduce)');
// R166: the resident remains alive during dialogue, after opening and at rest; pause only if genuinely obscured.
const blocked=(frame)=>!frame||!!frame.closest('[inert]')||[...(frame.closest('dialog')?.querySelectorAll('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample')||[])].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));
const studyGeometry={"luce":[[27,68,31,false],[73,68,31,true]],"acqua":[[29,89,29,false],[61,89,29,true]],"ombra":[[20.5,69,34,false],[79.5,69,34,true]],"metallo":[[21,77,32,false],[79,77,32,true]],"ghiaccio":[[25,82,31,false],[26,82,31,false]],"vento":[[28,63,30,false],[73,63,30,true]],"fuoco":[[22,72,32,false],[78,72,32,true]],"terra":[[21,75,31,false],[79,75,31,true]],"gravita":[[43,73,30,true],[43,73,30,true]]};
const studyRatio={"metallo-speciale":[245,650],"terra-comune":[245,650],"acqua-speciale":[213,650],"vento-comune":[252,650],"ghiaccio-speciale":[238,650],"ghiaccio-comune":[228,650],"acqua-comune":[220,650],"vento-speciale":[243,650],"gravita-comune":[221,650],"ombra-comune":[216,650],"luce-speciale":[207,650],"luce-comune":[209,650],"fuoco-speciale":[210,650],"fulmine-comune":[356,650],"ombra-speciale":[205,650],"fuoco-comune":[252,650],"metallo-comune":[213,650],"fulmine-speciale":[356,650],"terra-speciale":[239,650],"gravita-speciale":[212,650]};
// Fit the requested scene-space left/right placement to the real visible crop (square Acqua plates, tall 9:16 plates and Fold differ).
function fitStudy(b){const f=b.parentElement,geo=studyGeometry[b.dataset.r134City]?.[Number(b.dataset.r134Room!=="0")];if(!f||!geo)return;const r=f.getBoundingClientRect(),panel=f.closest('.cc-pane,.f1-world'),dlg=f.closest('dialog'),offset=(panel?.getBoundingClientRect().left||0)-(dlg?.getBoundingClientRect().left||0),left=r.left-offset;if(!r.width||!r.height)return;const ratio=studyRatio[b.dataset.r134City+'-'+(b.dataset.r134Room==='0'?'comune':'speciale')];const h=r.height*geo[2]/100,half=h*(ratio?ratio[0]/ratio[1]:.35)/2;const guard=9;let lo=guard+half,hi=innerWidth-guard-half;const desired=left+r.width*geo[0]/100;const sock=(desired<lo||desired>hi)?f.querySelector('.cc-seat,.os-seat,.cv-seat,.ig-seat,.vw-seat,.fd-seat,.gv-seat,.f1-alloggio'):null;if(sock){const k=sock.getBoundingClientRect(),bottom=r.top+r.height*geo[1]/100;if(k.width>0&&k.height>0&&bottom>k.top&&bottom-h<k.bottom){if(geo[3]&&k.right-offset+5+half<=hi)lo=Math.max(lo,k.right-offset+5+half);else if(!geo[3]&&k.left-offset-5-half>=lo)hi=Math.min(hi,k.left-offset-5-half);}}const center=hi>=lo?Math.min(hi,Math.max(lo,desired)):innerWidth/2;const val=((center-left)/r.width*100).toFixed(3)+'%';if(b.style.getPropertyValue('--r134-x')!==val)b.style.setProperty('--r134-x',val);}

function motionState(s){for(const [i,b] of s.buttons){const im=b.querySelector('img');if(!im||im.dataset.r142Failed)continue;if(s.active===i)fitStudy(b);const still=media.matches||document.hidden||!s.dialog.open||s.active!==i||blocked(b.closest('.cc-pane,.f1-world')||b.parentElement);const next=motion(b.dataset.r134City,i,still);if(im.src!==next)im.src=next;im.dataset.r142Pose=still?'study-still':'study-motion';}}
function makeSession(dialog){const layer=node('div','r134-guide-layer vt-resident-layer');layer.dataset.speaking='false';const speech=node('section','r134-speech vt-resident-speech');speech.hidden=true;speech.setAttribute('aria-label','Dialogo del custode');const portrait=node('span','r134-portrait vt-resident-portrait'),photo=node('img','');photo.alt='';portrait.setAttribute('aria-hidden','true');portrait.append(photo);const copy=node('div','vt-resident-copy'),name=node('h3',''),quote=node('p','');quote.setAttribute('aria-live','polite');const next=node('button','vt-resident-next jade-key','Continua');next.type='button';copy.append(name,quote,next);speech.append(portrait,copy);layer.append(speech);dialog.append(layer);
const s={dialog,layer,speech,photo,name,quote,buttons:new Map(),active:null,open:null,serial:0};sessions.set(dialog,s);
const close=()=>{if(s.open!==null)s.buttons.get(s.open)?.setAttribute('aria-expanded','false');s.open=null;speech.hidden=true;layer.dataset.speaking='false';motionState(s);};s.close=close;
const refresh=()=>motionState(s),observe=new MutationObserver(refresh);observe.observe(dialog,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','data-phase','open']});media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('resize',refresh);dialog.addEventListener('transitionend',refresh);
next.addEventListener('click',()=>{let b=s.buttons.get(s.open);close();b?.focus({preventScroll:true});});
dialog.addEventListener('pointerdown',e=>{if(s.open!==null&&!e.target.closest('.r134-speech,.r134-custode'))close();},true);
dialog.addEventListener('close',()=>{s.serial++;close();observe.disconnect();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('resize',refresh);dialog.removeEventListener('transitionend',refresh);},{once:true});return s;}
function enter(dialog,city,index,frame){if(!frame)return;let s=sessions.get(dialog)||makeSession(dialog);if(s.active===index){motionState(s);return;}s.active=index;s.serial++;s.close();const g=guides[city]?.[index];if(!g||!frame)return;let b=s.buttons.get(index),src=asset(city,index);if(!b){b=node('button','r134-custode');b.type='button';b.dataset.r134City=city;b.dataset.r134Room=String(index);b.setAttribute('aria-label','Parla con '+g[0]+', custode');b.title=g[0];b.setAttribute('aria-expanded','false');const geo=studyGeometry[city]?.[Number(index!==0)]||[g[2],g[3],g[4],false],ratio=studyRatio[city+'-'+(index===0?'comune':'speciale')];b.style.setProperty('--r134-x',geo[0]+'%');b.style.setProperty('--r134-y',geo[1]+'%');b.style.setProperty('--r134-h',geo[2]+'%');b.style.setProperty('--r134-ratio',ratio?ratio.join('/'):'0.35');b.dataset.r166Facing=geo[3]?'left':'right';const img=node('img','r134-figure');img.alt='';img.draggable=false;img.style.transform=geo[3]?'scaleX(-1)':'none';img.addEventListener('load',()=>b.style.setProperty('--r134-ratio',img.naturalWidth+'/'+img.naturalHeight));img.addEventListener('error',()=>{if(!img.dataset.r142Failed){img.dataset.r142Failed='true';img.src=src;}});b.append(img);frame.append(b);s.buttons.set(index,b);motionState(s);b.onclick=()=>{if(s.active!==index||frame.closest('[inert]')||dialog.querySelector('.cc-native-pack,.f1-unbox,.f1-resources,.f1-inspect,.f1-sample'))return;if(s.open===index)s.close();else speak();};}
function speak(){if(s.active!==index||!dialog.open)return;s.close();s.open=index;s.name.textContent=g[0];s.quote.textContent=g[1];s.photo.src=src;s.speech.setAttribute('aria-label','Dialogo con '+g[0]);s.speech.hidden=false;s.layer.dataset.speaking='true';b.setAttribute('aria-expanded','true');remember(key(city,index));motionState(s);}
const stamp=s.serial;for(const delay of [550,1100,1700])setTimeout(()=>{if(s.serial===stamp&&s.active===index&&dialog.open)motionState(s);},delay);requestAnimationFrame(()=>{if(s.serial===stamp&&s.active===index&&dialog.open&&!wasSeen(key(city,index)))speak();});}
window.__eclissiR134Guides=Object.freeze({enter});})();
