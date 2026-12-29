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
/* R8: physical gates, boarding, enclosed passenger cab, inverse vertical journey. */
const EclissiLiftR8=(()=>{
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)},ease=(a,b,t)=>a+(b-a)*t;
 const plan=t=>{t=clamp(t);const r=(a,b)=>smooth((t-a)/(b-a));return{open:r(0,.15),board:r(.15,.34),close:r(.34,.47),ride:r(.47,.77),arrive:r(.77,.85),exit:r(.85,1),phase:t<.15?'open':t<.34?'board':t<.47?'close':t<.77?'ride':t<.85?'arrival':'exit'};};
 const get=(im)=>[im.naturalWidth||im.width,im.naturalHeight||im.height];
 function rect(ctx,x,y,w,h,body){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();body();ctx.restore();}
 function fill(ctx,im,x,y,w,h,ax=.5,ay=.5){let [iw,ih]=get(im);let s=Math.max(w/iw,h/ih),tw=iw*s,th=ih*s;rect(ctx,x,y,w,h,()=>ctx.drawImage(im,x+(w-tw)*ax,y+(h-th)*ay,tw,th));}
 // The room's actual doorway is fixed in the authored landing, not a floating
 // square. Crop the original lattice doors; each travels sideways into jambs.
 const gates={upper:[.38,.39,.72,.565,.47],lower:[.366,.365,.666,.51,.365]};
 function landing(ctx,W,H,{img,cabin,fromKey,open,zoom}){
  const [iw,ih]=get(img),[l,t,r,b,gateTop]=gates[fromKey],fw=iw*(r-l),fh=ih*(b-t);let scale=Math.max(W/iw,H/ih),cx=(l+r)/2,cy=(t+b)/2;
  let dw=iw*scale*(1+4.4*zoom),dh=ih*scale*(1+4.4*zoom),dx=ease((W-dw)/2,W/2-cx*dw,zoom),dy=ease((H-dh)/2,H*.51-cy*dh,zoom);
  ctx.drawImage(img,dx,dy,dw,dh);
  const X=dx+l*dw,Y=dy+t*dh,GW=(r-l)*dw,GH=(b-t)*dh,gy=dy+gateTop*dh,gh=(b-gateTop)*dh;
  if(open<=.001)return;
  // Reveal the real illuminated interior of the cabin before boarding.
  rect(ctx,X,Y,GW,GH,()=>{fill(ctx,cabin,X,Y,GW,GH,.5,.72);});
  const sy=ih*gateTop,sh=ih*(b-gateTop),sw=iw*(r-l)/2;
  rect(ctx,X,gy,GW,gh,()=>{
   ctx.drawImage(img,iw*l,sy,sw,sh,X-GW*.5*open,gy,GW/2,gh);
   ctx.drawImage(img,iw*l+sw,sy,sw,sh,X+GW*.5+GW*.5*open,gy,GW/2,gh);
  });
 }
 function cabinShot(ctx,W,H,{cabin,mesh,shaft,landingImage,open,progress,down,atLanding,jitter}){
  const [iw,ih]=get(cabin),ratio=Math.max(W/iw,H/ih),ww=iw*ratio,hh=ih*ratio,dx=(W-ww)/2,dy=(H-hh)/2+jitter;
  ctx.drawImage(cabin,dx,dy,ww,hh);
  // These are the measured opening of the ORIGINAL painted cabin, registered
  // to its bronze frame. Only rock/rails outside move; interior stays fixed.
  const x=dx+.274*ww,y=dy+.279*hh,w=.450*ww,h=.506*hh;
  if(atLanding){fill(ctx,landingImage,x,y,w,h,.50,.53);}else{
   const [sw,sh]=get(shaft),phase=down?progress:1-progress;
   // Actual authored shaft texture moves relative to stationary cage lattice.
   // One rail beam passes every short interval, with continuous ease and no reset.
   const s=Math.max(w/sw,h*1.95/sh),tw=sw*s,th=sh*s;
   rect(ctx,x,y,w,h,()=>ctx.drawImage(shaft,x+(w-tw)/2,y-(th-h)*(1-phase),tw,th));
  }
  const [mw,mh]=get(mesh);rect(ctx,x,y,w,h,()=>{
   // The brass gate extracted from the landing has transparent real lattice;
   // the shaft can be seen while door is fully shut, not a fake opaque screen.
   ctx.drawImage(mesh,0,0,mw/2,mh,x-w/2*open,y,w/2,h);
   ctx.drawImage(mesh,mw/2,0,mw/2,mh,x+w/2+w/2*open,y,w/2,h);
  });
 }
 async function ride({host,world,from,to,cabin,shaft,mesh,down,valid=()=>host.isConnected,onFinish,duration=8950}){
  await Promise.all([from,to,cabin,shaft,mesh].map(im=>im.decode()));if(!valid())return false;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){onFinish?.();return true;}
  const canvas=document.createElement('canvas'),layer=document.createElement('div');layer.className='r8-ice-cab-journey';layer.setAttribute('aria-hidden','true');layer.style.visibility='hidden';canvas.dataset.r176From=from.dataset.r176Pose||'';canvas.dataset.r176To=to.dataset.r176Pose||'';layer.append(canvas);world.append(layer);
  Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'auto',zIndex:'19',overflow:'hidden'});Object.assign(canvas.style,{width:'100%',height:'100%',display:'block'});
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx){layer.remove();if(valid())onFinish?.();return false;}
  let start=null, r84FinalGate=false;return new Promise(resolve=>{
   const complete=ok=>{delete host.dataset.liftPhase;delete host.dataset.rideProgress;layer.remove();if(ok&&valid())onFinish?.();resolve(ok)};
   function draw(now){if(!valid()){complete(false);return;}if(start===null)start=now;
    const t=clamp((now-start)/duration),p=plan(t),r=world.getBoundingClientRect(),scale=Math.min(1.6,680/r.width,1050/r.height),W=Math.round(r.width*scale),H=Math.round(r.height*scale);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
    ctx.globalAlpha=1;ctx.setTransform(1,0,0,1,0,0);
    if(t<.34){landing(ctx,W,H,{img:from,cabin,fromKey:down?'upper':'lower',open:p.open,zoom:p.board});if(t>.275){ctx.globalAlpha=smooth((t-.275)/.065);cabinShot(ctx,W,H,{cabin,mesh,shaft,landingImage:from,open:1,progress:0,down,atLanding:true,jitter:0});ctx.globalAlpha=1;}}
    else if(t<.85){const open=t<.47?1-p.close:t>=.77?p.arrive:0;const tremor=.0018*H*Math.sin(p.ride*17*Math.PI)*Math.sin(Math.PI*p.ride);
     cabinShot(ctx,W,H,{cabin,mesh,shaft,landingImage:t>=.77?to:from,open,progress:p.ride,down,atLanding:t<=.47||t>=.77,jitter:tremor});
    }else{
     // The gate is still open while passing the threshold. Only after the
     // player has stepped out does the cage close behind them in the landing.
     const q=p.exit;landing(ctx,W,H,{img:to,cabin,fromKey:down?'lower':'upper',open:1-smooth((q-.75)/.25),zoom:1-q});
     if(t<.90){ctx.globalAlpha=1-smooth((t-.85)/.05);cabinShot(ctx,W,H,{cabin,mesh,shaft,landingImage:to,open:1,progress:1,down,atLanding:true,jitter:0});ctx.globalAlpha=1;}
    }
    if(host.dataset.liftPhase!==p.phase){const S=window.__eclissiR82Local;if(p.phase==='open')S.play(host,'gate',duration*.15/1000,.56);else if(p.phase==='board')S.play(host,'stairs',duration*.19/1000,.30);else if(p.phase==='close')S.play(host,'gate',duration*.13/1000,.50);else if(p.phase==='ride')S.play(host,'elevator',duration*.30/1000,.55);else if(p.phase==='arrival'){S.stop(host,'elevator');S.play(host,'brake',.40,.45);S.play(host,'gate',duration*.08/1000,.45)}else if(p.phase==='exit')S.play(host,'stairs',duration*.15/1000,.30)}if(!r84FinalGate&&p.exit>.75){r84FinalGate=true;window.__eclissiR82Local.play(host,'gate',.33,.36)}host.dataset.liftPhase=p.phase;host.dataset.rideProgress=String(Math.round(p.ride*100));layer.style.visibility='visible';if(t<1)requestAnimationFrame(draw);else complete(true);
   }
   requestAnimationFrame(draw);
  });
 }
 return Object.freeze({ride,plan});
})();

