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
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='eclissi.collaudo.metallo.terminal.v1', title='Terminale Merci della Darsena';
const rooms=[
 {name:'Branko',role:'Responsabile della baia di carico',line:'Da qui partono le leghe della Darsena. Ho bloccato l’accesso per proteggere il segreto del terminale. Superami e aprirò il portone blindato.'},
 {name:'Rhea',role:'Operatrice del carroponte magnetico',line:'Quel blocco pesa più di qualunque macchina io abbia mai caricato. Solo il magnete del carroponte può liberare il passaggio. Dimostrami di meritare la strada.'},
 {name:'Darek',role:'Custode del deposito blindato',line:'Tra tutte le merci che sono passate dalla Darsena, una soltanto non compare nei registri. Supera la mia ultima prova e il carroponte ti consegnerà il contenitore.'}
];
const url=n=>new URL('arte/'+(/^(?:custode|ritratto)-[1-3]$/.test(n)?'r158-':'')+n+'.webp',media).href;
const node=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const btn=(cls,label,txt)=>{const a=node('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const img=(cls,name)=>Object.assign(node('img',cls),{src:url(name),alt:'',decoding:'async',loading:'eager',draggable:false});
const saved=()=>{try{const n=JSON.parse(localStorage.getItem(KEY))?.cleared;return Number.isInteger(n)&&n>=0&&n<=3?n:0;}catch{return 0;}};
const save=cleared=>{try{localStorage.setItem(KEY,JSON.stringify({cleared}));}catch{}};
const durations=[2200,9000,7600];
const warm=[];if(new URLSearchParams(location.search).get('c')==='metallo') for(const name of ['sala-1','sala-2','sala-3','hall-clean-2','hall-clean-3','custode-1','custode-2','custode-3','ritratto-1','ritratto-2','ritratto-3','anta','magnete','magnete-vista-superiore-r10','blocco','contenitore-chiuso','contenitore-aperto','r162-hall-clean-2','r162-contenitore-vuoto','r162-custode-1-motion','r162-custode-2-motion','r162-custode-3-motion']){const i=new Image();i.fetchPriority=['sala-1','custode-1','anta'].includes(name)?'high':'low';i.src=url(name);warm.push(i);void i.decode().catch(()=>{});}
let opened=false;
function effects(){
 let ctx;const active=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'&&!document.hidden;}catch{return false;}};
 function play(kind,lengthOverride){
  if(!active())return;
  try{
   const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
   ctx??=new A();void ctx.resume().catch(()=>{});
   const t=ctx.currentTime, length=kind==='gem'?.75:Math.max(1.5,(lengthOverride||3000)/1000*.94);
   const o=ctx.createOscillator(), gain=ctx.createGain(), f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=kind==='gem'?1600:390;
   o.type=kind==='gem'?'sine':'triangle';o.frequency.setValueAtTime(kind==='gem'?470:51,t);o.frequency.exponentialRampToValueAtTime(kind==='gem'?880:98,t+length*.4);o.frequency.exponentialRampToValueAtTime(kind==='gem'?660:38,t+length);
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.045,t+.12);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
   o.connect(f).connect(gain).connect(ctx.destination);o.start();o.stop(t+length);
  }catch{}
 }
 return {play,close(){if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});}};
}

/* Terminale R7: fixed, authored crane bridge; only the physical trolley, cable,
   lifting magnet and payload move. Coordinates are on the original 585x885
   perspective plane, not viewport pixels. A single pose defines all contacts. */
/* Terminale R8: one physical centre for the trolley, magnet and cargo.
   Perspective contact lies on the centre of the visible top surface,
   not the back edge of the load's bounding rectangle. */
/* Terminale R10: a shared calibrated horizontal plane for the metal, cargo
   and lifting magnet. The source rasters remain photographic: depth changes
   their projection, not the pose of the grab point. */
