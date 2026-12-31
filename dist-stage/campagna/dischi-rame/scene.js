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
const K='eclissi.collaudo.fuoco.dischi.v1', Key='eclissi.collaudo.fuoco.frammento-quarto.v1',RK=K+'.ricevute',
rooms=['Sala della Carta','Sala del Disco Segreto','Sala del Carico','Sala della Riserva'];
const read=()=>{try{return JSON.parse(localStorage.getItem(K))||[0,0,0,0]}catch{return [0,0,0,0]}};
const write=a=>localStorage.setItem(K,JSON.stringify(a));
const n=(t,c,v)=>{const a=document.createElement(t);if(c)a.className=c;if(v)a.textContent=v;return a;};
const b=(c,label,v)=>{const a=n('button',c,v);a.type='button';a.setAttribute('aria-label',label);return a;};
const im=(c,src)=>Object.assign(n('img',c),{src,alt:'',decoding:'async',draggable:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');let session=false, ac;
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
const legendary={id:'weapon-dischi-last-ember-l',name:'Ultima Brace',rarity:'Leggendaria',path:art('cards/weapon-dischi-last-ember-l')};
const packet=()=>'/test7/collaudo-gioco/r134-pack-art/fuoco-special.webp';
function sound(action){
 try{
  if(localStorage.getItem('eclissi_muted_sfx')==='true')return;
  ac??=new AudioContext();void ac.resume().catch(()=>{});
  const t=ac.currentTime;
  const gain=ac.createGain();gain.connect(ac.destination);
  if(action==='porta'){
   const buffer=ac.createBuffer(1,ac.sampleRate*1.1,ac.sampleRate);const arr=buffer.getChannelData(0);let q=0;
   for(let i=0;i<arr.length;i++){q=q*.88+.12*(Math.random()*2-1);arr[i]=q;}
   const source=ac.createBufferSource(),bp=ac.createBiquadFilter();source.buffer=buffer;bp.type='bandpass';bp.frequency.value=740;source.connect(bp).connect(gain);
   gain.gain.setValueAtTime(.02,t);gain.gain.linearRampToValueAtTime(.19,t+.3);gain.gain.exponentialRampToValueAtTime(.001,t+1.1);source.start();return;
  }
  for(const [j,hz] of (action==='apre'?[330,475,630]:[700,1040]).entries()){
   const osc=ac.createOscillator(), envelope=ac.createGain();const start=t+j*.053;
   osc.type='triangle';osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(hz*.65,start+.19);
   envelope.gain.setValueAtTime(.064,start);envelope.gain.exponentialRampToValueAtTime(.001,start+.21);osc.connect(envelope).connect(gain);osc.start(start);osc.stop(start+.22);
  }
  gain.gain.value=.45;
 }catch{}
}


/* R231: one solid pedestal closes the floor recess. A live fire curtain
 * stands in front of the copper gate; no cart ever emerges. */
/* R233: original physically simulated fire (fuel, buoyancy, pressure,
 * turbulence, heat, separate banks, emission cutoff). The WebP sheets
 * contain distinct radiated gas frames, not a deformed still. */
const r233Meta={"flame":{"w":300,"h":354,"columns":4,"rows":4,"loopCount":112,"outCount":30,"loopSheets":7,"outSheets":2,"intensityLoop":[0.49651,0.49612,0.49602,0.49596,0.49639,0.49675,0.49708,0.49742,0.49749,0.49746,0.49728,0.49718,0.49695,0.49661,0.49616,0.49585,0.49639,0.49673,0.49688,0.49697,0.4971,0.49704,0.49682,0.49657,0.49627,0.49598,0.49563,0.49516,0.49553,0.49585,0.49601,0.496,0.49569,0.49517,0.49464,0.49411,0.49372,0.49348,0.493,0.49262,0.49296,0.4934,0.49373,0.49412,0.49434,0.49479,0.49502,0.4952,0.49537,0.49545,0.49538,0.49519,0.49555,0.49579,0.49588,0.49602,0.49607,0.49594,0.49566,0.49533,0.49483,0.49439,0.49431,0.49423,0.49462,0.49483,0.49499,0.49517,0.49537,0.49551,0.49569,0.49604,0.49625,0.49635,0.49616,0.49604,0.49634,0.49643,0.49634,0.49611,0.49618,0.49622,0.4961,0.49592,0.49563,0.49503,0.49442,0.49393,0.49412,0.49429,0.49451,0.49467,0.49503,0.49534,0.49561,0.49589,0.49609,0.49643,0.49674,0.49695,0.49705,0.49708,0.49699,0.49679,0.49697,0.49715,0.49745,0.49774,0.49774,0.49758,0.49732,0.49693],"intensityOut":[0.47745,0.44537,0.42945,0.39034,0.34671,0.32235,0.27209,0.22006,0.16889,0.14496,0.10089,0.06553,0.05197,0.03213,0.01937,0.01493,0.0088,0.0051,0.00389,0.00229,0.00149,0.00118,0.00068,0.00041,0.00023,0.00016,7e-05,0.0,0.0,0.0]},"chest":{"w":313,"h":302}};
const r233Image=url=>{const img=new Image();img.decoding='async';img.src=url;return img.decode().then(()=>img)};
let r233AtlasPromise,r233ChestPromise;
const r233Atlas=()=>r233AtlasPromise||(r233AtlasPromise=Promise.all([
 Promise.all(Array.from({length:r233Meta.flame.loopSheets},(_,i)=>r233Image(art('r234-flame-loop-'+i)))),
 Promise.all(Array.from({length:r233Meta.flame.outSheets},(_,i)=>r233Image(art('r234-flame-out-'+i))))
]).then(([loop,out])=>({loop,out})).catch(e=>{r233AtlasPromise=null;throw e;}));
const r182Chest=()=>r233ChestPromise||(r233ChestPromise=Promise.all([
 import(new URL('../r156-fragment-rewards.mjs',base).href),
 Promise.all([0,1].map(i=>r233Image(art('r233-chest-'+i))))
]).then(([m,imgs])=>({m,a:{imgs,fw:r233Meta.chest.w,fh:r233Meta.chest.h,L:0,T:0,W:r233Meta.chest.w,H:r233Meta.chest.h}})).catch(e=>{r233ChestPromise=null;throw e;}));
// Warm the shared atlases while the player is still in the city; the first
// simulated frame is also available immediately as a tiny initial asset.
const r233Warm=()=>{r233Atlas().catch(()=>{});r182Chest().catch(()=>{});};
const warmCity=new URL(location.href).searchParams.get('c');if(!warmCity||warmCity==='fuoco'){if('requestIdleCallback' in window)requestIdleCallback(r233Warm,{timeout:1600});else setTimeout(r233Warm,250);}
/* R234 continuous long cycle: actual successive gas frames, a raised-cosine
 * overlap matching the end of one physical solve interval to the next,
 * and premultiplied subframe sampling. No pause, duplicate terminal frame,
 * hard reset or global luminosity lurch. */
function r233Combustion(frame,wall,canvas){
 const M=r233Meta.flame,context=canvas.getContext('2d',{alpha:true}),fps=30,per=M.columns*M.rows;
 canvas.width=M.w;canvas.height=M.h;
 let atlas=null,mode='idle',raf=0,start=null,lastLoop=0,lastDraw=-1,quenchStart=0,settle=null,closed=false;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const modulo=(n,m)=>((n%m)+m)%m;
 const setLight=(intensity)=>frame.style.setProperty('--fd-fire-radiance',String(Math.min(1,Math.max(0,intensity*2.35))));
 const blit=(bank,num,alpha=1)=>{const index=num%per,im=bank[Math.floor(num/per)];if(!im||alpha<=0)return;context.globalAlpha=alpha;context.drawImage(im,(index%M.columns)*M.w,Math.floor(index/M.columns)*M.h,M.w,M.h,0,0,M.w,M.h);context.globalAlpha=1};
 // Lighter on a transparent target computes a weighted PREMULTIPLIED sum.
 // Normal source-over darkens the halfway sample even when both frames are
 // identical. Sample weights always sum to 1; colour/exposure stays steady.
 const sample=(bank,phase,count,repeat,weight=1)=>{const a=repeat?modulo(Math.floor(phase),count):clamp(Math.floor(phase),0,count-1),b=repeat?(a+1)%count:Math.min(count-1,a+1),f=phase-Math.floor(phase);blit(bank,a,weight*(1-f));if(f>0)blit(bank,b,weight*f)};
 const lightAt=(arr,phase,repeat)=>{const a=repeat?modulo(Math.floor(phase),arr.length):clamp(Math.floor(phase),0,arr.length-1),b=repeat?(a+1)%arr.length:Math.min(arr.length-1,a+1),f=phase-Math.floor(phase);return arr[a]*(1-f)+arr[b]*f};
 const begin=()=>{context.clearRect(0,0,M.w,M.h);context.globalCompositeOperation='lighter'};
 const finish=()=>{context.globalCompositeOperation='source-over'};
 const clear=()=>{context.clearRect(0,0,M.w,M.h);setLight(0);wall.dataset.r233Frame='out-final';wall.dataset.r233Extinguished='true';};
 const loopDraw=phase=>{phase=modulo(phase,M.loopCount);begin();sample(atlas.loop,phase,M.loopCount,true);finish();lastLoop=phase;wall.dataset.r233Frame='loop-'+Math.floor(phase);setLight(lightAt(M.intensityLoop,phase,true));};
 const tick=(now)=>{
  raf=0;if(closed||!frame.isConnected||mode==='idle')return;
  if(!atlas){raf=requestAnimationFrame(tick);return}
  if(mode==='loop'){
   if(start===null)start=now-lastLoop*1000/fps;
   const i=reduced.matches?0:modulo((now-start)*fps/1000,M.loopCount);
   // Render at each display refresh from the same clock, including across
   // the modulo seam. 30 genuine simulated samples, smooth 60Hz display.
   if(i!==lastDraw){loopDraw(i);lastDraw=i;}
  }else if(mode==='out'){
   const n=reduced.matches?M.outCount:Math.max(0,(now-quenchStart)*fps/1000);
   if(n>=M.outCount){clear();mode='idle';settle?.(true);settle=null;return}
   if(n!==lastDraw){
    begin();
    // Smoothly hand the moving gas to the actually simulated cut-off. At
    // t=0 the rendered field is precisely the one already on the canvas.
    const u=clamp(n/8,0,1),mix=u*u*(3-2*u),old=lastLoop+n;
    if(mix<1)sample(atlas.loop,old,M.loopCount,true,1-mix);
    if(mix>0)sample(atlas.out,n,M.outCount,false,mix);
    finish();setLight(lightAt(M.intensityLoop,old,true)*(1-mix)+lightAt(M.intensityOut,n,false)*mix);
    wall.dataset.r233Frame='out-'+Math.floor(n);lastDraw=n;
   }
  }
  raf=requestAnimationFrame(tick);
 };
 const prepare=()=>r233Atlas().then(a=>{if(closed)return a;atlas=a;if(mode==='loop'){loopDraw(lastLoop);if(start===null)start=performance.now()-lastLoop*1000/fps;}wall.dataset.r233Ready='true';return a});
 const activate=on=>{if(closed||mode==='out')return;if(!on){cancelAnimationFrame(raf);raf=0;mode='idle';start=null;setLight(0);return}if(mode==='loop')return;mode='loop';delete wall.dataset.r233Extinguished;start=null;lastDraw=-1;prepare().catch(()=>{});if(!raf)raf=requestAnimationFrame(tick);};
 const extinguish=async()=>{await prepare();if(closed||!frame.isConnected)return false;cancelAnimationFrame(raf);mode='out';lastDraw=-1;quenchStart=performance.now();return new Promise(resolve=>{settle=resolve;if(reduced.matches){clear();mode='idle';settle=null;resolve(true)}else raf=requestAnimationFrame(tick);});};
 const dispose=()=>{closed=true;cancelAnimationFrame(raf);raf=0;mode='idle';settle?.(false);settle=null;};
 return {prepare,activate,extinguish,dispose};
}
function r4Mechanism(el,frame,photo,track,seat,cart,i){
 const node=cls=>n('div',cls),pos=(obj,x,y,w,h)=>Object.assign(obj.style,{left:100*x+'%',top:100*y+'%',width:100*w+'%',height:100*h+'%'});
 const crop=(obj,x,y,w,h)=>{obj.style.backgroundImage='url("'+photo.src+'")';obj.style.backgroundSize=100/w+'% '+100/h+'%';obj.style.backgroundPosition=100*x/(1-w)+'% '+100*y/(1-h)+'%';};
 // Reuse the exact original door texture and recessed room, not an approximation.
 const x=.238,y=.217,w=.524,h=.29475,cavity=node('fd-fire-cavity'),shutter=node('fd-fire-shutter'),leaf=node('fd-fire-leaf');
 pos(cavity,x,y,w,h);pos(shutter,x,y,w,h);crop(leaf,x,y,w,h);
 const furnace=im('fd-fire-core',art('r183-furnace-recess'));cavity.append(furnace);shutter.append(leaf);
 // Static chest, behind the threshold. Only its lid animates when touched.
 const delivery=node('fd-fire-delivery');delivery.append(cart);
 const pedestal=im('fd-fire-pedestal',art('r231-pedestal'));
 const wall=node('fd-flame-wall');wall.setAttribute('aria-hidden','true');
 const glow=node('fd-flame-glow'),fire=n('canvas','fd-flame-sim'),reflection=node('fd-flame-reflection');
 fire.setAttribute('aria-hidden','true');wall.append(glow,fire);
 frame.append(cavity,delivery,shutter,reflection,wall,pedestal,seat);
 frame.dataset.r182FireMechanism='recessed-copper-furnace';frame.dataset.r233FireMechanism='simulated-combustion-rigid-chest';frame.dataset.r234Flame='continuous-raised-cosine-premultiplied';frame.dataset.r231FireMechanism='pedestal-flame-gate-static-chest';
 const flames=r233Combustion(frame,wall,fire);
 return {furnace,pedestal,fire,wall,flames};
}

function open({onClose,eco,onUpdate}={}){
 if(session)return false;session=true;let st=read(),index=0,steps=[],busy=false,dead=false,mode='',drag=null,swipe=null,timer,armed=false,watches;
 // Each of the three common locks owns one temporary starting fragment; their phases persist.
 // The special lock requires its real, physically collected fragment.
 const specialAvailable=()=>localStorage.getItem(Key)==='trovato';
 if(!['trovato','usato'].includes(localStorage.getItem(Key)))st[1]=0;else if(localStorage.getItem(Key)==='usato'&&!st[1]){st[1]=1;write(st);}
  const save=()=>write([...st]);
 let receipts;try{receipts=JSON.parse(localStorage.getItem(RK)||'[]')}catch{receipts=[]}
 if(receipts[0]?.preview||/anteprima|preview/i.test(receipts[0]?.note||''))delete receipts[0];
 // Older preview receipts were limited to six approved cards and a placeholder. Replace them when opened again; they never granted inventory.

 if(!['trovato','usato'].includes(localStorage.getItem(Key))||receipts[1]?.preview||/anteprima|preview|nessun accredito/i.test(receipts[1]?.note||'')||receipts[1]?.cards?.some(c=>!c.id||c.reserved))delete receipts[1];
 if(receipts[1]&&(receipts[1].cards?.length!==7||receipts[1].cards[6]?.id!==legendary.id))delete receipts[1];
 const settled=i=>receipts[i]?.ok===true&&!receipts[i].preview&&!/anteprima|preview|nessun accredito/i.test(String(receipts[i].note||''))&&!receipts[i].cards?.some(c=>!c.id||c.reserved);
 const remember=(i,r)=>{receipts[i]=r;localStorage.setItem(RK,JSON.stringify(receipts));};
 for(let i=0;i<4;i++){if(settled(i))st[i]=3;}

 const chestArtPromise=r182Chest();const d=n('dialog','cc-scena fd-scena');d.id='camera-dischi-rame';d.setAttribute('aria-label','Camera dei Dischi di Rame');
 const world=n('div','cc-world'),rail=n('div','cc-rail'),hdr=n('header','cc-top'),exit=b('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;world.append(rail);
 const subtitle=n('small','cc-sala'),status=n('p','cc-status');status.setAttribute('role','status');hdr.append(exit,n('h2','','Camera dei Dischi di Rame'),subtitle);
 const nav=n('nav','cc-nav'),overlay=n('section','cc-overlay');overlay.hidden=true;
 const say=t=>status.textContent=t;const central=()=>eco?.plantDeposits?.snapshot()?.active===true;
 const reward=async i=>{
  if(i===1){d.dataset.riscossione='pack';let r;try{r=await frameElement?.fuocoWallet?.claimPack?.();}finally{delete d.dataset.riscossione;}return r?.ok&&r.cards?.length===7&&r.cards[6]?.id===legendary.id?r:{ok:false,reason:r?.reason||'catalogo'};}
  if(i===0){d.dataset.r160Claim='single';let r;try{r=await frameElement?.r160SingleReward?.claim();}finally{delete d.dataset.r160Claim;}return r?.ok?{...r,note:r.already?'Carta già riscattata.':'Carta ricevuta.'}:r||{ok:false,reason:'catalogo'};}
  if(i===2){d.dataset.riscossione='true';let w;try{w=await frameElement?.fuocoWallet?.claimCarico?.();}finally{delete d.dataset.riscossione;}return w?.ok?{...w,credit:0,energy:0}:w||{ok:false};}
  return eco?.market?.creditFuocoDischi?.('riserva')||{ok:false};
 };
 function refresh(){
  window.__eclissiR134Guides?.enter(d,'fuoco',index,steps[index]?.el.querySelector('.fd-frame'));d.dataset.room=String(index+1);subtitle.textContent=rooms[index];rail.style.setProperty('--shift',(-100*index)+'%');for(const [i,s] of steps.entries()){
  s.el.inert=i!==index;s.el.dataset.phase=st[i];s.flames.activate(i===index&&st[i]<2&&s.el.dataset.motion!=='turn');s.key.hidden=st[i]!==0||(i===1&&!specialAvailable());s.seat.disabled=busy||st[i]>=1||(i===1&&!specialAvailable());s.seat.hidden=false;s.cart.hidden=st[i]===0;s.cart.disabled=busy||st[i]<2||settled(i); if(s.chestVisual&&s.el.dataset.motion!=='open')s.chestVisual.m.paintFragmentChest(s.canvas,s.chestVisual.a,st[i]>=3?1:0);s.foil.hidden=i!==1||st[i]<3||settled(i);s.foil.disabled=busy||settled(i);
  s.seat.setAttribute('aria-label',st[i]>=1?'Frammento inserito nel piedistallo':'Inserisci il frammento nel piedistallo');s.cart.setAttribute('aria-label',settled(i)?'Baule vuoto':st[i]>=3?'Completa la consegna':'Apri il baule');s.el.dataset.r196Settled=String(settled(i));
  }
  [...nav.children].forEach((a,i)=>{a.toggleAttribute('aria-current',i===index);a.disabled=i===index||busy;});
  say(settled(index)?'Baule vuoto. Premio ricevuto.':busy?'Meccanismo in movimento.':st[index]===0?(index===1?(!specialAvailable()?'Recupera il frammento speciale in Cantiere degli Archi Bruciati.':'Inserisci il frammento speciale Fuoco nel piedistallo.'):'Inserisci il frammento Fuoco nel piedistallo.') :st[index]===1?'Il frammento è inserito. La barriera si spegne.':st[index]===2?'Tocca il baule per aprirlo.':index===1?'Tocca il pacchetto per aprirlo.':'Tocca il baule per completare la consegna.');
  // R3: avvio automatico dopo innesto (anche per un salvataggio precedente).
  if(!dead&&!busy&&st[index]===1&&(index!==3||central()))turn(index);
 }
 function go(i){if(dead||busy||mode==='pack'||packInspect||i<0||i>3||i===index)return;if(i===3&&!central()){say('Ricostruisci la Centrale per accedere.');return}if(mode)hide();index=i;armed=false;refresh();}
 function insert(i){if(i!==index||busy||st[i]||i===3&&!central()||i===1&&!specialAvailable())return;st[i]=1;save();if(i===1)localStorage.setItem(Key,'usato');armed=false;sound('incastra');refresh();}
 async function turn(i){
 if(dead||i!==index||busy||st[i]!==1||i===3&&!central())return;
 busy=true;refresh();const s=steps[i],el=s.el;
 // Decode the original door/cavity, new pedestal and fire, and the same
 // immutable chest atlas before any visual phase begins.
 try {const [a]=await Promise.all([chestArtPromise,s.furnace.decode(),s.pedestal.decode(),s.flames.prepare()]);if(dead)return;s.chestVisual=a;a.m.paintFragmentChest(s.canvas,a.a,0);}
 catch{if(!dead){busy=false;say('Meccanismo non disponibile. Riapri la camera per riprovare.');}return;}
 // The copper shutter cannot move while the flames are present.
 el.dataset.motion='quench';say('La barriera di fuoco si spegne.');
 window.__eclissiR82Local.play(d,'flame',reduced.matches?.12:r233Meta.flame.outCount/30,.29);
 // Wait for the final extinguished gas frame, not a CSS animation timer.
 const extinguished=await s.flames.extinguish();if(dead||!extinguished)return;
 el.dataset.motion='turn';say('La porta di rame si apre.');
 window.__eclissiR82Local.play(d,'copper',reduced.matches?.12:1.75,.62);
 timer=setTimeout(()=>{if(dead)return;st[i]=2;save();busy=false;delete el.dataset.motion;refresh();s.cart.focus({preventScroll:true});},reduced.matches?30:1750);
 }
 function bind(s,i){const {key,seat}=s;key.addEventListener('pointerdown',e=>{if(st[i]||busy)return;e.stopPropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY};key.setPointerCapture(e.pointerId)});key.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){key.style.setProperty('--dx',(e.clientX-drag.x)+'px');key.style.setProperty('--dy',(e.clientY-drag.y)+'px')}});key.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const r=seat.getBoundingClientRect();const hit=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom,short=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8;drag=null;key.style.removeProperty('--dx');key.style.removeProperty('--dy');if(hit)insert(i);else if(short){armed=true;key.setAttribute('aria-pressed','true');}});key.addEventListener('pointercancel',()=>{drag=null;key.style.removeProperty('--dx');key.style.removeProperty('--dy')});key.onclick=()=>{if(!st[i]){armed=true;key.setAttribute('aria-pressed','true');say('Tocca l’incavo sul piedistallo.')}};seat.onclick=()=>{if(!st[i]&&armed)insert(i)};}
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
   const labels=[['Crediti Fuoco',result.credit,'central'],['Energia Fuoco',result.energy,'resource'],['Riparazioni',result.repairs,'repair'],['Crediti normali',result.normal,'normal']];
   for(const [i,[name,n,kind]] of labels.entries()){
    if(!n)continue;
    const li=create('li','f1-item'),figure=create('span','f1-loot-art'),value=create('strong','f1-amount'),caption=create('span','f1-loot-caption');
    li.dataset.kind=kind;li.style.setProperty('--stamp',i);figure.setAttribute('aria-hidden','true');
    if(kind==='resource'||kind==='central'){
      const module=kind==='central'?'crediti':'energia';
      figure.append(im('f1-loot-icon fd-fuoco-module',art('modulo-'+module)));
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
   const el=create('span',cls+' fd-native-face r197-card-face-host');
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
   const display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta del baule':'Sette carte Fuoco del pacchetto');
   display.dataset.r80Delivery=result.already?'replay':(result.preview||/anteprima|preview/i.test(String(result.note||'')))?'preview':'earned';
   const grid=create('div','f1-card-grid'),caption=create('p','f1-sample-caption'),guide=create('p','f1-card-guide');
   caption.textContent=single?'Carta del baule':'Pacchetto Fuoco';let count=single?1:0;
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
   if(mode||busy||index!==1||st[1]<3||settled(1))return;if(localStorage.getItem(Key)!=='usato')return;if(!frameElement?.fuocoWallet?.packAvailable?.()){say('La ricompensa esclusiva è in preparazione. Il baule resta disponibile.');return;}mode='pack';const host=nativeHost();host.dataset.presentation='unbox';
   const box=label(create('section','f1-unbox unboxing'),'Apertura pacchetto Fuoco');box.dataset.stage='sealed';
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

 async function claim(i){if(busy||mode||i!==index||st[i]<2||settled(i))return;if(i===1&&st[i]>=3){openPack();return}busy=true;const current=steps[i];refresh();current.el.dataset.motion='open';if(!window.EclissiRewardFx?.chestOpen('fuoco'))sound('apre');
 try{const a=current.chestVisual||await chestArtPromise;current.chestVisual=a;const ok=await a.m.animateFragmentChest(current.canvas,a.a,()=>!dead&&index===i);if(!ok||dead)return;}
 catch{if(!dead){delete current.el.dataset.motion;busy=false;refresh();say('Baule non disponibile. Riprova.');}return;}
 if(dead)return;st[i]=3;save();refresh();delete steps[i].el.dataset.motion;if(i===1){busy=false;refresh();const el=steps[i].el;el.dataset.motion='pack';window.EclissiRewardFx?.play('reveal');say('Tocca il pacchetto per aprirlo.');setTimeout(()=>{if(el.dataset.motion==='pack')delete el.dataset.motion;},850);return}let r;try{r=await reward(i)}catch{r={ok:false}}busy=false;if(!r?.ok){st[i]=2;save();refresh();say('Premio non disponibile. Riprova.');return}remember(i,r);refresh();onUpdate?.();if(!r.already)receipt(r,i);}
 for(let i=0;i<4;i++){const el=n('div','cc-pane fd-pane'),frame=n('div','fd-frame'),photo=im('fd-photo',art('sala-'+(i+1))),door=im('fd-door',art('disco')),track=n('div','fd-door-track'),seat=b('fd-seat','Inserisci il frammento'),key=b('fd-key','Frammento '+(i===1?'speciale':'comune')),cart=b('fd-cart','Apri il baule'),foil=b('fd-foil','Apri il pacchetto');
  seat.append(n('span','fd-socket '+(i===1?'special':'common')),im('fd-installed-gem',art(i===1?'frammento-speciale':'frammento-comune')));key.append(im('fd-gem',art(i===1?'frammento-speciale':'frammento-comune')));
 // R112: native drag retains the same capture/release. Match the physical
 // recess/installed texture instead of teleporting a large crystal to it.
 const r112socket=seat.querySelector('.fd-socket');
 
 const r112gem=key.querySelector('.fd-gem');
 key.addEventListener('pointermove',ev=>{
   if(!key.hasPointerCapture(ev.pointerId)||!r112gem)return;
   const target=r112socket?.getBoundingClientRect()||seat.getBoundingClientRect(), rest=key.offsetWidth||60;
   const distance=Math.hypot(ev.clientX-(target.left+target.width/2),ev.clientY-(target.top+target.height/2));
   const fit=Math.max(.22,Math.min(1,target.width/rest)), a=Math.max(0,Math.min(1,1-distance/Math.max(56,rest*1.6)));
   key.style.setProperty('--r112-frag-scale',String(1+(fit-1)*a*a*(3-2*a)));
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])key.addEventListener(evt,()=>key.style.removeProperty('--r112-frag-scale'));
 const canvas=n('canvas','fd-fire-chest');canvas.setAttribute('aria-hidden','true');canvas.dataset.frame='0';cart.append(canvas);foil.append(im('fd-pack',packet()));
  track.append(door);frame.append(photo,track,seat,key,cart,foil);const mechanism=r4Mechanism(el,frame,photo,track,seat,cart,i);el.append(frame);rail.append(el);const s={el,seat,key,cart,foil,canvas,...mechanism,chestVisual:null};steps.push(s);chestArtPromise.then(a=>{s.chestVisual=a;a.m.paintFragmentChest(canvas,a.a,st[i]>=3?1:0);canvas.style.setProperty('--fd-fire-chest-ratio',a.a.W+'/'+a.a.H);cart.dataset.r182Atlas='ready';}).catch(()=>{});bind(s,i);cart.onclick=()=>claim(i);foil.onclick=openPack;const ctl=b('cc-step','Vai a '+rooms[i],String(i+1));ctl.onclick=()=>go(i);nav.append(ctl);}
 const filters=document.createElementNS('http://www.w3.org/2000/svg','svg');filters.setAttribute('aria-hidden','true');filters.setAttribute('width','0');filters.setAttribute('height','0');filters.classList.add('fd-filters');filters.innerHTML=`<defs><filter id="fd-fuoco-module-filter" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" result="chroma" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2 1 1 0 -0.12"/><feComponentTransfer in="chroma" result="mask"><feFuncA type="linear" slope="2.4" intercept="-0.10"/></feComponentTransfer><feColorMatrix in="SourceGraphic" result="violet" type="matrix" values=".14 .76 .12 0 0   .08 .36 .15 0 0   .12 .44 .67 0 0   0 0 0 1 0"/><feComposite in="violet" in2="mask" operator="in" result="tinted"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tinted"/></feMerge></filter></defs>`;
 d.append(world,hdr,status,nav,overlay,filters);document.body.append(d);
 world.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||busy||mode)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId)});world.addEventListener('pointerup',e=>{if(swipe?.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.3)go(index+(dx<0?1:-1))});world.addEventListener('pointercancel',()=>{swipe=null});
 function close(){if(dead||busy||d.dataset.r160Settling)return;dead=true;session=false;clearTimeout(timer);for(const step of steps)step.flames.dispose();watches?.disconnect();if(ac){void ac.close().catch(()=>{});ac=null;}d.close();d.remove();onClose?.();}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(packInspect)closePackInspect();else if(mode)hide();else close()};
 try{const p=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;if(p&&f){const update=()=>d.style.setProperty('--cc-hud',Math.max(0,p.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');watches=new ResizeObserver(update);watches.observe(p);watches.observe(f);update()}}catch{}
 d.showModal();refresh();exit.focus({preventScroll:true});return true;
}
window.FuocoQuattroDischi=Object.freeze({open});})();

/* R80 reward hook */

/* R134: scene-specific civilian custodians. Presentation-only, no reward state. */
;(()=>{'use strict';if(window.__eclissiStageStorage!==true||window.__eclissiR134Guides)return;
const script=document.currentScript?.src;if(!script)return;const base=new URL(script.slice(0,script.indexOf('/campagna/')+10)+'lock-guides/');
const guides={"luce":{"0":["Alba","Il riflesso si risveglia soltanto quando il frammento combacia con il suo incavo.",25,75,25],"2":["Elian","Questo specchio ha un cuore insolito. Il frammento che gli manca non somiglia agli altri.",25,75,25]},"acqua":{"0":["Marino","La roccia riconosce il suo frammento. Solo allora la corrente può riportare il baule a galla.",39,90,19],"1":["Lidia","Guarda l’incavo nella pietra: ha una forma che non avevo mai visto. Il frammento dev’essere speciale.",39,90,19]},"ombra":{"0":["Mara","Il suggello riconosce il frammento e libera il carretto. Senza quello adatto il binario resta vuoto.",22,78,24],"1":["Dario","Questo suggello ha un disegno diverso. Il suo frammento è sfuggito anche alle mie ricerche.",22,78,24]},"metallo":{"0":["Gilda","L’argano si avvia quando l’incastro in acciaio riconosce il frammento corretto.",23,82,24],"1":["Ruben","Questa serratura è lavorata in modo insolito. Le sue tacche non appartengono ai frammenti comuni.",23,82,24]},"ghiaccio":{"0":["Ivar","Il gelo è ostinato: serve il frammento che combacia con la frattura per liberare il baule.",22,86,22],"1":["Agata","La frattura di questo blocco è differente. Nessun frammento comune è riuscito a scioglierne il segreto.",22,86,22]},"vento":{"0":["Arianna","Con il frammento adatto il mozzo richiama la corrente e la vela accompagna il baule.",22,78,24],"1":["Nadir","Questa rosa ascolta una forma di frammento che non conosco. Il vento non me ne ha ancora svelato il luogo.",22,78,24]},"fuoco":{"0":["Selma","La barriera di fuoco si spegne soltanto se inserisci il frammento che combacia con il piedistallo.",22,77,24],"1":["Bruno","Il piedistallo della sala custodisce un incavo particolare. Soltanto il frammento speciale può spegnere la barriera.",22,77,24]},"terra":{"0":["Rosa","La ruota di pietra custodisce il baule. Bisogna accordare l’incavo al frammento adatto.",23,78,24],"1":["Silvano","Questa pietra è scolpita diversamente dalle altre. Non ho ancora scoperto quale frammento le appartenga.",23,78,24]},"gravita":{"0":["Nova","Il volantino in bronzo risponde al frammento giusto e cambia il peso del baule.",22,85,22],"1":["Orion","Quell’incastro appartiene a un altro equilibrio. Il frammento che cerca non è uno di quelli comuni.",22,85,22]}};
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

