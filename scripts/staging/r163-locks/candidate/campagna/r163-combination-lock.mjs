/* R163: one native physical combination padlock for all ten decision/share rooms.
   Only already-found clues are displayed. No change to their owner state/economy. */
const U=new URL('./r163-lock-art/shackle.webp',import.meta.url), B=new URL('../fulmine/decisioni/lucchetto-corpo.webp',import.meta.url), A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), wrap=n=>(n%26+26)%26;
const el=(tag,cls='',text='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x};
const im=(cls,src)=>Object.assign(el('img',cls),{src:String(src),alt:'',draggable:false,decoding:'async'});
const css=`
/* The room remains the background. Nothing rectangular surrounds the padlock. */
:root body .r163-lock-panel.r163-lock-panel{position:absolute!important;inset:50% auto auto 50%!important;transform:translate(-50%,-50%)!important;width:min(93%,510px)!important;height:auto!important;max-height:80%!important;overflow:visible!important;margin:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;display:grid!important;place-items:center!important;text-align:center!important;z-index:90!important;gap:0!important;pointer-events:none!important;}
.r163-lock-panel[hidden]{display:none!important}
.r163-lock-view{width:100%;display:grid;place-items:center;gap:7px;isolation:isolate;color:#fff4d8;pointer-events:none}
.r163-lock-title{font:700 clamp(1.05rem,3.8vw,1.3rem)/1.1 Georgia,serif;color:#fff2cb;margin:0;text-shadow:0 2px 3px #000,0 0 8px #000}
.r163-lock-clues{font:700 clamp(.85rem,2.4vw,1.05rem)/1.25 system-ui,sans-serif;letter-spacing:.045em;text-shadow:0 2px 4px #000,0 0 9px #000;color:#ffe9ac;margin:0}
.r163-lock-guide,.r163-lock-status{font:600 clamp(.78rem,2.25vw,.94rem)/1.2 system-ui,sans-serif;text-shadow:0 2px 4px #000,0 0 8px #000;color:#fff1d2;margin:0;max-width:95%;}
.r163-lock-status{min-height:1.2em;color:#ffe197}
.r163-assembly{width:min(72vw,280px,35vh);aspect-ratio:540/758;position:relative;isolation:isolate;perspective:900px;pointer-events:auto!important;filter:drop-shadow(0 6px 6px #000a)}
.r163-assembly img{position:absolute!important;display:block!important;pointer-events:none!important;height:auto!important;object-fit:contain!important;max-width:none!important;filter:none!important;box-shadow:none!important}
.r163-assembly .r163-shackle{width:72.2222%!important;left:13.8889%!important;top:0!important;z-index:1;transform-origin:90% 95%}
.r163-assembly .r163-lock-body{width:100%!important;left:0!important;top:39.5778%!important;z-index:2}
.r163-wheel{position:absolute;top:67.3%;width:17.2%;height:12.3%;border:0!important;border-radius:3px;box-shadow:inset 0 2px 5px #000,inset 0 -3px 4px #000,inset 2px 0 3px #0009,inset -2px 0 3px #0009;overflow:hidden;background:linear-gradient(180deg,#100d0b,#503d29 32%,#94754d 49%,#3b2b1d 68%,#0d0a08);z-index:3;touch-action:none;cursor:ns-resize;pointer-events:auto!important;outline:none!important;user-select:none;-webkit-tap-highlight-color:transparent!important}
.r163-wheel:nth-of-type(1){left:16.5%}.r163-wheel:nth-of-type(2){left:41.8%}.r163-wheel:nth-of-type(3){left:67.1%}
.r163-wheel[data-index="0"]{left:16.5%}.r163-wheel[data-index="1"]{left:41.8%}.r163-wheel[data-index="2"]{left:67.1%}
.r163-wheel:focus-visible{box-shadow:inset 0 0 0 1px #e6ca8b,inset 0 2px 4px #000}
.r163-wheel-strip{height:100%;display:grid;grid-template-rows:24% 52% 24%;align-items:center;text-align:center;color:#fff1cd;font:700 clamp(14px,4vw,20px)/1 Georgia,serif;text-shadow:0 1px 2px #000,1px 0 #000}
.r163-wheel-strip span{opacity:.52;font-size:.62em}.r163-wheel-strip strong{font:inherit;}
.r163-dismiss{display:inline-flex!important;justify-content:center;align-items:center;min-height:44px!important;padding:6px 17px!important;color:#fff5da!important;background:radial-gradient(ellipse at top,#348d7b,#0d6258 54%,#12363b)!important;border:1px solid #d5b571!important;border-radius:22px!important;box-shadow:0 .2rem .32rem #0008!important;font:650 .9rem/1.1 system-ui!important;pointer-events:auto!important;cursor:pointer!important;}
.r163-lock-view[data-phase=opening] .r163-dismiss,.r163-lock-view[data-phase=opening] .r163-wheel{pointer-events:none!important}
.r163-inspecting-lock .r163-scene-lock{visibility:hidden!important}
.r163-inspecting-lock > :is(.fd-footer,.lsc-footer,.fd-status,.lsc-status,.tr-status){visibility:hidden!important;pointer-events:none!important}
.r163-lock-view:not([data-phase=closed]) :is(.r163-lock-title,.r163-lock-clues,.r163-lock-guide,.r163-dismiss){visibility:hidden!important;pointer-events:none!important}
.r163-lock-view:not([data-phase=closed]) .r163-wheel{pointer-events:none!important}
@media(max-height:600px){.r163-assembly{width:min(56vw,200px,36vh)}.r163-lock-view{gap:4px}}
`;
function styles(){if(document.getElementById('r163-lock-style'))return;const s=el('style');s.id='r163-lock-style';s.textContent=css;document.head.append(s)}
export function mountCombination({panel,root,letters,code,ready,active=()=>true,onSuccess,onCancel,onStart}){
 if(!panel?.isConnected||!root?.isConnected||!Array.isArray(letters)||letters.length!==3||!Array.isArray(code)&&typeof code!=='string')return false;
 styles();const expected=Array.isArray(code)?code.join(''):code,values=[0,0,0];
 const view=el('div','r163-lock-view');view.dataset.phase='closed';view.setAttribute('aria-label','Lucchetto a combinazione');
 const title=el('h3','r163-lock-title','Lucchetto a combinazione'), clues=el('p','r163-lock-clues','Lettere trovate:  '+letters.map((l,i)=>(i+1)+' · '+(/^[A-Z]$/.test(l||'')?l:'•')).join('     ')),
 guide=el('p','r163-lock-guide','Scorri ogni rotella verso l’alto o il basso.'), status=el('p','r163-lock-status');status.setAttribute('role','status');
 const assembly=el('div','r163-assembly'),shackle=im('r163-shackle',U),body=im('r163-lock-body',B);assembly.append(shackle,body);
 const close=el('button','r163-dismiss','Torna alla stanza');close.type='button';close.onclick=()=>{if(!opening){dispose();onCancel?.()}};
 const wheels=[],strips=[];let opening=false,disposed=false,checkTimer=0,pointerActive=null;
 const connected=()=>!disposed&&panel.contains(view)&&panel.isConnected&&!panel.hidden&&active();
 function dispose(){if(disposed)return;disposed=true;clearTimeout(checkTimer);observer.disconnect();root.removeEventListener('cancel',preventCancel,true);panel.classList.remove('r163-lock-panel');root.classList.remove('r163-inspecting-lock');}
 function preventCancel(e){if(opening){e.preventDefault();e.stopImmediatePropagation()}}
 root.addEventListener('cancel',preventCancel,true);
 const observer=new MutationObserver(()=>{if(!panel.contains(view)||panel.hidden)dispose()});observer.observe(panel,{attributes:true,attributeFilter:['hidden'],childList:true});
 function foley(name){const S=window.__eclissiR82Local;if(S)S.play(root,name,name==='lock'?.12:.72,name==='lock'?.28:.64);else if(name==='chain')window.EclissiRewardFx?.play?.('chest');}
 function verify(){
  if(!connected()||opening||pointerActive!==null)return;
  if(!ready()){status.textContent='Trova le tre lettere nei bauli.';return}
  if(values.map(v=>A[v]).join('')!==expected){status.textContent='Combinazione non corretta.';return}
  opening=true;onStart?.();view.dataset.phase='opening';status.textContent='Il lucchetto si apre.';close.disabled=true;
  for(const w of wheels){w.setAttribute('aria-disabled','true');w.tabIndex=-1}
  // First slide straight out of the ports: long leg stays seated while short leg clears.
  foley('chain');
  if(reduce.matches){finish();return}
  const up=shackle.animate([{transform:'translateY(0)'},{transform:'translateY(-18.5%)'}],{duration:420,easing:'cubic-bezier(.27,.58,.35,1)',fill:'forwards'});
  up.finished.then(()=>{if(!connected())return;view.dataset.phase='released';return shackle.animate([{transform:'translateY(-18.5%) rotateY(0deg)'},{transform:'translateY(-18.5%) rotateY(-49deg)'}],{duration:310,easing:'ease-out',fill:'forwards'}).finished;}).then(()=>{if(!connected())return;view.dataset.phase='dropping';return assembly.animate([{transform:'translateY(0) rotateZ(0)',opacity:1},{transform:'translateY(30%) rotateZ(5deg)',opacity:1,offset:.46},{transform:'translateY(120%) rotateZ(14deg)',opacity:0}],{duration:430,easing:'cubic-bezier(.45,.05,.74,1)',fill:'forwards'}).finished;}).then(()=>{if(connected())finish()}).catch(()=>{if(connected())finish()});
 }
 function finish(){dispose();onSuccess?.()}
 function paint(i){const [prev,center,next]=strips[i].children,n=values[i];prev.textContent=A[wrap(n-1)];center.textContent=A[n];next.textContent=A[wrap(n+1)];wheels[i].setAttribute('aria-valuenow',String(n+1));wheels[i].setAttribute('aria-valuetext',A[n]);}
 function rotate(i,n,check=true){if(!connected()||opening||!n)return;values[i]=wrap(values[i]+n);status.textContent='';paint(i);foley('lock');
  if(!reduce.matches){const strip=strips[i];strip.getAnimations().forEach(x=>x.cancel());strip.animate([{transform:'translateY('+Math.sign(n)*29+'%)'},{transform:'translateY(0)'}],{duration:125,easing:'cubic-bezier(.2,.7,.25,1)'})}
  if(check){clearTimeout(checkTimer);checkTimer=setTimeout(verify,125)}
 }
 for(let i=0;i<3;i++){const wheel=el('div','r163-wheel'),strip=el('div','r163-wheel-strip');wheel.dataset.index=i;wheel.tabIndex=0;wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');strip.setAttribute('aria-hidden','true');strip.append(el('span'),el('strong'),el('span'));wheel.append(strip);assembly.append(wheel);wheels.push(wheel);strips.push(strip);paint(i);let drag=null;
  wheel.onpointerdown=e=>{if(opening||pointerActive!==null||!e.isPrimary||e.button!==0)return;e.preventDefault();clearTimeout(checkTimer);pointerActive=e.pointerId;drag={id:e.pointerId,y:e.clientY,start:values[i],changed:false};wheel.setPointerCapture(e.pointerId)};
  wheel.onpointermove=e=>{if(drag?.id!==e.pointerId||opening)return;const step=Math.max(15,wheel.clientHeight*.45),n=Math.trunc((drag.y-e.clientY)/step);if(n){drag.y-=n*step;drag.changed=true;rotate(i,n,false)}};
  wheel.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const changed=drag.changed;drag=null;pointerActive=null;if(changed)verify()};
  const cancelDrag=e=>{if(drag?.id!==e.pointerId)return;values[i]=drag.start;strips[i].getAnimations().forEach(x=>x.cancel());paint(i);drag=null;pointerActive=null;clearTimeout(checkTimer)};wheel.onpointercancel=wheel.onlostpointercapture=cancelDrag;
  wheel.onkeydown=e=>{if(opening||pointerActive!==null)return;if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();rotate(i,e.key==='ArrowDown'?1:-1)}else if(/^[a-z]$/i.test(e.key)&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();rotate(i,A.indexOf(e.key.toUpperCase())-values[i]);}};
  wheel.addEventListener('wheel',e=>{if(opening||pointerActive!==null)return;e.preventDefault();rotate(i,e.deltaY>0?1:-1)},{passive:false});
 }
 view.append(title,clues,guide,assembly,status,close);panel.replaceChildren(view);panel.classList.add('r163-lock-panel');root.classList.add('r163-inspecting-lock');panel.style.removeProperty('visibility');return true;
}
