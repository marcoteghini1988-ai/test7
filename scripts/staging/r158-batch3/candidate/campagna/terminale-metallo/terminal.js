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
const durations=[2200,6200,7600];
const warm=[];if(new URLSearchParams(location.search).get('c')==='metallo') for(const name of ['sala-1','sala-2','sala-3','hall-clean-2','hall-clean-3','custode-1','custode-2','custode-3','ritratto-1','ritratto-2','ritratto-3','anta','magnete','magnete-vista-superiore-r10','blocco','contenitore-chiuso','contenitore-aperto']){const i=new Image();i.fetchPriority=['sala-1','custode-1','anta'].includes(name)?'high':'low';i.src=url(name);warm.push(i);void i.decode().catch(()=>{});}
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
 const block=room===1, center=294, source=block?center:(side<0?-112:697), target=block?440:center;
 // Larger block; both cargo tops stay below the room's horizon while
 // carried. Their plane still foreshortens realistically during hoisting.
 const ground=block?750:735,w=block?208:175,face=block?160:99,depth=block?.76:.75,lift=block?93:135,magnetHome=block?365:370;
 let a={x:source,pb:ground,ground,w,face,depth,mag:magnetHome,attached:false};
 const contact=()=>termPlane(a).centerY;
 const finish=()=>Object.assign(a,{mx:a.x,px:termPlane(a).frontX,contact:contact()});
 if(!block){
  if(t<.62){a.attached=true;a.x=mix(source,target,u(0,.62));a.pb=ground-lift;a.mag=contact();}
  else if(t<.84){a.attached=true;a.x=target;a.pb=mix(ground-lift,ground,u(.62,.84));a.mag=contact();}
  else if(t<.90){a.x=target;a.mag=contact();}
  else{a.x=target;a.mag=mix(contact(),magnetHome,u(.90,1));}
  return finish();
 }
 if(t<.21){a.mag=mix(magnetHome,contact(),u(0,.21));}
 else if(t<.26){a.mag=contact();}
 else if(t<.45){a.attached=true;a.pb=mix(ground,ground-lift,u(.26,.45));a.mag=contact();}
 else if(t<.71){a.attached=true;a.x=mix(source,target,u(.45,.71));a.pb=ground-lift;a.mag=contact();}
 else if(t<.86){a.attached=true;a.x=target;a.pb=mix(ground-lift,ground,u(.71,.86));a.mag=contact();}
 else if(t<.91){a.x=target;a.mag=contact();}
 else{a.x=target;a.mag=mix(contact(),magnetHome,u(.91,1));}
 return finish();
}

