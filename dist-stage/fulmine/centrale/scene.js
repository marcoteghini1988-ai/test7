(() => {
'use strict';
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const rooms=[
 {id:'crediti',title:'Deposito dei crediti',description:'Crediti Fulmine per gli acquisti nello Shop locale.'},
 {id:'risorsa',title:'Deposito della risorsa',description:'Risorsa Fulmine separata dai crediti dello Shop.'},
];
const placements={
 crediti:[[.199,.715,.149,.182],[.402,.715,.149,.182],[.602,.715,.149,.182],[.806,.715,.149,.182]],
 risorsa:[[.183,.622,.132,.170],[.395,.622,.132,.170],[.609,.622,.132,.170],[.823,.622,.132,.170]],
};
const paintedZones={"crediti":{"reattore":[0.27734,0.20573,0.45605,0.07878],"isolatori":[0.15625,0.03385,0.69434,0.18685],"lampade":[0.00586,0.03516,0.99316,0.1543],"contatti":[0.14062,0.51562,0.72363,0.24154],"pavimento":[0.13672,0.75911,0.70605,0.24089],"cavi":[0.00977,0.3099,0.97168,0.07357],"condotto-0":[0.15039,0.73438,0.09473,0.02018],"condotto-1":[0.35156,0.73438,0.09473,0.02018],"condotto-2":[0.55078,0.73438,0.09473,0.02018],"condotto-3":[0.75391,0.73438,0.09473,0.02018]},"risorsa":{"reattore":[0.32812,0.0026,0.34473,0.31445],"isolatori":[0.01367,0.11458,0.97949,0.36003],"lampade":[0.03906,0.00391,0.91309,0.55534],"contatti":[0.16016,0.625,0.69434,0.10221],"pavimento":[0.08008,0.72656,0.87988,0.11003],"cavi":[0.0,0.23958,1.0,0.06966],"condotto-0":[0.17773,0.29557,0.10449,0.25846],"condotto-1":[0.38867,0.47396,0.03027,0.08268],"condotto-2":[0.57617,0.47396,0.03418,0.08268],"condotto-3":[0.7207,0.29948,0.09277,0.25586]}};
let session=null;
const sfxPreference='eclissi_muted_sfx';
const sounds=['ronzio','incastro','scarica'];
function plantAudio(el){
 const Audio=window.AudioContext||window.webkitAudioContext;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const buffers=new Map(),notes=new Set(),bright=new Set();
 const emitters=[
  {name:'core', rate:.90, pan:0, gain:7.6},
  {name:'left', rate:1.13, pan:-.66, gain:6.4},
  {name:'right',rate:1.24, pan:.66, gain:6.4},
 ];
 let ctx,master,bed,dead=false,revision=0,timer=0,currentPane=null,crack=null,quietIndex=0,quietDue=0,effectsEnabled=false;
 const visible=()=>!dead&&el.open&&!document.hidden&&root.dataset.presente!=='false';
 // Same origin and same preference as the official Settings > Sound Effects.
 const alive=()=>visible()&&effectsEnabled&&el.dataset.produzione==='attiva';
 function readGlobalPreference(){
  try{return localStorage.getItem(sfxPreference)!=='true';}catch{return true;}
 }
 function load(id){
  if(!buffers.has(id))buffers.set(id,fetch(new URL(id+'.ogg',base)).then(r=>{
   if(!r.ok)throw Error('Missing plant audio');return r.arrayBuffer();
  }).then(data=>ctx.decodeAudioData(data)).catch(()=>{buffers.delete(id);return null;}));
  return buffers.get(id);
 }
 function init(){
  if(!Audio)return false;
  if(!ctx){ctx=new Audio();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);}
  return true;
 }
 function stopNotes(){
  for(const n of notes){try{n.stop();}catch{}}
  notes.clear();
 }
 function stopPulse(){
  clearInterval(timer);timer=0;currentPane=null;bright.clear();quietIndex=0;quietDue=0;
 }
 function playback(sample,gain,delay=0,rate=1,pan=0){
  if(!sample||!alive()||ctx?.state!=='running')return;
  const n=ctx.createBufferSource(),mix=ctx.createGain(),side=pan&&typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;
  n.buffer=sample;n.playbackRate.value=rate;mix.gain.value=gain;n.connect(mix);
  if(side){side.pan.value=pan;mix.connect(side).connect(master);}else mix.connect(master);
  notes.add(n);
  n.onended=()=>{notes.delete(n);n.disconnect();mix.disconnect();side?.disconnect();};
  n.start(ctx.currentTime+delay);
 }
 function pulse(){
  if(!alive()||ctx?.state!=='running'||!crack)return;
  const pane=el.querySelector('.fc-pane[aria-hidden=false]');
  if(!pane)return;
  if(currentPane!==pane){stopNotes();currentPane=pane;bright.clear();quietIndex=0;quietDue=0;}
  if(reduced.matches){
   const now=performance.now();
   if(now>=quietDue){const a=emitters[quietIndex++%emitters.length];playback(crack,a.gain,0,a.rate,a.pan);quietDue=now+1250;}
   return;
  }
  // Detect the rising edge of each illustrated layer; don't sound again
  // until that flash has actually faded. Hidden tabs and muted sound cost no polling.
  for(const a of emitters){
   const images=pane.querySelectorAll('.fc-arco-'+a.name+' .fc-arc-sprite');
   for(const image of images){
    const opacity=Number(getComputedStyle(image).opacity);
    if(opacity>=.58&&!bright.has(image)){bright.add(image);playback(crack,a.gain,0,a.rate,a.pan);}
    else if(opacity<.22)bright.delete(image);
   }
  }
 }
 async function sync(){
  const stamp=++revision;
  effectsEnabled=readGlobalPreference();
  el.toggleAttribute('data-alimentata',visible());
  if(!alive()){
   stopPulse();
   if(ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0;stopNotes();void ctx.suspend().catch(()=>{});}
   return;
  }
  try{
   if(!init())return;
   await ctx.resume();
   if(stamp!==revision||!alive()||ctx.state!=='running')return;
   master.gain.setTargetAtTime(.67,ctx.currentTime,.045);
   const [sound,flash]=await Promise.all([load('ronzio'),load('scarica')]);
   if(stamp!==revision||!alive()||ctx.state!=='running')return;
   if(sound&&!bed){
    const body=ctx.createGain();body.gain.value=.29;
    bed=ctx.createBufferSource();bed.buffer=sound;bed.loop=true;bed.connect(body).connect(master);bed.start();
   }
   crack=flash;
   if(crack&&!timer){currentPane=el.querySelector('.fc-pane[aria-hidden=false]');pulse();timer=setInterval(pulse,72);}
   void load('incastro');
  }catch{}
 }
 const prefs=new MutationObserver(sync);
 prefs.observe(root,{attributes:true,attributeFilter:['data-presente']});
 const changed=e=>{if(e.key===sfxPreference||e.key===null)void sync();};
 window.addEventListener('storage',changed);
 const unlock=()=>{if(visible()&&readGlobalPreference()&&ctx?.state!=='running')void sync();};
 el.addEventListener('pointerdown',unlock,true);
 el.addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',sync);
 function hide(){
  el.removeAttribute('data-alimentata');stopPulse();
  if(ctx){++revision;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0;stopNotes();void ctx.suspend().catch(()=>{});}
 }
 async function upgrade(){
  if(!alive()||!ctx)return;
  const stamp=revision;
  const [incastro,scarica]=await Promise.all(sounds.slice(1).map(load));
  if(!alive()||revision!==stamp||ctx.state!=='running')return;
  playback(incastro,2.2);playback(scarica,7.8,.19,.88);
 }
 function close(){
  dead=true;++revision;stopPulse();prefs.disconnect();document.removeEventListener('visibilitychange',sync);
  window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',sync);
  window.removeEventListener('storage',changed);
  el.removeEventListener('pointerdown',unlock,true);el.removeEventListener('keydown',unlock,true);
  if(ctx){master.gain.value=0;stopNotes();try{bed?.stop();}catch{}void ctx.close().catch(()=>{});}
 }
 return {sync,upgrade,close};
}
const url=name=>new URL(name+'.webp',base).href;
const arcFrames=['scariche-centrali','scariche-laterali'];
const arcPositions={
 crediti:{core:[.382,.205,.243,.077],left:[.106,.084,.162,.083],right:[.732,.084,.162,.083]},
 risorsa:{core:[.419,.251,.162,.065],left:[.185,.123,.155,.090],right:[.662,.123,.155,.090]},
};
const preload=new Map();
for(const name of [...rooms.flatMap(({id})=>[id,'modulo-'+id]),...arcFrames,...Object.entries(paintedZones).flatMap(([id,zones])=>[id+'-carica',...Object.keys(zones).map(key=>id+'-'+key)])]){
 const image=new Image();image.src=url(name);image.decoding='async';preload.set(name,image);
}
const create=(name,cls)=>Object.assign(document.createElement(name),{className:cls});
const label=(el,s)=>{el.setAttribute('aria-label',s);return el;};
const makeButton=(cls,text)=>{const b=label(create('button',cls),text);b.type='button';return b;};
const raster=(name,cls)=>Object.assign(create('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
function activityArt(id,pane){
 const rasterLayer=(key,kind,[x,y,w,h],j=0)=>{
  const layer=create('span','fc-current-art '+kind),im=raster(key.startsWith('vetro-')?key:id+'-'+key,'fc-charge-raster');
  for(const [k,v] of [['x',x],['y',y],['w',w],['h',h]])layer.style.setProperty('--'+k,100*v+'%');
  layer.style.setProperty('--offset',j*(-.83)+'s');
  layer.setAttribute('aria-hidden','true');layer.append(im);pane.append(layer);
  return layer;
 };
 // Every light is registered against its real location in the illustrated panel.
 const zones=paintedZones[id];
 for(const [j,key] of ['reattore','isolatori','lampade','cavi','contatti','pavimento'].entries())
  rasterLayer(key,'fc-reflect fc-illuminazione-'+key,zones[key],j);
 // The original room remains still. The reactor and two independent lateral
 // discharge points each project different hand-painted raster frames.
 const parts=arcPositions[id];
 for(const [key,rect] of Object.entries(parts)){
  const wrapper=create('span','fc-current-art fc-arco fc-arco-'+key);
  const [x,y,w,h]=rect;
  for(const [k,v] of [['x',x],['y',y],['w',w],['h',h]])wrapper.style.setProperty('--'+k,100*v+'%');
  wrapper.setAttribute('aria-hidden','true');
  for(let n=0;n<3;n++){
   const sheet=raster(key==='core'?arcFrames[0]:arcFrames[1],'fc-arc-sprite');
   sheet.dataset.frame=String(n);
   sheet.style.setProperty('--frame',n);wrapper.append(sheet);
  }
  pane.append(wrapper);
 }
 rasterLayer('cavi','fc-onda-cavo fc-onda-cavo-sx',zones.cavi);
 rasterLayer('cavi','fc-onda-cavo fc-onda-cavo-dx',zones.cavi);
 return placements[id].map(([x,y,w,h],j)=>{
  const feed=rasterLayer('condotto-'+j,'fc-feed fc-feed-'+id,zones['condotto-'+j],j);
  const position=[x-w*.23,y-h*.69,w*.48,h*.41];
  const cell=rasterLayer('carica','fc-cell fc-cell-'+id,position,j);
  const surge=rasterLayer('carica','fc-surge fc-surge-'+id,position,j);
  return {feed,cell,surge};
 });
}
function silenceCity(on){
 if(on)root.dataset.centraleInterno='aperto';else delete root.dataset.centraleInterno;
 root.dispatchEvent(new Event('fulmine:presenza'));
}
function open({onClose,treasureTotals,plant}={}){
 if(session?.isConnected||!plant?.status)return false;
 const el=label(create('dialog','fc-room'),'Centrale di Fulmine');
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
 let libera=()=>{};
 const world=create('div','fc-world'), plate=create('div','fc-plate');world.append(plate);el.append(world);
 const header=create('div','fc-title'), kicker=create('p','fc-kicker'), heading=create('h2','fc-heading');
 kicker.textContent='Centrale di Fulmine';header.append(kicker,heading);el.append(header);
 const status=create('p','fc-sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');el.append(status);
 const exit=makeButton('fc-return','Torna a Città Fulmine');
 exit.title=exit.getAttribute('aria-label');
 // Same interface doorway control as the Biblioteca/first Fulmine chamber.
 exit.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 el.append(exit);
 const arrows=rooms.map(({title},i)=>{
  const b=makeButton('fc-way fc-way-'+i,'Vai a '+title.toLowerCase());
  b.title=b.getAttribute('aria-label');b.textContent=i===0?'\u2039':'\u203a';el.append(b);
  b.addEventListener('click',()=>selectRoom(i,true));return b;
 });
 const panes=rooms.map(({id,title})=>{
  const pane=label(create('section','fc-pane'),title);pane.dataset.room=id;
  pane.append(raster(id,'fc-bg'));
  const props=[0,1,2,3].map(step=>{
   const fig=raster('modulo-'+id,'fc-prop');
   const [x,y,w,h]=placements[id][step];fig.style.setProperty('--x',100*x+'%');
   fig.style.setProperty('--y',100*y+'%');fig.style.setProperty('--w',100*w+'%');fig.style.setProperty('--h',100*h+'%');
   pane.append(fig);return fig;
  });
  const effects=activityArt(id,pane);
  const control=create('div','fc-control');
  const current=create('p','fc-current'), command=makeButton('fc-command jade-key up','Migliora il deposito');

  const quote=create('p','fc-quote'),speed=makeButton('fc-command jade-key up fc-speed','Accelera'),issue=create('p','fc-issue');
  issue.setAttribute('role','status');
  command.textContent='Migliora il deposito';control.append(current,quote,command,speed,issue);pane.append(control);plate.append(pane);
  return {pane,props,effects,current,command,quote,speed,issue};
 });
 let active=0,ended=false,drag=null,mutedClickUntil=0, transition=null,busy=[null,null];
 const audio=plantAudio(el);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setStatus=(s)=>{status.textContent=s;};
 const levelsSeen=[null,null];
 const timeLabel=ms=>{
  const seconds=Math.ceil(ms/1000);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 };
 const msg={
  inactive:'La Centrale comincia a produrre dopo la ricostruzione.',
  credits:'Non hai abbastanza Crediti Fulmine.',
  prisms:'Non hai abbastanza Prismi.',
  'in-progress':'Il miglioramento è già in corso.',
  storage:'Non è stato possibile salvare. Riprova.',
  quote:'Il preventivo è cambiato. Tocca di nuovo per vedere il nuovo importo.',
 };
 function render(){
  const {id,title,description}=rooms[active],snapshot=plant.status(),on=snapshot.active;
  el.dataset.deposit=id;el.dataset.produzione=on?'attiva':'ferma';heading.textContent=title;
  panes.forEach(({pane,props,effects,current,command,quote,speed},i)=>{
   const key=rooms[i].id,deposit=snapshot.deposits[key], level=deposit.level, opened=i===active;
   pane.inert=!opened;pane.setAttribute('aria-hidden',String(!opened));
   pane.dataset.miglioramento=String(level);pane.toggleAttribute('data-in-lavorazione',deposit.remaining>0);
   pane.dataset.cf75Progress=deposit.remaining>0?String(Math.max(0,Math.min(1,1-deposit.remaining/Math.max(1,Number(deposit.nextMinutes)*60000||deposit.remaining)))):'0';
   if(levelsSeen[i]!==null&&level>levelsSeen[i]){
    const token={timer:null,target:level};busy[i]=token;
    if(opened){void audio.upgrade();setStatus(rooms[i].title+': miglioramento completato.');requestAnimationFrame(()=>window.EclissiImprovementVeil?.play(props[level]||pane,'deposito-'+key));}
    token.timer=setTimeout(()=>{if(!ended&&busy[i]===token){busy[i]=null;render();}},reduced?90:1130);
   }
   levelsSeen[i]=level;
   pane.toggleAttribute('data-caricamento',busy[i]?.target===level);
   props.forEach((img,j)=>{
    img.toggleAttribute('data-attiva',on&&level>=j);
    img.toggleAttribute('data-inserzione',busy[i]?.target===j&&level===j);
   });
   effects.forEach(({feed,cell,surge},j)=>{
    feed.toggleAttribute('data-attiva',on&&level>=j);cell.toggleAttribute('data-attiva',on&&level>=j);
    surge.toggleAttribute('data-innesto',busy[i]?.target===j&&level===j);
   });
   const unit=i===0?'Crediti Fulmine':'Energia Fulmine';
   current.textContent=on?unit+' '+deposit.balance+'/'+deposit.capacity+' · +'+(key==='crediti'?new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(deposit.rate):deposit.rate)+'/ora':'Centrale non ancora ripristinata';
   const working=deposit.remaining>0,finished=level>=3,otherWorking=snapshot.deposits[rooms[1-i].id]?.remaining>0;
   quote.textContent=!on?'Produzione ferma.':working?'Miglioramento '+(level+1)+' di 3 · '+timeLabel(deposit.remaining):finished?'Deposito al massimo':'Miglioramento '+(level+1)+' di 3 · '+deposit.nextCost+' Crediti Fulmine · '+deposit.nextMinutes+' min';
   command.hidden=!on||working||finished;
   speed.hidden=!on||!working;
   command.textContent='Migliora il deposito';
   speed.textContent='Accelera · '+deposit.prisms+(deposit.prisms===1?' Prisma':' Prismi');
   const p=snapshot.missingPrisms?.[key];if(snapshot.unlimitedPrisms&&p&&on&&!working&&!finished)quote.textContent+=' · Mancante: '+p+' Prismi di prova';
   command.setAttribute('aria-disabled',String(otherWorking||!snapshot.unlimitedPrisms&&snapshot.credits<deposit.nextCost));
   if(otherWorking&&!working&&!finished&&on)quote.textContent+=' · Tecnica impegnata nell’altro deposito';
   command.setAttribute('aria-label','Migliora '+rooms[i].title.toLowerCase()+' per '+deposit.nextCost+' Crediti Fulmine');
   speed.setAttribute('aria-label',speed.textContent);
   arrows[i].hidden=opened;
  });
  return description;
 }
 function selectRoom(i,focus){
  if(i===active||i<0||i>1||ended)return;
  clearTimeout(transition);el.dataset.transizione=i>active?'destra':'sinistra';active=i;
  setStatus(rooms[i].title+'. '+render());
  transition=setTimeout(()=>delete el.dataset.transizione,reduced?0:340);
  if(focus){
   const {command,speed}=panes[i];(command.hidden?(speed.hidden?exit:speed):command).focus({preventScroll:true});
  }
 }
 panes.forEach(({command,speed,issue},i)=>{
  let messageTimer;
  const action=(operation)=>()=>{
   if(ended||i!==active||performance.now()<mutedClickUntil)return;
   if(operation==='start'){
    if(plant.status().deposits[rooms[1-i].id]?.remaining>0){show({ok:false,reason:'in-progress'},operation);return;}
    const read=()=>{
     const snap=plant.status(),deposit=snap.deposits?.[rooms[i].id],cost=deposit?.nextCost;
     if(!snap.active||!Number.isSafeInteger(cost)||!deposit||deposit.remaining>0||snap.deposits[rooms[1-i].id]?.remaining>0)return null;
     const label='Crediti Fulmine',paid=Math.min(snap.credits,cost),missing=cost-paid;
     if(missing>0&&!snap.unlimitedPrisms)return null;
     const prisms=Number(snap.missingPrisms?.[rooms[i].id]??0);
     return {ok:true,total:[[label,cost]],paid:[[label,paid]],short:[[label,missing]],prisms,
      detail:'Livello '+(deposit.level+1)+' → '+(deposit.level+2)+' · '+deposit.nextMinutes+' min.'};
    };
    window.FulmineDialoghi?.previewPayment({id:'preventivo-deposito-voltera',title:'Costo del miglioramento · '+rooms[i].title,
     read,valid:()=>!ended&&i===active,onInvalid:()=>show({ok:false,reason:'invalid'},operation)})
     .then(accepted=>{
      if(!accepted||ended||i!==active)return;
      const live=read();
      if(!live||JSON.stringify(live)!==JSON.stringify(accepted)){show({ok:false,reason:'quote'},operation);return;}
      show(plant.start(rooms[i].id,accepted.prisms),operation);
     });
    return;
   }
   const apply=(yes)=>plant[operation](rooms[i].id,yes);
   const result=apply();
   if(result.reason==='confirm-prisms'){
    window.FulmineDialoghi?.confirmPrisms(rooms[i].title,
     operation==='start'?'Copri i crediti mancanti per avviare il miglioramento.':'Completa subito il miglioramento.',
     result,()=>{if(!ended&&i===active)show(apply(result.prisms),operation);});
    return;
   }
   show(result,operation);
  };
  function show(result,operation){
   clearTimeout(messageTimer);
   issue.textContent=result.ok?'':(msg[result.reason]??'Azione non disponibile.');
   if(result.ok)setStatus(operation==='start'?'Miglioramento iniziato.':'Miglioramento completato.');
   render();
   if(result.ok)(operation==='start'?speed:exit).focus({preventScroll:true});
   else messageTimer=setTimeout(()=>issue.textContent='',4000);
  };
  command.addEventListener('click',action('start'));speed.addEventListener('click',action('speed'));
 });
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('.fc-return,.fc-way'))return;
  mutedClickUntil=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 el.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;
  const x=e.clientX-d.x,y=e.clientY-d.y;
  if(Math.abs(x)<45||Math.abs(x)<Math.abs(y)*1.3)return;
  mutedClickUntil=performance.now()+160;selectRoom(active+(x<0?1:-1),false);
 });
 el.addEventListener('pointercancel',()=>{drag=null;});
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();el.close();return;}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();e.stopPropagation();selectRoom(active+(e.key==='ArrowRight'?1:-1),true);
  }
 },true);
 exit.addEventListener('click',()=>el.close());
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('close',()=>{
  if(ended)return;ended=true;clearTimeout(transition);clearInterval(poll);
  for(const entry of busy)if(entry)clearTimeout(entry.timer);
  audio.close();libera();session=null;el.remove();silenceCity(false);onClose?.();
 },{once:true});
 setStatus(render());const poll=setInterval(render,1000);session=el;document.body.append(el);el.showModal();libera=attachRoomHud(el,'centrale-fulmine');silenceCity(true);void audio.sync();exit.focus({preventScroll:true});
 return true;
}
window.FulmineCentrale=Object.freeze({open});
})();