const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.ghiaccio.custode.v1', GEM='eclissi.collaudo.ghiaccio.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='iturb-action',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());
// The three upper chests use the predecoded, approved R156 lower-room model.
let r164Warm=null,r164Opening=false,r164Art=null;
const r164Load=()=>r164Warm??=(import(new URL('../../../r156-fragment-rewards.mjs',base).href).then(async m=>({m,a:await m.fragmentChestAtlas('ghiaccio')})).then(v=>(r164Art=v,v)).catch(e=>{r164Warm=null;throw e}));
if(new URLSearchParams(location.search).get('c')==='ghiaccio')void r164Load().catch(()=>{});
function open({onClose}={}){
 if(opened||r164Opening||window.__eclissiStageStorage!==true)return false;
 if(!r164Art){r164Opening=true;r164Load().then(()=>{r164Opening=false;if(!document.hidden&&window.frameElement?.isConnected!==false)open({onClose})}).catch(e=>{r164Opening=false;console.warn('R164 upper chest atlas',e);onClose?.()});return true;}
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null,fragmentRewards=null,chestAnimating=false;
 const d=mk('dialog','ghiaccio-turbine');d.id='rimessa-delle-turbine';d.setAttribute('aria-label','Rimessa delle Turbine');const view=mk('div','iturb-view'),world=mk('div','iturb-world'),upper=art('sala','iturb-bg iturb-upper'),lower=art('segreta','iturb-bg iturb-lower'),shaft=art('pozzo-viaggio','iturb-shaft'),platform=art('piattaforma-viaggio','iturb-cabina'),shaftView=mk('div','iturb-ride-space'),fog=mk('div','iturb-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,fog,platform);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','iturb-landing iturb-upper-scene'),lowerScene=mk('div','iturb-landing iturb-lower-scene');upperScene.append(upper);lowerScene.append(lower);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','iturb-lock-art');const pic=mk('img','r163-scene-lock');pic.src=new URL('../campagna/r163-lock-art/closed.webp',document.baseURI).href;pic.alt='';pic.draggable=false;pic.style.setProperty('object-fit','contain','important');el.append(pic);return el};
 const lock=btn('',showLock,'iturb-object iturb-lock','Esamina il lucchetto del montacarichi');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'iturb-object iturb-chest','Baule '+(i+1));b.dataset.chest=i;const canvas=mk('canvas','iturb-r164-art');canvas.setAttribute('aria-hidden','true');b.style.setProperty('--iturb-r164-ratio',r164Art.a.W+'/'+r164Art.a.H);r164Art.m.paintFragmentChest(canvas,r164Art.a,s.count>=t?1:0);b.append(canvas,mk('strong','iturb-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'iturb-object iturb-lift','Scendi con il montacarichi');
 const gem=btn('',takeGem,'iturb-object iturb-gem','Raccogli il frammento speciale Ghiaccio');gem.append(art('gemma-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','iturb-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Rimessa delle Turbine'));
 const footer=mk('div','iturb-footer'),count=mk('span');footer.append(count);
 const cue=mk('div','iturb-cue');cue.setAttribute('role','status');
 const panel=mk('section','iturb-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 // R156 — cache rewards only at destination, independent of the three letters.
 const r176RewardReady=import(new URL('../../../r156-fragment-rewards.mjs',base).href).then(m=>{
   if(!d.isConnected)return;
   fragmentRewards=m.mountFragmentRewards({city:'ghiaccio',dialog:d,host:lowerScene,positions:[[26,77,19],[74,77,19]],active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});
   fragmentRewards.refresh();return fragmentRewards.whenReady();
 }).catch(e=>{console.warn('R156 ghiaccio reward scene not ready',e);return false;});
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--iturb-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'iturb-action iturb-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&!chestAnimating&&!d.dataset.boarding&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs||chestAnimating||!!d.dataset.boarding;footer.hidden=!upstairs||s.count>=5||!!panelMode||chestAnimating;count.textContent=thresholds.filter(t=>s.count>=t).length+' / 3 lettere';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);shareLetterBadge(b,yes);if(!chestAnimating){r164Art.m.paintFragmentChest(b.querySelector('canvas'),r164Art.a,yes?1:0);b.querySelector('.iturb-letter').textContent=yes?s.code[i]:'';}b.setAttribute('aria-label','Baule '+(i+1)+(yes?' · lettera '+s.code[i]:' · 10 chiavi della condivisione'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Scendi con il montacarichi':'Risali con il montacarichi');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  fragmentRewards?.refresh();
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il montacarichi è libero. Tocca la piattaforma.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna alla Rimessa delle Turbine con il montacarichi.':'Raccogli il frammento e apri i due forzieri.');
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
  const payment=shareLetterSpend('ghiaccio',i);if(!payment?.ok){message(shareLetterError(payment));return;}s.count=thresholds[i];persist(s);
  
    if(i>=0){chestAnimating=true;panelClose();message('Il baule si apre…');
     const b=chests[i];b.querySelector('.iturb-letter').textContent='';window.EclissiRewardFx?.chestOpen('ghiaccio-letter-'+i);
     try{await r164Art.m.animateFragmentChest(b.querySelector('canvas'),r164Art.a,()=>d.isConnected&&chestAnimating);if(!d.isConnected)return;}finally{chestAnimating=false;}
     update();
    }
    update();

 }
 function showChest(i){if(panelMode||chestAnimating||mode!=='upper')return;if(s.count<thresholds[i]){if(i===thresholds.findIndex(t=>s.count<t))void openLetter(i);else message('Apri prima il baule '+(thresholds.findIndex(t=>s.count<t)+1)+'.');return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||chestAnimating||mode!=='upper'||s.unlocked)return;
  panel.style.visibility='hidden';panelOpen('lock','Lucchetto a combinazione','Scorri le rotelle.');
  void import(new URL('../campagna/r163-combination-lock.mjs',document.baseURI).href).then(m=>{if(panelMode!=='lock'||!panel.isConnected){panel.style.removeProperty('visibility');return}m.mountCombination({panel,root:d,letters:thresholds.map((t,i)=>s.count>=t?s.code[i]:null),code:s.code,ready:()=>s.count===5,active:()=>panelMode==='lock',onCancel:panelClose,onSuccess:()=>{s.unlocked=true;persist(s);panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);}})}).catch(e=>{panel.style.removeProperty('visibility');panelClose();console.warn(e)});
 }

 async function travel(target){
  if(fragmentRewards?.busy()||panelMode||chestAnimating||!s.unlocked||mode==='moving'||target===mode||d.dataset.boarding)return;
  const down=target==='lower';let from=down?upper:lower,to=down?lower:upper;
  d.dataset.boarding='true';update();fragmentRewards?.refresh();const cabin=art('ghiaccio-cabin-r8'),mesh=art('ghiaccio-gate-r8');
  try{await Promise.all([from,to,cabin,mesh,shaft].map(im=>im.decode()));if(!await r176RewardReady)throw Error('Forzieri non pronti');
   const m=await import(new URL('../../../r156-fragment-rewards.mjs',base).href),saved=chests.map(b=>b.hidden),gemHidden=gem.hidden;
   if(!isClaimed())await gem.querySelector('img').decode();
   try{chests.forEach(b=>b.hidden=false);gem.hidden=isClaimed();fragmentRewards.refresh();
    const a=m.captureRegisteredLanding(upper,upperScene,'.iturb-chest canvas,.iturb-letter',true),b=m.captureRegisteredLanding(lower,lowerScene,'.r156-fragment-chest canvas,.r156-fragment-pack img,.iturb-gem img',true);
    const pair=await Promise.all([m.registeredLandingImage(a),m.registeredLandingImage(b)]);from=down?pair[0]:pair[1];to=down?pair[1]:pair[0];
   }finally{chests.forEach((b,i)=>b.hidden=saved[i]);gem.hidden=gemHidden;}
  }catch{delete d.dataset.boarding;update();fragmentRewards?.refresh();message('Non riesco ad aprire la cabina. Riprova.');return;}
  if(!d.isConnected){delete d.dataset.boarding;return;}
  d.dataset.r176From=down?'upper':'lower';mode='moving';update();message(down?'':'');
  try{await EclissiLiftR8.ride({host:d,world,from,to,cabin,shaft,mesh,down,valid:()=>d.isConnected,onFinish:()=>{
   delete d.dataset.boarding;delete d.dataset.r176From;window.__eclissiR82Local.stop(d,'elevator');mode=target;update();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }});}catch{delete d.dataset.boarding;delete d.dataset.r176From;mode=down?'upper':'lower';update();}
 }
 function takeGem(){if(d.dataset.boarding||mode!=='lower'||panelMode||fragmentRewards?.busy()||isClaimed())return;localStorage.setItem(GEM,'trovato');play('incastro');panelOpen('gem','Frammento speciale Ghiaccio','Il frammento apre la serratura speciale della Cassaforte del Permafrost.');panel.append(art('gemma-speciale','iturb-gem-receipt'));window.EclissiRewardFx?.revealLandmark(panel);dismiss('Raccogli');panel.lastElementChild?.addEventListener('click',()=>{window.EclissiRewardFx?.landmark(panel,'img')},{capture:true,once:true});}
 function close(){if(mode!=='upper'||panelMode||chestAnimating||d.dataset.boarding)return;clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();fragmentRewards?.dispose();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();return true;
}
window.GhiaccioSalvage=Object.freeze({open,get opened(){return opened}});
})();

/* R80 reward hook */
