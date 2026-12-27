/* R80 stage reward presentation. No economy writes; original Foley + existing art. */
(()=>{
'use strict';
if(window.EclissiRewardFx||window.__eclissiStageStorage!==true)return;
const script=document.currentScript;if(!script?.src)return;
const media=new URL('./assets/',script.src),motion=matchMedia('(prefers-reduced-motion: reduce)');
const names=['seal-pull','seal','tray-pull','tray','deal','flip','reveal','takeoff','arrival'];
const buffers=new Map(),pending=new Map(),active=new Set(),recent=new Map();
let ctx,unlocked=false;
function allowed(){try{const v=localStorage.getItem('eclissi_volume_sfx');return v!==null&&Number.isFinite(Number(v))?Number(v)>0:localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}}
function unlock(){
 if(!allowed())return;
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{ctx=new AC()}catch{return}}
 if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
 if(!unlocked){unlocked=true;for(const name of names)void buffer(name)}
}
function buffer(name){
 if(!ctx||!names.includes(name))return Promise.resolve(null);
 if(buffers.has(name))return Promise.resolve(buffers.get(name));
 if(pending.has(name))return pending.get(name);
 const req=(async()=>{
  for(const ext of ['ogg','mp3'])try{
   const r=await fetch(new URL(name+'.'+ext,media));if(!r.ok)continue;
   const data=await ctx.decodeAudioData(await r.arrayBuffer());buffers.set(name,data);return data;
  }catch{}
  return null;
 })().finally(()=>pending.delete(name));pending.set(name,req);return req;
}
const volumes={'seal-pull':.18,seal:.28,'tray-pull':.20,tray:.30,deal:.19,flip:.25,reveal:.30,takeoff:.24,arrival:.22};
/* R103 physical one-shot fallback, independent from fetch timing. */
const synth=new Map();
function physicalBuffer(name,kind=''){
 if(!ctx||!['chest-open','reveal','takeoff','arrival'].includes(name))return null;
 const key=name+':'+(name==='chest-open'?kind:'');if(synth.has(key))return synth.get(key);
 const material={fulmine:138,ghiaccio:205,vento:82,gravita:103,fuoco:94,terra:67,metallo:171,acqua:90,ombra:62,luce:115}[kind]||112;
 const dur={'chest-open':.67,reveal:.32,takeoff:.48,arrival:.29}[name],sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(sr*dur),sr),a=b.getChannelData(0);
 let seed=43397+material,low=0;const hit=(t,at,tau)=>t>=at?Math.exp(-(t-at)/tau):0;
 for(let i=0;i<a.length;i++){const t=i/sr,u=t/dur;seed=(Math.imul(seed,1664525)+1013904223)|0;const n=(seed>>>0)/2147483648-1;low+=(n-low)*.13;const edge=n-low;let v=0;
  if(name==='chest-open'){const latch=hit(t,.012,.018),hinge=Math.sin(Math.PI*u)**2,stop=hit(t,.54,.055);v=(.41*edge+.23*Math.sin(2*Math.PI*material*t))*latch+.33*low*hinge*(.55+.45*Math.sin(2*Math.PI*9*t)**2)+.18*Math.sin(2*Math.PI*material*1.41*t)*hinge+.28*stop*(low+Math.sin(2*Math.PI*material*.77*t));}
  else if(name==='takeoff'){v=(.45*low+.24*edge)*(Math.sin(Math.PI*u)**2)*(.55+.45*u);}
  else {const h1=hit(t,.018,.042),h2=hit(t,.072,.036);const f=name==='arrival'?620:980;v=(.33*Math.sin(2*Math.PI*f*t)+.18*Math.sin(2*Math.PI*f*1.71*t)+.16*edge)*h1+(.22*Math.sin(2*Math.PI*f*1.27*t)+.12*low)*h2;}
  a[i]=Math.max(-.9,Math.min(.9,v*Math.min(1,(1-u)/.04)));
 }
 synth.set(key,b);return b;
}