function TerminaleRigR2(scene){
 const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:true});c.className='term-rig-r2';c.width=585;c.height=885;c.hidden=true;c.setAttribute('aria-hidden','true');scene.append(c);
 let images={},ready=false,raf=0,last=null,seq='',start=0,dead=false,lastAttachment=null;
 const side=(()=>{try{const key='eclissi.collaudo.metallo.rig.side';const side=localStorage.getItem(key)==='right'?-1:1;localStorage.setItem(key,side===1?'right':'left');return side}catch{return 1}})();
 function cleanAlpha(i){const t=document.createElement('canvas');t.width=i.naturalWidth;t.height=i.naturalHeight;const a=t.getContext('2d');a.drawImage(i,0,0);try{const d=a.getImageData(0,0,t.width,t.height);for(let n=3;n<d.data.length;n+=4){const x=d.data[n];d.data[n]=x<68?0:x>240?255:Math.round((x-68)*255/172)}a.putImageData(d,0,0)}catch{}return t;}
 const names=['sala-2','sala-3','hall-clean-2','hall-clean-3','magnete','magnete-vista-superiore-r10','blocco','contenitore-chiuso','contenitore-aperto'];
 const loaded=Promise.all(names.map(async n=>{let i=new Image();i.src=url(n);await i.decode();images[n]=n.startsWith('sala-')||n.startsWith('hall-clean-')?i:cleanAlpha(i)})).then(()=>{ready=!!g;if(!dead&&last)update(...last);return ready}).catch(()=>false);
 const clamp=x=>Math.min(1,Math.max(0,x));
 // The mask follows the actual trolley silhouette on the original room art;
 // the newly authored background already has an uninterrupted fixed girder.
 const outline=[[218,178],[219,164],[222,164],[222,147],[229,143],[242,141],[257,141],[263,150],[275,148],[318,148],[327,142],[345,142],[353,151],[363,158],[368,167],[370,205],[363,216],[352,224],[351,248],[341,264],[326,269],[254,269],[237,258],[232,225],[220,212]];
 function carriage(room,x){const offset=room===2?7:0,dx=x-294-offset;const original=images['sala-'+(room+1)];g.save();g.beginPath();outline.forEach(([px,py],i)=>{const xx=px+offset+dx;i?g.lineTo(xx,py):g.moveTo(xx,py)});g.closePath();g.clip();g.drawImage(original,dx,0,585,885);g.restore();}
 // R10 projection of the original photographic metal surfaces. The room's
 // horizontal vanishing point is used for the load's front, top and sides.
 function shadow(a){const p=termPlane(a,true),raised=Math.max(0,a.ground-a.pb)/140;g.save();g.globalAlpha=.48-.23*clamp(raised);g.filter='blur('+(4+7*clamp(raised))+'px)';g.fillStyle='#140d08';g.beginPath();g.ellipse(p.centerX,p.centerY,a.w*(.39+.10*clamp(raised)),Math.max(5,(p.frontY-p.backY)*.38),0,0,Math.PI*2);g.fill();g.restore();}
 function chain(m,x,y,xx,yy){const dy=yy-y;if(dy<=1)return;const dx=xx-x,L=Math.hypot(dx,dy);g.save();g.translate(x,y);g.rotate(-Math.atan2(dx,dy));for(let along=0;along<L;along+=19){const h=Math.min(19,L-along);g.drawImage(m,140,0,43,82*(h/19),-7,along,14,h+0.5)}g.restore();}
 // Texture on a visible side; slices keep the source metal texture intact
 // while the far edge follows the same vanishing point as the roof.
 function sideSurface(load,room,a,p){
  const left=a.x>TERM_VP.x,s=left?-1:1,fx=p.frontX+s*p.frontW/2,bx=p.backX+s*p.backW/2;
  if((left?fx-bx:bx-fx)<1)return;
  const tx=room===1?101:28,ty=room===1?160:165,tw=room===1?188:124,th=room===1?260:142;
  const slices=Math.max(2,Math.ceil(Math.abs(fx-bx))),far=a.depth;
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
  for(let sy=0;sy<split;sy+=2){
   const h=Math.min(2,split-sy),v=sy/split,v2=(sy+h)/split,d=a.depth+(1-a.depth)*v;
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
  const w=room===1?120:112,delta=a.mag-TERM_VP.y,ratio=w/(2*500),near=a.mag+delta*ratio/(1-ratio),far=a.mag-delta*ratio/(1+ratio);
  let blend=clamp((delta+8)/16);blend=blend*blend*(3-2*blend);
  const upperBottom=delta>=0?near:a.mag,lowerBottom=delta<=0?far:a.mag;
  // The upper plate becomes thinner when the magnet rises towards eye level;
  // only the authored disk-face section changes height, not the chain or ring.
  const scale=w/upper.width,y1=124,y2=242,plate=Math.max(1.3,Math.min((y2-y1)*scale,Math.max(0,delta-18)*.215));
  const h1=y1*scale,h3=(upper.height-y2)*scale,upTop=upperBottom-(h1+plate+h3);
  const lowH=w*(old.height-100)/old.width,lowTop=lowerBottom-lowH;
  const top=(1-blend)*lowTop+blend*upTop;
  chain(old,a.x,265,a.mx,top+3);
  g.save();g.shadowColor='#08050499';g.shadowBlur=1.5;g.shadowOffsetY=1;
  if(blend<1){g.globalAlpha=1-blend;g.drawImage(old,0,100,old.width,old.height-100,a.mx-w/2,lowTop,w,lowH);}
  if(blend>0){g.globalAlpha=blend;const x=a.mx-w/2;g.drawImage(upper,0,0,upper.width,y1,x,upTop,w,h1+.2);g.drawImage(upper,0,y1,upper.width,y2-y1,x,upTop+h1,w,plate+.25);g.drawImage(upper,0,y2,upper.width,upper.height-y2,x,upTop+h1+plate,w,h3);}
  g.restore();
 }
 function paint(room,t,open){if(!ready||dead)return;const bg=images['hall-clean-'+(room+1)];g.clearRect(0,0,585,885);g.drawImage(bg,0,0,585,885);const a=termMotionR7(room,t,side),load=images[room===1?'blocco':open?'contenitore-aperto':'contenitore-chiuso'];
  if(lastAttachment!==null&&a.attached!==lastAttachment&&seq.endsWith('-moving')&&t>0&&t<1){const roomDialog=c.closest('dialog');window.__eclissiR82Local.play(roomDialog,a.attached?'lock':'brake',.4,.7);}lastAttachment=a.attached;shadow(a);drawLoad(load,room,a,open);paintMagnet(room,a);carriage(room,a.x);
 }

 function update(room,action,open,duration){last=[room,action,open,duration];if(room===0||!ready||dead){c.hidden=true;return false}c.hidden=false;const key=room+'-'+action;if(key!==seq){seq=key;lastAttachment=null;start=performance.now();cancelAnimationFrame(raf)}
  if(action==='moving'&&!reduce.matches){const tick=now=>{let t=clamp((now-start)/duration);paint(room,t,open);if(t<1&&!dead)raf=requestAnimationFrame(tick)};cancelAnimationFrame(raf);paint(room,clamp((performance.now()-start)/duration),open);raf=requestAnimationFrame(tick)}else{cancelAnimationFrame(raf);paint(room,action==='cleared'||action==='moving'?1:0,open)}return true;
 }
 return{update,whenReady:()=>loaded,destroy(){dead=true;cancelAnimationFrame(raf);c.remove()}};
}


