(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),root=document.querySelector('#app');
if(!root)return;
const statusKey='eclissi.collaudo.voltera-residenti.v1.';
const rooms=[
 ['serrature','.f1-room[open]',null,.74,.68,.18,'Nives','Tecnica delle serrature',
  'Se il frammento non combacia, non forzarlo. Ogni alloggio ha una sua misura.','verifica un frammento'],
 ['decisioni','.fd-room[open]','.fd-world',.481,.636,.215,'Tecnico di recupero','Stanza delle decisioni',
  'Registro ogni traccia prima di riporla. I tre bauli si aprono con l’aiuto degli amici. Le lettere che trovi servono per la botola.','riordina i registri'],
 ['arena','.fa-room[open][data-fase=aperta]',null,.28,.61,.082,'Lena','Addetta alla pista',
  'Controllo che la pista scarichi a terra. Dopo il restauro puoi scorrere tra le tre sfide e scegliere da dove iniziare.','controlla la pista'],
];
const active=new Map();
const el=(doc,tag,className,value)=>{const a=doc.createElement(tag);a.className=className;if(value)a.textContent=value;return a;};
const frameSelector='iframe';
const abs=name=>new URL(name,base).href;
function modeSeen(id){try{return localStorage.getItem(statusKey+id)==='1';}catch{return false;}}
function markSeen(id){try{localStorage.setItem(statusKey+id,'1');}catch{}}
function link(doc){
 if(!doc.head||doc.querySelector('[data-vt-residents-css]'))return;
 const s=doc.createElement('link');s.rel='stylesheet';s.href=abs('scene.css');s.dataset.vtResidentsCss='1';doc.head.append(s);
}
// Voltèra: station belongs to one native scene; motion stays at the workbench.
const stationsFixed={
 'serrature':{layout:[.69,.67,.193],post:[.25,-.85,.85],visible:d=>d.getAttribute('data-stanza')==='centro'&&!d.querySelector('.f1-world[data-sala=centro][data-fase=apertura],.f1-world[data-sala=centro][data-fase=salita]'),anchor:d=>d.querySelector('.f1-world[data-sala=centro] .f1-plate'),pan:'.f1-stage'},
 'decisioni':{layout:[.44,.635,.217],post:[.235,-.67,.67],visible:d=>!d.querySelector('.fd-panel:not([hidden])'),anchor:d=>d.querySelector('.fd-world')},
 'shop':{layout:[.275,.82,.22],post:[.20,-.81,.81],visible:d=>!!d.querySelector('.market-room[data-page=""] .market-walk[data-stop=packs]'),anchor:d=>d.querySelector('.market-walk'),pan:'.market-walk'},
 'arena':{layout:[.86,.74,.094],post:[.24,-.60,.60],visible:d=>d.getAttribute('data-opponent')==='9'&&d.getAttribute('data-fase')==='aperta'&&!d.querySelector('.fa-rules:not([hidden])'),anchor:d=>d.querySelector('.fa-panorama'),pan:'.fa-panorama'},
};
function contactFor(id,wrap,host,doc,character,work){
 const config=stationsFixed[id];if(!config)return;
 const station=el(doc,'div','vt-work-station');station.setAttribute('aria-hidden','true');
 const prop=el(doc,'img','');prop.alt='';prop.src=abs('arte/postazione-'+id+'.webp');station.append(prop);
 wrap.dataset.operator=id;wrap.append(station);
 const body=work.cloneNode();body.className='vt-work-body';const upper=work.cloneNode();upper.className='vt-work-upper';character.append(body,upper);
 let observer,drag=false,start=0,pointer=null,timer;
 const frame=doc.defaultView;
 function visibility(){
  const show=config.visible(host)&&!drag;
  if(show===wrap.hidden)wrap.hidden=!show;
 }
 function watch(layout){
  observer=new frame.MutationObserver(layout);
  observer.observe(host,{subtree:true,attributes:true,childList:true,attributeFilter:['data-stanza','data-opponent','data-fase','data-stop','data-page','hidden']});
  if(config.pan){
   host.addEventListener('pointerdown',down,true);
   host.addEventListener('pointermove',move,{passive:true,capture:true});
   host.addEventListener('pointerup',up,true);host.addEventListener('pointercancel',up,true);
  }
  function down(e){if(!e.isPrimary||!e.target.closest(config.pan))return;pointer=e.pointerId;start=e.clientX;}
  function move(e){if(pointer===e.pointerId&&Math.abs(start-e.clientX)>12){drag=true;visibility();}}
  function up(e){if(pointer!==e.pointerId)return;pointer=null;if(!drag)return;
   frame.clearTimeout(timer);timer=frame.setTimeout(()=>{drag=false;layout();},410);
  }
  observersClean=()=>{host.removeEventListener('pointerdown',down,true);host.removeEventListener('pointermove',move,true);host.removeEventListener('pointerup',up,true);host.removeEventListener('pointercancel',up,true);};
 }
 let observersClean=()=>{};
 return {layout:config.layout,anchor:()=>config.anchor(host),visibility,watch,size(h){
  const [x,y,scale]=config.post;
  wrap.style.setProperty('--tool-h',h*scale+'px');
  wrap.style.setProperty('--station-x',h*x+'px');
  wrap.style.setProperty('--station-y',h*y+'px');
 },clean(){observer?.disconnect();observersClean();frame.clearTimeout(timer);}};
}

