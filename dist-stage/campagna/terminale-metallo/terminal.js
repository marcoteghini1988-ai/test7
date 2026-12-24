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
const url=n=>new URL('arte/'+n+'.webp',media).href;
const node=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const btn=(cls,label,txt)=>{const a=node('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const img=(cls,name)=>Object.assign(node('img',cls),{src:url(name),alt:'',decoding:'async',loading:'eager',draggable:false});
const saved=()=>{try{const n=JSON.parse(localStorage.getItem(KEY))?.cleared;return Number.isInteger(n)&&n>=0&&n<=3?n:0;}catch{return 0;}};
const save=cleared=>{try{localStorage.setItem(KEY,JSON.stringify({cleared}));}catch{}};
const durations=[2200,6200,7600];
const warm=[];if(new URLSearchParams(location.search).get('c')==='metallo') for(const name of ['sala-1','sala-2','sala-3','hall-clean-2','hall-clean-3','custode-1','custode-2','custode-3','ritratto-1','ritratto-2','ritratto-3','anta','magnete','blocco','contenitore-chiuso','contenitore-aperto']){const i=new Image();i.fetchPriority=['sala-1','custode-1','anta'].includes(name)?'high':'low';i.src=url(name);warm.push(i);void i.decode().catch(()=>{});}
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
function termMotionR7(room,t,side=1){
 const clamp=n=>Math.max(0,Math.min(1,n)), q=n=>{n=clamp(n);return n*n*n*(n*(n*6-15)+10)}, mix=(a,b,u)=>a+(b-a)*q(u), u=(a,b)=>clamp((t-a)/(b-a));
 t=clamp(t);
 const block=room===1, center=294, source=block?center:(side<0?-112:697), target=block?440:center;
 const ground=block?713:718, w=block?208:175,bh=block?224:147, roof=block?36:24;
 const lift=block?86:135, contact=ground-bh+roof, magnetHome=block?365:370;
 let x=source,px=source,pb=ground,mag=magnetHome,attached=false;
 // Room 3: the fixed bridge is visible before victory. The trolley,
 // magnet and chest enter together from an off-screen lateral service bay.
 // The chest is already suspended and firmly attached when it enters.
 if(!block){
  if(t<.62){attached=true;x=px=mix(source,target,u(0,.62));pb=ground-lift;mag=pb-bh+roof;}
  else if(t<.84){attached=true;x=px=target;pb=mix(ground-lift,ground,u(.62,.84));mag=pb-bh+roof;}
  else if(t<.90){x=px=target;mag=contact;}
  else{x=px=target;mag=mix(contact,magnetHome,u(.90,1));}
  return{x,px,pb,mag,mx:x,ground,w,bh,roof,attached};
 }
 // Room 2: the hoist descends vertically, engages the actual top face and then
 // transports the load rigidly, with no gap or sideways slip.
 if(t<.21){mag=mix(magnetHome,contact,u(0,.21));}
 else if(t<.26){mag=contact;}
 else if(t<.45){attached=true;pb=mix(ground,ground-lift,u(.26,.45));mag=pb-bh+roof;}
 else if(t<.71){attached=true;x=px=mix(source,target,u(.45,.71));pb=ground-lift;mag=pb-bh+roof;}
 else if(t<.86){attached=true;x=px=target;pb=mix(ground-lift,ground,u(.71,.86));mag=pb-bh+roof;}
 else if(t<.91){x=px=target;mag=contact;}
 else{x=px=target;mag=mix(contact,magnetHome,u(.91,1));}
 return{x,px,pb,mag,mx:x,ground,w,bh,roof,attached};
}

function TerminaleRigR2(scene){
 const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:true});c.className='term-rig-r2';c.width=585;c.height=885;c.hidden=true;c.setAttribute('aria-hidden','true');scene.append(c);
 let images={},ready=false,raf=0,last=null,seq='',start=0,dead=false;
 const side=(()=>{try{const key='eclissi.collaudo.metallo.rig.side';const side=localStorage.getItem(key)==='right'?-1:1;localStorage.setItem(key,side===1?'right':'left');return side}catch{return 1}})();
 function cleanAlpha(i){const t=document.createElement('canvas');t.width=i.naturalWidth;t.height=i.naturalHeight;const a=t.getContext('2d');a.drawImage(i,0,0);try{const d=a.getImageData(0,0,t.width,t.height);for(let n=3;n<d.data.length;n+=4){const x=d.data[n];d.data[n]=x<68?0:x>240?255:Math.round((x-68)*255/172)}a.putImageData(d,0,0)}catch{}return t;}
 const names=['sala-2','sala-3','hall-clean-2','hall-clean-3','magnete','blocco','contenitore-chiuso','contenitore-aperto'];
 const loaded=Promise.all(names.map(async n=>{let i=new Image();i.src=url(n);await i.decode();images[n]=n.startsWith('sala-')||n.startsWith('hall-clean-')?i:cleanAlpha(i)})).then(()=>{ready=!!g;if(!dead&&last)update(...last);return ready}).catch(()=>false);
 const clamp=x=>Math.min(1,Math.max(0,x));
 // The mask follows the actual trolley silhouette on the original room art;
 // the newly authored background already has an uninterrupted fixed girder.
 const outline=[[218,178],[219,164],[222,164],[222,147],[229,143],[242,141],[257,141],[263,150],[275,148],[318,148],[327,142],[345,142],[353,151],[363,158],[368,167],[370,205],[363,216],[352,224],[351,248],[341,264],[326,269],[254,269],[237,258],[232,225],[220,212]];
 function carriage(room,x){const offset=room===2?7:0,dx=x-294-offset;const original=images['sala-'+(room+1)];g.save();g.beginPath();outline.forEach(([px,py],i)=>{const xx=px+offset+dx;i?g.lineTo(xx,py):g.moveTo(xx,py)});g.closePath();g.clip();g.drawImage(original,dx,0,585,885);g.restore();}
 function shadow(a){const raised=Math.max(0,a.ground-a.pb)/140;g.save();g.globalAlpha=.52-.32*clamp(raised);g.filter='blur('+(5+8*clamp(raised))+'px)';g.fillStyle='#140d08';g.beginPath();g.ellipse(a.px,a.ground-1,a.w*(.39+.10*clamp(raised)),7+4*clamp(raised),0,0,Math.PI*2);g.fill();g.restore();}
 function chain(m,x,y,xx,yy){const dy=yy-y;if(dy<=1)return;const dx=xx-x,L=Math.hypot(dx,dy);g.save();g.translate(x,y);g.rotate(-Math.atan2(dx,dy));for(let along=0;along<L;along+=19){const h=Math.min(19,L-along);g.drawImage(m,140,0,43,82*(h/19),-7,along,14,h+0.5)}g.restore();}
 function paint(room,t,open){if(!ready||dead)return;const bg=images['hall-clean-'+(room+1)];g.clearRect(0,0,585,885);g.drawImage(bg,0,0,585,885);const a=termMotionR7(room,t,side),load=images[room===1?'blocco':open?'contenitore-aperto':'contenitore-chiuso'];const h=open&&room===2?a.w*load.height/load.width:a.bh;
  shadow(a);g.drawImage(load,a.px-a.w/2,a.pb-h,a.w,h);
  const m=images.magnete,mw=m.width,mh=m.height,discW=126,discH=discW*(mh-100)/mw,top=a.mag-discH;
  chain(m,a.x,265,a.mx,top+2);g.save();g.shadowColor='#08050499';g.shadowBlur=2;g.shadowOffsetY=1;g.drawImage(m,0,100,mw,mh-100,a.mx-discW/2,top,discW,discH);g.restore();carriage(room,a.x);
 }
 function update(room,action,open,duration){last=[room,action,open,duration];if(room===0||!ready||dead){c.hidden=true;return false}c.hidden=false;const key=room+'-'+action;if(key!==seq){seq=key;start=performance.now();cancelAnimationFrame(raf)}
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
 const prize=node('section','term-prize'), prizeTitle=node('h3','','Gemma Metallo'), hint=node('p','','Un frammento enigmatico accompagna la gemma: l’indizio sull’anello della Cripta.'), claim=btn('term-btn','Raccogli Gemma Metallo e indizio','Raccogli'), closePrize=btn('term-btn term-alt','Chiudi ricompensa','Chiudi'), receipt=node('p','term-receipt');receipt.setAttribute('role','status');
 prize.setAttribute('aria-label','Gemma Metallo e indizio');prize.append(prizeTitle,hint,claim,closePrize,receipt);
 const caption=node('p','term-caption');caption.setAttribute('role','status');
 const retry=btn('term-btn term-replay','Ripeti la prova senza cambiare progressi o ricompense','Ripeti prova');retry.title='Ripeti la sequenza senza modificare i progressi salvati';d.append(world,top,caption,retry,speechBox,prize);document.body.append(d);
 const fx=effects();let observer=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--term-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');observer=new ResizeObserver(resize);observer.observe(hdr);observer.observe(frame);resize();}
 }catch{}
 function render(){
  const done=cleared>index, g=rooms[index], collected=window.EclissiAnelloCripta?.read().fragments.metallo===true, shownCollected=replay?replayClaimed:collected;d.dataset.replay=String(replay);retry.hidden=busy||story||held||cleared===0;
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
  story=false;busy=true;render();fx.play(index===0?'gate':'crane',durations[index]);
  const current=++token;
  wait=setTimeout(()=>{if(closed||current!==token)return;cleared=index+1;if(!replay)save(cleared);busy=false;render();(index===2?container:path).focus({preventScroll:true});},reduce.matches?80:durations[index]);
 };
 path.onclick=()=>void nextRoom();
 container.onclick=()=>{if(index!==2||cleared!==3||busy)return;held=true;fx.play('gem');render();(claim.hidden?closePrize:claim).focus({preventScroll:true});};
 claim.onclick=()=>{if(cleared!==3||!held)return;if(replay){replayClaimed=true;render();closePrize.focus({preventScroll:true});return;}if(window.EclissiAnelloCripta?.read().fragments.metallo===true)return;const earned=window.EclissiAnelloCripta?.collect('metallo');if(earned?.first)fx.play('gem');render();closePrize.focus({preventScroll:true});};
 closePrize.onclick=()=>{held=false;render();container.focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);rig.destroy();observer?.disconnect();fx.close();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(held)closePrize.click();else if(story)dismiss.click();else close();});
 d.showModal();load(index);exit.focus({preventScroll:true});return true;
}
window.TerminaleMetallo=Object.freeze({open});
})();