const TERM_VP={x:294,y:474};
function termPlane(a,ground=false){
 const fy=(ground?a.ground:a.pb)-(ground?0:a.face),{x,y}=TERM_VP,r=a.depth, k=2*r/(1+r), cx=x+(a.x-x)/k;
 return {frontX:cx,frontY:fy,backX:x+(cx-x)*r,backY:y+(fy-y)*r,
  centerX:a.x, centerY:y+(fy-y)*k,backW:a.w*r,frontW:a.w,k};
}
function termMotionR7(room,t,side=1){
 const clamp=n=>Math.max(0,Math.min(1,n)), q=n=>{n=clamp(n);return n*n*n*(n*(n*6-15)+10)}, mix=(a,b,u)=>a+(b-a)*q(u), u=(a,b)=>clamp((t-a)/(b-a));
 t=clamp(t);
 const block=room===1, center=294, source=block?center:(side<0?-112:697);
 if(block){
  // The bridge is on a far transverse rail, close to the vault door. The
  // whole bridge, trolley and load then advance on the longitudinal rails
  // towards the camera while the trolley shifts toward the outgoing bay.
  const ground=715,w=208,face=160,depth=.76,lift=60,home=365,far=.55;
  let x=center,pb=ground,mag=home,scale=far,attached=false,visible=t<.82;
  const contact=()=>termPlane({x,pb,ground,w,face,depth}).centerY;
  if(t<.20)mag=mix(home,contact(),u(0,.20));
  else if(t<.24)mag=contact();
  else if(t<.42){attached=true;pb=mix(ground,ground-lift,u(.24,.42));mag=contact();}
  else if(t<.58){attached=true;pb=ground-lift;x=mix(center,500,u(.42,.58));mag=contact();}
  else if(t<.82){attached=true;pb=ground-lift;x=500;scale=mix(far,2.4,u(.58,.82));mag=contact();}
  else{visible=false;x=500;scale=2.4;pb=ground-lift;mag=contact();attached=true;}
  const projectX=v=>TERM_VP.x+(v-TERM_VP.x)*scale,projectY=v=>TERM_VP.y+(v-TERM_VP.y)*scale;
  const pose={x:projectX(x),pb:projectY(pb),ground:projectY(ground),w:w*scale,face:face*scale,depth,mag:projectY(mag),attached,visible,scale,worldX:x,anchorY:projectY(265)};
  return Object.assign(pose,{mx:pose.x,px:termPlane(pose).frontX,contact:termPlane(pose).centerY,doorTurn:q(u(.82,.90)),doorOpen:q(u(.90,1))});
 }
 const target=center,ground=735,w=175,face=99,depth=.75,lift=135,home=370;
 let a={x:source,pb:ground,ground,w,face,depth,mag:home,attached:false,scale:1,anchorY:265,visible:true};
 const contact=()=>termPlane(a).centerY;
 if(t<.62){a.attached=true;a.x=mix(source,target,u(0,.62));a.pb=ground-lift;a.mag=contact();}
 else if(t<.84){a.attached=true;a.x=target;a.pb=mix(ground-lift,ground,u(.62,.84));a.mag=contact();}
 else if(t<.90){a.x=target;a.mag=contact();}
 else{a.x=target;a.mag=mix(contact(),home,u(.90,.96));}
 // Leave the deposited chest on the floor while the now unloaded magnet
 // retracts and moves back to a side of the overhead rail.
 const magnetX=t<.96?a.x:mix(target,side<0?95:495,u(.96,1));
 return Object.assign(a,{mx:magnetX,worldX:magnetX,px:termPlane(a).frontX,contact:contact()});
}

