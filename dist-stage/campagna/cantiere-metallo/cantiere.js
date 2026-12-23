(() => {
'use strict';
const base=new URL('./arte/',document.currentScript.src), KEY='eclissi.collaudo.metallo.cantiere.v1', GEM='eclissi.collaudo.metallo.frammento-quarto.v1', ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ', thresholds=[1,3,5], reduce=matchMedia('(prefers-reduced-motion: reduce)');
let opened=false;
const mk=(tag,cls='',str='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=str;return e};
const art=(name,cls='')=>Object.assign(mk('img',cls),{src:new URL(name+'.webp',base),alt:'',draggable:false});
const btn=(str,cb,cls='mc-action',aria=str)=>{let b=mk('button',cls,str);b.type='button';b.setAttribute('aria-label',aria);b.onclick=cb;return b};
const wrap=n=>(n%26+26)%26;
function state(){
 let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!s||!/^[A-Z]{3}$/.test(s.code)||new Set(s.code).size!==3){let pool=[...ABC],code='';const random=crypto.getRandomValues(new Uint32Array(3));for(let i=0;i<3;i++)code+=pool.splice(random[i]%pool.length,1)[0];s={code,count:0,unlocked:false}}
 s.count=Math.min(5,Math.max(0,Number(s.count)||0));s.trialHelpers=Array.from({length:s.count},(_,i)=>'metallo-prova-'+(i+1));s.unlocked=s.count===5&&!!s.unlocked;return s;
}
function persist(s){localStorage.setItem(KEY,JSON.stringify(s))}
function gemState(){try{return localStorage.getItem(GEM)}catch{return null}}
const isClaimed=()=>['trovato','usato'].includes(gemState());

/* MetalloTrackR2: texture rettificate a partire dal corridoio originale, non nuove geometrie disegnate. */
function MetalloTrackR2(shaftView,shaft,lower,upper){
 const c=document.createElement('canvas'),g=c.getContext('2d',{alpha:false});c.className='mc-track-render';c.hidden=true;c.setAttribute('aria-hidden','true');shaftView.insertBefore(c,shaftView.lastElementChild);let tex=null,last=-Infinity;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mod=(x,n)=>(x%n+n)%n;
 function texture(fn){const t=document.createElement('canvas');t.width=t.height=512;const a=t.getContext('2d');a.imageSmoothingQuality='high';for(let i=0;i<512;i++)fn(a,i,t.width);return t;}
 function prep(){if(tex||!g||!shaft.naturalWidth||!lower.naturalWidth||!upper.naturalWidth)return !!tex;const W=shaft.naturalWidth,H=shaft.naturalHeight,sx=W/1144,sy=H/1375;
  const floor=texture((a,i,N)=>{const u=i/(N-1),y=785+1/((1-u)/(1365-785)+u/(1000-785)),span=1140*(y-785)/(1365-785);a.drawImage(shaft,(572-span/2)*sx,y*sy,span*sx,Math.max(1,sy*1.6),0,i,N,1)});
  const ceil=texture((a,i,N)=>{const u=i/(N-1),y=785-1/((1-u)/(785-289)+u/(785-487)),span=811*(785-y)/(785-289);a.drawImage(shaft,(572-span/2)*sx,y*sy,span*sx,Math.max(1,sy*1.6),0,i,N,1)});
  const wall=texture((a,i,N)=>{const u=i/(N-1),x=572-1/((1-u)/(572-165)+u/(572-365)),k=(572-x)/(572-165),top=785-(785-285)*k,bottom=785+(1040-785)*k;a.drawImage(shaft,x*sx,top*sy,Math.max(1,sx*1.6),(bottom-top)*sy,i,0,1,N)});
  const gateFrom=image=>{const t=document.createElement('canvas');t.width=t.height=512;t.getContext('2d').drawImage(image,image.naturalWidth*.30,image.naturalHeight*.29,image.naturalWidth*.43,image.naturalHeight*.32,0,0,512,512);return t;};tex={floor,ceil,wall,gate:gateFrom(lower),returnGate:gateFrom(upper)};return true;
 }
 function paint(distance,forward,now){if(!prep())return false;c.hidden=false;if(now-last<30)return true;last=now;
  const b=shaftView.getBoundingClientRect(),D=Math.min(1.15,window.devicePixelRatio||1),w=Math.max(2,Math.round(b.width*D)),h=Math.max(2,Math.round(b.height*D));if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.imageSmoothingEnabled=true;
  const cx=w/2,cy=h*.49,f=Math.min(w*.90,h*.45),half=2.2,eye=1.48,ceiling=3.25;
  const camera=forward?1+distance*23:26-distance*23,end=Math.max(.85,forward?27-camera:camera),step=Math.max(2,Math.ceil(Math.max(w,h)/420));
  const worldZ=z=>forward?camera+z:camera-z,uv=(z,n)=>Math.floor(mod(worldZ(z),n)/n*511);
  g.fillStyle='#17120e';g.fillRect(0,0,w,h);let gx=f*half/end,gt=f*(ceiling-eye)/end,gb=f*eye/end;g.drawImage(forward?tex.gate:tex.returnGate,cx-gx,cy-gt,gx*2,gt+gb);
  for(let y=Math.ceil(cy+step);y<h+step;y+=step){const z=f*eye/(y-cy);if(z>end)continue;const a=f*half/z;g.drawImage(tex.floor,0,uv(z,3.8),512,1,cx-a,y-step*.45,a*2,step+1)}
  for(let y=Math.floor(cy-step);y>=-step;y-=step){const z=f*(ceiling-eye)/(cy-y);if(z>end)continue;const a=f*half/z;g.drawImage(tex.ceil,0,uv(z,3.8),512,1,cx-a,y-step*.45,a*2,step+1)}
  for(let x=0;x<w+step;x+=step){const z=f*half/Math.max(.5,Math.abs(x-cx));if(z>end)continue;const top=cy-f*(ceiling-eye)/z,bottom=cy+f*eye/z,tx=uv(z,3.8);g.drawImage(tex.wall,x<cx?tx:511-tx,0,1,512,x-step*.45,top,step+1,bottom-top)}
  return true;
 }
 return {paint,reset(){c.hidden=true;last=-Infinity},destroy(){c.remove()}};
}

function open({onClose}={}){
 if(opened||window.__eclissiStageStorage!==true)return false;
 opened=true;let s=state();persist(s);let mode='upper',panelMode='',timer=0,rideFrame=0,activeAudio=null;
 const d=mk('dialog','metallo-cantiere');d.id='cantiere-del-rottame';d.setAttribute('aria-label','Cantiere del Rottame');const view=mk('div','mc-view'),world=mk('div','mc-world'),upper=art('sala','mc-bg mc-upper'),lower=art('segreta','mc-bg mc-lower'),shaft=art('corridoio-viaggio','mc-shaft'),shaftRear=art('corridoio-viaggio','mc-shaft mc-shaft-rear'),platform=art('carrello-viaggio','mc-cabina'),shaftView=mk('div','mc-ride-space'),fog=mk('div','mc-ride-fog');
 // A real vertical camera path in a full-height shaft, independent cabin in the foreground.
 shaftView.append(shaft,shaftRear,fog,platform);const track=MetalloTrackR2(shaftView,shaft,lower,upper);shaftView.setAttribute('aria-hidden','true');shaftView.hidden=true;const upperScene=mk('div','mc-landing mc-upper-scene'),lowerScene=mk('div','mc-landing mc-lower-scene');upperScene.append(upper);lowerScene.append(lower,art('carrello-viaggio','mc-parcheggiato'));const gate=mk('div','mc-gate');gate.append(art('anta','mc-anta left'),art('anta','mc-anta right'));upperScene.append(gate);world.append(upperScene,lowerScene,shaftView);
 for(const a of [shaft,shaftRear,platform]){a.fetchPriority='high';a.loading='eager';}
 const lockArt=()=>{let el=mk('span','mc-lock-art');el.append(art('lucchetto-arco','mc-shackle'),art('lucchetto-corpo','mc-lockbody'));return el};
 const lock=btn('',showLock,'mc-object mc-lock','Esamina il lucchetto del portone');lock.append(lockArt());
 const chests=thresholds.map((t,i)=>{const b=btn('',()=>showChest(i),'mc-object mc-chest','Baule degli amici '+(i+1));b.dataset.chest=i;b.append(art('baule-chiuso','mc-closed'),art('baule-aperto','mc-open'),mk('strong','mc-letter'));return b});
 const lift=btn('',()=>travel(mode==='lower'?'upper':'lower'),'mc-object mc-lift','Entra nel deposito con il carrello');
 const gem=btn('',takeGem,'mc-object mc-gem','Raccogli il frammento speciale Metallo');gem.append(art('gemma-speciale'));
 upperScene.append(lock,...chests);lowerScene.append(gem);world.append(lift);view.append(world);
 const header=mk('header','mc-header'),exit=btn('',close,'cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h7v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';header.append(exit,mk('h2','','Cantiere del Rottame'));
 const footer=mk('div','mc-footer'),help=btn('Chiedi aiuto',showHelp),count=mk('span');footer.append(count,help);
 const cue=mk('div','mc-cue');cue.setAttribute('role','status');
 const panel=mk('section','mc-panel');panel.hidden=true;panel.setAttribute('aria-label','Interazione');d.append(view,header,footer,cue,panel);document.body.append(d);
 let hudResize;try{const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;if(hdr&&frame){const resize=()=>d.style.setProperty('--mc-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudResize=new ResizeObserver(resize);hudResize.observe(hdr);hudResize.observe(frame);resize()}}catch{}
 function play(name,v=.35,loop=false){try{if(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden)return;activeAudio?.pause();activeAudio=new Audio(new URL('../../../fulmine/frammento/'+name+'.ogg',base));activeAudio.volume=v;activeAudio.loop=loop;void activeAudio.play().catch(()=>{})}catch{}}
 function message(t){cue.textContent=t}
 function panelOpen(kind,title,desc){panelMode=kind;panel.hidden=false;panel.replaceChildren(mk('h3','',title),mk('p','',desc));update()}
 function panelClose(){panelMode='';panel.hidden=true;panel.replaceChildren();update()}
 function dismiss(label='Chiudi'){panel.append(btn(label,panelClose,'mc-action mc-quiet'))}
 function update(){
  d.dataset.mode=mode;d.dataset.unlocked=String(s.unlocked);let upstairs=mode==='upper',can=!panelMode&&mode!=='moving';
  upperScene.inert=!upstairs;lowerScene.inert=mode!=='lower';upperScene.setAttribute('aria-hidden',String(!upstairs));lowerScene.setAttribute('aria-hidden',String(mode!=='lower'));
  exit.hidden=!upstairs;exit.disabled=!upstairs;footer.hidden=!upstairs||s.count>=5||!!panelMode;count.textContent=s.count+' / 5 amici';
  lock.hidden=!upstairs||s.unlocked;lock.disabled=!can;
  chests.forEach((b,i)=>{let yes=s.count>=thresholds[i];b.hidden=!upstairs&&mode!=='moving';b.disabled=!can;b.dataset.aperto=String(yes);b.querySelector('.mc-letter').textContent=yes?s.code[i]:'';b.setAttribute('aria-label','Baule degli amici '+(i+1)+(yes?' · lettera '+s.code[i]:' · '+thresholds[i]+' amici'))});
  lift.hidden=mode==='moving';lift.disabled=!can||!s.unlocked;
  lift.setAttribute('aria-label',upstairs?'Entra nel deposito con il carrello':'Torna al cantiere con il carrello');
  gem.hidden=(mode!=='lower'&&mode!=='moving')||isClaimed();gem.disabled=!can;
  if(panelMode)message('');else if(mode==='upper')message(s.unlocked?'Il portone è libero. Tocca il passaggio per salire sul carrello.':'Le lettere dei tre bauli aprono il lucchetto.');else if(mode==='lower')message(isClaimed()?'Torna al Cantiere del Rottame con il carrello.':'Raccogli il frammento nascosto.');
 }
 function showHelp(){
  if(mode!=='upper'||panelMode||s.count>=5)return;
  panelOpen('help','Aiuto di un amico','Nella prova puoi simulare l’aiuto di un amico: non viene inviato alcun invito.');
  panel.append(btn('Metti una moneta',()=>{
    if(panelMode!=='help'||s.count>=5)return;
    const before=s.count++;s.trialHelpers.push('metallo-prova-'+s.count);persist(s);play('incastro');
    const i=thresholds.indexOf(s.count);
    panelOpen('receipt',i>=0?'Baule '+(i+1)+' aperto':'Moneta depositata',i>=0?'Hai trovato la lettera '+s.code[i]+'.':'Hai ricevuto l’aiuto di un amico.');
    panel.append(mk('p','','Come negli altri villaggi, l’amico riceve una carta comune del luogo (qui Metallo). Ricompensa simulata nella prova.'));
    dismiss('Torna alla sala');
  }));dismiss('Annulla');
 }
 function showChest(i){if(panelMode||mode!=='upper')return;if(s.count<thresholds[i]){panelOpen('chest','Baule '+(i+1),'Servono '+thresholds[i]+' amici per aprire questo baule.');panel.append(btn('Chiedi aiuto',()=>{panelClose();showHelp()}));dismiss();return}panelOpen('chest','Baule '+(i+1),'Lettera '+s.code[i]+' · ruota numero '+(i+1)+' del lucchetto.');dismiss()}
 function showLock(){
  if(panelMode||mode!=='upper'||s.unlocked)return;
  panelOpen('lock','Lucchetto del portone','Gira le tre ruote con il dito e inserisci le lettere trovate nei bauli.');
  const letters=mk('p','mc-recovered','Lettere trovate: '+thresholds.map((n,i)=>s.count>=n?s.code[i]:'•').join('   '));
  const face=mk('div','mc-face'),bank=mk('div','mc-bank'),error=mk('p','mc-error'),values=[0,0,0];error.setAttribute('role','alert');face.append(lockArt(),bank);
  for(let i=0;i<3;i++){
   const col=mk('div','mc-col'),wheel=mk('div','mc-wheel'),strip=mk('div','mc-strip'),prev=mk('span'),mid=mk('strong'),next=mk('span');strip.append(prev,mid,next);wheel.append(strip);wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');
   const paint=()=>{let n=values[i];prev.textContent=ABC[wrap(n-1)];mid.textContent=ABC[n];next.textContent=ABC[wrap(n+1)];wheel.setAttribute('aria-valuenow',n+1);wheel.setAttribute('aria-valuetext',ABC[n])};
   const rotate=n=>{if(!n)return;values[i]=wrap(values[i]+n);error.textContent='';paint();if(!reduce.matches){strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*33+'%)'},{transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}};
   let drag;wheel.onpointerdown=e=>{if(e.isPrimary&&e.button===0){drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId)}};wheel.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let n=Math.trunc((drag.y-e.clientY)/18);if(n){drag.y-=n*18;rotate(n)}};wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=()=>drag=null;
   wheel.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)){e.preventDefault();rotate(ABC.indexOf(e.key.toUpperCase())-values[i])}};
   col.append(btn('▴',()=>rotate(-1),'mc-step','Lettera precedente '+(i+1)),wheel,btn('▾',()=>rotate(1),'mc-step','Lettera successiva '+(i+1)));bank.append(col);paint();
  }
  panel.append(letters,face,error,btn('Apri il lucchetto',()=>{
   if(s.count<5){error.textContent='Trova prima le lettere nei tre bauli.';return}if(values.map(n=>ABC[n]).join('')!==s.code){error.textContent='Combinazione sbagliata.';return}
   s.unlocked=true;persist(s);play('incastro');panelClose();lock.hidden=false;d.dataset.release='true';timer=setTimeout(()=>{delete d.dataset.release;update()},reduce.matches?20:800);
  }));dismiss();
 }
 function travel(target){
  if(panelMode||!s.unlocked||mode==='moving'||target===mode)return;
  const from=mode,down=target==='lower',clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  d.dataset.direction=down?'down':'up';mode='moving';update();shaftView.hidden=false;
  message(down?'Viaggio verso il deposito nascosto':'Ritorno verso il Cantiere del Rottame');
  const start=performance.now(),duration=reduce.matches?100:8200;
  const source=from==='upper'?upperScene:lowerScene,destination=down?lowerScene:upperScene;
  upper.style.opacity=lower.style.opacity='1';
  const setScene=(el,alpha,scale)=>{el.style.opacity=alpha;el.style.transform=`scale(${scale})`;};
  let motor=false;
  function tick(now){
   if(!d.isConnected)return;
   const t=clamp((now-start)/duration),board=smooth(t/.18),leave=smooth((t-.82)/.18),shaftIn=smooth((t-.12)/.12),shaftOut=smooth((t-.77)/.12);
   // Accelerate gently from the landing, run steadily along the guide rails, slow before arrival.
   const course=clamp((t-.22)/.56),distance=smooth(course),position=down?distance:1-distance;
   const drive=Math.sin(Math.PI*course),h=shaftView.clientHeight;
   setScene(source,1-shaftIn,1+.35*board);setScene(destination,shaftOut,1+.35*(1-leave));
   shaftView.style.opacity=String(shaftIn*(1-shaftOut));// Move along the corridor towards the vanishing point with independent trolley cockpit.
   if(track.paint(distance,down,now)){shaft.style.opacity='0';shaftRear.style.opacity='0';}else{shaft.style.transform=`scale(${1+.33*distance})`;shaft.style.opacity='1';shaftRear.style.opacity='0';}
   platform.style.transform=`translate3d(0,${Math.sin(course*55)*.17*drive}%,0)`;
   fog.style.opacity=String(.07+.07*drive);
   d.dataset.rideProgress=String(Math.round(distance*100));
   if(!motor&&t>.16&&!reduce.matches){motor=true;play('pedana',.22,true);}
   if(motor&&activeAudio){activeAudio.volume=(localStorage.getItem('eclissi_muted_sfx')==='true'||document.hidden?0:.22)*(.45+.55*drive);}
   if(t<1){rideFrame=requestAnimationFrame(tick);return;}
   activeAudio?.pause();play('incastro',.17);shaftView.hidden=true;shaftView.style.opacity='';track.reset();
   for(const el of [upper,lower,upperScene,lowerScene]){el.style.opacity='';el.style.transform='';}
   delete d.dataset.rideProgress;mode=target;update();(down&&!gem.hidden?gem:lift).focus({preventScroll:true});
  }
  play('incastro',.17);tick(start);
 }
 function takeGem(){if(mode!=='lower'||panelMode||isClaimed())return;localStorage.setItem(GEM,'trovato');play('incastro');panelOpen('gem','Frammento speciale Metallo','Il frammento apre la serratura speciale del Caveau delle Leghe.');panel.append(art('gemma-speciale','mc-gem-receipt'));dismiss('Raccogli');}
 function close(){if(mode!=='upper'||panelMode)return;clearTimeout(timer);cancelAnimationFrame(rideFrame);activeAudio?.pause();hudResize?.disconnect();track.destroy();d.remove();opened=false;onClose?.()}
 d.addEventListener('cancel',e=>{e.preventDefault();if(panelMode)panelClose();else close()});d.showModal();update();exit.focus({preventScroll:true});return true;
}
window.MetalloCantiere=Object.freeze({open,get opened(){return opened}});
})();