/* R70 decisioni: due operatori civili realmente al banco. I corpi non traslano. */
function makeDecisioniWorkers(host,doc,conf){
 const world=host.querySelector('.fd-world');if(!world||host.querySelector(':scope > .vt-resident-layer'))return null;
 const win=doc.defaultView,reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const [id,,,,,,name,,message]=conf;
 const layer=el(doc,'div','fd70-crew');layer.dataset.fd70Crew='1';world.append(layer);
 const asset=f=>abs('arte/fd70/'+f+'.webp');
 const ledger=el(doc,'img','fd70-ledger');ledger.alt='';ledger.src=asset('ledger');ledger.draggable=false;layer.append(ledger);
 const speechLayer=el(doc,'div','vt-resident-layer');speechLayer.dataset.resident='decisioni';speechLayer.dataset.fd70Speech='1';
 const speech=el(doc,'section','vt-resident-speech');speech.setAttribute('aria-label','Dialogo con '+name);
 const portrait=el(doc,'img','vt-resident-portrait');portrait.alt='';
 const caption=el(doc,'div','vt-resident-copy'),quote=el(doc,'p','',message),done=el(doc,'button','vt-resident-next jade-key','Continua');
 quote.setAttribute('aria-live','polite');done.type='button';caption.append(el(doc,'h3','',name),quote,done);speech.append(portrait,caption);speechLayer.append(speech);host.append(speechLayer);
 let speaking=!modeSeen(id),current='writer',dead=false,raf=0,previous=0;
 const plan=[
  {key:'writer',label:'Addetta al registro',x:410,y:928,h:265,w:150,plan:[[0,800],[1,300],[2,350],[3,380],[4,350],[5,420],[6,370],[7,650],[0,700]]},
  {key:'inspector',label:'Addetto ai componenti',x:581,y:931,h:267,w:126,plan:[[0,780],[1,480],[2,300],[3,360],[4,650],[5,430],[6,360],[7,530],[0,600]]}
 ];
 const workers=plan.map((p,i)=>{
  const station=el(doc,'div','fd70-person');station.dataset.task=p.key;
  for(const [k,v,base] of [['x',p.x,1024],['y',p.y,1536],['h',p.h,1536],['w',p.w,1024]])station.style.setProperty('--fd70-'+k,(100*v/base)+'%');
  const shadow=el(doc,'span','fd70-shadow'),button=el(doc,'button','fd70-worker');button.type='button';button.title=p.label;button.setAttribute('aria-label',p.label);
  const c=el(doc,'canvas','fd70-figure');c.setAttribute('aria-hidden','true');button.append(c);station.append(shadow,button);layer.append(station);
  // R71 motion atlas: actual silhouette/texture interpolants rendered offline, 30 fps.
  const frameCount=p.key==='writer'?129:135,frameW=p.key==='writer'?239:198,frameH=420;
  const frames=Array.from({length:Math.ceil(frameCount/24)},(_,n)=>Object.assign(new win.Image(),{src:asset(p.key+'-motion-'+n),decoding:'async'}));
  const w={...p,i,station,button,c,ctx:c.getContext('2d'),frames,frameCount,frameW,frameH,age:i*1100,ready:false,last:-1};
  button.addEventListener('click',()=>{if(dead||blocked())return;if(current===p.key&&speaking){speaking=false;markSeen(id);}else{current=p.key;speaking=true;}refreshSpeech();});
  Promise.all(frames.map(f=>f.decode())).then(()=>{if(dead)return;c.width=w.frameW;c.height=w.frameH;w.ready=true;render(w,0);}).catch(()=>{station.hidden=true;});
  return w;
 });
 function blocked(){return world.inert||host.dataset.cellar==='open'||host.dataset.r30Facing==='entrance'||!!host.querySelector('.eclissi-journey-r7,.fd-panel:not([hidden])');}
 function refreshSpeech(){
  const blockedNow=blocked(),hide=!speaking||blockedNow;if(speech.hidden!==hide)speech.hidden=hide;speechLayer.dataset.speaking=String(speaking&&!blockedNow);
  const url=asset(current+'-portrait');if(portrait.src!==url)portrait.src=url;
  for(const w of workers){w.button.disabled=blockedNow;w.button.setAttribute('aria-expanded',String(speaking&&current===w.key&&!blockedNow));}
 }
 done.addEventListener('click',()=>{speaking=false;markSeen(id);refreshSpeech();workers.find(w=>w.key===current)?.button.focus({preventScroll:true});});
 function render(w,n){
  const c=w.c,x=w.ctx;if(!x||!w.ready||n===w.last)return;
  const q=n%24,src=w.frames[Math.floor(n/24)];
  x.clearRect(0,0,c.width,c.height);x.drawImage(src,(q%8)*w.frameW,Math.floor(q/8)*w.frameH,w.frameW,w.frameH,0,0,c.width,c.height);
  w.last=n;w.station.dataset.frame=String(n);
 }
 function tick(t){
  raf=0;if(dead||!host.isConnected)return;
  const dt=previous?Math.min(80,Math.max(0,t-previous)):0;previous=t;
  const stop=blocked()||doc.hidden||reduced.matches;
  for(const w of workers){
   if(!w.ready)continue;
   if(stop){if(reduced.matches&&w.last!==0){render(w,0);}continue;}
   if(speaking&&current===w.key)continue;
   w.age+=dt;render(w,Math.floor(w.age*.03)%w.frameCount);
  }
  raf=win.requestAnimationFrame(tick);
 }
 const observe=new win.MutationObserver(refreshSpeech);observe.observe(host,{subtree:true,attributes:true,childList:true,attributeFilter:['inert','data-cellar','data-r30-facing','hidden']});
 refreshSpeech();raf=win.requestAnimationFrame(tick);
 return ()=>{dead=true;win.cancelAnimationFrame(raf);observe.disconnect();speechLayer.remove();layer.remove();};
}


