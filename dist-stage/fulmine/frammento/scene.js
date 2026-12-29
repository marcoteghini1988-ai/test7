(() => {
'use strict';
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const fxNames=['incastro','pavimento','pedana','baule'];
const cityAudio=on=>{if(on)root.dataset.salaFrammento='aperta';else delete root.dataset.salaFrammento;root.dispatchEvent(new Event('fulmine:presenza'));};
const ref=name=>new URL(name,base).href;
const publicArt=p=>new URL('../../assets/'+p,base).href;
const chamberSpecs=Object.freeze([
 {id:'sinistra',label:'Sala delle risorse',index:-1,prefix:'sin-'},
 {id:'centro',label:'Sala centrale',index:0,prefix:''},
 {id:'destra',label:'Sala delle riserve della Centrale',index:1,prefix:'des-'},
 {id:'quarta',label:'Sala del pacchetto speciale',index:2,prefix:'quarta-',geometry:{seated:[.50+.12*(216/433-.5),.427+.12*(1024/1536)*440/433*(212/440-.5),.12*176/433]}},
]);
const geometry={
 piece:[.742,.899,.085],socket:[.50,.427,.12],seated:[.50+(.12*(204/433-.5)),.427+(.12*1024/1536*440/433*(212/440-.5)),.12*112/433],pit:[.50,.775,.535,.096],
 lift:[.50,.849,.52],chest:[.50,.700,.42],display:[.50,.56,.67],
};
const mapRoom=(s,n)=>s.index===2&&['alloggio','frammento'].includes(n)?'quarta-'+n+'.webp':n==='sala'&&s.index!==0?'sala-'+s.id+'.webp':n+'.webp';
const preload=new Map(), sampleBytes=new Map();
for(const room of chamberSpecs.filter(s=>s.id!=='destra'))for(const name of ['sala','pozzo','frammento','alloggio','pedana','baule-chiuso','baule-aperto','scarica','bagliore','pacchetto']){
 const id=mapRoom(room,name);if(preload.has(id))continue;
 const im=new Image();im.decoding='async';im.src=ref(id);preload.set(id,im);
}
const download=name=>{
 if(!sampleBytes.has(name))sampleBytes.set(name,fetch(ref(name+'.ogg')).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
 return sampleBytes.get(name);
};
const foleyAllowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return true;}};
const create=(name,cls)=>Object.assign(document.createElement(name),{className:cls});
const label=(el,text)=>{el.setAttribute('aria-label',text);return el;};
const makeButton=(cls,text)=>{const b=label(create('button',cls),text);b.type='button';return b;};
const img=(src,cls)=>Object.assign(create('img',cls),{src,alt:'',decoding:'async',draggable:false});
const raster=(room,name,cls)=>img(ref(mapRoom(room,name)),cls);
const pct=x=>(x*100).toFixed(4)+'%';
/* R80: camera-specific electrical arcs. All coordinates refer to the 1024×1536
   existing room painting: exposed conductors/contacts, never a free-floating bolt. */
const r80Electrical=(()=>{
 const W=1024,H=1536;
 const mirror=pts=>pts.map(([x,y])=>[W-x,y]);
 const pipeL=[[365,444],[365,477],[365,491],[356,512],[343,525],[327,540],[320,555],[320,658],[320,678],[314,695],[302,705],[298,716],[298,738]];
 const pipeR=mirror(pipeL);
 const amber=[{a:[251,603],b:[284,604]},{a:[284,644],b:[312,642]},{a:[739,604],b:[770,603]},{a:[713,645],b:[740,645]}];
 const coilLeft=[546,583,621,659,697].map((y,i)=>[[260,y-3],[273,y+2],[298,y+5],[319,y+1],[328,y-3]]);
 const coilRight=coilLeft.map(mirror);
 const panelLeft=[{p:[[200,480],[226,498],[226,522],[202,509]]},{p:[[239,502],[260,515],[260,534],[239,525]]},
 {p:[[200,544],[226,557],[225,587],[201,578]]},{p:[[239,562],[259,571],[259,592],[238,584]]},
 {p:[[200,607],[226,616],[226,644],[201,638]]},{p:[[239,619],[260,624],[260,647],[238,642]]},
 {p:[[201,670],[226,675],[225,704],[201,700]]},{p:[[239,675],[259,678],[259,701],[238,701]]},
 {p:[[201,729],[225,728],[225,759],[201,760]]},{p:[[239,728],[258,728],[258,752],[239,756]]}];
 const panelRight=panelLeft.map(p=>({p:mirror(p.p)}));
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 // Rounded, single pulse with a very short soft onset and a longer fade.
 const envelope=p=>smooth(p/.12)*Math.pow(1-smooth((p-.27)/.73),1.25);
 const n=(seed,j)=>{let x=(Math.imul(seed+31,1664525)+Math.imul(j+71,1013904223))|0;x^=x>>>15;x=Math.imul(x,2246822519);return ((x>>>0)%10001)/10000};
 function trace(ctx,pts){ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);}
 function glow(ctx,x,y,r,alpha,blue=true){
  if(alpha<.005)return;
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,blue?'rgba(181,247,255,'+(.34*alpha)+')':'rgba(255,235,191,'+(.30*alpha)+')');
  g.addColorStop(.24,blue?'rgba(49,196,240,'+(.20*alpha)+')':'rgba(243,182,93,'+(.17*alpha)+')');
  g.addColorStop(1,'rgba(24,93,128,0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 function wire(ctx,pts,width,alpha){
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const [w,color,a] of [[width*6,'#257dca',.13],[width*3,'#27b7f5',.25],[width*1.6,'#65e6fc',.56],[width*.64,'#eaffff',.91]]){
   trace(ctx,pts);ctx.strokeStyle=color;ctx.globalAlpha=clamp(alpha*a);ctx.lineWidth=w;ctx.stroke();
  }
  ctx.globalAlpha=1;
 }
 function arc(ctx,a,b,alpha,seed,amp=4){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<2)return;
  const c=Math.max(2,Math.round(len/6)),pts=[a];
  for(let j=1;j<c;j++){const f=j/c,off=(n(seed,j)-.5)*amp*2*Math.sin(f*Math.PI);pts.push([a[0]+dx*f-dy/len*off,a[1]+dy*f+dx/len*off]);}
  pts.push(b);wire(ctx,pts,3,alpha);glow(ctx,a[0],a[1],20,alpha);glow(ctx,b[0],b[1],16,alpha);
  // One short fork from the conductor, not a random spark in the hall.
  if(len>18&&alpha>.45){const k=Math.max(1,Math.floor(c*.53)),m=pts[k];wire(ctx,[m,[m[0]+dx*.12-dy/len*6,m[1]+dy*.12+dx/len*6],[m[0]+dx*.23-dy/len*8,m[1]+dy*.23+dx/len*8]],1.3,alpha*.50);}
 }
 function along(pts,t){
  const ls=[0];for(let i=1;i<pts.length;i++){ls[i]=ls[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);}
  const at=clamp(t)*ls[ls.length-1];let i=1;while(i<pts.length-1&&ls[i]<at)i++;
  const f=(at-ls[i-1])/(ls[i]-ls[i-1]||1);return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f];
 }
 function pulse(ctx,pts,t,alpha,len=.24,width=4){
  if(alpha<.01)return;
  const start=Math.max(0,t-len),end=Math.min(1,t);if(end<=start)return;
  const path=Array.from({length:18},(_,i)=>along(pts,start+(end-start)*i/17));wire(ctx,path,width,alpha);
  const p=path[path.length-1];glow(ctx,p[0],p[1],25,alpha*.72);
 }
 function panel(ctx,p,alpha){
  if(alpha<.01)return;
  ctx.save();trace(ctx,[...p,p[0]]);ctx.clip();
  const x=p.reduce((a,t)=>a+t[0],0)/4,y=p.reduce((a,t)=>a+t[1],0)/4;
  const g=ctx.createRadialGradient(x,y,0,x,y,23);g.addColorStop(0,'rgba(151,235,255,'+(.42*alpha)+')');g.addColorStop(.5,'rgba(38,175,218,'+(.24*alpha)+')');g.addColorStop(1,'rgba(7,86,129,0)');
  ctx.fillStyle=g;ctx.fillRect(x-26,y-25,52,50);ctx.restore();
  wire(ctx,[p[0],p[1],p[2]],2.2,alpha*.48);
 }
 function draw(ctx,room,phase,intensity,seed,kind='ambient',reduce=false){
  ctx.clearRect(0,0,W,H);const a=envelope(phase)*intensity*(reduce?.42:1);
  if(a<.007)return;
  // Each room has a distinct, grounded electrical behavior.
  if(room===1){
   const f=Math.floor(seed%amber.length),first=amber[f],other=amber[(f+2)%amber.length];
   const q=reduce?seed:seed+Math.floor(phase*11);
   arc(ctx,first.a,first.b,a*.95,q,4);
   if(kind==='unlock'||phase>.32&&phase<.68)arc(ctx,other.a,other.b,a*.54,q+9,3);
  }else if(room===2){
   pulse(ctx,pipeL,phase*1.25,a*.95,.28,4.2);pulse(ctx,pipeR,(phase-.09)*1.25,a*.80,.27,4.2);
   if(phase>.35&&phase<.74){arc(ctx,[320,667],[330,672],a*.78,seed+Math.floor(phase*8),2.6);}
   if(kind==='unlock')arc(ctx,[704,667],[694,671],a*.76,seed+7,2.7);
  }else if(room===3){
   // Energy travels across the actual stacked glass coils, top to bottom.
   for(let i=0;i<5;i++){const u=Math.max(0,1-Math.abs(phase*6-i-.7)/1.1);if(u<=0)continue;
    const power=a*Math.pow(u,1.3);wire(ctx,coilLeft[i],3.7,power);wire(ctx,coilRight[i],3.7,power*.80);
    glow(ctx,295,coilLeft[i][2][1],43,power*.68);glow(ctx,729,coilRight[i][2][1],43,power*.60);
    if(u>.46){const side=(i+seed)%2?coilLeft:coilRight,sign=side===coilLeft?1:-1;const p=side[i][4],q=[p[0]+sign*9,p[1]+13];arc(ctx,p,q,power*.94,seed+i+Math.floor(phase*6),3.7);if(i<4){const r=side[i+1][4];arc(ctx,q,[r[0]+sign*4,r[1]-8],power*.72,seed+i+8,3.8);}}
   }
  }else if(room===4){
   // Reserves: actual side wall glass cells illuminate in pairs, plus pipe.
   for(let i=0;i<10;i++){const u=Math.max(0,1-Math.abs(phase*11-i-.5)/1.5);
    if(u>0){panel(ctx,panelLeft[i].p,a*u);panel(ctx,panelRight[i].p,a*u*.78);}
   }
   pulse(ctx,pipeL,phase*1.14,a*.58,.22,3.8);pulse(ctx,pipeR,(phase-.10)*1.17,a*.60,.23,3.8);
   const row=Math.max(0,Math.min(4,Math.floor(phase*5))),j=row*2,side=seed%2?panelLeft:panelRight;
   const p=side[j].p[1],q=side[j+1].p[0];arc(ctx,p,q,a*.92,seed+row+Math.floor(phase*5),3.3);
   if(phase>.64&&phase<.94)arc(ctx,[298,739],[309,744],a*.75,seed+7,2.4);
  }
  ctx.globalAlpha=1;
 }
 function mount(plate,world,room,getState,isActive,reduced,emit){
  const canvas=document.createElement('canvas');canvas.className='f1-r80-electrical';canvas.setAttribute('aria-hidden','true');
  // Fixed native scene coordinates; moderate backing-store size keeps scrolling smooth.
  canvas.width=640;canvas.height=960;plate.append(canvas);
  const ctx=canvas.getContext('2d',{alpha:true});ctx.setTransform(640/W,0,0,960/H,0,0);
  let live=false,timer=0,raf=0,seed=room*397,nextSeed=0,started=0,kind='ambient';
  const baseIntensity=[.79,.86,.92,.72][room-1],duration=[530,820,1030,900][room-1],delay=[4300,5600,6200,5000][room-1];
  function clear(){if(timer)clearTimeout(timer);timer=0;if(raf)cancelAnimationFrame(raf);raf=0;ctx.clearRect(0,0,W,H);delete world.dataset.r80Electric;delete world.dataset.r80Kind;}
  function visible(){return live&&!document.hidden&&isActive()&&!world.inert&&world.isConnected;}
  function blocked(){return ['innesto','scarica','apertura','salita','solleva'].includes(getState())||world.dataset.drag==='true'||world.querySelector('.f1-unbox,.f1-resources,.f1-sample')||world.closest?.('.f1-room')?.querySelector('.f1-inspect');}
  function schedule(ms=delay){if(timer)clearTimeout(timer);if(!live)return;timer=setTimeout(()=>{timer=0;if(!visible()||blocked()){schedule(1100);return;}begin('ambient');},ms);}
  function frame(now){
   if(!visible()||(kind==='ambient'&&blocked())){clear();if(live)schedule(1100);return;}
   if(!started){started=now;emit(room,clamp(kind==='unlock'?baseIntensity+.10:baseIntensity),kind);}
   const p=(now-started)/(kind==='unlock'?Math.min(duration,1100):duration);
   if(p>=1){clear();schedule(delay+(nextSeed%4)*420);return;}
   draw(ctx,room,p,kind==='unlock'?Math.min(1,baseIntensity+.10):baseIntensity,seed,kind,reduced);
   raf=requestAnimationFrame(frame);
  }
  function begin(next){
   clear();if(!visible()){if(live)schedule(1100);return;}kind=next;seed+=++nextSeed;started=0;world.dataset.r80Electric='active';world.dataset.r80Kind=next;raf=requestAnimationFrame(frame);
  }
  return {start(){if(live)return;live=true;schedule(1300+room*200);},stop(){live=false;clear();},quiet(){clear();},unlock(){begin('unlock');}};
 }
 return {mount,draw};
})();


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
function open({onClose,centralOnline,claimFourth,reservesClaimed}={}){
 const wallet=window.VolteraEconomia;
 const ledger=()=>window.frameElement?.fulmineRoomPrizes;
 const ownFragment=i=>i===2?hasFragment():wallet.commonFragments()>0;
 const hasFragment=()=>{try{return localStorage.getItem('eclissi.collaudo.fulmine.frammento-quarto.v1')==='trovato';}catch{return false;}};
 const rewardClaimed=spec=>spec.index===1?reservesClaimed?.()===true:
  ledger()?.claimed?.(spec.id)===true;
 const needs=spec=>spec.index===2?fourthGate():spec.index===1&&!centralOnline?.()?'Restaura la Centrale per avere i depositi delle risorse.':
  !ownFragment(spec.index)?'Non hai altri frammenti di Fulmine comune.':null;
 // The special pack only needs its own fragment; central restoration gates the reserve room.
 const fourthGate=()=>!hasFragment()?'Recupera il quarto frammento dalla botola della Stanza delle decisioni.':null;
 if(session?.isConnected)return false;
 // The stable indices/IDs still address their original economy, reward and art.
 // Layout is independent: reserves are the far-right room. Its index is present
 // in navigation, but the transition is blocked until the true restoration.
 const sequence=[-1,0,2,1];
 const reservesOpen=()=>centralOnline?.()===true;
 const visibleSpecs=sequence.map(id=>chamberSpecs.find(s=>s.index===id));
 const layoutIndex=id=>sequence.indexOf(id);

 const el=label(create('dialog','f1-room'),'Sale delle quattro serrature');
 let liberaHud=()=>{};
 const canvas=create('div','f1-stage');el.append(canvas);session=el;
 const status=create('p','f1-sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');el.append(status);
 const exit=makeButton('f1-return','Torna a Città Fulmine');exit.title='Torna a Città Fulmine';exit.innerHTML=doorSvg;el.append(exit);
 const arrows=[-1,1].map(n=>{const b=makeButton('f1-nav f1-nav-'+(n<0?'sin':'des'),n<0?'Sala a sinistra':'Sala a destra');b.innerHTML=arrowSvg(n);el.append(b);return {n,b};});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let actx=null,sources=new Set(),timeouts=new Set(),decoded=new Map(),ended=false,active=0,swipe=null,blocks=0;
 // R132: only this building, and only its actual common/special sockets.
 // The guide is a presentation layer: no wallet, prize, gate or navigation state changes.
 const guides=Object.freeze({
  centro:{name:'Malco',label:'Custode della serratura comune',quote:'Solo il frammento giusto può aprire questa serratura.',art:'common'},
  quarta:{name:'Nerea',label:'Custode della serratura speciale',quote:'Questo frammento è diverso dagli altri… chissà dove si nasconde.',art:'special'}
 });
 const guideKey='eclissi.collaudo.fulmine.guide-serrature.v1.';
 const guideSeen=new Set(),guideButtons=new Map();
 let guideCurrent=null;
 const guideMedia=matchMedia('(prefers-reduced-motion: reduce)');
 const guideArt=(art,still)=>new URL('../../campagna/lock-guides/r142/fulmine-'+(art==='common'?'comune':'speciale')+(still?'-still':'-inspect')+'.webp',base).href;
 // Keep an entire actor inside the visible cropped plate at any screen width.
 function fitGuide(b){const r=b.parentElement?.getBoundingClientRect(),world=b.closest('.f1-world'),offset=(world?.getBoundingClientRect().left||0)-(el.getBoundingClientRect().left||0);if(!r?.width||!r.height)return;const left=r.left-offset,half=r.height*.29*(356/650)/2,desired=left+r.width*(b.dataset.art==='common'?.26:.74),center=Math.min(innerWidth-9-half,Math.max(9+half,desired));b.style.left=((center-left)/r.width*100).toFixed(3)+'%';}
 function guideMotion(){for(const [id,b] of guideButtons){const img=b.querySelector('img.f1-r132-figure');if(!img)continue;const room=b.closest('.f1-world');if(!room?.inert)fitGuide(b);const still=guideMedia.matches||document.hidden||!el.open||!!room?.inert||[...el.querySelectorAll('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')].some(e=>e.getClientRects().length&&!e.closest('[hidden],[inert]'));const next=guideArt(b.dataset.art,still);if(img.src!==next)img.src=next;img.dataset.r142Pose=still?'study-still':'study-motion';}}
 const guideWatch=new MutationObserver(guideMotion);guideWatch.observe(el,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','data-fase','open']});guideMedia.addEventListener('change',guideMotion);document.addEventListener('visibilitychange',guideMotion);window.addEventListener('resize',guideMotion);el.addEventListener('transitionend',guideMotion);el.addEventListener('close',()=>{guideWatch.disconnect();guideMedia.removeEventListener('change',guideMotion);document.removeEventListener('visibilitychange',guideMotion);window.removeEventListener('resize',guideMotion);el.removeEventListener('transitionend',guideMotion);},{once:true});
 const guideLayer=create('div','vt-resident-layer f1-r132-guide-layer');guideLayer.dataset.r132LockGuide='1';el.append(guideLayer);
 const speech=label(create('section','vt-resident-speech f1-r132-speech'),'Dialogo del custode');speech.hidden=true;
 const portrait=create('span','vt-resident-portrait f1-r132-portrait');portrait.setAttribute('aria-hidden','true');
 const copy=create('div','vt-resident-copy'),name=create('h3',''),quote=create('p','');
 quote.setAttribute('aria-live','polite');
 const continueGuide=makeButton('vt-resident-next jade-key','Continua');continueGuide.textContent='Continua';
 copy.append(name,quote,continueGuide);speech.append(portrait,copy);guideLayer.append(speech);
 function hasSeen(id){if(guideSeen.has(id))return true;try{return localStorage.getItem(guideKey+id)==='1';}catch{return false;}}
 function rememberGuide(id){guideSeen.add(id);try{localStorage.setItem(guideKey+id,'1');}catch{}}
 function closeGuide(){if(guideCurrent)guideButtons.get(guideCurrent)?.setAttribute('aria-expanded','false');guideCurrent=null;speech.hidden=true;guideLayer.dataset.speaking='false';guideMotion();}
 function openGuide(id){
  const g=guides[id];if(!g)return;
  if(guideCurrent!==id)closeGuide();
  guideCurrent=id;name.textContent=g.name;quote.textContent=g.quote;
  portrait.dataset.art=g.art;speech.setAttribute('aria-label','Dialogo con '+g.name);
  guideButtons.get(id)?.setAttribute('aria-expanded','true');speech.hidden=false;guideLayer.dataset.speaking='true';rememberGuide(id);guideMotion();
 }
 continueGuide.addEventListener('click',()=>{const id=guideCurrent;closeGuide();guideButtons.get(id)?.focus({preventScroll:true});});
 function mountGuide(spec,plate,world){
  const g=guides[spec.id];if(!g)return;
  const b=makeButton('f1-r132-custode',g.label+' · Parla con '+g.name);b.title=g.name;b.dataset.art=g.art;b.setAttribute('aria-expanded','false');
  const figure=create('img','f1-r132-figure');figure.alt='';figure.draggable=false;figure.setAttribute('aria-hidden','true');b.style.left=g.art==='common'?'26%':'74%';b.style.top='61%';b.style.height='29%';b.style.aspectRatio='356/650';b.dataset.r166Facing=g.art==='special'?'left':'right';figure.style.transform=g.art==='special'?'scaleX(-1)':'none';figure.addEventListener('error',()=>{const fallback=create('span','f1-r132-figure');fallback.setAttribute('aria-hidden','true');figure.replaceWith(fallback);},{once:true});b.append(figure);plate.append(b);guideButtons.set(spec.id,b);guideMotion();for(const delay of [550,1100,1700])setTimeout(guideMotion,delay);
  b.addEventListener('click',()=>{
   if(active!==spec.index||world.inert||world.querySelector('.f1-unbox,.f1-resources,.f1-sample,.f1-inspect')||['innesto','scarica','apertura','salita','solleva'].includes(world.dataset.fase))return;
   if(guideCurrent===spec.id)closeGuide();else openGuide(spec.id);
  });
 }

 const announcing=text=>{status.textContent=text;};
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

 // R102 Original synchronous mechanical piston, exact visual interval.
 function playLift(which,duration){
  if(ended||which!==active||document.hidden||!foleyAllowed()||!actx||actx.state!=='running')return;
  try{
   const sr=actx.sampleRate,length=Math.ceil(sr*duration),buffer=actx.createBuffer(1,length,sr),pcm=buffer.getChannelData(0);
   let seed=87331,low=0,phase=0;
   const pulse=(p,tau)=>p>=0?Math.exp(-p/tau):0;
   for(let i=0;i<length;i++){
    const t=i/sr,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)|0;const white=(seed>>>0)/2147483648-1;low+=(white-low)*.12;
    phase+=2*Math.PI*(52+16*Math.sin(Math.PI*u))/sr;
    const motor=Math.min(1,u/.12)*Math.min(1,(1-u)/.16);
    const gear=Math.pow(Math.max(0,Math.sin(2*Math.PI*13*t)),10);
    const start=pulse(t,.05)*(Math.sin(2*Math.PI*121*t)+.44*Math.sin(2*Math.PI*341*t));
    const d=t-duration*.90,lock=pulse(d,.025)*(Math.sin(2*Math.PI*190*d)+.38*Math.sin(2*Math.PI*580*d));
    const end=Math.min(1,(1-u)/.035);
    pcm[i]=Math.max(-.9,Math.min(.9,end*(motor*(.21*Math.sin(phase)+.08*Math.sin(phase*2)+low*(.27+.34*gear))+.28*start+.29*lock)));
   }
   const source=actx.createBufferSource(),gain=actx.createGain();source.buffer=buffer;
   const stored=localStorage.getItem('eclissi_volume_sfx');const v=stored!==null&&Number.isFinite(Number(stored))?Math.max(0,Math.min(100,Number(stored)))/100:1;
   if(v<=0)return;gain.gain.value=.78*(window.__eclissiR90Output?1:v);
   source.connect(gain);gain.connect(actx.destination);sources.add(source);source.addEventListener('ended',()=>sources.delete(source),{once:true});source.start(actx.currentTime);
   el.dataset.r102LiftCount=String(1+Number(el.dataset.r102LiftCount||0));el.dataset.r102LiftSeconds=String(duration);
  }catch{}
 }
 function later(ms,fn){const t=setTimeout(()=>{timeouts.delete(t);if(!ended)fn();},ms);timeouts.add(t);}
 function roomView(spec){
  const g={...geometry,...spec.geometry};
  const world=label(create('section','f1-world'),spec.label),plate=create('div','f1-plate');
  world.dataset.sala=spec.id;world.style.setProperty('--position',layoutIndex(spec.index)-1);
  world.style.setProperty('--scene','url("'+ref(mapRoom(spec,'sala'))+'")');
  canvas.append(world);world.append(plate);plate.append(raster(spec,'sala','f1-sala'));
  const [hx,hy,hw,hh]=g.pit;
  const hole=raster(spec,'pozzo','f1-fixed f1-pozzo');position(hole,g.pit);plate.append(hole);
  const shutters=create('div','f1-shutter-window'), e=(key,value)=>shutters.style.setProperty(key,pct(value));
  e('--hole-x',hx);e('--hole-y',hy);e('--hole-rx',hw/2);e('--hole-ry',hh/2);
  for(const side of ['sin','des']){
    const leaf=create('div','f1-leaf f1-leaf-'+side);leaf.append(raster(spec,'sala','f1-leafart'));shutters.append(leaf);
  }
  plate.append(shutters);
  const crop=create('div','f1-lift-crop');
  // Fixed mask follows the illustrated nearest edge of the opening. The one
  // moving assembly is clipped by it: stand and chest never separate.
  const floorPoints=[[0,0],[1,0],[1,hy],[hx+hw/2,hy],[hx+hw*.46,hy+hh*.20],[hx+hw*.34,hy+hh*.37],[hx+hw*.17,hy+hh*.46],[hx,hy+hh*.50],[hx-hw*.17,hy+hh*.46],[hx-hw*.34,hy+hh*.37],[hx-hw*.46,hy+hh*.20],[hx-hw/2,hy],[0,hy]];
  crop.style.clipPath='polygon('+floorPoints.map(([x,y])=>pct(x)+' '+pct(y)).join(',')+')';
  const assembly=create('div','f1-assembly'),deck=create('div','f1-lift');position(deck,g.lift);
  deck.append(raster(spec,'pedana','f1-pedana'));assembly.append(deck);crop.append(assembly);plate.append(crop);
  const chest=makeButton('f1-object f1-baule','Apri il baule');position(chest,g.chest);chest.disabled=true;
  chest.append(raster(spec,'baule-chiuso','f1-chiuso'),raster(spec,'baule-aperto','f1-aperto'));assembly.append(chest);
  const seat=makeButton('f1-object f1-alloggio',spec.index===2?'Alloggio del frammento speciale a due punte':'Alloggio del frammento comune');position(seat,g.socket);
  seat.append(raster(spec,'alloggio','f1-supporto'));plate.append(seat);
  const piece=makeButton('f1-object f1-frammento',(spec.index===2?'Frammento speciale a due punte':'Frammento Fulmine comune')+'. Trascina fino all’alloggio o seleziona per collocarlo.');
  position(piece,g.piece);piece.append(raster(spec,'frammento','f1-cristallo'));plate.append(piece);if(!ownFragment(spec.index))piece.hidden=true;
  const strike=raster(spec,'scarica','f1-fixed f1-scarica');position(strike,[g.socket[0],g.socket[1],.43]);plate.append(strike);
  const halo=raster(spec,'bagliore','f1-fixed f1-bagliore');position(halo,[g.chest[0],g.chest[1]-.12,.50]);plate.append(halo);
  if(spec.id==='centro'){const cabinet=img(new URL('../residenti/arte/postazione-serrature.webp',base).href,'f1-r80-console');cabinet.setAttribute('aria-hidden','true');plate.append(cabinet);}
  mountGuide(spec,plate,world);
  const electric=r80Electrical.mount(plate,world,layoutIndex(spec.index)+1,()=>state,()=>!ended&&active===spec.index&&el.open,reduced,(room,intensity,kind)=>window.dispatchEvent(new CustomEvent('eclissi:lock-lightning',{detail:{room,intensity,kind}})));
  let state='inizio',held=null,armed=false,blockClickUntil=0,display=null;
  function set(val,text){state=val;world.dataset.fase=val;if(text&&active===spec.index)announcing(text);}
  function choose(on){
   armed=on;piece.setAttribute('aria-pressed',String(on));world.dataset.inMano=String(on);
   if(active===spec.index)announcing(on?'Frammento selezionato. Tocca l’alloggio sulla parete.':'Porta il frammento nell’alloggio sulla parete.');
  }
  function seatPiece(){
   if(state!=='inizio'||active!==spec.index)return;
   const reason=needs(spec);if(reason){announcing(reason);return;}
   if(!wallet.openLock(spec.id,spec.index===2?'speciale':'comune').ok){announcing('Questo frammento non è disponibile.');return;}
   if(guideCurrent===spec.id)closeGuide();
   unlockSound();position(piece,g.seated);choose(false);piece.disabled=seat.disabled=true;world.dataset.drag='false';
   electric.quiet();set('innesto','Il frammento Fulmine è nell’alloggio.');play(spec.index,'incastro');
   const scale=reduced?.52:1;
   later(235*scale,()=>{set('scarica');electric.unlock();});
   later(720*scale,()=>{set('apertura','Il portello nel pavimento si apre.');play(spec.index,'pavimento');});
   later(1560*scale,()=>{set('salita');playLift(spec.index,1.15*scale);});
   later(2710*scale,()=>{set('pronto','La pedana è salita. Il baule si può aprire.');chest.disabled=false;if(active===spec.index)chest.focus({preventScroll:true});});
  }
  const moveAt=e=>{const rect=plate.getBoundingClientRect();return {x:Math.min(.98,Math.max(.02,(e.clientX-rect.left)/rect.width)),y:Math.min(.98,Math.max(.02,(e.clientY-rect.top)/rect.height))};};
  const matching=p=>Math.hypot((p.x-g.socket[0])/1.16,p.y-g.socket[1])<.077;
  piece.addEventListener('pointerdown',e=>{
   if(state!=='inizio'||active!==spec.index||!e.isPrimary||e.button!==0)return;
   unlockSound();held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};piece.setPointerCapture(e.pointerId);
  });
  piece.addEventListener('pointermove',e=>{
   if(!held||held.id!==e.pointerId||state!=='inizio')return;
   if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<5)return;
   held.moved=true;world.dataset.drag='true';const p=moveAt(e);
   position(piece,[p.x,p.y,g.piece[2]]);world.dataset.vicino=String(matching(p));
  });
  function drop(e,cancel){
   if(!held||held.id!==e.pointerId)return;const moved=held.moved;held=null;world.dataset.drag='false';delete world.dataset.vicino;
   // Chromium may suppress click after touch pointer capture. A true short
   // release selects the fragment directly; suppress the matching synthetic click.
   if(!moved){if(!cancel){blockClickUntil=performance.now()+360;choose(!armed);if(armed&&document.activeElement===piece)seat.focus({preventScroll:true});}return;}
   blockClickUntil=performance.now()+360;const p=moveAt(e);
   if(!cancel&&matching(p)){seatPiece();return;}
   position(piece,g.piece);choose(false);
  }
  piece.addEventListener('pointerup',e=>drop(e,false));
  for(const name of ['pointercancel','lostpointercapture'])piece.addEventListener(name,e=>drop(e,true));
  piece.addEventListener('click',e=>{if(state==='inizio'&&(e.detail===0||performance.now()>=blockClickUntil)){unlockSound();choose(!armed);if(armed&&document.activeElement===piece)seat.focus({preventScroll:true});}});
  seat.addEventListener('click',()=>{if(state==='inizio'){const clue=needs(spec);if(clue){announcing(clue);el.querySelector('.f1-fragment-tip')?.remove();const tip=create('p','f1-fragment-tip');tip.setAttribute('role','alert');tip.textContent=clue;plate.append(tip);later(4200,()=>tip.remove());return;}if(armed)seatPiece();else{announcing('Seleziona prima il frammento di Fulmine.');piece.focus({preventScroll:true});}}});
  let receiving=false;
  async function grant(){
   if(receiving||ended||state!=='aperto'||(active!==spec.index&&spec.index!==2)||!wallet.lockOpen(spec.id))return null;
   receiving=true;
   try{if(spec.index===1){const r=claimFourth?.();return r?.ok?{...r,received:{central:30,resource:30}}:{ok:false};}return await ledger()?.claim(spec.id)||{ok:false};}
   catch{return {ok:false};}
   finally{receiving=false;}
  }
  function showRetry(fn){
   if(ended||world.querySelector('.f1-retry'))return;
   const retry=makeButton('jade-key f1-retry','Riprova consegna');retry.textContent='Riprova consegna';
   retry.addEventListener('click',()=>{retry.remove();void fn();});
   plate.append(retry);if(active===spec.index)retry.focus({preventScroll:true});
  }
  function officialFront(id,path,klass){
   const bridge=window.frameElement?.r197RewardFace;
   if(!bridge&&window.parent===window)return img(path,klass); // isolated direct-source preview only
   const host=create('div',klass);host.dataset.r197CardId=id;
   if(klass==='f1-card-front')Object.assign(host.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',transition:'transform 330ms cubic-bezier(.21,.82,.22,1), opacity 150ms ease',backfaceVisibility:'hidden',pointerEvents:'none',filter:'drop-shadow(0 3px 4px #000b)'});
   else Object.assign(host.style,{width:'min(76vw, 390px, 42dvh)',aspectRatio:'2/3',display:'block',maxHeight:'64dvh',filter:'drop-shadow(0 6px 14px #000b)'});
   if(!bridge?.mountFace(host,id)){host.dataset.r197NativeUnavailable='true';host.textContent='Grafica ufficiale non disponibile.';}
   return host;
  }
  let inspect=null;
  function hideInspect(){
   if(!inspect)return false;
   const source=inspect.source;inspect.el.remove();inspect=null;
   if(active===spec.index&&source.isConnected)source.focus({preventScroll:true});
   return true;
  }
  function showInspect({id,name,rarity,path},button){
   hideInspect();
   const panel=label(create('section','f1-inspect'),'Esamina · '+name);
   const full=officialFront(id,path,'f1-inspect-card');full.setAttribute('aria-label',name+' · '+rarity);
   const done=makeButton('jade-key f1-done','Fatto');done.textContent='Fatto';
   const close=e=>{if(e.type==='click'&&(e.currentTarget===done||e.target===panel))hideInspect();};
   panel.addEventListener('click',close);done.addEventListener('click',close);
   panel.append(full,done);el.append(panel);inspect={el:panel,source:button};done.focus({preventScroll:true});
  }
  function finishDelivered(){
   hideInspect();display?.remove();display=null;
   world.dataset.r196Claimed='true';chest.disabled=true;
   chest.setAttribute('aria-label','Baule aperto, premio raccolto');
   if(active===spec.index)announcing('Premio raccolto.');
  }
  function footer(r){
   const f=create('div','f1-prize-footer');
   const done=makeButton('jade-key f1-done','Fatto');done.textContent='Fatto';done.dataset.r80Manual='true';
   done.addEventListener('click',()=>{const receipt=display;if(!receipt||done.disabled)return;done.disabled=true;const fx=window.EclissiRewardFx;if(fx?.finishReceipt)fx.finishReceipt(receipt,finishDelivered);else finishDelivered();});
   f.append(done);return f;
  }
  function receiptResources(r){
   const p=r.received;
   display=label(create('section','f1-resources'),'Premi del baule');
   display.dataset.r80Delivery=r.already?'replay':((typeof preview!=='undefined'&&preview)||r.preview||/anteprima|preview/i.test(String(r.note||'')))?'preview':'earned';
   position(display,[.50,.50,.78]);
   const stack=create('ul','f1-loot');
   const labels=[
    ['Crediti Fulmine della Centrale',p.central,'central'],
    ['Energia Fulmine della Centrale',p.resource,'resource'],
    ['Riparazioni',p.repairs,'repair'],
    ['Crediti normali',p.credits,'normal'],
   ];
   for(const [i,[name,n,kind]] of labels.entries()){
    if(!n)continue;
    const li=create('li','f1-item'),figure=create('span','f1-loot-art'),value=create('strong','f1-amount'),caption=create('span','f1-loot-caption');
    li.dataset.kind=kind;li.style.setProperty('--stamp',i);figure.setAttribute('aria-hidden','true');
    if(kind==='resource')figure.append(img(new URL('../centrale/modulo-risorsa.webp',base).href,'f1-loot-icon'));
    if(kind==='central')figure.append(img(new URL('../centrale/modulo-crediti.webp',base).href,'f1-loot-icon'));
    if(kind==='repair'){
     // The repair gauge artwork is the exact HomePilotMark wrench-and-crystal glyph.
     figure.innerHTML='<svg viewBox="-16 -13 26 26" aria-hidden="true"><defs><linearGradient id="f1-filo-metal" x2=".95" y2=".7"><stop stop-color="#835735"/><stop offset=".23" stop-color="#f8dda0"/><stop offset=".49" stop-color="#b48149"/><stop offset=".7" stop-color="#fff0b0"/><stop offset="1" stop-color="#795031"/></linearGradient><linearGradient id="f1-filo-glass" x2=".2" y2="1"><stop stop-color="#b5ecda"/><stop offset=".42" stop-color="#529f94"/><stop offset=".68" stop-color="#24686a"/><stop offset="1" stop-color="#123335"/></linearGradient></defs><path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-5-3v-3z" fill="url(#f1-filo-metal)" stroke="#cead74" stroke-width=".55"/><path d="M-12-5v7m17-7v7M-9 10h11" fill="none" stroke="#553c29" stroke-width=".85"/><path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill="url(#f1-filo-glass)" stroke="#c9dbac" stroke-width=".66"/><path d="M-4-7v13m-4-8 4-2 4 2m-7 4 3 2 3-2" stroke="#daf6d5" stroke-width=".45" opacity=".72" fill="none"/></svg>';
    }
    // Exact normal credit ResourceGlyph from the official Helios wallet.
    if(kind==='normal')figure.innerHTML='<svg aria-hidden="true" viewBox="0 0 26 26"><path d="m3 12 4-6 12-2 5 4-3 8-13 3-5-3z" fill="#926635"/><path d="m3 11 4-6 12-2 5 4-4 7-12 3z" fill="#e8bf71"/><path d="m7 10 2-3 9-2 3 2-2 4-10 3z" fill="#70522e"/><path d="m17 7-5 1-2 3 5-1" fill="none" stroke="#ffe3a1" stroke-width="1.7"/><path d="m7 18 13-3 3-5" fill="none" stroke="#f8d796"/></svg>';
    value.textContent='+'+n;caption.textContent=name;li.append(figure,value,caption);stack.append(li);
   }
   const note=create('p','f1-receipt-note');note.textContent=r.already?'Già riscattati':'Premi ricevuti';
   display.append(stack,note,footer(r));plate.append(display);
  }
  function receiptCards(r){
   const cards=r.received?.cards;
   if(spec.index===2&&(!Array.isArray(cards)||cards.length!==7||new Set(cards.map(c=>c.id)).size!==7||cards.some(c=>!c.path))){announcing('Le sette carte non sono ancora disponibili. Riprova consegna.');showRetry(receive);return;}
   const single=cards.length===1;
   display=label(create('section','f1-sample'+(single?' f1-single-receipt':'')),single?'Carta del baule':'Sette carte Fulmine del pacchetto');
   display.dataset.r80Delivery=r.already?'replay':((typeof preview!=='undefined'&&preview)||r.preview||/anteprima|preview/i.test(String(r.note||'')))?'preview':'earned';
   position(display,[.50,.52,.79]);
   const mini=create('div','f1-card-grid'),caption=create('p','f1-sample-caption'),guide=create('p','f1-card-guide');
   caption.textContent=r.already?'Già riscattato':single?'Carta ricevuta':'7 carte ricevute';display.append(caption,mini,guide,footer(r));
   let count=single?1:0;
   function updateGuide(){guide.textContent=single?'Tocca la carta per esaminarla':count===r.received.cards.length?'Tocca una carta per esaminarla':'Tocca una carta coperta · '+count+'/'+r.received.cards.length;}
   updateGuide();
   for(const [i,{id,name,rarity,path}] of r.received.cards.entries()){
    const card=makeButton('f1-card',single?'Esamina · '+name+' · '+rarity:'Volta carta '+(i+1));card.dataset.rarity=rarity;card.dataset.girata=String(single);
    card.style.setProperty('--stamp',i);
    const front=officialFront(id,path,'f1-card-front');card.dataset.r197CardId=id;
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
   plate.append(display);
  }
  function showReceipt(r){
   if(spec.index<0||spec.index===1)receiptResources(r);else receiptCards(r);
  }
  async function receive(){
   const result=await grant();
   if(ended||display||!result)return;
   if(!result.ok){announcing('Premio non disponibile. Riprova consegna.');showRetry(receive);return;}
   if(spec.index===-1&&result.received?.credits){const saved=window.VolteraEconomia.creditNormal(result.received.credits,{transactionId:'treasure:left-normal'});if(!saved.ok){showRetry(receive);return;}}
   if(result.already){finishDelivered();return;}
   showReceipt(result);
   if(!display)return;
   if(active===spec.index){
    announcing(result.already?'Premio già ricevuto.':spec.index===0?'Carta ricevuta.':spec.index===2?'Sette carte ricevute. Tocca una carta per voltarla.':'Risorse ricevute.');
    (display.querySelector('button')||exit).focus({preventScroll:true});
   }
  }
  function revealFoil(onOpen=receive){
   const foil=makeButton('f1-object f1-pack','Apri il pacchetto Fulmine da sette carte');
   position(foil,[.50,g.chest[1]-.13,.19]);foil.append(raster(spec,'pacchetto','f1-foil'));plate.append(foil);
   const action=makeButton('jade-key f1-pack-action','Apri il pacchetto');
   action.textContent='Apri il pacchetto';position(action,[.50,g.chest[1]+.05]);plate.append(action);
   const openFoil=()=>{if(foil.disabled)return;unlockSound();if(!window.EclissiRewardFx)play(spec.index,'baule');foil.remove();action.remove();
    const box=label(create('section','f1-unbox unboxing'),'Apertura pacchetto Fulmine');box.dataset.stage='sealed';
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
     button.addEventListener('pointerdown',e=>{e.stopPropagation();if(!e.isPrimary||e.button!==0||drag||done)return;e.preventDefault();
      pack.dataset.grab='true';drag={id:e.pointerId,x:e.clientX,y:e.clientY,p:0,travel:seal?Math.min(83,Math.max(52,button.parentElement.offsetWidth*1.40)):Math.min(112,Math.max(64,pack.getBoundingClientRect().height*.48))};
      try{button.setPointerCapture(e.pointerId);}catch{}});
     function move(e,final=false){if(!drag||e.pointerId!==drag.id||done)return;e.preventDefault();
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=seal?dx:dy,cross=Math.abs(seal?dy:dx);
      if(!drag.axis&&Math.max(Math.abs(len),cross)>7)drag.axis=Math.abs(len)>cross?'along':'across';
      drag.p=drag.axis==='along'?Math.min(1,Math.max(0,len/Math.max(1,drag.travel))):0;
      pack.style.setProperty('--pull',drag.p);
      // Once the genuine directional gesture reaches its threshold, finish it
      // immediately: Fold/Chromium may lose the release when the cover moves.
      if(!final&&drag.p>=.66){drag=null;delete pack.dataset.grab;pack.style.removeProperty('--pull');complete();}}
     function end(e,cancel){if(!drag||e.pointerId!==drag.id)return;if(!cancel)move(e,true);
      const {p,x,y}=drag;drag=null;delete pack.dataset.grab;pack.style.removeProperty('--pull');
      const delta=Math.hypot(e.clientX-x,e.clientY-y);
      // A genuine short touch completes on release; Chromium can suppress the
      // subsequent synthetic click after pointer capture. Long/sideways and
      // cancelled gestures still require the native directional threshold.
      if(!cancel&&(p>=.66||delta<=8))complete();else if(cancel||delta>10)noClickUntil=performance.now()+360;}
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
   if(active===spec.index){announcing('Pacchetto Fulmine da sette carte. Apri il pacchetto.');action.focus({preventScroll:true});}
  }
  chest.addEventListener('click',()=>{
   if(state!=='pronto')return;
   unlockSound();chest.disabled=true;set('solleva','Il baule si apre.');if(!window.EclissiRewardFx?.chestOpen('fulmine'))play(spec.index,'baule');
   later(reduced?160:560,()=>{set('aperto','Baule aperto.');if(spec.index===2){window.EclissiRewardFx?.play('reveal');revealFoil();}else void receive();});
  });
  set('inizio');choose(false);
  if(rewardClaimed(spec)&&wallet.lockOpen(spec.id)){
   set('aperto');piece.hidden=true;seat.disabled=true;chest.disabled=true;
   world.dataset.r196Claimed='true';chest.setAttribute('aria-label','Baule aperto, premio raccolto');
  }
  else if(wallet.lockOpen(spec.id)){set('pronto');seat.disabled=true;chest.disabled=false;piece.hidden=false;piece.disabled=true;position(piece,g.seated);}
  function refreshKey(){if(state==='inizio')piece.hidden=!ownFragment(spec.index);}
  return {spec,world,piece,refreshKey,hideInspect,electric,get state(){return state;},cancelDrag(){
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
  closeGuide();
  const before=current();before?.hideInspect();before?.cancelDrag();before?.electric.stop();
  active=next;for(const r of rooms)r.refreshKey();
  const selected=rooms[pos];
  canvas.style.setProperty('--selected',pos-1);el.dataset.stanza=selected.spec.id;
  for(const r of rooms){
   const on=r===selected;r.world.inert=!on;r.world.setAttribute('aria-hidden',String(!on));if(!on)r.electric.stop();
  }
  for(const {n,b} of arrows){const dest=rooms[pos+n];b.hidden=!dest;if(dest)b.setAttribute('aria-label','Vai a '+dest.spec.label.toLowerCase());}

  selected.electric.start();announcing(selected.spec.label+'. '+(selected.state==='inizio'?'Porta il frammento nell’incavo.':''));
  if(guides[selected.spec.id]&&!hasSeen(selected.spec.id))openGuide(selected.spec.id);
 }
 for(const {n,b} of arrows)b.addEventListener('click',()=>{move(n);if(b.hidden)exit.focus({preventScroll:true});});
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button,.f1-unbox'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
 });
 function endPan(e,cancel=false){
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
  if(!cancel&&Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.25){
   move(dx<0?1:-1);blocks=performance.now()+350;
  }
 }
 canvas.addEventListener('pointerup',e=>endPan(e));canvas.addEventListener('pointercancel',e=>endPan(e,true));
 canvas.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<blocks&&!e.target.closest?.('.f1-return')){e.preventDefault();e.stopPropagation();}},true);
 exit.addEventListener('click',()=>el.close());
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&guideCurrent){e.preventDefault();e.stopPropagation();closeGuide();return;}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const warning=el.querySelector('.f1-fourth-warning');if(warning){warning.remove();arrows[1].b.focus();}else if(!current().hideInspect())el.close();}
  if(e.target.closest?.('.seal-pull,.tray-pull'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();move(e.key==='ArrowRight'?1:-1);}
 },true);
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('close',()=>{
  if(ended)return;ended=true;for(const r of rooms)r.electric.stop();for(const t of timeouts)clearTimeout(t);timeouts.clear();
  for(const s of sources){try{s.stop();}catch{}}
  if(actx&&actx.state!=='closed')void actx.close().catch(()=>{});
  liberaHud();session=null;el.remove();cityAudio(false);onClose?.();
 },{once:true});
 show(0);for(const n of fxNames)void download(n);
 document.body.append(el);el.showModal();liberaHud=attachRoomHud(el,'quattro-serrature');cityAudio(true);exit.focus({preventScroll:true});return true;
}
window.FulmineFrammento=Object.freeze({open});
})();

/* R80 reward hook */