function play(name,meta={}){
 if(!allowed()||document.hidden||(!names.includes(name)&&name!=='chest-open'))return false;
 // Distinguish shared DOM updates which describe the same transition.
 if(meta.once){const t=performance.now(),k=name+':'+meta.once;if(t-(recent.get(k)??-1e9)<180)return false;recent.set(k,t);}
 const t=performance.now();unlock();
 const event={name,kind:meta.kind||'',count:meta.count||0,time:t};
 window.dispatchEvent(new CustomEvent('eclissi:r80-reward-sfx',{detail:event}));
 const instant=buffers.get(name)||physicalBuffer(name,meta.kind);void (instant?Promise.resolve(instant):buffer(name)).then(b=>{
  if(!b||!ctx||ctx.state!=='running'||!allowed()||document.hidden||performance.now()-t>380)return;
  const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;
  src.playbackRate.value=meta.rate||1;gain.gain.value=(name==='chest-open'?.65:(volumes[name]||.2))*(meta.volume||1);
  src.connect(gain);gain.connect(ctx.destination);active.add(src);src.onended=()=>{active.delete(src);src.disconnect();gain.disconnect()};src.start();window.dispatchEvent(new CustomEvent('eclissi:r103-reward-played',{detail:event}));
 });return true;
}
function stop(){for(const src of active)try{src.stop()}catch{}active.clear()}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',unlock,true);
addEventListener('storage',e=>{if(!allowed())stop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
let drag=null;
document.addEventListener('pointerdown',e=>{
 const button=e.target.closest?.('.seal-pull,.tray-pull');if(!button||button.disabled||!e.isPrimary||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,seal:button.classList.contains('seal-pull'),played:false,button};
},{capture:true,passive:true});
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||drag.played||!drag.button.isConnected)return;
 const along=drag.seal?e.clientX-drag.x:e.clientY-drag.y,cross=Math.abs(drag.seal?e.clientY-drag.y:e.clientX-drag.x);
 if(along>12&&along>cross){drag.played=true;play(drag.seal?'seal-pull':'tray-pull');}
},{capture:true,passive:true});
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null;},{capture:true,passive:true});

const seenDeals=new WeakSet(),seenLoot=new WeakSet(),seenUnseal=new WeakSet();
function visible(node){if(!node?.isConnected||node.closest('[hidden],[aria-hidden="true"],[inert]'))return false;const r=node.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(node).visibility!=='hidden';}
// Read the actual animation delay from the current view, not a hardcoded seven for shop packs.
function animateCues(holder,nodes,kind,delay){
 if(!holder||!nodes.length)return;
 nodes.forEach((node,i)=>{
  let computedDelay=delay+i*(kind==='deal'?65:140);
  try{const css=getComputedStyle(node).animationDelay.split(',')[0].trim();
   if(css!=='0s'&&css!=='0ms'){const n=parseFloat(css)*(css.endsWith('ms')?1:1000);if(Number.isFinite(n))computedDelay=Math.max(0,n);}
  }catch{}
  const fire=()=>{if(holder.isConnected&&node.isConnected&&visible(holder))play(kind,{count:nodes.length,rate:kind==='deal'?1+(i%4-1.5)*.045:1});};
  if(motion.matches)computedDelay=i*36;
  setTimeout(fire,computedDelay);
 });
}
function deal(holder,selector){
 if(!holder||seenDeals.has(holder))return;
 const nodes=Array.from(holder.querySelectorAll(selector));if(!nodes.length)return;
 seenDeals.add(holder);animateCues(holder,nodes,nodes.length===1?'reveal':'deal',nodes.length===1?80:60);
}
function reveal(holder){
 if(!holder||seenLoot.has(holder))return;const nodes=Array.from(holder.querySelectorAll('.f1-item'));if(!nodes.length)return;
 seenLoot.add(holder);animateCues(holder,nodes,'reveal',75);
}
function onMounted(node){
 if(node.nodeType!==1)return;
 for(const grid of node.matches('.f1-card-grid')?[node]:node.querySelectorAll('.f1-card-grid'))deal(grid,'.f1-card');
 for(const loot of node.matches('.f1-loot')?[node]:node.querySelectorAll('.f1-loot'))reveal(loot);
 for(const box of node.matches('.unseal[data-ready=true]')?[node]:node.querySelectorAll('.unseal[data-ready=true]'))if(!seenUnseal.has(box)){seenUnseal.add(box);deal(box,'.deal>button')}
 // On resume, opening is already advanced: don't simulate seal or tray again.
 for(const box of node.matches('.unboxing[data-stage=cards]')?[node]:node.querySelectorAll('.unboxing[data-stage=cards]'))deal(box,'.five .turn-card');
}
const observer=new MutationObserver(records=>{
 for(const m of records){
  if(m.type==='childList'){for(const n of m.addedNodes)onMounted(n);continue;}
  const e=m.target,now=e.getAttribute(m.attributeName),old=m.oldValue;if(now===old)continue;
  if(m.attributeName==='data-stage'&&e.matches('.unboxing')){
   if(old==='sealed'&&now==='tray')play('seal',{once:'seal'});
   if(old==='tray'&&now==='cards'){play('tray',{once:'tray'});deal(e,'.five .turn-card');}
  }else if(m.attributeName==='data-away'&&e.matches('.slipcase')&&now==='true')play('tray',{once:'tray'});
  else if((m.attributeName==='data-up'&&e.matches('.turn-card')||m.attributeName==='data-girata'&&e.matches('.f1-card'))&&old==='false'&&now==='true')play('flip');
  else if(m.attributeName==='data-ready'&&e.matches('.unseal')&&now==='true'&&!seenUnseal.has(e)){seenUnseal.add(e);deal(e,'.deal>button')}
 }
});
observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['data-stage','data-away','data-up','data-girata','data-ready']});