function setUp(host,doc,conf){
 if(conf[0]==='decisioni')return makeDecisioniWorkers(host,doc,conf);
 const [id,,anchor,fx,fy,targetHeight,name,role,message,work]=conf;
 if(!doc.body||host.querySelector(':scope > .vt-resident-layer'))return null;
 link(doc);
 const wrap=el(doc,'div','vt-resident-layer');wrap.dataset.resident=id;wrap.hidden=true;
 const character=el(doc,'button','vt-resident-sprite');character.type='button';
 character.setAttribute('aria-label',name+', '+work);character.title=name;
 const image=pose=>{
  const img=el(doc,'img','vt-resident-'+pose);img.src=abs('arte/'+id+'-'+pose+'.webp');img.alt='';img.draggable=false;return img;
 };
 const first=image('a'),second=image('b');
 const rasterWorkName=['serrature','decisioni','arena'].includes(id)?'volt-'+id:null;
 if(rasterWorkName)wrap.dataset.rasterWork='true';
 const reduceMotion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const syncRaster=()=>{
  if(!rasterWorkName)return;
  const art=abs('../../campagna/npc-motion/'+rasterWorkName+
      '-still'+'.webp');
  if(first.src!==art)first.src=art;
 };
 character.append(first,second);
 const contact=contactFor(id,wrap,host,doc,character,second);
 const speech=el(doc,'section','vt-resident-speech');speech.setAttribute('aria-label','Dialogo con '+name);
 const portrait=image('b');portrait.className='vt-resident-portrait';
 const caption=el(doc,'div','vt-resident-copy');
 const quote=el(doc,'p','',message);quote.setAttribute('aria-live','polite');
 const done=el(doc,'button','vt-resident-next jade-key','Continua');done.type='button';
 caption.append(el(doc,'h3','',name),quote,done);
 speech.append(portrait,caption);
 wrap.append(character,speech);
 host.append(wrap);
 let speaking=!modeSeen(id),removed=false;
 function update(){speech.hidden=!speaking;wrap.dataset.speaking=String(speaking);character.setAttribute('aria-expanded',String(speaking));syncRaster();}
 character.onclick=()=>{speaking=!speaking;if(!speaking)markSeen(id);update();};
 done.onclick=()=>{markSeen(id);speaking=false;update();};
 function layout(){
  if(removed)return;
  contact?.visibility();syncRaster();
  const container=(contact?.anchor()||(anchor?host.querySelector(anchor):null))||host;
  const target=container.getBoundingClientRect(),box=wrap.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const [cx,cy,ch]=contact?.layout||[fx,fy,targetHeight];
  const height=Math.max(42,Math.min(box.height*.29,target.height*ch));
  const x=Math.max(27,Math.min(box.width-27,target.left-box.left+target.width*cx));
  const y=Math.max(height+24,Math.min(box.height-58,target.top-box.top+target.height*cy));
  wrap.style.setProperty('--x',x+'px');wrap.style.setProperty('--y',y+'px');wrap.style.setProperty('--h',height+'px');
  contact?.size(height);
 }
 const observer=new doc.defaultView.ResizeObserver(layout);
 observer.observe(host);observer.observe(wrap);const art=anchor&&host.querySelector(anchor);if(art)observer.observe(art);
 first.addEventListener('load',layout,{once:true});update();wrap.hidden=false;layout();
 contact?.watch(layout);
 reduceMotion.addEventListener('change',syncRaster);doc.addEventListener('visibilitychange',syncRaster);
 return ()=>{removed=true;observer.disconnect();contact?.clean();reduceMotion.removeEventListener('change',syncRaster);doc.removeEventListener('visibilitychange',syncRaster);wrap.remove();};
}
/* R68: Voltera power plant, two physical civilian workers, no economy changes. */
const centralPeople=[
 ['centrale','crediti','mira','Mira Valli','Controllo e preparo i depositi dei Crediti Fulmine: porto gli attrezzi con il carrello e verifico anche i condotti sul pianerottolo.'],
 ['centrale-energia','risorsa','ennio','Ennio Serra','Controllo le celle di Energia Fulmine e il macchinario che le alimenta; quando aggiungi una cella nuova mi occupo del montaggio.']
];
let centralDialog;
const centralActors=new Map();
const cf68Asset=name=>abs('arte/cf68/'+name+'.webp');
const cf68Placements={
 crediti:[[.199,.715,.149,.182],[.402,.715,.149,.182],[.602,.715,.149,.182],[.806,.715,.149,.182]],
 risorsa:[[.183,.622,.132,.170],[.395,.622,.132,.170],[.609,.622,.132,.170],[.823,.622,.132,.170]]
};
function makeCentraleResident(dialog,pane,conf){
 const [id,room,key,name,line]=conf,doc=pane.ownerDocument,win=doc.defaultView,isCredits=room==='crediti';
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const actor=el(doc,'div','cf68-worker-layer');
 actor.dataset.zone='floor';actor.hidden=true;
 pane.dataset.cf68='1';
 const shadow=el(doc,'span','cf68-shadow'),button=el(doc,'button','cf68-worker');
 button.type='button';button.title=name;button.setAttribute('aria-label',name+', addetto ai depositi');button.setAttribute('aria-expanded','false');
 const imgURLs=Array.from({length:9},(_,i)=>cf68Asset(key+'-'+i));
 const sprites=imgURLs.map(src=>{const im=el(doc,'img','cf68-worker-frame');im.src=src;im.alt='';im.draggable=false;im.hidden=true;return im;});
 button.append(...sprites);actor.append(shadow,button);pane.insertBefore(actor,pane.querySelector('.fc-prop')||null);
 // Each of the original painted props remains the real production module.
 // The lower section of the *next* module is visible only while its native
 // construction timer is running; it has no state/economy of its own.
 const partial=el(doc,'div','cf68-partial');
 const partialImg=el(doc,'img','');partialImg.src=new URL('../centrale/modulo-'+room+'.webp',base).href;
 partialImg.alt='';partialImg.draggable=false;partial.append(partialImg);pane.append(partial);partial.hidden=true;
 const cartLayer=isCredits?el(doc,'div','cf68-cart-layer'):null;
 let cartImg,cartShadow;
 if(cartLayer){
  cartImg=el(doc,'img','cf68-cart');cartImg.src=cf68Asset('cart');cartImg.alt='';cartImg.draggable=false;
  cartShadow=el(doc,'span','cf68-cart-shadow');cartLayer.append(cartShadow,cartImg);cartLayer.hidden=true;pane.append(cartLayer);
 }
 // The painted metal rail remains in front of the smaller upper-floor worker.
 // Both rail strips use the original background at the native plate geometry.
 if(isCredits){
  for(const name of ['top','middle','foot']){
   const rail=el(doc,'div','cf68-rail cf68-rail-'+name);rail.setAttribute('aria-hidden','true');pane.append(rail);
  }
 }
 const bubble=el(doc,'section','vt-resident-layer vt-centrale-dialogue');bubble.hidden=true;bubble.dataset.crew=id;bubble.setAttribute('aria-label','Dialogo con '+name);
 const sheet=el(doc,'div','vt-resident-speech'),copy=el(doc,'div','vt-resident-copy'),quote=el(doc,'p','',line),done=el(doc,'button','vt-resident-next jade-key','Continua');
 const portrait=el(doc,'img','vt-resident-portrait');portrait.src=cf68Asset(key+'-portrait');portrait.alt='';
 quote.setAttribute('aria-live','polite');done.type='button';copy.append(el(doc,'h3','',name),quote,done);sheet.append(portrait,copy);bubble.append(sheet);dialog.append(bubble);

 const px=(x,y,h,zone='floor',dir=-1,visible=true)=>({x,y,h,zone,dir,visible});
 const primary=()=>{
  // Always maintain an installed deposit; never mime work into an empty slot.
  const level=Math.min(3,Math.max(0,Number(pane.dataset.miglioramento)||0));
  const x=cf68Placements[room][level][0];
  return isCredits?px(Math.min(.930,x+.096),.758,.148):px(Math.min(.923,x+.095),.676,.140);
 };
 let main=primary(),p={...main},cart={x:.626,y:.790,h:.082,dir:-1},route=[],segment=null,active=false,speaking=false,started=false,ready=false,dead=false,raf=0,previous=0,mode='deposito',lastPose=-1,lastFlip=0,build=null,workAge=0,wasReduced=false,gaitAge=0,lastGait='',lastGaitDir=0;
 // R74: whole native skeleton, original recorded human locomotion.
 const r74Manifest={"mira":{"walkCycleMetres":1.4560546875,"walkCyclePixels":286.648,"duration":1.2000000476837158,"legMethod":"original Rocketbox full-skeleton recorded clip","types":{"idle":40,"walk":48,"push":48,"work":40,"tool":40,"walk-idle":48,"walk-work":48,"walk-tool":48,"push-idle":48,"push-work":48,"idle-walk":8}},"ennio":{"walkCycleMetres":1.2138671875,"walkCyclePixels":234.152,"duration":1.2000000476837158,"legMethod":"original Rocketbox full-skeleton recorded clip","types":{"idle":40,"walk":48,"work":40,"tool":40,"kneel":40,"walk-idle":48,"walk-work":48,"walk-tool":48,"walk-kneel":48,"idle-walk":8}}};
 const r74Motion=r74Manifest[key],r74Stride=r74Motion.walkCyclePixels;
 const atlas=new Map(),types=Object.keys(r74Motion.types);
 const dense=el(doc,'canvas','cf68-worker-frame cf71-dense');
 dense.width=160;dense.height=192;dense.hidden=true;dense.setAttribute('aria-hidden','true');
 button.append(dense);const ctx=dense.getContext('2d',{alpha:true});
 let denseKey='',denseIndex=-1,gaitDistance=0,motionKind='',lastNormalIndex=0,change=null;
 const atlasImages=types.map(type=>{const im=new win.Image();im.src=abs('arte/cf74/'+key+'-'+type+'.webp');atlas.set(type,im);return im;});
 const images=[...sprites,...atlasImages];
 function renderDense(kind,phase,force=false){
   if(!ctx)return false;
   if(!atlas.has(kind)){kind='idle';phase=0;force=true;}
   const frames=r74Motion.types[kind],normalI=Math.floor(((phase%1+1)%1)*frames)%frames;
   const now=win.performance.now();
   if(kind!==motionKind){
    const from=motionKind;const tkey=from+'-'+kind;
    change=null;
    // These are pre-rendered complete 3D skeletal pose transitions, not
    // opacity blends. Eight phase groups preserve the incoming foot posture.
    if(!force&&atlas.has(tkey)&&(from==='walk'||from==='push')){
     const bin=Math.max(0,Math.min(7,Math.floor(lastNormalIndex/48*8)));
     change={key:tkey,base:bin*6,count:6,start:now,duration:230};
    }else if(!force&&from==='idle'&&kind==='walk'&&atlas.has('idle-walk')){
     change={key:'idle-walk',base:0,count:8,start:now,duration:175};
    }
    motionKind=kind;
   }
   if(force)change=null;
   let name=kind,i=normalI;
   if(change){const f=(now-change.start)/change.duration;
     if(f>=1)change=null;else{name=change.key;i=change.base+Math.min(change.count-1,Math.floor(f*change.count));}
   }
   const im=atlas.get(name);if(!im||!im.complete||!im.naturalWidth)return false;
   if(denseKey!==name||denseIndex!==i||dense.hidden){
     ctx.clearRect(0,0,160,192);ctx.drawImage(im,(i%8)*160,Math.floor(i/8)*192,160,192,0,0,160,192);
     for(const sprite of sprites) sprite.hidden=true;
     dense.hidden=false;denseKey=name;denseIndex=i;button.dataset.frame=kind+':'+name+':'+i;
   }
   lastNormalIndex=normalI;
   return true;
 }
 function displayPose(frame,dir,kind,phase){
  if(renderDense(kind||"idle",phase===undefined?0:phase,phase===undefined)){lastPose=frame;}
  else {
   const wasDense=!dense.hidden;dense.hidden=true;
   if(frame!==lastPose||wasDense){if(lastPose>=0)sprites[lastPose].hidden=true;sprites[frame].hidden=false;button.dataset.frame=String(frame);lastPose=frame;}
  }
  if(dir!==lastFlip){button.style.setProperty('--cf68-flip',dir===1?'-1':'1');lastFlip=dir;}
 }
 const at=(node,loc)=>{
  node.style.setProperty('--cf68-x',loc.x*100+'%');node.style.setProperty('--cf68-y',loc.y*100+'%');
  node.style.setProperty('--cf68-h',loc.h*100+'%');
 };
 function paint(frame,kind,phase){
  const show=p.visible&&active;
  actor.hidden=!show;actor.dataset.zone=p.zone;actor.dataset.action=kind;
  actor.style.zIndex=p.zone==='upper'?'3':p.zone==='rear'?'0':kind==='push'?'5':'4';
  if(show){at(actor,p);displayPose(frame,p.dir,kind,phase);}
  button.tabIndex=show?0:-1;
  if(cartLayer){
   if(kind==='push'){
    // Sprite sheet poses have hands extended at waist height. Cart width,
    // height and horizontal anchor put its actual painted handle at the hands.
    cart={x:p.x+p.dir*.141,y:p.y,h:p.h*.55,dir:p.dir};
   }
   at(cartLayer,cart);cartLayer.style.setProperty('--cf68-cart-flip',cart.dir===1?'-1':'1');
   cartLayer.hidden=!active;cartLayer.style.zIndex=kind==='push'?'4':'5';
  }
  pane.dataset.cf68Mode=mode;pane.dataset.cf68Zone=p.zone;pane.dataset.cf68Action=kind;
  pane.dataset.cf68X=p.x.toFixed(3);pane.dataset.cf68Y=p.y.toFixed(3);
 }
 // The native .fc-pane attributes are the only authoritative construction
 // state. While its completion art is visible, retain the same work target.
 function buildTarget(){
  const level=Number(pane.dataset.miglioramento)||0;
  if(pane.hasAttribute('data-in-lavorazione'))return Math.min(3,level+1);
  if(pane.hasAttribute('data-caricamento'))return Math.min(3,level);
  return null;
 }
 function syncPartial(target){
  if(target===null||!pane.hasAttribute('data-in-lavorazione')){partial.hidden=true;return;}
  if(!cf68Placements[room][target]){partial.hidden=true;return;}
  const [x,y,w,h]=cf68Placements[room][target];
  for(const [k,v] of [['x',x],['y',y],['w',w],['h',h]])partial.style.setProperty('--cf68-'+k,100*v+'%');
  partial.hidden=false;
 }
 const seg=(to,duration,kind='walk')=>({to,duration,kind});
 const hold=(duration,kind='work')=>({to:null,duration,kind});
 const hideAt=to=>({snap:to,duration:1,kind:'transit'});
 const tr=(...items)=>items;
 const moveTo=(target,speed=0.135)=>{
  let from={...p},out=[];
  // Walking is always on the ground shown in the drawing; vertical transfer
  // is outside the viewport. The worker never climbs empty space.
  if(from.zone==='upper'){
   const right=from.x>=.5,edge=right?.81:.19;
   out.push(seg(px(edge,.474,.074,'upper',right?1:-1),Math.max(800,Math.abs(from.x-edge)*6500)));
   out.push(hideAt(px(right?1.14:-.14,.783,.148,'floor',right?-1:1,false)),hold(1700,'transit'));
   out.push(hideAt(px(right?1.14:-.14,.783,.148,'floor',right?-1:1,true)));from=px(right?1.14:-.14,.783,.148,'floor',right?-1:1);
  }else if(!from.visible){
   const right=from.x>=.5;
   from=isCredits?px(right?1.14:-.14,.783,.148,'floor',right?-1:1):px(right?.95:.05,.665,.140,'floor',right?-1:1);
   out.push(hideAt({...from,visible:false}),hold(600,'transit'),hideAt(from));
  }else if(from.zone==='rear'&&!isCredits){
   // Energy room: on the right service aisle, behind its deposits.
   out.push(seg(px(.935,.587,.116,'rear',1),1200),seg(px(.945,.667,.140,'floor',-1),1500));
   from=px(.945,.667,.140,'floor',-1);
  }
  let dir=target.x>=from.x?1:-1;
  const walkY=isCredits?.783:.690;
  const lane=px(from.x,walkY,from.h,'floor',dir);
  if(Math.abs(from.y-walkY)>.013)out.push(seg(lane,Math.max(380,Math.abs(from.y-walkY)*6200)));
  const endpoint=px(target.x,walkY,target.h,'floor',dir);
  if(Math.abs(from.x-target.x)>.015)out.push(seg(endpoint,Math.max(550,Math.abs(from.x-target.x)/speed*1000)));
  out.push(seg({...target,dir},Math.max(350,Math.abs(walkY-target.y)*6400)));
  out.push({snap:{...target},duration:180,kind:'idle'});
  return out;
 };
 const normalCredit=()=>{
  // Cart stays parked on the ground at the front of the third bay while
  // Mira checks the machinery elsewhere; her passage behind the upper rail
  // is a physically separate visible corridor.
  return [
   ...moveTo(main),hold(3600,'work'),hold(900,'tool'),
   seg(px(main.x,.789,.148,'floor',1),500),
   seg(px(.774,.789,.148,'floor',main.x<=.774?1:-1),Math.max(700,Math.abs(main.x-.774)/.135*1000)),
   {snap:px(.774,.789,.148,'floor',-1),duration:180,kind:'idle'},hold(900,'work'),
   seg(px(1.15,.783,.148,'floor',1),3000),
   hideAt(px(1.15,.783,.148,'floor',1,false)),hold(1800,'transit'),
   hideAt(px(.81,.474,.074,'upper',-1,false)),hold(500,'transit'),
   hideAt(px(.81,.474,.074,'upper',-1,true)),
   seg(px(.19,.474,.074,'upper',-1),5900),
   hideAt(px(.19,.474,.074,'upper',-1,false)),hold(2600,'transit'),
   hideAt(px(-.15,.783,.148,'floor',1,true)),
   seg(px(.304,.783,.148,'floor',1),4000),seg(px(.304,.757,.148,'floor',-1),650),
   hold(2800,'work'),hold(1000,'tool'),
   seg(px(.304,.785,.148,'floor',1),550),seg(px(main.x,.785,.148,'floor',main.x>=.304?1:-1),Math.max(500,Math.abs(main.x-.304)/.135*1000)),
   seg(main,650),{snap:main,duration:150,kind:'idle'}
  ];
 };
 const normalEnergy=()=>[
  ...moveTo(main),hold(3200,'work'),hold(1800,'kneel'),
  seg(px(main.x,.691,.140,'floor',1),500),seg(px(.925,.690,.140,'floor',1),Math.max(800,Math.abs(main.x-.925)/.135*1000)),
  seg(px(.943,.652,.132,'floor',1),750),seg(px(.933,.583,.115,'rear',-1),1180),
  seg(px(.874,.547,.105,'rear',-1),1350),hold(2500,'tool'),hold(1300,'work'),
  seg(px(.933,.583,.115,'rear',1),1300),seg(px(.945,.667,.138,'floor',-1),1500),
  seg(px(main.x,.690,.140,'floor',-1),Math.max(850,Math.abs(main.x-.945)/.135*1000)),seg(main,620),hold(700,'idle')
 ];
 function installRoute(steps,nextMode){route=steps;segment=null;previous=0;mode=nextMode;workAge=0;}
 function beginRoutine(){
  build=null;main=primary();delete pane.dataset.cf68BuildSlot;
  installRoute(isCredits?normalCredit():normalEnergy(),'deposito');
 }
 function construct(slot){
  build=slot;pane.dataset.cf68BuildSlot=String(slot);
  const x=cf68Placements[room][slot][0];
  const target=isCredits?px(Math.min(.930,x+.096),.758,.148,'floor',-1):px(Math.min(.923,x+.095),.676,.140,'floor',-1);
  installRoute([...moveTo(target,.19),hold(9999999,isCredits?'tool':'kneel')],'costruzione');
 }
 function setupEntry(){
  main=primary();
  if(isCredits&&modeSeen(id)){
   p=px(1.15,.790,.148,'floor',-1);
   cart={x:1.009,y:.790,h:.0814,dir:-1};
   installRoute([seg(px(.767,.790,.148,'floor',-1),3200,'push'),hold(450,'idle'),seg(px(main.x,.790,.148,'floor',main.x>=.767?1:-1),Math.max(680,Math.abs(main.x-.767)/.135*1000)),seg(main,550),hold(1000,'work')],'carrello');
  }else if(isCredits){
   p=px(.880,.790,.148,'floor',-1);
   cart={x:.739,y:.790,h:.0814,dir:-1};
   installRoute([seg(px(.767,.790,.148,'floor',-1),1150,'push'),hold(450,'idle'),seg(main,760),hold(1000,'work')],'carrello');
   setSpeech(true);
  }else{
   p={...main};beginRoutine();
   if(!modeSeen(id))setSpeech(true);
  }
 }
 const ease=t=>t; // gait speed is constant; no jerky accelerations mid-step
 function startNext(){
  if(!route.length){
   if(build!==null){route=[hold(9999999,isCredits?'tool':'kneel')];}
   else{beginRoutine();}
  }
  const n=route.shift();if(n.snap)p={...n.snap};
  segment={...n,from:{...p},to:n.to?{...n.to}:{...p},age:0};
 }
 function frameFor(kind,age){
  if(kind==='walk')return [3,4,5,4][Math.floor(age/150)%4];
  if(kind==='push')return [6,7,8,7][Math.floor(age/155)%4];
  if(kind==='kneel')return [6,7,8,7][Math.floor(age/530)%4];
  if(kind==='tool')return isCredits?[2,1,2,2][Math.floor(age/800)%4]:[2,1,2,2][Math.floor(age/850)%4];
  if(kind==='work')return [1,2,1,0][Math.floor(age/900)%4];
  return 0;
 }
 function tick(ts){
  raf=0;if(dead||!active||!ready)return;
  const target=buildTarget();syncPartial(target);
  if(target!==build){if(target===null)beginRoutine();else construct(target);}
  const dt=previous?Math.min(80,Math.max(0,ts-previous)):0;previous=ts;
  if(doc.hidden||speaking){
   paint(lastPose<0?0:lastPose,'idle');raf=win.requestAnimationFrame(tick);return;
  }
  if(reduced.matches){
   const x=target===null?main.x:Math.min(isCredits?.93:.923,cf68Placements[room][target][0]+.095);
   p=px(x,isCredits?.758:.676,isCredits?.148:.140);
   wasReduced=true;paint(target===null?1:isCredits?2:6,target===null?'work':'tool');
   raf=win.requestAnimationFrame(tick);return;
  }
  if(wasReduced){wasReduced=false;if(target===null)beginRoutine();else construct(target);}
  if(!segment)startNext();
  if(segment){
   segment.age+=dt;workAge+=dt;
   const before={...p};
   const t=Math.min(1,segment.age/segment.duration),f=ease(t),a=segment.from,b=segment.to;
   p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,h:a.h+(b.h-a.h)*f,zone:t<.55?a.zone:b.zone,
      dir:b.dir,visible:segment.kind==='transit'?false:b.visible};
   const kind=segment.kind;
   // Work and tool animation remains attached to one contact position.
   if(kind==='walk'||kind==='push'){
    if(lastGait!==kind||lastGaitDir!==p.dir){gaitAge=0;gaitDistance=0;}
    gaitAge+=dt;lastGait=kind;lastGaitDir=p.dir;
    // The cadence is driven by actual distance, not just a timer:
    // native root-motion pixels measured from the recorded cycle = two planted strides.
    const rect=pane.getBoundingClientRect();
    const length=Math.hypot((p.x-before.x)*rect.width,(p.y-before.y)*rect.height);
    gaitDistance+=length*384/Math.max(1,p.h*rect.height);
    paint(frameFor(kind,gaitAge),kind,gaitDistance/r74Stride);
   }else{lastGait='';const cycle=kind==='kneel'?1800:kind==='tool'?1600:kind==='work'?1700:2700;
    paint(frameFor(kind,segment.age),kind,workAge/cycle);}
   if(t>=1){p={...b};segment=null;}
  }
  raf=win.requestAnimationFrame(tick);
 }
 function setSpeech(on){
  speaking=on;bubble.hidden=!active||!on;
  button.setAttribute('aria-expanded',String(on));
  if(on){displayPose(0,p.dir);previous=0;}
  else previous=0;
 }
 button.addEventListener('click',()=>{if(!active||!p.visible)return;if(speaking)markSeen(id);setSpeech(!speaking);});
 done.addEventListener('click',()=>{markSeen(id);setSpeech(false);button.focus({preventScroll:true});});
 function update(on){
  if(dead||active===on)return;
  active=on;previous=0;
  if(!active){win.cancelAnimationFrame(raf);raf=0;actor.hidden=true;if(cartLayer)cartLayer.hidden=true;bubble.hidden=true;return;}
  if(speaking)bubble.hidden=false;
  if(ready){if(!started){started=true;setupEntry();}paint(lastPose<0?0:lastPose,'idle');raf=win.requestAnimationFrame(tick);}
 }
 Promise.all(images.map(im=>im.decode())).then(()=>{
  if(dead)return;ready=true;
  if(active){started=true;setupEntry();paint(0,'idle');raf=win.requestAnimationFrame(tick);}
 }).catch(()=>{
  // Preserve the resident and native controls if an image fails to decode.
  if(dead)return;ready=true;started=true;p={...main};beginRoutine();paint(0,'idle');if(active)raf=win.requestAnimationFrame(tick);
 });
 return {update,dispose(){dead=true;win.cancelAnimationFrame(raf);bubble.remove();actor.remove();cartLayer?.remove();partial.remove();for(const n of pane.querySelectorAll('.cf68-rail'))n.remove();delete pane.dataset.cf68;}};
}
function syncCentraleResidents(){
 const dialog=document.querySelector('.fc-room[open]');
 if(dialog!==centralDialog){for(const person of centralActors.values())person.dispose();centralActors.clear();centralDialog=dialog;}
 if(!dialog)return;
 for(const conf of centralPeople){
  const [id,room]=conf,pane=dialog.querySelector('.fc-pane[data-room="'+room+'"]');
  if(!pane)continue;
  if(!centralActors.has(id))centralActors.set(id,makeCentraleResident(dialog,pane,conf));
  centralActors.get(id).update(pane.getAttribute('aria-hidden')==='false');
 }
}



