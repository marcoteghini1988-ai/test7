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

(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),root=document.querySelector('#app');
if(new URLSearchParams(location.search).get('c')!=='acqua'||!root)return;
const art=name=>new URL('arte/'+name+'.webp',base).href;
function waterFoil(cls){
 const foil=n('span','cc-shop-foil '+cls);
 foil.setAttribute('aria-hidden','true');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 64 64');
 const path=document.createElementNS(svg.namespaceURI,'path');
 path.setAttribute('d','M32 1C26 14 8 28 8 40A24 24 0 1 0 56 40C56 28 38 14 32 1M16 36Q21 52 35 55Q13 58 16 36');
 svg.append(path);foil.append(svg,n('strong','','Acqua'));return foil;
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='eclissi.collaudo.acqua.conchiglia.sblocco.v1';
const RECEIPT_KEY='eclissi.collaudo.acqua.conchiglia.ricevute.v1';
const BOATKEY='eclissi.collaudo.acqua.frammento-speciale.v1';
const BOAT_PROGRESS='eclissi.collaudo.acqua.conchiglia.approdo.v1';
const ownsWaterKey=()=>{try{return ['trovato','usato'].includes(localStorage.getItem(BOATKEY));}catch{return false;}};
const boatProgress=()=>{try{return Math.max(0,Math.min(3,Number(localStorage.getItem(BOAT_PROGRESS))||0));}catch{return 0;}};

const rooms=[
 ['Vasca di recupero','baule',null],
 ['Sala della Conchiglia','pacchetto','speciale'],
 ['Vasca di carico','baule',null],
 ['Chiusa profonda','baule',null]
];
const read=()=>{try{const m=JSON.parse(localStorage.getItem(KEY));return rooms.map((_,i)=>Math.min(3,Math.max(0,Number(m?.[i])||0)));}catch{return [0,0,0,0];}};
const write=(s,boat)=>{try{
 const copy=[...s];
 if(boat){copy[1]=read()[1];if(s[1]>0){localStorage.setItem(BOAT_PROGRESS,String(s[1]));localStorage.setItem(BOATKEY,'usato');}}
 localStorage.setItem(KEY,JSON.stringify(copy));return true;
}catch{return false;}};
const n=(tag,c,txt)=>{const a=document.createElement(tag);if(c)a.className=c;if(txt)a.textContent=txt;return a;};
const b=(c,label,txt)=>{const a=n('button',c,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const im=(c,src)=>Object.assign(n('img',c),{src,alt:'',decoding:'async',draggable:false});
const icon='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h4v7h7V19l-9-8Zm-11 9 11-11 12 11M13 4H3m4-3L3 4l4 4"/></svg>';
const gemShape={speciale:'M48 4 65 29 90 23 84 54 95 71 60 93 29 92 22 70 7 59 19 29 35 34Z',comune:'M52 5 80 22 90 56 70 82 40 95 13 77 9 49 24 20Z'};
let gemId=0;
const shard=(kind,slot)=>{
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
 el.setAttribute('viewBox','0 0 100 100');el.setAttribute('aria-hidden','true');
 const id='camera-water-gem-'+(++gemId), path=gemShape[kind];
 el.innerHTML='<defs><clipPath id="'+id+'"><path d="'+path+'"/></clipPath></defs>'
   +'<path class="cc-shard-edge" d="'+path+'"/>'
   +'<image class="cc-gem" href="'+art('gemma-'+kind)+'" width="100" height="100" preserveAspectRatio="xMidYMid slice" clip-path="url(#'+id+')"/>';
 if(slot)el.classList.add('cc-inlay');
 return el;
};
/* Each room has a fixed riverbed. We refract only the painted water, at ~24fps,
   without translating the photograph or sampling the bronze rails. Coordinates
   are in the shared square environment artwork, not the mobile viewport. */
const leftChannel={x:.41,y:.758}, mooring={x:.625,y:.694};
const surface=.704, tall=.148, dockY=()=>mooring.y;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const crystalType=kind=>kind==='speciale'?'speciale':'comune';
function phaseAt(elapsed,i){
 const yDock=dockY(i),t=clamp(elapsed/2690);
 if(t<.40){
  const u=ease(t/.40);
  return {stage:t<.19?'fondale':'emersione',x:leftChannel.x,y:mix(leftChannel.y,.688,u),scale:mix(.82,.93,u),angle:mix(-5,-1,u),alpha:mix(.28,1,clamp(t/.31)),wake:clamp((t-.18)*3.1)};
 }
 if(t<.86){
  const u=(t-.40)/.46,v=ease(u);
  return {stage:'corrente',x:mix(leftChannel.x,mooring.x,v),y:mix(.688,yDock,v)+Math.sin(u*11)*.006,scale:mix(.93,1,v),angle:2.5*Math.sin(u*10)*(1-u),alpha:1,wake:.51+(Math.sin(u*5)*.11)};
 }
 return {stage:'ormeggio',x:mooring.x,y:yDock-.0025*Math.sin((t-.86)*29)*(1-ease((t-.86)/.14)),scale:1,angle:0,alpha:1,wake:Math.max(0,(1-t)*2.5)};
}
function floatAt(time,i){
 return {stage:'ormeggio',x:mooring.x,y:dockY(i)+Math.sin(time*.00197)*.0015,scale:1,angle:Math.sin(time*.00216)*.46,alpha:1,wake:.07};
}
function suit(s,p){
 if(!s||!p)return;
 const frame=s.shore,cut=clamp((surface-p.y)/(tall*p.scale)+.5);
 const isDocked=p.stage==='ormeggio',baseY=dockY(s.index);
 frame.style.setProperty('--cc-bx',(p.x*100).toFixed(3)+'%');
 frame.style.setProperty('--cc-by',((isDocked?baseY:p.y)*100).toFixed(3)+'%');
 frame.style.setProperty('--cc-bob-y',((isDocked?p.y-baseY:0)/tall*100).toFixed(3)+'%');
 frame.style.setProperty('--cc-bob-angle',(isDocked?p.angle:0).toFixed(2)+'deg');
 frame.style.setProperty('--cc-wet-cut',(cut*100).toFixed(1)+'%');
 frame.style.setProperty('--cc-float-scale',p.scale.toFixed(3));
 frame.style.setProperty('--cc-float-angle',(isDocked?0:p.angle).toFixed(2)+'deg');
 frame.style.setProperty('--cc-depth-light',p.alpha.toFixed(3));
 s.glint.style.setProperty('--cc-refx',(p.x*100).toFixed(3)+'%');
 s.glint.style.setProperty('--cc-refo',String(p.alpha*.27*p.wake));
 s.el.dataset.riverPhase=p.stage;
}
function riverPainter(s,i){
 const c=s.water, ctx=c.getContext('2d',{alpha:true}), tile=document.createElement('canvas'), tctx=tile.getContext('2d',{alpha:true}), clip=document.createElement('canvas'), cut=clip.getContext('2d',{alpha:true});
 if(!ctx||!tctx||!cut)return;
 const w=540,h=114,y0=.611,view=.211;
 c.width=tile.width=clip.width=w;c.height=tile.height=clip.height=h;
 function zone(points){
  const x=v=>v*w,y=v=>(v-y0)/view*h;cut.beginPath();points.forEach(([u,v],n)=>n?cut.lineTo(x(u),y(v)):cut.moveTo(x(u),y(v)));cut.closePath();cut.fill();
 }
 // Mask the three narrow bands between the near rail, its bottom bar and the
 // bank. Their ends overlap using low-opacity feathering on a separate mask.
 const far=i===3?.632:.642,post=.578;
 cut.fillStyle='#fff';
 zone([[0,far+.011],[.14,far+.009],[.34,far+.004],[.64,far],[1,far+.005],[1,.699],[.77,.692],[.66,.688],[.60,.687],[.592,.657],[.564,.657],[.553,.689],[.14,.704],[0,.712]]);
 zone([[0,.726],[.045,.724],[.049,.768],[.048,.807],[0,.805]]);
 zone([[.087,.721],[.56,.710],[.55,.755],[.55,.776],[.086,.792]]);
 zone([[.606,.71],[.628,.71],[.628,.770],[.610,.770]]);
 zone([[.656,.711],[.865,.717],[.864,.778],[.653,.769]]);
 zone([[.888,.721],[1,.741],[1,.785],[.885,.781]]);
 if(!s.photo.complete||!s.photo.naturalWidth)return;
 const iw=s.photo.naturalWidth,ih=s.photo.naturalHeight;
 // R112: isolate water from warm bronze, stone and rail posts in the actual
 // photographed source. The geometric channel mask is intersected with this
 // fixed chromatic matte. Erode the matte by the max row displacement to
 // preserve rigid poles even when their edges overlap the channel.
 const staticCanvas=document.createElement('canvas');staticCanvas.width=w;staticCanvas.height=h;
 const staticCtx=staticCanvas.getContext('2d',{willReadFrequently:true});
 if(staticCtx){try{
   staticCtx.drawImage(s.photo,0,y0*ih,iw,view*ih,0,0,w,h);
   const img=staticCtx.getImageData(0,0,w,h),matte=cut.getImageData(0,0,w,h);
   const waterAlpha=new Uint8Array(w*h);
   for(let j=0;j<w*h;j++){const k=j*4,r=img.data[k],g=img.data[k+1],b=img.data[k+2];
    waterAlpha[j]=Math.max(0,Math.min(255,Math.round((Math.min(g-r,b-r+3)-5)*25)));
   }
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let alpha=255;
    for(let dx=-7;dx<=7;dx++)for(let dy=-2;dy<=2;dy++){
     const px=Math.max(0,Math.min(w-1,x+dx)),py=Math.max(0,Math.min(h-1,y+dy));
     alpha=Math.min(alpha,waterAlpha[py*w+px]);
    }
    const k=(y*w+x)*4;matte.data[k+3]=Math.round(matte.data[k+3]*alpha/255);
   }
   cut.putImageData(matte,0,0);
 }catch(e){console.warn('R112 river matte unavailable',e);cut.clearRect(0,0,w,h);}}

 const splashColor='172,216,204';
 let previous=-Infinity;
 return (ts,p,open)=>{
  if(ts-previous<37)return;previous=ts;
  const time=ts/1000, force=1+(p?.wake||0)*.62;
  tctx.clearRect(0,0,w,h);
  // Remodel the reflected highlights using the photographed pixels locally,
  // with an oscillating depth-dependent displacement field. Rows outside the
  // water are masked, so the riverbanks, catenary and wall stay fixed.
  for(let dy=0;dy<h;dy+=2){
   const z=dy/h, sy=(y0+z*view)*ih,
    dx=(Math.sin(z*29-time*2.7)*3.6+Math.sin(z*56+time*3.1)*1.6)*force,
    dy2=(Math.sin(z*20+time*1.6)*.0019+Math.cos(z*54-time*1.3)*.0008)*ih;
   const sourceX=(4+dx)*iw/w; const l=iw-8*iw/w;
   tctx.drawImage(s.photo,sourceX,sy+dy2,l,Math.max(1,ih*view/h*2),0,dy,w,2);
  }
  ctx.clearRect(0,0,w,h);ctx.save();ctx.globalAlpha=.73;ctx.drawImage(tile,0,0);
  ctx.globalAlpha=1;
  if(p&&open&&p.wake>.025){
   const py=(surface-y0)/view*h;
   for(let j=0;j<4;j++){
    const a=((time*(1.15+j*.06)+j*.23)%1);
    ctx.beginPath();ctx.strokeStyle='rgba('+splashColor+','+(p.wake*(1-a)*.53).toFixed(3)+')';
    ctx.lineWidth=.6+a*.85;ctx.ellipse(p.x*w+a*17,py+(a-.6)*2,6+a*33,1+a*5,.08,0,Math.PI*2);ctx.stroke();
   }
   if(p.stage==='fondale'||p.stage==='emersione'){
    for(let j=0;j<12;j++){
     const v=(time*(1+j*.077)+j*.113)%1;
     const bx=p.x*w-Math.sin(j*12.33)*12+v*10, by=py+v*31;
     ctx.beginPath();ctx.strokeStyle='rgba('+splashColor+','+(.32*(1-v)).toFixed(2)+')';
     ctx.lineWidth=.65;ctx.arc(bx,by,.55+v*1.55,0,7);ctx.stroke();
    }
   }
  }
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(clip,0,0);ctx.restore();
 };
}
const ui=['Crediti Acqua','Energia Acqua','Riparazioni','Crediti normali'];
const warm=new Map();
function preload(name){if(!warm.has(name)){const i=new Image();i.src=art(name);warm.set(name,i);void i.decode().catch(()=>{});}}
for(const f of ['sala-1','baule-chiuso','flusso'])preload(f);
let session=false, ac;
function sound(action){
 try{
  if(localStorage.getItem('eclissi_muted_sfx')==='true')return;
  ac??=new AudioContext();void ac.resume().catch(()=>{});
  const t=ac.currentTime;
  const gain=ac.createGain();gain.connect(ac.destination);
  if(action==='acqua'){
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
function open({onClose,eco,reward,onUpdate}={}){
 if(session)return false;session=true;
 const boat=ownsWaterKey(),roomCount=4;let index=0,st=read(),busy=false,dead=false,steps=[],timer=0,swipe=null,drag=null,mode='',watches=null, voyage=null,frameId=0,receipts=readReceipts();
 function readReceipts(){try{const a=JSON.parse(localStorage.getItem(RECEIPT_KEY)||'[]');if(!Array.isArray(a))return [];if(a[1]?.cards?.some(c=>c.reserved||!c.id))delete a[1];if(a[0]?.preview||/anteprima|preview/i.test(a[0]?.note||''))delete a[0];return a;}catch{return [];}}
 const settled=i=>receipts[i]?.ok===true&&!receipts[i].preview&&!/anteprima|preview|nessun accredito/i.test(String(receipts[i].note||''))&&!receipts[i].cards?.some(c=>!c.id||c.reserved);
 function remember(i,result){receipts[i]=result;try{localStorage.setItem(RECEIPT_KEY,JSON.stringify(receipts));}catch{}}
 st[1]=boat?boatProgress():0;for(let i=0;i<4;i++)if(settled(i)&&(i!==1||boat))st[i]=3;if(boat&&st[1]>0)write(st,true);
 const d=n('dialog','cc-scena');d.id='camera-della-conchiglia';d.setAttribute('aria-label','Camera della Conchiglia');
 const world=n('div','cc-world'),rail=n('div','cc-rail');world.append(rail);
 const hdr=n('header','cc-top'),exit=b('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML=icon;
 const title=n('h2','','Camera della Conchiglia'),subtitle=n('small','cc-sala');hdr.append(exit,title,subtitle);
 const status=n('p','cc-status');status.setAttribute('role','status');
 const hint=n('span','cc-count'),nav=n('nav','cc-nav');nav.setAttribute('aria-label','Sale della Camera');
 const overlay=n('section','cc-overlay');overlay.hidden=true;
 const say=(txt)=>{status.textContent=txt;};
 function animate(ts){
  if(dead)return;
  const s=steps[index],vi=voyage?.i===index?voyage:null, elapsed=vi?ts-vi.start:0;
  if(s&&!document.hidden&&d.open){
   const active=st[index]>0&&!reduced.matches, p=active?(vi?phaseAt(elapsed,index):floatAt(ts,index)):null;
   if(p)suit(s,p);
   if(!s.draw&&s.photo.naturalWidth)s.draw=riverPainter(s,index);
   if(!reduced.matches&&!overlay.matches(':not([hidden])'))s.draw?.(ts,p,st[index]>0);
  }
  frameId=requestAnimationFrame(animate);
 }

 function refresh(){
  window.__eclissiR134Guides?.enter(d,'acqua',index,steps[index]?.el.querySelector('.cc-frame'));
  // Predecode the single or the selected pack fronts before receiving them.
  if(index===0)preload('r-marea');
  if(index===1)for(const card of ['c-compressione','c-energia','c-correnti','r-marea','r-energia','e-marea','idrante-face'])preload(card);
  d.dataset.room=String(index+1);
  subtitle.textContent=rooms[index][0];rail.style.setProperty('--shift',(-100*index)+'%');
  for(const [i,s] of steps.entries()){
   const phase=st[i];s.el.inert=i!==index;s.el.dataset.phase=String(phase);
   s.key.hidden=phase!==0||(i===1&&!boat);s.seat.disabled=phase!==0||(i===1&&!boat);
   s.shore.hidden=phase<1;s.shore.disabled=busy||phase===0||settled(i)||(i===1&&phase>=2);
   s.shore.setAttribute('aria-label',settled(i)?'Baule vuoto':phase>=2?'Completa la consegna':'Apri il baule');s.el.dataset.r196Settled=String(settled(i));
   s.foil.hidden=i!==1||phase<2||settled(i)||(busy&&s.el.dataset.motion!=='premio');s.foil.disabled=i!==1||phase<2||busy||settled(i);
   s.el.classList.toggle('cc-aperto',phase>=2);
   s.glint.hidden=phase===0||phase!==1||reduced.matches;
   if(phase>0&&(!voyage||voyage.i!==i))suit(s,floatAt(performance.now(),i));
  }
  [...nav.children].forEach((a,i)=>{a.toggleAttribute('aria-current',i===index);a.disabled=i===index||busy;const blocked=i===3&&!eco?.plantDeposits?.snapshot()?.active;a.classList.toggle('cc-step-closed',blocked);if(i===3)a.setAttribute('aria-label',blocked?'Chiusa Profonda · ricostruisci la Centrale':'Vai a Chiusa Profonda');});
  const s=st[index];
  hint.textContent=index===1?(s?'Frammento speciale inserito':boat?'Frammento speciale dell’approdo':'Frammento speciale da recuperare'):('Frammenti comuni · '+st.filter((x,i)=>i!==1&&x===0).length);
  say(settled(index)?'Baule vuoto. Premio ricevuto.':s===0?(index===1?(boat?'Trascina il frammento dell’approdo nell’incavo nella roccia.':'Recupera il frammento speciale alla Rimessa delle Imbarcazioni.'):'Trascina il frammento nell’incavo nella roccia.'):s===1?'Il fiume ha portato il baule alla passerella. Toccalo per aprirlo.':s===2&&index===1?'Tocca il pacchetto uscito dal baule per aprirlo.':s===3?'Tocca il baule per completare la consegna.':'');
 }
 function go(i){
  if(dead||busy||mode==='pack'||packInspect||i<0||i>3||i===index)return;
  if(mode==='receipt')hide();
  if(i===3&&!eco?.plantDeposits?.snapshot()?.active){say('Ricostruisci la Centrale per accedere.');return;}
  index=i;refresh();
 }
 const pick=(which)=>{
  if(dead||which!==index||busy||st[which]||which===1&&!boat||which===3&&!eco?.plantDeposits?.snapshot()?.active)return;
  st[which]=1;busy=true;write(st,boat);window.__eclissiR84RegionalPhysical?.fire(d,'acqua','fragment-seat',.50);
  voyage={i:which,start:performance.now()};
  const place=steps[which];place.el.dataset.motion='sale';suit(place,phaseAt(0,which));
  refresh();say('Il frammento è entrato. La corrente si muove nell’alveo.');
  timer=setTimeout(()=>{
   if(dead)return;window.__eclissiR82Local.play(d,"splash",reduced.matches?.12:2.17);
   timer=setTimeout(()=>{
    if(dead)return;
    voyage=null;suit(place,floatAt(performance.now(),which));delete place.el.dataset.motion;busy=false;refresh();place.shore.focus({preventScroll:true});
   },reduced.matches?70:2170);
  },reduced.matches?50:545);
 };
 function bindKey(key,seat,i){
  let armed=false;
  const done=(e,isCancel)=>{if(!drag||drag.id!==e.pointerId)return;const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6;const s=seat.getBoundingClientRect();const hit=!isCancel&&e.clientX>=s.left-14&&e.clientX<=s.right+14&&e.clientY>=s.top-14&&e.clientY<=s.bottom+14;
   drag=null;key.removeAttribute('data-preso');key.style.removeProperty('--dx');key.style.removeProperty('--dy');if(hit)pick(i);else if(!isCancel&&!moved){armed=true;key.setAttribute('aria-pressed','true');}else if(!isCancel&&moved)say('Il frammento non combacia: portalo al centro dell’incavo.');};
  key.addEventListener('pointerdown',e=>{if(e.button!==0||drag||i!==index||st[i])return;e.stopPropagation();drag={id:e.pointerId,x:e.clientX,y:e.clientY};key.setPointerCapture(e.pointerId);key.dataset.preso='';});
  key.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;key.style.setProperty('--dx',(e.clientX-drag.x)+'px');key.style.setProperty('--dy',(e.clientY-drag.y)+'px');});
  key.addEventListener('pointerup',e=>done(e,false));
  key.addEventListener('pointercancel',e=>done(e,true));key.addEventListener('lostpointercapture',e=>done(e,true));
  key.addEventListener('click',e=>{if(st[i]||busy)return;armed=true;key.setAttribute('aria-pressed',String(armed));say(armed?'Frammento selezionato. Tocca l’incavo nella roccia.':'Trascina il frammento nell’incavo nella roccia.');});
  seat.addEventListener('click',()=>{if(armed){armed=false;key.setAttribute('aria-pressed','false');pick(i);}});
 }
 const hide=()=>{if(d.dataset.r160Settling)return;removePack();mode='';overlay.hidden=true;overlay.replaceChildren();if(!dead)refresh();};
 function show(titleText){
  overlay.hidden=false;overlay.replaceChildren(n('h3','',titleText));const esc=b('cc-action','Chiudi ricompensa','Chiudi');esc.onclick=hide;overlay.append(esc);return esc;
 }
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
   const labels=[['Crediti Acqua',result.credit,'central'],['Energia Acqua',result.energy,'resource'],['Riparazioni',result.repairs,'repair'],['Crediti normali',result.normal,'normal']];
   for(const [i,[name,n,kind]] of labels.entries()){
    if(!n)continue;
    const li=create('li','f1-item'),figure=create('span','f1-loot-art'),value=create('strong','f1-amount'),caption=create('span','f1-loot-caption');
    li.dataset.kind=kind;li.style.setProperty('--stamp',i);figure.setAttribute('aria-hidden','true');
    if(kind==='resource')figure.append(im('f1-loot-icon',art('modulo-energia-acqua')));
    if(kind==='central')figure.append(im('f1-loot-icon',art('modulo-crediti-acqua')));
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
   const el=create('span',cls+' cc-native-face r197-card-face-host');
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
   const display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta del baule':'Sette carte Acqua del pacchetto');
   display.dataset.r80Delivery=result.already?'replay':((typeof packPreviewOnly!=='undefined'&&packPreviewOnly&&!single)||result.preview||/anteprima|preview/i.test(String(result.note||'')))?'preview':'earned';
   const grid=create('div','f1-card-grid'),caption=create('p','f1-sample-caption'),guide=create('p','f1-card-guide');
   caption.textContent=single?'Carta del baule ricevuta':'Carte del baule ricevute';let count=single?1:0;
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
   const box=label(create('section','f1-unbox unboxing'),'Apertura pacchetto Acqua');box.dataset.stage='sealed';
   box.style.setProperty('--back','url("'+publicArt('deck-backs/neutral_starter.png')+'")');
   const pack=create('div','slipcase'),skin=im('foil',art('pacchetto')),tray=create('div','inner-tray'),hint=create('footer');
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
        if(!r?.ok){cancel.disabled=false;hint.textContent='Le carte non sono disponibili; chiudi e riprova.';return;}
        remember(1,r);st[1]=3;write(st,boat);refresh();if(r.already){hide();return;}nativeCards(r);
       },reduced.matches?30:450);
      });
      tray.append(pull);pull.focus({preventScroll:true});
    });
    tamper.append(seal);pack.append(tamper);seal.focus({preventScroll:true});
 }
 function arrive(i){
  if(i!==index||busy||!st[i]||mode)return;
  if(settled(i))return;if(st[i]>=2){if(i===1)openPack();else void claim(i);return;}
  if(!window.EclissiRewardFx?.chestOpen('acqua'))window.__eclissiR84RegionalPhysical?.fire(d,'acqua','chest-lid',.54);st[i]=2;write(st,boat);
  busy=true;refresh();
  steps[i].el.dataset.motion='apertura';say('Il baule si apre.');
  timer=setTimeout(()=>{if(dead)return;
   if(i===1){steps[i].el.dataset.motion='premio';refresh();window.EclissiRewardFx?.play('reveal');say('Il pacchetto emerge dal baule.');
    timer=setTimeout(()=>{if(dead)return;busy=false;delete steps[i].el.dataset.motion;refresh();steps[i].foil.focus({preventScroll:true});},reduced.matches?30:480);return;
   }
   busy=false;delete steps[i].el.dataset.motion;refresh();void claim(i);
  },reduced.matches?160:560);
 }
 async function claim(i){
  if(busy||st[i]<2||settled(i)||i===1)return;busy=true;refresh();
  let r;
  if(i===2)d.dataset.caricoInRiscossione='true';
  if(i===0)d.dataset.r160Claim='single';try{r=await reward(i);}catch{r={ok:false,reason:'salvataggio'};}
  finally{delete d.dataset.caricoInRiscossione;delete d.dataset.r160Claim;}
  if(dead)return;busy=false;
  if(r?.ok){remember(i,r);st[i]=3;write(st,boat);onUpdate?.();refresh();if(!r.already)receipt(r,i);}
  else{st[i]=1;write(st,boat);refresh();say(r?.reason==='capienza'?'Il deposito è pieno. Libera spazio e riprova.':'Non riesco a consegnare il premio. Tocca il baule per riprovare.');}
 }
 for(const [i,room] of rooms.slice(0,roomCount).entries()){
  const num=i+1,kind=room[2]||'comune',el=n('div','cc-pane'),frame=n('div','cc-frame'),photo=im('cc-art',art('sala-'+num));
  const water=n('canvas','cc-hydro'), glint=n('div','cc-reflection');
  water.setAttribute('aria-hidden','true');glint.setAttribute('aria-hidden','true');glint.hidden=true;
  const shorePics=[art('baule-chiuso'),art('baule-aperto')];
  el.dataset.premio=i===0?'carta':i===1?'pacchetto':'risorse';el.dataset.contenitore='baule';
  glint.append(im('',shorePics[0]));
  const railCopies=['sopra','pilastro','sotto'].map(p=>im('cc-front-rail cc-rail-'+p,art('sala-'+num)));
  const key=b('cc-key','Frammento '+kind),seat=b('cc-seat','Incavo per frammento '+kind);
  key.append(shard(kind,false));seat.append(shard(kind,true));
  const shut=b('cc-shore','Apri il baule');
  const body=(cls,name)=>{const a=n('span','cc-treasure '+cls);a.append(im('cc-dry',name),im('cc-wet',name));return a;};
  shut.append(body('cc-shut',shorePics[0]),body('cc-open',shorePics[1]));
  const foil=b('cc-foil','Apri il pacchetto Acqua da sette carte');foil.append(im('cc-foil-face',art('pacchetto')));
  frame.append(photo,water,glint,seat,key,shut,...railCopies,foil);el.append(frame);rail.append(el);el.dataset.number=String(num);
  bindKey(key,seat,i);shut.onclick=()=>arrive(i);foil.onclick=()=>{if(!busy&&!foil.disabled)openPack();};
  steps.push({el,key,seat,shore:shut,foil,glint,water,photo,index:i});
  const navb=b('cc-step','Vai a '+room[0],String(num));navb.onclick=()=>go(i);nav.append(navb);
 }

 d.append(world,hdr,status,hint,nav,overlay);document.body.append(d);
 for(const f of ['sala-2','sala-3',...(roomCount===4?['sala-4']:[]),'baule-aperto','pacchetto'])preload(f);
 world.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||busy||mode==='pack'||packInspect)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture(e.pointerId);});
 world.addEventListener('pointerup',e=>{if(swipe?.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.3)go(index+(dx<0?1:-1));});
 world.addEventListener('pointercancel',()=>{swipe=null;});
 d.addEventListener('keydown',e=>{if(mode||e.target.closest('.cc-key,.cc-seat'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}});
 function close(){if(dead||busy||d.dataset.r160Settling)return;dead=true;session=false;clearTimeout(timer);cancelAnimationFrame(frameId);watches?.disconnect();if(ac){void ac.close().catch(()=>{});ac=null;}d.close();d.remove();onClose?.();}
 exit.onclick=close;d.oncancel=e=>{e.preventDefault();if(packInspect)closePackInspect();else if(mode)hide();else close();};
 try{const p=parent.document.querySelector('.pull-home-hud .helios-thread'),f=frameElement;
  if(p&&f){const update=()=>d.style.setProperty('--cc-hud',Math.max(0,p.getBoundingClientRect().bottom-f.getBoundingClientRect().top)+'px');watches=new ResizeObserver(update);watches.observe(p);watches.observe(f);update();}}
 catch{}
 d.showModal();refresh();frameId=requestAnimationFrame(animate);exit.focus({preventScroll:true});return true;
}
window.CameraConchiglia=Object.freeze({open});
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