function TerminaleRigR2(scene){
 const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:true});c.className='term-rig-r2';c.width=585;c.height=885;c.hidden=true;c.setAttribute('aria-hidden','true');scene.append(c);
 let images={},ready=false,raf=0,last=null,seq='',start=0,dead=false,lastAttachment=null,lastDoorStep=0;
 const side=(()=>{try{const key='eclissi.collaudo.metallo.rig.side';const side=localStorage.getItem(key)==='right'?-1:1;localStorage.setItem(key,side===1?'right':'left');return side}catch{return 1}})();
 function cleanAlpha(i){const t=document.createElement('canvas');t.width=i.naturalWidth;t.height=i.naturalHeight;const a=t.getContext('2d');a.drawImage(i,0,0);try{const d=a.getImageData(0,0,t.width,t.height);for(let n=3;n<d.data.length;n+=4){const x=d.data[n];d.data[n]=x<68?0:x>240?255:Math.round((x-68)*255/172)}a.putImageData(d,0,0)}catch{}return t;}
 const names=['sala-2','sala-3','hall-clean-2','hall-clean-3','r162-hall-clean-2','magnete','magnete-vista-superiore-r10','blocco','contenitore-chiuso','contenitore-aperto','r162-contenitore-vuoto'];
 const loaded=Promise.all(names.map(async n=>{let i=new Image();i.src=url(n);await i.decode();images[n]=n.startsWith('sala-')||n.includes('hall-clean-')?i:cleanAlpha(i)})).then(()=>{prepareGate();prepareBridge();ready=!!g;if(!dead&&last)update(...last);return ready}).catch(()=>false);
 const clamp=x=>Math.min(1,Math.max(0,x));
 // The mask follows the actual trolley silhouette on the original room art;
 // the newly authored background already has an uninterrupted fixed girder.
 const outline=[[218,178],[219,164],[222,164],[222,147],[229,143],[242,141],[257,141],[263,150],[275,148],[318,148],[327,142],[345,142],[353,151],[363,158],[368,167],[370,205],[363,216],[352,224],[351,248],[341,264],[326,269],[254,269],[237,258],[232,225],[220,212]];
 function carriage(room,x){const offset=room===2?7:0,dx=x-294-offset;const original=images['sala-'+(room+1)];g.save();g.beginPath();outline.forEach(([px,py],i)=>{const xx=px+offset+dx;i?g.lineTo(xx,py):g.moveTo(xx,py)});g.closePath();g.clip();g.drawImage(original,dx,0,585,885);g.restore();}
 // The completed hall background has no baked bridge. Reproject the
 // authored bridge (girder and rail brackets) into the same depth plane
 // as the trolley/cargo so that the complete moving assembly leaves view.
 function prepareBridge(){const c=document.createElement('canvas');c.width=585;c.height=885;const k=c.getContext('2d');
  const pts=[[15,164],[25,163],[25,185],[43,185],[46,167],[542,167],[542,161],[559,161],[559,179],[573,181],[572,212],[558,222],[548,231],[34,231],[22,222],[15,212]];
  k.beginPath();pts.forEach(([x,y],i)=>i?k.lineTo(x,y):k.moveTo(x,y));k.closePath();k.clip();k.drawImage(images['hall-clean-2'],0,0,585,885);
  // Remove the old ceiling from the open spaces between the actual
  // golden railing bars, leaving the painted girder and brackets intact.
  try{const pix=k.getImageData(43,165,499,25),d=pix.data;for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];const warmth=Math.min((r-g)/12,(g-b)/10);d[i+3]=Math.round(d[i+3]*clamp(warmth));}k.putImageData(pix,43,165);}catch{}images.r162Bridge=c;
 }
 function bridge(a){g.save();g.translate(TERM_VP.x,TERM_VP.y);g.scale(a.scale,a.scale);g.translate(-TERM_VP.x,-TERM_VP.y);g.drawImage(images.r162Bridge,0,0);g.restore();}
 function movingCarriage(room,a){if(room===1){g.save();g.translate(TERM_VP.x,TERM_VP.y);g.scale(a.scale,a.scale);g.translate(-TERM_VP.x,-TERM_VP.y);carriage(room,a.worldX);g.restore();}else carriage(room,a.mx);}
 // Far gate: rotate the actual raster wheel inside its circular mask,
 // then slide the heavy door leaves into the jambs. The next hall is
 // projected through the real opening; no black rectangle or ghost door.
 function drawFarDoor(a){
  const turn=a.doorTurn||0,open=a.doorOpen||0;if(turn<=0&&open<=0)return;
  const bg=images['r162-hall-clean-2'],next=images['hall-clean-3'],X=249,Y=445,W=91,H=91,cx=294,cy=492,r=16;
  if(open<=0){g.save();g.translate(cx,cy);g.rotate(turn*Math.PI*1.35);g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.clip();g.drawImage(bg,cx-r,cy-r,r*2,r*2,-r,-r,r*2,r*2);g.restore();return;}
  g.save();g.beginPath();g.rect(X,Y,W,H);g.clip();
  // View into the adjoining hall; the light falls off within the aperture.
  g.drawImage(next,192,270,205,345,X,Y,W,H);g.fillStyle='#16141622';g.fillRect(X,Y,W,H);
  const half=W/2,travel=(half+2)*open;
  // Restore the steel beneath the central handwheel from the adjoining
  // panel before splitting the leaves; attach the unlocked wheel to left leaf.
  const gateImage=images.r162GateFaces;
  g.drawImage(gateImage,0,0,Math.ceil(half),H,X-travel,Y,half,H);
  g.drawImage(gateImage,Math.floor(half),0,Math.ceil(half),H,X+half+travel,Y,half,H);
  g.save();g.translate(cx-travel,cy);g.rotate(Math.PI*1.35);g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.clip();g.drawImage(bg,cx-r,cy-r,r*2,r*2,-r,-r,r*2,r*2);g.restore();g.restore();
 }
 function prepareGate(){const c=document.createElement('canvas');c.width=91;c.height=91;const k=c.getContext('2d'),bg=images['r162-hall-clean-2'];k.drawImage(bg,249,445,91,91,0,0,91,91);
  // A central circular patch of the original steel skin, not a featureless fill.
  k.save();k.beginPath();k.arc(45,47,17,0,Math.PI*2);k.clip();k.drawImage(bg,257,450,35,34,28,30,35,34);k.restore();images.r162GateFaces=c;}
 // R10 projection of the original photographic metal surfaces. The room's
 // horizontal vanishing point is used for the load's front, top and sides.
 function shadow(a){const p=termPlane(a,true),raised=Math.max(0,a.ground-a.pb)/140;g.save();g.globalAlpha=.48-.23*clamp(raised);g.filter='blur('+(4+7*clamp(raised))+'px)';g.fillStyle='#140d08';g.beginPath();g.ellipse(p.centerX,p.centerY,a.w*(.39+.10*clamp(raised)),Math.max(5,(p.frontY-p.backY)*.38),0,0,Math.PI*2);g.fill();g.restore();}
 function chain(m,x,y,xx,yy,scale=1){const dy=yy-y;if(dy<=1)return;const dx=xx-x,L=Math.hypot(dx,dy),step=Math.max(2,19*scale);g.save();g.translate(x,y);g.rotate(-Math.atan2(dx,dy));for(let along=0;along<L;along+=step){const h=Math.min(step,L-along);g.drawImage(m,140,0,43,82*(h/step),-7*scale,along,14*scale,h+.5)}g.restore();}
 // Texture on a visible side; slices keep the source metal texture intact
 // while the far edge follows the same vanishing point as the roof.
 function sideSurface(load,room,a,p){
  const left=a.x>TERM_VP.x,s=left?-1:1,fx=p.frontX+s*p.frontW/2,bx=p.backX+s*p.backW/2;
  if((left?fx-bx:bx-fx)<1)return;
  const tx=room===1?101:28,ty=room===1?160:165,tw=room===1?188:124,th=room===1?260:142;
  const slices=Math.max(2,Math.min(26,Math.ceil(Math.abs(fx-bx)/3))),far=a.depth;
  for(let i=0;i<slices;i++){
   const v=i/slices,v2=(i+1)/slices,d1=far+(1-far)*v,d2=far+(1-far)*v2;
   const x1=bx+(fx-bx)*v,x2=bx+(fx-bx)*v2,top=TERM_VP.y+(p.frontY-TERM_VP.y)*d1,bot=TERM_VP.y+(a.pb-TERM_VP.y)*d1;
   const top2=TERM_VP.y+(p.frontY-TERM_VP.y)*d2,bot2=TERM_VP.y+(a.pb-TERM_VP.y)*d2;
   g.save();g.beginPath();g.moveTo(x1,top);g.lineTo(x2,top2);g.lineTo(x2,bot2);g.lineTo(x1,bot);g.closePath();g.clip();
   g.drawImage(load,tx+tw*v,ty,Math.max(1,tw/slices),th,Math.min(x1,x2)-.5,Math.min(top,top2)-.5,Math.abs(x2-x1)+1,Math.max(bot,bot2)-Math.min(top,top2)+1);
   g.fillStyle=left?'#15100b50':'#15100b66';g.fillRect(Math.min(x1,x2)-1,Math.min(top,top2)-1,Math.abs(x2-x1)+2,Math.max(bot,bot2)-Math.min(top,top2)+2);g.restore();
  }
 }
 function drawLoad(load,room,a,open){
  const p=termPlane(a);
  if(open&&room===2){const h=a.w*load.height/load.width;g.drawImage(load,p.frontX-a.w/2,a.pb-h,a.w,h);return;}
  const split=room===1?118:107,originalBack=room===1?.73:.78;
  sideSurface(load,room,a,p);
  // Project each row of the painted trapezoid onto the matched plane.
  // No solid-color top: bolts, patina and corner relief remain authored.
  const span=p.frontY-p.backY;
  for(let sy=0;sy<split;sy+=4){
   const h=Math.min(4,split-sy),v=sy/split,v2=(sy+h)/split,d=a.depth+(1-a.depth)*v;
   const srcD=originalBack+(1-originalBack)*v,cx=TERM_VP.x+(p.frontX-TERM_VP.x)*d;
   const width=a.w*d/srcD,y=p.backY+span*v;
   g.drawImage(load,0,sy,load.width,h,cx-width/2,y,width,Math.max(.5,span*(v2-v)+.5));
  }
  g.drawImage(load,0,split,load.width,load.height-split,p.frontX-a.w/2,p.frontY,a.w,a.face);
 }
 // Two authored views of the same horizontal lifting disk. When the disk
 // is below eye level (all attached poses), only the upper view is visible.
 // As it rises across the horizon after release, its underside appears.
 function paintMagnet(room,a){
  const old=images.magnete,upper=images['magnete-vista-superiore-r10'];
  const w=room===1?120*a.scale:112,delta=a.mag-TERM_VP.y,ratio=w/(2*500),near=a.mag+delta*ratio/(1-ratio),far=a.mag-delta*ratio/(1+ratio);
  let blend=clamp((delta+8)/16);blend=blend*blend*(3-2*blend);
  const upperBottom=delta>=0?near:a.mag,lowerBottom=delta<=0?far:a.mag;
  // The upper plate becomes thinner when the magnet rises towards eye level;
  // only the authored disk-face section changes height, not the chain or ring.
  const scale=w/upper.width,y1=124,y2=242,plate=Math.max(1.3,Math.min((y2-y1)*scale,Math.max(0,delta-18)*.215));
  const h1=y1*scale,h3=(upper.height-y2)*scale,upTop=upperBottom-(h1+plate+h3);
  const lowH=w*(old.height-100)/old.width,lowTop=lowerBottom-lowH;
  const top=(1-blend)*lowTop+blend*upTop;
  chain(old,a.mx,a.anchorY,a.mx,top+3,a.scale);
  g.save();g.shadowColor='#08050499';g.shadowBlur=1.5;g.shadowOffsetY=1;
  if(blend<1){g.globalAlpha=1-blend;g.drawImage(old,0,100,old.width,old.height-100,a.mx-w/2,lowTop,w,lowH);}
  if(blend>0){g.globalAlpha=blend;const x=a.mx-w/2;g.drawImage(upper,0,0,upper.width,y1,x,upTop,w,h1+.2);g.drawImage(upper,0,y1,upper.width,y2-y1,x,upTop+h1,w,plate+.25);g.drawImage(upper,0,y2,upper.width,upper.height-y2,x,upTop+h1+plate,w,h3);}
  g.restore();
 }

 // Chest opening uses its independent painted upper shell and fixed base.
 // The back hinges remain fixed; the physical lip lifts toward vertical.

 function drawOpenChest(a,p){
  const load=images['r162-contenitore-vuoto'],closed=images['contenitore-chiuso'],plane=termPlane(a);
  p=clamp(p);if(p<.001){drawLoad(closed,2,a,false);return;}
  const scale=a.w/load.width,left=plane.frontX-a.w/2,hinge=196,baseH=(load.height-hinge)*scale,yBase=a.pb-baseH,fullH=hinge*scale;
  const angle=p*Math.PI/2,front=fullH*(.46*Math.cos(angle)-Math.sin(angle)),thickness=Math.max(5,fullH*.095);
  // Fixed painted chest base with the back hinge at yBase.
  g.drawImage(load,0,hinge,load.width,load.height-hinge,left,yBase,a.w,baseH);
  // The actual front lip begins over the cavity and follows a hinge arc.
  // At the edge-on angle it retains its physical thickness, and only then
  // does the inside of the lid become visible. No sheet/fade of whole chest.
  if(front>=0){
   const topCut=107,lipCut=62,top=yBase-thickness*.32;
   g.drawImage(closed,0,0,closed.width,topCut,left,top,a.w,Math.max(1,front));
   g.drawImage(closed,0,topCut,closed.width,lipCut,left,top+Math.max(1,front)-.3,a.w,thickness);
  }else{
   const h=Math.min(fullH,Math.max(thickness,-front+thickness*.2));
   g.drawImage(load,0,0,load.width,hinge,left,yBase-h,a.w,h);
  }
 }

 function paint(room,t,open){if(!ready||dead)return;const bg=images[room===1?'r162-hall-clean-2':'hall-clean-3'];g.clearRect(0,0,585,885);g.drawImage(bg,0,0,585,885);
  const a=termMotionR7(room,t,side),load=images[room===1?'blocco':'contenitore-chiuso'];
  // Debug-free semantic pose aids accessible/native verification of the
  // real canvas drawing and the exact magnet/load/door sequence.
  c.dataset.termVisible=String(a.visible);c.dataset.termAttached=String(a.attached);c.dataset.termX=String(a.x);c.dataset.termScale=String(a.scale);c.dataset.termLift=String(a.ground-a.pb);c.dataset.termDoorTurn=String(a.doorTurn||0);c.dataset.termDoorOpen=String(a.doorOpen||0);c.dataset.termChestOpen=String(open||0);c.dataset.termMagnetX=String(a.mx);
  if(lastAttachment!==null&&a.attached!==lastAttachment&&seq.endsWith('-moving')&&t>0&&t<1){const roomDialog=c.closest('dialog');window.__eclissiR82Local.play(roomDialog,a.attached?'lock':'brake',.4,.7);}lastAttachment=a.attached;
  if(room===1){
   if(seq.endsWith('-moving')&&t>=.82&&lastDoorStep===0){lastDoorStep=1;window.__eclissiR82Local.play(c.closest('dialog'),'lock',.62,.65);}
   if(seq.endsWith('-moving')&&t>=.90&&lastDoorStep===1){lastDoorStep=2;window.__eclissiR82Local.play(c.closest('dialog'),'gate',.96,.68);}
   drawFarDoor(a);if(a.visible){shadow(a);drawLoad(load,room,a,false);paintMagnet(room,a);bridge(a);movingCarriage(room,a);}}
  else{shadow(a);if(open>0)drawOpenChest(a,open);else drawLoad(load,room,a,false);paintMagnet(room,a);movingCarriage(room,a);}
 }
 let oldOpen=false,openStart=0;
 function update(room,action,open,duration,animateOpen=false){last=[room,action,open,duration,animateOpen];if(room===0||!ready||dead){c.hidden=true;return false}c.hidden=false;const key=room+'-'+action;if(key!==seq){seq=key;lastAttachment=null;lastDoorStep=0;start=performance.now();cancelAnimationFrame(raf)}
  if(open&&!oldOpen){openStart=animateOpen&&!reduce.matches?performance.now():0;}if(!open)openStart=0;oldOpen=open;
  const openedAt=now=>{if(!open)return 0;if(!openStart)return 1;const p=clamp((now-openStart)/1160);return p*p*(3-2*p);};
  if((action==='moving'&&!reduce.matches)||(open&&openStart&&performance.now()-openStart<1160)){
   const tick=now=>{let t=action==='moving'?clamp((now-start)/duration):action==='cleared'?1:0;const p=openedAt(now);paint(room,t,p);if((action==='moving'&&t<1||open&&p<1)&&!dead)raf=requestAnimationFrame(tick)};
   cancelAnimationFrame(raf);tick(performance.now());
  }else{cancelAnimationFrame(raf);paint(room,action==='cleared'||action==='moving'?1:0,open?1:0);}return true;
 }

 return{update,whenReady:()=>loaded,destroy(){dead=true;cancelAnimationFrame(raf);c.remove()}};
}