function open({onClose}={}){
 if(opened||!root)return false;opened=true;
 /* R9 local replay */ let cleared=saved(),index=Math.min(cleared,2),busy=false,story=false,closed=false,held=false,wait=0,token=0,replay=false,replayClaimed=false;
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
 const prize=node('section','term-prize'), prizeTitle=node('h3','','Gemma Metallo'), hint=node('p','','Indizio 5 · 🌑 Ombra'), claim=btn('term-btn','Raccogli Gemma Metallo e indizio','Raccogli'), closePrize=btn('term-btn term-alt','Chiudi ricompensa','Chiudi'), receipt=node('p','term-receipt');receipt.setAttribute('role','status');
 
 prize.setAttribute('aria-label','Gemma Metallo e indizio');
 const loot=node('div','term-reward-objects');Object.assign(loot.style,{display:'flex',justifyContent:'center',alignItems:'center',gap:'8px',height:'min(24vh,140px)'});
 const NS='http://www.w3.org/2000/svg';
 function part(name,viewBox,polygon){const s=document.createElementNS(NS,'svg');s.classList.add('r114-reward-art');s.setAttribute('viewBox',viewBox);s.setAttribute('role','img');s.setAttribute('aria-label',name);Object.assign(s.style,{width:'42%',height:'100%',overflow:'visible'});
 const defs=document.createElementNS(NS,'defs'),clip=document.createElementNS(NS,'clipPath'),p=document.createElementNS(NS,'polygon'),a=document.createElementNS(NS,'image');clip.id='term-r114-'+(name==='Gemma Metallo'?'gem':'clue');p.setAttribute('points',polygon);clip.append(p);defs.append(clip);a.setAttribute('href',url('contenitore-aperto'));a.setAttribute('width','401');a.setAttribute('height','476');a.setAttribute('clip-path','url(#'+clip.id+')');s.append(defs,a);return s}
 loot.append(part('Gemma Metallo','67 215 121 111','69,286 78,260 102,239 132,226 153,218 173,219 182,237 185,261 175,287 157,306 121,319 86,324 75,310'),window.EclissiAnelloCripta?.clueImage('metallo','r114-reward-art')||part('Indizio sulla sequenza','180 211 174 114','213,215 351,251 320,325 181,301'));
 prize.append(loot,prizeTitle,hint,claim,closePrize,receipt);
 const caption=node('p','term-caption');caption.setAttribute('role','status');
 const retry=btn('term-btn term-replay','Ripeti la prova senza cambiare progressi o ricompense','Ripeti prova');retry.title='Ripeti la sequenza senza modificare i progressi salvati';d.append(world,top,caption,retry,speechBox,prize);document.body.append(d);
 const fx=effects();let observer=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--term-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');observer=new ResizeObserver(resize);observer.observe(hdr);observer.observe(frame);resize();}
 }catch{}
 function render(){
  const done=cleared>index, g=rooms[index], collected=window.EclissiAnelloCripta?.hasReceipt('metallo')===true, shownCollected=replay?replayClaimed:collected;d.dataset.replay=String(replay);retry.hidden=busy||story||held||cleared===0;
  d.dataset.room=String(index+1);d.dataset.action=busy?'moving':done?'cleared':'closed';d.dataset.chest=held||shownCollected?'open':'closed';
  base.src=url('sala-'+(index+1));person.src=url('custode-'+(index+1));
  gate.hidden=index!==0;crane.hidden=index===0;block.hidden=index!==1||done;
  container.hidden=index!==2;container.disabled=busy||!done||held;
  cargo.src=url(held||shownCollected?'contenitore-aperto':'contenitore-chiuso');
  actor.hidden=busy||done||story||held;actor.setAttribute('aria-label','Parla con '+g.name);
  path.hidden=busy||!done||index===2;path.setAttribute('aria-label','Entra nella sala '+(index+2));
  speechBox.hidden=!story;prize.hidden=!held;claim.hidden=shownCollected;claim.textContent=replay?'Concludi prova':'Raccogli';claim.setAttribute('aria-label',replay?'Concludi prova senza assegnare premi':'Raccogli Gemma Metallo e indizio');receipt.textContent=replay?(replayClaimed?'Prova conclusa. Progressi invariati.':'Solo prova: nessuna nuova ricompensa.'):collected?'Gemma Metallo e indizio raccolti.':'';
  caption.hidden=busy||story||held;
  caption.textContent=!done?'Tocca il custode':index===2?'Tocca il contenitore':'Prosegui nel terminale';const rendered=rig.update(index,busy?'moving':done?'cleared':'closed',held||shownCollected,durations[index]);d.dataset.rig=String(rendered);
 }
 function load(i){index=i;story=false;held=false;busy=false;render();}
 retry.onclick=()=>{if(busy||story||held||!cleared)return;++token;clearTimeout(wait);replay=true;replayClaimed=false;cleared=0;delete d.dataset.transit;load(0);actor.focus({preventScroll:true});};
 // The player advances physically towards the far portal.
 async function nextRoom(){
  if(busy||cleared<=index||index>=2)return;
  const next=index+1;busy=true;retry.hidden=true;path.disabled=true;caption.hidden=true;
  const picture=new Image();picture.src=url('sala-'+(next+1));
  const npc=new Image();npc.src=url('custode-'+(next+1));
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
 challenge.onclick=()=>{
  if(!story||busy||cleared!==index)return;
  // In collaudo soltanto. Il futuro esito del duello chiama questa transizione, non assegna premi direttamente.
  story=false;busy=true;render();if(index===0){window.__eclissiR82Local.play(d,"gate",reduce.matches?.12:durations[index]/1000);}else{window.__eclissiR82Local.play(d,"magnet",reduce.matches?.12:durations[index]/1000);}
  const current=++token;
  wait=setTimeout(()=>{if(closed||current!==token)return;cleared=index+1;if(!replay)save(cleared);busy=false;render();(index===2?container:path).focus({preventScroll:true});},reduce.matches?80:durations[index]);
 };
 path.onclick=()=>void nextRoom();
 container.onclick=()=>{if(index!==2||cleared!==3||busy)return;held=true;if(!window.EclissiRewardFx?.chestOpen('metallo'))fx.play('gem');render();window.EclissiRewardFx?.revealLandmark(loot);(claim.hidden?closePrize:claim).focus({preventScroll:true});};
 claim.onclick=()=>{if(cleared!==3||!held)return;if(replay){replayClaimed=true;render();closePrize.focus({preventScroll:true});return;}if(window.EclissiAnelloCripta?.hasReceipt('metallo')===true)return;const earned=window.EclissiAnelloCripta?.collect('metallo');if(earned?.first&&!window.EclissiRewardFx?.landmark(loot,'.r114-reward-art'))fx.play('gem');render();closePrize.focus({preventScroll:true});};
 closePrize.onclick=()=>{held=false;render();container.focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);rig.destroy();observer?.disconnect();fx.close();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(held)closePrize.click();else if(story)dismiss.click();else close();});
 d.showModal();load(index);exit.focus({preventScroll:true});return true;
}
window.TerminaleMetallo=Object.freeze({open});
})();