function sync(){
 syncCentraleResidents();
 for(const conf of rooms){
  const [id,selector]=conf,dialog=document.querySelector(selector);
  const old=active.get(id);
  if(old?.dialog!==dialog&&old){old.dispose?.();active.delete(id);}
  if(!dialog||active.has(id))continue;
  const frame=dialog.querySelector(':scope > '+frameSelector);
  if(frame){
   let dispose=null;
   const loaded=()=>{
    try{
     const doc=frame.contentDocument;
     if(!doc||!doc.body||frame.contentWindow.location.origin!==location.origin||doc.URL==='about:blank')return;
     dispose?.();dispose=setUp(doc.body,doc,conf);
    }catch{}
   };
   frame.addEventListener('load',loaded);loaded();
   active.set(id,{dialog,dispose:()=>{frame.removeEventListener('load',loaded);dispose?.();}});
  }else{
   const dispose=setUp(dialog,document,conf);
   if(dispose)active.set(id,{dialog,dispose});
  }
 }
}
let raf=0;
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync();});}
const observer=new MutationObserver(schedule);
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-fase','aria-hidden']});
window.VolteraResidents=Object.freeze({
 reset(){for(const [id] of [...rooms,...centralPeople])try{localStorage.removeItem(statusKey+id);}catch{}}
});
link(document);sync();
})();