// Travel over the actual city iFrame into the actual HUD. The assets are cloned
// from the live receipt nodes, not approximated/reconstructed. No fallback target
// exists: stand-alone previews without a HUD cannot pretend to collect a reward.
const targetSelectors={assetto:'.helios-thread .collaudo2040-zaino,#filo-dotazione',inventory:'.helios-thread .kit53-inventory-trigger,#filo-inventario'};
function target(kind){
 let w=window,dx=0,dy=0;
 for(let i=0;i<5;i++){
  try{
   const doc=w.document;
   for(const node of doc.querySelectorAll(targetSelectors[kind]||targetSelectors.inventory)){
    const r=node.getBoundingClientRect();
    if(r.width>0&&r.height>0&&!node.closest('[hidden],[aria-hidden=true],[inert]')&&w.getComputedStyle(node).visibility!=='hidden'&&w.getComputedStyle(node).display!=='none')return {doc,node,rect:r,dx,dy};
   }
   if(w===w.parent||!w.frameElement)break;
   const f=w.frameElement,r=f.getBoundingClientRect();dx+=r.left+f.clientLeft;dy+=r.top+f.clientTop;w=w.parent;
  }catch{break}
 }
 return null;
}
let serial=0;
function svgCopy(source,doc){
 const clone=doc.importNode(source,true),ids={};
 for(const n of [clone,...clone.querySelectorAll('[id]')])if(n.id){const old=n.id;ids[old]='rw80-'+(++serial)+'-'+old;n.id=ids[old]}
 for(const n of [clone,...clone.querySelectorAll('*')])for(const a of Array.from(n.attributes)){
   let v=a.value;for(const [old,id] of Object.entries(ids))v=v.replaceAll('url(#'+old+')','url(#'+id+')').replaceAll('#'+old,'#'+id);
   if(v!==a.value)n.setAttribute(a.name,v);
 }
 clone.removeAttribute('class');clone.removeAttribute('style');clone.setAttribute('width','100%');clone.setAttribute('height','100%');return clone;
}
function art(source,kind){
 if(!source?.isConnected||source.hidden||getComputedStyle(source).display==='none'||getComputedStyle(source).visibility==='hidden')return null;
 const r=source.getBoundingClientRect();if(r.width<2||r.height<2)return null;
 const dest=target(kind);if(!dest)return null;
 let item;
 if(source.tagName.toLowerCase()==='img'){
  const url=source.currentSrc||source.src;if(!url)return null;item=dest.doc.createElement('img');item.src=url;item.alt='';
 }else if(source.tagName.toLowerCase()==='svg'){item=svgCopy(source,dest.doc);}
 else{
  // Case back genuinely rendered by the native component's background-image.
  const background=getComputedStyle(source).backgroundImage,match=background.match(/url\(["']?(.*?)["']?\)/);
  if(!match)return null;item=dest.doc.createElement('img');item.src=new URL(match[1],document.baseURI).href;item.alt='';
 }
 Object.assign(item.style,{width:'100%',height:'100%',display:'block',objectFit:'contain',margin:'0',padding:'0',pointerEvents:'none'});
 return{item,dest,kind,left:r.left+dest.dx,top:r.top+dest.dy,w:r.width,h:r.height};
}
function visualInside(root,kind){
 const candidates=root.matches('img,svg,.case-back')?[root]:Array.from(root.querySelectorAll('img,svg,.case-back'));
 return candidates.map(node=>art(node,kind)).find(Boolean)||null;
}
function gather(root){
 const out=[];
 if(!root)return out;
 for(const card of root.querySelectorAll('.turn-card,.f1-card,.deal>button')){
  if(card.querySelector('.cc-native-reserved'))continue;
  let source;
  if(card.matches('.turn-card'))source=card.dataset.up==='true'?card.querySelector('.stall-face img')||card.querySelector('img'):card.querySelector('.case-back');
  else if(card.matches('.f1-card'))source=card.dataset.girata==='true'?card.querySelector('img.f1-card-front'):card.querySelector('img.f1-card-back');
  else source=card.querySelector('.stall-face img')||card.querySelector('img');
  const a=art(source,'assetto');if(a)out.push(a);
 }
 for(const item of root.querySelectorAll('.f1-loot .f1-item')){
  const kind=item.dataset.kind==='repair'?'assetto':'inventory',icon=item.querySelector('.f1-loot-art');
  const a=icon?visualInside(icon,kind):null;if(a)out.push(a);
 }
 return out;
}
function fly(items,meta={}){
 if(!items.length)return;
 play('takeoff',{count:items.length,kind:meta.preview?'preview':'pickup'});
 const perKind=new Map();
 items.forEach((x,index)=>{
  const {dest,item,kind,left,top,w,h}=x,doc=dest.doc,targetNode=dest.node;
  const wrap=doc.createElement('div');wrap.className='r80-reward-flight';wrap.dataset.target=targetNode.id||kind;wrap.dataset.preview=String(!!meta.preview);wrap.dataset.rewardKind=kind;
  const max=Math.min(120,Math.max(28,Math.max(w,h))),scale0=Math.min(1,max/Math.max(w,h));let W=w*scale0,H=h*scale0;let ox=left+(w-W)/2,oy=top+(h-H)/2;
  const cx=ox+W/2,cy=oy+H/2,r=targetNode.getBoundingClientRect(),tx=r.left+r.width/2,ty=r.top+r.height/2,dx=tx-cx,dy=ty-cy;
  Object.assign(wrap.style,{position:'fixed',left:ox+'px',top:oy+'px',width:W+'px',height:H+'px',zIndex:'2147483647',pointerEvents:'none',transformOrigin:'center center',filter:'drop-shadow(0 3px 5px #0b1118aa)'});
  wrap.append(item);(doc.fullscreenElement||doc.body).append(wrap);
  const duration=motion.matches?280:680,delay=motion.matches?index*24:index*62,finalScale=Math.min(.48,Math.max(.14,Math.min(r.width/W,r.height/H)*.78));
  const anim=wrap.animate([
   {transform:'translate(0px,0px) scale(1)',opacity:1,offset:0},
   {transform:'translate('+dx*.25+'px,'+(dy*.25-18)+'px) scale(.92)',opacity:1,offset:.29},
   {transform:'translate('+dx*.78+'px,'+(dy*.82-10)+'px) scale(.52)',opacity:1,offset:.79},
   {transform:'translate('+dx+'px,'+dy+'px) scale('+finalScale+')',opacity:.12,offset:1}
  ],{duration,delay,fill:'both',easing:'cubic-bezier(.30,.12,.32,1)'});
  const end=duration+delay;perKind.set(kind,{dest,end});
  anim.finished.catch(()=>{}).finally(()=>{
   if(wrap.isConnected){
    const p=wrap.getBoundingClientRect();
    doc.defaultView.dispatchEvent(new doc.defaultView.CustomEvent('eclissi:r80-reward-arrival',{detail:{kind,target:targetNode.id||kind,preview:!!meta.preview,x:p.left+p.width/2,y:p.top+p.height/2,targetX:tx,targetY:ty}}));
    wrap.remove();
   }
   if(targetNode.isConnected)targetNode.animate([{filter:'brightness(1)'},{filter:'brightness(1.42)'},{filter:'brightness(1)'}],{duration:280});
  });
 });
 // One landing cue per actual destination, correlated to its last arrival.
 for(const [kind,{dest,end}] of perKind)dest.doc.defaultView.setTimeout(()=>{if(dest.node.isConnected){const fx=dest.doc.defaultView.EclissiRewardFx||window.EclissiRewardFx;fx?.play('arrival',{kind})}},end);
}
const pendingDone=new WeakSet();
document.addEventListener('click',e=>{
 const button=e.target.closest?.('.finish-case,.f1-prize-footer .f1-done,.unseal footer button:not(.retry)');
 if(!button||button.disabled||pendingDone.has(button))return;
 const root=button.closest('.unboxing,.f1-sample,.f1-resources,.unseal');if(!root)return;
 const delivery=root.dataset.r80Delivery||'earned';
 if(delivery==='replay')return; // do not simulate storing already-collected rewards.
 const items=gather(root);if(!items.length)return;
 pendingDone.add(button);
 // Let existing native handler decide if receipt can finish (e.g. active flip
 // guard). Only the visually closed receipt can emit a flight.
 const committed=()=>!root.isConnected||root.hidden||root.closest('[hidden]')||getComputedStyle(root).display==='none';
 const until=performance.now()+1200;const check=()=>{if(committed())fly(items,{preview:delivery==='preview'});else if(performance.now()<until)setTimeout(check,40);else pendingDone.delete(button)};setTimeout(check,30);
},{capture:true,passive:true});

function landmark(root,selector='img,svg',meta={}){
 const nodes=Array.from(root?.querySelectorAll(selector)||[]);
 const items=nodes.map(n=>art(n,'inventory')).filter(Boolean);if(items.length){play('reveal',{count:items.length});fly(items,meta);return true}return false;
}
function pickup(node,kind='inventory'){const item=visualInside(node,kind);if(item){fly([item]);return true}return false;}
function towerFlight(){play('takeoff',{kind:'tower'});}
function towerArrival(){play('arrival',{kind:'tower'});}
function towerReveal(){play('reveal',{once:'tower'});}
window.addEventListener('eclissi:r74-inventory-arrival',towerArrival);

function sharingPreview(panel,city,i,done){
 const paths={fulmine:['../fulmine/centrale/modulo-crediti.webp','../fulmine/frammento/pacchetto.webp','../fulmine/centrale/modulo-risorsa.webp'],luce:['../campagna/centrali/luce/modulo-crediti-luce.webp','../campagna/prismi/pacchetto-luce.svg','../campagna/centrali/luce/modulo-energia-luce.webp']};
 const file=paths[city]?.[i];if(!file||!done)return;
 const icon=document.createElement('img');icon.src=new URL(file,script.src).href;icon.alt='';Object.assign(icon.style,{width:'min(28vw,112px)',height:'min(28vw,112px)',display:'block',objectFit:'contain',margin:'8px auto',filter:'drop-shadow(0 3px 4px #000a)'});
 panel.insertBefore(icon,done);icon.animate([{transform:'translateY(25px) scale(.5)',opacity:0},{transform:'translateY(0) scale(1)',opacity:1}],{duration:motion.matches?120:480});play('reveal');
 done.addEventListener('click',()=>{const item=art(icon,i===1?'assetto':'inventory');if(item)fly([item],{preview:true});},{capture:true,once:true});
}

window.EclissiRewardFx=Object.freeze({play,landmark,pickup,towerFlight,towerArrival,towerReveal,gather,fly,sharingPreview,chestOpen(kind){play('chest-open',{kind});return true}});
})();