function open({onClose}={}){
 if(opened||!root)return false;opened=true;
 /* R9 local replay */ let cleared=saved(),index=Math.min(cleared,2),busy=false,story=false,closed=false,held=false,wait=0,token=0,replay=false,replayGot={gem:false,clue:false},opening=false,openTimer=0;
 const d=node('dialog','term-scene');d.id='terminale-metallo';d.setAttribute('aria-label',title);
 const world=node('div','term-world'), scene=node('div','term-canvas'), base=img('term-base','sala-'+(index+1));
 const actor=btn('term-actor','Parla con il custode'), person=img('term-person','custode-'+(index+1));actor.append(person);
 const gate=node('div','term-gate'), back=node('div','term-gate-back'), left=img('term-gate-leaf left','anta'),right=img('term-gate-leaf right','anta');gate.append(back,left,right);
 const crane=node('div','term-crane'), cable=node('div','term-cable'), magnet=img('term-magnet','magnete');crane.append(cable,magnet);
 const block=img('term-block','blocco');
 const container=btn('term-container','Apri il contenitore');const cargo=img('term-cargo','contenitore-chiuso');container.append(cargo);
 const path=btn('term-forward','Passa alla stanza successiva');
 scene.append(base,gate,actor,block,crane,container,path);world.append(scene);const rig=TerminaleRigR2(scene);
 const top=node('header','term-top'),heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading);
 const speechBox=node('section','fa-speech term-speech'), portrait=img('fa-speech-portrait term-portrait','ritratto-1'), speech=node('div','fa-speech-copy term-copy');speechBox.setAttribute('aria-label','Incontro con il custode');
 const speaker=node('h3'), subtitle=node('small'), quote=node('p','fa-quote');
 const challenge=btn('term-btn','Sfida senza duello nel collaudo','Continua'), dismiss=btn('term-btn term-alt','Chiudi dialogo','Chiudi'), tools=node('div','term-tools');
 tools.append(challenge,dismiss);speech.append(speaker,subtitle,quote,tools);speechBox.append(portrait,speech);
 const treasure=node('div','term-treasure');treasure.setAttribute('aria-label','Reperti nel contenitore');
 const gemButton=btn('term-treasure-item term-gem-button','Raccogli Gemma Metallo');
 const gem=node('img','term-reward-icon');Object.assign(gem,{src:new URL('../../r127-gems/metallo.webp',media).href,alt:'Gemma Metallo',decoding:'async',draggable:false});
 const clue=window.EclissiAnelloCripta?.clueImage('metallo','term-reward-icon')||node('img','term-reward-icon');
 const clueButton=btn('term-treasure-item term-clue-button','Raccogli '+(clue.alt||'Indizio Metallo'));
 gemButton.append(gem);clueButton.append(clue);treasure.append(gemButton,clueButton);scene.append(treasure);
 
 const caption=node('p','term-caption');caption.setAttribute('role','status');
 const retry=btn('term-btn term-replay','Ripeti la prova senza cambiare progressi o ricompense','Ripeti prova');retry.title='Ripeti la sequenza senza modificare i progressi salvati';d.append(world,top,caption,speechBox);document.body.append(d);
 const fx=effects();let observer=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--term-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');observer=new ResizeObserver(resize);observer.observe(hdr);observer.observe(frame);resize();}
 }catch{}

 function existing(){const s=window.EclissiAnelloCripta?.read?.();return{gem:s?.fragments?.metallo===true,clue:s?.clues?.['anello-indizio-metallo']===true};}
 function shown(){return replay?replayGot:existing();}
 function reveal(){const got=shown(),count=Number(!got.gem)+Number(!got.clue);if(!count)return;delete treasure.dataset.reveal;void treasure.offsetWidth;treasure.dataset.reveal='true';window.EclissiRewardFx?.play('reveal',{count});}
 function render(){
  const done=cleared>index,g=rooms[index],got=shown(),both=got.gem&&got.clue,openedChest=index===2&&(held||got.gem||got.clue),atChest=done&&openedChest&&!opening;
  d.dataset.replay=String(replay);retry.hidden=true;
  d.dataset.room=String(index+1);d.dataset.action=busy?'moving':done?'cleared':'closed';d.dataset.chest=openedChest?'open':'closed';
  d.dataset.termOpening=String(opening);d.dataset.termReward=atChest?(both?'collected':'available'):'waiting';
  const baseSrc=url('sala-'+(index+1));if(base.src!==baseSrc)base.src=baseSrc;
  const personSrc=url(reduce.matches?'custode-'+(index+1):'r162-custode-'+(index+1)+'-motion');if(person.src!==personSrc)person.src=personSrc;
  gate.hidden=index!==0;crane.hidden=index===0;block.hidden=index!==1||done;
  container.hidden=index!==2;container.disabled=busy||!done||openedChest;container.setAttribute('aria-label',openedChest?(both?'Contenitore vuoto':'Contenitore aperto'):'Apri il contenitore');
  cargo.src=url(openedChest?'r162-contenitore-vuoto':'contenitore-chiuso');
  actor.hidden=false;actor.disabled=true;actor.setAttribute('aria-label','Parla con '+g.name);
  path.hidden=busy||!done||index===2;path.setAttribute('aria-label','Entra nella sala '+(index+2));
  speechBox.hidden=!story;
  treasure.hidden=!atChest;
  gemButton.hidden=!atChest||got.gem;clueButton.hidden=!atChest||got.clue;
  gemButton.disabled=gemButton.hidden;clueButton.disabled=clueButton.hidden;
  caption.hidden=busy||story||opening;
  caption.textContent=!done?'Il passaggio si libera…':index!==2?'Prosegui nel terminale':!openedChest?'Tocca il contenitore':both?(replay?'Prova completata · nessun premio duplicato.':'Gemma Metallo e indizio raccolti.'):got.gem?'Raccogli l’indizio nel contenitore.':got.clue?'Raccogli la gemma nel contenitore.':'Tocca la gemma e l’indizio nel contenitore.';
  const rendered=rig.update(index,busy?'moving':done?'cleared':'closed',openedChest,durations[index],opening);d.dataset.rig=String(rendered);
 }
 function load(i){index=i;story=false;held=false;busy=false;opening=false;render();if(cleared===i)Promise.all([base.decode(),rig.whenReady()]).then(()=>{if(!closed&&index===i)openPassage();}).catch(()=>{if(!closed)caption.textContent='La sala non è pronta. Rientra.';});}
 retry.onclick=()=>{if(busy||story||opening||!cleared)return;++token;clearTimeout(wait);clearTimeout(openTimer);replay=true;replayGot={gem:false,clue:false};cleared=0;delete d.dataset.transit;load(0);actor.focus({preventScroll:true});};
 // The player advances physically towards the far portal.
 async function nextRoom(){
  if(busy||cleared<=index||index>=2)return;
  const next=index+1;busy=true;retry.hidden=true;path.disabled=true;caption.hidden=true;
  const picture=new Image();picture.src=url('sala-'+(next+1));
  const npc=new Image();npc.src=url(reduce.matches?'custode-'+(next+1):'r162-custode-'+(next+1)+'-motion');
  try{await Promise.all([picture.decode(),npc.decode(),rig.whenReady()]);}catch{}
  if(closed)return;
  if(!reduce.matches){
   d.dataset.transit='walk';
   // Animations run on the camera plane, not on the bridge or cargo.
   await new Promise(resolve=>{let complete=false;const finish=()=>{if(complete)return;complete=true;resolve()};scene.addEventListener('animationend',finish,{once:true});setTimeout(finish,1450)});
   if(closed)return;
   d.dataset.transit='threshold';
  }
  load(next);path.disabled=false;
  if(!reduce.matches){requestAnimationFrame(()=>{if(!closed)d.dataset.transit='arrived'});setTimeout(()=>{if(!closed)delete d.dataset.transit},500);}
  actor.focus({preventScroll:true});
 }

 actor.onclick=()=>{if(busy||story||cleared>index)return;story=true;const g=rooms[index];speaker.textContent=g.name;subtitle.textContent=g.role;quote.textContent=g.line;portrait.src=url('ritratto-'+(index+1));render();challenge.focus({preventScroll:true});};
 dismiss.onclick=()=>{story=false;render();actor.focus({preventScroll:true});};
 function openPassage(){
  if(busy||cleared!==index)return;
  // In collaudo soltanto. Il futuro esito del duello chiama questa transizione, non assegna premi direttamente.
  story=false;busy=true;render();if(index===0){window.__eclissiR82Local.play(d,"gate",reduce.matches?.12:durations[index]/1000);}else{window.__eclissiR82Local.play(d,"magnet",reduce.matches?.12:durations[index]/1000*(index===1?.82:1));}
  const current=++token;
  wait=setTimeout(()=>{if(closed||current!==token)return;cleared=index+1;if(!replay)save(cleared);busy=false;render();(index===2?container:path).focus({preventScroll:true});},reduce.matches?80:durations[index]);
 }
 path.onclick=()=>void nextRoom();

 container.onclick=()=>{
  if(index!==2||cleared!==3||busy||held||opening)return;
  held=true;opening=true;if(!window.EclissiRewardFx?.chestOpen('metallo'))fx.play('gem');render();
  openTimer=setTimeout(()=>{if(closed)return;opening=false;render();reveal();(!gemButton.hidden?gemButton:!clueButton.hidden?clueButton:exit).focus({preventScroll:true});},reduce.matches?40:1200);
 };
 function collect(kind){
  if(closed||cleared!==3||busy||opening||index!==2||story)return;
  const isGem=kind==='fragment',before=shown(),control=isGem?gemButton:clueButton,item=isGem?gem:clue;
  if((isGem?before.gem:before.clue)||control.hidden||control.disabled)return;control.disabled=true;
  if(replay){replayGot={...replayGot,[isGem?'gem':'clue']:true};window.EclissiRewardFx?.landmark(control,'img,svg',{preview:true});render();return;}
  const earned=window.EclissiAnelloCripta?.collectPart('metallo',kind);
  if(!earned?.ok){control.disabled=false;caption.textContent='Non è stato possibile salvare. Riprova.';return;}
  if(earned.first&&!window.EclissiRewardFx?.pickup(item,'inventory'))fx.play('gem');
  render();
 }
 gemButton.onclick=()=>collect('fragment');clueButton.onclick=()=>collect('clue');
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);clearTimeout(openTimer);rig.destroy();observer?.disconnect();fx.close();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(story)dismiss.click();else close();});
 d.showModal();load(index);exit.focus({preventScroll:true});return true;
}
window.TerminaleMetallo=Object.freeze({open});
})();
