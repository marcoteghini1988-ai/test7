/* R134 + r147-luce-aisle: stage-only regional plant technicians. Same whole-body R79/R80
   native motion captures as Voltèra; localized original appearance, no
   skeletal cutouts or frame stretching. Economy remains native. */
const base=new URL('./r134-crew/',import.meta.url);
const meta=await fetch(new URL('motion.json',base)).then(r=>{if(!r.ok)throw Error('Registro movimenti della centrale');return r.json()});
const RIG={
 acqua:['mira','ennio'],luce:['ennio','mira'],ombra:['mira','ennio'],metallo:['ennio','mira'],ghiaccio:['ennio','mira'],vento:['mira','ennio'],fuoco:['ennio','mira'],terra:['mira','ennio'],gravita:['ennio','mira']
};
// Hand/feet sites measured against the actual painted room registration.
// x coordinates identify existing valves, lower frames and control housings.
// For raised work platforms, the exact painted rail strips remain foreground.
const P={
 acqua:{
  crediti:{x:[.322,.478,.638,.791],floor:.646,control:.548,wide:{x:[.322,.478,.638,.791],floor:.741,control:.645},role:'valvole delle vasche'},
  energia:{x:[.153,.392,.627,.861],floor:.731,control:.638,wide:{x:[.148,.395,.637,.863],floor:.827,control:.751},role:'chiuse e telaio dei canali'}},
 ombra:{
  crediti:{x:[.198,.404,.608,.81],floor:.704,control:.614,role:'regolatori delle celle schermate'},
  energia:{x:[.234,.412,.591,.769],floor:.709,control:.612,role:'alimentatori schermati'}},
 metallo:{
  crediti:{x:[.205,.414,.622,.828],floor:.664,control:.594,rail:[[.055,.893,.627,.633],[.055,.893,.646,.651],[.055,.893,.658,.664]],role:'comandi della colata'},
  energia:{x:[.205,.410,.609,.812],floor:.792,control:.700,role:'recupero termico e flange'}},
 ghiaccio:{
  crediti:{x:[.193,.403,.608,.818],floor:.733,control:.635,role:'ventole e condensatori'},
  energia:{x:[.192,.400,.609,.816],floor:.672,control:.601,rail:[[.065,.925,.629,.635],[.065,.925,.647,.652],[.065,.925,.664,.670]],role:'scambiatori sul camminamento'}},
 vento:{
  crediti:{x:[.189,.401,.611,.82],floor:.724,control:.637,role:'regolatori della pressione'},
  energia:{x:[.188,.405,.620,.828],floor:.621,control:.546,rail:[[.065,.925,.578,.584],[.065,.925,.596,.602],[.065,.925,.613,.621]],role:'telai esterni delle turbine'}},
 fuoco:{
  crediti:{x:[.209,.405,.603,.798],floor:.735,control:.643,role:'valvole dei crogioli'},
  energia:{x:[.190,.401,.610,.820],floor:.672,control:.596,rail:[[.065,.925,.626,.632],[.065,.925,.645,.650],[.065,.925,.663,.670]],role:'condotti termici sul camminamento'}},
 terra:{
  crediti:{x:[.188,.401,.606,.817],floor:.686,control:.608,rail:[[.073,.920,.644,.649],[.073,.920,.663,.668],[.073,.920,.679,.685]],role:'telai delle vene minerali'},
  energia:{x:[.175,.396,.615,.834],floor:.731,control:.637,role:'valvole geotermiche'}},
 gravita:{
  crediti:{x:[.211,.405,.605,.800],floor:.662,control:.589,rail:[[.068,.92,.602,.609],[.068,.92,.624,.629],[.068,.92,.651,.659]],role:'regolatori dei contrappesi'},
  energia:{x:[.162,.385,.611,.836],floor:.700,control:.628,rail:[[.065,.93,.645,.652],[.065,.93,.666,.672],[.065,.93,.692,.699]],role:'camere di massa sospesa'}},
 luce:{
  crediti:{role:'cartucce ottiche e collettori'},
  energia:{role:'incastri dei prismi e circuito luminoso'}}
};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t;
// R147: prime both whole-body entrance poses while the exterior is on screen.
// The Luce panels stay painted even when outside the viewport during a swipe.
const luceWarmPages=new Map();
function makePage(url){
 const img=new Image(),entry={img,ready:false,failed:false,used:performance.now()};
 img.src=url.href;
 entry.done=img.decode().then(()=>{entry.ready=true;return true},()=>{entry.failed=true;return false});
 return entry;
}
export async function prepareLuceCrews(){
 const art=new URL('../r143-luce/art/',base);
 const entries=['crediti','energia'].map(id=>{
  const key='luce-'+id+'-0';let e=luceWarmPages.get(key);
  if(!e||e.failed){e=makePage(new URL(key+'.webp',art));luceWarmPages.set(key,e);}
  return e;
 });
 return (await Promise.all(entries.map(e=>e.done))).every(Boolean);
}
const style=document.querySelector('[data-r134-central-style]')||document.createElement('style');
style.dataset.r134CentralStyle='1';
style.textContent=`
.cdt-pane:has(.r134-crew-layer[data-r134-ready=true]) .r7-deposito-operator,.cdt-pane:has(.r134-crew-layer[data-r134-ready=true]) .r7-foundry-npc{display:none!important}\n.r134-crew-layer{position:absolute;inset:0;pointer-events:none;z-index:5;isolation:isolate;overflow:hidden}
.r134-central-worker{position:absolute;left:var(--worker-x);top:var(--worker-y);height:var(--worker-h);width:auto;aspect-ratio:192/230;transform:translate(-50%,-100%);pointer-events:none}
.r134-central-worker canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
.r134-central-shadow{position:absolute;left:var(--worker-x);top:var(--worker-y);height:calc(var(--worker-h)*.065);width:calc(var(--worker-h)*.47);transform:translate(-50%,-52%);background:radial-gradient(ellipse,#151310a0 0%,#17130e55 45%,transparent 73%);filter:blur(.5px)}
.r134-crew-layer[data-city=ombra] canvas{filter:brightness(.80) saturate(.88) drop-shadow(0 1px 1px #08080b90)}
.r134-crew-layer[data-city=gravita] canvas{filter:brightness(.88) saturate(.93) drop-shadow(0 1px 1px #100a1390)}
.r134-crew-layer[data-city=acqua] canvas{filter:brightness(.94) saturate(.94) drop-shadow(0 1px 1px #07131780)}
.r134-crew-layer[data-city=fuoco] canvas{filter:sepia(.14) brightness(.93) drop-shadow(0 1px 1px #21130b85)}
.r134-crew-layer[data-city=terra] canvas{filter:sepia(.09) brightness(.95) drop-shadow(0 1px 1px #23190c88)}
.r134-crew-layer[data-city=luce] canvas{filter:sepia(.08) brightness(1.02) drop-shadow(0 1px 1px #24170b85)}
.r134-crew-layer[data-city=ghiaccio] canvas{filter:brightness(.99) saturate(.93) drop-shadow(0 1px 1px #10212d88)}
.r134-rail-strip{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:2}
.r134-central-worker,.r134-central-shadow{z-index:1}
.luce-plant .luce-operatore{display:none!important}
/* The animated canvas has its native 192:230 ratio at every frame. No
   scale/transform interpolation (or inherited transition) alters anatomy. */
.luce-plant .r134-central-worker,.luce-plant .r134-central-worker canvas{transition:none!important;animation:none!important}
.luce-plant .r134-central-worker canvas{object-fit:contain;transform:none!important}
.luce-plant .r134-crew-layer:not([data-r134-ready=true]) .r134-central-shadow{visibility:hidden}
`;
if(!style.isConnected)document.head.append(style);
function profile(slug,id,pane){
 let p=P[slug]?.[id];if(!p)return null;
 if(slug==='acqua'&&pane.clientWidth/pane.clientHeight>0.75&&p.wide)return {...p,...p.wide};
 return p;
}
function createCrew(dialog,pane,slug,id,pageCache,disposeList){
 const rig=RIG[slug]?.[id==='crediti'?0:1],motion=meta.rigs[rig];
 if(!motion)return null;
 const register=pane.querySelector('.cdt-shadow-register,.cdt-foundry-register,.cdt-element-register,.cdt-hyd-picture,.luce-superficie')||pane;
 const roomImg=pane.querySelector('.cdt-paint,.luce-paint');
 const layer=document.createElement('div');layer.className='r134-crew-layer';layer.dataset.city=slug;layer.dataset.station=id;layer.dataset.rig=rig;layer.setAttribute('aria-hidden','true');
 const shadow=document.createElement('span');shadow.className='r134-central-shadow';
 const worker=document.createElement('div');worker.className='r134-central-worker';
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=230;canvas.setAttribute('aria-hidden','true');worker.append(canvas);layer.append(shadow,worker);register.append(layer);
 const ctx=canvas.getContext('2d',{alpha:true});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const local=slug+'-'+id;
 // R143 Luce-only whole-body native material frames, no transferred neutral limb textures.
 const artBase=slug==='luce'?new URL('../r143-luce/',base):base;if(slug==='luce')layer.dataset.r143Art='native-whole-pose';
 let dead=false,raf=0,previous=0,frameDebt=0,route=[],segment=null,mode='deposito',build=null,activeLevel=-1,p=null,facing=3,gaitDistance=0,pendingPhase=0,fromTurn=false,lastClip='',lastFrame=-1,lastActive=false,railKey='',geometryKey='',pendingBuild=null,entryPending=slug==='luce';
 function page(n){
  const key=local+'-'+n;let e=pageCache.get(key);
  if(!e){
   e=slug==='luce'&&n===0?luceWarmPages.get(key):null;
   if(!e||e.failed)e=makePage(new URL('art/'+key+'.webp',artBase));
   pageCache.set(key,e);
   e.done.then(ok=>{if(!ok)layer.dataset.r134AssetError=key;});
  }
  e.used=performance.now();
  // The actual scene uses only two people; cache an active and upcoming
  // page plus one warmed page, and evict decoded inactive atlases.
  while(pageCache.size>4){const old=[...pageCache.entries()].filter(([k,v])=>k!==key&&(v.ready||v.failed)).sort((a,b)=>a[1].used-b[1].used)[0];if(!old)break;pageCache.delete(old[0]);}
  return e;
 }
 function frameRef(name,i){
  const clip=motion.clips[name];if(!clip)return null;
  const n=clip.offset+clamp(Math.floor(i),0,clip.count-1),pageId=Math.floor(n/meta.pageFrames),localIndex=n%meta.pageFrames;
  return {pageId,localIndex,entry:page(pageId),clip};
 }
 function prewarm(name,i=0){const r=frameRef(name,i);if(r&&r.localIndex>meta.pageFrames-12&&motion.clips[name].offset+motion.clips[name].count>(r.pageId+1)*meta.pageFrames)page(r.pageId+1);}
 function handTip(kind){
  const pts=kind==='tool'?motion.contacts.tool.bolts:motion.contacts.work.track;
  return [pts.reduce((a,x)=>a+x[0],0)/pts.length,pts.reduce((a,x)=>a+x[1],0)/pts.length];
 }
 function dimensions(){
  const r=register.getBoundingClientRect(),v=pane.getBoundingClientRect();
  return {r,v,width:r.width,height:r.height};
 }
 function geo(slot,kind='work'){
  const dim=dimensions(),pr=profile(slug,id,pane);if(!pr||!dim.width||!dim.height)return null;
  const {r,v,width:W,height:H}=dim,tip=handTip(kind),workTip=handTip('work');
  let foot,control,x,h;
  if(slug==='luce'){
   const slots=[...pane.querySelectorAll('.luce-vano')],q=slots[slot]?.getBoundingClientRect();
   if(!q||!q.width)return null;
   // The genuine module footing is used. On Fold the portrait surface is
   // taller than the viewport, so approach its reachable upper side while
   // preserving a visible dry floor and the actual console.
   const console=dialog.querySelector('.cgc-meter')?.getBoundingClientRect();
   const limit=console?.height?(console.top-r.top-6)/H:(v.bottom-r.top-18)/H;
   // On the wider Fold the native portrait is taller than the viewport.
   // Keep the entire physical rack on the dry foreground in front of the
   // collector, rather than allowing the HUD to cover the four modules.
   const rack=pane.querySelector('.luce-moduli'),original=matchMedia('(max-aspect-ratio:1/1)').matches?.64:.61;
   if(rack){const top=Math.min(original,Math.max(.43,limit-.036));rack.style.top=top*100+'%';}
   const actual=slots[slot]?.getBoundingClientRect()||q;
   h=clamp(H*.128,92,150)/H;
   foot=clamp((actual.bottom-r.top)/H+.012,.43,Math.min(.665,Math.max(.43,limit)));
   control=foot-h*(1-workTip[1]/192);
   const upper=(actual.top-r.top)/H,lower=(actual.bottom-r.top)/H;
   if(control<upper+.04){control=upper+.04;foot=Math.min(limit,control+h*(1-workTip[1]/192));}
   if(control>lower-.02)control=lower-.02;
   x=(actual.left+actual.width*.48-r.left)/W;
  }else{
   foot=pr.floor;control=pr.control;x=pr.x[slot];
   h=clamp((foot-control)/(1-workTip[1]/192),.096,.165);
  }
  if(!Number.isFinite(x)||!Number.isFinite(foot)||!Number.isFinite(h))return null;
  const cow=h*H*(192/230)/W;
  const tx=x,ty=kind==='tool'?foot-h*(1-tip[1]/192):control;
  let px=tx-(tip[0]/160-.5)*cow;
  const left=(v.left-r.left)/W+.037,right=(v.right-r.left)/W-.037;
  px=clamp(px,Math.max(.045,left),Math.min(.955,right));
  return {x:px,y:foot,h,tx,ty,slot,kind,role:pr.role,zone:pr.rail?'passerella':'pavimento'};
 }
 // R147 Luce aisle: start on the painted dry paving to the side of
 // the modules, rather than materialising on top of the selected machine.
 function entrySite(target){
  if(slug!=='luce')return target;
  const {r,v,width:W,height:H}=dimensions();
  const margin=Math.max(.026,target.h*H*(192/230)*.29/W);
  const left=clamp((v.left-r.left)/W+margin,.035,.94),right=clamp((v.right-r.left)/W-margin,.06,.965);
  const x=id==='crediti'?left:right;
  return {...target,x,slot:-1,kind:'idle',zone:'corridoio laterale'};
 }
 function installRail(){
  const pr=profile(slug,id,pane),strips=pr?.rail||[],src=roomImg?.currentSrc||roomImg?.src,key=src+JSON.stringify(strips);
  if(key===railKey)return;railKey=key;layer.querySelectorAll('.r134-rail-strip').forEach(n=>n.remove());
  if(!src)return;
  for(const [x0,x1,y0,y1] of strips){
   const im=new Image();im.src=src;im.alt='';im.draggable=false;im.className='r134-rail-strip';
   im.style.clipPath='inset('+y0*100+'% '+(1-x1)*100+'% '+(1-y1)*100+'% '+x0*100+'%)';layer.append(im);
  }
 }
 function level(){return clamp(Number(pane.dataset.r134Level)||0,0,4)}
 function desiredBuild(){return pane.dataset.r134Build!==''&&pane.dataset.r134Build!==undefined?clamp(Number(pane.dataset.r134Build),0,3):null}
 const enabled=()=>!dead&&dialog.open&&!document.hidden&&pane.dataset.r134Current==='true';
 const paused=()=>!!document.querySelector('dialog.stage-prism-compact[open]')||dialog.querySelector('[data-vt-resident-dialogue][open]');
 function move(to){return {kind:'walk',to}}
 function action(kind,to,duration){return {kind,to,duration}}
 function heading(to){if(!p||Math.abs(to.x-p.x)<.001)return facing;return to.x>p.x?6:2;}
 function normalPlan(){
  build=null;mode=level()>0?'deposito':'attesa';
  const lv=Math.max(1,level()),slot=p?.slot>=0&&p.slot<lv?p.slot:0,target=geo(slot);
  if(!target)return;
  if(!p)p=entrySite(target);
  const toward=geo(lv>1?(slot+1)%lv:3);const destination=toward||target;
  const visit=lv>1?destination:{...destination,slot:-1,kind:'idle'};
  const steps=[move(target),action(level()>0?'work':'idle',target,level()>0?undefined:2200),move(visit),action(lv>1?'work':'idle',visit,lv>1?undefined:1200),move(target),action('idle',target,400)];
  if(slug==='luce'&&entryPending){
   layer.dataset.r147Entry='aisle';
   steps.unshift({...action('idle',p,480),heading:facing});
  }
  route=steps;segment=null;
 }
 function buildPlan(slot){
  const target=geo(slot,'tool');if(!target)return;
  if(!p)p=entrySite(target);build=slot;mode='costruzione';
  route=[move(target),action('tool',target),action('idle',target,500)];
  if(slug==='luce'&&entryPending)route.unshift({...action('idle',p,480),heading:facing});
  segment=null;
 }
 function sequence(){
  const currentBuild=desiredBuild();
  if(currentBuild!==null)buildPlan(currentBuild);
  else normalPlan();
  activeLevel=level();pendingBuild=null;
 }
 function distance(a,b){const {width,height}=dimensions();return Math.hypot((b.x-a.x)*width,(b.y-a.y)*height)}
 function turn(desired,next){
  if(slug==='luce'){
   // Match the END of each recorded turn to its actual facing, using the
   // intact original cels. The old yaw cutoff could land Mira facing front
   // before a jump to rear-view work. Reverse the same measured sequence
   // for the return turn; left/right reversals pass through facing 3.
   if(facing!==3&&desired!==3)desired=3;
   const side=facing===3?desired:facing,reverse=facing!==3;
   const name=side===2?'turn-minus-3':'turn-plus-3';
   const cut=side===2?5:rig==='mira'?12:13;
   route.unshift(next);
   segment={kind:'turn',name,desired,cut,reverse,duration:Math.max(300,Math.round(cut*65)),age:0,startPhase:0,from:{...p},to:{...p}};
   return true;
  }
  let delta=((desired-facing+12)%8)-4;if(delta===-4)delta=4;
  const name='turn-'+(delta>0?'plus':'minus')+'-'+facing,m=motion.clips[name];
  if(!m){facing=desired;return false;}
  const goal=Math.abs(delta)*45;let cut=m.yaw.findIndex(y=>y>=goal-1.8);if(cut<0)cut=m.count-1;
  cut=Math.max(3,cut);route.unshift(next);
  segment={kind:'turn',name,desired,cut,duration:Math.max(300,Math.round(m.duration*1000*cut/(m.count-1))),age:0,startPhase:m.startPhase?.[cut]||0,from:{...p},to:{...p}};
  return true;
 }
 function next(){
  if(!route.length)sequence();
  if(!route.length||!p)return;
  let n=route.shift(),to=n.to||p;
  if(n.kind==='walk'&&distance(p,to)<1.6){p={...to};return next();}
  const desired=n.heading??(n.kind==='walk'?heading(to):3);
  if(desired!==facing&&turn(desired,n))return;
  const kind=n.kind,name=kind==='walk'?'walk-'+facing:kind==='idle'?'idle-'+facing:kind;
  const clip=motion.clips[name];if(!clip)return;
  let duration=n.duration||clip.duration*1000;
  if(kind==='walk'){
    const a=dimensions(),stridePx=motion.stride/384*(p.h*a.height);
    duration=Math.max(480,distance(p,to)/Math.max(1,stridePx)*1200);
    gaitDistance=pendingPhase*motion.stride;pendingPhase=0;
  }
  segment={kind,name,from:{...p},to:{...to},age:0,duration,fromTurn,stopBin:null,startBin:null};fromTurn=false;
 }
 const ease=(t,s)=>{if(s.kind!=='walk')return t;const a=.12,b=.12,v=1/(1-(a+b)/2);if(t<a)return v*t*t/(2*a);if(t>1-b)return 1-v*(1-t)*(1-t)/(2*b);return v*(t-a/2);};
 const gaitBin=d=>(Math.round((((d/motion.stride)%1+1)%1)*16)+16)%16;
 function frameFor(seg,age,travel){
  const m=motion.clips[seg.name],t=clamp(age/seg.duration,0,.999);
  if(seg.kind==='turn'){
   const i=Math.min(seg.cut,Math.floor(t*(seg.cut+1)));
   return {name:seg.name,index:seg.reverse?seg.cut-i:i};
  }
  if(seg.kind==='walk'){
   const phase=((travel/motion.stride)%1+1)%1,window=Math.min(145,seg.duration*.27),stopName='stop-'+facing;
   if(!seg.fromTurn&&age<=window){
    if(seg.startBin===null)seg.startBin=gaitBin(travel);
    return {name:stopName,index:seg.startBin*4+3-Math.min(3,Math.floor(age/Math.max(1,window)*4))};
   }
   if(age>=seg.duration-window){
    if(seg.stopBin===null)seg.stopBin=gaitBin(travel);
    return {name:stopName,index:seg.stopBin*4+Math.min(3,Math.floor(clamp((age-(seg.duration-window))/Math.max(1,window),0,.999)*4))};
   }
   return {name:seg.name,index:Math.min(m.count-1,Math.floor(phase*m.count))};
  }
  if(seg.kind==='idle')return {name:seg.name,index:Math.floor((age% (m.duration*1000))/(m.duration*1000)*m.count)};
  return {name:seg.name,index:Math.min(m.count-1,Math.floor(t*m.count))};
 }
 function paint(name,i,loc,task){
  const r=frameRef(name,i);if(!r?.entry.ready)return false;
  const im=r.entry.img,k=r.localIndex;
  if(name!==lastClip||i!==lastFrame){
   let dx=0,dy=0;
   // Match original feet at the two endpoint poses. No limb or body
   // scaling: every cel is translated together, at native pixel size.
   if(slug==='luce'&&/^turn-(?:minus|plus)-3$/.test(name)){
    const left=name==='turn-minus-3',cut=left?5:rig==='mira'?12:13;
    const delta=rig==='mira'?(left?[-9,3]:[17,2]):(left?[-4,3]:[3,3]);
    const f=clamp(i/cut,0,1),t=f*f*(3-2*f);
    dx=Math.round(delta[0]*t);dy=Math.round(delta[1]*t);
   }
   ctx.clearRect(0,0,192,230);
   ctx.drawImage(im,(k%meta.columns)*192,Math.floor(k/meta.columns)*230,192,230,dx,dy,192,230);
   lastClip=name;lastFrame=i;
  }
  for(const node of [worker,shadow]){
   node.style.setProperty('--worker-x',loc.x*100+'%');node.style.setProperty('--worker-y',loc.y*100+'%');node.style.setProperty('--worker-h',loc.h*100+'%');
  }
  layer.dataset.r134Ready='true';layer.dataset.r134Frame=name+':'+i;layer.dataset.r134Task=task;layer.dataset.r134Mode=mode;layer.dataset.r134Facing=String(facing);layer.dataset.r134X=loc.x.toFixed(5);layer.dataset.r134Y=loc.y.toFixed(5);layer.dataset.r134Height=loc.h.toFixed(5);layer.dataset.r134Zone=loc.zone;layer.dataset.r134Station=String(loc.slot);layer.dataset.r134Role=loc.role;
  const contact=motion.contacts[name],tip=motion.tips[name]?.[i];
  if(contact&&tip&&i>=contact.first&&i<=contact.last&&loc.slot>=0){
    const d=dimensions(),w=loc.h*d.height*(192/230);
    const hx=loc.x+(tip[0]/160-.5)*w/d.width,hy=loc.y-loc.h*(1-tip[1]/192);
    const gap=Math.hypot((hx-loc.tx)*d.width,(hy-loc.ty)*d.height);
    layer.dataset.r134HandX=hx.toFixed(5);layer.dataset.r134HandY=hy.toFixed(5);layer.dataset.r134ContactGap=gap.toFixed(2);
    layer.dataset.r134Contact=name==='tool'?'fissaggio':'controllo';
  }else {delete layer.dataset.r134Contact;delete layer.dataset.r134ContactGap;}
  prewarm(name,i);
  return true;
 }
 function schedule(){if(!raf&&!dead)raf=requestAnimationFrame(tick)}
 function tick(ts){
  raf=0;if(dead||!dialog.isConnected)return;
  const on=enabled(),mountedLuce=slug==='luce'&&dialog.open&&!document.hidden;
  layer.hidden=!on&&!mountedLuce;
  // Prepaint the second room while it is off-screen (not yet moving) so
  // the technician is present as the camera slides across; never re-spawn.
  if(mountedLuce&&!p){
   const b=desiredBuild(),target=geo(b??0,b!==null?'tool':'work');
   if(target){
    p=entrySite(target);facing=id==='crediti'?6:2;mode=level()>0?'deposito':'attesa';
    layer.dataset.r147Entry='aisle';paint('idle-'+facing,0,p,'idle');sequence();
   }
  }
  if(!on){
   if(mountedLuce&&p&&!lastClip)paint('idle-'+facing,0,p,'idle');
   lastActive=false;previous=0;frameDebt=0;schedule();return;
  }
  if(!lastActive){lastActive=true;previous=0;frameDebt=0;installRail();if(slug==='luce'){prewarm('stop-'+facing);prewarm('work');}}
  const d=dimensions(),sz=[d.width,d.height,id,slug].join(':');
  if(geometryKey!==sz){
   geometryKey=sz;const keep=geo(p?.slot>=0?p.slot:0,p?.kind||'work');
   if(p&&keep){p={...p,y:keep.y,h:keep.h,zone:entryPending?'corridoio laterale':keep.zone};}
   route=[];segment=null;
  }
  const targetBuild=desiredBuild(),lv=level();
  if(!p){
   const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(!target){schedule();return;}
   p=entrySite(target);if(slug==='luce')facing=id==='crediti'?6:2;
   sequence();
  }
  if(slug==='luce'&&entryPending&&!route.length&&!segment)sequence();
  if(targetBuild!==build||lv!==activeLevel){pendingBuild=targetBuild;if(!segment||segment.kind==='idle'){sequence();}}
  if(paused()){previous=0;frameDebt=0;schedule();return;}
  if(reduced.matches){
    const target=geo(targetBuild??0,targetBuild!==null?'tool':'work');if(target){
     p=target;facing=3;mode=targetBuild===null?'deposito':'costruzione';entryPending=false;
     if(slug==='luce')layer.dataset.r147Entry='arrived';paint('idle-3',0,p,'idle');
    }
    schedule();return;
  }
  if(!segment)next();if(!segment){schedule();return;}
  const raw=previous?Math.max(0,ts-previous):0;previous=ts;let dt=Math.min(42,raw);
  if(raw>42)frameDebt=Math.min(96,frameDebt+raw-42);else if(raw<=25&&frameDebt){const repay=Math.min(5,frameDebt);dt+=repay;frameDebt-=repay;}
  const s=segment,nextAge=Math.min(s.duration,s.age+dt),t=nextAge/s.duration,progress=ease(t,s),a=s.from,b=s.to;
  const loc=s.kind==='walk'?{...b,x:mix(a.x,b.x,progress),y:mix(a.y,b.y,progress),h:slug==='luce'?a.h:mix(a.h,b.h,t*t*(3-2*t)),slot:-1}:{...p};
  if(slug==='luce'&&entryPending&&s.kind==='walk')layer.dataset.r147Entry='approach';
  const stride= s.kind==='walk'?gaitDistance+distance(p,loc)*384/Math.max(1,p.h*d.height):gaitDistance;
  const q=frameFor(s,nextAge,stride);
  prewarm(s.name,Math.floor(t*motion.clips[s.name].count)+5);
  const upcoming=route[0];if(upcoming){const clip=upcoming.kind==='walk'?'walk-'+(upcoming.to.x>=b.x?6:2):upcoming.kind==='idle'?'idle-3':upcoming.kind;prewarm(clip)}
  if(!paint(q.name,q.index,loc,s.kind)){layer.dataset.r134Waiting='true';previous=ts;frameDebt=0;schedule();return;}
  delete layer.dataset.r134Waiting;s.age=nextAge;p=loc;gaitDistance=stride;
  if(t>=1){
   if(s.kind==='turn'){facing=s.desired;pendingPhase=s.startPhase;fromTurn=slug!=='luce';}
   else if(s.kind==='walk'){
    p={...s.to};pendingPhase=0;
    if(slug==='luce'&&entryPending){entryPending=false;layer.dataset.r147Entry='arrived';}
   }
   segment=null;
   if(pendingBuild!==null||targetBuild!==build||lv!==activeLevel)sequence();
  }
  schedule();
 }
 // Prime all clips relevant to the first actual action before movement.
 page(0);if(slug!=='luce'){prewarm('work');prewarm('tool');}
 installRail();schedule();
 const clean=()=>{dead=true;cancelAnimationFrame(raf);layer.remove();};disposeList.push(clean);
 return {dispose:clean,layer};
}
export function mountRegionalCrews(dialog,panes,slug){
 if(window.__eclissiStageStorage!==true||!dialog?.isConnected||!RIG[slug]||dialog.dataset.r134Crews==='true')return null;
 dialog.dataset.r134Crews='true';const pageCache=new Map(),clean=[];
 for(const p of panes){const id=p.dataset.view;if(id==='crediti'||id==='energia')createCrew(dialog,p,slug,id,pageCache,clean);}
 const dispose=()=>{for(const fn of clean)fn();pageCache.clear();delete dialog.dataset.r134Crews;};
 dialog.addEventListener('close',dispose,{once:true});return {dispose};
}
