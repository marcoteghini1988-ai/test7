(() => {
'use strict';
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const rooms=[
 {id:'crediti',title:'Deposito dei crediti',description:'Crediti Fulmine per gli acquisti nello Shop locale.'},
 {id:'risorsa',title:'Deposito della risorsa',description:'Risorsa Fulmine separata dai crediti dello Shop.'},
];
const levels=[0,0];             // Visual proof only, never persisted to the economy.
const placements={
 crediti:[[.199,.715,.149,.182],[.402,.715,.149,.182],[.602,.715,.149,.182],[.806,.715,.149,.182]],
 risorsa:[[.183,.622,.132,.170],[.395,.622,.132,.170],[.609,.622,.132,.170],[.823,.622,.132,.170]],
};
const paintedZones={"crediti":{"reattore":[0.27734,0.20573,0.45605,0.07878],"isolatori":[0.15625,0.03385,0.69434,0.18685],"lampade":[0.00586,0.03516,0.99316,0.1543],"contatti":[0.14062,0.51562,0.72363,0.24154],"pavimento":[0.13672,0.75911,0.70605,0.24089],"cavi":[0.00977,0.3099,0.97168,0.07357],"condotto-0":[0.15039,0.73438,0.09473,0.02018],"condotto-1":[0.35156,0.73438,0.09473,0.02018],"condotto-2":[0.55078,0.73438,0.09473,0.02018],"condotto-3":[0.75391,0.73438,0.09473,0.02018]},"risorsa":{"reattore":[0.32812,0.0026,0.34473,0.31445],"isolatori":[0.01367,0.11458,0.97949,0.36003],"lampade":[0.03906,0.00391,0.91309,0.55534],"contatti":[0.16016,0.625,0.69434,0.10221],"pavimento":[0.08008,0.72656,0.87988,0.11003],"cavi":[0.0,0.23958,1.0,0.06966],"condotto-0":[0.17773,0.29557,0.10449,0.25846],"condotto-1":[0.38867,0.47396,0.03027,0.08268],"condotto-2":[0.57617,0.47396,0.03418,0.08268],"condotto-3":[0.7207,0.29948,0.09277,0.25586]}};
let session=null;
const sounds=['ronzio','incastro','scarica'];
function plantAudio(el){
 const Audio=window.AudioContext||window.webkitAudioContext;
 let ctx,master,bed,dead=false,revision=0;
 const buffers=new Map(),notes=new Set();
 const visible=()=>!dead&&el.open&&!document.hidden&&root.dataset.presente!=='false';
 const alive=()=>visible()&&root.dataset.audio==='true';
 function load(id){
  if(!buffers.has(id))buffers.set(id,fetch(new URL(id+'.ogg',base)).then(r=>{
   if(!r.ok)throw Error('Missing plant audio');return r.arrayBuffer();
  }).then(data=>ctx.decodeAudioData(data)).catch(()=>null));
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
 async function sync(){
  const stamp=++revision;
  el.toggleAttribute('data-alimentata',visible());
  if(!alive()){
   if(ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0;stopNotes();void ctx.suspend().catch(()=>{});}
   return;
  }
  try{
   if(!init())return;
   await ctx.resume();
   if(stamp!==revision||!alive())return;
   master.gain.setTargetAtTime(.48,ctx.currentTime,.075);
   const sound=await load('ronzio');
   if(sound&&stamp===revision&&alive()&&!bed){
    bed=ctx.createBufferSource();bed.buffer=sound;bed.loop=true;bed.connect(master);bed.start();
   }
   for(const cue of sounds.slice(1))void load(cue);
  }catch{}
 }
 const prefs=new MutationObserver(sync);
 prefs.observe(root,{attributes:true,attributeFilter:['data-audio','data-presente']});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',sync);
 function hide(){el.removeAttribute('data-alimentata');if(ctx){++revision;master.gain.value=0;stopNotes();void ctx.suspend().catch(()=>{});}}
 async function upgrade(){
  if(!alive()||!ctx)return;
  const stamp=revision;
  const [incastro,scarica]=await Promise.all(sounds.slice(1).map(load));
  if(!alive()||revision!==stamp||ctx.state!=='running')return;
  for(const [sample,gain,delay] of [[incastro,.55,0],[scarica,.34,.19]]){
   if(!sample)continue;
   const node=ctx.createBufferSource(),mix=ctx.createGain();
   node.buffer=sample;mix.gain.value=gain;node.connect(mix).connect(master);notes.add(node);
   node.onended=()=>{notes.delete(node);node.disconnect();mix.disconnect();};
   node.start(ctx.currentTime+delay);
  }
 }
 function close(){
  dead=true;++revision;prefs.disconnect();document.removeEventListener('visibilitychange',sync);
  window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',sync);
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
function open({onClose}={}){
 if(session?.isConnected)return false;
 const el=label(create('dialog','fc-room'),'Centrale di Fulmine');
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
  command.textContent='Migliora il deposito';control.append(current,command);pane.append(control);plate.append(pane);
  return {pane,props,effects,current,command};
 });
 let active=0,ended=false,drag=null,mutedClickUntil=0, transition=null,busy=[null,null];
 const audio=plantAudio(el);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setStatus=(s)=>{status.textContent=s;};
 function render(){
  const {id,title,description}=rooms[active];
  el.dataset.deposit=id;heading.textContent=title;
  panes.forEach(({pane,props,effects,current,command},i)=>{
   const level=levels[i], opened=i===active;pane.inert=!opened;pane.setAttribute('aria-hidden',String(!opened));
   pane.dataset.miglioramento=String(level);
   pane.toggleAttribute('data-caricamento',busy[i]?.target===level);
   props.forEach((img,j)=>{
    img.toggleAttribute('data-attiva',level>=j);
    img.toggleAttribute('data-inserzione',busy[i]?.target===j&&level===j);
   });
   effects.forEach(({feed,cell,surge},j)=>{
    feed.toggleAttribute('data-attiva',level>=j);cell.toggleAttribute('data-attiva',level>=j);
    surge.toggleAttribute('data-innesto',busy[i]?.target===j&&level===j);
   });
   current.textContent=level?'Miglioramento '+level+' di 3':'Impianto base';
   command.textContent=level<3?'Migliora il deposito':'Rivedi dall’inizio';
   command.setAttribute('aria-label',level<3?'Prova il miglioramento '+(level+1)+' di 3, '+rooms[i].title.toLowerCase():'Rivedi dall’inizio, '+rooms[i].title.toLowerCase());
   command.setAttribute('aria-disabled',String(!!busy[i]));arrows[i].hidden=opened;
  });
  return description;
 }
 function selectRoom(i,focus){
  if(i===active||i<0||i>1||ended)return;
  clearTimeout(transition);el.dataset.transizione=i>active?'destra':'sinistra';active=i;
  setStatus(rooms[i].title+'. '+render());
  transition=setTimeout(()=>delete el.dataset.transizione,reduced?0:340);
  if(focus)panes[i].command.focus({preventScroll:true});
 }
 panes.forEach(({command},i)=>command.addEventListener('click',async()=>{
  if(ended||i!==active||busy[i]||performance.now()<mutedClickUntil)return;
  const level=levels[i];
  if(level===3){levels[i]=0;render();setStatus(rooms[i].title+': tornato alla configurazione base nella prova.');return;}
  const token={timer:null,target:level+1};busy[i]=token;render();
  const im=preload.get('modulo-'+rooms[i].id);
  try{await im.decode();}catch{
   if(ended||busy[i]!==token)return;
   busy[i]=null;render();setStatus('L’illustrazione non è disponibile. Riprova.');return;
  }
  if(ended||busy[i]!==token)return;
  levels[i]=level+1;render();void audio.upgrade();
  setStatus(rooms[i].title+', miglioramento '+(level+1)+' di 3. Nessun credito o risorsa è stato modificato.');
  token.timer=setTimeout(()=>{
   if(ended||busy[i]!==token)return;busy[i]=null;render();
  },reduced?90:1130);
 }));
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
  if(ended)return;ended=true;clearTimeout(transition);
  for(const entry of busy)if(entry)clearTimeout(entry.timer);
  audio.close();session=null;el.remove();silenceCity(false);onClose?.();
 },{once:true});
 setStatus(render());session=el;document.body.append(el);el.showModal();silenceCity(true);void audio.sync();exit.focus({preventScroll:true});
 return true;
}
window.FulmineCentrale=Object.freeze({open});
})();
