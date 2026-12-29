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
if(window.__eclissiStageStorage!==true||new URLSearchParams(location.search).get('c')!=='luce')return;
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const fxNames=['incastro','scarica','pavimento','pedana','baule'];
const cityAudio=on=>{if(on)root.dataset.salaFrammento='aperta';else delete root.dataset.salaFrammento;root.dispatchEvent(new Event('luce:presenza'));};
const ref=name=>new URL(name,base).href;
const publicArt=p=>new URL('../../assets/'+p,base).href;
const chamberSpecs=Object.freeze([
 {id:'sinistra',label:'Sala delle risorse',index:-1,prefix:'sin-'},
 {id:'centro',label:'Sala centrale',index:0,prefix:''},
 {id:'destra',label:'Sala delle riserve della Centrale',index:1,prefix:'des-'},
 {id:'quarta',label:'Sala del pacchetto speciale',index:2,prefix:'quarta-',geometry:{seated:[.50,.218,.092]}},
]);
const geometry={
 piece:[.50,.835,.092],socket:[.50,.218,.092],seated:[.50,.218,.092],pit:[.50,.775,.535,.096],
 lift:[.50,.778,.33],chest:[.50,.757,.235],display:[.50,.58,.67],
};
const mapRoom=(s,n)=>n==='sala'?'riflessi-'+s.id+'.webp':n==='alloggio'?'alloggio-'+(s.index===2?'speciale':'comune')+'.svg':n==='frammento'?'prisma-'+(s.index===2?'speciale':'comune')+'.svg':n==='pacchetto'?'/test7/collaudo-gioco/r134-pack-art/luce-special.webp':'../../fulmine/frammento/'+n+'.webp';
const preload=new Map(), sampleBytes=new Map();
const mirrorArt=new Image();mirrorArt.src=ref('specchio-r8.webp');
for(const room of chamberSpecs.filter(s=>s.id!=='destra'))for(const name of ['sala','frammento','alloggio','scarica','bagliore','pacchetto']){
 const id=mapRoom(room,name);if(preload.has(id))continue;
 const im=new Image();im.decoding='async';im.src=ref(id);preload.set(id,im);
}
const download=name=>{
 if(!sampleBytes.has(name))sampleBytes.set(name,fetch(ref('../../fulmine/frammento/'+name+'.ogg')).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
 return sampleBytes.get(name);
};
const foleyAllowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return true;}};
const create=(name,cls)=>Object.assign(document.createElement(name),{className:cls});
const label=(el,text)=>{el.setAttribute('aria-label',text);return el;};
const makeButton=(cls,text)=>{const b=label(create('button',cls),text);b.type='button';return b;};
const img=(src,cls)=>Object.assign(create('img',cls),{src,alt:'',decoding:'async',draggable:false});
const raster=(room,name,cls)=>img(ref(mapRoom(room,name)),cls);
const pct=x=>(x*100).toFixed(4)+'%';
function position(node,[x,y,w,h]){
 node.style.setProperty('--x',pct(x));node.style.setProperty('--y',pct(y));
 if(w)node.style.setProperty('--w',pct(w));if(h)node.style.setProperty('--h',pct(h));
}
const doorSvg='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
const arrowSvg=dir=>'<svg aria-hidden="true" width="16" height="24" viewBox="0 0 16 24"><path d="'+(dir<0?'M12 3L4 12l8 9':'M4 3l8 9-8 9')+'" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function attachRoomHud(dialog,room){
 let pending=0,target,hud,closed=false;
 const offsets=[],viewports=[],watchers=[];
 const refresh=()=>{
  if(closed||!target||!hud)return;
  const offset=offsets.reduce((sum,frame)=>sum+frame.getBoundingClientRect().top+frame.clientTop,0);
  const localTop=dialog.getBoundingClientRect().top;
  const safe=Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-offset-localTop));
  dialog.style.setProperty('--stanza-bordo-hud',safe+'px');
 };
 const wake=()=>{
  refresh();
  window.cancelAnimationFrame(pending);
  pending=window.requestAnimationFrame(refresh);
 };
 try{
  for(let scope=window,depth=0;scope!==scope.parent&&depth<6;scope=scope.parent,depth++){
   const frame=scope.frameElement;
   if(!frame)break;
   offsets.push(frame);
   const upper=frame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(upper){hud=upper;target=frame;break;}
  }
  if(target&&hud){
   target.dataset.internoImmersivo=room;
   for(const v of [window,...offsets.map(f=>f.ownerDocument.defaultView)]){
    viewports.push(v);v.addEventListener('resize',wake);v.visualViewport?.addEventListener('resize',wake);
   }
   const size=new ResizeObserver(wake);for(const node of [hud,dialog,...offsets])size.observe(node);
   watchers.push(size);
   const layout=new MutationObserver(wake);
   if(target.parentElement)layout.observe(target.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});
   watchers.push(layout);
   wake();
  }
 }catch{}
 return ()=>{
  closed=true;window.cancelAnimationFrame(pending);
  for(const w of watchers)w.disconnect();
  for(const v of viewports){v.removeEventListener('resize',wake);v.visualViewport?.removeEventListener('resize',wake);}
  if(target?.dataset.internoImmersivo===room)delete target.dataset.internoImmersivo;
 };
}
let session=null;
function open(params={}){
 const {onClose,eco,onUpdate,preview=false,switchPreview,startIndex=0}=params;
 const centralOnline=preview?()=>true:params.centralOnline;
 const mockKeys=new Set();
 const mockClaims=new Set();
 const wallet=params.preview?{
    commonFragments:()=>3-[...mockKeys].filter(x=>x!=='quarta').length,
    lockOpen:id=>mockKeys.has(id),
    openLock(id){mockKeys.add(id);return{ok:true};}
  }:params.wallet;
 if(!wallet)return false;
 const ledger=()=>window.frameElement?.luceRoomPrizes;
 const ownFragment=i=>i===2?hasFragment():wallet.commonFragments()>0;
 const hasFragment=()=>{if(preview)return true;try{return localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1')==='trovato';}catch{return false;}};
 const rewardClaimed=spec=>preview?mockClaims.has(spec.id):spec.index===1?eco.market.prismiLuceClaimed('destra'):
   spec.index===-1?ledger()?.claimed?.(spec.id)===true:
   ledger()?.claimed?.(spec.id)===true;
 const needs=spec=>spec.index===2?fourthGate():spec.index===1&&!centralOnline?.()?'Restaura la Centrale per avere i depositi delle risorse.':
  !ownFragment(spec.index)?'Serve un frammento di Luce comune. Si ottiene a tre stelle dai tre sfidanti che lo custodiscono.':null;
 const fourthGate=()=>!hasFragment()?'Recupera il quarto frammento dalla botola della Sala delle Scelte.':null;
 if(session?.isConnected)return false;
 // The stable indices/IDs still address their original economy, reward and art.
 // Layout is independent: reserves are the far-right room. Its index is present
 // in navigation, but the transition is blocked until the true restoration.
 const sequence=[-1,0,2,1];
 const reservesOpen=()=>params.centralOnline?.()===true;
 const visibleSpecs=sequence.map(id=>chamberSpecs.find(s=>s.index===id));
 const layoutIndex=id=>sequence.indexOf(id);

 const el=label(create('dialog','f1-room'),'Camera dei Quattro Riflessi');el.dataset.lucePrismi='';
 const heading=create('header','lp-heading'),name=create('h2','');name.textContent='Camera dei Quattro Riflessi';
 const selectedName=create('p','');heading.append(name,selectedName);el.append(heading);
 if(typeof switchPreview==='function'){const change=makeButton('lp-preview',preview?'Esci dall’allenamento':'Allenamento');
  change.textContent=preview?'Esci dall’allenamento':'Allenamento';
  change.onclick=()=>switchMode(!preview,active);el.append(change);
  if(!preview){const direct=makeButton('lp-direct','Prova il pacchetto speciale');direct.textContent='Prova il pacchetto speciale';
   direct.onclick=()=>switchMode(true,2);el.append(direct);}
 }
 function switchMode(mode,room){if(typeof switchPreview!=='function'||el.dataset.lucePremio)return;
  el.dataset.lpSwitch=mode?'training':'normal';el.dataset.lpRoom=String(room);el.close();}
 if(preview){el.dataset.luceAnteprima='true';const badge=create('b','lp-preview-note');badge.textContent='Allenamento · nessun consumo o accredito';el.append(badge);}

 const seats=create('nav','lp-steps');seats.setAttribute('aria-label','Sale degli specchi');
 const steps=visibleSpecs.map((s,i)=>{const b=makeButton('lp-step','Vai a '+s.label);b.textContent=String(i+1);b.onclick=()=>show(s.index);seats.append(b);return b;});el.append(seats);
 let liberaHud=()=>{};
 const canvas=create('div','f1-stage');el.append(canvas);session=el;
 const status=create('p','f1-sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');el.append(status);
 const exit=makeButton('f1-return eclissi-room-return','Torna in città');exit.title='Torna in città';exit.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';el.append(exit);
 const arrows=[-1,1].map(n=>{const b=makeButton('f1-nav f1-nav-'+(n<0?'sin':'des'),n<0?'Sala a sinistra':'Sala a destra');b.innerHTML=arrowSvg(n);el.append(b);return {n,b};});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let actx=null,sources=new Set(),timeouts=new Set(),decoded=new Map(),ended=false,active=0,swipe=null,blocks=0;
 const localStatus=create('p','lp-status');el.append(localStatus);
 const announcing=text=>{status.textContent=text;localStatus.textContent=text;};
 function unlockSound(){
  if(!foleyAllowed())return;
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
   if(!actx){actx=new C();for(const name of fxNames)decoded.set(name,download(name).then(b=>b&&!ended?actx.decodeAudioData(b.slice(0)).catch(()=>null):null));}
   if(actx.state==='suspended')void actx.resume().catch(()=>{});
  }catch{}
 }
 function play(which,name){
  if(ended||which!==active||!foleyAllowed()||!actx)return;
  void decoded.get(name)?.then(buf=>{
   if(ended||which!==active||!buf||actx.state!=='running')return;
   const source=actx.createBufferSource(), gain=actx.createGain();source.buffer=buf;gain.gain.value=.60;
   source.connect(gain);gain.connect(actx.destination);sources.add(source);source.addEventListener('ended',()=>sources.delete(source),{once:true});source.start();
  }).catch(()=>{});
 }
 function later(ms,fn){const t=setTimeout(()=>{timeouts.delete(t);if(!ended)fn();},ms);timeouts.add(t);}
 function roomView(spec){
  const g={...geometry,...spec.geometry};
  const world=label(create('section','f1-world'),spec.label),plate=create('div','f1-plate');
  world.dataset.sala=spec.id;world.style.setProperty('--position',layoutIndex(spec.index)-1);
  world.style.setProperty('--scene','url("'+ref(mapRoom(spec,'sala'))+'")');
  canvas.append(world);world.append(plate);plate.append(raster(spec,'sala','f1-sala'));
  // The actual unobstructed hall behind the mirror remains visible. No flat backdrop.
  const frame=create('div','lp-r8-frame');frame.setAttribute('aria-hidden','true');
  const mirror=create('div','lp-r8-mirror');
  mirror.append(img(ref('specchio-r8.webp'),'lp-r8-face lp-r8-front'),img(ref('specchio-r8.webp'),'lp-r8-face lp-r8-back'));
  frame.append(mirror);plate.append(frame);
  const seat=makeButton('f1-object f1-alloggio',spec.index===2?'Alloggio del frammento speciale a quattro punte':'Alloggio del frammento comune');position(seat,g.socket);
  seat.append(raster(spec,'alloggio','f1-supporto'));plate.append(seat);
  const piece=makeButton('f1-object f1-frammento',(spec.index===2?'Frammento speciale a quattro punte':'Frammento di Luce comune')+'. Trascina fino all’alloggio o seleziona per collocarlo.');
  position(piece,g.piece);piece.append(raster(spec,'frammento','f1-cristallo'));plate.append(piece);if(!ownFragment(spec.index))piece.hidden=true;
  const strike=raster(spec,'scarica','f1-fixed f1-scarica');position(strike,[g.socket[0],g.socket[1],.43]);plate.append(strike);
  const halo=raster(spec,'bagliore','f1-fixed f1-bagliore');position(halo,[g.chest[0],g.chest[1]-.12,.50]);plate.append(halo);
  let state='inizio',held=null,armed=false,blockClickUntil=0,display=null,revealStarted=false,spinStarted=0,spinning=false;
  function set(val,text){state=val;world.dataset.fase=val;if(text&&active===spec.index)announcing(text);}
  function choose(on){
   armed=on;piece.setAttribute('aria-pressed',String(on));world.dataset.inMano=String(on);
   if(active===spec.index)announcing(on?'Frammento selezionato. Tocca l’alloggio sulla parete.':'Porta il frammento nell’incavo dello specchio.');
  }
  function seatPiece(){
   if(state!=='inizio'||active!==spec.index)return;
   const reason=needs(spec);if(reason){announcing(reason);return;}
   if(!wallet.openLock(spec.id,spec.index===2?'speciale':'comune').ok){announcing('Questo frammento non è disponibile.');return;}
   unlockSound();position(piece,g.seated);choose(false);piece.disabled=seat.disabled=true;world.dataset.drag='false';
   set('innesto','Il frammento di Luce è nell’alloggio.');play(spec.index,'incastro');
   later(reduced?30:235,()=>{set('pronto');resumeReveal();});
  }
  const moveAt=e=>{const rect=plate.getBoundingClientRect();return {x:Math.min(.98,Math.max(.02,(e.clientX-rect.left)/rect.width)),y:Math.min(.98,Math.max(.02,(e.clientY-rect.top)/rect.height))};};
  const matching=p=>Math.hypot((p.x-g.socket[0])/1.18,p.y-g.socket[1])<.091;
  function paintGrab(e){const p=moveAt(e);position(piece,[p.x,p.y,g.piece[2]]);world.dataset.vicino=String(matching(p));}
  
  piece.addEventListener('pointerdown',e=>{
   if(state!=='inizio'||active!==spec.index||!e.isPrimary||e.button!==0)return;
   unlockSound();held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};piece.setPointerCapture(e.pointerId);
  });
  piece.addEventListener('pointermove',e=>{
   if(!held||held.id!==e.pointerId||state!=='inizio')return;
   if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<5)return;
   held.moved=true;world.dataset.drag='true';paintGrab(e);
  });
  function drop(e,cancel){
   if(!held||held.id!==e.pointerId)return;const moved=held.moved;held=null;world.dataset.drag='false';delete world.dataset.vicino;
   // Touch pointer capture may suppress the synthesized click. Handle a
   // short release directly, suppress its matching click, preserve keyboard.
   if(!moved){if(!cancel){blockClickUntil=performance.now()+360;choose(!armed);if(armed&&document.activeElement===piece)seat.focus({preventScroll:true});}return;}
   blockClickUntil=performance.now()+360;const p=moveAt(e);
   if(!cancel&&matching(p)){seatPiece();return;}
   position(piece,g.piece);choose(false);
  }
  piece.addEventListener('pointerup',e=>drop(e,false));
  for(const name of ['pointercancel','lostpointercapture'])piece.addEventListener(name,e=>drop(e,true));
  piece.addEventListener('click',e=>{if(state==='inizio'&&(e.detail===0||performance.now()>=blockClickUntil)){unlockSound();choose(!armed);if(armed&&document.activeElement===piece)seat.focus({preventScroll:true});}});
  seat.addEventListener('click',()=>{if(state==='inizio'){const clue=needs(spec);if(clue){announcing(clue);el.querySelector('.f1-fragment-tip')?.remove();const tip=create('p','f1-fragment-tip');tip.setAttribute('role','alert');tip.textContent=clue;plate.append(tip);later(4200,()=>tip.remove());return;}if(armed)seatPiece();else{announcing('Seleziona prima il frammento di Luce.');piece.focus({preventScroll:true});}}});
  let receiving=false;
  async function grant(){
   if(receiving||ended||state!=='aperto'||(active!==spec.index&&spec.index!==2)||!wallet.lockOpen(spec.id))return null;
   receiving=true;el.dataset.lucePremio=spec.id;
   try{
    if(preview){
     const result=await ledger()?.preview?.(spec.id);
     if(!result?.ok)return {ok:false};
     mockClaims.add(spec.id);
     if(spec.index===2&&result.reserved){
      const draft={id:'weapon100-radiant-10',name:result.reserved+' · bozza',rarity:'Leggendaria',path:ref('solstizio-carta.webp')};
      return {...result,reserved:null,received:{...result.received,cards:[...result.received.cards,draft]}};
     }
     return result;
    }
    if(spec.index===1){const r=eco.market.creditLucePrismi('destra');onUpdate?.();return r?.ok?{...r,received:{central:30,resource:30}}:{ok:false};}
    if(spec.index===2&&!ledger()?.claimed?.(spec.id))return {ok:false,reason:'legendary_pending'};
    const result=await ledger()?.claim(spec.id);
    if(!result?.ok)return {ok:false};
    if(spec.index===-1){onUpdate?.();return result;}
    return result;
   }catch{return{ok:false};}
   finally{receiving=false;delete el.dataset.lucePremio;}
  }
  function showRetry(fn){
   if(ended||world.querySelector('.f1-retry'))return;
   const retry=makeButton('jade-key f1-retry','Riprova consegna');retry.textContent='Riprova consegna';
   retry.addEventListener('click',()=>{retry.remove();void fn();});
   plate.append(retry);if(active===spec.index)retry.focus({preventScroll:true});
  }
  let inspect=null;
  function hideInspect(){
   if(!inspect)return false;
   const source=inspect.source;inspect.el.remove();inspect=null;
   if(active===spec.index&&source.isConnected)source.focus({preventScroll:true});
   return true;
  }
  function showInspect({name,rarity,path},button){
   hideInspect();
   const panel=label(create('section','f1-inspect'),'Esamina · '+name);
   const full=img(path,'f1-inspect-card');full.alt=name+' · '+rarity;
   const done=makeButton('jade-key f1-done','Fatto');done.textContent='Fatto';
   const close=e=>{if(e.type==='click'&&(e.currentTarget===done||e.target===panel))hideInspect();};
   panel.addEventListener('click',close);done.addEventListener('click',close);
   panel.append(full,done);el.append(panel);inspect={el:panel,source:button};done.focus({preventScroll:true});
  }
  function playReceiptAgain(r){
   hideInspect();
   display?.remove();display=null;
   // Replays never ask the bridge to credit a second time.
   const render=()=>showReceipt({...r,already:true});
   if(spec.index===2)revealFoil(render);else render();
  }
  function footer(r){
   const f=create('div','f1-prize-footer'),replay=makeButton('jade-key f1-replay','Rivedi premi');
   replay.textContent='Rivedi premi';
   replay.addEventListener('click',()=>{replay.remove();if(!window.EclissiRewardFx)play(spec.index,'baule');playReceiptAgain(r);});
   const done=makeButton('jade-key f1-done','Fatto');done.textContent='Fatto';done.dataset.r80Added='true';
   done.addEventListener('click',()=>{hideInspect();display?.remove();display=null;replay.classList.add('f1-pack-action');position(replay,[.50,.86]);plate.append(replay);});
   f.append(replay,done);return f;
  }
  function receiptResources(r){
   const p=r.received;
   display=label(create('section','f1-resources'),'Ricompense dello specchio');
   display.dataset.r80Delivery=r.already?'replay':((typeof preview!=='undefined'&&preview)||r.preview||/anteprima|preview/i.test(String(r.note||'')))?'preview':'earned';
   position(display,[.50,.69,.78]);
   const stack=create('ul','f1-loot');
   const labels=[
    ['Crediti Luce',p.central,'central'],
    ['Energia Luce',p.resource,'resource'],
    ['Riparazioni',p.repairs,'repair'],
    ['Crediti normali',p.credits,'normal'],
   ];
   for(const [i,[name,n,kind]] of labels.entries()){
    if(!n)continue;
    const li=create('li','f1-item'),figure=create('span','f1-loot-art'),value=create('strong','f1-amount'),caption=create('span','f1-loot-caption');
    li.dataset.kind=kind;li.style.setProperty('--stamp',i);figure.setAttribute('aria-hidden','true');
    if(kind==='resource')figure.append(img(new URL('../centrali/luce/modulo-energia-luce.webp',base).href,'f1-loot-icon'));
    if(kind==='central')figure.append(img(new URL('../centrali/luce/modulo-crediti-luce.webp',base).href,'f1-loot-icon'));
    if(kind==='repair'){
     // The repair gauge artwork is the exact HomePilotMark wrench-and-crystal glyph.
     figure.innerHTML='<svg viewBox="-16 -13 26 26" aria-hidden="true"><defs><linearGradient id="f1-filo-metal" x2=".95" y2=".7"><stop stop-color="#835735"/><stop offset=".23" stop-color="#f8dda0"/><stop offset=".49" stop-color="#b48149"/><stop offset=".7" stop-color="#fff0b0"/><stop offset="1" stop-color="#795031"/></linearGradient><linearGradient id="f1-filo-glass" x2=".2" y2="1"><stop stop-color="#b5ecda"/><stop offset=".42" stop-color="#529f94"/><stop offset=".68" stop-color="#24686a"/><stop offset="1" stop-color="#123335"/></linearGradient></defs><path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-5-3v-3z" fill="url(#f1-filo-metal)" stroke="#cead74" stroke-width=".55"/><path d="M-12-5v7m17-7v7M-9 10h11" fill="none" stroke="#553c29" stroke-width=".85"/><path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill="url(#f1-filo-glass)" stroke="#c9dbac" stroke-width=".66"/><path d="M-4-7v13m-4-8 4-2 4 2m-7 4 3 2 3-2" stroke="#daf6d5" stroke-width=".45" opacity=".72" fill="none"/></svg>';
    }
    // Exact normal credit ResourceGlyph from the official Helios wallet.
    if(kind==='normal')figure.innerHTML='<svg aria-hidden="true" viewBox="0 0 26 26"><path d="m3 12 4-6 12-2 5 4-3 8-13 3-5-3z" fill="#926635"/><path d="m3 11 4-6 12-2 5 4-4 7-12 3z" fill="#e8bf71"/><path d="m7 10 2-3 9-2 3 2-2 4-10 3z" fill="#70522e"/><path d="m17 7-5 1-2 3 5-1" fill="none" stroke="#ffe3a1" stroke-width="1.7"/><path d="m7 18 13-3 3-5" fill="none" stroke="#f8d796"/></svg>';
    value.textContent='+'+n;caption.textContent=name;li.append(figure,value,caption);stack.append(li);
   }
   const note=create('p','f1-receipt-note');note.textContent=preview?'Anteprima dei premi':r.already?'Già riscattati':'Premi ricevuti';
   display.append(stack,note,footer(r));plate.append(display);launchFromGlass(display,Array.from(stack.children));
  }
  function receiptCards(r){
   const single=r.received.cards.length===1;
   display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta dello specchio':'Sette carte Luce del pacchetto');
   display.dataset.r80Delivery=r.already?'replay':((typeof preview!=='undefined'&&preview)||r.preview||/anteprima|preview/i.test(String(r.note||'')))?'preview':'earned';
   position(display,[.50,single?.66:.52,.79]);
   const mini=create('div','f1-card-grid'),caption=create('p','f1-sample-caption'),guide=create('p','f1-card-guide');
   caption.textContent=r.already?'Già riscattato':single?'Carta ricevuta':'7 carte ricevute';display.append(caption,mini,guide,footer(r));
   let count=single?1:0;
   function updateGuide(){guide.textContent=single?'Tocca la carta per esaminarla':count===r.received.cards.length?'Tocca una carta per esaminarla':'Tocca una carta coperta · '+count+'/'+r.received.cards.length;}
   updateGuide();
   for(const [i,{id,name,rarity,path}] of r.received.cards.entries()){
    const card=makeButton('f1-card',single?'Esamina · '+name+' · '+rarity:'Volta carta '+(i+1));card.dataset.rarity=rarity;card.dataset.girata=String(single);
    card.style.setProperty('--stamp',i);
    const front=img(path,'f1-card-front');
    const back=img(publicArt('deck-backs/neutral_starter.png'),'f1-card-back');
    const words=create('span','f1-card-caption');words.textContent=name+' · '+rarity;words.hidden=!single;
    front.addEventListener('error',()=>{card.dataset.errore='true';words.hidden=false;},{once:true});
    card.append(back,front,words);
    card.addEventListener('click',()=>{
     if(card.dataset.girata==='true'){showInspect({id,name,rarity,path},card);return;}
     card.dataset.girata='true';card.setAttribute('aria-label','Esamina · '+name+' · '+rarity);
     words.hidden=false;count++;updateGuide();if(!window.EclissiRewardFx)play(spec.index,'incastro');
    });
    mini.append(card);
   }
   if(r.reserved){
    const reserved=create('span','lp-reserved');reserved.textContent='Leggendaria riservata · '+r.reserved+' (non ancora giocabile)';
    mini.append(reserved);
   }
   if(preview)caption.textContent=single?'Carta in anteprima':'Pacchetto in anteprima';
   plate.append(display);if(single)launchFromGlass(display);
  }
  function showReceipt(r){
   if(spec.index<0||spec.index===1)receiptResources(r);else receiptCards(r);
  }
  async function receive(){
   const result=await grant();
   if(ended||display||!result)return;
   if(!result.ok){announcing('Premio non disponibile. Riprova consegna.');settleAfterFlight();showRetry(receive);return;}
   showReceipt(result);
   if(active===spec.index){
    announcing(result.already?'Premio già ricevuto.':spec.index===0?'Carta ricevuta.':spec.index===2?'Sette carte ricevute. Tocca una carta per voltarla.':'Risorse ricevute.');
    (display.querySelector('button')||exit).focus({preventScroll:true});
   }
  }
  function revealFoil(onOpen=receive){
   const foil=makeButton('f1-object f1-pack','Apri il pacchetto Luce da sette carte');
   position(foil,[.50,.67,.23]);foil.append(raster(spec,'pacchetto','f1-foil'));plate.append(foil);
   const action=makeButton('jade-key f1-pack-action','Apri il pacchetto');
   action.textContent='Apri il pacchetto';position(action,[.50,.86]);plate.append(action);
   if(spinning){foil.disabled=action.disabled=true;launchFromGlass(foil);later(reduced?30:1000,()=>{foil.disabled=action.disabled=false;});}
   const openFoil=()=>{if(foil.disabled)return;
    if(!preview&&!ledger()?.claimed?.(spec.id)){switchMode(true,2);return;}
    unlockSound();if(!window.EclissiRewardFx)play(spec.index,'baule');foil.remove();action.remove();
    const box=label(create('section','f1-unbox unboxing'),'Apertura pacchetto Luce');box.dataset.stage='sealed';
    box.style.setProperty('--back','url("'+publicArt('deck-backs/neutral_starter.png')+'")');
    const pack=create('div','slipcase'),skin=raster(spec,'pacchetto','foil'),tray=create('div','inner-tray'),hint=create('footer');
    tray.append(create('span','case-back'));pack.append(tray,skin);box.append(pack,hint);plate.append(box);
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
    const seal=control(true,()=>{tamper.remove();box.dataset.stage='tray';if(!window.EclissiRewardFx)play(spec.index,'incastro');
      const pull=control(false,()=>{pack.dataset.away='true';pull.disabled=true;hint.textContent='Preparazione delle sette carte…';
       later(reduced?30:450,()=>{box.remove();void onOpen();});});
      tray.append(pull);if(active===spec.index)pull.focus({preventScroll:true});
    });
    tamper.append(seal);pack.append(tamper);if(active===spec.index)seal.focus({preventScroll:true});
   };
   foil.addEventListener('click',openFoil);action.addEventListener('click',openFoil);
   if(active===spec.index){announcing('Pacchetto Luce da sette carte. Apri il pacchetto.');action.focus({preventScroll:true});}
  }
  // Keep the physical mirror turning independently of economy and receipt state.
  // The actual reward starts at the glass while the mirror is still moving.
  const turnMs=1500;
  function startSpin(){
   if(spinning)return;
   spinning=true;spinStarted=performance.now();world.dataset.r9Spin='true';
   window.__eclissiR82Local.play(el,"mirror",reduced?.12:3.0);
  }
  function settleAfterFlight(){
   if(!spinning)return;
   const elapsed=Math.max(0,performance.now()-spinStarted);
   // Finish on a full turn, never freeze on an angled reflection. Keep at least
   // 1100ms of rotation AFTER the visible reward actually starts travelling.
   const until=reduced?10:Math.max(turnMs*2,Math.ceil((elapsed+1100)/turnMs)*turnMs)-elapsed;
   later(until,()=>{spinning=false;delete world.dataset.r9Spin;world.dataset.r9Settled='true';});
  }
  function launchFromGlass(node,items=[node]){
   if(!spinning)return;
   const glass=frame.getBoundingClientRect?.();
   for(const item of items){
    const rect=item.getBoundingClientRect?.();
    if(glass&&rect){
     item.style.setProperty('--r9-origin-x',((glass.left+glass.width*.5)-(rect.left+rect.width*.5)).toFixed(2)+'px');
     item.style.setProperty('--r9-origin-y',((glass.top+glass.height*.52)-(rect.top+rect.height*.5)).toFixed(2)+'px');
    }
    item.classList.add('lp-r9-flight');
   }
   world.dataset.r9Release='true';
   settleAfterFlight();
  }
  function resumeReveal(){
   if(ended||revealStarted||state!=='pronto'||active!==spec.index||!el.open)return;
   revealStarted=true;startSpin();set('scarica','Lo specchio ruota.');
   later(reduced?25:820,()=>{
    if(active!==spec.index){revealStarted=false;spinning=false;delete world.dataset.r9Spin;set('pronto');return;}
    set('aperto','La rotazione dello specchio lancia il premio.');
    if(spec.index===2){window.EclissiRewardFx?.play('reveal');revealFoil();}else void receive();
   });
  }
  set('inizio');choose(false);
  if(rewardClaimed(spec)&&wallet.lockOpen(spec.id)){set('aperto');revealStarted=true;piece.hidden=true;seat.disabled=true;}
  else if(wallet.lockOpen(spec.id)){set('pronto');seat.disabled=true;piece.hidden=false;piece.disabled=true;position(piece,g.seated);}
  function refreshKey(){if(state==='inizio')piece.hidden=!ownFragment(spec.index);}
  return {spec,world,piece,refreshKey,hideInspect,resumeReveal,get state(){return state;},cancelDrag(){
    if(!held)return;const id=held.id;held=null;if(piece.hasPointerCapture(id))piece.releasePointerCapture(id);
    world.dataset.drag='false';delete world.dataset.vicino;position(piece,g.piece);choose(false);
  }};
 }
 const rooms=visibleSpecs.map(roomView);
 const current=()=>rooms[layoutIndex(active)];
 const move=step=>{const dest=rooms[layoutIndex(active)+step];if(dest)show(dest.spec.index);};
 function show(next){
  const pos=layoutIndex(next);
  if(pos===-1)return;
  el.querySelector('.f1-central-gate')?.remove();
  if(next===1&&!reservesOpen()){
   const gate=create('p','f1-central-gate');
   const message='Ricostruisci la Centrale per accedere.';
   gate.textContent=message;
   gate.setAttribute('aria-hidden','true');el.append(gate);
   const clear=()=>gate.remove();
   later(4200,clear);gate.addEventListener('click',clear,{once:true});
   announcing(message);return;
  }
  const before=current();before?.hideInspect();before?.cancelDrag();
  active=next;for(const r of rooms)r.refreshKey();
  const selected=rooms[pos];
  canvas.style.setProperty('--selected',pos-1);el.dataset.stanza=selected.spec.id;
  for(const r of rooms){
   const on=r===selected;r.world.inert=!on;r.world.setAttribute('aria-hidden',String(!on));
  }
  for(const {n,b} of arrows){const dest=rooms[pos+n];b.hidden=!dest;if(dest)b.setAttribute('aria-label','Vai a '+dest.spec.label.toLowerCase());}
  selectedName.textContent=selected.spec.label;
  window.__eclissiR134Guides?.enter(el,'luce',selected.spec.index,selected.world.querySelector('.f1-plate'));
  steps.forEach((item,i)=>{item.setAttribute('aria-current',i===pos?'step':'false');});
  announcing(selected.spec.label+'. '+(selected.state==='inizio'?'Porta il frammento nell’incavo.':''));
  selected.resumeReveal();
 }
 for(const {n,b} of arrows)b.addEventListener('click',()=>{move(n);if(b.hidden)exit.focus({preventScroll:true});});

 el.addEventListener('pointerdown',e=>{
  if(e.isPrimary)blocks=0;
  if(!e.isPrimary||e.button!==0||el.querySelector('.f1-unbox,.f1-inspect,.f1-fourth-warning')||
     e.target.closest('.f1-frammento,.lp-preview,.lp-direct,.f1-return'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false,rejected:false};
 },true);
 el.addEventListener('pointermove',e=>{
  if(!swipe||swipe.id!==e.pointerId||swipe.rejected)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.horizontal){
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)*1.3){swipe.rejected=true;return;}
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.04)return;
   swipe.horizontal=true;el.dataset.lpSliding='';
   try{el.setPointerCapture(e.pointerId);}catch{}
  }
  if(dx<0&&rooms[layoutIndex(active)+1]?.spec.index===1&&!reservesOpen()){canvas.style.setProperty('--lp-offset','0px');return;}
  const edge=(dx>0&&layoutIndex(active)===0)||(dx<0&&layoutIndex(active)===rooms.length-1);
  canvas.style.setProperty('--lp-offset',(dx*(edge?.25:.84)).toFixed(1)+'px');
 },true);
 function endPan(e,cancel=false){
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  const horizontal=swipe.horizontal&&!swipe.rejected;
  swipe=null;delete el.dataset.lpSliding;canvas.style.removeProperty('--lp-offset');
  if(!cancel&&horizontal){
   blocks=performance.now()+420;
   const limit=Math.min(48,Math.max(25,el.clientWidth*.072));
   if(Math.abs(dx)>=limit&&Math.abs(dx)>Math.abs(dy)*.95)move(dx<0?1:-1);
  }
 }
 el.addEventListener('pointerup',e=>endPan(e),true);
 el.addEventListener('pointercancel',e=>endPan(e,true),true);
 el.addEventListener('lostpointercapture',e=>{if(e.target===el)endPan(e,true);},true);
 el.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<blocks&&!e.target.closest?.('.f1-return')){e.preventDefault();e.stopImmediatePropagation();}},true);
 exit.addEventListener('click',()=>el.close());
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const warning=el.querySelector('.f1-fourth-warning');if(warning){warning.remove();arrows[1].b.focus();}else if(!current().hideInspect())el.close();}
  if(e.target.closest?.('.seal-pull,.tray-pull'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowRight'?1:-1);}
 },true);
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('close',()=>{
  if(ended)return;ended=true;for(const t of timeouts)clearTimeout(t);timeouts.clear();
  for(const s of sources){try{s.stop();}catch{}}
  if(actx&&actx.state!=='closed')void actx.close().catch(()=>{});
  liberaHud();session=null;el.remove();cityAudio(false);if(el.dataset.lpSwitch)switchPreview?.(el.dataset.lpSwitch==='training',Number(el.dataset.lpRoom));else onClose?.();
 },{once:true});
 show(0);if(startIndex!==0)show(startIndex);for(const n of fxNames)void download(n);
 document.body.append(el);el.showModal();current().resumeReveal();liberaHud=attachRoomHud(el,'quattro-prismi');cityAudio(true);exit.focus({preventScroll:true});return true;
}
window.LuceQuattroPrismi=Object.freeze({open});
})();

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
